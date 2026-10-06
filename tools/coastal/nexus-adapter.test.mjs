import test from 'node:test';
import assert from 'node:assert/strict';
import {snapshot} from '../purchases/catalogue-feed.mjs';
import {createHallRegistry,prepareHallEnquiry,createHallHandoff} from './nexus-adapter.mjs';

const now=()=>Date.parse('2026-10-06T00:00:00Z');
const config={recipient:{product:'ccw-erp',organisationId:'ccw-test'},sourceRevision:'test-revision',consentVersion:'test-consent-v1',now};
const input=()=>({eventId:'event-001',draft:{kind:'member',name:'Synthetic Visitor',email:'visitor@example.invalid',message:'Please explain compatible probes.'},productIds:['ccw-totalcheck','ccw-probe'],consent:{granted:true,recipientProduct:'ccw-erp',recipientOrganisationId:'ccw-test',purpose:'supplier-enquiry',version:'test-consent-v1',recordedAt:'2026-10-05T00:00:00Z',reference:'consent-001'}});
const prepare=data=>prepareHallEnquiry(data,snapshot,config);

test('NEXUS receives existing bounded read tools, never an ungated write',async()=>{
 let calls=0;const registry=createHallRegistry(readTools=>{calls++;return {readTools};},snapshot,{now});
 assert.equal(calls,1);assert.equal(registry.readTools.length,5);
 assert.ok(registry.readTools.every(t=>t.readOnly===true&&!t.commit&&!t.propose));
 const result=await registry.readTools.find(t=>t.name==='catalogue_get').execute({productId:'ccw-probe'});
 assert.equal(result.data.product.source.url,'https://ccwonline.com.au/products/delmhorst-21-e-deep-wall-probe-with-3-25inch-penetration');
 assert.equal(result.data.product.price,null);
 await assert.rejects(registry.readTools[0].execute({price:10}));
 assert.throws(()=>createHallRegistry(null,snapshot));
});

test('enquiry reuses member validation and records minimal consent/attribution without subscribing',()=>{
 const result=prepare(input());assert.equal(result.status,'draft-not-submitted');assert.equal(result.marketingSubscribed,false);
 assert.equal(result.envelope.attribution.source,'nrpg-trade-show-hall');assert.equal(result.envelope.sourceProduct,'dr-nrpg');assert.equal(result.envelope.attribution.owningProduct,'dr-nrpg');assert.equal(result.envelope.attribution.catalogueVersion,snapshot.version);
 assert.equal(result.envelope.consent.version,'test-consent-v1');assert.equal(result.references.length,2);
 assert.deepEqual(Object.keys(result.envelope.payload).sort(),['contact','productIds','question','recipientOrganisationId']);
 assert.equal(prepare(input()).payloadHash,result.payloadHash);
 const changed=input();changed.draft.message='A different question';assert.notEqual(prepare(changed).payloadHash,result.payloadHash);
});

test('missing, wrong, future consent and untrusted recipient/catalogue data are rejected',()=>{
 for(const patch of [{granted:false},{recipientProduct:'restoreassist'},{recipientProduct:'unrelated-private-product'},{recipientProduct:undefined},{recipientOrganisationId:'other'},{purpose:'marketing'},{version:'invented'},{recordedAt:'2027-01-01T00:00:00Z'},{role:'admin'}]){
  const data=input();Object.assign(data.consent,patch);assert.throws(()=>prepare(data));
 }
 for(const productIds of [[],['unknown'],['ccw-probe','ccw-probe']]){const data=input();data.productIds=productIds;assert.throws(()=>prepare(data));}
 const data=input();data.passport=['private'];assert.throws(()=>prepare(data));
 const bad=structuredClone(snapshot);bad.products[0].source.url='https://evil.example/';assert.throws(()=>prepareHallEnquiry(input(),bad,config));
 const booth=input();booth.draft.kind='booth';booth.draft.business='Synthetic business';assert.throws(()=>prepare(booth));
});

