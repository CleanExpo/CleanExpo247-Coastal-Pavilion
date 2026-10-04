#!/usr/bin/env node
import path from 'node:path';
import {hashObject, validateProfile, validateTask} from './registry.mjs';
import {sourceLease} from './source.mjs';
import {admitChecks, admitReview, atomicJson, exportCandidate, loadRun, prepare, readJson, seal, verificationRequest, withLock} from './pipeline.mjs';

const usage = `Offline supervised feature pipeline candidate; no provider calls or automatic merges.
hash --file ABS_JSON
inspect --source ABS_CHECKOUT --profile ABS_JSON --profile-hash SHA256 --task ABS_JSON --task-hash SHA256
prepare [inspect args] --workspace ABS_PRIVATE_DIR --containment ABS_JSON --containment-hash SHA256
seal|request-checks|export --workspace ABS_PRIVATE_DIR --run ABS_RUN_DIR --state-hash SHA256
admit-checks|admit-review [run args] --receipt ABS_JSON --receipt-hash SHA256
STOP: create ABS_PRIVATE_DIR/STOP; it is never cleared by this program.
Every trusted hash must be admitted by the operator/supervisor outside the worker.
Executable verification is dispatched only by a separate trusted contained harness.`;
const [action, ...arguments_] = process.argv.slice(2);
const options = {};
for (let index = 0; index < arguments_.length; index += 2) {
  const flag = arguments_[index], value = arguments_[index + 1];
  if (!/^--[a-z-]+$/.test(flag || '') || value === undefined || value.startsWith('--') || Object.hasOwn(options, flag.slice(2))) throw Error('Options must be distinct flag/value pairs');
  options[flag.slice(2)] = value;
}
const allowed = {
  hash: ['file'], inspect: ['source', 'profile', 'profile-hash', 'task', 'task-hash'],
  prepare: ['source', 'profile', 'profile-hash', 'task', 'task-hash', 'workspace', 'containment', 'containment-hash'],
  seal: ['workspace', 'run', 'state-hash'], 'request-checks': ['workspace', 'run', 'state-hash'], export: ['workspace', 'run', 'state-hash'],
  'admit-checks': ['workspace', 'run', 'state-hash', 'receipt', 'receipt-hash'], 'admit-review': ['workspace', 'run', 'state-hash', 'receipt', 'receipt-hash']
};
function contracts() {
  const profile = readJson(options.profile), task = readJson(options.task);
  validateProfile(profile, options['profile-hash']); validateTask(task, profile, options['task-hash']);
  return {source: options.source, profile, profileHash: options['profile-hash'], task, taskHash: options['task-hash']};
}
try {
  if (!allowed[action]) { process.stdout.write(`${usage}\n`); if (action && action !== 'help') process.exitCode = 2; }
  else {
    if (Object.keys(options).some(key => !allowed[action].includes(key)) || allowed[action].some(key => !options[key])) throw Error('Unknown or missing options');
    let result;
    if (action === 'hash') result = {semanticHash: hashObject(readJson(options.file))};
    else if (action === 'inspect') {
      const {source, profile, task} = contracts();
      const lease = sourceLease(source, profile, task);
      result = {repository: profile.repository, head: lease.head, sourceLeaseHash: lease.hash, files: lease.files.length, sourceWritten: false};
    } else result = await withLock(options.workspace, () => {
      if (action === 'prepare') return prepare({...contracts(), workspace: options.workspace, containment: readJson(options.containment), containmentHash: options['containment-hash']});
      if (path.dirname(options.run) !== options.workspace) throw Error('Run must be a direct child of admitted workspace');
      const state = loadRun(options.run, options['state-hash']);
      if (state.workspace !== options.workspace) throw Error('Run belongs to a different workspace');
      if (action === 'seal') return seal(state);
      if (action === 'request-checks') {
        const request = verificationRequest(state);
        atomicJson(path.join(state.run, 'verification-request.json'), request);
        return {requestHash: hashObject(request), executionImplemented: false, stateHash: hashObject(state)};
      }
      if (action === 'admit-checks') return admitChecks(state, readJson(options.receipt), options['receipt-hash']);
      if (action === 'admit-review') return admitReview(state, readJson(options.receipt), options['receipt-hash']);
      return exportCandidate(state);
    });
    process.stdout.write(`${JSON.stringify(result)}\n`);
  }
} catch (error) {
  process.stderr.write(`Feature pipeline blocked: ${error.message}\n`);
  process.exitCode = 1;
}
