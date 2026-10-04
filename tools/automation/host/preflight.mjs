#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readPlan} from '../plan.mjs';

const requiredFiles = ['intent.md', 'build.md', 'launch-tasks.json', 'PRODUCT.md', 'DESIGN.md',
  'tools/automation/runner.mjs', 'tools/automation/engine.mjs', 'tools/automation/handlers.mjs',
  'tools/automation/plan.mjs', 'tools/automation/job-worker.mjs'];
const volatileRoots = ['/tmp', '/var/tmp', '/run', '/dev/shm', '/workspace', '/codex/browser',
  '/private/tmp', '/private/var/tmp', '/private/var/run', '/private/var/folders', '/var/folders'];
const unsuitableFilesystems = new Map([
  [0x01021994, 'tmpfs'], [0x858458f6, 'ramfs'], [0x794c7630, 'container overlay'],
  [0x6969, 'shared NFS'], [0xff534d42, 'shared CIFS']
]);
const inside = (file, directory) => file === directory || file.startsWith(directory === path.parse(directory).root ? directory : directory + path.sep);

export function parseDarwinMounts(output, directory) {
  const mounts = output.split('\n').flatMap(line => {
    const match = /^.+ on (.+) \(([^)]+)\)$/.exec(line.trim());
    if (!match || !inside(directory, match[1])) return [];
    const options = match[2].split(',').map(value => value.trim());
    return [{mountpoint: match[1], type: options[0], local: options.includes('local')}];
  }).sort((a, b) => b.mountpoint.length - a.mountpoint.length);
  if (!mounts.length) throw Error('Storage mount was not found');
  return mounts[0];
}
function darwinMounts() {
  // Listing mounts makes no filesystem changes. Source URLs/account names are
  // never emitted: only the selected mount type/local flag is used below.
  const result = spawnSync('/sbin/mount', [], {encoding: 'utf8', timeout: 10000, stdio: ['ignore', 'pipe', 'ignore']});
  if (result.status !== 0) throw Error('Could not inspect Darwin mounts');
  return result.stdout;
}

export function writeProbe(directory) {
  const file = path.join(directory, `.host-preflight-${process.pid}-${crypto.randomUUID()}.tmp`);
  let fd;
  try {
    fd = fs.openSync(file, 'wx', 0o600);
    fs.writeFileSync(fd, 'coastal-host-preflight\n'); fs.fsyncSync(fd); fs.closeSync(fd); fd = undefined;
    if (fs.readFileSync(file, 'utf8') !== 'coastal-host-preflight\n') throw Error('Read-back mismatch');
    fs.unlinkSync(file);
    const folder = fs.openSync(directory, 'r');
    try { fs.fsyncSync(folder); } finally { fs.closeSync(folder); }
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
    if (fs.existsSync(file)) fs.unlinkSync(file);
  }
}
function smallJson(file) {
  const stat = fs.lstatSync(file);
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 8192) throw Error('Expected a small regular configuration file');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
export function codingStatus(directory, currentTime = Date.now()) {
  const configFile = path.join(directory, 'worker-config.json');
  if (!fs.existsSync(configFile)) return {status: 'unavailable', available: false, reason: 'Operator worker configuration is absent; install the disabled template before service setup'};
  let config;
  try { config = smallJson(configFile); } catch { return {status: 'unavailable', available: false, reason: 'Operator worker configuration is malformed'}; }
  if (config.provider !== 'codex' || typeof config.workerEnabled !== 'boolean') return {status: 'unavailable', available: false, reason: 'Expected provider codex and an explicit boolean workerEnabled'};
  if (!config.workerEnabled) return {status: 'disabled', available: false, reason: 'Operator disabled coding; deterministic handlers remain usable'};
  try {
    const probe = smallJson(path.join(directory, 'provider-status.json'));
    const checkedAt = Date.parse(probe.checkedAt);
    if (probe.provider !== 'codex' || probe.status !== 'ready' || !Number.isFinite(checkedAt) || checkedAt > currentTime || currentTime - checkedAt > 86400000) {
      return {status: 'blocked', available: false, reason: 'Enabled coding requires a successful provider receipt from the last 24 hours; deterministic handlers remain usable'};
    }
    return {status: 'probe_verified', available: true, reason: 'A current explicit probe permits the isolated artifact adapter; feature completion and current quota are not proved'};
  } catch { return {status: 'blocked', available: false, reason: 'Enabled coding has no readable successful provider receipt; deterministic handlers remain usable'}; }
}

