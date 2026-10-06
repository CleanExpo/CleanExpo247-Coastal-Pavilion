import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnquiryHandler} from './enquiry-api.mjs';
import inert from '../../api/enquiries.mjs';
const request=(body={})=>({method:'POST',headers:{origin:'https://hall.example.invalid','content-type':'application/json'},body});
async function invoke(handler,req){const res={headers:{},setHeader(k,v){this.headers[k]=v;},end(raw){this.body=JSON.parse(raw);}};await handler(req,res);return res;}
const config=()=>({origin:'https://hall.example.invalid',authenticate:async()=>({userId:'user-001',tenantId:'tenant-001',verified:true}),allowRequest:async()=>true,
 prepare:input=>{if(input.ownerId)throw Error('INVALID');return {envelope:{eventId:'event-001'},payloadHash:'hash-001'};},
 store:{receive:async()=>({status:'received',reference:'ref-001',receivedAt:'2026-10-06T00:00:00Z'}),lookup:async()=>({reference:'ref-001',payloadHash:'hash-001'})}});
test('deployment entrypoint is inert before any body/auth/store access',async()=>{
 const req=request();Object.defineProperty(req,'body',{get(){throw Error('must not read');}});
 const res=await invoke(inert,req);assert.equal(res.statusCode,503);assert.equal(res.body.status,'not_connected');
});
test('origin, content type, verified identity, abuse controls, size and owner injection deny receiving',async()=>{
 for(const mutate of [c=>c.authenticate=async()=>null,c=>c.authenticate=async()=>({userId:'user',tenantId:'tenant-001',verified:false}),c=>c.authenticate=async()=>({userId:'user',verified:true}),c=>c.authenticate=async()=>({tenantId:'tenant-001',verified:true}),c=>c.allowRequest=async()=>false]){
  const c=config();let writes=0;c.store.receive=async()=>writes++;mutate(c);assert.ok([401,429].includes((await invoke(createEnquiryHandler(c),request())).statusCode));assert.equal(writes,0);
 }
 for(const req of [{...request(),headers:{origin:'https://evil.invalid','content-type':'application/json'}},{...request(),headers:{origin:'https://hall.example.invalid','content-type':'text/plain'}},request({ownerId:'other'}),request({message:'x'.repeat(17000)})]){
  let writes=0;const c=config();c.store.receive=async()=>writes++;assert.ok([400,403,413].includes((await invoke(createEnquiryHandler(c),req)).statusCode));assert.equal(writes,0);
 }
});
test('receipt follows committed source read-back and shared witness remains non-sensitive',async()=>{
 const c=config();let owner,witness;c.store.receive=async args=>{owner=args.userId;return {status:'received',reference:'ref-001',receivedAt:'2026-10-06T00:00:00Z'};};c.emitWitness=async event=>{witness=event;return {delivered:true};};
 const res=await invoke(createEnquiryHandler(c),request());assert.equal(res.statusCode,201);assert.equal(owner,'user-001');assert.equal(res.body.deliveryStatus,'pending');assert.equal(res.body.witnessRecorded,true);assert.equal(witness.brand,'dr-nrpg');assert.ok(!JSON.stringify(witness).includes('user-001'));
});
test('storage failure, conflict or unmatched read-back never claim received',async()=>{
 for(const mode of ['failure','conflict','missing']){
  const c=config();if(mode==='missing')c.store.lookup=async()=>null;else c.store.receive=async()=>{throw Object.assign(Error('raw sensitive provider message'),{code:mode==='conflict'?'IDEMPOTENCY_CONFLICT':undefined});};
  const res=await invoke(createEnquiryHandler(c),request());assert.equal(res.statusCode,mode==='conflict'?409:503);assert.ok(!JSON.stringify(res.body).includes('sensitive'));assert.notEqual(res.body.status,'received');
 }
});
test('replay returns existing source receipt without repeating witness',async()=>{
 const c=config();c.store.receive=async()=>({status:'received',reference:'ref-001',duplicate:true});c.emitWitness=async()=>{throw Error('must not call');};
 const res=await invoke(createEnquiryHandler(c),request());assert.equal(res.statusCode,200);assert.equal(res.body.duplicate,true);assert.equal(res.body.witnessRecorded,false);
});

 test('missing tenant actor is rejected before database connection',async()=>{
 const {createEnquiryStore}=await import('./enquiry-store.mjs');let connections=0;const store=createEnquiryStore({connect:async()=>{connections++;throw Error('must not connect');}});
 await assert.rejects(store.receive({userId:'user-001',envelope:{eventId:'event-001'},payloadHash:'hash'}),/VERIFIED_TENANT_ACTOR_REQUIRED/);
 await assert.rejects(store.lookup({userId:'user-001',tenantId:' ',eventId:'event-001'}),/VERIFIED_TENANT_ACTOR_REQUIRED/);assert.equal(connections,0);
 });
