import test from 'node:test';
import fs from 'node:fs';
import {createHmac} from 'node:crypto';
import assert from 'node:assert/strict';
import middleware,{config} from '../../middleware.js';
import {EXCLUDED_BUSINESS,isExcludedBusiness,assessTrustedBusiness,verifyProxyProof,gateHallRequest} from './hall-access.mjs';
test('owner exclusion is hard-coded with exact identifiers and safe domain boundaries',()=>{
 assert.deepEqual(EXCLUDED_BUSINESS,{name:'Coach8 Pty Ltd',abn:'62664157573',domain:'coach8.com.au'});
 for(const identity of [{abn:'62 664 157 573'},{businessName:'COACH8 PTY. LTD.'},{tradingName:'Coach8'},{email:'Person@Coach8.com.au'},{email:'person@training.coach8.com.au'}])assert.equal(isExcludedBusiness(identity),true);
 for(const email of ['person@notcoach8.com.au','person@coach8.com.au.evil.invalid'])assert.equal(isExcludedBusiness({email}),false);
 assert.deepEqual(assessTrustedBusiness({abn:EXCLUDED_BUSINESS.abn}),{status:'excluded'});
 assert.deepEqual(assessTrustedBusiness({businessName:'Synthetic unrelated business'}),{status:'eligibility_unverified'});
});
test('actual middleware protects every Hall alias, asset and API against forged claims',async()=>{
 assert.deepEqual(config,{matcher:'/(.*)',runtime:'nodejs'});
 for(const path of ['/index.html','/trade-hall','/trade-hall/','/trade-hall/index.html','/coastal-expo.html','/coastal-review.html','/models/coastal/depth.glb','/media/private.mp4','/tools/coastal/expo.mjs','/sources/mini-recovery/20261004/index.html','/api/enquiries','/api/apply','/api/sponsor','/docs/sales/founding-exhibitor.html','/INDEX.HTML','/%69ndex.html','/trade-hall%2Findex.html','/%2ftrade-hall','//trade-hall','/trade-hall/../index.html','/trade-hall?business=Allowed','/index.html?email=allowed@example.invalid']){
 const request=new Request('https://hall.example.invalid'+path,{headers:{cookie:'nrpg_eligible=true; hall_access=synthetic',authorization:'Bearer synthetic','x-nrpg-eligible':'true','x-business-name':'Allowed'}});
 const response=middleware(request);assert.equal(response.status,503,path);assert.match(await response.text(),/not connected/);assert.match(response.headers.get('cache-control'),/no-store/);
 }
 for(const method of ['POST','PUT','DELETE'])assert.equal(middleware(new Request('https://hall.example.invalid/',{method})).status,503);
});
test('only standalone marketing root is public and contains no Hall source or intake',async()=>{
 const response=middleware(new Request('https://hall.example.invalid/?email=person@coach8.com.au&eligible=true&path=/trade-hall')); 
 assert.equal(response.status,200);const html=await response.text();assert.match(html,/NRPG TradeShow Hall/);
 assert.doesNotMatch(html,/<script|<form|<canvas|<iframe|src=|startHall|window\.claude/i);assert.match(html,/href="https:\/\/nrpg.business\/hall\/view\/index.html"/);assert.equal((html.match(/href=/g)||[]).length,1);
 assert.equal(middleware(new Request('https://hall.example.invalid/',{method:'HEAD'})).status,200);
});

const vector=JSON.parse(fs.readFileSync(new URL('./hall-proxy-vector.json',import.meta.url)));
const env={NRPG_HALL_PROXY_SECRET:vector.secret,NRPG_HALL_PRODUCER_ORIGIN:vector.proof.aud,NRPG_HALL_ISSUER_ORIGIN:'https://nrpg.business'};
function signed(proof=vector.proof,key=vector.secret,path=proof.path,method=proof.method){const encoded=Buffer.from(JSON.stringify(proof)).toString('base64url');return new Request(proof.aud+path,{method,headers:{'x-nrpg-hall-proof':encoded,'x-nrpg-hall-signature':createHmac('sha256',key).update(encoded).digest('base64url')}});}
test('actual crypto shared vector authorises only matching authenticated server reads',()=>{
 assert.equal(Buffer.from(JSON.stringify(vector.proof)).toString('base64url'),vector.encoded);
 assert.equal(createHmac('sha256',vector.secret).update(vector.encoded).digest('base64url'),vector.signature);
 assert.deepEqual(verifyProxyProof(signed(),env,vector.now),{status:'verified'});
 const response=gateHallRequest(signed(),env,vector.now);assert.equal(response.headers.get('x-middleware-next'),'1');assert.match(response.headers.get('cache-control'),/private, no-store/);
 assert.deepEqual(verifyProxyProof(signed({...vector.proof,method:'HEAD'}),env,vector.now),{status:'verified'});
});
test('signature, method, exact path, query, audience, expiry, schema and configured binding fail closed',()=>{
 for(const request of [signed(vector.proof,'bad-key'),signed(vector.proof,vector.secret,'/coastal-expo.html'),signed(vector.proof,vector.secret,'/index.html?eligible=true'),signed(vector.proof,vector.secret,vector.proof.path,'HEAD'),signed({...vector.proof,exp:vector.now}),signed({...vector.proof,exp:vector.now+91}),signed({...vector.proof,nonce:'bad'}),signed({...vector.proof,eligible:true}),signed({...vector.proof,aud:'https://evil.invalid'})])assert.deepEqual(verifyProxyProof(request,env,vector.now),{status:'denied'});
 for(const patch of [{NRPG_HALL_PROXY_SECRET:undefined},{NRPG_HALL_PROXY_SECRET:'short'},{NRPG_HALL_PRODUCER_ORIGIN:'https://evil.invalid'},{NRPG_HALL_ISSUER_ORIGIN:'https://evil.invalid'}])assert.deepEqual(verifyProxyProof(signed(),{...env,...patch},vector.now),{status:'not_connected'});
 assert.equal(gateHallRequest(signed(vector.proof,'bad-key'),env,vector.now).status,403);
 assert.equal(gateHallRequest(signed(),{},vector.now).status,503);
});

test('existing Hall entry pages resolve their own assets only through authenticated NRPG proxy',()=>{
 for(const file of ['index.html','coastal-expo.html','coastal-review.html']){const html=fs.readFileSync(new URL('../../'+file,import.meta.url),'utf8');assert.match(html,/<base href="\/hall\/view\/">/);assert.doesNotMatch(html,/href="\/trade-hall\//);}
});
