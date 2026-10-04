import test from 'node:test';
import assert from 'node:assert/strict';
import {allowedLinearUrl, linearDocuments, linearSha256, linearTaskSha256, projectLinearMirror} from './linear-mirror.mjs';

function fixture() {
  const plan = {tasks: [
    {id: 'L001', title: 'First task', status: 'pending', dependencies: [], acceptance: ['Real first result'], evidence: [], blockers: [], execution: {mode: 'manual'}},
    {id: 'L002', title: 'Second task', status: 'in_progress', dependencies: ['L001'], acceptance: ['Real second result'], evidence: [], blockers: [], execution: {mode: 'manual'}},
    {id: 'L003', title: 'Third task', status: 'completed', dependencies: ['L001', 'L002'], acceptance: ['Real third result'], evidence: ['proof.json'], blockers: [], execution: {mode: 'manual'}},
    {id: 'L004', title: 'Blocked task', status: 'blocked', dependencies: ['L002'], acceptance: ['Unblock and prove'], evidence: [], blockers: ['Receiving unavailable'], execution: {mode: 'manual'}},
  ]};
  const ids = Object.fromEntries(plan.tasks.map((task, index) => [task.id, `DR-${497 + index}`]));
  const hashes = Object.fromEntries(linearDocuments.map(document => [document.sourceFile, linearSha256(`Current ${document.sourceFile}`)]));
  const receipt = {schemaVersion: 2, status: 'published-verified', verifiedAt: '2026-10-04T14:00:00Z',
    project: {id: 'P-UNI-45', name: 'Coastal launch', url: 'https://linear.app/unite-group/project/coastal-launch-abc'},
    team: {id: 'T-UNI', name: 'Owned products'},
    issues: plan.tasks.map(task => ({stableTaskId: task.id, remoteId: ids[task.id],
      remoteUrl: `https://linear.app/unite-group/issue/${ids[task.id]}/task`,
      sourceState: task.status, remoteState: {pending: 'Backlog', blocked: 'Backlog', in_progress: 'In Progress', completed: 'Done'}[task.status],
      sourceTaskSha256: linearTaskSha256(task), dependsOnStableIds: [...task.dependencies],
      blockedByRemoteIds: task.dependencies.map(id => ids[id]), readBackVerified: true})),
    documents: linearDocuments.map((document, index) => ({sourceFile: document.sourceFile, remoteId: `D-UNI-${index + 1}`,
      remoteUrl: `https://linear.app/unite-group/document/document-${index + 1}`, sourceSha256: hashes[document.sourceFile], readBackVerified: true})),
  };
  return {plan, receipt, hashes, evaluate: (currentPlan = plan, currentReceipt = receipt, currentHashes = hashes) => projectLinearMirror(currentPlan, currentReceipt, {documentSha256: currentHashes})};
}

test('complete current source and six read-back documents verify tool aliases and explicit blocked Backlog', () => {
  const f = fixture(), result = f.evaluate();
  assert.equal(result.publicationStatus, 'published-verified');
  assert.equal(result.synced, true); assert.equal(result.verifiedIssueCount, 4); assert.equal(result.verifiedDocumentCount, 6);
  assert.equal(result.project.id, 'P-UNI-45'); assert.equal(result.team.id, 'T-UNI');
  assert.equal(result.issues[0].remoteIdentifier, 'DR-497');
  assert.equal(result.issues[3].currentSourceState, 'blocked'); assert.equal(result.issues[3].remoteState, 'Backlog');
});

test('canonical task hashes sort every object, retain Unicode, array order and all task fields', () => {
  const a = {b: [{z: 2, a: 1}], a: 'café'}, b = {a: 'café', b: [{a: 1, z: 2}]};
  assert.equal(linearTaskSha256(a), linearSha256('{"a":"café","b":[{"a":1,"z":2}]}'));
  assert.equal(linearTaskSha256(a), linearTaskSha256(b));
  assert.notEqual(linearTaskSha256({items: ['a', 'b']}), linearTaskSha256({items: ['b', 'a']}));
});

