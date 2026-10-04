import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {RECOVERY_PREFIX,DEFAULT_MANIFEST,inspectRecoveredSource,createRecoveredSourceServer,byteRange} from '../coastal/recovered-source-server.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const www='work/coastal-proof-review/www';
const vendorPaths=['build/three.core.js','build/three.module.js','examples/jsm/controls/OrbitControls.js','examples/jsm/exporters/GLTFExporter.js','examples/jsm/geometries/RoundedBoxGeometry.js','examples/jsm/loaders/GLTFLoader.js','examples/jsm/loaders/HDRLoader.js','examples/jsm/loaders/RGBELoader.js','examples/jsm/objects/Reflector.js','examples/jsm/objects/Sky.js','examples/jsm/utils/BufferGeometryUtils.js'];
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
function smallGLB(){
 const json=Buffer.from(JSON.stringify({asset:{version:'2.0'}}).padEnd(32,' ')),data=Buffer.alloc(20+json.length);
 data.write('glTF');data.writeUInt32LE(2,4);data.writeUInt32LE(data.length,8);data.writeUInt32LE(json.length,12);data.writeUInt32LE(0x4e4f534a,16);json.copy(data,20);return data;
}
function fixture(t){
 // Keep mutable toy files outside the reviewed source and a future read-only candidate mount.
 const directory=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'coastal-recovery-preview-')),source=path.join(directory,RECOVERY_PREFIX);
 const data=new Map(),html='<script type="importmap">{"imports":{"three":"/vendor/build/three.module.js","three/addons/":"/vendor/examples/jsm/"}}</script><script type="module" src="/depth.mjs"></script>';
 for(const entry of ['depth.html','games.html','hazard-room.html','booth-builder.html'])data.set(www+'/'+entry,Buffer.from(html));
 data.set(www+'/depth.mjs',Buffer.from("import * as THREE from 'three';\nfetch('/depth-obstacles.json');\n"));
 data.set(www+'/depth.glb',smallGLB());data.set(www+'/depth-walk.webm',Buffer.from(Array.from({length:256},(_,index)=>index)));
 data.set(www+'/depth-obstacles.json',Buffer.from('[]'));data.set(www+'/review.css',Buffer.from('body{color:black}'));
 for(const name of vendorPaths)data.set(www+'/vendor/'+name,Buffer.from('export const recoveredFixture=true;\n'));
 data.set(www+'/vendor/LICENSE',Buffer.from('Fixture licence text'));data.set(www+'/vendor/package.json',Buffer.from('{"version":"0.180.0"}'));
 data.set('models/coastal/coastal-daylight.hdr',Buffer.from('#?RADIANCE\nfixture'));
 data.set('work/free-source-kit/SheenWoodLeatherSofa.glb',smallGLB());
 data.set('work/coastal-proof-review/depth-pass/master.blend',Buffer.from('PRIVATE EDITABLE MASTER FIXTURE'));
 data.set('work/coastal-proof-review/author.py',Buffer.from('print("private author fixture")'));
 data.set(www+'/author.blend',Buffer.from('PRIVATE MASTER DESPITE WWW LOCATION'));
 const files=[];
 for(const [name,bytes]of data){const file=path.join(source,name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,bytes);files.push({path:name,bytes:bytes.length,sha256:sha(bytes)});}
 const manifest={schema:'coastal-mini-source-custody-v1',targetPrefix:RECOVERY_PREFIX,sourceFileCount:files.length,sourceTotalBytes:files.reduce((sum,file)=>sum+file.bytes,0),files,runtime:{wwwPath:www,entryPoints:['depth.html','games.html','hazard-room.html','booth-builder.html'],assetAliases:{'/assets/daylight.hdr':'models/coastal/coastal-daylight.hdr','/assets/SheenWoodLeatherSofa.glb':'work/free-source-kit/SheenWoodLeatherSofa.glb'}},three:{version:'0.180.0',closure:files.filter(file=>vendorPaths.some(name=>file.path===www+'/vendor/'+name))}};
 const manifestFile=path.join(directory,DEFAULT_MANIFEST);fs.writeFileSync(manifestFile,JSON.stringify(manifest));
 let server;
 t.after(async()=>{if(server){server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}fs.rmSync(directory,{recursive:true,force:true});});
 return {directory,source,data,manifest,manifestFile,options:{repositoryRoot:directory},setServer(value){server=value}};
}
async function start(f){const {server}=createRecoveredSourceServer(f.options);f.setServer(server);server.listen(0,'127.0.0.1');await once(server,'listening');return server.address().port}
function request(port,resource,options={}){
 return new Promise((resolve,reject)=>{
  const call=http.request({hostname:'127.0.0.1',port,path:resource,method:options.method||'GET',headers:{Host:'127.0.0.1:'+port,...options.headers}},response=>{
   const chunks=[];response.on('data',chunk=>chunks.push(chunk));response.on('end',()=>resolve({status:response.statusCode,headers:response.headers,body:Buffer.concat(chunks)}));response.on('error',reject);
  });call.setTimeout(3000,()=>call.destroy(Error('Loopback fixture timed out')));call.on('error',reject);call.end(options.body);
 });
}

