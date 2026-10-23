#!/usr/bin/env node
// Trade Hall check: runs every local capability and prints one line each (green / red / unknown).
// Exit 0 only when all are green, 1 when any is red, 2 when some are unknown and none red.
// Usage: node tools/launch/th-check.mjs [--only=unit,syntax] [--live] [--json]
import {spawn, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const only = (args.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const wantLive = args.includes('--live'), wantJson = args.includes('--json');
const LIVE_URL = 'https://cleanexpo247-hall.vercel.app/trade-hall/';
const results = [];

const run = (cmd, argv, opts = {}) => {
  const r = spawnSync(cmd, argv, {cwd: root, encoding: 'utf8', timeout: opts.timeout || 300000, env: {...process.env, ...opts.env}, maxBuffer: 64 * 1024 * 1024});
  return {code: r.status === null ? -1 : r.status, out: (r.stdout || '') + (r.stderr || ''), error: r.error};
};
const lastLine = s => (s.trim().split('\n').filter(Boolean).pop() || '').slice(0, 160);
const freePort = () => new Promise((ok, fail) => { const s = net.createServer(); s.unref(); s.on('error', fail); s.listen(0, '127.0.0.1', () => { const {port} = s.address(); s.close(() => ok(port)); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const record = (name, status, detail) => { results.push({name, status, detail}); console.log(`${status.padEnd(8)} ${name.padEnd(20)} ${detail}`); };
const selected = name => !only.length || only.includes(name);

async function check(name, fn) {
  if (!selected(name)) return;
  const t = Date.now();
  try { const [status, detail] = await fn(); record(name, status, `${detail} (${((Date.now() - t) / 1000).toFixed(1)}s)`); }
  catch (e) { record(name, 'red', `check crashed: ${String(e && e.message || e).slice(0, 140)}`); }
}

const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.mjs') ? [path.join(d, e.name)] : []);

let server = null;
async function stopServer() {
  if (!server) return;
  const s = server; server = null;
  s.kill('SIGTERM');
  await Promise.race([new Promise(r => s.once('exit', r)), sleep(5000)]);
  if (s.exitCode === null) s.kill('SIGKILL');
}

async function main() {
  await check('deps', async () => {
    const missing = ['@vercel/functions', 'pg'].filter(p => !fs.existsSync(path.join(root, 'node_modules', p, 'package.json')));
    return missing.length ? ['red', `missing ${missing.join(', ')}; run npm ci --ignore-scripts`] : ['green', 'packages installed'];
  });

  await check('unit', async () => {
    const r = run('npm', ['test']);
    const pass = (r.out.match(/^(?:#|ℹ) pass (\d+)/m) || [])[1], fail = (r.out.match(/^(?:#|ℹ) fail (\d+)/m) || [])[1];
    const summary = pass !== undefined ? `${pass} passed, ${fail} failed` : lastLine(r.out);
    return [r.code === 0 ? 'green' : 'red', summary];
  });

  await check('syntax', async () => {
    const files = ['middleware.js', ...walk(path.join(root, 'tools')), ...walk(path.join(root, 'api'))];
    for (const f of files) {
      const r = run(process.execPath, ['--check', f], {timeout: 60000});
      if (r.code !== 0) return ['red', `${path.relative(root, f)}: ${(r.out.split('\n').find(l => /Error/.test(l)) || lastLine(r.out)).trim().slice(0, 140)}`];
    }
    return ['green', `${files.length} files pass node --check`];
  });

  await check('runner', async () => {
    const r = run(process.execPath, ['tools/automation/runner.mjs', 'validate']);
    return r.code === 0 ? ['green', 'automation plan validates'] : ['red', lastLine(r.out) || `exit ${r.code}`];
  });

  await check('views', async () => {
    const r = run(process.execPath, ['tools/launch/generate-views.mjs', '--check']);
    return [r.code === 0 ? 'green' : 'red', lastLine(r.out) || `exit ${r.code}`];
  });

  await check('receiving-postgres', async () => {
    if (run('docker', ['info'], {timeout: 20000}).code !== 0) return ['unknown', 'Docker is not running'];
    const port = await freePort(), name = `th-check-pg-${process.pid}`;
    const started = run('docker', ['run', '-d', '--rm', '--name', name, '-e', 'POSTGRES_HOST_AUTH_METHOD=trust', '-p', `127.0.0.1:${port}:5432`, 'postgres:17'], {timeout: 180000});
    if (started.code !== 0) return ['unknown', `could not start postgres:17: ${lastLine(started.out)}`];
    try {
      let ready = false;
      for (let i = 0; i < 60 && !ready; i++) { ready = run('docker', ['exec', name, 'pg_isready', '-h', '127.0.0.1', '-U', 'postgres'], {timeout: 10000}).code === 0; if (!ready) await sleep(1000); }
      if (!ready) return ['red', 'postgres:17 did not become ready in 60s'];
      const r = run('npm', ['run', 'test:receiving:postgres'], {env: {HALL_TEST_POSTGRES_PORT: String(port)}, timeout: 300000});
      return [r.code === 0 ? 'green' : 'red', lastLine(r.out) || `exit ${r.code}`];
    } finally { run('docker', ['rm', '-f', name], {timeout: 60000}); }
  });

  let origin = null;
  if (selected('server') || selected('browser')) {
    await check('server', async () => {
      const port = await freePort();
      origin = `http://127.0.0.1:${port}`;
      server = spawn(process.execPath, ['tools/coastal/expo-server.mjs'], {cwd: root, env: {...process.env, COASTAL_PORT: String(port)}, stdio: ['ignore', 'pipe', 'pipe']});
      let log = '';
      server.stdout.on('data', d => { log += d; }); server.stderr.on('data', d => { log += d; });
      for (let i = 0; i < 40 && !log.includes('Coastal Expo'); i++) { if (server.exitCode !== null) break; await sleep(500); }
      if (!log.includes('Coastal Expo')) { origin = null; return ['red', `server did not start: ${lastLine(log) || 'no output'}`]; }
      const codes = [];
      for (const p of ['/', '/trade-hall/']) codes.push(`${p} ${(await fetch(origin + p)).status}`);
      const ok = codes.every(c => c.endsWith(' 200'));
      if (!ok) origin = null;
      return [ok ? 'green' : 'red', codes.join(', ')];
    });
  }

  await check('browser', async () => {
    if (!origin) return ['unknown', 'local server not running'];
    let playwright = null;
    try { playwright = createRequire(path.join(root, 'package.json'))('playwright'); } catch {}
    // Global installs: npm's own answer first, then the usual prefixes (checks may run with a stripped environment).
    const globalRoots = [run('npm', ['root', '-g'], {timeout: 30000}).out.trim(), path.join(os.homedir(), '.local/lib/node_modules'), '/opt/homebrew/lib/node_modules', '/usr/local/lib/node_modules'];
    for (const g of globalRoots) {
      if (playwright || !g || !fs.existsSync(path.join(g, 'playwright', 'package.json'))) continue;
      try { playwright = createRequire(path.join(g, 'noop.js'))('playwright'); } catch {}
    }
    if (!playwright) return ['unknown', 'Playwright is not installed (local or global)'];
    let browser;
    try { browser = await playwright.chromium.launch({headless: true}); }
    catch (e) {
      // Bundled browser build not downloaded: fall back to the installed Google Chrome instead of downloading one.
      if (!/Executable doesn't exist/.test(String(e && e.message))) throw e;
      try { browser = await playwright.chromium.launch({headless: true, channel: 'chrome'}); }
      catch { return ['unknown', 'no Playwright browser build and no Google Chrome found']; }
    }
    try {
      const page = await browser.newPage({viewport: {width: 1280, height: 800}});
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(origin + '/trade-hall/', {waitUntil: 'load', timeout: 60000});
      await page.waitForFunction(() => window.coastalExpo && window.coastalExpo.populated, null, {timeout: 120000});
      const popErrors = await page.evaluate(() => (window.coastalExpo.population && window.coastalExpo.population.errors) || []);
      const all = [...errors, ...popErrors.map(String)];
      return all.length ? ['red', `page errors: ${all.slice(0, 2).join(' | ').slice(0, 140)}`] : ['green', 'Hall loaded and populated, no page errors'];
    } finally { await browser.close(); }
  });

  await stopServer();

  if (wantLive) await check('live-site', async () => {
    const r = await fetch(LIVE_URL, {redirect: 'manual'});
    if (r.status === 200) return ['green', `${LIVE_URL} 200`];
    if ([401, 403].includes(r.status) || (r.status >= 300 && r.status < 400)) return ['unknown', `${LIVE_URL} ${r.status} (protected or redirected)`];
    return ['red', `${LIVE_URL} ${r.status}`];
  });
}

const finish = async () => {
  await stopServer();
  const red = results.filter(r => r.status === 'red').length, unknown = results.filter(r => r.status === 'unknown').length;
  const verdict = red ? 'RED' : unknown ? 'UNKNOWN' : 'GREEN';
  console.log(`${verdict}: ${results.length - red - unknown} green, ${red} red, ${unknown} unknown`);
  if (wantJson) console.log(JSON.stringify({verdict, results}));
  process.exit(red ? 1 : unknown ? 2 : 0);
};
process.on('SIGINT', () => { stopServer().then(() => process.exit(130)); });
main().then(finish, async e => { record('harness', 'red', String(e && e.message || e)); await finish(); });
