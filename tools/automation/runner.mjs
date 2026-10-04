#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {Runner} from './engine.mjs';
import {atomicJson, json, readPlan, HANDLERS} from './plan.mjs';
import {command} from './handlers.mjs';

const defaultRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2), operation = args.shift() || 'status';
function option(name, fallback) {
  const index = args.indexOf(name);
  if (index < 0) return fallback;
  const value = args[index + 1];
  if (!value || value.startsWith('--')) throw Error(`Missing ${name} value`);
  args.splice(index, 2); return value;
}
try {
  const root = path.resolve(option('--root', defaultRoot));
  const planFile = option('--plan', 'launch-tasks.json');
  const directory = path.join(root, 'work/automation');
  const intervalMs = Number(option('--interval-ms', '5000'));
  const maxTasks = Number(option('--max-tasks', 'Infinity'));
  if (!Number.isInteger(intervalMs) || intervalMs < 100 || intervalMs > 60000) throw Error('interval-ms must be 100..60000');
  if (maxTasks !== Infinity && (!Number.isInteger(maxTasks) || maxTasks < 1 || maxTasks > 1000)) throw Error('max-tasks must be 1..1000');
  if (operation === 'help') {
    console.log('node tools/automation/runner.mjs validate|status|once|watch|stop|resume|cancel TASK|retry TASK|probe\nOptions: --root PATH --plan FILE --interval-ms 5000 --max-tasks 1000\nresume clears the STOP marker and watches. Agent outputs always need independent review.');
  } else if (operation === 'validate') {
    const {plan, planHash} = readPlan(root, planFile);
    console.log(JSON.stringify({valid: true, taskCount: plan.tasks.length, planHash, handlers: HANDLERS}, null, 2));
  } else if (operation === 'status') {
    const file = path.join(directory, 'state.json');
    console.log(JSON.stringify(fs.existsSync(file) ? json(file) : {status: 'not_started', planFile}, null, 2));
  } else if (operation === 'stop') {
    atomicJson(path.join(directory, 'STOP'), {requestedAt: new Date().toISOString()});
    console.log('Stop requested; owned work will stop. Resume preserves prior receipts and bounded attempts.');
  } else if (operation === 'cancel' || operation === 'retry') {
    const id = args.shift();
    const {byId} = readPlan(root, planFile);
    if (!byId.has(id)) throw Error('Provide a known task id');
    const commandId = crypto.randomUUID();
    atomicJson(path.join(directory, 'commands', `${id}.${commandId}.${operation}.json`), {commandId, taskId: id, requestedAt: new Date().toISOString()});
    console.log(`${operation} requested for ${id}; the single worker consumes the command.`);
  } else if (operation === 'probe') {
    // Explicit operator command; never called repeatedly by the idle watch loop.
    const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 90000);
    let output = '', failed;
    try {
      await command('codex', ['--ask-for-approval', 'never', 'exec', '--ignore-user-config', '--ephemeral', '--sandbox', 'read-only', '--color', 'never', 'Read-only readiness probe. Do not call tools, read files, access network, modify files, or start services. Respond exactly: COASTAL_AGENT_READY'], {
        cwd: root, signal: controller.signal, log: (_stream, data) => { output = (output + data).slice(-10000); }
      });
    } catch (error) { failed = error.message; }
    finally { clearTimeout(timeout); }
    const ready = !failed && /(?:^|\n)COASTAL_AGENT_READY\s*(?:\n|$)/.test(output);
    const reason = ready ? null : /401|access token|sign in again/i.test(output) ? 'Codex authentication unavailable (401/token refresh rejected); operator must sign in again' : /451/.test(output) ? 'Codex provider unavailable (451); operator must repair provider access' : failed || 'Provider returned no exact readiness response';
    const receipt = {schemaVersion: 1, provider: 'codex', status: ready ? 'ready' : 'unavailable', checkedAt: new Date().toISOString(), reason};
    atomicJson(path.join(directory, 'provider-status.json'), receipt);
    console.log(JSON.stringify(receipt, null, 2));
    if (!ready) process.exitCode = 1;
  } else if (['once', 'watch', 'resume'].includes(operation)) {
    if (args.length) throw Error(`Unexpected arguments: ${args.join(' ')}`);
    if (operation === 'resume' && fs.existsSync(path.join(directory, 'STOP'))) fs.unlinkSync(path.join(directory, 'STOP'));
    const runner = new Runner(root, {planFile});
    process.once('SIGINT', () => runner.stop()); process.once('SIGTERM', () => runner.stop());
    const state = await runner.run({watch: operation !== 'once', intervalMs, maxTasks});
    const tasks = Object.fromEntries(Object.entries(state.tasks).map(([id, record]) => [id, {status: record.status, attempts: record.attempts || 0, reason: record.reason, receipt: record.receipt}]));
    console.log(JSON.stringify({status: state.status, tasks}, null, 2));
  } else throw Error(`Unknown operation: ${operation}`);
} catch (error) {
  console.error(`Automation: ${error.message}`);
  process.exitCode = 1;
}
