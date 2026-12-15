import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {snapshot,refreshCatalogue} from '../purchases/catalogue-feed.mjs';
import {projectCatalogue} from '../purchases/catalogue-policy.mjs';
import {createFloorBakeInspector} from './floor-bake-status.mjs';
import {createExecutor,tools} from '../purchases/purchase-cli.mjs';
import {createCcwLive} from './ccw-live.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const floorStatus=createFloorBakeInspector(root);
const ccwLive=createCcwLive(process.env.COASTAL_CCW_ORIGIN?{origin:process.env.COASTAL_CCW_ORIGIN}:{});
// COASTAL_PORT=0 asks the system for a free port; the real port is known once listening.
let port=Number(process.env.COASTAL_PORT??8896),origin='http://127.0.0.1:'+port;
const receiptDirectory=process.env.COASTAL_CATALOGUE_RECEIPT_DIR||path.join(root,'work/catalogue');
let catalogue=snapshot,refreshing=null;
const refresh=()=>refreshing??=(refreshCatalogue().then(c=>{
 catalogue=c;
 // Runtime observations do not silently overwrite a reviewed source receipt.
 try{fs.mkdirSync(receiptDirectory,{recursive:true});fs.writeFileSync(path.join(receiptDirectory,'latest.json'),JSON.stringify(c,null,2));}catch{console.warn('Catalogue receipt could not be saved; read-only responses remain available.');}
 console.log('Catalogue checked:',c.freshness.checked+'/'+c.products.length);
}).catch(()=>{catalogue=projectCatalogue(snapshot);console.warn('Catalogue refresh unavailable; official references remain unverified.');}).finally(()=>refreshing=null));
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.mp4':'video/mp4','.webm':'video/webm'};
const json=(r,status,data)=>{r.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});r.end(JSON.stringify(data));};
const server=http.createServer(async(q,r)=>{
 if(q.headers.host!=='127.0.0.1:'+port){r.writeHead(403);return r.end();}
 let url;try{url=new URL(q.url,origin);}catch{return json(r,400,{error:'BAD_URL'});}
 let pathname=url.pathname.replace(/^\/(trade-hall|hall\/view)(?=\/)/,'');
 if(pathname==='/api/visual-status'&&q.method==='GET')return json(r,200,{floorBake:floorStatus()});
 if(pathname==='/api/catalogue'&&q.method==='GET')return json(r,200,{...projectCatalogue(catalogue),refreshing:!!refreshing});
 if(pathname==='/api/ccw-live'&&q.method==='GET')return json(r,200,await ccwLive((url.searchParams.get('handles')||'').split(',').filter(Boolean)));
 if(pathname==='/api/tool-definitions'&&q.method==='GET')return json(r,200,{tools});
 if(pathname==='/api/tools'&&q.method==='POST'){
  if(q.headers.origin!==origin||!/^application\/json/.test(q.headers['content-type']||''))return json(r,403,{ok:false,error:{code:'ORIGIN_REJECTED'}});
  let raw='',tooLarge=false;for await(const chunk of q){raw+=chunk;if(Buffer.byteLength(raw)>65536){tooLarge=true;break;}}
  if(tooLarge)return json(r,413,{ok:false,error:{code:'REQUEST_TOO_LARGE'}});
  try{return json(r,200,createExecutor(catalogue)(JSON.parse(raw)));}catch(e){return json(r,400,{ok:false,error:{code:e.code||'INVALID_ARGUMENTS'}});}
 }
 if(!['GET','HEAD'].includes(q.method)){r.writeHead(405);return r.end();}
 if(pathname==='/')pathname='/coastal-expo.html';
 if(!/^\/(coastal-expo\.html|index\.html|tools\/purchases\/source-format\.mjs|tools\/coastal\/(expo\.mjs|expo-atrium\.mjs|expo-atrium-plan\.mjs|expo\.css|hall-music\.mjs|hall-music\.css|expo-population\.mjs|boulevard\.mjs|booth-fitout\.candidate\.mjs|expo-lighting\.mjs|expo-commercial\.mjs|expo-commercial\.css|expo-advice\.mjs|expo-advice\.css|psychro\.mjs|units\.mjs|drying-lab\.mjs|equipment-specs\.json|ccw-range\.mjs|ccw-range\.json|industry-calendar\.mjs|industry-calendar\.json)|models\/coastal\/[a-z0-9.-]+|models\/(tech|rep|pm|idle_m|idle_f|talk|dehu|mover|plant|tree)(_[0-2])?\.(json|jpg)|media\/[a-z0-9-]+\.mp4|media\/ash-and-timber\/(know-our-name|smoke-black-sky)\.(mp4|webm)|logos\/[a-z0-9-]+\.png)$/.test(pathname)){r.writeHead(404);return r.end();}
 const file=path.join(root,pathname);let stat;try{stat=fs.statSync(file);}catch{r.writeHead(404);return r.end();}
 const headers={'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'};
 let start=0,end=stat.size-1,status=200;
 if(q.headers.range){const m=/^bytes=(\d+)-(\d*)$/.exec(q.headers.range);if(!m){r.writeHead(416);return r.end();}start=Number(m[1]);end=m[2]?Math.min(Number(m[2]),end):end;if(start>end){r.writeHead(416,{'Content-Range':'bytes */'+stat.size});return r.end();}status=206;headers['Content-Range']='bytes '+start+'-'+end+'/'+stat.size;}
 headers['Content-Length']=end-start+1;r.writeHead(status,headers);if(q.method==='HEAD')return r.end();const stream=fs.createReadStream(file,{start,end});r.once('close',()=>stream.destroy());stream.on('error',e=>r.destroy(e));stream.pipe(r);
});
server.listen(port,'127.0.0.1',()=>{port=server.address().port;origin='http://127.0.0.1:'+port;console.log('Coastal Expo '+origin+'/trade-hall/');refresh();});
const timer=setInterval(refresh,15*60*1000);timer.unref();
process.on('SIGINT',()=>server.close(()=>process.exit(0)));
