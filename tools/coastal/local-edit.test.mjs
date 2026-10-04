import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,symlink,rm,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {prepareHandoff,writeHandoff,assembleStillMontage,safeRelativePath,captionSidecars,validateOutputProbe,UPSTREAM_PIN} from './local-edit.mjs';
const hash = value => createHash('sha256').update(value).digest('hex');
const clone = value => structuredClone(value);

async function fixture(t) {
  const root=await mkdtemp(join(tmpdir(),'coastal-local-edit-test-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const write=async(path,buffer)=>{await mkdir(join(root,path,'..'),{recursive:true});await writeFile(join(root,path),buffer);return{path,sha256:hash(buffer)};};
  const scene=await write('sources/scene.glb',Buffer.from('glTFtest-fixture'));
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWQAAAABJRU5ErkJggg==','base64');
  const image=await write('work/proof/capture.png',png);
  const revision='a'.repeat(40);
  const proof=await write('work/proof/receipt.json',JSON.stringify({schema:'coastal-recovered-browser-proof-v1',revision,sourceStable:true,screenshots:[{path:'capture.png',sha256:image.sha256,unaltered:true,imageSize:{width:1,height:1}}]}));
  const custody=await write('sources/custody.json',JSON.stringify({schema:'coastal-mini-source-custody-v1',targetPrefix:'sources',files:[{path:'scene.glb',sha256:scene.sha256}]}));
  const sofa=await write('sources/sofa.md','Darmstadt Graphics Group GmbH; Eric Chadwick; Fran Calvente; https://creativecommons.org/licenses/by/4.0/legalcode');
  const chair=await write('sources/chair.md','Wayfair LLC; Eric Chadwick; CC0');
  const three=await write('sources/LICENSE','Three MIT licence notice');
  const landscape=await write('sources/landscape.json','{"licence":"CC0"}');
  const captions=await write('work/captions.json',JSON.stringify({schema:'coastal-editorial-captions-v1',purpose:'on-screen-copy-not-transcript',cues:[{start:0,end:12,text:'Candidate captures. Review pending.'}]}));
  const input={schema:'coastal-local-edit-v1',id:'test-preview',upstream:{repository:'https://github.com/kevinbadi/open-edits.git',commit:UPSTREAM_PIN,skill:'fireship-style-edit'},sourceRevision:revision,scene,
    provenance:[{role:'source-custody',...custody},{role:'browser-proof',...proof},{role:'licence-sofa',...sofa},{role:'licence-chair',...chair},{role:'licence-three',...three},{role:'landscape-provenance',...landscape}],
    assets:[{id:'hall',kind:'still',...image,durationSeconds:12}],captions,durationSeconds:12,profile:'landscape-1080p30-private-still-montage',
    rights:{status:'owned-capture-with-licensed-scene',reviewedFor:'private-draft',credits:['Darmstadt Graphics Group GmbH; Eric Chadwick; Fran Calvente; CC BY 4.0; creativecommons.org/licenses/by/4.0']}};
  return {root,input,write};
}

test('handoff preserves source identity and explicit approval gates without executing',async t=>{
  const {root,input}=await fixture(t);
  const prepared=await prepareHandoff(input,root);
  assert.equal(prepared.handoff.upstreamExecution,false);
  assert.equal(prepared.handoff.plan.job.provider,'ffmpeg');
  assert.equal(prepared.handoff.plan.status,'planned-not-executed');
  assert.equal(prepared.handoff.plan.job.sceneSha256,input.scene.sha256);
  assert.equal(prepared.handoff.plan.job.budgetCredits,0);
  assert.equal(prepared.handoff.plan.job.workflowSha256,prepared.handoff.workflow.workflowSha256);
  assert.match(prepared.handoff.workflow.adapterSha256,/^[a-f0-9]{64}$/);
  assert.match(prepared.handoff.workflow.plannerSha256,/^[a-f0-9]{64}$/);
  assert.equal(prepared.handoff.publicationAuthorized,false);
  assert.equal(prepared.handoff.humanApprovalRequired,true);
  assert.equal(prepared.assets[0].dimensions.width,1);
  assert.deepEqual((await readdir(root)).sort(),['sources','work']);
});

test('only reviewed source pin and strict manifest fields accepted',async t=>{
  const {root,input}=await fixture(t);
  for(const mutate of [v=>v.upstream.commit='b'.repeat(40),v=>v.upstream.skill='reverse-engineer',v=>v.command='touch sentinel',v=>v.provider='heygen',v=>v.env={DATABASE_URL:'secret'},v=>v.rights.publicationAuthorized=true]){
    const value=clone(input);mutate(value);await assert.rejects(prepareHandoff(value,root));
  }
});

test('traversal, secrets, URLs and shell-looking paths are rejected',()=>{
  for(const path of ['work/../secret.png','/tmp/a.png','work/.env','work/.env.local','work/a\\b.png','https://example.com/a.png','work/a;touch.png','work/$(id).png','work/`id`.png','work/a:b.png','work//a.png','work/./a.png'])assert.throws(()=>safeRelativePath(path),/UNSAFE_PATH/);
  assert.equal(safeRelativePath('work/valid-still_1.png'),'work/valid-still_1.png');
});

test('asset and scene hash changes block use',async t=>{
  const {root,input}=await fixture(t);
  const value=clone(input);value.assets[0].sha256='0'.repeat(64);await assert.rejects(prepareHandoff(value,root),/HASH_MISMATCH/);
  await writeFile(join(root,input.scene.path),'glTFtampered');await assert.rejects(prepareHandoff(input,root),/HASH_MISMATCH/);
});

test('symlink files and parent directories cannot escape the local source boundary',async t=>{
  const {root,input}=await fixture(t);
  const value=clone(input);await symlink(join(root,input.assets[0].path),join(root,'work/link.png'));value.assets[0].path='work/link.png';await assert.rejects(prepareHandoff(value,root),/SYMLINK_REJECTED/);
  await symlink(join(root,'work/proof'),join(root,'work/linked'));value.assets[0].path='work/linked/capture.png';await assert.rejects(prepareHandoff(value,root),/SYMLINK_REJECTED/);
});

test('receipt revision, capture identity and custody must match inspected files',async t=>{
  const {root,input,write}=await fixture(t);
  const revision=clone(input);revision.sourceRevision='b'.repeat(40);await assert.rejects(prepareHandoff(revision,root),/PROOF_REVISION_MISMATCH/);
  const value=clone(input);value.assets[0].path='work/proof/other.png';await write(value.assets[0].path,await readFile(join(root,input.assets[0].path)));await assert.rejects(prepareHandoff(value,root),/CAPTURE_PROOF_MISMATCH/);
  const bad=await write('sources/bad-custody.json',JSON.stringify({schema:'coastal-mini-source-custody-v1',targetPrefix:'sources',files:[]}));value.provenance[0]={role:'source-custody',...bad};await assert.rejects(prepareHandoff(value,root),/SCENE_CUSTODY_MISMATCH/);
});

test('rights review creates a gated handoff and cannot render',async t=>{
  const {root,input}=await fixture(t);input.rights.status='needs-review';
  const value=await prepareHandoff(input,root);assert.ok(value.handoff.plan.gates.includes('Verify input rights and provenance'));
  await assert.rejects(assembleStillMontage(input,root),/RIGHTS_REVIEW_REQUIRED/);
  assert.deepEqual((await readdir(join(root,'work'))).sort(),['captions.json','proof']);
});

test('missing credits or licence notices cannot render',async t=>{
  const {root,input}=await fixture(t);
  const value=clone(input);value.rights.credits=['Review pending'];await assert.rejects(assembleStillMontage(value,root),/ATTRIBUTION_REQUIRED/);
  value.rights.credits=input.rights.credits;value.provenance=value.provenance.filter(p=>p.role!=='licence-chair');await assert.rejects(assembleStillMontage(value,root),/ASSEMBLY_LICENCE_NOTICES_REQUIRED/);
});

test('duration bounds, cue bounds and script markup reject invalid input',async t=>{
  const {root,input,write}=await fixture(t);
  for(const duration of [9,13,Infinity,NaN]){const value=clone(input);value.durationSeconds=duration;await assert.rejects(prepareHandoff(value,root),/INVALID_MANIFEST/);}
  const value=clone(input);value.assets[0].durationSeconds=11;await assert.rejects(prepareHandoff(value,root),/DURATION_MISMATCH/);
  for(const cues of [[{start:0,end:13,text:'Too long'}],[{start:0,end:12,text:'<script>code</script>'}],[{start:4,end:8,text:'a'},{start:7,end:10,text:'b'}]]){
    value.assets[0].durationSeconds=12;value.captions=await write('work/bad-captions.json',JSON.stringify({schema:'coastal-editorial-captions-v1',purpose:'on-screen-copy-not-transcript',cues}));await assert.rejects(prepareHandoff(value,root),/INVALID_CUE/);
  }
});

test('editorial captions remain editable and export correct SRT/VTT timing',()=>{
  const sidecars=captionSidecars({schema:'coastal-editorial-captions-v1',purpose:'on-screen-copy-not-transcript',cues:[{start:0,end:4.125,text:'Literal $(touch sentinel) stays text'}]});
  assert.match(sidecars.srt,/00:00:00,000 --> 00:00:04,125/);assert.match(sidecars.vtt,/^WEBVTT\n\n00:00:00.000 --> 00:00:04.125/);assert.ok(sidecars.srt.includes('$(touch sentinel)'));
});

test('handoff copies original bytes, captions and complete notices without mutating source',async t=>{
  const {root,input}=await fixture(t);const before=await readFile(join(root,input.assets[0].path));
  const result=await writeHandoff(input,root);
  assert.deepEqual(await readFile(join(root,result.run,'input-0.png')),before);
  assert.deepEqual(await readFile(join(root,input.assets[0].path)),before);
  assert.equal(hash(await readFile(join(root,result.run,'licence-sofa.md'))),input.provenance[2].sha256);
  assert.match(await readFile(join(root,result.run,'captions.vtt'),'utf8'),/^WEBVTT/);
  assert.equal((await readdir(join(root,result.run))).includes('draft.mp4'),false);
});

test('output parent symlink is rejected before files are written',async t=>{
  const {root,input}=await fixture(t);await symlink(join(root,'sources'),join(root,'work/media-edits'));
  await assert.rejects(writeHandoff(input,root),/UNSAFE_OUTPUT_DIRECTORY/);
  assert.equal((await readdir(join(root,'sources'))).includes('runs'),false);
});

test('local video is handoff-only and cannot enter the fixed still renderer',async t=>{
  const {root,input,write}=await fixture(t);
  const video=await write('work/local.mp4',Buffer.from([0,0,0,24,102,116,121,112,105,115,111,109]));
  input.assets=[{id:'local-video',kind:'video',...video,durationSeconds:12}];
  assert.equal((await prepareHandoff(input,root)).handoff.orderedSources[0].kind,'video');
  await assert.rejects(assembleStillMontage(input,root),/VIDEO_ASSEMBLY_NOT_SUPPORTED/);
});

test('conventional credential, auth, key and secret names are rejected case-insensitively',()=>{
  for(const path of ['docs/secrets.json','work/credentials.txt','sources/auth.json','docs/oauth.json','work/aws-access-key.json','sources/client_secret.json','work/service-account.json','work/private-key.pem','work/id_ed25519','work/token-store.json','work/env.production','work/Secrets/receipt.json'])assert.throws(()=>safeRelativePath(path),/CONVENTIONAL_SECRET_PATH_REJECTED/);
  for(const path of ['docs/secretary-notes.md','work/author-captions.json','sources/licence-sofa.md'])assert.equal(safeRelativePath(path),path);
});

test('conventional secret references fail before reading their content',async t=>{
  const {root,input,write}=await fixture(t);input.captions=await write('work/credentials.json','fixture-secret-content');
  await assert.rejects(prepareHandoff(input,root),/CONVENTIONAL_SECRET_PATH_REJECTED/);
});

test('directory input is rejected as a non-regular file before open',async t=>{
  const {root,input}=await fixture(t);await mkdir(join(root,'work/directory.glb'));input.scene={path:'work/directory.glb',sha256:'0'.repeat(64)};
  await assert.rejects(prepareHandoff(input,root),/REGULAR_FILE_REQUIRED/);
});

test('FIFO asset and CLI manifest are rejected promptly without waiting for a writer',async t=>{
  const {root,input}=await fixture(t);
  const cli=fileURLToPath(new URL('./local-edit.mjs',import.meta.url));
  for(const name of ['scene.glb','fifo-manifest.json'])execFileSync('/usr/bin/mkfifo',[join(root,'work',name)],{timeout:1000});
  input.scene={path:'work/scene.glb',sha256:'0'.repeat(64)};await writeFile(join(root,'work/manifest.json'),JSON.stringify(input));
  for(const manifest of ['work/manifest.json','work/fifo-manifest.json']){
    const result=spawnSync(process.execPath,[cli,'handoff',manifest,root],{encoding:'utf8',timeout:1500});
    assert.equal(result.error,undefined);assert.equal(result.status,1);assert.match(result.stderr,/REGULAR_FILE_REQUIRED/);assert.equal(result.stdout,'');
  }
});

test('caption rounding cannot produce zero-length millisecond cues',()=>{
  const data={schema:'coastal-editorial-captions-v1',purpose:'on-screen-copy-not-transcript',cues:[{start:0,end:0.0001,text:'Too short'}]};
  assert.throws(()=>captionSidecars(data),/INVALID_CUE_MILLISECOND_TIMING/);
  data.cues=[{start:0.0006,end:0.0012,text:'Both round to one millisecond'}];assert.throws(()=>captionSidecars(data),/INVALID_CUE_MILLISECOND_TIMING/);
  data.cues=[{start:0,end:0.001,text:'One millisecond'}];assert.match(captionSidecars(data).srt,/00:00:00,000 --> 00:00:00,001/);
});

const validProbe=()=>({streams:[{codec_type:'video',codec_name:'h264',width:1920,height:1080,pix_fmt:'yuv420p',avg_frame_rate:'30/1',nb_frames:'360'}],format:{duration:'12.000000'}});

test('actual-output gate requires a finite positive measured duration',()=>{
  assert.equal(validateOutputProbe(validProbe(),12).durationSeconds,12);
  for(const duration of [undefined,null,'N/A','', ' ', 'Infinity',NaN,Infinity,0,-1,{},[12],true,'12seconds']){
    const value=validProbe();value.format.duration=duration;assert.throws(()=>validateOutputProbe(value,12),/OUTPUT_VALIDATION_FAILED/);
  }
  const missing=validProbe();delete missing.format;assert.throws(()=>validateOutputProbe(missing,12),/OUTPUT_VALIDATION_FAILED/);
  const wrong=validProbe();wrong.format.duration='12.1';assert.throws(()=>validateOutputProbe(wrong,12),/OUTPUT_VALIDATION_FAILED/);
});

test('actual-output gate rejects unexpected codec, dimensions, frames, rate and audio stream',()=>{
  for(const [key,value] of [['codec_name','vp9'],['width',1280],['height',720],['pix_fmt','yuv444p'],['avg_frame_rate','24/1'],['nb_frames',undefined]]){
    const metadata=validProbe();metadata.streams[0][key]=value;assert.throws(()=>validateOutputProbe(metadata,12),/OUTPUT_VALIDATION_FAILED/);
  }
  const metadata=validProbe();metadata.streams.push({codec_type:'audio'});assert.throws(()=>validateOutputProbe(metadata,12),/OUTPUT_VALIDATION_FAILED/);
  for(const bad of [null,{}, {streams:[null],format:{duration:'12'}}, {streams:[],format:{duration:'12'}}])assert.throws(()=>validateOutputProbe(bad,12),/OUTPUT_VALIDATION_FAILED/);
});