test('UUID identities work alongside provider aliases without accepting local task keys', () => {
  const f = fixture(); f.receipt.issues[0].remoteId = '3f032c09-d16f-4271-b408-246cf09a3f31';
  for (const issue of f.receipt.issues) issue.blockedByRemoteIds = issue.dependsOnStableIds.map(id => f.receipt.issues.find(record => record.stableTaskId === id).remoteId);
  assert.equal(f.evaluate().synced, true);
  assert.equal(f.evaluate().issues[0].remoteIdentifier, 'DR-497');
  assert.equal(f.evaluate().issues[0].remoteId, '3f032c09-d16f-4271-b408-246cf09a3f31');
  f.receipt.issues[0].remoteId = 'L001';
  assert.equal(f.evaluate().publicationStatus, 'published-needs-sync'); assert.equal(f.evaluate().issues[0].remoteId, null);
});

test('missing and legacy blocked receipts never break the authoritative local queue', () => {
  const f = fixture();
  assert.equal(f.evaluate(f.plan, null).publicationStatus, 'not-published');
  const legacy = {schemaVersion: 1, status: 'blocked-authentication', errorCode: 'UNAUTHORIZED', remoteWritesPerformed: false};
  const result = f.evaluate(f.plan, legacy);
  assert.equal(result.publicationStatus, 'blocked-authentication'); assert.equal(result.issues.length, f.plan.tasks.length);
  assert(result.issues.every(issue => issue.remoteId === null));
});

test('partial and extra issue sets refuse verification while retaining unambiguous remote identities', () => {
  const f = fixture(), partial = structuredClone(f.receipt); partial.issues.pop();
  const result = f.evaluate(f.plan, partial);
  assert.equal(result.publicationStatus, 'published-needs-sync'); assert.equal(result.issues[0].remoteId, 'DR-497'); assert.equal(result.issues[3].remoteId, null);
  partial.issues.push({...f.receipt.issues[3], stableTaskId: 'L999'});
  assert.equal(f.evaluate(f.plan, partial).synced, false);
});

test('duplicate stable keys, remote IDs and issue URL identities cannot masquerade as a one-to-one mirror', () => {
  for (const mutate of [
    value => value.issues.push({...value.issues[0]}),
    value => { value.issues[1].remoteId = value.issues[0].remoteId; value.issues[1].remoteUrl = value.issues[0].remoteUrl; },
    value => { value.issues[1].remoteId = '3f032c09-d16f-4271-b408-246cf09a3f31'; value.issues[1].remoteUrl = value.issues[0].remoteUrl + '-other-slug'; },
  ]) {
    const f = fixture(); mutate(f.receipt); const result = f.evaluate();
    assert.equal(result.synced, false); assert.equal(result.issues[0].remoteId, null);
  }
});

test('false read-back, absent fingerprints and invalid metadata refuse a claimed verified receipt', () => {
  for (const mutate of [
    value => { value.issues[0].readBackVerified = false; },
    value => { delete value.issues[0].sourceTaskSha256; },
    value => { value.documents[0].readBackVerified = 'true'; },
    value => { value.project.id = 'L001'; },
    value => { value.team = null; },
    value => { value.verifiedAt = 'not a time'; },
  ]) { const f = fixture(); mutate(f.receipt); assert.equal(f.evaluate().publicationStatus, 'published-needs-sync'); }
});

test('source status or any title, criteria, evidence, blocker or execution drift preserves IDs but needs sync', () => {
  for (const mutate of [
    value => { value.status = 'completed'; }, value => { value.title = 'Changed'; },
    value => { value.acceptance.push('New criterion'); }, value => { value.evidence.push('new-proof.json'); },
    value => { value.blockers.push('New blocker'); }, value => { value.execution.timeoutMs = 5000; },
  ]) {
    const f = fixture(); mutate(f.plan.tasks[0]); const result = f.evaluate();
    assert.equal(result.publicationStatus, 'published-needs-sync'); assert.equal(result.issues[0].remoteId, 'DR-497');
    assert(result.issues[0].reasons.includes('source-task-changed-or-unrecorded'));
  }
});

