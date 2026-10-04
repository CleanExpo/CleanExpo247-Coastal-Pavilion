import path from 'node:path';
import {atomicJson} from './plan.mjs';
import {Blocked, executeHandler} from './handlers.mjs';

// The parent saves ownership before delivering the first line. Keeping stdin open
// provides a lifetime lease: a crashed parent closes it and aborts owned children.
const controller = new AbortController();
let began = false, buffer = '', resultFile, timer;
process.stdin.setEncoding('utf8');
process.stdin.on('end', () => controller.abort());
process.on('SIGTERM', () => controller.abort());
process.on('SIGINT', () => controller.abort());
process.stdin.on('data', chunk => {
  buffer += chunk;
  if (buffer.length > 2_000_000) { controller.abort(); return; }
  const newline = buffer.indexOf('\n');
  if (newline < 0 || began) { if (began && buffer.includes('STOP')) controller.abort(); return; }
  began = true;
  const specification = JSON.parse(buffer.slice(0, newline));
  buffer = buffer.slice(newline + 1);
  resultFile = path.join(specification.root, 'work/automation/receipts', `${specification.runId}.result.json`);
  timer = setTimeout(() => controller.abort(), specification.task.execution.timeoutMs || 120000);
  executeHandler({...specification, signal: controller.signal, log: (stream, data) => process[stream].write(data)})
    .then(result => finish({status: result.status, result}))
    .catch(error => finish({status: error instanceof Blocked ? 'blocked' : controller.signal.aborted ? 'interrupted' : 'failed', reason: error.message}));
});
function finish(result) {
  clearTimeout(timer);
  atomicJson(resultFile, {...result, finishedAt: new Date().toISOString()});
  process.stdin.pause();
  process.exit(result.status === 'passed' || result.status === 'review_required' ? 0 : 1);
}
