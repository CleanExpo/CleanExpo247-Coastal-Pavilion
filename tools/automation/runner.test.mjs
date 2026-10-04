import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {Runner} from './engine.mjs';
import {atomicJson, json, readPlan} from './plan.mjs';
import {agentGate, stageAgent, command, fingerprint} from './handlers.mjs';

const cli = fileURLToPath(new URL('./runner.mjs', import.meta.url));
const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
const task = (id, extra = {}) => ({id, title: `Task ${id}`, status: 'pending', dependencies: [], execution: {mode: 'automatic', handler: 'validate-plan'}, ...extra});
function fixture(t, tasks = [task('check')]) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'coastal-automation-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.writeFileSync(path.join(root, 'intent.md'), 'Authoritative launch intent. '.repeat(8));
  fs.writeFileSync(path.join(root, 'build.md'), 'Authoritative launch build. '.repeat(8));
  atomicJson(path.join(root, 'launch-tasks.json'), {schemaVersion: 1, tasks});
  return root;
}
async function withRunner(t, root, options = {}) {
  const runner = new Runner(root, options);
  await runner.acquire(); t.after(() => runner.release()); return runner;
}
async function until(predicate, milliseconds = 5000) {
  const end = Date.now() + milliseconds;
  while (Date.now() < end) { if (predicate()) return; await wait(20); }
  throw Error('Timed out waiting for condition');
}
function slowPurchaseFixture(t, options = {}) {
  const root = fixture(t, [task('slow', {execution: {mode: 'automatic', handler: 'purchase-tests', maxAttempts: 2, timeoutMs: 10000, ...options}})]);
  fs.mkdirSync(path.join(root, 'tools/purchases'), {recursive: true});
  fs.writeFileSync(path.join(root, 'tools/purchases/purchase-cli.test.mjs'), "import test from 'node:test'; import fs from 'node:fs'; test('owned slow job', async () => { fs.writeFileSync('work/command-started.json', JSON.stringify({pid:process.pid})); await new Promise(resolve => setTimeout(resolve, 8000)); fs.writeFileSync('work/command-finished.json', '{}'); });\n");
  fs.writeFileSync(path.join(root, 'tools/purchases/host-adapter.test.mjs'), "import test from 'node:test'; test('quick', () => {});\n");
  fs.mkdirSync(path.join(root, 'tools/coastal'), {recursive: true});
  for (const file of ['expo-advice.test.mjs', 'expo-commercial.test.mjs']) fs.writeFileSync(path.join(root, 'tools/coastal', file), "import test from 'node:test'; test('quick coastal', () => {});\n");
  return root;
}

