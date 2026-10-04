import test, {after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {CHECKS, OWNED_REPOSITORIES, hashObject, protectedPath, repositoryIdentity, sha, validateProfile, validateTask, validateReview} from './registry.mjs';
import {assertLease, cleanEnvironment, git, gitObjectId, inventory, parseTree, sourceLease, userDirectory, validateCandidate} from './source.mjs';
import {admitChecks, admitReview, assertSealed, atomicJson, exportCandidate, loadRun, prepare, readJson, seal, validateCheckReceipt, validateContainment, verificationRequest, withLock} from './pipeline.mjs';

// A verifier must not write test fixtures into the sealed candidate tree. Use its private writable scratch mount.
const suppliedTestRoot = process.env.FEATURE_PIPELINE_TEST_ROOT;
const testRoot = suppliedTestRoot ? userDirectory(suppliedTestRoot) : fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'coastal-feature-pipeline-tests-'));
if (!suppliedTestRoot) after(() => fs.rmSync(testRoot, {recursive: true, force: true}));
const repository = 'CleanExpo/CleanExpo247-Coastal-Pavilion';
const head = 'a'.repeat(40);
const clone = value => structuredClone(value);
const blobOid = bytes => crypto.createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
function fixture(t) {
  const workspace = fs.mkdtempSync(path.join(testRoot, 'case-'));
  t.after(() => fs.rmSync(workspace, {recursive: true, force: true}));
  const source = path.join(workspace, 'source'); fs.mkdirSync(source, {mode: 0o700});
  const contents = {'AGENTS.md': 'Use current source; independent review required.\n', 'PRODUCT.md': 'Authoritative product contract.\n', 'tools/coastal/feature.mjs': 'export const feature = false;\n'};
  for (const file of CHECKS['expo-contracts'].paths) contents[file] = "import test from 'node:test'; test('baseline', () => {});\n";
  const blobs = new Map();
  const tree = [];
  for (const [file, text] of Object.entries(contents)) {
    const full = path.join(source, file); fs.mkdirSync(path.dirname(full), {recursive: true}); fs.writeFileSync(full, text, {mode: 0o644});
    const bytes = Buffer.from(text), oid = blobOid(bytes); blobs.set(oid, bytes); tree.push(`100644 blob ${oid}\t${file}\0`);
  }
  const profile = {schemaVersion: 1, repository, repositoryId: OWNED_REPOSITORIES[repository], enabled: true, expectedHead: head,
    allowedPrefixes: ['tools/coastal/'], instructionHashes: {'AGENTS.md': sha(contents['AGENTS.md'])}, ancestorInstructionHashes: {}, checkIds: ['node-syntax', 'expo-contracts'],
    migrationPolicy: 'No schema changes in this exact local feature task.', releasePolicy: 'Independent exact-candidate review then operator-controlled PR; no deployment.',
    rollbackPolicy: 'Do not integrate automatically; operator can discard the candidate patch.', independentReviewPolicy: 'Separate reviewer under trusted supervisor reviews exact candidate commit.', reviewEvidence: 'fixture trusted supervisor record'};
  const task = {schemaVersion: 1, id: 'L067_fixture', title: 'Implement one scoped feature', repository, profileHash: hashObject(profile), workerId: 'fixture-worker',
    paths: [{path: 'tools/coastal/feature.mjs', operation: 'modify', beforeHash: sha(contents['tools/coastal/feature.mjs']), mode: '100644', maxBytes: 2000}],
    referencePaths: ['PRODUCT.md'], checkIds: ['node-syntax', 'expo-contracts'], acceptance: [{id: 'feature', scenario: 'Enabled feature returns the agreed result and regression baseline passes.', checkId: 'expo-contracts'}]};
  const containment = {schemaVersion: 1, issuer: 'trusted-supervisor', taskHash: hashObject(task), workspace, network: 'denied', credentials: 'unmounted', source: 'unmounted',
    controls: 'read-only', environment: 'clean', expiresAt: new Date(Date.now() + 3600000).toISOString(), evidence: 'fixture only: no real sandbox or provider is asserted'};
  const variables = {head, origin: `https://github.com/${repository}.git`, status: '', index: 'fixture-index'};
  const calls = [], privateIndex = new Map(), commits = new Map();
  // Fixed local Git is simulated. Tests never create a real repository, clone, branch or worktree.
  function fakeGit(cwd, args, input) {
    calls.push({cwd, args: [...args]});
    if (cwd === source) {
      if (args[0] === 'rev-parse') return Buffer.from(args.includes('--show-toplevel') ? source : variables.head);
      if (args[0] === 'config') return Buffer.from(variables.origin);
      if (args[0] === 'ls-tree') return Buffer.from(tree.join(''));
      if (args[0] === 'ls-files') return Buffer.from(args.includes('--others') ? variables.status : variables.index);
      if (args[0] === 'cat-file') return blobs.get(args[2]);
      throw Error(`Source mutation attempted by test: ${args[0]}`);
    }
    if (args[0] === 'init') { fs.mkdirSync(args.at(-1), {mode: 0o700}); return Buffer.alloc(0); }
    const command = args.find(item => ['hash-object', 'update-index', 'write-tree', 'commit-tree', 'worktree', 'read-tree', 'diff', 'cat-file', 'ls-tree'].includes(item));
    if (command === 'hash-object') { const oid = blobOid(input); blobs.set(oid, input); return Buffer.from(oid); }
    if (command === 'write-tree') return Buffer.from('b'.repeat(40));
    if (command === 'commit-tree') {
      const index = args.indexOf(command), parent = args.includes('-p') ? `parent ${args[args.indexOf('-p') + 1]}\n` : '';
      const bytes = Buffer.concat([Buffer.from(`tree ${args[index + 1]}\n${parent}author Fixture <fixture@localhost> 1 +0000\ncommitter Fixture <fixture@localhost> 1 +0000\n\n`), input]);
      const oid = gitObjectId('commit', bytes); commits.set(oid, bytes); return Buffer.from(oid);
    }
    if (command === 'cat-file') return args[args.indexOf(command) + 1] === 'commit' ? commits.get(args.at(-1)) : blobs.get(args.at(-1));
    if (command === 'ls-tree') return Buffer.from([...privateIndex].sort(([a], [b]) => a.localeCompare(b)).map(([file, entry]) => `${entry.mode} blob ${entry.oid}\t${file}\0`).join(''));
    if (command === 'worktree') {
      const index = args.indexOf('worktree'); const destination = args[index + 4];
      const store = args.find(item => item.startsWith('--git-dir=')).slice('--git-dir='.length), gitDirectory = path.join(store, 'worktrees/worktree');
      fs.mkdirSync(gitDirectory, {recursive: true, mode: 0o700}); fs.mkdirSync(destination, {mode: 0o700}); fs.writeFileSync(path.join(destination, '.git'), `gitdir: ${gitDirectory}\n`);
      return Buffer.alloc(0);
    }
    if (command === 'diff') return Buffer.from('fixture patch: enabled scoped feature\n');
    if (command === 'update-index') {
      if (args.includes('--force-remove')) privateIndex.delete(args.at(-1));
      else { const index = args.indexOf('--cacheinfo'); privateIndex.set(args[index + 3], {mode: args[index + 1], oid: args[index + 2]}); }
      return Buffer.alloc(0);
    }
    if (command === 'read-tree') return Buffer.alloc(0);
    throw Error(`Unexpected fixed Git command: ${args.join(' ')}`);
  }
  const inputs = {source, workspace, profile, profileHash: hashObject(profile), task, taskHash: hashObject(task), containment, containmentHash: hashObject(containment)};
  return {workspace, source, profile, task, contents, variables, calls, fakeGit, inputs};
}
function prepared(t) {
  const f = fixture(t), result = prepare(f.inputs, f.fakeGit), state = loadRun(result.run, result.stateHash);
  Object.defineProperty(state, 'testGit', {value: f.fakeGit, enumerable: false});
  fs.writeFileSync(path.join(state.worktree, 'tools/coastal/feature.mjs'), 'export const feature = true;\n');
  return {...f, result, state};
}
function sealed(t) { const f = prepared(t); f.sealResult = seal(f.state, f.fakeGit); return f; }
function receiptFor(state) {
  const request = verificationRequest(state, state.testGit);
  return {schemaVersion: 1, issuer: 'trusted-supervisor', verifierId: 'fixture-independent-verifier', requestHash: hashObject(request), candidateCommit: state.sealed.candidateCommit,
    artifactHash: state.sealed.artifactHash, sourceLeaseHash: state.lease.hash, containmentEvidenceHash: state.containmentHash,
    results: request.checks.map(check => ({checkId: check.id, passed: true, exitCode: 0, commandHash: hashObject(check), evidenceHash: sha(`fixture evidence ${check.id}`)}))};
}
function reviewFor(state) {
  return {schemaVersion: 1, decision: 'accepted', reviewerId: 'fixture-independent-reviewer', provenance: {issuer: 'trusted-supervisor', evidence: 'fixture admitted out-of-band identity record'},
    taskHash: state.taskHash, profileHash: state.profileHash, sourceLeaseHash: state.lease.hash, candidateCommit: state.sealed.candidateCommit, artifactHash: state.sealed.artifactHash,
    checksHash: state.checksHash, acceptanceResults: state.task.acceptance.map(item => ({id: item.id, passed: true, evidenceHash: sha(`fixture scenario ${item.id}`)}))};
}

