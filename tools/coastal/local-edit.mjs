/** Trusted local handoff adapter. Upstream Open Edits is metadata only, never executed. */
import {createHash} from 'node:crypto';
import {constants as fsConstants} from 'node:fs';
import {open, lstat, realpath, mkdir, mkdtemp, writeFile, rename, readFile, stat} from 'node:fs/promises';
import {resolve, relative, dirname, basename, extname, join} from 'node:path';
import {spawn} from 'node:child_process';
import {pathToFileURL, fileURLToPath} from 'node:url';
import {planMediaJob} from './media-job-plan.mjs';

export const UPSTREAM_PIN = '7fbd74651ea945711792b207e8a9f0a167f78132';
const REPOSITORY = 'https://github.com/kevinbadi/open-edits.git';
const RUN_ROOT = 'work/media-edits';
const MAX_INPUT = 128 * 1024 * 1024;
const FONT = '/usr/share/fonts/truetype/open-sans/OpenSans-Regular.ttf';
const hash = value => createHash('sha256').update(value).digest('hex');
const fail = code => { throw Error(code); };
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const keys = (v, names, code) => { if (!object(v) || ![Object.prototype,null].includes(Object.getPrototypeOf(v)) || Object.keys(v).some(k => !names.includes(k)) || names.some(k => !Object.hasOwn(v,k))) fail(code); };
const sha = v => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
const revision = v => typeof v === 'string' && /^[a-f0-9]{40}$/.test(v);
const identifier = v => typeof v === 'string' && /^[a-z0-9][a-z0-9-]{0,59}$/.test(v);
const plain = (v, max) => typeof v === 'string' && v.length > 0 && v.length <= max && !/[\u0000-\u001f\u007f<>]/.test(v);
const json = (buffer, code) => { try { return JSON.parse(buffer.toString('utf8')); } catch { fail(code); } };
// Filename guard only: approved local sources still require content/provenance review.
const conventionalSecretName = s => /(?:^|[._-])(?:env|auth|oauth|secrets?|credentials?|tokens?|passwords?|passwd|private[._-]?keys?|api[._-]?keys?|access[._-]?keys?|service[._-]?accounts?)(?:$|[._-])/i.test(s)
  || /^id_(?:rsa|dsa|ecdsa|ed25519)(?:$|\.)/i.test(s) || /\.(?:pem|key|p12|pfx|keystore)$/i.test(s);

export function safeRelativePath(value) {
  if (typeof value !== 'string' || value.length > 260 || !/^(work|models|docs|sources)\//.test(value)
    || value.split('/').some(s => !s || s.startsWith('.') || !/^[A-Za-z0-9_@.-]+$/.test(s))) fail('UNSAFE_PATH');
  if (value.split('/').some(conventionalSecretName)) fail('CONVENTIONAL_SECRET_PATH_REJECTED');
  return value;
}

async function noSymlink(root, rel) {
  safeRelativePath(rel);
  let current = root;
  for (const part of rel.split('/')) {
    current = join(current, part);
    if ((await lstat(current)).isSymbolicLink()) fail('SYMLINK_REJECTED');
  }
  const actual = await realpath(current);
  if (relative(root, actual).startsWith('..') || actual === root) fail('PATH_ESCAPE');
  return actual;
}

async function boundedLocalRead(path, maximum) {
  const entry = await lstat(path);
  if (!entry.isFile()) fail('REGULAR_FILE_REQUIRED');
  if (entry.size < 1 || entry.size > maximum) fail('INPUT_SIZE_LIMIT');
  // Nonblocking prevents a replaced FIFO from blocking between lstat and open.
  const fd = await open(path, fsConstants.O_RDONLY | fsConstants.O_NOFOLLOW | fsConstants.O_NONBLOCK);
  try {
    const before = await fd.stat();
    if (!before.isFile()) fail('REGULAR_FILE_REQUIRED');
    if (before.dev !== entry.dev || before.ino !== entry.ino) fail('INPUT_CHANGED');
    if (before.size < 1 || before.size > maximum) fail('INPUT_SIZE_LIMIT');
    const buffer = await fd.readFile();
    const after = await fd.stat();
    if (before.size !== after.size || before.mtimeMs !== after.mtimeMs || buffer.length !== before.size) fail('INPUT_CHANGED');
    return buffer;
  } finally { await fd.close(); }
}

