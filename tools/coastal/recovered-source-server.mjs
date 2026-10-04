#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

export const RECOVERY_PREFIX='sources/mini-recovery/20261004';
export const DEFAULT_MANIFEST=RECOVERY_PREFIX+'/manifest.json';
const repositoryDefault=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const error=code=>Object.assign(new Error(code),{code});
const fail=code=>{throw error(code)};
const relative=value=>typeof value==='string'&&value.length>0&&value.length<1024&&!value.startsWith('/')&&!/[\\\x00-\x1f\x7f]/.test(value)&&value.split('/').every(part=>part!==''&&part!=='.'&&part!=='..');
const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.hdr':'image/vnd.radiance','.glb':'model/gltf-binary','.webm':'video/webm','.mp4':'video/mp4','.ogg':'audio/ogg','.md':'text/markdown; charset=utf-8'};
const isPublic=name=>(path.extname(name)!=='.md'&&Object.hasOwn(types,path.extname(name)))||name==='vendor/LICENSE'||name==='marketing-packages.md';

function regularFile(root,relativePath){
 if(!relative(relativePath))fail('UNSAFE_PATH');
 let cursor=root;
 for(const component of relativePath.split('/')){
  cursor=path.join(cursor,component);
  const stat=fs.lstatSync(cursor);
  if(stat.isSymbolicLink())fail('SYMLINK_REFUSED');
 }
 if(!fs.statSync(cursor).isFile())fail('REGULAR_FILE_REQUIRED');
 return cursor;
}

