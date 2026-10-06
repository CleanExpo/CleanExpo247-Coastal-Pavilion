// Check actual Vercel output, never infer deployment from direct middleware tests.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const root=new URL('../../',import.meta.url),output=new URL('.vercel/output/',root);
const manifest=JSON.parse(await fs.readFile(new URL('config.json',output),'utf8'));
const position=manifest.routes.findIndex(route=>route.middlewarePath==='middleware');assert.ok(position>=0,'MIDDLEWARE_NOT_PACKAGED');
const route=manifest.routes[position];assert.deepEqual(route.middlewareRawSrc,['/(.*)']);
assert.ok(position<manifest.routes.findIndex(route=>route.handle==='filesystem'),'MIDDLEWARE_MUST_PRECEDE_FILESYSTEM');
assert.ok(manifest.routes.slice(0,position).every(route=>!route.dest&&!route.handle),'MIDDLEWARE_MUST_PRECEDE_REWRITES');
const matcher=new RegExp(route.src);
for(const path of ['/','//','/index.html','//index.html','/models//coastal/depth.glb','/trade-hall','/trade-hall/../index.html','/%69ndex.html','/%2findex.html','/trade-hall%2Findex.html','/index.html?eligible=true','/api/enquiries','/sources/mini-recovery/index.html'])assert.ok(matcher.test(path),'MIDDLEWARE_ROUTE_BYPASS:'+path);
const packaged=new URL('functions/middleware.func/',output),config=JSON.parse(await fs.readFile(new URL('.vc-config.json',packaged),'utf8'));
assert.equal(config.runtime,'nodejs24.x');assert.equal(config.useWebApi,true);
for(const file of ['middleware.js','tools/coastal/hall-access.mjs'])assert.equal(await fs.readFile(new URL(file,packaged),'utf8'),await fs.readFile(new URL(file,root),'utf8'),'STALE_PACKAGED_SOURCE:'+file);
const {gateHallRequest}=await import(new URL('tools/coastal/hall-access.mjs',packaged));
for(const path of ['/index.html','/models//coastal/depth.glb','/%69ndex.html','/api/enquiries'])assert.equal(gateHallRequest(new Request('https://cleanexpo247-hall.vercel.app'+path),{}).status,503);
const {default:middleware}=await import(new URL('middleware.js',packaged));
const landing=await middleware(new Request('https://cleanexpo247-hall.vercel.app/'));assert.equal(landing.status,200);assert.doesNotMatch(await landing.text(),/<script|<form|<canvas|<iframe/i);
console.log('PASS: actual Vercel Node24 middleware before filesystem/rewrites, universal raw path matcher, exact packaged source and default-closed entry. Hosting not deployed/verified.');