test('owned identities reject token-bearing origins, wrong repository IDs and disabled profiles', t => {
  const f = fixture(t);
  assert.equal(Object.keys(OWNED_REPOSITORIES).length, 10);
  assert.equal(repositoryIdentity(`git@github.com:${repository}.git`), repository);
  for (const origin of ['https://token@github.com/CleanExpo/CARSI.git', 'https://github.com.evil/CleanExpo/CARSI', 'file:///tmp/repo', 'https://github.com/CleanExpo/CARSI?x=1']) assert.throws(() => repositoryIdentity(origin));
  for (const changes of [{repositoryId: 1}, {enabled: false}, {repository: 'third-party/unapproved'}]) {
    const profile = {...f.profile, ...changes}; assert.throws(() => validateProfile(profile, hashObject(profile)));
  }
});
test('task admission binds out-of-band semantic hashes and rejects traversal/control/secret paths', t => {
  const f = fixture(t); validateProfile(f.profile, f.inputs.profileHash); validateTask(f.task, f.profile, f.inputs.taskHash);
  assert.throws(() => validateTask(f.task, f.profile, '0'.repeat(64)), /hash mismatch/);
  for (const file of ['../escape.mjs', 'tools/coastal/.env', 'tools/automation/engine.mjs', 'tools/coastal/node_modules/x.mjs', 'tools/coastal/package-lock.json']) {
    const task = clone(f.task); task.paths[0].path = file; assert.throws(() => validateTask(task, f.profile, hashObject(task)));
  }
  for (const file of ['pnpm-lock.yaml', 'yarn.lock', 'package-lock.json', 'AGENTS.md']) assert(protectedPath(file));
});
test('canonical Unite product scope and baseline check integrity are enforced', t => {
  const f = fixture(t), profile = {...f.profile, repository: 'CleanExpo/Unite-Group', repositoryId: OWNED_REPOSITORIES['CleanExpo/Unite-Group'], allowedPrefixes: ['retired-crm/']};
  assert.throws(() => validateProfile(profile, hashObject(profile)), /canonical apps\/web/);
  const task = clone(f.task); task.paths[0].path = CHECKS['expo-contracts'].paths[2];
  assert.throws(() => validateTask(task, f.profile, hashObject(task)), /baseline verifier/);
  const syntaxOnly = {...f.task, checkIds: ['node-syntax']}; assert.throws(() => validateTask(syntaxOnly, f.profile, hashObject(syntaxOnly)), /baseline executable check/);
});
test('source tree rejects gitlinks, links, secret files and unsupported byte paths', () => {
  for (const row of [`160000 commit ${head}\tsubmodule\0`, `120000 blob ${head}\tlinked.mjs\0`, `100644 blob ${head}\t.env.local\0`, `100644 blob ${head}\t../outside\0`]) assert.throws(() => parseTree(Buffer.from(row)));
});
test('source lease binds origin/head/index/status and unrelated tracked dirt without reading untracked secrets', t => {
  const f = fixture(t), lease = sourceLease(f.source, f.profile, f.task, f.fakeGit);
  fs.writeFileSync(path.join(f.source, '.env.private'), 'fixture never read');
  assertLease(f.source, f.profile, f.task, lease, f.fakeGit);
  f.variables.index = 'different index'; assert.throws(() => assertLease(f.source, f.profile, f.task, lease, f.fakeGit), /lease changed/);
  f.variables.index = 'fixture-index'; f.variables.status = '?? .env.private\0'; assert.throws(() => assertLease(f.source, f.profile, f.task, lease, f.fakeGit), /lease changed/);
  f.variables.status = ''; fs.appendFileSync(path.join(f.source, 'PRODUCT.md'), 'unrelated source dirt'); assert.throws(() => assertLease(f.source, f.profile, f.task, lease, f.fakeGit), /lease changed/);
  f.variables.head = 'b'.repeat(40); assert.throws(() => sourceLease(f.source, f.profile, f.task, f.fakeGit), /HEAD/);
});
test('source output dirt and untracked create collisions block preparation', t => {
  const f = fixture(t);
  fs.appendFileSync(path.join(f.source, f.task.paths[0].path), 'dirt'); assert.throws(() => sourceLease(f.source, f.profile, f.task, f.fakeGit), /dirty/);
  const task = clone(f.task); task.paths[0] = {...task.paths[0], path: 'tools/coastal/new.mjs', operation: 'create', beforeHash: null};
  const untracked = path.join(f.source, task.paths[0].path); fs.writeFileSync(untracked, 'untracked existing file');
  const originalRead = fs.readFileSync;
  fs.readFileSync = (file, ...args) => { if (file === untracked) throw Error('Unreviewed collision contents must not be read'); return originalRead(file, ...args); };
  try { assert.throws(() => sourceLease(f.source, f.profile, task, f.fakeGit), /already exists/); } finally { fs.readFileSync = originalRead; }
});
test('applicable root/nested instructions must be reviewed and remain clean', t => {
  const f = fixture(t), profile = {...f.profile, instructionHashes: {}};
  assert.throws(() => sourceLease(f.source, profile, f.task, f.fakeGit), /instructions.*(?:missing|absent)/);
  fs.appendFileSync(path.join(f.source, 'AGENTS.md'), 'changed instruction'); assert.throws(() => sourceLease(f.source, f.profile, f.task, f.fakeGit), /instructions changed/);
});
test('applicable untracked filesystem and source-ancestor instructions fail closed without reading them', t => {
  const f = fixture(t);
  fs.writeFileSync(path.join(f.source, 'AGENTS.override.md'), 'unreviewed root instruction');
  assert.throws(() => sourceLease(f.source, f.profile, f.task, f.fakeGit), /filesystem instructions/);
  fs.unlinkSync(path.join(f.source, 'AGENTS.override.md'));
  fs.writeFileSync(path.join(f.source, 'tools/coastal/CLAUDE.md'), 'unreviewed nested instruction');
  assert.throws(() => sourceLease(f.source, f.profile, f.task, f.fakeGit), /filesystem instructions/);
  fs.unlinkSync(path.join(f.source, 'tools/coastal/CLAUDE.md'));
  const ancestor = path.join(f.workspace, 'AGENTS.md'); fs.writeFileSync(ancestor, 'independently reviewed ancestor instruction');
  assert.throws(() => sourceLease(f.source, f.profile, f.task, f.fakeGit), /ancestor instructions/);
  const profile = {...f.profile, ancestorInstructionHashes: {[ancestor]: sha(fs.readFileSync(ancestor))}};
  const lease = sourceLease(f.source, profile, f.task, f.fakeGit); assert.equal(lease.ancestorInstructions[ancestor], profile.ancestorInstructionHashes[ancestor]);
  fs.appendFileSync(ancestor, 'modified'); assert.throws(() => sourceLease(f.source, profile, f.task, f.fakeGit), /ancestor instructions changed/);
});
test('Git clean environment suppresses optional source index locks and inherited execution config', () => {
  const environment = cleanEnvironment();
  assert.equal(environment.GIT_OPTIONAL_LOCKS, '0'); assert.equal(environment.GIT_CONFIG_NOSYSTEM, '1'); assert.equal(environment.GIT_CONFIG_GLOBAL, '/dev/null');
  for (const key of ['NODE_OPTIONS', 'LD_PRELOAD', 'OPENAI_API_KEY', 'GIT_SSH_COMMAND', 'HOME', 'CODEX_HOME']) assert.equal(Object.hasOwn(environment, key), false);
});
test('containment receipt admission is explicit, current and bound to task/workspace', t => {
  const f = fixture(t); validateContainment(f.inputs.containment, {trustedHash: f.inputs.containmentHash, taskHash: f.inputs.taskHash, workspace: f.workspace});
  for (const change of [{network: 'allowed'}, {source: 'mounted'}, {controls: 'writable'}, {expiresAt: '2000-01-01T00:00:00Z'}, {taskHash: 'f'.repeat(64)}]) {
    const receipt = {...f.inputs.containment, ...change}; assert.throws(() => validateContainment(receipt, {trustedHash: hashObject(receipt), taskHash: f.inputs.taskHash, workspace: f.workspace}));
  }
});
test('prepared simulated full worktree keeps original source and private Git metadata separate', t => {
  const f = prepared(t);
  assert.equal(f.result.providerDispatched, false); assert.equal(f.state.status, 'waiting_supervised_worker');
  assert.equal(fs.readFileSync(path.join(f.source, 'tools/coastal/feature.mjs'), 'utf8'), f.contents['tools/coastal/feature.mjs']);
  assert.notEqual(f.state.worktree, f.source); assert.equal(f.state.store, path.join(f.state.run, 'private.git'));
  const request = readJson(path.join(f.state.run, 'worker-request.json')); assert.equal(request.providerDispatchImplemented, false);
  assert(!JSON.stringify(request).includes(f.source)); assert(request.restrictions.some(item => item.includes('self-report')));
  assert(f.calls.filter(call => call.cwd === f.source).every(call => ['rev-parse', 'config', 'ls-tree', 'ls-files', 'cat-file'].includes(call.args[0])));
});
test('candidate inspection rejects changed references, outside files and unexpected directories', t => {
  for (const mutation of [state => fs.appendFileSync(path.join(state.worktree, 'PRODUCT.md'), 'tamper'), state => fs.writeFileSync(path.join(state.worktree, 'outside.mjs'), 'bad'), state => fs.mkdirSync(path.join(state.worktree, 'outside-empty'))]) {
    const f = prepared(t); mutation(f.state); assert.throws(() => seal(f.state, f.fakeGit), /outside/);
  }
});
test('candidate inspection rejects symbolic links, hardlinks and altered Git control file', t => {
  for (const mutation of [state => fs.symlinkSync('PRODUCT.md', path.join(state.worktree, 'linked')), state => fs.linkSync(path.join(state.worktree, 'PRODUCT.md'), path.join(state.worktree, 'linked')), state => fs.appendFileSync(path.join(state.worktree, '.git'), 'tamper')]) {
    const f = prepared(t); mutation(f.state); assert.throws(() => seal(f.state, f.fakeGit), /link|control/);
  }
});
test('candidate contract binds declared operation, before hash, executable mode and size', () => {
  const baseline = {files: [{path: 'tools/coastal/f.mjs', hash: 'a'.repeat(64), mode: '100644', bytes: 10}], directories: ['tools', 'tools/coastal']};
  const task = {paths: [{path: baseline.files[0].path, beforeHash: 'a'.repeat(64), operation: 'modify', mode: '100644', maxBytes: 20}]};
  for (const after of [{...baseline.files[0], hash: 'b'.repeat(64), mode: '100755'}, {...baseline.files[0], hash: 'b'.repeat(64), bytes: 21}]) assert.throws(() => validateCandidate(task, baseline, {...baseline, files: [after]}), /mode\/size/);
  assert.throws(() => validateCandidate(task, baseline, {...baseline, files: []}), /operation/);
  assert.throws(() => validateCandidate(task, baseline, baseline), /actual change/);
});
test('sealed candidate is hash-bound and changed outputs or patch invalidate admission', t => {
  const f = sealed(t); assert.match(f.sealResult.candidateCommit, /^[a-f0-9]{40}$/); assertSealed(f.state);
  fs.appendFileSync(path.join(f.state.worktree, 'tools/coastal/feature.mjs'), '// post-seal tamper'); assert.throws(() => assertSealed(f.state), /changed/);
  const g = sealed(t); fs.appendFileSync(path.join(g.state.run, 'candidate.patch'), 'tamper'); assert.throws(() => assertSealed(g.state), /changed/);
});
test('state hash and implementation binding reject worker control tampering', t => {
  const f = prepared(t), state = readJson(path.join(f.state.run, 'state.json'));
  state.status = 'accepted_for_operator_export'; atomicJson(path.join(f.state.run, 'state.json'), state);
  assert.throws(() => loadRun(f.state.run, f.result.stateHash), /state hash mismatch/);
  state.engineHash = '0'.repeat(64); atomicJson(path.join(f.state.run, 'state.json'), state);
  assert.throws(() => loadRun(f.state.run, hashObject(state)), /implementation/);
});
test('verification request uses fixed argv and requires a separate contained verifier', t => {
  const f = sealed(t), request = verificationRequest(f.state, f.fakeGit);
  assert.equal(request.executionImplemented, false);
  assert.deepEqual(request.checks[0].commands, [['--check', 'tools/coastal/feature.mjs']]);
  assert.deepEqual(request.checks[1].commands, [['--test', ...CHECKS['expo-contracts'].paths]]);
  const receipt = receiptFor(f.state); validateCheckReceipt(receipt, {state: f.state, request, trustedHash: hashObject(receipt)});
  for (const change of [{verifierId: f.task.workerId}, {candidateCommit: head}, {results: []}]) {
    const receipt_ = {...receipt, ...change}; assert.throws(() => validateCheckReceipt(receipt_, {state: f.state, request, trustedHash: hashObject(receipt_)}));
  }
});
test('changed fixed command or failed/omitted checks cannot be admitted', t => {
  const f = sealed(t), request = verificationRequest(f.state, f.fakeGit);
  for (const change of [{passed: false}, {exitCode: 1}, {commandHash: '0'.repeat(64)}, {evidenceHash: 'self-report'}]) {
    const receipt = receiptFor(f.state); Object.assign(receipt.results[0], change);
    assert.throws(() => validateCheckReceipt(receipt, {state: f.state, request, trustedHash: hashObject(receipt)}));
  }
});
test('independent review requires exact checks/candidate/scenarios and separate admitted reviewer', t => {
  const f = sealed(t); const checks = receiptFor(f.state); admitChecks(f.state, checks, hashObject(checks), f.fakeGit);
  const review = reviewFor(f.state); validateReview(review, {task: f.task, sealed: f.state.sealed, checksHash: f.state.checksHash, trustedHash: hashObject(review)});
  for (const change of [{reviewerId: f.task.workerId}, {checksHash: '0'.repeat(64)}, {candidateCommit: head}, {acceptanceResults: []}, {provenance: {issuer: 'worker', evidence: 'self-report'}}]) {
    const review_ = {...review, ...change}; assert.throws(() => validateReview(review_, {task: f.task, sealed: f.state.sealed, checksHash: f.state.checksHash, trustedHash: hashObject(review_)}));
  }
});
test('reviewed local export never edits source, queue, pushes, merges or claims completion', t => {
  const f = sealed(t), sourceHash = hashObject(inventory(f.source)), checks = receiptFor(f.state);
  admitChecks(f.state, checks, hashObject(checks), f.fakeGit);
  const review = reviewFor(f.state); const admitted = admitReview(f.state, review, hashObject(review), f.fakeGit);
  assert.equal(admitted.authoritativeTaskCompleted, false);
  const exported = exportCandidate(f.state, f.fakeGit), manifest = readJson(path.join(exported.exportDirectory, 'promotion-manifest.json'));
  assert.equal(hashObject(inventory(f.source)), sourceHash);
  for (const field of ['originalTreeUpdated', 'taskQueueUpdated', 'pushed', 'merged', 'deployed']) assert.equal(manifest[field], false);
  assert.equal(exported.authoritativeTaskCompleted, false); assert.equal(manifest.sourceHead, head);
});
test('source mutation or receipt tampering after checks blocks review and export', t => {
  const f = sealed(t), checks = receiptFor(f.state); admitChecks(f.state, checks, hashObject(checks), f.fakeGit);
  fs.appendFileSync(path.join(f.source, 'PRODUCT.md'), 'new dirty source'); const review = reviewFor(f.state);
  assert.throws(() => admitReview(f.state, review, hashObject(review), f.fakeGit), /lease changed/);
  const g = sealed(t), gchecks = receiptFor(g.state); admitChecks(g.state, gchecks, hashObject(gchecks), g.fakeGit);
  atomicJson(path.join(g.state.run, 'checks.json'), {...gchecks, verifierId: 'tampered'}); const greview = reviewFor(g.state);
  assert.throws(() => admitReview(g.state, greview, hashObject(greview), g.fakeGit), /evidence changed/);
});
test('persistent STOP blocks resume/seal/export and mutex excludes concurrent supervisors', async t => {
  const f = prepared(t); fs.writeFileSync(path.join(f.workspace, 'STOP'), 'operator stopped');
  assert.throws(() => loadRun(f.state.run, f.result.stateHash), /STOP/); assert.throws(() => seal(f.state, f.fakeGit), /STOP/);
  await assert.rejects(withLock(f.workspace, () => undefined), /STOP/);
  fs.unlinkSync(path.join(f.workspace, 'STOP'));
  await withLock(f.workspace, async () => { await assert.rejects(withLock(f.workspace, () => undefined), /mutex/); });
  await withLock(f.workspace, () => undefined);
});
test('STOP arriving during snapshot aborts before the next private object write and keeps blocked evidence', t => {
  const f = fixture(t); let privateStoreStarted = false;
  const interruptingGit = (cwd, args, input) => {
    if (args[0] === 'init') privateStoreStarted = true;
    if (privateStoreStarted && cwd === f.source && args[0] === 'cat-file') fs.writeFileSync(path.join(f.workspace, 'STOP'), 'operator stopped mid-snapshot');
    return f.fakeGit(cwd, args, input);
  };
  assert.throws(() => prepare(f.inputs, interruptingGit), /STOP/);
  assert.equal(f.calls.some(call => call.args.includes('hash-object')), false);
  assert(fs.existsSync(path.join(f.workspace, 'STOP')));
  const run = fs.readdirSync(f.workspace).find(name => name.startsWith(f.task.id));
  assert.equal(readJson(path.join(f.workspace, run, 'preparation-failed.json')).status, 'blocked_preparation');
  assert.equal(fs.existsSync(path.join(f.workspace, run, 'worker-request.json')), false);
});
test('real offline toy Git preserves original index/dirt and exact candidate CRLF/binary/create/delete/mode bytes', t => {
  const f = fixture(t), emptyTemplate = path.join(f.workspace, 'toy-empty-template'); fs.mkdirSync(emptyTemplate);
  // Root explicitly authorised a newly created toy repository here; no owned repo Git metadata is changed.
  fs.writeFileSync(path.join(f.source, '.gitattributes'), 'tools/coastal/feature.mjs text eol=lf\n');
  fs.writeFileSync(path.join(f.source, '.gitignore'), '.env.local\n');
  fs.writeFileSync(path.join(f.source, 'tools/coastal/delete-me.mjs'), 'export const removed = true;\n');
  fs.writeFileSync(path.join(f.source, 'tools/coastal/mode-me.mjs'), 'export const executable = false;\n', {mode: 0o644});
  git(f.source, ['init', `--template=${emptyTemplate}`, '--initial-branch=main']);
  git(f.source, ['config', 'remote.origin.url', `https://github.com/${repository}.git`]);
  git(f.source, ['add', '--', '.']);
  git(f.source, ['-c', 'user.name=Toy Fixture', '-c', 'user.email=fixture@localhost', 'commit', '-m', 'Local offline toy baseline']);
  const profile = {...f.profile, expectedHead: git(f.source, ['rev-parse', 'HEAD']).toString('utf8').trim()};
  const task = {...f.task, profileHash: hashObject(profile), paths: [...f.task.paths,
    {path: 'tools/coastal/new-binary.bin', operation: 'create', beforeHash: null, mode: '100644', maxBytes: 100},
    {path: 'tools/coastal/delete-me.mjs', operation: 'delete', beforeHash: sha(fs.readFileSync(path.join(f.source, 'tools/coastal/delete-me.mjs'))), mode: '100644', maxBytes: 100},
    {path: 'tools/coastal/mode-me.mjs', operation: 'modify', beforeHash: sha(fs.readFileSync(path.join(f.source, 'tools/coastal/mode-me.mjs'))), mode: '100755', maxBytes: 100}]};
  const containment = {...f.inputs.containment, taskHash: hashObject(task)};
  const dirt = 'unrelated current source dirt must remain unchanged\n'; fs.appendFileSync(path.join(f.source, 'PRODUCT.md'), dirt);
  fs.writeFileSync(path.join(f.source, '.env.local'), 'ignored fixture credential never copied');
  // Force status to consider refreshing a tracked stat-cache entry. Optional locking must still leave the index byte-for-byte untouched.
  fs.utimesSync(path.join(f.source, 'tools/coastal/feature.mjs'), new Date(1234567890000), new Date(1234567890000));
  const filterScript = path.join(f.workspace, 'toy-clean-filter.mjs'), filterMarker = path.join(f.workspace, 'toy-filter-executed');
  fs.writeFileSync(filterScript, "import fs from 'node:fs'; fs.writeFileSync(process.argv[2], 'filter executed'); const chunks=[]; for await(const chunk of process.stdin) chunks.push(chunk); process.stdout.write(Buffer.concat(chunks));\n");
  const quote = value => `'${value.replaceAll("'", "'\\''")}'`;
  git(f.source, ['config', 'filter.fixture.clean', `${quote(process.execPath)} ${quote(filterScript)} ${quote(filterMarker)}`]);
  fs.mkdirSync(path.join(f.source, '.git/info'), {recursive: true});
  fs.writeFileSync(path.join(f.source, '.git/info/attributes'), 'tools/coastal/feature.mjs filter=fixture\n');
  // Positive control establishes the regression is meaningful: ordinary Git status actually executes this local clean filter.
  git(f.source, ['status', '--porcelain=v1']); assert(fs.existsSync(filterMarker), 'Toy filter must execute under ordinary source status'); fs.unlinkSync(filterMarker);
  const indexFile = path.join(f.source, '.git/index'), indexBytes = fs.readFileSync(indexFile), indexMtime = fs.statSync(indexFile, {bigint: true}).mtimeNs;
  const inputs = {source: f.source, workspace: f.workspace, profile, profileHash: hashObject(profile), task, taskHash: hashObject(task), containment, containmentHash: hashObject(containment)};
  const preparation = prepare(inputs), state = loadRun(preparation.run, preparation.stateHash);
  assert.equal(fs.existsSync(path.join(state.worktree, '.env.local')), false);
  assert.equal(fs.readFileSync(path.join(state.worktree, 'PRODUCT.md'), 'utf8'), f.contents['PRODUCT.md']);
  const actual = Buffer.from('export const feature = true;\r\n'), binary = Buffer.from([0, 255, 13, 10, 128]);
  fs.writeFileSync(path.join(state.worktree, 'tools/coastal/feature.mjs'), actual);
  fs.writeFileSync(path.join(state.worktree, 'tools/coastal/new-binary.bin'), binary);
  fs.unlinkSync(path.join(state.worktree, 'tools/coastal/delete-me.mjs'));
  fs.writeFileSync(path.join(state.worktree, 'tools/coastal/mode-me.mjs'), 'export const executable = true;\n'); fs.chmodSync(path.join(state.worktree, 'tools/coastal/mode-me.mjs'), 0o755);
  seal(state);
  assert.deepEqual(git(state.worktree, ['show', `${state.sealed.candidateCommit}:tools/coastal/feature.mjs`]), actual);
  assert.deepEqual(git(state.worktree, ['show', `${state.sealed.candidateCommit}:tools/coastal/new-binary.bin`]), binary);
  const checks = receiptFor(state); admitChecks(state, checks, hashObject(checks)); const review = reviewFor(state); admitReview(state, review, hashObject(review));
  const exported = exportCandidate(state);
  assert.equal(fs.existsSync(filterMarker), false, 'Source lease/snapshot/sealing/admission/export must never run source clean filters');
  git(f.source, ['apply', '--check', '--binary', path.join(exported.exportDirectory, 'candidate.patch')]);
  assert.deepEqual(fs.readFileSync(indexFile), indexBytes);
  assert.equal(fs.statSync(indexFile, {bigint: true}).mtimeNs, indexMtime);
  assert.equal(fs.readFileSync(path.join(f.source, 'PRODUCT.md'), 'utf8'), f.contents['PRODUCT.md'] + dirt);
  assert.equal(fs.readFileSync(path.join(f.source, 'tools/coastal/feature.mjs'), 'utf8'), f.contents['tools/coastal/feature.mjs']);
  assert.equal(fs.readFileSync(path.join(f.source, '.env.local'), 'utf8'), 'ignored fixture credential never copied');
  assert.equal(readJson(path.join(exported.exportDirectory, 'promotion-manifest.json')).originalTreeUpdated, false);
});
