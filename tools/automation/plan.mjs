import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const HANDLERS = ['validate-plan', 'js-syntax', 'purchase-tests', 'launch-tests', 'automation-tests', 'codex-task'];
export const sha = value => crypto.createHash('sha256').update(value).digest('hex');
export const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
export function atomicJson(file, value) {
  fs.mkdirSync(path.dirname(file), {recursive: true});
  const temporary = `${file}.${process.pid}.${crypto.randomUUID()}.tmp`;
  const fd = fs.openSync(temporary, 'wx', 0o600);
  try { fs.writeFileSync(fd, JSON.stringify(value, null, 2) + '\n'); fs.fsyncSync(fd); }
  finally { fs.closeSync(fd); }
  fs.renameSync(temporary, file);
  if (process.platform !== 'win32') {
    const directory = fs.openSync(path.dirname(file), 'r');
    try { fs.fsyncSync(directory); } finally { fs.closeSync(directory); }
  }
}
export function safePath(relative) {
  return typeof relative === 'string' && relative.length > 0 && relative.length < 240 &&
    !relative.includes('\\') && !path.isAbsolute(relative) &&
    relative.split('/').every(part => /^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(part) &&
      !['node_modules', 'work', 'output'].includes(part)) && !/(^|\/)(auth|credentials|private-config)\./i.test(relative);
}
export function readPlan(root, planFile = 'launch-tasks.json') {
  if (!safePath(planFile)) throw Error('Plan must be a safe relative file path');
  const raw = fs.readFileSync(path.join(root, planFile), 'utf8');
  if (Buffer.byteLength(raw) > 2_000_000) throw Error('Plan exceeds 2 MB');
  const plan = JSON.parse(raw);
  if (plan.schemaVersion !== 1 || !Array.isArray(plan.tasks) || plan.tasks.length > 1000) throw Error('Expected schemaVersion 1 and up to 1000 tasks');
  const ids = new Set();
  for (const task of plan.tasks) {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(task.id) || ids.has(task.id)) throw Error(`Invalid or duplicate task id: ${task.id}`);
    ids.add(task.id);
    if (typeof task.title !== 'string' || !task.title.trim()) throw Error(`Missing title: ${task.id}`);
    if (!['pending', 'in_progress', 'completed', 'blocked', 'cancelled'].includes(task.status)) throw Error(`Invalid status: ${task.id}`);
    if (!Array.isArray(task.dependencies) || new Set(task.dependencies).size !== task.dependencies.length) throw Error(`Invalid dependencies: ${task.id}`);
    for (const key of ['evidence', 'blockers']) {
      if (task[key] !== undefined && (!Array.isArray(task[key]) || task[key].some(value => typeof value !== 'string'))) throw Error(`Invalid ${key}: ${task.id}`);
    }
    if (!['automatic', 'agent', 'manual'].includes(task.execution?.mode)) throw Error(`Invalid execution mode: ${task.id}`);
    const execution = task.execution;
    if (execution.mode === 'automatic' && (!HANDLERS.includes(execution.handler) || execution.handler === 'codex-task')) throw Error(`Unknown automatic handler: ${task.id}`);
    if (execution.handler && !HANDLERS.includes(execution.handler)) throw Error(`Unknown handler: ${task.id}`);
    if (execution.mode === 'agent' && execution.handler && execution.handler !== 'codex-task') throw Error(`Agent handler must be codex-task: ${task.id}`);
    for (const [key, min, max] of [['maxAttempts', 1, 5], ['timeoutMs', 100, 600000], ['backoffMs', 0, 30000]]) {
      if (execution[key] !== undefined && (!Number.isInteger(execution[key]) || execution[key] < min || execution[key] > max)) throw Error(`Invalid ${key}: ${task.id}`);
    }
    for (const key of ['allowedPaths', 'referencePaths']) {
      if (execution[key] !== undefined && (!Array.isArray(execution[key]) || execution[key].length > 30 || execution[key].some(file => !safePath(file)))) throw Error(`Invalid ${key}: ${task.id}`);
    }
  }
  const byId = new Map(plan.tasks.map(task => [task.id, task]));
  const visiting = new Set(), done = new Set();
  function visit(id) {
    if (!ids.has(id)) throw Error(`Unknown dependency: ${id}`);
    if (visiting.has(id)) throw Error(`Dependency cycle: ${id}`);
    if (done.has(id)) return;
    visiting.add(id);
    for (const dependency of byId.get(id).dependencies) visit(dependency);
    visiting.delete(id); done.add(id);
  }
  plan.tasks.forEach(task => visit(task.id));
  return {plan, planHash: sha(raw), byId};
}
export function taskHash(task) {
  const {status, evidence, blockers, ...intent} = task;
  return sha(JSON.stringify(intent));
}