test('unconnected and unconfirmed handoffs preserve drafts without invoking any receiver',async()=>{
 const disconnected=createHallHandoff({prepare});assert.equal((await disconnected(input(),{confirmed:true})).status,'not_connected');
 let writes=0;const handoff=createHallHandoff({prepare,receiver:{environment:'synthetic',deliver:async()=>writes++,lookup:async()=>null}});
 const result=await handoff(input());assert.equal(result.status,'confirmation-required');assert.equal(result.submitted,false);assert.equal(writes,0);
});

test('synthetic consumer owns atomic idempotency, acknowledgement and scoped read-back',async()=>{
 const inbox=new Map();let writes=0;
 const receiver={environment:'synthetic',async deliver(envelope,payloadHash){
  const prior=inbox.get(envelope.eventId);if(prior){if(prior.payloadHash!==payloadHash)throw Error('CONFLICT');return prior;}
  const record={status:'committed',reference:'synthetic-record-001',schemaVersion:envelope.schemaVersion,eventId:envelope.eventId,payloadHash,recipientProduct:envelope.recipientProduct,recipientOrganisationId:envelope.payload.recipientOrganisationId};inbox.set(envelope.eventId,record);writes++;return record;
 },async lookup(scope){return inbox.get(scope.eventId);}};
 const handoff=createHallHandoff({prepare,receiver});const results=await Promise.all([handoff(input(),{confirmed:true}),handoff(input(),{confirmed:true})]);
 assert.equal(writes,1);assert.ok(results.every(r=>r.status==='synthetic-received'&&r.submitted===false&&r.environment==='synthetic'));assert.equal(results[0].reference,results[1].reference);
 const changed=input();changed.draft.message='changed';assert.equal((await handoff(changed,{confirmed:true})).status,'delivery_unknown');assert.equal(writes,1);
});

test('acknowledgement alone, wrong read-back and timeout never claim received',async()=>{
 for(const record of [null,{status:'pending'}, {status:'committed',reference:'forged',eventId:'event-001'}]){
  const handoff=createHallHandoff({prepare,receiver:{environment:'synthetic',deliver:async()=>({status:'committed',reference:'real'}),lookup:async()=>record}});
  const result=await handoff(input(),{confirmed:true});assert.equal(result.status,'delivery_unverified');assert.equal(result.submitted,false);
 }
 const handoff=createHallHandoff({prepare,receiver:{environment:'synthetic',deliver:async()=>{throw Error('timeout');},lookup:async()=>null}});
 assert.equal((await handoff(input(),{confirmed:true})).status,'delivery_unknown');
});

test('real staging/production transfer stays closed while source/outbox backend is absent',async()=>{
 for(const environment of ['staging','production']){
  let writes=0;const handoff=createHallHandoff({prepare,receiver:{environment,deliver:async()=>writes++,lookup:async()=>null}});
  const result=await handoff(input(),{confirmed:true});assert.equal(result.status,'not_connected');assert.equal(result.reason,'SOURCE_OUTBOX_REQUIRED');assert.equal(result.submitted,false);assert.equal(writes,0);
 }
});

test('recipient contract rejects arbitrary products and catalogue ownership mismatch',()=>{
 for(const product of ['restoreassist','unrelated-private-product']){
 const data=input();assert.throws(()=>prepareHallEnquiry(data,snapshot,{...config,recipient:{...config.recipient,product}}));
 data.consent.recipientProduct=product;assert.throws(()=>prepareHallEnquiry(data,snapshot,{...config,recipient:{...config.recipient,product}}));
 }
 const mixed=structuredClone(snapshot);mixed.products.find(p=>p.id==='ccw-probe').vendor='Other exhibitor';assert.throws(()=>prepareHallEnquiry(input(),mixed,config),/RECIPIENT_PRODUCT_MISMATCH/);
});