test('plan rejects cycles, unknown handlers, duplicates and unsafe agent paths', t => {
  const root = fixture(t);
  for (const tasks of [
    [task('a', {dependencies: ['b']}), task('b', {dependencies: ['a']})],
    [task('a', {execution: {mode: 'automatic', handler: 'shell'}})],
    [task('a'), task('a')],
    [task('a', {execution: {mode: 'agent', handler: 'codex-task', allowedPaths: ['../../escape']}})]
  ]) {
    atomicJson(path.join(root, 'launch-tasks.json'), {schemaVersion: 1, tasks});
    assert.throws(() => readPlan(root));
  }
});
test('OS lock refuses a second worker and permits restart after release', async t => {
  const root = fixture(t), first = await withRunner(t, root);
  const second = new Runner(root);
  await assert.rejects(second.acquire(), /Another worker owns/);
  await first.release();
  await second.acquire(); await second.release();
});
test('blocked/manual dependencies wait while unrelated automatic work proceeds', async t => {
  const root = fixture(t, [task('manual', {execution: {mode: 'manual'}}), task('dependent', {dependencies: ['manual']}), task('free')]);
  const calls = [];
  const runner = await withRunner(t, root, {runJob: async ({task}) => { calls.push(task.id); return {status: 'passed'}; }});
  assert.equal((await runner.tick()).taskId, 'free');
  await runner.tick();
  assert.deepEqual(calls, ['free']);
  assert.equal(runner.state.tasks.manual.status, 'waiting_manual');
  assert.equal(runner.state.tasks.dependent.status, 'waiting_dependencies');
});
test('persisted successful tasks remain idle and receipts bind exact sources', async t => {
  const root = fixture(t); let calls = 0;
  const runner = await withRunner(t, root, {runJob: async () => { calls++; return {status: 'passed'}; }});
  await runner.tick();
  const record = runner.state.tasks.check, receipt = json(path.join(root, record.receipt));
  assert.equal(receipt.status, 'passed'); assert.equal(receipt.sourceUnchanged, true);
  assert.match(receipt.taskHash, /^[a-f0-9]{64}$/); assert.match(receipt.planHash, /^[a-f0-9]{64}$/);
  await runner.tick(); await runner.release();
  const resumed = await withRunner(t, root, {runJob: async () => { calls++; return {status: 'passed'}; }});
  await resumed.tick(); assert.equal(calls, 1);
});
test('failure respects backoff and attempt bound; explicit retry resets the series', async t => {
  const root = fixture(t, [task('fail', {execution: {mode: 'automatic', handler: 'validate-plan', maxAttempts: 2, backoffMs: 1000}})]);
  let currentTime = 1000, calls = 0;
  const runner = await withRunner(t, root, {clock: () => currentTime, runJob: async () => { calls++; return {status: 'failed', reason: 'Fixture failure'}; }});
  await runner.tick(); await runner.tick(); assert.equal(calls, 1);
  currentTime = 2000; await runner.tick(); assert.equal(calls, 2);
  currentTime = 100000; await runner.tick(); assert.equal(calls, 2);
  atomicJson(runner.commandFile('fail', 'retry'), {});
  await runner.tick(); assert.equal(calls, 3); assert.equal(runner.state.tasks.fail.attempts, 1);
});
test('source mutation during a passing handler fails acceptance', async t => {
  const root = fixture(t);
  const runner = await withRunner(t, root, {runJob: async () => { fs.appendFileSync(path.join(root, 'intent.md'), ' changed'); return {status: 'passed'}; }});
  const result = await runner.tick(); assert.equal(result.status, 'failed');
  assert.equal(json(path.join(root, result.receipt)).sourceUnchanged, false);
});
test('an intended source change reruns a previously successful task', async t => {
  const root = fixture(t); let calls = 0;
  const runner = await withRunner(t, root, {runJob: async () => { calls++; return {status: 'passed'}; }});
  await runner.tick(); fs.appendFileSync(path.join(root, 'build.md'), ' revised'); await runner.tick(); assert.equal(calls, 2);
});
test('cancellation marker prevents dispatch and survives process restart', async t => {
  const root = fixture(t); let calls = 0;
  const runner = await withRunner(t, root, {runJob: async () => { calls++; return {status: 'passed'}; }});
  atomicJson(runner.commandFile('check', 'cancel'), {});
  await runner.tick(); assert.equal(calls, 0); assert.equal(runner.state.tasks.check.status, 'cancelled');
  await runner.release();
  const resumed = await withRunner(t, root);
  await resumed.tick(); assert.equal(resumed.state.tasks.check.status, 'cancelled');
});
test('durable STOP survives new workers until explicit resume clears it', async t => {
  const root = fixture(t);
  const runner = await withRunner(t, root);
  atomicJson(path.join(root, 'work/automation/STOP'), {});
  assert.equal((await runner.tick()).status, 'stopped');
  fs.unlinkSync(path.join(root, 'work/automation/STOP'));
  assert.equal((await runner.tick()).status, 'completed');
});
test('crash recovery records interruption and keeps bounded attempts', async t => {
  const root = fixture(t), directory = path.join(root, 'work/automation');
  atomicJson(path.join(directory, 'state.json'), {schemaVersion: 1, tasks: {check: {status: 'running', attempts: 1, runId: 'lost-worker'}}});
  const runner = await withRunner(t, root);
  await runner.recover();
  assert.equal(runner.state.tasks.check.status, 'interrupted'); assert.equal(runner.state.tasks.check.attempts, 1);
  assert.equal(json(path.join(directory, 'receipts/lost-worker.json')).status, 'interrupted');
});
test('recovery waits for a still-living previous worker', async t => {
  const root = fixture(t), directory = path.join(root, 'work/automation');
  atomicJson(path.join(directory, 'state.json'), {schemaVersion: 1, tasks: {check: {status: 'running', attempts: 1, runId: 'still-live', workerPid: process.pid}}});
  const runner = await withRunner(t, root);
  assert.equal((await runner.tick()).status, 'recovery_wait');
});
test('agent dispatch requires both explicit enablement and a current successful probe', t => {
  const root = fixture(t), directory = path.join(root, 'work/automation');
  assert.match(agentGate(root), /disabled/);
  atomicJson(path.join(directory, 'worker-config.json'), {workerEnabled: true, provider: 'codex'});
  assert.match(agentGate(root), /probe required/);
  atomicJson(path.join(directory, 'provider-status.json'), {provider: 'codex', status: 'unavailable', checkedAt: new Date().toISOString(), reason: '401 token refresh rejected'});
  assert.match(agentGate(root), /401/);
  atomicJson(path.join(directory, 'provider-status.json'), {provider: 'codex', status: 'ready', checkedAt: new Date(Date.now() - 90000000).toISOString()});
  assert.match(agentGate(root), /older than 24/);
  atomicJson(path.join(directory, 'provider-status.json'), {provider: 'codex', status: 'ready', checkedAt: new Date().toISOString()});
  assert.equal(agentGate(root), null);
  atomicJson(path.join(directory, 'provider-status.json'), {provider: 'codex', status: 'ready', checkedAt: 'invalid'});
  assert.match(agentGate(root), /missing, failed or older/);
});
test('fake provider stages allowed artifacts without original tree writes or self-approval', async t => {
  const root = fixture(t), runId = 'fake-agent';
  fs.mkdirSync(path.join(root, 'work/automation/agents'), {recursive: true});
  const agentTask = task('agent', {execution: {mode: 'agent', handler: 'codex-task', allowedPaths: ['docs/launch/proof.json'], referencePaths: ['intent.md']}});
  const result = await stageAgent({root, task: agentTask, runId}, async (program, args, options) => {
    assert.equal(program, 'codex'); assert.ok(args.includes('workspace-write')); assert.match(options.input, /independent review/);
    atomicJson(path.join(options.cwd, 'docs/launch/proof.json'), {proof: true});
  });
  assert.equal(result.status, 'review_required'); assert.equal(result.manifest.originalTreeUpdated, false);
  assert.equal(fs.existsSync(path.join(root, 'docs/launch/proof.json')), false);
});
test('fake provider unapproved output fails and cannot overwrite the original', async t => {
  const root = fixture(t);
  fs.mkdirSync(path.join(root, 'work/automation/agents'), {recursive: true});
  const agentTask = task('agent', {execution: {mode: 'agent', handler: 'codex-task', allowedPaths: ['docs/launch/proof.json'], referencePaths: ['intent.md']}});
  await assert.rejects(stageAgent({root, task: agentTask, runId: 'bad-agent'}, async (_program, _args, {cwd}) => {
    fs.writeFileSync(path.join(cwd, 'unexpected.txt'), 'unapproved');
  }), /unapproved artifact/);
});
test('real worker timeout kills owned commands and creates an interrupted receipt', async t => {
  const root = slowPurchaseFixture(t, {timeoutMs: 1500}), runner = await withRunner(t, root);
  const result = await runner.tick();
  // Durable state writes before and after the worker can be slow on APFS.
  // Verify the timed command's lifecycle, rather than timing those disk writes.
  assert.equal(result.status, 'interrupted');
  assert.equal(json(path.join(root, result.receipt)).status, 'interrupted');
  const marker = path.join(root, 'work/command-started.json');
  assert(fs.existsSync(marker), 'The owned slow command must actually start');
  assert.equal(fs.existsSync(path.join(root, 'work/command-finished.json')), false);
  const pid = json(marker).pid;
  await until(() => {
    try { process.kill(pid, 0); return process.platform === 'linux' && /\) Z /.test(fs.readFileSync(`/proc/${pid}/stat`, 'utf8')); }
    catch { return true; }
  });
});
test('running cancellation stops owned command and produces cancelled receipt', async t => {
  const root = slowPurchaseFixture(t), runner = await withRunner(t, root);
  const executing = runner.tick();
  await until(() => fs.existsSync(path.join(root, 'work/command-started.json')));
  atomicJson(runner.commandFile('slow', 'cancel'), {});
  const result = await executing;
  assert.equal(result.status, 'cancelled');
  assert.equal(json(path.join(root, result.receipt)).status, 'cancelled');
});
test('SIGKILL releases OS lock and parent lease aborts the running wrapper', async t => {
  if (process.platform === 'win32') return t.skip('SIGKILL test runs on POSIX; lock/cancel tests are portable');
  const root = slowPurchaseFixture(t);
  const child = spawn(process.execPath, [cli, 'watch', '--root', root, '--interval-ms', '100'], {stdio: ['ignore', 'ignore', 'ignore']});
  t.after(() => { if (child.exitCode === null) child.kill('SIGKILL'); });
  const stateFile = path.join(root, 'work/automation/state.json');
  await until(() => fs.existsSync(path.join(root, 'work/command-started.json')));
  const wrapperPid = json(stateFile).tasks.slow.workerPid;
  child.kill('SIGKILL'); await new Promise(resolve => child.once('close', resolve));
  const runner = await withRunner(t, root);
  await until(() => {
    try {
      process.kill(wrapperPid, 0);
      if (process.platform === 'linux') return /\) Z /.test(fs.readFileSync(`/proc/${wrapperPid}/stat`, 'utf8'));
      return false;
    } catch { return true; }
  });
  assert.equal(await runner.recover(), true);
  assert.equal(runner.state.tasks.slow.status, 'interrupted');
});
test('uppercase stable task ids are accepted', t => {
  const root = fixture(t, [task('L053')]);
  assert.equal(readPlan(root).plan.tasks[0].id, 'L053');
});
test('changed dependency source invalidates cached completion before downstream dispatch', async t => {
  const root = fixture(t, [task('upstream', {execution: {mode: 'automatic', handler: 'purchase-tests'}}), task('downstream', {dependencies: ['upstream']})]);
  fs.mkdirSync(path.join(root, 'tools/purchases'), {recursive: true});
  fs.writeFileSync(path.join(root, 'tools/purchases/source.mjs'), 'export const source = 1;');
  const calls = [];
  const runner = await withRunner(t, root, {runJob: async ({task}) => { calls.push(task.id); return {status: 'passed'}; }});
  await runner.tick(); await runner.tick(); assert.deepEqual(calls, ['upstream', 'downstream']);
  fs.appendFileSync(path.join(root, 'tools/purchases/source.mjs'), '\n// revised');
  await runner.tick(); assert.deepEqual(calls, ['upstream', 'downstream', 'upstream']);
  await runner.tick(); assert.deepEqual(calls, ['upstream', 'downstream', 'upstream', 'downstream']);
});
test('an agent cannot replace allowed artifacts with symlinks', async t => {
  if (process.platform === 'win32') return t.skip('Creating symlinks can require Windows privileges');
  const root = fixture(t);
  fs.mkdirSync(path.join(root, 'work/automation/agents'), {recursive: true});
  const agentTask = task('agent', {execution: {mode: 'agent', handler: 'codex-task', allowedPaths: ['proof.json'], referencePaths: ['intent.md']}});
  await assert.rejects(stageAgent({root, task: agentTask, runId: 'symlink-agent'}, async (_program, _args, {cwd}) => {
    fs.symlinkSync(path.join(root, 'intent.md'), path.join(cwd, 'proof.json'));
  }), /symlink/);
});
test('corrupt persistent state fails closed and releases its OS lock', async t => {
  const root = fixture(t), file = path.join(root, 'work/automation/state.json');
  fs.mkdirSync(path.dirname(file), {recursive: true}); fs.writeFileSync(file, '{broken');
  const failed = new Runner(root);
  await assert.rejects(failed.acquire(), /JSON/);
  fs.unlinkSync(file);
  const recovered = new Runner(root); await recovered.acquire(); await recovered.release();
});
test('plan deletion during execution saves a failed receipt instead of accepting work', async t => {
  const root = fixture(t);
  const runner = await withRunner(t, root, {runJob: async () => { fs.unlinkSync(path.join(root, 'launch-tasks.json')); return {status: 'passed'}; }});
  const result = await runner.tick(); assert.equal(result.status, 'failed');
  assert.equal(json(path.join(root, result.receipt)).sourceUnchanged, false);
});
test('repaired provider gate unblocks a previously blocked agent without an extra retry', async t => {
  const root = fixture(t, [task('agent', {execution: {mode: 'agent', handler: 'codex-task', allowedPaths: ['proof.json'], referencePaths: ['intent.md']}})]);
  let calls = 0;
  const runner = await withRunner(t, root, {runJob: async () => { calls++; return {status: 'review_required'}; }});
  await runner.tick(); assert.equal(runner.state.tasks.agent.status, 'blocked');
  atomicJson(path.join(root, 'work/automation/worker-config.json'), {workerEnabled: true, provider: 'codex'});
  atomicJson(path.join(root, 'work/automation/provider-status.json'), {provider: 'codex', status: 'ready', checkedAt: new Date().toISOString()});
  assert.equal((await runner.tick()).status, 'review_required'); assert.equal(calls, 1);
});
test('unapproved artifacts cannot hide in normally ignored directories', async t => {
  const root = fixture(t);
  fs.mkdirSync(path.join(root, 'work/automation/agents'), {recursive: true});
  const agentTask = task('agent', {execution: {mode: 'agent', handler: 'codex-task', allowedPaths: ['proof.json'], referencePaths: ['intent.md']}});
  await assert.rejects(stageAgent({root, task: agentTask, runId: 'hidden-artifact'}, async (_program, _args, {cwd}) => {
    fs.writeFileSync(path.join(cwd, 'proof.json'), '{}');
    fs.mkdirSync(path.join(cwd, 'node_modules')); fs.writeFileSync(path.join(cwd, 'node_modules/unapproved.txt'), 'hidden');
  }), /unapproved artifact/);
});
test('timeout kills a POSIX process group even after its command leader exits', async t => {
  if (process.platform === 'win32') return t.skip('POSIX group ownership test; Windows uses taskkill');
  const root = fixture(t), marker = path.join(root, 'grandchild.json');
  const script = "const {spawn}=require('node:child_process'); const fs=require('node:fs'); const child=spawn(process.execPath,['-e','setInterval(()=>{},1000)'],{stdio:['ignore',1,2]}); fs.writeFileSync(process.argv[1],JSON.stringify({pid:child.pid})); child.unref();";
  const controller = new AbortController();
  const running = command(process.execPath, ['-e', script, marker], {cwd: root, signal: controller.signal});
  // Attach rejection handling before abort to avoid unhandled rejection timing.
  const result = assert.rejects(running, /Cancelled/);
  await until(() => fs.existsSync(marker)); await wait(80);
  controller.abort(); await result;
  const pid = json(marker).pid;
  await until(() => {
    try { process.kill(pid, 0); return process.platform === 'linux' && /\) Z /.test(fs.readFileSync(`/proc/${pid}/stat`, 'utf8')); }
    catch { return true; }
  });
});
test('default agent reference snapshots are included in exact source binding', async t => {
  const root = fixture(t, [task('agent', {execution: {mode: 'agent', handler: 'codex-task', allowedPaths: ['proof.json']}})]);
  atomicJson(path.join(root, 'work/automation/worker-config.json'), {workerEnabled: true, provider: 'codex'});
  atomicJson(path.join(root, 'work/automation/provider-status.json'), {provider: 'codex', status: 'ready', checkedAt: new Date().toISOString()});
  const runner = await withRunner(t, root, {runJob: async () => {
    fs.appendFileSync(path.join(root, 'intent.md'), ' changed reference'); return {status: 'review_required'};
  }});
  const result = await runner.tick(); assert.equal(result.status, 'failed');
  assert.ok(json(path.join(root, result.receipt)).sourceBefore.hashes['intent.md']);
});
test('provider expiry preserves reviewable artifacts and does not regenerate them', async t => {
  const root = fixture(t, [task('agent', {execution: {mode: 'agent', handler: 'codex-task', allowedPaths: ['proof.json'], referencePaths: ['intent.md']}})]);
  const probeFile = path.join(root, 'work/automation/provider-status.json');
  atomicJson(path.join(root, 'work/automation/worker-config.json'), {workerEnabled: true, provider: 'codex'});
  atomicJson(probeFile, {provider: 'codex', status: 'ready', checkedAt: new Date().toISOString()});
  let calls = 0;
  const runner = await withRunner(t, root, {runJob: async () => { calls++; return {status: 'review_required'}; }});
  await runner.tick();
  const receipt = runner.state.tasks.agent.receipt;
  atomicJson(probeFile, {provider: 'codex', status: 'ready', checkedAt: new Date(Date.now() - 90000000).toISOString()});
  await runner.tick(); assert.equal(runner.state.tasks.agent.status, 'review_required');
  atomicJson(probeFile, {provider: 'codex', status: 'ready', checkedAt: new Date().toISOString()});
  await runner.tick(); assert.equal(calls, 1); assert.equal(runner.state.tasks.agent.receipt, receipt);
});
test('retry request is retained if the applied reset cannot be persisted', async t => {
  const root = fixture(t), runner = await withRunner(t, root);
  const file = runner.commandFile('check', 'retry'); atomicJson(file, {commandId: 'retry-crash'});
  const save = runner.save.bind(runner);
  runner.save = () => { throw Error('Simulated crash before persistence'); };
  assert.throws(() => runner.consumeCommands(readPlan(root).plan.tasks[0]), /Simulated crash/);
  runner.save = save;
  assert.equal(fs.existsSync(file), true);
});
test('retained acknowledged retry is idempotent after restart', async t => {
  const root = fixture(t, [task('check', {execution: {mode: 'automatic', handler: 'validate-plan', maxAttempts: 2}})]);
  const runner = await withRunner(t, root, {runJob: async () => ({status: 'failed', reason: 'Fixture failure'})});
  await runner.tick();
  const file = runner.commandFile('check', 'retry'); atomicJson(file, {commandId: 'retry-after-save'});
  const save = runner.save.bind(runner);
  runner.save = () => { save(); throw Error('Simulated crash after persistence'); };
  assert.throws(() => runner.consumeCommands(readPlan(root).plan.tasks[0]), /Simulated crash/);
  runner.save = save;
  const record = runner.state.tasks.check;
  Object.assign(record, {status: 'failed', attempts: 2, sourceHash: runner.snapshot(readPlan(root).plan.tasks[0], readPlan(root).byId).hash});
  runner.save(); await runner.release();
  let calls = 0;
  const resumed = await withRunner(t, root, {runJob: async () => { calls++; return {status: 'passed'}; }});
  await resumed.tick();
  assert.equal(calls, 0); assert.equal(resumed.state.tasks.check.attempts, 2); assert.equal(fs.existsSync(file), false);
});
test('launch-check receipts invalidate when root pricing or zone programme inputs change', async t => {
  const root = fixture(t, [task('launch', {execution: {mode: 'automatic', handler: 'launch-tests'}})]);
  const programme = path.join(root, 'docs/launch/zone-programme.json');
  atomicJson(programme, {zones: ['Arrival']});
  let calls = 0;
  const runner = await withRunner(t, root, {runJob: async () => { calls++; return {status: 'passed'}; }});
  await runner.tick(); await runner.tick(); assert.equal(calls, 1);
  const plan = json(path.join(root, 'launch-tasks.json')); plan.pricing = {AUD: {booth: 495}};
  atomicJson(path.join(root, 'launch-tasks.json'), plan);
  await runner.tick(); assert.equal(calls, 2);
  atomicJson(programme, {zones: ['Arrival', 'Podcast Pavilion']});
  await runner.tick(); assert.equal(calls, 3);
});
test('catalogue-check receipts invalidate after server or visitor display changes', async t => {
  const root = fixture(t, [task('catalogue', {execution: {mode: 'automatic', handler: 'purchase-tests'}})]);
  fs.mkdirSync(path.join(root, 'tools/coastal'), {recursive: true});
  for (const file of ['expo.mjs', 'expo-server.mjs']) fs.writeFileSync(path.join(root, 'tools/coastal', file), '// initial');
  let calls = 0;
  const runner = await withRunner(t, root, {runJob: async () => { calls++; return {status: 'passed'}; }});
  await runner.tick(); await runner.tick(); assert.equal(calls, 1);
  fs.appendFileSync(path.join(root, 'tools/coastal/expo-server.mjs'), '\n// refresh changed');
  await runner.tick(); assert.equal(calls, 2);
  fs.appendFileSync(path.join(root, 'tools/coastal/expo.mjs'), '\n// availability display changed');
  await runner.tick(); assert.equal(calls, 3);
});
test('launch receipts bind every independently reviewed source-custody file', () => {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const prefix = 'sources/mini-recovery/20261004';
  const manifest = json(path.join(root, prefix, 'manifest.json'));
  const result = fingerprint(root, task('custody', {execution: {mode: 'automatic', handler: 'launch-tests'}}), 'launch-tasks.json');
  assert.equal(manifest.files.length, 98);
  for (const entry of manifest.files) assert.equal(result.hashes[`${prefix}/${entry.path}`], entry.sha256, entry.path);
  assert.ok(result.hashes['tools/coastal/recovered-source-server.mjs']);
});
test('evidence-backed source completion clears stale blocker explanations in persisted status', async t => {
  const root = fixture(t, [task('recovered', {status: 'blocked', blockers: ['Source absent'], execution: {mode: 'manual'}})]);
  const runner = await withRunner(t, root);
  await runner.tick(); assert.equal(runner.state.tasks.recovered.reason, 'Source absent');
  const plan = json(path.join(root, 'launch-tasks.json'));
  Object.assign(plan.tasks[0], {status: 'completed', blockers: [], evidence: ['intent.md']});
  atomicJson(path.join(root, 'launch-tasks.json'), plan);
  await runner.tick();
  const record = json(path.join(root, 'work/automation/state.json')).tasks.recovered;
  assert.equal(record.status, 'completed'); assert.equal(record.authority, 'launch-tasks.json');
  assert.equal(record.reason, null); assert.equal(record.blockedOn, undefined);
});

test('launch media receipts invalidate after fixed adapter, planner or caption-gate tests change', async t => {
  const root = fixture(t, [task('media', {execution: {mode: 'automatic', handler: 'launch-tests'}})]);
  fs.mkdirSync(path.join(root, 'tools/coastal'), {recursive: true});
  const files = ['local-edit.mjs', 'local-edit.test.mjs', 'media-job-plan.mjs', 'media-job-plan.test.mjs'];
  for (const file of files) fs.writeFileSync(path.join(root, 'tools/coastal', file), '// reviewed source');
  let calls = 0;
  const runner = await withRunner(t, root, {runJob: async () => { calls++; return {status: 'passed'}; }});
  await runner.tick(); await runner.tick(); assert.equal(calls, 1);
  for (const file of files) { fs.appendFileSync(path.join(root, 'tools/coastal', file), '\n// changed'); await runner.tick(); }
  assert.equal(calls, 5);
});