async function checkedFile(root, ref, maximum = MAX_INPUT) {
  keys(ref, ['path', 'sha256'], 'INVALID_REFERENCE_FIELDS');
  if (!sha(ref.sha256)) fail('INVALID_HASH');
  const path = await noSymlink(root, ref.path);
  const buffer = await boundedLocalRead(path, maximum);
  if (hash(buffer) !== ref.sha256) fail('HASH_MISMATCH');
  return {buffer, bytes: buffer.length, sha256: ref.sha256, path: ref.path};
}

function pngDimensions(buffer) {
  if (buffer.length < 33 || !buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
    || buffer.toString('ascii', 12, 16) !== 'IHDR') fail('INVALID_PNG');
  const width = buffer.readUInt32BE(16), height = buffer.readUInt32BE(20);
  if (!width || !height || width > 8192 || height > 8192 || width * height > 40_000_000) fail('IMAGE_DIMENSION_LIMIT');
  return {width, height};
}

function validateCaptions(data, duration) {
  keys(data, ['schema', 'purpose', 'cues'], 'INVALID_CAPTION_FIELDS');
  if (data.schema !== 'coastal-editorial-captions-v1' || !['on-screen-copy-not-transcript', 'reviewed-transcript'].includes(data.purpose)
    || !Array.isArray(data.cues) || data.cues.length > 40) fail('INVALID_CAPTIONS');
  let previousEnd = 0, previousEndMs = 0;
  for (const cue of data.cues) {
    keys(cue, ['start', 'end', 'text'], 'INVALID_CUE_FIELDS');
    if (!Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.start < previousEnd || cue.end <= cue.start
      || cue.end > duration || !plain(cue.text, 180)) fail('INVALID_CUE');
    const startMs = Math.round(cue.start * 1000), endMs = Math.round(cue.end * 1000);
    if (startMs < previousEndMs || endMs <= startMs || endMs > Math.round(duration * 1000)) fail('INVALID_CUE_MILLISECOND_TIMING');
    previousEnd = cue.end;
    previousEndMs = endMs;
  }
  return data;
}

function timestamp(seconds, separator) {
  const total = Math.round(seconds * 1000);
  return `${String(Math.floor(total / 3600000)).padStart(2,'0')}:${String(Math.floor(total / 60000) % 60).padStart(2,'0')}:${String(Math.floor(total / 1000) % 60).padStart(2,'0')}${separator}${String(total % 1000).padStart(3,'0')}`;
}

export function captionSidecars(captions) {
  validateCaptions(captions,12);
  return {
    srt: captions.cues.map((c, i) => `${i + 1}\n${timestamp(c.start, ',')} --> ${timestamp(c.end, ',')}\n${c.text}\n`).join('\n'),
    vtt: 'WEBVTT\n\n' + captions.cues.map(c => `${timestamp(c.start, '.')} --> ${timestamp(c.end, '.')}\n${c.text}\n`).join('\n')
  };
}

