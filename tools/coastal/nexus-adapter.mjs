import {createHash} from 'node:crypto';
import {createExecutor,tools} from '../purchases/purchase-cli.mjs';
import {validateCommercialDraft} from './expo-commercial.mjs';

const schemaVersion='xp-enquiry-v1';
// Only the current approved CCW catalogue has a supplier-enquiry recipient contract.
const supplierProducts=new Map([['ccw-erp',{vendor:'Carpet Cleaners Warehouse',host:'ccwonline.com.au'}]]);
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const fail=code=>{throw Object.assign(new Error(code),{code});};
function fields(v,allowed){if(!object(v)||Object.keys(v).some(k=>!allowed.includes(k)))fail('INVALID_ENQUIRY');}
function text(v,max=120){if(typeof v!=='string'||!v.trim()||v.length>max||/[\u0000-\u001f\u007f]/.test(v))fail('INVALID_ENQUIRY');return v.trim();}
function timestamp(v,now){const time=Date.parse(v);if(typeof v!=='string'||!Number.isFinite(time)||time>now)fail('INVALID_CONSENT');return new Date(time).toISOString();}

/** Inject the existing @cleanexpo/front-desk factory; never duplicate its registry. */
export function createHallRegistry(createToolRegistry,catalogue,{now=Date.now}={}){
 if(typeof createToolRegistry!=='function')fail('NEXUS_REGISTRY_REQUIRED');
 const execute=createExecutor(catalogue,{now});
 const readTools=tools.map(({function:definition})=>({...structuredClone(definition),readOnly:true,
  async execute(args){return execute({tool:definition.name,arguments:args});}}));
 return createToolRegistry(readTools);
}

/** Server-side preparation only. Contact data must not be included in model messages/traces. */
export function prepareHallEnquiry(input,catalogue,{recipient,sourceRevision,consentVersion,now=Date.now}={}){
 fields(input,['eventId','draft','productIds','consent']);
 fields(recipient,['product','organisationId']);
 const product=text(recipient.product,80),organisationId=text(recipient.organisationId,120);
 const supplier=supplierProducts.get(product);if(!supplier)fail('INVALID_RECIPIENT');
 const revision=text(sourceRevision,80),version=text(consentVersion,80),clock=now();
 if(!Number.isSafeInteger(clock)||clock<0)fail('INVALID_CLOCK');
 const draft=validateCommercialDraft(input.draft);
 if(!draft.ok||draft.draft.kind!=='member')fail('INVALID_ENQUIRY');
 fields(input.consent,['granted','recipientProduct','recipientOrganisationId','purpose','version','recordedAt','reference']);
 const consent=input.consent;
 if(consent.granted!==true||consent.recipientProduct!==product||consent.recipientOrganisationId!==organisationId||consent.purpose!=='supplier-enquiry'||consent.version!==version)fail('INVALID_CONSENT');
 if(!Array.isArray(input.productIds)||input.productIds.length<1||input.productIds.length>6||new Set(input.productIds).size!==input.productIds.length)fail('INVALID_PRODUCTS');
 const execute=createExecutor(catalogue,{now:()=>clock});
 const references=input.productIds.map(productId=>{
  const {data:{product:p}}=execute({tool:'catalogue_get',arguments:{productId}});
  if(p.vendor!==supplier.vendor||new URL(p.source.url).hostname!==supplier.host)fail('RECIPIENT_PRODUCT_MISMATCH');
  return {id:p.id,name:p.name,url:p.source.url,sourceStatus:p.source.status,checkedAt:p.source.retrievedAt??null,current:p.source.current};
 });
 const envelope={schemaVersion,eventId:text(input.eventId),eventType:'enquiry.proposed',sourceProduct:'dr-nrpg',recipientProduct:product,
  purpose:'supplier-enquiry',consent:{reference:text(consent.reference),version,recordedAt:timestamp(consent.recordedAt,clock)},
  payload:{recipientOrganisationId:organisationId,contact:{name:draft.draft.name,email:draft.draft.email},question:draft.draft.message,productIds:references.map(p=>p.id)},
  attribution:{source:'nrpg-trade-show-hall',owningProduct:'dr-nrpg',sourceRevision:revision,catalogueVersion:catalogue.version}};
 const payloadHash=createHash('sha256').update(JSON.stringify(envelope)).digest('hex');
 return {status:'draft-not-submitted',envelope,payloadHash,references,marketingSubscribed:false};
}

/** The authenticated consumer owns atomic deduplication/storage; this adapter creates no lead store. */
export function createHallHandoff({receiver=null,prepare}={}){
 if(typeof prepare!=='function')fail('ENQUIRY_PREPARER_REQUIRED');
 return async function handoff(input,{confirmed=false}={}){
  const draft=prepare(input);
  if(confirmed!==true)return {status:'confirmation-required',submitted:false,draft};
  if(!receiver)return {status:'not_connected',submitted:false,draft};
  if(!['synthetic','staging','production'].includes(receiver.environment)||typeof receiver.deliver!=='function'||typeof receiver.lookup!=='function')fail('INVALID_RECEIVER');
  // XP-01 requires a committed source record/outbox before a real transfer.
  // That backend is not selected here. Keep real sending closed, even if a caller supplies a receiver.
  if(receiver.environment!=='synthetic')return {status:'not_connected',submitted:false,reason:'SOURCE_OUTBOX_REQUIRED',draft};
  // Only the trusted application server supplies receiver and confirmation, never a model/tool call.
  const scope={eventId:draft.envelope.eventId,payloadHash:draft.payloadHash,recipientProduct:draft.envelope.recipientProduct,recipientOrganisationId:draft.envelope.payload.recipientOrganisationId};
  try{
   const ack=await receiver.deliver(structuredClone(draft.envelope),draft.payloadHash);
   if(!object(ack)||ack.status!=='committed')return {status:'delivery_unverified',submitted:false,draft};
   const record=await receiver.lookup(scope);
   if(!object(record)||record.status!=='committed'||record.schemaVersion!==schemaVersion||record.eventId!==scope.eventId||record.payloadHash!==scope.payloadHash||record.recipientProduct!==scope.recipientProduct||record.recipientOrganisationId!==scope.recipientOrganisationId||typeof record.reference!=='string'||!record.reference||record.reference!==ack.reference)return {status:'delivery_unverified',submitted:false,draft};
   const environment=receiver.environment;
   return {status:'synthetic-received',submitted:false,environment,reference:record.reference,eventId:scope.eventId,marketingSubscribed:false};
  }catch{return {status:'delivery_unknown',submitted:false,draft};}
 };
}
