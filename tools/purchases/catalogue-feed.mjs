import fs from 'node:fs';
import {referenceSources,observedAvailability,projectCatalogue,validateCatalogue} from './catalogue-policy.mjs';
const base=JSON.parse(fs.readFileSync(new URL('./catalogue.json',import.meta.url),'utf8'));
const extra=[
 ['ccw-totalcheck','Delmhorst TotalCheck 3 in 1','Moisture meter'],
 ['ccw-techcheck','Delmhorst TechCheck Plus 2 in 1','Moisture meter'],
 ['ccw-probe','Delmhorst 21-E Deep Wall Probe','Probe'],
 ['ccw-decon30','Benefect Decon 30','Cleaning chemical'],
 ['ccw-botanical','Benefect Botanical Disinfectant','Cleaning chemical'],
 ['ccw-atomic','Benefect Atomic Fire & Soot Degreaser','Cleaning chemical']
];
const freeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value)}return value;};
export const snapshot=freeze(validateCatalogue({...base,version:'coastal-catalogue-3',products:[...base.products,...extra.map(([id,name,category])=>({id,name,category,vendor:'Carpet Cleaners Warehouse',tags:[category.toLowerCase()],source:{url:referenceSources[id],status:'inherited-reference',retrievedAt:null,freshness:'Current official listing has not yet been checked.'},price:null,currency:null,availability:null,suitability:'Specifications, SDS and job-specific suitability require verification.'}))]}));
const BODY_LIMIT=1048576;
const fail=code=>{throw Object.assign(new Error(code),{code});};
const safeErrors=new Set(['REDIRECT_REJECTED','RESPONSE_TOO_LARGE','INVALID_PRODUCT','INVALID_JSON','INVALID_CONTENT_TYPE','FEED_TIMEOUT']);

async function responseText(response){
 const length=response.headers?.get?.('content-length');
 if(length!==null&&length!==undefined&&/^\d+$/.test(length)&&Number(length)>BODY_LIMIT)fail('RESPONSE_TOO_LARGE');
 if(response.body?.getReader){
  const reader=response.body.getReader(),chunks=[];let size=0;
  try{
   while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>BODY_LIMIT)fail('RESPONSE_TOO_LARGE');chunks.push(Buffer.from(value));}
   return Buffer.concat(chunks,size).toString('utf8');
  }catch(error){await reader.cancel().catch(()=>{});throw error;}finally{reader.releaseLock();}
 }
 const value=await response.text();
 if(typeof value!=='string')fail('INVALID_JSON');
 if(Buffer.byteLength(value)>BODY_LIMIT)fail('RESPONSE_TOO_LARGE');
 return value;
}

function variantsFromFeed(value){
 if(!Array.isArray(value)||value.length<1||value.length>100)fail('INVALID_PRODUCT');
 const seen=new Set();
 return value.map(variant=>{
  if(!variant||typeof variant!=='object'||Array.isArray(variant))fail('INVALID_PRODUCT');
  const id=typeof variant.id==='string'?variant.id:Number.isSafeInteger(variant.id)&&variant.id>0?String(variant.id):null;
  if(id===null||!/^[1-9]\d{0,19}$/.test(id)||seen.has(id)||typeof variant.title!=='string'||!variant.title.trim()||variant.title.length>120)fail('INVALID_PRODUCT');
  seen.add(id);
  return {id,title:variant.title,priceMinor:Number.isSafeInteger(variant.price)&&variant.price>=0?variant.price:null,available:typeof variant.available==='boolean'?variant.available:null};
 });
}

export async function refreshCatalogue(fetcher=fetch,{now=Date.now,timeoutMs=12000}={}){
 if(typeof fetcher!=='function'||typeof now!=='function'||!Number.isSafeInteger(timeoutMs)||timeoutMs<1||timeoutMs>12000)fail('INVALID_REFRESH_OPTIONS');
 const products=await Promise.all(snapshot.products.map(async original=>{
  const product=structuredClone(original),url=referenceSources[product.id]+'.js',attemptedAt=new Date(now()).toISOString(),controller=new AbortController();
  product.price=null;product.currency=null;product.availability=null;
  let timer,pendingResponse;
  try{
   const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>{reject(Object.assign(new Error('FEED_TIMEOUT'),{code:'FEED_TIMEOUT'}));controller.abort();},timeoutMs);});
   const value=await Promise.race([deadline,(async()=>{
    const response=await fetcher(url,{signal:controller.signal,redirect:'error',headers:{Accept:'application/json'}});pendingResponse=response;
    if(response.redirected===true||(response.url&&response.url!==url))fail('REDIRECT_REJECTED');
    if(response.ok!==true)fail(Number.isSafeInteger(response.status)&&response.status>=100&&response.status<=599?'HTTP_'+response.status:'HTTP_ERROR');
    const contentType=response.headers?.get?.('content-type');
    if(contentType&&!/^(?:application\/(?:json|javascript)|text\/javascript)(?:\s*;|\s*$)/i.test(contentType))fail('INVALID_CONTENT_TYPE');
    let value;try{value=JSON.parse(await responseText(response));}catch(error){if(error.code)throw error;fail('INVALID_JSON');}
    if(!value||typeof value!=='object'||Array.isArray(value)||value.handle!==new URL(url).pathname.split('/').pop().slice(0,-3)||typeof value.title!=='string'||!value.title.trim()||value.title.length>240)fail('INVALID_PRODUCT');
    return {title:value.title,variants:variantsFromFeed(value.variants)};
   })()]);
   const retrievedAt=new Date(now()).toISOString();
   product.name=value.title;product.variants=value.variants;product.availability=observedAvailability(value.variants);
   product.source={...product.source,status:'official-feed-retrieved',retrievedAt,lastAttemptAt:attemptedAt,endpoint:url,freshness:'Official feed retrieved at the stated time; confirm the selected variant and current stock on the official page.',currencyStatus:'Feed has no verified currency contract. Display amounts only on the official product page.'};
  }catch(error){
   controller.abort();
   if(pendingResponse?.body&&!pendingResponse.body.locked&&typeof pendingResponse.body.cancel==='function')pendingResponse.body.cancel().catch(()=>{});
   const code=typeof error?.code==='string'&&(safeErrors.has(error.code)||/^HTTP_\d{3}$/.test(error.code)||error.code==='HTTP_ERROR')?error.code:'FEED_UNAVAILABLE';
   product.source={...product.source,status:'feed-unavailable',retrievedAt:null,lastAttemptAt:attemptedAt,endpoint:url,error:code,freshness:'Unverified reference; use the official product page.'};
  }finally{clearTimeout(timer);}
  return product;
 }));
 const current=now();
 return projectCatalogue({...snapshot,reviewedAt:new Date(current).toISOString(),products},current);
}