/** No execution or output writes. Exact source bytes are held after verification for later copying. */
export async function prepareHandoff(input, workspace) {
  keys(input, ['schema','id','upstream','sourceRevision','scene','provenance','assets','captions','durationSeconds','profile','rights'], 'INVALID_MANIFEST_FIELDS');
  if (input.schema !== 'coastal-local-edit-v1' || !identifier(input.id) || !revision(input.sourceRevision)
    || input.profile !== 'landscape-1080p30-private-still-montage' || !Number.isFinite(input.durationSeconds)
    || input.durationSeconds < 10 || input.durationSeconds > 12) fail('INVALID_MANIFEST');
  keys(input.upstream, ['repository','commit','skill'], 'INVALID_UPSTREAM_FIELDS');
  if (input.upstream.repository !== REPOSITORY || input.upstream.commit !== UPSTREAM_PIN
    || input.upstream.skill !== 'fireship-style-edit') fail('UNREVIEWED_UPSTREAM');
  keys(input.rights, ['status','reviewedFor','credits'], 'INVALID_RIGHTS_FIELDS');
  if (!['owned-capture-with-licensed-scene','needs-review'].includes(input.rights.status)
    || input.rights.reviewedFor !== 'private-draft' || !Array.isArray(input.rights.credits)
    || input.rights.credits.length < 1 || input.rights.credits.length > 4 || input.rights.credits.some(c => !plain(c, 170))) fail('INVALID_RIGHTS');
  if (!Array.isArray(input.assets) || input.assets.length < 1 || input.assets.length > 4
    || !Array.isArray(input.provenance) || input.provenance.length < 3 || input.provenance.length > 12) fail('INVALID_INPUT_COUNTS');
  const root = await realpath(workspace);
  const scene = await checkedFile(root, input.scene);
  if (!input.scene.path.endsWith('.glb') || scene.buffer.toString('ascii',0,4) !== 'glTF') fail('INVALID_SCENE');
  const provenance = [], roles = new Set();
  for (const p of input.provenance) {
    keys(p, ['role','path','sha256'], 'INVALID_PROVENANCE_FIELDS');
    if (!identifier(p.role) || roles.has(p.role) || !/\.(json|md|txt)$/.test(p.path) && basename(p.path) !== 'LICENSE') fail('INVALID_PROVENANCE');
    roles.add(p.role);
    provenance.push({...await checkedFile(root, {path:p.path,sha256:p.sha256}, 2_000_000), role:p.role});
  }
  if (!roles.has('source-custody') || !roles.has('browser-proof') || !roles.has('licence-sofa')) fail('PROVENANCE_REQUIRED');
  const custody = json(provenance.find(p => p.role === 'source-custody').buffer, 'INVALID_CUSTODY_JSON');
  const proof = json(provenance.find(p => p.role === 'browser-proof').buffer, 'INVALID_PROOF_JSON');
  if (custody.schema !== 'coastal-mini-source-custody-v1' || !Array.isArray(custody.files)
    || !custody.files.some(f => `${custody.targetPrefix}/${f.path}` === input.scene.path && f.sha256 === input.scene.sha256)) fail('SCENE_CUSTODY_MISMATCH');
  if (proof.schema !== 'coastal-recovered-browser-proof-v1' || proof.revision !== input.sourceRevision
    || proof.sourceStable !== true || !Array.isArray(proof.screenshots)) fail('PROOF_REVISION_MISMATCH');
  const assets = [], ids = new Set();
  let sum = 0;
  for (const a of input.assets) {
    keys(a, ['id','kind','path','sha256','durationSeconds'], 'INVALID_ASSET_FIELDS');
    if (!identifier(a.id) || ids.has(a.id) || !['still','video'].includes(a.kind) || !Number.isFinite(a.durationSeconds)
      || a.durationSeconds <= 0 || a.durationSeconds > 12 || Math.abs(a.durationSeconds * 30 - Math.round(a.durationSeconds * 30)) > 1e-7) fail('INVALID_ASSET');
    ids.add(a.id); sum += a.durationSeconds;
    const file = await checkedFile(root, {path:a.path,sha256:a.sha256});
    if (!/^(work|models|docs)\//.test(a.path)) fail('PLANNER_REFERENCE_ROOT');
    let dimensions = null;
    if (a.kind === 'still') {
      if (extname(a.path) !== '.png') fail('PNG_STILL_REQUIRED');
      dimensions = pngDimensions(file.buffer);
      const proofPath = relative(dirname(input.provenance.find(p => p.role === 'browser-proof').path), a.path);
      if (!proof.screenshots.some(p => p.path === proofPath && p.sha256 === a.sha256 && p.unaltered === true
        && p.imageSize?.width === dimensions.width && p.imageSize?.height === dimensions.height)) fail('CAPTURE_PROOF_MISMATCH');
    } else {
      if (!/\.(mp4|webm)$/.test(a.path)) fail('LOCAL_VIDEO_REQUIRED');
      if (a.path.endsWith('.mp4') ? file.buffer.toString('ascii',4,8) !== 'ftyp' : !file.buffer.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3]))) fail('INVALID_VIDEO_SIGNATURE');
    }
    assets.push({...a, ...file, dimensions});
  }
  if (Math.abs(sum - input.durationSeconds) > 1e-7) fail('DURATION_MISMATCH');
  const captionFile = await checkedFile(root, input.captions, 32_000);
  if (!input.captions.path.endsWith('.json')) fail('CAPTION_JSON_REQUIRED');
  const captions = validateCaptions(json(captionFile.buffer, 'INVALID_CAPTION_JSON'), input.durationSeconds);
  const manifestSha256 = hash(JSON.stringify(input));
  const adapterSha256 = hash(await readFile(fileURLToPath(import.meta.url)));
  const plannerSha256 = hash(await readFile(fileURLToPath(new URL('./media-job-plan.mjs',import.meta.url))));
  const workflowSha256 = hash(JSON.stringify({manifestSha256,adapterSha256,plannerSha256}));
  const plan = planMediaJob({id: input.id, provider:'ffmpeg', kind:'assemble',
    brief:'Assemble a private, labelled still-preview montage from unchanged source captures; preserve editable captions and licence notices for human review.',
    sceneSha256:input.scene.sha256, workflowSha256,
    references:input.assets.map(a => ({path:a.path,sha256:a.sha256})),
    rights:input.rights.status === 'needs-review' ? 'needs-review' : 'verified-licensed', budgetCredits:0});
  const handoff = {schema:'coastal-open-edits-handoff-v1', status:'prepared-for-human-review',
    manifestSha256, workflow:{workflowSha256,adapterSha256,plannerSha256}, upstream:input.upstream, upstreamExecution:false, sourceRevision:input.sourceRevision,
    scene:input.scene, orderedSources:input.assets, provenance:input.provenance,
    captions:{...input.captions,purpose:captions.purpose,exports:['captions.json','captions.srt','captions.vtt']},
    durationSeconds:input.durationSeconds, profile:input.profile, rights:input.rights, plan,
    humanApprovalRequired:true, publicationAuthorized:false, providerSubmission:false,
    gates:['Review actual draft, captions, source identity and licences','Owner visual and content approval before public promotion',
      'A still montage does not establish a walkthrough, certification, payment readiness or booth availability'],
    scope:'Local editable metadata and optional bounded FFmpeg still assembly. No upstream Python, model, provider, network, secret, database, payment or publishing operation.'};
  return {root,input,assets,provenance,captionFile,captions,handoff};
}

