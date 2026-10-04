import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import crypto from 'node:crypto';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {atomicJson, json, readPlan, sha, taskHash} from './plan.mjs';
import {agentGate, fingerprint} from './handlers.mjs';

const workerFile = fileURLToPath(new URL('./job-worker.mjs', import.meta.url));
const alive = pid => {
  try {
    process.kill(pid, 0);
    if (process.platform === 'linux') {
      const stat = fs.readFileSync(`/proc/${pid}/stat`, 'utf8');
      if (stat.slice(stat.lastIndexOf(')') + 2).startsWith('Z ')) return false;
    }
    return true;
  } catch (error) { return error.code === 'EPERM'; }
};
function identity(pid) {
  if (process.platform !== 'linux') return null;
  try { const stat = fs.readFileSync(`/proc/${pid}/stat`, 'utf8'); return stat.slice(stat.lastIndexOf(')') + 2).split(' ')[19]; } catch { return null; }
}
const now = () => new Date().toISOString();
const delay = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

export class Runner {
  constructor(root, {planFile = 'launch-tasks.json', clock = Date.now, runJob} = {}) {
    this.root = fs.realpathSync(path.resolve(root));
    this.planFile = planFile;
    this.directory = path.join(this.root, 'work/automation');
    this.stateFile = path.join(this.directory, 'state.json');
    this.clock = clock;
    this.runJob = runJob || this.spawnJob.bind(this);
    this.token = crypto.randomUUID();
    this.stopping = false;
    this.state = {schemaVersion: 1, tasks: {}, status: 'idle'};
  }
  save() { this.state.updatedAt = now(); atomicJson(this.stateFile, this.state); }
  async acquire() {
    fs.mkdirSync(path.join(this.directory, 'receipts'), {recursive: true});
    fs.mkdirSync(path.join(this.directory, 'commands'), {recursive: true});
    // An OS-held loopback socket is the actual mutex, so SIGKILL cannot leave a
    // stale lock. Hash collisions fail closed; lock.json is advisory evidence.
    const port = 20000 + parseInt(sha(this.directory).slice(0, 8), 16) % 40000;
    this.server = net.createServer(socket => socket.destroy());
    await new Promise((resolve, reject) => {
      this.server.once('error', error => reject(Error(error.code === 'EADDRINUSE' ? `Another worker owns the local lock (port ${port}); no task started` : error.message)));
      this.server.listen({port, host: '127.0.0.1', exclusive: true}, resolve);
    });
    try {
      atomicJson(path.join(this.directory, 'lock.json'), {pid: process.pid, token: this.token, startedAt: now(), port});
      if (fs.existsSync(this.stateFile)) this.state = json(this.stateFile);
      if (this.state.schemaVersion !== 1 || !this.state.tasks || typeof this.state.tasks !== 'object' || Array.isArray(this.state.tasks)) throw Error('Invalid persistent runner state; preserve it and repair before resuming');
      for (const [id, record] of Object.entries(this.state.tasks)) {
        if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(id) || !record || typeof record !== 'object' ||
            (record.runId && !/^[A-Za-z0-9_-]{1,200}$/.test(record.runId))) throw Error('Invalid persistent task ownership record');
      }
      this.state.worker = {pid: process.pid, token: this.token, startedAt: now()};
      this.save();
    } catch (error) {
      const lockFile = path.join(this.directory, 'lock.json');
      if (fs.existsSync(lockFile) && json(lockFile).token === this.token) fs.unlinkSync(lockFile);
      await new Promise(resolve => this.server.close(resolve));
      throw error;
    }
  }
  async release() {
    if (!this.server?.listening) return;
    const lockFile = path.join(this.directory, 'lock.json');
    if (fs.existsSync(lockFile) && json(lockFile).token === this.token) fs.unlinkSync(lockFile);
    delete this.state.worker;
    this.save();
    await new Promise(resolve => this.server.close(resolve));
  }
  commandFile(id, action) { return path.join(this.directory, 'commands', `${id}.${action}.json`); }
  commands(id, action) {
    const directory = path.join(this.directory, 'commands');
    if (!fs.existsSync(directory)) return [];
    return fs.readdirSync(directory).filter(file => file.startsWith(`${id}.`) && /\.(?:cancel|retry)\.json$/.test(file) && (!action || file.endsWith(`.${action}.json`))).map(file => {
      const full = path.join(directory, file), raw = fs.readFileSync(full, 'utf8'), data = JSON.parse(raw), stat = fs.statSync(full);
      return {file: full, action: file.endsWith('.retry.json') ? 'retry' : 'cancel', id: data.commandId || sha(`${raw}:${stat.birthtimeMs}:${stat.mtimeMs}:${stat.ino}`), requestedAt: Date.parse(data.requestedAt) || stat.mtimeMs};
    }).sort((a, b) => a.requestedAt - b.requestedAt || a.file.localeCompare(b.file));
  }
  requested(id, action) { return this.commands(id, action).length > 0; }
  consumeCommands(task) {
    let record = this.state.tasks[task.id];
    for (const command of this.commands(task.id)) {
      if (record?.lastCommandId !== command.id) {
        if (command.action === 'retry') {
          record = this.state.tasks[task.id] = {status: 'pending', attempts: 0, taskHash: taskHash(task), resetAt: now(), lastCommandId: command.id};
        } else {
          record = this.state.tasks[task.id] = {...record, status: 'cancelled', reason: 'Operator cancellation requested', updatedAt: now(), lastCommandId: command.id};
        }
        // Save the applied command identity before removing its immutable inbox
        // file. A crash leaves a replayable marker with an idempotent receipt.
        this.save();
      }
      fs.unlinkSync(command.file);
    }
    return record;
  }
  async recover() {
    for (const [id, record] of Object.entries(this.state.tasks)) {
      if (!['running', 'recovery_wait'].includes(record.status)) continue;
      if (record.workerPid && alive(record.workerPid) && (!record.workerIdentity || identity(record.workerPid) === record.workerIdentity)) {
        record.status = 'recovery_wait'; record.reason = 'Prior owned worker is still exiting; new work waits';
        this.state.status = 'recovery_wait'; this.save(); return false;
      }
      record.status = 'interrupted'; record.reason = 'Worker interrupted before a verified terminal receipt';
      const receipt = {schemaVersion: 1, taskId: id, runId: record.runId, status: 'interrupted', reason: record.reason, sourceBefore: record.sourceBefore, finishedAt: now()};
      atomicJson(path.join(this.directory, 'receipts', `${record.runId}.json`), receipt);
      record.receipt = `work/automation/receipts/${record.runId}.json`;
      record.nextAttemptAt = this.clock() + Math.min(30000, 1000 * 2 ** Math.max(0, record.attempts - 1));
      delete record.workerPid; delete record.workerIdentity;
      delete this.state.activeTask;
      this.save();
    }
    return true;
  }
  snapshot(task, byId, cache = new Map()) {
    if (cache.has(task.id)) return cache.get(task.id);
    const source = fingerprint(this.root, task, this.planFile);
    const dependencyHashes = Object.fromEntries(task.dependencies.map(id => [id, this.snapshot(byId.get(id), byId, cache).hash]));
    const snapshot = {...source, dependencyHashes, hash: sha(JSON.stringify({source: source.hash, dependencyHashes}))};
    cache.set(task.id, snapshot); return snapshot;
  }
  async tick() {
    if (!await this.recover()) return {ran: false, status: 'recovery_wait'};
    if (this.stopping || fs.existsSync(path.join(this.directory, 'STOP'))) {
      this.state.status = 'stopped'; this.save(); return {ran: false, status: 'stopped'};
    }
    const {plan, planHash, byId} = readPlan(this.root, this.planFile);
    this.state.planHash = planHash;
    this.state.planFile = this.planFile;
    let chosen, before;
    const snapshots = new Map();
    const isComplete = id => {
      const dependency = byId.get(id), record = this.state.tasks[id];
      if (dependency.status === 'completed') return true;
      if (dependency.status === 'blocked' || dependency.status === 'cancelled' || dependency.blockers?.length || this.requested(id, 'cancel')) return false;
      return record?.status === 'completed' && record.taskHash === taskHash(dependency) && record.sourceHash === this.snapshot(dependency, byId, snapshots).hash && dependency.dependencies.every(isComplete);
    };
    for (const task of plan.tasks) {
      let record = this.consumeCommands(task);
      if (task.status === 'completed' || task.status === 'cancelled') {
        const terminal = {...record, status: task.status, authority: 'launch-tasks.json', taskHash: taskHash(task), reason: task.status === 'cancelled' ? 'Cancelled in authoritative queue' : null};
        delete terminal.blockedOn; delete terminal.missingDependencies; delete terminal.nextAttemptAt;
        this.state.tasks[task.id] = terminal;
        continue;
      }
      if (record?.status === 'cancelled') continue;
      if (task.status === 'blocked' || task.blockers?.length) {
        this.state.tasks[task.id] = {...record, status: 'blocked', blockedOn: 'authoritative', reason: (task.blockers || []).join('; ') || 'Authoritative task is blocked'};
        continue;
      }
      if (record?.status === 'blocked' && record.blockedOn === 'authoritative') {
        record.status = 'pending'; delete record.blockedOn;
      }
      const current = this.snapshot(task, byId, snapshots);
      if (!record || record.taskHash !== taskHash(task) || record.sourceHash !== current.hash) {
        record = this.state.tasks[task.id] = {status: 'pending', attempts: 0, taskHash: taskHash(task), sourceHash: current.hash, lastCommandId: record?.lastCommandId};
      }
      const missing = task.dependencies.filter(id => !isComplete(id));
      if (missing.length) {
        this.state.tasks[task.id] = {...record, status: 'waiting_dependencies', reason: `Waiting for: ${missing.join(', ')}`, missingDependencies: missing};
        continue;
      }
      if (task.execution.mode === 'manual') {
        this.state.tasks[task.id] = {...record, status: 'waiting_manual', reason: 'Operator action and evidence required'}; continue;
      }
      // Provider availability governs a new dispatch, not already staged work.
      if (record.status === 'completed' || record.status === 'review_required') continue;
      if (task.execution.mode === 'agent') {
        const reason = task.execution.handler !== 'codex-task' ? 'Agent task needs reviewed codex-task adapter configuration' : agentGate(this.root);
        if (reason) { this.state.tasks[task.id] = {...record, status: 'blocked', blockedOn: 'agent-gate', reason}; continue; }
        if (record.status === 'blocked' && record.blockedOn === 'agent-gate') {
          record.status = 'pending'; delete record.blockedOn;
        }
      }
      if ((record.attempts || 0) >= (task.execution.maxAttempts || 3)) {
        record.status = 'failed'; record.reason ||= 'Attempt limit reached; explicit retry required'; continue;
      }
      if (record.status === 'blocked') continue;
      if (record.nextAttemptAt > this.clock()) continue;
      if (!chosen) { chosen = task; before = current; }
    }
    if (!chosen) {
      this.state.status = 'idle'; this.save(); return {ran: false, status: 'idle'};
    }
    const task = chosen, record = this.state.tasks[task.id];
    const runId = `${task.id}-${crypto.randomUUID()}`;
    Object.assign(record, {status: 'running', attempts: record.attempts + 1, runId, startedAt: now(), sourceBefore: before});
    this.state.status = 'running'; this.state.activeTask = task.id; this.save();
    let result;
    try { result = await this.runJob({root: this.root, task, planFile: this.planFile, runId, record}); }
    catch (error) { result = {status: 'failed', reason: error.message}; }
    let finalPlan, after, verificationError;
    try {
      finalPlan = readPlan(this.root, this.planFile);
      if (!finalPlan.byId.has(task.id)) throw Error('Task was removed during execution');
      after = this.snapshot(finalPlan.byId.get(task.id), finalPlan.byId);
    } catch (error) { verificationError = error.message; }
    const stable = !verificationError && before.hash === after.hash && finalPlan.planHash === planHash;
    if (this.requested(task.id, 'cancel')) result = {status: 'cancelled', reason: 'Operator cancellation requested'};
    else if (this.stopping || fs.existsSync(path.join(this.directory, 'STOP'))) result = {status: 'interrupted', reason: 'Stop requested; resume continues bounded work'};
    else if (!stable) result = {status: 'failed', reason: verificationError || 'Source changed during execution; result cannot complete this task'};
    const receipt = {schemaVersion: 1, taskId: task.id, taskHash: taskHash(task), planHash, planHashAfter: finalPlan?.planHash || null, runId, attempt: record.attempts, handler: task.execution.handler, status: result.status, result, sourceBefore: before, sourceAfter: after || null, sourceUnchanged: stable, startedAt: record.startedAt, finishedAt: now()};
    atomicJson(path.join(this.directory, 'receipts', `${runId}.json`), receipt);
    Object.assign(record, {status: result.status === 'passed' ? 'completed' : result.status, reason: result.reason || null, receipt: `work/automation/receipts/${runId}.json`, finishedAt: receipt.finishedAt});
    if (record.status === 'blocked') record.blockedOn = 'handler';
    else delete record.blockedOn;
    delete record.workerPid; delete record.workerIdentity;
    if (['failed', 'interrupted'].includes(record.status)) record.nextAttemptAt = this.clock() + Math.min(30000, (task.execution.backoffMs ?? 1000) * 2 ** (record.attempts - 1));
    delete this.state.activeTask;
    this.state.status = 'idle'; this.save();
    return {ran: true, taskId: task.id, status: record.status, receipt: record.receipt};
  }
  async spawnJob(specification) {
    const {task, runId, record} = specification;
    const output = fs.openSync(path.join(this.directory, 'receipts', `${runId}.log`), 'wx', 0o600);
    let written = 0;
    const child = spawn(process.execPath, [workerFile], {cwd: this.root, stdio: ['pipe', 'pipe', 'pipe']});
    this.child = child;
    record.workerPid = child.pid; record.workerIdentity = identity(child.pid); this.save();
    const log = (stream, data) => {
      if (written >= 2_000_000) return;
      const chunk = Buffer.from(`[${stream}] ${data}`).subarray(0, 2_000_000 - written);
      fs.writeSync(output, chunk); written += chunk.length;
    };
    child.stdout.on('data', data => log('stdout', data));
    child.stderr.on('data', data => log('stderr', data));
    child.stdin.on('error', () => {});
    const monitor = setInterval(() => {
      if (this.stopping || this.requested(task.id, 'cancel') || fs.existsSync(path.join(this.directory, 'STOP'))) child.stdin.end('STOP\n');
    }, 100);
    const limit = setTimeout(() => child.stdin.end('STOP\n'), (task.execution.timeoutMs || 120000) + 1000);
    // Last-resort wrapper kill. Fixed handlers also receive the lease abort and
    // terminate their own process groups before this grace period elapses.
    const hardLimit = setTimeout(() => child.kill('SIGKILL'), (task.execution.timeoutMs || 120000) + 11000);
    const closed = new Promise(resolve => { child.once('error', error => resolve({error})); child.once('close', code => resolve({code})); });
    child.stdin.write(JSON.stringify({root: specification.root, task, planFile: specification.planFile, runId}) + '\n');
    const outcome = await closed;
    clearInterval(monitor); clearTimeout(limit); clearTimeout(hardLimit);
    fs.closeSync(output); this.child = null;
    const resultFile = path.join(this.directory, 'receipts', `${runId}.result.json`);
    return fs.existsSync(resultFile) ? json(resultFile) : {status: 'failed', reason: outcome.error?.message || `Worker exited ${outcome.code} without a result`};
  }
  stop() { this.stopping = true; this.child?.stdin.end('STOP\n'); }
  async run({watch = false, intervalMs = 5000, maxTasks = Infinity} = {}) {
    await this.acquire();
    let count = 0;
    try {
      while (!this.stopping) {
        const result = await this.tick();
        if (result.ran && ++count >= maxTasks) break;
        if (!result.ran && (!watch || result.status === 'stopped')) break;
        if (!result.ran) await delay(intervalMs);
      }
      return this.state;
    } finally { await this.release(); }
  }
}
