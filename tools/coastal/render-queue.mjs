import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const host='192.168.2.38',peer='192.168.2.21',port=8899;
const dir=path.join(root,'work/render-queue');fs.mkdirSync(dir,{recursive:true});
const config=path.join(dir,'private-config.json');
const token=fs.existsSync(config)?JSON.parse(fs.readFileSync(config)).token:crypto.randomBytes(24).toString('hex');
fs.writeFileSync(config,JSON.stringify({host,peer,port,token}));
const inputs=['models/coastal/coastal-pavilion-master.blend','tools/coastal/render-study.py'];
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
let candidate='',stable=0,job=null;
function poll(){
 try{
 if(fs.statSync(path.join(root,inputs[0])).size>128*1024*1024)throw Error('Input exceeds 128 MiB cap');
 const hashes=inputs.map(p=>sha(path.join(root,p))),id=crypto.createHash('sha256').update(hashes.join(':')).digest('hex');
 if(candidate!==id){candidate=id;stable=1;return}if(++stable<2||job?.id===id)return;
 const dest=path.join(dir,'jobs',id);fs.mkdirSync(dest,{recursive:true});
 fs.copyFileSync(path.join(root,inputs[0]),path.join(dest,'input.blend'));
 if(sha(path.join(dest,'input.blend'))!==hashes[0])throw Error('Input changed while snapshotting');
 job={id,inputSha256:hashes[0],processorSha256:hashes[1],createdAt:new Date().toISOString(),scope:'Private local offline render; no publishing or spend',bytes:fs.statSync(path.join(dest,'input.blend')).size};
 fs.writeFileSync(path.join(dir,'latest-job.json'),JSON.stringify(job,null,2));
 console.log('Queued',id);
 }catch(e){console.error('Render queue:',e.message)}
}
poll();const timer=setInterval(poll,15000);
const server=http.createServer((q,r)=>{
 if(q.socket.remoteAddress?.replace(/^::ffff:/,'')!==peer||q.headers.host!==host+':'+port){r.writeHead(403);return r.end()}
 if(!['GET','HEAD'].includes(q.method)){r.writeHead(405);return r.end()}
 const prefix='/'+token;
 const json=value=>{r.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});r.end(q.method==='HEAD'?'':JSON.stringify(value))};
 if(q.url===prefix+'/job')return json({heartbeat:new Date().toISOString(),job});
 const match=new RegExp('^'+prefix+'/input/([a-f0-9]{64})$').exec(q.url);
 if(!match||match[1]!==job?.id){r.writeHead(404);return r.end()}
 const file=path.join(dir,'jobs',job.id,'input.blend');
 r.writeHead(200,{'Content-Type':'application/octet-stream','Content-Length':job.bytes,'Cache-Control':'no-store'});
 if(q.method==='HEAD')return r.end();
 const stream=fs.createReadStream(file);r.on('close',()=>stream.destroy());stream.on('error',()=>r.destroy());stream.pipe(r);
});
server.listen(port,host,()=>console.log('Private render queue',host+':'+port));
process.on('SIGINT',()=>{clearInterval(timer);server.close()});