test('manifest inspection rejects altered source bytes, paths, version and unsafe aliases before serving',async t=>{
 for(const mutate of [
  f=>fs.appendFileSync(path.join(f.source,www,'depth.mjs'),'changed'),
  f=>{f.manifest.files[0].path='../escape';fs.writeFileSync(f.manifestFile,JSON.stringify(f.manifest))},
  f=>{f.manifest.three.version='0.186.0';fs.writeFileSync(f.manifestFile,JSON.stringify(f.manifest))},
  f=>{f.manifest.runtime.assetAliases['/assets/master.glb']='work/coastal-proof-review/depth-pass/master.blend';fs.writeFileSync(f.manifestFile,JSON.stringify(f.manifest))}
 ]){const f=fixture(t);mutate(f);assert.throws(()=>inspectRecoveredSource(f.options));}
});

test('loopback preview serves byte-exact entry, pinned modules and aliases with correct HEAD and partial GLB/media',async t=>{
 const f=fixture(t),port=await start(f),glb=f.data.get(www+'/depth.glb');
 const entry=await request(port,'/');assert.equal(entry.status,200);assert.deepEqual(entry.body,f.data.get(www+'/depth.html'));
 for(const resource of ['/vendor/build/three.module.js','/assets/daylight.hdr','/assets/SheenWoodLeatherSofa.glb'])assert.equal((await request(port,resource)).status,200);
 const head=await request(port,'/depth.glb',{method:'HEAD'});assert.equal(head.status,200);assert.equal(Number(head.headers['content-length']),glb.length);assert.equal(head.body.length,0);
 const part=await request(port,'/depth.glb',{headers:{Range:'bytes=4-11'}});assert.equal(part.status,206);assert.equal(part.headers['content-range'],'bytes 4-11/'+glb.length);assert.deepEqual(part.body,glb.subarray(4,12));
 const rangedHead=await request(port,'/depth.glb',{method:'HEAD',headers:{Range:'bytes=4-11'}});assert.equal(rangedHead.status,206);assert.equal(rangedHead.headers['content-length'],'8');assert.equal(rangedHead.body.length,0);
 const suffix=await request(port,'/depth-walk.webm',{headers:{Range:'bytes=-12'}});assert.equal(suffix.status,206);assert.deepEqual(suffix.body,f.data.get(www+'/depth-walk.webm').subarray(-12));
 const opened=await request(port,'/depth.glb',{headers:{Range:'bytes=12-'}});assert.deepEqual(opened.body,glb.subarray(12));
 const capped=await request(port,'/depth.glb',{headers:{Range:'bytes=4-999999'}});assert.deepEqual(capped.body,glb.subarray(4));
 const ifRange=await request(port,'/depth.glb',{headers:{Range:'bytes=4-11','If-Range':'"older-etag"'}});assert.equal(ifRange.status,200);assert.deepEqual(ifRange.body,glb);
 const validIfRange=await request(port,'/depth.glb',{headers:{Range:'bytes=4-11','If-Range':head.headers.etag}});assert.equal(validIfRange.status,206);
});

test('loopback preview rejects private resources, traversal, wrong Host and mutations',async t=>{
 const f=fixture(t),port=await start(f);
 for(const resource of ['/master.blend','/author.blend','/author.py','/source-custody.json','/manifest.json','/.claude/skills/coastal-blender/SKILL.md','/work/coastal-proof-review/depth-pass/master.blend','/api/tools','/section-lit.html'])assert.equal((await request(port,resource)).status,404,resource);
 fs.writeFileSync(path.join(f.source,www,'unregistered.json'),'{}');assert.equal((await request(port,'/unregistered.json')).status,404);
 for(const resource of ['/../depth.html','/%2e%2e/depth.html','/%252e%252e/depth.html','/work%2f..%2fdepth.html','/vendor\\..\\depth.html','/%00depth.html'])assert.equal((await request(port,resource)).status,400,resource);
 for(const Host of ['evil.invalid','localhost:'+port,'127.0.0.1:1'])assert.equal((await request(port,'/depth.html',{headers:{Host}})).status,403);
 for(const method of ['POST','PUT','DELETE','OPTIONS'])assert.equal((await request(port,'/depth.html',{method})).status,405);
 fs.appendFileSync(path.join(f.source,www,'depth.mjs'),'changed');assert.equal((await request(port,'/depth.mjs')).status,409);
});

