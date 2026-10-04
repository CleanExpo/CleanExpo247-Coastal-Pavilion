import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {inspectHost, codingStatus, writeProbe, parseDarwinMounts} from './preflight.mjs';

function fixture(t) {
  // launchd can supply /tmp, a symlink to /private/tmp on macOS. The fixture
  // must use a canonical checkout just as real host preflight requires.
  const root = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'coastal-host-fixture-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  for (const file of ['intent.md', 'build.md', 'PRODUCT.md', 'DESIGN.md',
    'tools/automation/runner.mjs', 'tools/automation/engine.mjs', 'tools/automation/handlers.mjs',
    'tools/automation/plan.mjs', 'tools/automation/job-worker.mjs']) {
    const destination = path.join(root, file);
    fs.mkdirSync(path.dirname(destination), {recursive: true}); fs.writeFileSync(destination, 'Fixture source\n');
  }
  fs.writeFileSync(path.join(root, 'launch-tasks.json'), JSON.stringify({schemaVersion: 1, tasks: [{id: 'L050', title: 'Host preparation', dependencies: [], status: 'pending', execution: {mode: 'manual'}}]}));
  const stateDirectory = path.join(root, 'work/automation'); fs.mkdirSync(stateDirectory, {recursive: true});
  fs.writeFileSync(path.join(stateDirectory, 'worker-config.json'), JSON.stringify({workerEnabled: false, provider: 'codex'}));
  for (const args of [['init', '-q'], ['add', '.'], ['-c', 'user.name=Host fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'Fixture']]) {
    const result = spawnSync('git', args, {cwd: root, stdio: 'ignore'}); assert.equal(result.status, 0);
  }
  const runtime = {uid: fs.statSync(root).uid || 1000, platform: 'linux', nodeVersion: process.versions.node, nodeExecutable: process.execPath, home: '/home/fixture'};
  const dependencies = {runtime, volatileRoots: [], statfs: () => ({type: 0xef53})};
  return {root, stateDirectory, input: {checkout: root, stateDirectory}, dependencies};
}
const failure = (report, name) => report.checks.find(row => row.name === name)?.passed === false;

test('normal-user local prerequisites pass without claiming host or reboot durability', t => {
  const {input, dependencies, stateDirectory} = fixture(t);
  const report = inspectHost(input, dependencies);
  assert.equal(report.deterministicReady, true); assert.equal(report.hostReady, false);
  assert.equal(report.durabilityVerified, false); assert.equal(report.rebootPersistenceVerified, false);
  assert.equal(report.coding.status, 'disabled'); assert.equal(report.coding.available, false);
  assert.equal(fs.readdirSync(stateDirectory).some(file => file.startsWith('.host-preflight-')), false);
});
test('root identity is refused before probing writable storage', t => {
  const {input, dependencies} = fixture(t); let writes = 0;
  const report = inspectHost(input, {...dependencies, runtime: {...dependencies.runtime, uid: 0}, writeProbe: () => { writes++; }});
  assert.equal(failure(report, 'normal_user'), true); assert.equal(report.deterministicReady, false); assert.equal(writes, 0);
});
test('unsupported Node and missing runner source fail clearly', t => {
  const {root, input, dependencies} = fixture(t);
  fs.unlinkSync(path.join(root, 'tools/automation/job-worker.mjs'));
  const report = inspectHost(input, {...dependencies, runtime: {...dependencies.runtime, nodeVersion: '20.19.0'}});
  assert.equal(failure(report, 'supported_node'), true); assert.equal(failure(report, 'required_files'), true);
  assert.equal(report.deterministicReady, false);
});
test('a different state path is rejected rather than redirected or created', t => {
  const {input, dependencies, root} = fixture(t);
  const wrong = path.join(root, 'other-state');
  const report = inspectHost({...input, stateDirectory: wrong}, dependencies);
  assert.equal(failure(report, 'state_path_owner'), true); assert.equal(fs.existsSync(wrong), false);
});
test('STOP blocks startup and remains unchanged', t => {
  const {input, dependencies, stateDirectory} = fixture(t);
  const file = path.join(stateDirectory, 'STOP'); fs.writeFileSync(file, 'deliberate operator stop');
  const report = inspectHost(input, dependencies);
  assert.equal(failure(report, 'stop_absent'), true); assert.equal(report.deterministicReady, false);
  assert.equal(fs.readFileSync(file, 'utf8'), 'deliberate operator stop');
});
test('tmpfs, overlay and temporary paths are unsuitable persistent-host candidates', t => {
  const {input, dependencies, root} = fixture(t);
  for (const type of [0x01021994, 0x794c7630]) {
    const report = inspectHost(input, {...dependencies, statfs: () => ({type})});
    assert.equal(failure(report, 'persistent_storage_candidate'), true);
  }
  const report = inspectHost(input, {...dependencies, volatileRoots: [path.dirname(root)]});
  assert.equal(failure(report, 'persistent_storage_candidate'), true);
});
test('write failures block deterministic startup with a clear storage failure', t => {
  const {input, dependencies} = fixture(t);
  const report = inspectHost(input, {...dependencies, writeProbe: () => { throw Object.assign(Error('Read only'), {code: 'EROFS'}); }});
  assert.equal(failure(report, 'storage_write_sync'), true);
  assert.match(report.checks.find(row => row.name === 'storage_write_sync').detail, /EROFS/);
});
test('an enabled worker with failed authentication does not block independent checks', t => {
  const {input, dependencies, stateDirectory} = fixture(t);
  fs.writeFileSync(path.join(stateDirectory, 'worker-config.json'), JSON.stringify({workerEnabled: true, provider: 'codex'}));
  fs.writeFileSync(path.join(stateDirectory, 'provider-status.json'), JSON.stringify({provider: 'codex', status: 'unavailable', checkedAt: new Date().toISOString(), reason: '401'}));
  const report = inspectHost(input, dependencies);
  assert.equal(report.deterministicReady, true); assert.equal(report.coding.status, 'blocked'); assert.equal(report.coding.available, false);
});
test('coding requires a valid current successful probe, including future/invalid timestamp rejection', t => {
  const {stateDirectory} = fixture(t), currentTime = Date.now();
  fs.writeFileSync(path.join(stateDirectory, 'worker-config.json'), JSON.stringify({workerEnabled: true, provider: 'codex'}));
  for (const checkedAt of ['invalid', new Date(currentTime + 10000).toISOString(), new Date(currentTime - 90000000).toISOString()]) {
    fs.writeFileSync(path.join(stateDirectory, 'provider-status.json'), JSON.stringify({provider: 'codex', status: 'ready', checkedAt}));
    assert.equal(codingStatus(stateDirectory, currentTime).available, false);
  }
  fs.writeFileSync(path.join(stateDirectory, 'provider-status.json'), JSON.stringify({provider: 'codex', status: 'ready', checkedAt: new Date(currentTime).toISOString()}));
  assert.equal(codingStatus(stateDirectory, currentTime).status, 'probe_verified');
});
test('symlinked state storage is rejected to preserve single-host mutex assumptions', t => {
  if (process.platform === 'win32') return t.skip('POSIX symlink ownership test');
  const {input, dependencies, root, stateDirectory} = fixture(t);
  const moved = path.join(root, 'other-state'); fs.renameSync(stateDirectory, moved); fs.symlinkSync(moved, stateDirectory);
  const report = inspectHost(input, dependencies);
  assert.equal(failure(report, 'state_path_owner'), true);
});
test('the real write probe leaves no sentinel or operator configuration changes', t => {
  const {stateDirectory} = fixture(t), before = fs.readFileSync(path.join(stateDirectory, 'worker-config.json'));
  writeProbe(stateDirectory);
  assert.deepEqual(fs.readdirSync(stateDirectory), ['worker-config.json']);
  assert.deepEqual(fs.readFileSync(path.join(stateDirectory, 'worker-config.json')), before);
});
test('Darwin local APFS permits local checks without claiming boot availability', t => {
  const {input, dependencies} = fixture(t);
  const report = inspectHost(input, {...dependencies, runtime: {...dependencies.runtime, platform: 'darwin'},
    darwinMounts: () => '/dev/disk1s1 on / (apfs, sealed, local, journaled)\n'});
  assert.equal(report.deterministicReady, true); assert.equal(report.hostReady, false);
  assert.equal(report.rebootPersistenceVerified, false);
});
test('Darwin deepest shared mount defeats a local root mount without exposing source URLs', t => {
  const {input, dependencies, root} = fixture(t);
  const output = `/dev/disk1s1 on / (apfs, local, journaled)\n//user@private-server/share on ${root} (smbfs, nodev, nosuid)\n`;
  const report = inspectHost(input, {...dependencies, runtime: {...dependencies.runtime, platform: 'darwin'}, darwinMounts: () => output});
  assert.equal(failure(report, 'persistent_storage_candidate'), true);
  assert.equal(JSON.stringify(report).includes('private-server'), false);
});
test('Darwin unknown mounts and canonical temporary paths fail closed', t => {
  const {input, dependencies, root} = fixture(t);
  const base = {...dependencies, runtime: {...dependencies.runtime, platform: 'darwin'}};
  assert.equal(failure(inspectHost(input, {...base, darwinMounts: () => ''}), 'persistent_storage_candidate'), true);
  assert.equal(failure(inspectHost(input, {...base, volatileRoots: [root], darwinMounts: () => '/dev/disk1s1 on / (apfs, local)\n'}), 'persistent_storage_candidate'), true);
});
test('Darwin mount parser chooses nested volumes and accepts spaces in mount paths', () => {
  const mounts = '/dev/disk1 on / (apfs, local)\n/dev/disk2 on /Volumes/Worker Disk (apfs, local, journaled)\n';
  assert.deepEqual(parseDarwinMounts(mounts, '/Volumes/Worker Disk/Coastal/work/automation'), {mountpoint: '/Volumes/Worker Disk', type: 'apfs', local: true});
});
