import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {readPlan} from '../automation/plan.mjs';
import {linearDocuments,linearSha256,projectLinearMirror} from './linear-mirror.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
test('launch DAG keeps future USD settlement out of the mandatory ANZ release path',()=>{
 const {plan,byId}=readPlan(root);
 const ancestors=new Set();function visit(id){for(const dep of byId.get(id).dependencies)if(!ancestors.has(dep)){ancestors.add(dep);visit(dep)}}visit('L046');
 assert(ancestors.has('L024'));assert(ancestors.has('L072'));assert(!ancestors.has('L075'));assert(!ancestors.has('L077'));
 assert.equal(plan.scope.firstPublicLaunch,'Australia/New Zealand first: free visitors + instant paid AUD booth bookings');
 assert.equal(byId.get('L075').launchPhase,'international');
 assert(ancestors.has('L068'));assert(ancestors.has('L074'));
 const checkoutAncestors=new Set();function checkoutVisit(id){for(const dep of byId.get(id).dependencies)if(!checkoutAncestors.has(dep)){checkoutAncestors.add(dep);checkoutVisit(dep)}}checkoutVisit('L024');
 assert(!checkoutAncestors.has('L040'));assert(!checkoutAncestors.has('L041'));
});
test('unconfigured source tasks wait for reviewed feature bootstrap instead of dispatching through empty artifact contracts',()=>{
 const {plan,byId}=readPlan(root);
 for(const id of ['L066','L067'])assert.equal(byId.get(id).execution.mode,'manual');
 for(const t of plan.tasks.filter(t=>t.execution.mode==='agent'&&!t.execution.allowedPaths?.length))assert(t.dependencies.includes('L067'),t.id);
 assert(byId.get('L067').acceptance.some(x=>x.includes('registered independently tested feature handler')));
 assert(byId.get('L059').execution.referencePaths.includes('docs/launch/product-projects.md'));
 assert(byId.get('L064').acceptance.some(x=>x.includes('changes completed')));
});
test('all thirty historical keys map to real launch work without carrying prototype done into production',()=>{
 const {byId}=readPlan(root);const map=JSON.parse(read('legacy-task-map.json'));
 assert.equal(map.tasks.length,30);assert.equal(new Set(map.tasks.map(t=>t.legacyId)).size,30);
 for(const t of map.tasks){assert(t.launchTaskIds.length,t.legacyId);for(const id of t.launchTaskIds)assert(byId.has(id),id)}
 for(const id of ['L006','L009','L014','L024','L046','L069'])assert.notEqual(byId.get(id).status,'completed',id);
 // L002 was subsequently completed by an actual source transfer, independently
 // verified below and in recovery-preview.test.mjs, rather than inherited state.
 const recovery=JSON.parse(read('docs/launch/mini-source-recovery.json'));
 assert.equal(byId.get('L002').status,'completed');
 assert(byId.get('L002').evidence.includes('sources/mini-recovery/20261004/manifest.json'));
 assert.equal(recovery.filesVerified,98);assert.equal(recovery.canonicalHashesUnchanged,true);
 assert.equal(recovery.manifestSha256,'e266ecd91f86913be81a612c69b423c5666074ca4fe3630fc6a73e373dcff58d');
});
test('programme register preserves the actual twelve runtime IDs and labels unbuilt programmes',()=>{
 const source=read('tools/coastal/expo.mjs');const section=source.slice(source.indexOf('const zones='),source.indexOf('const resources='));
 const zones=[...section.matchAll(/\{id:'([^']+)',name:'([^']+)'/g)],ids=zones.map(m=>m[1]);const program=JSON.parse(read('docs/launch/zone-programme.json'));
 assert.equal(ids.length,12);assert.deepEqual(program.zones.map(z=>z.id),ids);assert.deepEqual(program.zones.map(z=>z.name),zones.map(m=>m[2]));
 assert(program.zones.every(z=>!z.accessibleRoute.productionAccepted&&z.releaseApproval.includes('pending')));
 assert(program.subspaces.find(s=>s.id==='games').status.includes('not integrated'));
});
test('generated plan/CSV/Linear documents match the execution source',()=>{
 const r=spawnSync(process.execPath,['tools/launch/generate-views.mjs','--check'],{cwd:root,encoding:'utf8'});
 assert.equal(r.status,0,r.stderr||r.stdout);
 const p=JSON.parse(read('launch-tasks.json'));const exportPlan=JSON.parse(read('linear-import.json'));
 let publication=null;try{publication=JSON.parse(read('docs/launch/linear-publication.json'))}catch{}
 const documentHashes=Object.fromEntries(linearDocuments.map(document=>[document.sourceFile,linearSha256(read(document.sourceFile))]));
 const mirror=projectLinearMirror(p,publication,{documentSha256:documentHashes});
 assert.equal(exportPlan.publicationStatus,mirror.publicationStatus);assert.equal(exportPlan.issues.length,p.tasks.length);
 assert.equal(exportPlan.project.id,mirror.project?.id??null);assert.deepEqual(exportPlan.team,mirror.team);
 assert.deepEqual(exportPlan.documents.map(document=>document.sourceFile),linearDocuments.map(document=>document.sourceFile));
 for(const [index,issue]of exportPlan.issues.entries()){
  const observed=mirror.issues[index];
  assert.equal(issue.key,p.tasks[index].id);assert.equal(issue.state,p.tasks[index].status);
  assert.equal(issue.linearId,observed.remoteId);assert.equal(issue.linearUrl,observed.remoteUrl);
  assert.equal(issue.linearIdentifier,observed.remoteIdentifier);
  assert.equal(issue.sourceTaskSha256,observed.sourceTaskSha256);
  assert.equal(issue.mirrorStatus,observed.synced?'verified-current':'needs-sync');
 }
 for(const [index,document]of exportPlan.documents.entries()){
  assert.equal(document.content,read(document.sourceFile));
  assert.equal(document.linearId,mirror.documents[index].remoteId);
  assert.equal(document.linearUrl,mirror.documents[index].remoteUrl);
  assert.equal(document.sourceSha256,documentHashes[document.sourceFile]);
 }
});
test('launch documents and completed task evidence resolve to real local files',()=>{
 const {plan}=readPlan(root);
 for(const file of ['intent.md','build.md','PRODUCT.md','DESIGN.md','plan.md','docs/launch/journeys.md','docs/launch/commercial-operations.md','docs/launch/decisions.md','docs/launch/release-gates.md','docs/launch/promotion.md','docs/launch/system-inventory.md','docs/launch/product-projects.md','docs/launch/automation.md']){
  assert(fs.existsSync(path.join(root,file)),file);
  for(const m of read(file).matchAll(/\]\(([^)]+)\)/g)){
   const target=m[1].replace(/^<([^>]+)>$/,'$1').split('#')[0];if(!target||/^[a-z]+:\/\//i.test(target))continue;
   assert(fs.existsSync(path.resolve(root,path.dirname(file),target)),`${file} -> ${target}`);
  }
 }
 for(const t of plan.tasks.filter(t=>t.status==='completed')){assert(t.evidence.length,t.id);for(const f of t.evidence)assert(fs.existsSync(path.join(root,f)),`${t.id}: ${f}`)}
});