test('single ranges reject empty, reversed, out-of-bounds, multipart and unsafe integers',async t=>{
 const f=fixture(t),port=await start(f),size=f.data.get(www+'/depth.glb').length;
 for(const Range of ['bytes=-','bytes=-0','bytes=20-10','bytes='+size+'-','bytes=0-1,4-5','bytes=9007199254740992-','items=0-1']){
  const result=await request(port,'/depth.glb',{headers:{Range}});assert.equal(result.status,416);assert.equal(result.headers['content-range'],'bytes */'+size);
 }
 assert.throws(()=>byteRange('bytes=0-',0));assert.deepEqual(byteRange('bytes=-999',12),{start:0,end:11});
});

test('symlinked files and parents are denied both during custody verification and after server startup',async t=>{
 const f=fixture(t),port=await start(f),asset=path.join(f.source,www,'depth.glb'),outside=path.join(f.directory,'outside.glb');
 fs.writeFileSync(outside,f.data.get(www+'/depth.glb'));fs.unlinkSync(asset);fs.symlinkSync(outside,asset);
 assert.throws(()=>inspectRecoveredSource(f.options),/SYMLINK_REFUSED/);assert.equal((await request(port,'/depth.glb')).status,403);
 const vendor=path.join(f.source,www,'vendor'),moved=path.join(f.directory,'moved-vendor');fs.renameSync(vendor,moved);fs.symlinkSync(moved,vendor);
 assert.equal((await request(port,'/vendor/build/three.module.js')).status,403);
});