// Dependencies are injectable for fixture tests only. The CLI always observes
// its actual identity, Node, filesystem and Git; it offers no bypass switches.
export function inspectHost({checkout, stateDirectory}, dependencies = {}) {
  const runtime = dependencies.runtime || {uid: process.getuid?.(), platform: process.platform,
    nodeVersion: process.versions.node, nodeExecutable: process.execPath, home: os.userInfo().homedir};
  const statfs = dependencies.statfs || (directory => fs.statfsSync(directory));
  const probeWrite = dependencies.writeProbe || writeProbe;
  const temporaryRoots = dependencies.volatileRoots || volatileRoots;
  const checks = [];
  const check = (name, passed, detail) => checks.push({name, passed: Boolean(passed), detail});
  const report = ({nodeExecutable = null, root = null, storage = null, revision = null} = {}) => {
    const deterministicReady = checks.every(row => row.passed);
    return {schemaVersion: 1, status: deterministicReady ? 'local_checks_ready' : 'blocked', deterministicReady,
      hostReady: false, durabilityVerified: false, rebootPersistenceVerified: false,
      nodeExecutable, checkout: root, stateDirectory: storage, revision,
      account: {uid: runtime.uid ?? null, home: runtime.home || null},
      coding: storage ? codingStatus(storage) : {status: 'unavailable', available: false, reason: 'Storage prerequisites have not passed'}, checks,
      nextEvidence: 'Validate the actual user service, logout/reboot restart, retained receipts and ownership on the chosen host before completing L050'};
  };
  check('normal_user', Number.isInteger(runtime.uid) && runtime.uid > 0, 'Run through the selected normal user account; root execution is refused');
  check('supported_host', ['linux', 'darwin'].includes(runtime.platform), 'Use a normal-user Linux/systemd or macOS/launchd host');
  if (!checks.every(row => row.passed)) return report();
  check('supported_node', /^\d+\.\d+\.\d+/.test(runtime.nodeVersion || '') && Number(runtime.nodeVersion.split('.')[0]) >= 22, `Observed Node ${runtime.nodeVersion || 'unknown'}; Node 22 or later is required`);
  let nodeExecutable = null;
  try { nodeExecutable = fs.realpathSync(runtime.nodeExecutable); fs.accessSync(nodeExecutable, fs.constants.X_OK); check('node_executable', true, nodeExecutable); }
  catch { check('node_executable', false, 'The currently executing Node binary cannot be resolved/executed'); }
  const absolute = typeof checkout === 'string' && path.isAbsolute(checkout) && typeof stateDirectory === 'string' && path.isAbsolute(stateDirectory);
  check('explicit_paths', absolute, 'Provide explicit absolute checkout and state-dir paths for the intended host');
  let root = null, storage = null, revision = null;
  if (absolute) {
    try {
      root = fs.realpathSync(checkout);
      const stat = fs.statSync(root);
      check('checkout_owner', stat.isDirectory() && stat.uid === runtime.uid, 'Checkout must be a directory owned by the service account');
    } catch { check('checkout_owner', false, 'Intended checkout is absent or unreadable'); }
  }
  if (root) {
    const missing = requiredFiles.filter(file => {
      const full = path.join(root, file);
      if (!fs.existsSync(full)) return true;
      let cursor = root;
      for (const part of file.split('/')) {
        cursor = path.join(cursor, part);
        if (fs.lstatSync(cursor).isSymbolicLink()) return true;
      }
      return !fs.statSync(full).isFile() || fs.statSync(full).size === 0;
    });
    check('required_files', !missing.length, missing.length ? `Missing or unsafe files: ${missing.join(', ')}` : 'Runner modules and authoritative product/build/task files are present');
    if (missing.includes('launch-tasks.json')) check('task_graph', false, 'Source task graph is missing or unsafe; it was not read');
    else {
      try { const {plan} = readPlan(root); check('task_graph', true, `${plan.tasks.length} source tasks validated`); }
      catch (error) { check('task_graph', false, `Source task graph is invalid: ${error.message}`); }
    }
    const git = spawnSync('git', ['rev-parse', '--show-toplevel', 'HEAD'], {cwd: root, encoding: 'utf8', timeout: 10000, stdio: ['ignore', 'pipe', 'ignore']});
    const lines = git.stdout?.trim().split('\n') || [];
    let gitMatches = false;
    try { gitMatches = git.status === 0 && fs.realpathSync(lines[0]) === root && /^[a-f0-9]{40,64}$/.test(lines[1]); } catch {}
    if (gitMatches) revision = lines[1];
    check('checkout_revision', gitMatches, gitMatches ? revision : 'The intended directory must be the root of an existing committed Git checkout with Git on PATH');
    const expected = path.join(root, 'work/automation');
    let safeStorage = path.resolve(stateDirectory) === expected;
    try {
      for (const part of ['work', 'work/automation']) if (fs.lstatSync(path.join(root, part)).isSymbolicLink()) safeStorage = false;
      const stat = fs.statSync(expected);
      safeStorage &&= stat.isDirectory() && stat.uid === runtime.uid;
      if (safeStorage) storage = fs.realpathSync(expected);
    } catch { safeStorage = false; }
    check('state_path_owner', safeStorage, 'State must be the existing user-owned, unsymlinked checkout/work/automation directory used by this runner');
    if (storage) {
      let filesystemOkay = false, filesystemDetail;
      try {
        const type = Number(statfs(storage).type);
        const temporary = temporaryRoots.some(directory => inside(storage, directory));
        if (runtime.platform === 'darwin') {
          const mount = parseDarwinMounts((dependencies.darwinMounts || darwinMounts)(), storage);
          const shared = ['nfs', 'smbfs', 'afpfs', 'webdav'].includes(mount.type);
          filesystemOkay = Number.isFinite(type) && mount.local && !shared && !temporary;
          filesystemDetail = temporary ? 'Move checkout/state away from temporary macOS storage to operator-owned persistent storage' : !mount.local || shared ? `${mount.type} is shared or not verified local; use a persistent local volume` : `${mount.type} is a local-storage candidate; reboot durability is still unverified`;
        } else {
          const excluded = unsuitableFilesystems.get(type);
          filesystemOkay = Number.isFinite(type) && !excluded && !temporary;
          filesystemDetail = temporary ? 'Move checkout/state away from temporary or managed-workspace paths to operator-owned persistent storage' : excluded ? `${excluded} is unsuitable for this single-host persistent runner; use a local persistent volume` : `Filesystem type 0x${type.toString(16)} is a local-storage candidate; reboot durability is still unverified`;
        }
      } catch { filesystemDetail = 'Could not inspect the storage filesystem; persistence remains unverified'; }
      check('persistent_storage_candidate', filesystemOkay, filesystemDetail);
      check('stop_absent', !fs.existsSync(path.join(storage, 'STOP')), 'An existing durable STOP must be resolved deliberately; preflight and service restart never remove it');
      const safeToWrite = checks.every(row => row.passed);
      if (safeToWrite) {
        try { probeWrite(storage); check('storage_write_sync', true, 'Temporary write, sync, read-back, removal and directory sync succeeded'); }
        catch (error) { check('storage_write_sync', false, `Storage probe failed: ${error.code || error.message}`); }
      } else check('storage_write_sync', false, 'Write probe skipped because a prerequisite failed');
    }
  }
  return report({nodeExecutable, root, storage, revision});
}

const main = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (main) {
  try {
    const values = {}, args = process.argv.slice(2);
    while (args.length) {
      const flag = args.shift(), value = args.shift();
      if (!['--checkout', '--state-dir'].includes(flag) || !value || value.startsWith('--') || values[flag]) throw Error('Use --checkout ABSOLUTE_PATH --state-dir ABSOLUTE_PATH');
      values[flag] = value;
    }
    if (!values['--checkout'] || !values['--state-dir']) throw Error('Explicit --checkout and --state-dir are required');
    const report = inspectHost({checkout: values['--checkout'], stateDirectory: values['--state-dir']});
    console.log(JSON.stringify(report, null, 2));
    if (!report.deterministicReady) process.exitCode = 1;
  } catch (error) { console.error(`Host preflight: ${error.message}`); process.exitCode = 2; }
}