function fingerprint(stat){return [stat.dev,stat.ino,stat.size,stat.mtimeNs,stat.ctimeNs].join(':')}
function verifiedFile(file){
 const fd=fs.openSync(file,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW),hash=createHash('sha256'),buffer=Buffer.allocUnsafe(1024*1024);
 try{
  const before=fs.fstatSync(fd,{bigint:true});
  if(!before.isFile())fail('REGULAR_FILE_REQUIRED');
  let count;while((count=fs.readSync(fd,buffer,0,buffer.length,null))>0)hash.update(buffer.subarray(0,count));
  const after=fs.fstatSync(fd,{bigint:true});
  if(fingerprint(before)!==fingerprint(after))fail('SOURCE_CHANGED');
  return {sha256:hash.digest('hex'),size:after.size,fingerprint:fingerprint(after)};
 }finally{fs.closeSync(fd)}
}
function hashFile(file){return verifiedFile(file).sha256}
// No recovered source file is changed, remapped into the default hall, or executed here.
export function inspectRecoveredSource({repositoryRoot=repositoryDefault,manifestPath=DEFAULT_MANIFEST}={}){
 const root=fs.realpathSync(repositoryRoot);
 if(!relative(manifestPath)||!manifestPath.startsWith(RECOVERY_PREFIX+'/'))fail('UNSAFE_MANIFEST');
 const manifestFile=regularFile(root,manifestPath);
 if(fs.statSync(manifestFile).size>4*1024*1024)fail('MANIFEST_TOO_LARGE');
 let manifest;try{manifest=JSON.parse(fs.readFileSync(manifestFile,'utf8'))}catch{fail('INVALID_MANIFEST')}
 if(!object(manifest)||manifest.schema!=='coastal-mini-source-custody-v1'||manifest.targetPrefix!==RECOVERY_PREFIX||!Array.isArray(manifest.files)||manifest.files.length<1||manifest.files.length>5000||manifest.sourceFileCount!==manifest.files.length||!object(manifest.runtime)||!relative(manifest.runtime.wwwPath)||!Array.isArray(manifest.runtime.entryPoints)||manifest.runtime.entryPoints.length!==4||!object(manifest.runtime.assetAliases))fail('INVALID_MANIFEST');
 const required=['depth.html','games.html','hazard-room.html','booth-builder.html'];
 if(required.some(entry=>!manifest.runtime.entryPoints.includes(entry))||new Set(manifest.runtime.entryPoints).size!==4)fail('INVALID_ENTRY_POINTS');
 const records=new Map(),routes=new Map();let totalBytes=0;
 for(const record of manifest.files){
  if(!object(record)||!relative(record.path)||records.has(record.path)||!Number.isSafeInteger(record.bytes)||record.bytes<0||typeof record.sha256!=='string'||!/^[a-f0-9]{64}$/.test(record.sha256))fail('INVALID_FILE_RECORD');
  const relativePath=RECOVERY_PREFIX+'/'+record.path,file=regularFile(root,relativePath),verified=verifiedFile(file);
  if(verified.size!==BigInt(record.bytes)||verified.sha256!==record.sha256)fail('SOURCE_HASH_MISMATCH');
  records.set(record.path,{...record,file,relativePath,fingerprint:verified.fingerprint});totalBytes+=record.bytes;
 }
 if(!Number.isSafeInteger(totalBytes)||totalBytes!==manifest.sourceTotalBytes)fail('SOURCE_SIZE_MISMATCH');
 const www=manifest.runtime.wwwPath+'/';
 if(!object(manifest.three)||manifest.three.version!=='0.180.0'||!Array.isArray(manifest.three.closure)||manifest.three.closure.length!==11||new Set(manifest.three.closure.map(record=>record.path)).size!==11)fail('THREE_VERSION_MISMATCH');
 for(const dependency of manifest.three.closure){
  const record=records.get(dependency.path);
  if(!record||!dependency.path.startsWith(www+'vendor/')||record.bytes!==dependency.bytes||record.sha256!==dependency.sha256)fail('THREE_CLOSURE_MISMATCH');
 }
 const packageRecord=records.get(www+'vendor/package.json');
 if(!packageRecord||JSON.parse(fs.readFileSync(packageRecord.file,'utf8')).version!=='0.180.0')fail('THREE_VERSION_MISMATCH');
 for(const [name,record]of records){
  if(!name.startsWith(www))continue;
  const resource=name.slice(www.length);
  if(resource.split('/').some(component=>component.startsWith('.'))||!isPublic(resource))continue;
  routes.set('/'+resource,record);
 }
 for(const [alias,target]of Object.entries(manifest.runtime.assetAliases)){
  if(typeof alias!=='string'||!alias.startsWith('/assets/')||!relative(alias.slice(1))||alias.includes('?')||alias.includes('#')||alias.includes('%')||!relative(target)||!records.has(target)||!['.hdr','.glb'].includes(path.extname(target))||routes.has(alias))fail('INVALID_ASSET_ALIAS');
  routes.set(alias,records.get(target));
 }
 for(const entry of required)if(!routes.has('/'+entry))fail('ENTRY_POINT_UNAVAILABLE');
 routes.set('/',routes.get('/depth.html'));
 const report={schema:'coastal-recovered-preview-v1',sourceFileCount:records.size,sourceTotalBytes:totalBytes,publicResourceCount:routes.size-1,entryPoint:'/depth.html',entryPoints:required.map(entry=>'/'+entry),manifestSHA256:hashFile(manifestFile),custodyVerified:true,canonicalSceneChanged:false};
 return {root,manifest,records,routes,report};
}