function imports(text){return [...text.matchAll(/(?:import|export)\s+(?:[^;'"`]*?\sfrom\s*)?['"]([^'"]+)['"]/g)].map(match=>match[1]).concat([...text.matchAll(/import\(\s*['"]([^'"]+)['"]\s*\)/g)].map(match=>match[1]));}
function dependencyURL(value,from){
 if(value==='three')return '/vendor/build/three.module.js';
 if(value.startsWith('three/addons/'))return '/vendor/examples/jsm/'+value.slice('three/addons/'.length);
 if(value.startsWith('/')||value.startsWith('.'))return new URL(value,'http://127.0.0.1'+from).pathname;
 throw Error('Unbundled module dependency: '+value);
}
function glbJSON(file){
 const fd=fs.openSync(file,'r'),header=Buffer.alloc(20);
 try{fs.readSync(fd,header,0,20,0);assert.equal(header.toString('ascii',0,4),'glTF');assert.equal(header.readUInt32LE(4),2);assert.equal(header.readUInt32LE(16),0x4e4f534a);const length=header.readUInt32LE(12);assert.ok(length<=16*1024*1024,'Only bounded GLB metadata is inspected');const json=Buffer.alloc(length);fs.readSync(fd,json,0,length,20);return JSON.parse(json.toString('utf8'));}
 finally{fs.closeSync(fd)}
}

test('actual recovered custody matches every hash and closes active runtime resources on exact Three 0.180',()=>{
 const bundle=inspectRecoveredSource();
 assert.equal(bundle.report.manifestSHA256,'e266ecd91f86913be81a612c69b423c5666074ca4fe3630fc6a73e373dcff58d');
 assert.equal(bundle.report.sourceFileCount,98);assert.equal(bundle.report.sourceTotalBytes,103705168);assert.equal(bundle.manifest.three.version,'0.180.0');assert.equal(bundle.manifest.three.closure.length,11);
 for(const [resource,record]of bundle.routes){
  if(/\.(?:mjs|js)$/.test(resource)){
   const source=fs.readFileSync(record.file,'utf8');
   for(const imported of imports(source))assert.ok(bundle.routes.has(dependencyURL(imported,resource)),resource+' missing '+imported);
   if(!resource.startsWith('/vendor/'))for(const match of source.matchAll(/(?:fetch|\.loadAsync|\.load)\(\s*['"]([^'"]+)['"]/g))assert.ok(bundle.routes.has(dependencyURL(match[1],resource)),resource+' missing asset '+match[1]);
  }
 }
 for(const entry of bundle.manifest.runtime.entryPoints){
  const html=fs.readFileSync(bundle.routes.get('/'+entry).file,'utf8'),map=JSON.parse(/<script\s+type="importmap">([\s\S]*?)<\/script>/.exec(html)[1]);
  assert.equal(map.imports.three,'/vendor/build/three.module.js');assert.equal(map.imports['three/addons/'],'/vendor/examples/jsm/');
  for(const match of html.matchAll(/<(?:script|link|video|a)\b[^>]*(?:src|href)="([^"]+)"/g)){
   if(match[1]==='/section-lit.html')continue;
   assert.ok(bundle.routes.has(dependencyURL(match[1],'/'+entry)),entry+' missing '+match[1]);
  }
 }
 for(const record of bundle.records.values())if(record.path.endsWith('.glb')){
  const json=glbJSON(record.file);for(const item of [...json.buffers||[],...json.images||[]])assert.ok(item.uri===undefined||item.uri.startsWith('data:'),'External GLB URI: '+item.uri);
 }
 for(const [index,name]of bundle.manifest.canonicalProtected.paths.entries())assert.equal(sha(fs.readFileSync(path.join(root,name))),bundle.manifest.canonicalProtected.sha256[index]);
 assert.ok(!bundle.routes.has('/section-lit.html'));assert.ok(bundle.routes.has('/marketing-packages.md'));
});


test('startup refuses metadata changes while hashing the same descriptor even when bytes match',t=>{
 const f=fixture(t),file=path.join(f.source,www,'depth.glb'),initial=fs.statSync(file,{bigint:true}),read=fs.readSync;let changed=false;
 fs.readSync=function(fd,...args){
  const count=read.call(fs,fd,...args);
  if(!changed&&count>0&&fs.fstatSync(fd,{bigint:true}).ino===initial.ino){
   const stamp=fs.statSync(file);fs.utimesSync(file,stamp.atime, new Date(stamp.mtimeMs+5000));changed=true;
  }
  return count;
 };
 try{assert.throws(()=>inspectRecoveredSource(f.options),{code:'SOURCE_CHANGED'});}
 finally{fs.readSync=read;}
 assert.equal(changed,true);assert.equal(sha(fs.readFileSync(file)),sha(f.data.get(www+'/depth.glb')));
});

test('same-size byte edits with an exactly restored mtime remain refused by descriptor ctime',async t=>{
 const f=fixture(t),file=path.join(f.source,www,'depth.mjs'),seconds=1600000000;
 fs.utimesSync(file,seconds,seconds);const before=fs.statSync(file,{bigint:true}),port=await start(f),bytes=fs.readFileSync(file);
 bytes[0]^=1;fs.writeFileSync(file,bytes);fs.utimesSync(file,seconds,seconds);
 const after=fs.statSync(file,{bigint:true});
 assert.equal(after.size,before.size);assert.equal(after.mtimeNs,before.mtimeNs);assert.notEqual(after.ctimeNs,before.ctimeNs);
 assert.equal((await request(port,'/depth.mjs')).status,409);
});

test('an atomically replaced file with identical bytes and mtime is refused by inode identity',async t=>{
 const f=fixture(t),file=path.join(f.source,www,'depth.glb'),seconds=1600000000;
 fs.utimesSync(file,seconds,seconds);const before=fs.statSync(file,{bigint:true}),port=await start(f),replacement=file+'.replacement';
 fs.writeFileSync(replacement,f.data.get(www+'/depth.glb'));fs.utimesSync(replacement,seconds,seconds);fs.renameSync(replacement,file);
 const after=fs.statSync(file,{bigint:true});assert.notEqual(after.ino,before.ino);assert.equal(after.mtimeNs,before.mtimeNs);
 assert.equal((await request(port,'/depth.glb')).status,409);
});

test('descriptor nanosecond ctime changes are rejected without converting through Number milliseconds',async t=>{
 const f=fixture(t),file=path.join(f.source,www,'depth.glb'),inode=fs.statSync(file,{bigint:true}).ino,port=await start(f),original=fs.fstatSync;
 fs.fstatSync=function(fd,options){const stat=original.call(fs,fd,options);if(options?.bigint&&stat.ino===inode)stat.ctimeNs+=1n;return stat};
 try{assert.equal((await request(port,'/depth.glb')).status,409);}
 finally{fs.fstatSync=original;}
});

test('synthetic Number timestamp rounding alone cannot reject unchanged exact descriptor stamps',async t=>{
 const f=fixture(t),file=path.join(f.source,www,'depth.glb'),inode=fs.statSync(file).ino,port=await start(f),original=fs.fstatSync;
 fs.fstatSync=function(fd,options){const stat=original.call(fs,fd,options);if(!options?.bigint&&stat.ino===inode)stat.ctimeMs+=0.000244140625;return stat};
 try{const result=await request(port,'/depth.glb');assert.equal(result.status,200);assert.deepEqual(result.body,f.data.get(www+'/depth.glb'));}
 finally{fs.fstatSync=original;}
});