async function runDirectory(root, id) {
  let current = root;
  for (const segment of RUN_ROOT.split('/')) {
    current = join(current, segment);
    await mkdir(current, {mode:0o700}).catch(e => { if (e.code !== 'EEXIST') throw e; });
    const info = await lstat(current);
    if (info.isSymbolicLink() || !info.isDirectory()) fail('UNSAFE_OUTPUT_DIRECTORY');
  }
  return mkdtemp(join(current, `${id}-`));
}

async function writeBundle(prepared, run) {
  const sidecars = captionSidecars(prepared.captions);
  for (let i = 0; i < prepared.assets.length; i++) {
    await writeFile(join(run, `input-${i}${extname(prepared.assets[i].path)}`), prepared.assets[i].buffer, {flag:'wx',mode:0o600});
  }
  for (const p of prepared.provenance) await writeFile(join(run, `${p.role}${extname(p.path) || '.txt'}`), p.buffer, {flag:'wx',mode:0o600});
  await writeFile(join(run,'captions.json'),prepared.captionFile.buffer,{flag:'wx',mode:0o600});
  await writeFile(join(run,'captions.srt'),sidecars.srt,{flag:'wx',mode:0o600});
  await writeFile(join(run,'captions.vtt'),sidecars.vtt,{flag:'wx',mode:0o600});
  await writeFile(join(run,'manifest.json'),JSON.stringify(prepared.input,null,2)+'\n',{flag:'wx',mode:0o600});
  await writeFile(join(run,'handoff.json'),JSON.stringify(prepared.handoff,null,2)+'\n',{flag:'wx',mode:0o600});
}

export async function writeHandoff(input, workspace) {
  const prepared = await prepareHandoff(input, workspace);
  const run = await runDirectory(prepared.root, input.id);
  await writeBundle(prepared, run);
  return {run:relative(prepared.root,run),handoff:prepared.handoff};
}

/** Only fixed reviewed binaries/argv, no shell, inherited secrets, URL or user executable. */
async function boundedProcess(binary, args, cwd, timeoutMs, outputPath = null) {
  return new Promise((accept,reject) => {
    const child = spawn(binary,args,{cwd,shell:false,env:{PATH:'/usr/bin:/bin',LANG:'C.UTF-8'},stdio:['ignore','pipe','pipe']});
    let stdout = '', stderr = '', failure = null;
    const stop = code => { if (!failure) failure = Error(code); child.kill('SIGKILL'); };
    const timer = setTimeout(() => stop('EXECUTION_TIMEOUT'),timeoutMs);
    const monitor = outputPath ? setInterval(async () => {
      try { if ((await stat(outputPath)).size > 512 * 1024 * 1024) stop('OUTPUT_SIZE_LIMIT'); }
      catch(e) { if (e.code !== 'ENOENT') stop('OUTPUT_MONITOR_FAILED'); }
    },250) : null;
    child.stdout.on('data', d => { stdout += d.toString(); if (stdout.length > 1_000_000) stop('PROCESS_OUTPUT_LIMIT'); });
    child.stderr.on('data', d => { stderr = (stderr + d.toString()).slice(-16000); });
    child.on('error', e => { clearTimeout(timer); if(monitor)clearInterval(monitor); reject(e); });
    child.on('close', code => { clearTimeout(timer); if(monitor)clearInterval(monitor);
      if (failure) reject(failure); else if(code !== 0) reject(Error(`LOCAL_PROCESS_FAILED: ${stderr.slice(-3000)}`)); else accept({stdout,stderr}); });
  });
}