function requestPath(value){
 if(typeof value!=='string'||value.length>4096||!value.startsWith('/')||value.startsWith('//')||/[\\#\x00-\x1f\x7f]/.test(value))fail('INVALID_REQUEST_PATH');
 const raw=value.split('?')[0];
 if(/%(?:2f|5c|00)/i.test(raw))fail('INVALID_REQUEST_PATH');
 let decoded;try{decoded=decodeURIComponent(raw)}catch{fail('INVALID_REQUEST_PATH')}
 if(/[\\%\x00-\x1f\x7f]/.test(decoded)||decoded.split('/').slice(1).some(part=>part==='.'||part==='..'||(part===''&&decoded!=='/')))fail('INVALID_REQUEST_PATH');
 return decoded;
}

export function byteRange(header,size){
 if(header===undefined)return null;
 if(typeof header!=='string'||size===0)fail('INVALID_RANGE');
 const match=/^bytes=(\d*)-(\d*)$/.exec(header);
 if(!match||(!match[1]&&!match[2]))fail('INVALID_RANGE');
 let start,end;
 if(match[1]){start=Number(match[1]);end=match[2]?Number(match[2]):size-1;}
 else{const suffix=Number(match[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)fail('INVALID_RANGE');start=Math.max(0,size-suffix);end=size-1;}
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start)fail('INVALID_RANGE');
 return {start,end:Math.min(end,size-1)};
}

function reply(request,response,status,code,extra={}){
 const body=Buffer.from(JSON.stringify({error:code}));
 response.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Content-Length':body.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra});
 response.end(request.method==='HEAD'?undefined:body);
}

export function createRecoveredSourceServer(options={}){
 const bundle=inspectRecoveredSource(options);
 const server=http.createServer((request,response)=>{
  const address=server.address();
  if(!address||request.headers.host!=='127.0.0.1:'+address.port){request.resume();return reply(request,response,403,'HOST_REJECTED')}
  if(!['GET','HEAD'].includes(request.method)){request.resume();return reply(request,response,405,'METHOD_REJECTED',{Allow:'GET, HEAD'})}
  let pathname;try{pathname=requestPath(request.url)}catch{return reply(request,response,400,'INVALID_REQUEST_PATH')}
  const record=bundle.routes.get(pathname);
  if(!record)return reply(request,response,404,'RESOURCE_NOT_ALLOWED');
  let fd;
  try{
   const file=regularFile(bundle.root,record.relativePath);
   fd=fs.openSync(file,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW);
   const stat=fs.fstatSync(fd,{bigint:true});
   if(!stat.isFile()||fingerprint(stat)!==record.fingerprint)fail('SOURCE_CHANGED');
  }catch(failure){if(fd!==undefined)fs.closeSync(fd);return reply(request,response,failure.code==='SOURCE_CHANGED'?409:403,'SOURCE_UNAVAILABLE')}
  const etag='"sha256-'+record.sha256+'"';
  let range;
  try{range=byteRange(request.headers['if-range']&&request.headers['if-range']!==etag?undefined:request.headers.range,record.bytes)}
  catch{fs.closeSync(fd);return reply(request,response,416,'INVALID_RANGE',{'Content-Range':'bytes */'+record.bytes})}
  const start=range?.start??0,end=range?.end??record.bytes-1;
  const headers={'Content-Type':types[path.extname(record.path)]||'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Accept-Ranges':'bytes',ETag:etag,'Content-Length':range?end-start+1:record.bytes};
  if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+record.bytes;
  response.writeHead(range?206:200,headers);
  if(request.method==='HEAD'||record.bytes===0){fs.closeSync(fd);return response.end()}
  const stream=fs.createReadStream(record.file,{fd,autoClose:true,start,end});
  response.once('close',()=>stream.destroy());stream.on('error',failure=>response.destroy(failure));stream.pipe(response);
 });
 server.headersTimeout=10000;server.requestTimeout=15000;server.keepAliveTimeout=2000;
 return {server,report:bundle.report};
}

function main(){
 const args=process.argv.slice(2),options={};let check=false,port=8897;
 while(args.length){
  const argument=args.shift();
  if(argument==='--check')check=true;
  else if(argument==='--manifest'){options.manifestPath=args.shift();if(!options.manifestPath)fail('INVALID_ARGUMENTS')}
  else if(argument==='--port'){port=Number(args.shift());if(!Number.isSafeInteger(port)||port<1||port>65535)fail('INVALID_PORT')}
  else fail('INVALID_ARGUMENTS');
 }
 if(check){console.log(JSON.stringify(inspectRecoveredSource(options).report,null,2));return}
 const {server}=createRecoveredSourceServer(options);
 server.on('error',failure=>{console.error(failure.code||'PREVIEW_SERVER_FAILED');process.exitCode=1});
 server.listen(port,'127.0.0.1',()=>console.log('Recovered Mini candidate http://127.0.0.1:'+port+'/depth.html'));
 for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))try{main()}catch(failure){console.error(failure.code||'RECOVERY_PREVIEW_FAILED');process.exitCode=1}
