import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root='/Users/phill-mac/Documents/Codex/Coastal-Assistance-20261003',review=path.join(root,'work/coastal-proof-review'),www=path.join(review,'www');
const aliases={'/assets/SheenChair.glb':root+'/work/free-source-kit/SheenChair.glb','/assets/SheenWoodLeatherSofa.glb':root+'/work/free-source-kit/SheenWoodLeatherSofa.glb','/assets/daylight.hdr':root+'/models/coastal/coastal-daylight.hdr','/intent.md':root+'/intent.md','/plan.md':root+'/plan.md','/linear-backlog.csv':root+'/linear-backlog.csv'};
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.glb':'model/gltf-binary','.hdr':'application/octet-stream','.md':'text/plain;charset=utf-8','.csv':'text/csv;charset=utf-8'};
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const host='127.0.0.1',port=8890;
const server=http.createServer((req,res)=>{
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
 try{
 const request=new URL(req.url,'http://'+host+':'+port),name=decodeURIComponent(request.pathname);
 if(name==='/api/status'){
 const status=JSON.parse(fs.readFileSync(review+'/status.json','utf8')),sources=['index.html','review.mjs','review.css'].map(n=>fs.readFileSync(www+'/'+n));status.revision=hash(Buffer.concat([...sources,Buffer.from(JSON.stringify(status))]));
 res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:JSON.stringify(status));return;
 }
 let file=aliases[name];if(!file){file=path.resolve(www,'.'+(name==='/'?'/index.html':name));if(!file.startsWith(www+path.sep)){res.writeHead(403);res.end();return;}}
 if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':fs.statSync(file).size,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
 if(req.method==='HEAD'){res.end();return;}fs.createReadStream(file).pipe(res);
 }catch(error){res.writeHead(500,{'Content-Type':'text/plain'});res.end('Local review request failed.');}
});
server.listen(port,host,()=>console.log('Private Coastal source review ready http://'+host+':'+port));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)));
