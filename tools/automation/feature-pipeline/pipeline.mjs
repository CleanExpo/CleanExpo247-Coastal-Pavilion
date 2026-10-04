import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {CHECKS, hashObject, sha, stable, validateProfile, validateTask, validateReview} from './registry.mjs';
import {LIMITS, assertLease, fileRecord, git, gitObjectId, inventory, parseTree, sourceLease, userDirectory, validateCandidate} from './source.mjs';

const engineFiles = ['registry.mjs', 'source.mjs', 'pipeline.mjs', 'cli.mjs'];
export const engineHash = () => hashObject(Object.fromEntries(engineFiles.map(file => [file, sha(fs.readFileSync(fileURLToPath(new URL(file, import.meta.url))))])));
export function atomicJson(file, value) {
  const temporary = `${file}.${crypto.randomUUID()}.tmp`;
  const fd = fs.openSync(temporary, 'wx', 0o600);
  try { fs.writeFileSync(fd, `${stable(value)}\n`); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(temporary, file);
  const directory = fs.openSync(path.dirname(file), 'r');
  try { fs.fsyncSync(directory); } finally { fs.closeSync(directory); }
  return hashObject(value);
}
export function readJson(file, maxBytes = 2_000_000) {
  const stat = fs.lstatSync(file);
  if (!stat.isFile() || stat.isSymbolicLink() || stat.nlink !== 1 || stat.size > maxBytes) throw Error('Control receipt must be a bounded regular file');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
export function assertNotStopped(workspace) {
  if (fs.existsSync(path.join(workspace, 'STOP'))) throw Error('Pipeline STOP is persistent; operator must explicitly remove it before resuming');
}
export async function withLock(workspace, callback) {
  userDirectory(workspace); assertNotStopped(workspace);
  const port = 18000 + Number.parseInt(sha(fs.realpathSync(workspace)).slice(0, 8), 16) % 30000;
  const server = net.createServer(socket => socket.destroy());
  await new Promise((resolve, reject) => {
    server.once('error', () => reject(Error('Another pipeline supervisor owns the workspace mutex, or its lock port is unavailable')));
    server.listen({host: '127.0.0.1', port, exclusive: true}, resolve);
  });
  try { return await callback(); } finally { await new Promise(resolve => server.close(resolve)); }
}
export function validateContainment(receipt, {trustedHash, taskHash, workspace}) {
  if (hashObject(receipt) !== trustedHash || receipt.schemaVersion !== 1 || receipt.issuer !== 'trusted-supervisor' || receipt.taskHash !== taskHash ||
    receipt.workspace !== workspace || receipt.network !== 'denied' || receipt.credentials !== 'unmounted' || receipt.source !== 'unmounted' ||
    receipt.controls !== 'read-only' || receipt.environment !== 'clean' || !Number.isFinite(Date.parse(receipt.expiresAt)) || Date.parse(receipt.expiresAt) <= Date.now() || Date.parse(receipt.expiresAt) - Date.now() > 86400000 ||
    typeof receipt.evidence !== 'string' || !receipt.evidence.trim()) throw Error('Current independently admitted filesystem/network containment receipt is required');
  // Admission is an operator trust boundary. A string in this receipt is not an implemented sandbox or identity proof.
  return receipt;
}
function stateFile(run) { return path.join(run, 'state.json'); }
export function loadRun(run, expectedHash) {
  userDirectory(run);
  const state = readJson(stateFile(run), 10_000_000);
  if (!/^[a-f0-9]{64}$/.test(expectedHash) || hashObject(state) !== expectedHash) throw Error('Supervisor-supplied state hash mismatch');
  if (state.schemaVersion !== 1 || state.engineHash !== engineHash() || state.run !== run || state.worktree !== path.join(run, 'worktree') || state.store !== path.join(run, 'private.git') || state.gitDirectory !== path.join(run, 'private.git/worktrees/worktree')) throw Error('Pipeline implementation/control paths changed; fresh admission required');
  validateProfile(state.profile, state.profileHash); validateTask(state.task, state.profile, state.taskHash);
  validateContainment(state.containment, {trustedHash: state.containmentHash, taskHash: state.taskHash, workspace: state.workspace});
  assertNotStopped(state.workspace);
  return state;
}
function save(state) { return {run: state.run, status: state.status, stateHash: atomicJson(stateFile(state.run), state)}; }
function privateGit(state, args, input, gitCommand) {
  // Never let a concurrently altered worker .git file select Git metadata for supervisor mutations.
  return gitCommand(state.run, [`--git-dir=${state.gitDirectory}`, `--work-tree=${state.worktree}`, ...args], input);
}
function snapshotTree(source, run, lease, gitCommand) {
  const store = path.join(run, 'private.git'), worktree = path.join(run, 'worktree'), template = path.join(run, 'empty-template');
  fs.mkdirSync(template, {mode: 0o700});
  gitCommand(run, ['init', '--bare', `--template=${template}`, '--initial-branch=pipeline', store]);
  let totalBytes = 0;
  const files = [];
  for (const entry of lease.files) {
    assertNotStopped(path.dirname(run));
    const bytes = gitCommand(source, ['cat-file', 'blob', entry.oid]);
    totalBytes += bytes.length;
    if (bytes.length > LIMITS.fileBytes || totalBytes > LIMITS.bytes) throw Error('Committed tree exceeds reviewed snapshot limits');
    assertNotStopped(path.dirname(run));
    const oid = gitCommand(run, [`--git-dir=${store}`, 'hash-object', '-w', '--stdin', '--no-filters'], bytes).toString('utf8').trim();
    if (!/^[a-f0-9]{40}$/.test(oid) || oid !== entry.oid) throw Error('Snapshot object bytes differ from source tree');
    gitCommand(run, [`--git-dir=${store}`, 'update-index', '--add', '--cacheinfo', entry.mode, oid, entry.path]);
    files.push({path: entry.path, hash: sha(bytes), mode: entry.mode, bytes: bytes.length});
  }
  const tree = gitCommand(run, [`--git-dir=${store}`, 'write-tree']).toString('utf8').trim();
  const baselineCommit = gitCommand(run, [`--git-dir=${store}`, '-c', 'user.name=Feature Pipeline', '-c', 'user.email=pipeline@localhost', 'commit-tree', tree], Buffer.from(`Isolated current-tree snapshot; source ${lease.head}; lease ${lease.hash}\n`)).toString('utf8').trim();
  if (!/^[a-f0-9]{40}$/.test(baselineCommit)) throw Error('Snapshot commit is invalid');
  gitCommand(run, [`--git-dir=${store}`, 'worktree', 'add', '--detach', '--no-checkout', worktree, baselineCommit]);
  const gitDirectory = path.join(store, 'worktrees/worktree');
  if (fs.readFileSync(path.join(worktree, '.git'), 'utf8') !== `gitdir: ${gitDirectory}\n`) throw Error('Private worktree control pointer has an unexpected target');
  gitCommand(run, [`--git-dir=${gitDirectory}`, `--work-tree=${worktree}`, 'read-tree', baselineCommit]);
  // Do not use checkout filters, global templates, source Git history, ignored/untracked files, or credentials.
  for (const entry of lease.files) {
    assertNotStopped(path.dirname(run));
    const destination = path.join(worktree, entry.path);
    fs.mkdirSync(path.dirname(destination), {recursive: true, mode: 0o700});
    fs.writeFileSync(destination, gitCommand(source, ['cat-file', 'blob', entry.oid]), {mode: entry.mode === '100755' ? 0o755 : 0o644, flag: 'wx'});
  }
  const gitFileHash = sha(fs.readFileSync(path.join(worktree, '.git')));
  const actual = inventory(worktree, gitFileHash);
  if (hashObject(actual.files) !== hashObject(files.sort((a, b) => a.path.localeCompare(b.path)))) throw Error('Isolated worktree does not match committed source snapshot');
  return {store, worktree, gitDirectory, baselineCommit, gitFileHash, baseline: actual};
}
export function prepare({source, workspace, profile, profileHash, task, taskHash, containment, containmentHash}, gitCommand = git) {
  userDirectory(workspace); assertNotStopped(workspace);
  if (workspace === source || workspace.startsWith(`${source}${path.sep}`)) throw Error('Private feature workspace must be outside the original source checkout');
  validateProfile(profile, profileHash); validateTask(task, profile, taskHash);
  validateContainment(containment, {trustedHash: containmentHash, taskHash, workspace});
  const lease = sourceLease(source, profile, task, gitCommand);
  assertNotStopped(workspace);
  const run = path.join(workspace, `${task.id}-${crypto.randomUUID()}`);
  fs.mkdirSync(run, {mode: 0o700});
  try {
    const snapshot = snapshotTree(source, run, lease, gitCommand);
    assertLease(source, profile, task, lease, gitCommand);
    const state = {schemaVersion: 1, engineHash: engineHash(), workspace, run, source, profile, profileHash, task, taskHash,
      containment, containmentHash, lease, ...snapshot, status: 'waiting_supervised_worker', attempts: 0, createdAt: new Date().toISOString()};
    const ancestorInstructions = Object.entries(lease.ancestorInstructions).map(([file, hash], index) => {
      const bytes = fs.readFileSync(file);
      if (sha(bytes) !== hash) throw Error('Ancestor instruction contents changed before worker handoff');
      return {label: `ancestor-policy-${index + 1}`, hash, content: bytes.toString('utf8')};
    });
    const workerRequest = {schemaVersion: 1, taskHash, profileHash, sourceLeaseHash: lease.hash, engineHash: state.engineHash,
      repository: task.repository, workerId: task.workerId, worktree: snapshot.worktree, baselineCommit: snapshot.baselineCommit,
      allowedPaths: task.paths, referencePaths: [...task.referencePaths, ...Object.keys(profile.instructionHashes)], acceptance: task.acceptance,
      ancestorInstructions,
      limits: {maxAttempts: 1, timeoutMs: Math.min(task.timeoutMs || 900000, 900000), maxOutputBytes: 2_000_000},
      restrictions: ['Use the admitted containment; original source, Git store and supervisor controls must be unmounted or read-only.',
        'Write only reviewed task paths. Do not access credentials/network, install packages, push, deploy, send outreach, buy anything, or start background services.',
        'Do not change baseline tests, instructions, package configuration, queue or .git. Report blockers; self-report cannot approve, promote or complete a task.'],
      providerDispatchImplemented: false};
    atomicJson(path.join(run, 'worker-request.json'), workerRequest);
    assertLease(source, profile, task, lease, gitCommand);
    return {...save(state), workerRequestHash: hashObject(workerRequest), sourceUnchanged: true, providerDispatched: false};
  } catch (error) {
    atomicJson(path.join(run, 'preparation-failed.json'), {schemaVersion: 1, taskHash, status: 'blocked_preparation', reason: error.message, sourceMutatedByPipeline: false});
    throw error;
  }
}
export function seal(state, gitCommand = git) {
  assertNotStopped(state.workspace);
  if (state.status !== 'waiting_supervised_worker') throw Error('Run is not waiting for a supervised feature worker');
  assertLease(state.source, state.profile, state.task, state.lease, gitCommand);
  const actual = inventory(state.worktree, state.gitFileHash);
  const changed = validateCandidate(state.task, state.baseline, actual);
  assertNotStopped(state.workspace);
  // Explicit object/index operations preserve actual bytes even when source .gitattributes has text/eol/filter rules.
  for (const entry of changed) {
    assertNotStopped(state.workspace);
    if (entry.operation === 'delete') privateGit(state, ['update-index', '--force-remove', '--', entry.path], undefined, gitCommand);
    else {
      const bytes = fs.readFileSync(path.join(state.worktree, entry.path));
      const oid = privateGit(state, ['hash-object', '-w', '--stdin', '--no-filters'], bytes, gitCommand).toString('utf8').trim();
      if (oid !== gitObjectId('blob', bytes)) throw Error('Candidate blob object does not preserve actual output bytes');
      privateGit(state, ['update-index', '--add', '--cacheinfo', entry.mode, oid, entry.path], undefined, gitCommand);
    }
  }
  const tree = privateGit(state, ['write-tree'], undefined, gitCommand).toString('utf8').trim();
  const candidateCommit = privateGit(state, ['-c', 'user.name=Feature Pipeline', '-c', 'user.email=pipeline@localhost', 'commit-tree', tree, '-p', state.baselineCommit], Buffer.from(`Candidate ${state.task.id}; task ${state.taskHash}; source lease ${state.lease.hash}\n`), gitCommand).toString('utf8').trim();
  if (!/^[a-f0-9]{40}$/.test(candidateCommit)) throw Error('Candidate commit is invalid');
  assertCommittedInventory(state, candidateCommit, actual, gitCommand);
  const patch = privateGit(state, ['diff', '--binary', '--no-ext-diff', '--no-textconv', state.baselineCommit, candidateCommit, '--', ...state.task.paths.map(entry => entry.path)], undefined, gitCommand);
  if (!patch.length || patch.length > 100_000_000) throw Error('Candidate patch is empty or oversized');
  const patchHash = sha(patch), patchFile = path.join(state.run, 'candidate.patch');
  fs.writeFileSync(patchFile, patch, {flag: 'wx', mode: 0o600});
  const sealed = {schemaVersion: 1, engineHash: state.engineHash, taskHash: state.taskHash, profileHash: state.profileHash,
    sourceLeaseHash: state.lease.hash, sourceHead: state.lease.head, baselineCommit: state.baselineCommit, candidateCommit,
    patchHash, inventoryHash: hashObject(actual), changes: changed};
  sealed.artifactHash = hashObject(sealed);
  atomicJson(path.join(state.run, 'candidate.json'), sealed);
  state.sealed = sealed; state.sealedInventory = actual; state.status = 'waiting_independent_checks';
  assertLease(state.source, state.profile, state.task, state.lease, gitCommand);
  return {...save(state), candidateCommit, artifactHash: sealed.artifactHash, sourceUnchanged: true, originalTreeUpdated: false};
}
export function assertSealed(state) {
  assertNotStopped(state.workspace);
  if (!state.sealed || state.sealed.engineHash !== engineHash()) throw Error('Exact candidate is not sealed under this implementation');
  const stored = readJson(path.join(state.run, 'candidate.json'), 10_000_000);
  const {artifactHash, ...content} = stored;
  if (hashObject(content) !== artifactHash || hashObject(stored) !== hashObject(state.sealed) || fileRecord(state.run, 'candidate.patch').hash !== stored.patchHash ||
    hashObject(inventory(state.worktree, state.gitFileHash)) !== stored.inventoryHash) throw Error('Sealed candidate changed after admission');
}
export function assertCommittedInventory(state, commit, expected, gitCommand = git) {
  const commitBytes = privateGit(state, ['cat-file', 'commit', commit], undefined, gitCommand);
  if (gitObjectId('commit', commitBytes) !== commit || !commitBytes.toString('utf8').split('\n').includes(`parent ${state.baselineCommit}`)) throw Error('Candidate exact commit object or baseline parent changed');
  const tree = parseTree(privateGit(state, ['ls-tree', '-rz', '--full-tree', commit], undefined, gitCommand));
  const records = tree.map(entry => {
    const bytes = privateGit(state, ['cat-file', 'blob', entry.oid], undefined, gitCommand);
    if (gitObjectId('blob', bytes) !== entry.oid) throw Error('Candidate committed blob identity changed');
    return {path: entry.path, hash: sha(bytes), mode: entry.mode, bytes: bytes.length};
  });
  if (hashObject(records) !== hashObject(expected.files)) throw Error('Candidate commit tree does not match sealed output inventory');
}
export function verificationRequest(state, gitCommand = git) {
  assertSealed(state);
  assertCommittedInventory(state, state.sealed.candidateCommit, state.sealedInventory, gitCommand);
  const checks = state.task.checkIds.map(id => {
    const check = CHECKS[id];
    const files = id === 'node-syntax' ? state.sealed.changes.filter(entry => entry.operation !== 'delete' && /\.(?:mjs|cjs|js)$/.test(entry.path)).map(entry => entry.path) : id === 'task-node-tests' ? state.task.testPaths : check.paths;
    if (!files?.length) throw Error('Fixed check has no applicable explicit test/syntax files');
    for (const file of files) if (!state.sealedInventory.files.some(entry => entry.path === file)) throw Error('Required fixed verifier path is missing in candidate');
    return {id, kind: check.kind, executable: process.execPath,
      commands: id === 'node-syntax' ? files.map(file => ['--check', file]) : [['--test', ...files]],
      cwd: state.worktree, timeoutMs: 120000, environment: 'clean', network: 'denied', controls: 'read-only',
      worktree: 'read-only', scratch: 'supervisor-allocated-private-temp'};
  });
  return {schemaVersion: 1, issuer: 'feature-pipeline', taskHash: state.taskHash, profileHash: state.profileHash, engineHash: state.engineHash,
    sourceLeaseHash: state.lease.hash, candidateCommit: state.sealed.candidateCommit, artifactHash: state.sealed.artifactHash,
    inventoryHash: state.sealed.inventoryHash, checks, acceptance: state.task.acceptance,
    executionImplemented: false, reason: 'Candidate test code is executable: a trusted contained verifier must run these fixed argv and admit hash-bound evidence.'};
}
export function validateCheckReceipt(receipt, {state, request, trustedHash}) {
  if (hashObject(receipt) !== trustedHash || receipt.schemaVersion !== 1 || receipt.issuer !== 'trusted-supervisor' || receipt.verifierId === state.task.workerId || typeof receipt.verifierId !== 'string' || !receipt.verifierId.trim() ||
    receipt.requestHash !== hashObject(request) || receipt.candidateCommit !== state.sealed.candidateCommit || receipt.artifactHash !== state.sealed.artifactHash || receipt.sourceLeaseHash !== state.lease.hash ||
    receipt.containmentEvidenceHash !== state.containmentHash || !Array.isArray(receipt.results) || receipt.results.length !== request.checks.length) throw Error('Independent checks receipt does not match admitted exact candidate/containment');
  for (const check of request.checks) {
    const matches = receipt.results.filter(item => item.checkId === check.id);
    if (matches.length !== 1 || matches[0].passed !== true || matches[0].exitCode !== 0 || !/^[a-f0-9]{64}$/.test(matches[0].evidenceHash) || matches[0].commandHash !== hashObject(check)) throw Error('Required independent check failed, missing or has wrong fixed command binding');
  }
  return receipt;
}
export function admitChecks(state, receipt, trustedHash, gitCommand = git) {
  if (state.status !== 'waiting_independent_checks') throw Error('Run is not waiting for independent checks');
  assertSealed(state); assertLease(state.source, state.profile, state.task, state.lease, gitCommand);
  const request = verificationRequest(state, gitCommand);
  validateCheckReceipt(receipt, {state, request, trustedHash});
  assertNotStopped(state.workspace);
  atomicJson(path.join(state.run, 'checks.json'), receipt);
  state.checksHash = hashObject(receipt); state.status = 'review_required';
  return {...save(state), authoritativeTaskCompleted: false};
}
export function admitReview(state, review, trustedHash, gitCommand = git) {
  if (state.status !== 'review_required') throw Error('Independent checks must pass before review admission');
  assertSealed(state); assertLease(state.source, state.profile, state.task, state.lease, gitCommand);
  assertCommittedInventory(state, state.sealed.candidateCommit, state.sealedInventory, gitCommand);
  if (hashObject(readJson(path.join(state.run, 'checks.json'))) !== state.checksHash) throw Error('Admitted check evidence changed');
  validateReview(review, {task: state.task, sealed: state.sealed, checksHash: state.checksHash, trustedHash});
  assertNotStopped(state.workspace);
  atomicJson(path.join(state.run, 'review.json'), review);
  state.reviewHash = hashObject(review); state.status = 'accepted_for_operator_export';
  return {...save(state), authoritativeTaskCompleted: false, merged: false};
}
export function exportCandidate(state, gitCommand = git) {
  if (state.status !== 'accepted_for_operator_export') throw Error('Candidate export requires independent accepted review');
  assertSealed(state); assertLease(state.source, state.profile, state.task, state.lease, gitCommand);
  assertCommittedInventory(state, state.sealed.candidateCommit, state.sealedInventory, gitCommand);
  const review = readJson(path.join(state.run, 'review.json'));
  validateReview(review, {task: state.task, sealed: state.sealed, checksHash: state.checksHash, trustedHash: state.reviewHash});
  if (hashObject(readJson(path.join(state.run, 'checks.json'))) !== state.checksHash) throw Error('Check evidence changed before export');
  assertNotStopped(state.workspace);
  const directory = path.join(state.run, 'operator-export');
  fs.mkdirSync(directory, {mode: 0o700});
  fs.copyFileSync(path.join(state.run, 'candidate.patch'), path.join(directory, 'candidate.patch'), fs.constants.COPYFILE_EXCL);
  const manifest = {schemaVersion: 1, status: 'supervised_candidate_exported', repository: state.task.repository, repositoryId: state.profile.repositoryId,
    sourceHead: state.lease.head, sourceLeaseHash: state.lease.hash, taskHash: state.taskHash, profileHash: state.profileHash, engineHash: state.engineHash,
    candidateCommit: state.sealed.candidateCommit, artifactHash: state.sealed.artifactHash, patchHash: state.sealed.patchHash,
    checksHash: state.checksHash, reviewHash: state.reviewHash, changes: state.sealed.changes,
    sourceUnchanged: true, originalTreeUpdated: false, taskQueueUpdated: false, pushed: false, merged: false, deployed: false};
  atomicJson(path.join(directory, 'promotion-manifest.json'), manifest);
  assertLease(state.source, state.profile, state.task, state.lease, gitCommand);
  state.status = 'supervised_candidate_exported';
  return {...save(state), exportDirectory: directory, manifestHash: hashObject(manifest), authoritativeTaskCompleted: false};
}