test('required source and remote dependencies agree; unrelated external relations are preserved', () => {
  const f = fixture(); f.receipt.issues[1].blockedByRemoteIds.push('OTHER-45');
  assert.equal(f.evaluate().synced, true);
  f.receipt.issues[1].blockedByRemoteIds = ['OTHER-45']; assert.equal(f.evaluate().synced, false);
  f.receipt.issues[1].blockedByRemoteIds = ['DR-497', 'DR-499']; assert.equal(f.evaluate().synced, false);
  f.receipt.issues[1].blockedByRemoteIds = ['DR-497', 'OTHER-45', 'OTHER-45']; assert.equal(f.evaluate().synced, false);
  const changed = fixture(); changed.plan.tasks[1].dependencies = [];
  assert.equal(changed.evaluate().publicationStatus, 'published-needs-sync'); assert.equal(changed.evaluate().issues[1].remoteId, 'DR-498');
});

test('remote state and source dependency read-back must match the authoritative plan', () => {
  for (const mutate of [
    value => { value.issues[3].remoteState = 'Done'; },
    value => { value.issues[1].dependsOnStableIds = []; },
    value => { value.issues[1].blockedByRemoteIds = []; },
  ]) { const f = fixture(); mutate(f.receipt); assert.equal(f.evaluate().synced, false); }
});

test('dependency aliases resolve to owned UUID identities and cannot hide extra owned relations', () => {
  const f = fixture(), uuid = '3f032c09-d16f-4271-b408-246cf09a3f31';
  f.receipt.issues[0].remoteId = uuid;
  // Existing alias references still identify the required first task.
  assert.equal(f.evaluate().synced, true);
  f.receipt.issues[1].blockedByRemoteIds.push(uuid); assert.equal(f.evaluate().synced, false);
  const extra = fixture(); extra.receipt.issues[1].remoteId = uuid;
  extra.receipt.issues[0].blockedByRemoteIds = ['DR-498'];
  assert.equal(extra.evaluate().synced, false);
});

test('all six current document byte hashes and unambiguous read-back identities are required', () => {
  const f = fixture(); assert.equal(projectLinearMirror(f.plan, f.receipt).synced, false);
  const hashes = {...f.hashes, 'plan.md': linearSha256('Changed plan bytes')}; assert.equal(f.evaluate(f.plan, f.receipt, hashes).synced, false);
  for (const mutate of [
    value => value.documents.pop(), value => { delete value.documents[0].sourceSha256; },
    value => { value.documents[1].remoteId = value.documents[0].remoteId; },
    value => { value.documents[0].sourceFile = 'unknown.md'; },
  ]) { const g = fixture(); mutate(g.receipt); assert.equal(g.evaluate().synced, false); }
});

test('Linear URLs reject external hosts, credentials and alias disagreement without inventing document routes', () => {
  for (const url of ['http://linear.app/unite-group/document/a', 'https://linear.app.evil.test/unite-group/document/a',
    'https://user:secret@linear.app/unite-group/document/a', 'https://linear.app:8443/unite-group/document/a',
    'https://linear.app/unite-group\\document/a', 'https://linear.app/unite-group/document/a\n']) assert.equal(allowedLinearUrl(url, 'document'), null);
  assert(allowedLinearUrl('https://linear.app/unite-group/docs/real-document', 'document'));
  const f = fixture(); f.receipt.issues[0].remoteUrl = 'https://linear.app/unite-group/issue/DR-999/title';
  assert.equal(f.evaluate().issues[0].remoteId, null);
  const other = fixture(); other.receipt.documents[0].remoteUrl = 'https://linear.app/other-workspace/document/a'; assert.equal(other.evaluate().synced, false);
});