/** Pure output gate shared by the actual renderer and regression tests. */
export function validateOutputProbe(metadata, expectedDuration) {
  const streamsInfo = metadata?.streams;
  const rawDuration = metadata?.format?.duration;
  const duration = (typeof rawDuration === 'number' || typeof rawDuration === 'string' && /^\d+(?:\.\d+)?$/.test(rawDuration)) ? Number(rawDuration) : NaN;
  if (!Number.isFinite(expectedDuration) || expectedDuration <= 0 || !Number.isFinite(duration) || duration <= 0
    || !Array.isArray(streamsInfo) || streamsInfo.length !== 1 || !object(streamsInfo[0]) || streamsInfo[0].codec_type !== 'video' || streamsInfo[0].codec_name !== 'h264'
    || streamsInfo[0].width !== 1920 || streamsInfo[0].height !== 1080 || streamsInfo[0].pix_fmt !== 'yuv420p'
    || streamsInfo[0].avg_frame_rate !== '30/1' || Number(streamsInfo[0].nb_frames) !== Math.round(expectedDuration * 30)
    || Math.abs(duration - expectedDuration) > 0.04) fail('OUTPUT_VALIDATION_FAILED');
  return {stream:streamsInfo[0],durationSeconds:duration};
}

export async function assembleStillMontage(input, workspace) {
  // Revalidate all references for every execution; stale handoffs grant no authority.
  const prepared = await prepareHandoff(input,workspace);
  if (input.rights.status !== 'owned-capture-with-licensed-scene') fail('RIGHTS_REVIEW_REQUIRED');
  if (prepared.assets.some(a => a.kind !== 'still')) fail('VIDEO_ASSEMBLY_NOT_SUPPORTED');
  if (prepared.captions.purpose !== 'on-screen-copy-not-transcript') fail('SILENT_PREVIEW_COPY_REQUIRED');
  if (!['licence-sofa','licence-chair','licence-three','landscape-provenance'].every(r => prepared.provenance.some(p => p.role === r))) fail('ASSEMBLY_LICENCE_NOTICES_REQUIRED');
  const sofa = prepared.provenance.find(p => p.role === 'licence-sofa').buffer.toString('utf8');
  if (!['Darmstadt Graphics Group GmbH','Eric Chadwick','Fran Calvente','https://creativecommons.org/licenses/by/4.0/legalcode'].every(v => sofa.includes(v))
    || !['Darmstadt Graphics Group GmbH','Eric Chadwick','Fran Calvente','CC BY 4.0','creativecommons.org/licenses/by/4.0'].every(v => input.rights.credits.join(' ').includes(v))) fail('ATTRIBUTION_REQUIRED');
  const run = await runDirectory(prepared.root,input.id);
  await writeBundle(prepared,run);
  await writeFile(join(run,'label.txt'),'WORKING PREVIEW | STILL-PREVIEW MONTAGE',{flag:'wx',mode:0o600});
  await writeFile(join(run,'credits.txt'),input.rights.credits.join('\n'),{flag:'wx',mode:0o600});
  const args = ['-hide_banner','-nostdin','-v','error','-y','-filter_complex_threads','1'];
  for(let i=0;i<prepared.assets.length;i++) args.push('-protocol_whitelist','file,pipe','-loop','1','-framerate','30','-t',String(prepared.assets[i].durationSeconds),'-i',`input-${i}.png`);
  const filters = prepared.assets.map((a,i) => `[${i}:v]scale=1920:820:force_original_aspect_ratio=decrease:flags=lanczos,pad=1920:1080:(ow-iw)/2:115+(820-ih)/2:color=0x101820,setsar=1,fps=30,trim=duration=${a.durationSeconds},setpts=PTS-STARTPTS[v${i}]`);
  const streams = prepared.assets.map((_,i) => `[v${i}]`).join('');
  filters.push(`${streams}concat=n=${prepared.assets.length}:v=1:a=0,drawtext=fontfile=${FONT}:textfile=label.txt:expansion=none:fontsize=32:fontcolor=white:x=48:y=30,drawtext=fontfile=${FONT}:textfile=credits.txt:expansion=none:fontsize=19:line_spacing=4:fontcolor=white:x=30:y=960[out]`);
  args.push('-filter_complex',filters.join(';'),'-map','[out]','-an','-c:v','libx264','-preset','ultrafast','-crf','23','-pix_fmt','yuv420p','-threads','2','-r','30','-frames:v',String(Math.round(input.durationSeconds*30)),'-movflags','+faststart','draft.partial.mp4');
  let result;
  try {
    const ffmpeg = await boundedProcess('/usr/bin/ffmpeg',args,run,120_000,join(run,'draft.partial.mp4'));
    const probe = await boundedProcess('/usr/bin/ffprobe',['-v','error','-show_streams','-show_format','-of','json','draft.partial.mp4'],run,15_000);
    const metadata = json(Buffer.from(probe.stdout),'INVALID_PROBE_JSON');
    const measured = validateOutputProbe(metadata,input.durationSeconds);
    const info = await stat(join(run,'draft.partial.mp4'));
    if (info.size > 512*1024*1024) fail('OUTPUT_SIZE_LIMIT');
    const output = await readFile(join(run,'draft.partial.mp4'));
    // Check sources again after assembly; preserve originals and use only the verified copied bytes.
    await prepareHandoff(input,workspace);
    await rename(join(run,'draft.partial.mp4'),join(run,'draft.mp4'));
    result = {schema:'coastal-local-edit-receipt-v1',status:'rendered-private-draft-pending-human-review',
      sourceRevision:input.sourceRevision,upstreamPin:UPSTREAM_PIN,upstreamExecuted:false,
      planSha256:prepared.handoff.plan.planSha256,manifestSha256:prepared.handoff.manifestSha256,
      workflow:prepared.handoff.workflow,
      inputHashes:input.assets.map(a=>({path:a.path,sha256:a.sha256})),originalsPreserved:true,
      output:{path:relative(prepared.root,join(run,'draft.mp4')),sha256:hash(output),bytes:output.length},
      codec:measured.stream.codec_name,width:1920,height:1080,fps:'30/1',frames:Number(measured.stream.nb_frames),durationSeconds:measured.durationSeconds,audio:false,
      label:'WORKING PREVIEW | STILL-PREVIEW MONTAGE',captionsBurnedIn:false,captionsSeparate:true,
      cost:{providerCharge:0,newDependencies:false,localCompute:true},
      humanApprovalRequired:true,publicationAuthorized:false,paidFallback:false,
      limitations:['Static recovered candidate captures, not a filmed walkthrough','Games headline remains blurry; visual approval pending','Software WebGL capture, not a physical-device or GPU acceptance test','No booth booking, payment, qualification or launch readiness established']};
    await writeFile(join(run,'ffprobe.json'),probe.stdout,{flag:'wx',mode:0o600});
    await writeFile(join(run,'ffmpeg-argv.json'),JSON.stringify({binary:'/usr/bin/ffmpeg',argv:args,shell:false,timeoutMs:120000},null,2)+'\n',{flag:'wx',mode:0o600});
    await writeFile(join(run,'receipt.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx',mode:0o600});
    return {run:relative(prepared.root,run),receipt:result};
  } catch (e) {
    await writeFile(join(run,'failure.json'),JSON.stringify({status:'failed-private-draft',reason:e.message,publicationAuthorized:false},null,2)+'\n',{flag:'wx',mode:0o600});
    throw e;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (!['handoff','assemble-stills'].includes(process.argv[2]) || process.argv.length !== 5) fail('USAGE: node local-edit.mjs handoff|assemble-stills MANIFEST_RELATIVE_PATH WORKSPACE');
    const root = await realpath(process.argv[4]);
    const manifestPath = await noSymlink(root,process.argv[3]);
    if (!manifestPath.endsWith('.json')) fail('MANIFEST_JSON_REQUIRED');
    const input = json(await boundedLocalRead(manifestPath,64_000),'INVALID_MANIFEST_JSON');
    const result = await (process.argv[2] === 'handoff' ? writeHandoff : assembleStillMontage)(input,root);
    process.stdout.write(JSON.stringify(result,null,2)+'\n');
  } catch(e) { process.stderr.write(e.message+'\n'); process.exitCode=1; }
}
