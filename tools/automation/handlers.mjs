import fs from 'node:fs';
import path from 'node:path';
import {spawn, spawnSync} from 'node:child_process';
import {atomicJson, json, readPlan, safePath, sha, taskHash} from './plan.mjs';

export class Blocked extends Error {}
const agentReferences = task => task.execution.referencePaths || ['intent.md', 'build.md', 'launch-tasks.json'];
export function listFiles(directory, predicate = () => true) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, {withFileTypes: true}).flatMap(entry => {
    if (entry.isSymbolicLink()) return [];
    const file = path.join(directory, entry.name);
    if (entry.isDirectory() && !['node_modules', 'work', '.git'].includes(entry.name)) return listFiles(file, predicate);
    return entry.isFile() && predicate(file) ? [file] : [];
  }).sort();
}
export function killTree(child) {
  if (!child?.pid) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], {stdio: 'ignore', timeout: 10000});
  } else {
    try { process.kill(-child.pid, 'SIGKILL'); } catch (error) { if (error.code !== 'ESRCH') throw error; }
  }
}
// Commands and arguments originate here, never from a queue shell string.
export function command(program, args, {cwd, signal, log = () => {}, input} = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(Error('Cancelled'));
    // Nested invocations of node --test otherwise silently skip their suites.
    const environment = {...process.env};
    delete environment.NODE_TEST_CONTEXT;
    const child = spawn(program, args, {cwd, env: environment, shell: false, detached: process.platform !== 'win32', stdio: ['pipe', 'pipe', 'pipe']});
    const abort = () => killTree(child);
    signal?.addEventListener('abort', abort, {once: true});
    child.stdout.on('data', data => log('stdout', data));
    child.stderr.on('data', data => log('stderr', data));
    child.on('error', error => { signal?.removeEventListener('abort', abort); reject(error); });
    child.on('close', (code, childSignal) => {
      signal?.removeEventListener('abort', abort);
      if (signal?.aborted) reject(Error('Cancelled'));
      else if (code !== 0) reject(Error(`Command failed: ${path.basename(program)} (exit ${code}, signal ${childSignal || 'none'})`));
      else resolve({exitCode: code});
    });
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}
export function fingerprint(root, task, planFile) {
  let files = [];
  const reviewedCustodyFiles = new Set();
  switch (task.execution.handler) {
    case 'validate-plan': files = [planFile, 'intent.md', 'build.md']; break;
    case 'js-syntax': files = ['tools','api'].flatMap(directory => listFiles(path.join(root,directory), file => /\.(?:cjs|mjs|js)$/.test(file))); break;
    case 'purchase-tests':
      files = [...listFiles(path.join(root, 'tools/purchases')), ...['expo.mjs', 'expo-server.mjs', 'expo-advice.mjs', 'expo-advice.css', 'expo-advice.test.mjs', 'expo-commercial.mjs', 'expo-commercial.css', 'expo-commercial.test.mjs', 'nexus-adapter.mjs', 'nexus-adapter.test.mjs', 'enquiry-api.mjs', 'enquiry-api.test.mjs', 'enquiry-store.mjs', 'enquiry-postgres.integration.mjs'].map(file => `tools/coastal/${file}`), 'api/enquiries.mjs', 'package.json', 'package-lock.json', 'docs/launch/enquiry-schema.sql'];
      break;
    case 'launch-tests':
      files = [...listFiles(path.join(root, 'tools/launch')), ...listFiles(path.join(root, 'docs/launch')),
        'launch-tasks.json', 'legacy-task-map.json', 'plan.md', 'linear-backlog.csv', 'linear-import.json', 'PRODUCT.md', 'DESIGN.md', 'intent.md', 'build.md'];
      files.push('tools/coastal/recovered-source-server.mjs', 'sources/mini-recovery/20261004/manifest.json',
        'tools/coastal/local-edit.mjs', 'tools/coastal/local-edit.test.mjs', 'tools/coastal/media-job-plan.mjs', 'tools/coastal/media-job-plan.test.mjs');
      {
        const prefix = 'sources/mini-recovery/20261004';
        const manifestFile = regularFile(root, `${prefix}/manifest.json`);
        if (fs.existsSync(manifestFile) && fs.lstatSync(manifestFile).isFile() && fs.statSync(manifestFile).size < 100000) {
          const raw = fs.readFileSync(manifestFile);
          // Only the independently reviewed archive can expand this source list.
          // A changed manifest is still bound above and fails its acceptance test;
          // it cannot nominate arbitrary files or credentials for the runner to read.
          if (sha(raw) === 'e266ecd91f86913be81a612c69b423c5666074ca4fe3630fc6a73e373dcff58d') {
            for (const entry of JSON.parse(raw).files) {
              const file = `${prefix}/${entry.path}`;
              reviewedCustodyFiles.add(file); files.push(file);
            }
          }
        }
      }
      break;
    case 'automation-tests': files = listFiles(path.join(root, 'tools/automation')); break;
    case 'codex-task': files = [...task.execution.allowedPaths || [], ...agentReferences(task)]; break;
  }
  files.push(...listFiles(path.join(root, 'tools/automation'), file => /\.mjs$/.test(file)));
  const hashes = Object.fromEntries([...new Set(files.map(file => path.isAbsolute(file) ? path.relative(root, file) : file))].sort().map(file => {
    const full = path.join(root, file);
    if (!safePath(file) && !reviewedCustodyFiles.has(file)) throw Error(`Unsafe source path: ${file}`);
    regularFile(root, file);
    const stat = fs.existsSync(full) ? fs.lstatSync(full) : null;
    if (stat?.isSymbolicLink() || (stat && !stat.isFile())) throw Error(`Source must be a regular file: ${file}`);
    return [file, stat ? sha(fs.readFileSync(full)) : null];
  }));
  const git = spawnSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8', timeout: 10000, stdio: ['ignore', 'pipe', 'ignore']});
  const revision = git.status === 0 ? git.stdout.trim() : null;
  return {revision, hashes, hash: sha(JSON.stringify({revision, hashes, task: taskHash(task)}))};
}
export function agentGate(root) {
  try {
  const stateDirectory = path.join(root, 'work/automation');
  const configPath = path.join(stateDirectory, 'worker-config.json');
  if (!fs.existsSync(configPath)) return 'Agent worker disabled: create work/automation/worker-config.json from tools/automation/worker-config.example.json after repairing authentication';
  const config = json(configPath);
  if (config.workerEnabled !== true || config.provider !== 'codex') return 'Agent worker disabled by operator configuration';
  const probePath = path.join(stateDirectory, 'provider-status.json');
  if (!fs.existsSync(probePath)) return 'Agent worker blocked: successful explicit provider probe required';
  const probe = json(probePath);
  if (probe.status !== 'ready' || probe.provider !== 'codex' || !Number.isFinite(Date.parse(probe.checkedAt)) || Date.now() - Date.parse(probe.checkedAt) > 86400000 || Date.parse(probe.checkedAt) > Date.now()) {
    return `Agent worker blocked: ${probe.reason || 'provider probe missing, failed or older than 24 hours'}`;
  }
  return null;
  } catch { return 'Agent worker blocked: malformed operator configuration or provider receipt'; }
}
function regularFile(root, relative) {
  const full = path.join(root, relative);
  // Resolve every existing parent to reject symlink-based escapes.
  let cursor = root;
  for (const part of relative.split('/')) {
    cursor = path.join(cursor, part);
    if (fs.existsSync(cursor) && fs.lstatSync(cursor).isSymbolicLink()) throw Error(`Symlink refused: ${relative}`);
  }
  if (fs.existsSync(full) && !fs.statSync(full).isFile()) throw Error(`Expected regular file: ${relative}`);
  return full;
}
export async function stageAgent({root, task, runId, signal, log}, provider = command) {
  const paths = task.execution.allowedPaths || [];
  if (!paths.length || paths.some(file => !safePath(file))) throw new Blocked('Agent task needs reviewed allowedPaths');
  const references = agentReferences(task);
  const directory = path.join(root, 'work/automation/agents', runId);
  fs.mkdirSync(directory, {recursive: false});
  const original = {}, referenceHashes = {};
  for (const file of paths) {
    const source = regularFile(root, file);
    original[file] = fs.existsSync(source) ? sha(fs.readFileSync(source)) : null;
    if (fs.existsSync(source)) {
      if (fs.statSync(source).size > 2_000_000) throw new Blocked('Agent input exceeds 2 MB per file');
      fs.mkdirSync(path.dirname(path.join(directory, file)), {recursive: true});
      fs.copyFileSync(source, path.join(directory, file));
    }
  }
  for (const file of references) {
    if (!safePath(file)) throw new Blocked('Unsafe agent reference path');
    const source = regularFile(root, file);
    if (!fs.existsSync(source)) throw new Blocked(`Agent reference missing: ${file}`);
    if (fs.statSync(source).size > 2_000_000) throw new Blocked('Agent reference exceeds 2 MB per file');
    const destination = path.join(directory, 'reference-source', file);
    fs.mkdirSync(path.dirname(destination), {recursive: true});
    fs.copyFileSync(source, destination);
    referenceHashes[path.relative(directory, destination)] = sha(fs.readFileSync(source));
  }
  const prompt = `Implement the one task below in this isolated workspace. Original repository files are not writable outputs.\n` +
    `Only create or change these reviewed output files: ${JSON.stringify(paths)}. Reference snapshots in reference-source/ must remain unchanged.\n` +
    `Do not push, deploy, send outreach, access credentials, call paid providers, buy anything, start background services, or edit the task queue. Use existing local tools only.\n` +
    `If blocked, state the exact blocker. A successful response does not approve or complete the launch task; independent review is required.\n` +
    `Task: ${JSON.stringify({id: task.id, title: task.title, deliverable: task.deliverable, acceptance: task.acceptance})}\n`;
  await provider('codex', ['--ask-for-approval', 'never', 'exec', '--ignore-user-config', '--ephemeral', '--sandbox', 'workspace-write', '--color', 'never', '--skip-git-repo-check', '-'], {cwd: directory, signal, log, input: prompt});
  let entriesSeen = 0;
  const files = [];
  function rejectSymlinks(folder, depth = 0) {
    if (depth > 30) throw Error('Agent output nesting exceeds limit');
    for (const entry of fs.readdirSync(folder, {withFileTypes: true})) {
      if (++entriesSeen > 1000) throw Error('Agent output entry count exceeds limit');
      const full = path.join(folder, entry.name);
      if (entry.isSymbolicLink()) throw Error('Agent output contains a symlink');
      if (entry.isDirectory()) rejectSymlinks(full, depth + 1);
      else if (entry.isFile()) files.push(full);
      else throw Error('Agent output contains a non-regular artifact');
    }
  }
  rejectSymlinks(directory);
  for (const file of Object.keys(referenceHashes)) {
    if (!fs.existsSync(path.join(directory, file))) throw Error('Agent deleted a reference snapshot');
  }
  const artifactHashes = {};
  for (const full of files) {
    const relative = path.relative(directory, full).split(path.sep).join('/');
    if (referenceHashes[relative]) {
      if (sha(fs.readFileSync(full)) !== referenceHashes[relative]) throw Error('Agent changed a reference snapshot');
      continue;
    }
    if (!paths.includes(relative)) throw Error(`Agent produced an unapproved artifact: ${relative}`);
    if (fs.statSync(full).size > 2_000_000) throw Error('Agent output exceeds 2 MB per file');
    artifactHashes[relative] = sha(fs.readFileSync(full));
  }
  if (!Object.keys(artifactHashes).length) throw Error('Agent produced no reviewable artifacts');
  const manifest = {schemaVersion: 1, runId, taskId: task.id, taskHash: taskHash(task), status: 'review_required', originalHashes: original, artifactHashes, directory: path.relative(root, directory), originalTreeUpdated: false};
  atomicJson(path.join(root, 'work/automation/receipts', `${runId}.artifacts.json`), manifest);
  return {status: 'review_required', manifest};
}
export async function executeHandler(context) {
  const {root, task, planFile, signal, log} = context;
  switch (task.execution.handler) {
    case 'validate-plan': {
      const {plan} = readPlan(root, planFile);
      for (const file of ['intent.md', 'build.md']) {
        if (!fs.existsSync(path.join(root, file)) || fs.statSync(path.join(root, file)).size < 100) throw new Blocked(`Authoritative ${file} missing or incomplete`);
      }
      return {status: 'passed', taskCount: plan.tasks.length};
    }
    case 'js-syntax': {
      const files = ['tools','api'].flatMap(directory => listFiles(path.join(root,directory), file => /\.(?:mjs|cjs|js)$/.test(file)));
      if (!files.length) throw new Blocked('No JavaScript tools to check');
      for (const file of files) await command(process.execPath, ['--check', file], {cwd: root, signal, log});
      return {status: 'passed', fileCount: files.length};
    }
    case 'purchase-tests':
      await command(process.execPath, ['--test', 'tools/purchases/purchase-cli.test.mjs', 'tools/purchases/host-adapter.test.mjs', 'tools/coastal/expo-advice.test.mjs', 'tools/coastal/expo-commercial.test.mjs', 'tools/coastal/nexus-adapter.test.mjs', 'tools/coastal/enquiry-api.test.mjs'], {cwd: root, signal, log});
      return {status: 'passed'};
    case 'launch-tests': {
      const files = [...listFiles(path.join(root, 'tools/launch'), file => /\.test\.mjs$/.test(file)),
        'tools/coastal/local-edit.test.mjs', 'tools/coastal/media-job-plan.test.mjs'];
      if (!files.length) throw new Blocked('Launch test suite is not implemented yet');
      await command(process.execPath, ['--test', ...files], {cwd: root, signal, log});
      return {status: 'passed', suiteCount: files.length};
    }
    case 'automation-tests': {
      const files = listFiles(path.join(root, 'tools/automation'), file => /\.test\.mjs$/.test(file));
      if (!files.length) throw new Blocked('Automation tests are missing');
      await command(process.execPath, ['--test', ...files], {cwd: root, signal, log});
      return {status: 'passed', suiteCount: files.length};
    }
    case 'codex-task': {
      const reason = agentGate(root);
      if (reason) throw new Blocked(reason);
      fs.mkdirSync(path.join(root, 'work/automation/agents'), {recursive: true});
      return stageAgent(context);
    }
    default: throw new Blocked(`Handler unavailable: ${task.execution.handler}`);
  }
}
