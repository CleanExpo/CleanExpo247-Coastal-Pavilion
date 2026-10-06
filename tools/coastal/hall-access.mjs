import {createHmac,timingSafeEqual} from 'node:crypto';
import {next} from '@vercel/functions';
// Owner-mandated exclusion; no environment setting can disable this policy.
export const EXCLUDED_BUSINESS=Object.freeze({name:'Coach8 Pty Ltd',abn:'62664157573',domain:'coach8.com.au'});
const name=value=>typeof value==='string'?value.toLowerCase().replace(/[^a-z0-9]/g,''):'';
export function isExcludedBusiness(identity){
 if(!identity||typeof identity!=='object')return false;
 const abn=typeof identity.abn==='string'?identity.abn.replace(/\s/g,''):'';
 const names=[identity.businessName,identity.tradingName].map(name);
 const email=typeof identity.email==='string'?identity.email.trim().toLowerCase():'';
 const domain=email.split('@').length===2?email.split('@')[1]:'';
 return abn===EXCLUDED_BUSINESS.abn||names.some(n=>n==='coach8'||n==='coach8ptyltd')||domain===EXCLUDED_BUSINESS.domain||domain.endsWith('.'+EXCLUDED_BUSINESS.domain);
}
// This evaluates trusted server-owned records only. It cannot grant entry: the
// actual NRPG issuer/producer binding is absent and the middleware stays closed.
export function assessTrustedBusiness(identity){
 if(isExcludedBusiness(identity))return {status:'excluded'};
 return {status:'eligibility_unverified'};
}
const headers={'Cache-Control':'private, no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff','Content-Type':'text/html; charset=utf-8'};
export const PRODUCER_ORIGIN='https://cleanexpo247-hall.vercel.app';
export const ISSUER_ORIGIN='https://nrpg.business';
export function verifyProxyProof(request,env,now=Math.floor(Date.now()/1000)){
 if(typeof env.NRPG_HALL_PROXY_SECRET!=='string'||Buffer.byteLength(env.NRPG_HALL_PROXY_SECRET)<32||env.NRPG_HALL_PRODUCER_ORIGIN!==PRODUCER_ORIGIN||env.NRPG_HALL_ISSUER_ORIGIN!==ISSUER_ORIGIN)return {status:'not_connected'};
 try{
  const url=new URL(request.url);if(url.origin!==PRODUCER_ORIGIN||url.search||!['GET','HEAD'].includes(request.method))return {status:'denied'};
  const encoded=request.headers.get('x-nrpg-hall-proof'),signature=request.headers.get('x-nrpg-hall-signature');
  if(!encoded||encoded.length>2048||!signature||!/^[A-Za-z0-9_-]{43}$/.test(signature)||!/^[A-Za-z0-9_-]+$/.test(encoded))return {status:'denied'};
  const bytes=Buffer.from(encoded,'base64url');if(bytes.toString('base64url')!==encoded)return {status:'denied'};
  const proof=JSON.parse(bytes.toString('utf8'));
  if(!proof||Object.keys(proof).sort().join(',')!=='aud,exp,method,nonce,path,v'||proof.v!==1||proof.method!==request.method||proof.path!==url.pathname||proof.aud!==PRODUCER_ORIGIN||!Number.isSafeInteger(proof.exp)||proof.exp<=now||proof.exp>now+90||(typeof proof.nonce!=='string'||!/^([a-f0-9]{32})$/.test(proof.nonce)))return {status:'denied'};
  const expected=createHmac('sha256',env.NRPG_HALL_PROXY_SECRET).update(encoded).digest(),supplied=Buffer.from(signature,'base64url');
  if(supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return {status:'denied'};
  return {status:'verified'};
 }catch{return {status:'denied'};}
}
export function gateHallRequest(request,env=process.env,now){
 let url;try{url=new URL(request.url);}catch{return new Response('Access unavailable',{status:403,headers});}
 if(url.pathname==='/'&&['GET','HEAD'].includes(request.method))return new Response(request.method==='HEAD'?null:'<!doctype html><html lang="en-AU"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NRPG TradeShow Hall</title><main><h1>NRPG TradeShow Hall</h1><p>A future meeting place for the restoration industry.</p><p>Entry requires verified NRPG access.</p><a href="https://nrpg.business/hall/view/index.html">Enter through NRPG</a></main></html>',{status:200,headers});
 const verdict=verifyProxyProof(request,env,now);
 if(verdict.status==='verified')return next({headers:{'Cache-Control':'private, no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff'}});
 return new Response(verdict.status==='not_connected'?'Verified NRPG access is not connected.':'Access denied.',{status:verdict.status==='not_connected'?503:403,headers});
}
