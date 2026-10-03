import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath}from'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
export const ROLES={visual:'qwen/qwen3.8-27b:free',code:'qwen/qwen3.8-27b:free',audit:'nvidia/nemotron-3.5-lightning:free'};
export function assertFree(m,images=false){
 if(!m||!m.id?.endsWith(':free'))throw Error('An explicit :free model is required.');
 if(!m.pricing||!Object.hasOwn(m.pricing,'prompt')||!Object.hasOwn(m.pricing,'completion'))throw Error('Price metadata is incomplete.');
 for(const value of Object.values(m.pricing)){if(value===null||value===''||!Number.isFinite(Number(value))||Number(value)!==0)throw Error('Non-zero or unknown pricing refused.');}
 if(images&&!m.architecture?.input_modalities?.includes('image'))throw Error('Model has no image input.');
 return m;
}
export function payload(model,text,images=[]){
 if(text.length>12000)throw Error('Prompt exceeds the 12,000 character task budget.');
 if(images.length>2)throw Error('At most two review images.');
 return{model,max_tokens:2048,temperature:.2,provider:{allow_fallbacks:false,require_parameters:true,max_price:{prompt:0,completion:0,request:0,image:0}},messages:[
 {role:'system',content:'You assist the NRPG Australian Coastal Pavilion production. Be precise about Blender 4.5 and glTF. Inspect geometry, materials, daylight, composition and navigation. Return concrete defects with proposed corrections. Do not call a prototype finished. Do not invent measurements, brand identities, live events or asset licences. Never output credentials. Work in bounded steps. You have no authority to execute code, buy, publish or deploy.'},
 {role:'user',content:[{type:'text',text},...images.map(url=>({type:'image_url',image_url:{url}}))]}]};
}
async function getCatalogue(){
 const r=await fetch('https://openrouter.ai/api/v1/models',{signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw Error('Catalogue unavailable: '+r.status);return(await r.json()).data;
}
async function main(){
 const args=process.argv.slice(2),val=k=>{const i=args.indexOf(k);return i<0?null:args[i+1]};
 if(args.includes('--discover')){
 const all=await getCatalogue();console.log(JSON.stringify(Object.fromEntries(Object.entries(ROLES).map(([role,id])=>{const m=all.find(m=>m.id===id);try{assertFree(m,role==='visual');return[role,{id,status:'public endpoint listed at zero price'}]}catch(e){return[role,{id,status:e.message}]}})),null,2));return}
 const role=val('--role')||'visual';if(!ROLES[role])throw Error('Unknown role');
 const input=val('--input');if(!input)throw Error('Supply --input with one task file.');
 const text=fs.readFileSync(input,'utf8');
 const images=args.reduce((a,x,i)=>x==='--image'?[...a,args[i+1]]:a,[]).map(fn=>{
 const bytes=fs.readFileSync(fn);if(bytes.length>3*1024*1024)throw Error('Image exceeds 3 MiB.');
 const ext=path.extname(fn).toLowerCase();if(!['.png','.jpg','.jpeg'].includes(ext))throw Error('PNG/JPEG image required.');
 return'data:image/'+(ext==='.png'?'png':'jpeg')+';base64,'+bytes.toString('base64')});
 const local=args.includes('--local');
 const model=local?'qwen3-coder:30b':ROLES[role];
 const body=payload(model,text,images);
 if(local&&images.length)throw Error('The installed local coder has text input only.');
 if(!local&&!process.env.OPENROUTER_API_KEY_VISUALS)throw Error('OpenRouter activation pending: OPENROUTER_API_KEY_VISUALS is not configured. No inference request made.');
 const stateDir=path.join(ROOT,'.coastal-model-cache');fs.mkdirSync(stateDir,{recursive:true});
 const digest=crypto.createHash('sha256').update(JSON.stringify({local,body})).digest('hex'),cached=path.join(stateDir,digest+'.json');
 if(fs.existsSync(cached)){console.log(fs.readFileSync(cached,'utf8'));return}
 const lock=path.join(stateDir,'request.lock');let fd;try{fd=fs.openSync(lock,'wx')}catch{throw Error('One model request is already running. No parallel fan-out.')}
 try{
 const stateFile=path.join(stateDir,'usage.json'),day=new Date().toISOString().slice(0,10);
 let state=fs.existsSync(stateFile)?JSON.parse(fs.readFileSync(stateFile,'utf8')):{day,requests:0};
 if(state.day!==day)state={day,requests:0};
 if(state.requests>=12)throw Error('Daily review budget of 12 requests reached.');
 if(!local){const all=await getCatalogue();assertFree(all.find(m=>m.id===model),images.length>0)}
 state.requests++;fs.writeFileSync(stateFile,JSON.stringify(state));
 const url=local?'http://127.0.0.1:11434/api/chat':'https://openrouter.ai/api/v1/chat/completions';
 const headers=local?{'Content-Type':'application/json'}:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.OPENROUTER_API_KEY_VISUALS};
 const reqBody=local?{model,messages:body.messages.map(m=>({role:m.role,content:typeof m.content==='string'?m.content:m.content[0].text})),stream:false,keep_alive:0,options:{num_predict:512,num_ctx:4096,num_thread:6,num_gpu:0,temperature:.2}}:body;
 const started=Date.now(),response=await fetch(url,{method:'POST',headers,body:JSON.stringify(reqBody),signal:AbortSignal.timeout(local?300000:90000)});
 if(!response.ok)throw Error('Model request failed with status '+response.status+'. No automatic retry or paid fallback.');
 const data=await response.json();if(data.error)throw Error('Model reported an error. No retry.');
 const content=local?data.message?.content:data.choices?.[0]?.message?.content;
 if(typeof content!=='string'||!content.trim())throw Error('No usable review response.');
 const result={model,mode:local?'local Ollama':'zero-priced OpenRouter route',latencyMs:Date.now()-started,usage:data.usage||null,content,executed:false};
 fs.writeFileSync(cached,JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
 }finally{fs.closeSync(fd);fs.unlinkSync(lock)}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{console.error(e.message);process.exitCode=1});
