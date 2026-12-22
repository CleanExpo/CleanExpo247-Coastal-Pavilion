// Serves the hall on this machine for the journey tests, through the hall's own
// access check. Nothing here can reach a real service, and the signing key is
// made up fresh each time this starts.
//
//   /hall/view/<file>  the entry a verified visitor gets: signed, then checked
//   /direct/<path>     the same address with no signed entry
//
// A file the hosted site would not have is a 404 here too: there is no local
// catalogue or tools service, unlike tools/coastal/expo-server.mjs.
import {createHmac, randomBytes} from 'node:crypto';
import {createReadStream, readFileSync, statSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';
import {Readable} from 'node:stream';
import {fileURLToPath} from 'node:url';
import {gateHallRequest, ISSUER_ORIGIN, PRODUCER_ORIGIN} from '../../tools/coastal/hall-access.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const port = Number(process.env.JOURNEYS_PORT || 8931);
const signingKey = randomBytes(32).toString('hex');
const bindings = {
  NRPG_HALL_PROXY_SECRET: signingKey,
  NRPG_HALL_PRODUCER_ORIGIN: PRODUCER_ORIGIN,
  NRPG_HALL_ISSUER_ORIGIN: ISSUER_ORIGIN,
};
const types = {
  '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.hdr': 'application/octet-stream',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ico': 'image/x-icon', '.bin': 'application/octet-stream',
};

function signedHeaders(method, pathname) {
  const proof = {v: 1, method, path: pathname, aud: PRODUCER_ORIGIN, exp: Math.floor(Date.now() / 1000) + 60, nonce: randomBytes(16).toString('hex')};
  const encoded = Buffer.from(JSON.stringify(proof)).toString('base64url');
  return {
    'x-nrpg-hall-proof': encoded,
    'x-nrpg-hall-signature': createHmac('sha256', signingKey).update(encoded).digest('base64url'),
  };
}

/** What the hosted site leaves out (.vercelignore) is not there in a test either. */
const leftOut = readFileSync(path.join(root, '.vercelignore'), 'utf8').split('\n').map(line => line.trim()).filter(Boolean);

function sendFile(request, response, pathname) {
  let name;
  try {
    name = decodeURIComponent(pathname);
  } catch {
    return void response.writeHead(400, {'Content-Type': 'text/plain'}).end('Bad request');
  }
  const file = path.resolve(root, '.' + name);
  const relative = path.relative(root, file);
  const hidden = relative.startsWith('..') || relative.split(path.sep).some(part => part.startsWith('.') || part === 'node_modules') || leftOut.includes(relative.split(path.sep)[0]);
  let size = 0;
  try {
    const stat = statSync(file);
    if (hidden || !stat.isFile()) throw new Error('not a public file');
    size = stat.size;
  } catch {
    response.writeHead(404, {'Content-Type': 'text/plain'}).end('Not found');
    return;
  }
  const headers = {'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, no-store'};
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range || '');
  if (range && Number(range[1]) < size && (!range[2] || Number(range[2]) >= Number(range[1]))) {
    const start = Number(range[1]);
    const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    response.writeHead(206, {...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1});
    if (request.method === 'HEAD') return void response.end();
    createReadStream(file, {start, end}).on('error', () => response.destroy()).pipe(response);
    return;
  }
  response.writeHead(200, {...headers, 'Content-Length': size});
  if (request.method === 'HEAD') return void response.end();
  createReadStream(file).on('error', () => response.destroy()).pipe(response);
}

createServer(async (request, response) => {
  try {
    const {pathname, search} = new URL(request.url, 'http://127.0.0.1');
    if (pathname === '/__health') return void response.end('ok');
    const signed = pathname.startsWith('/hall/view/');
    const direct = pathname.startsWith('/direct/');
    if (!signed && !direct) return void response.writeHead(404).end('Not found');
    const inner = signed ? pathname.slice('/hall/view'.length) : pathname.slice('/direct'.length);
    const verdict = gateHallRequest(
      new Request(PRODUCER_ORIGIN + inner + search, {method: request.method, headers: signed ? signedHeaders(request.method, inner) : {}}),
      bindings,
    );
    if (verdict.headers.get('x-middleware-next') === '1') return sendFile(request, response, inner);
    response.writeHead(verdict.status, Object.fromEntries(verdict.headers));
    if (!verdict.body) return void response.end();
    Readable.fromWeb(verdict.body).pipe(response);
  } catch {
    if (!response.headersSent) response.writeHead(500);
    response.end();
  }
}).listen(port, '127.0.0.1', () => console.log(`hall journeys server on ${port}`));
