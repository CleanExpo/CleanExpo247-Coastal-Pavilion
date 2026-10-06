import {createHash} from 'node:crypto';
const MAX_BYTES=16384;
const reply=(res,status,body)=>{res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.statusCode=status;res.end(JSON.stringify(body));};
/** Vercel Node request handler. All authority/configuration is injected by the owning server. */
export function createEnquiryHandler({authenticate,allowRequest,prepare,store,origin=null,emitWitness=async()=>{}}={}){
 return async(req,res)=>{
  if(req.method!=='POST')return reply(res,405,{error:'METHOD_NOT_ALLOWED'});
  if(!origin||typeof authenticate!=='function'||typeof allowRequest!=='function'||typeof prepare!=='function'||!store)return reply(res,503,{status:'not_connected',error:'BACKEND_BINDING_REQUIRED'});
  if(req.headers.origin!==origin||!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return reply(res,403,{error:'ORIGIN_REJECTED'});
  try{
   const actor=await authenticate(req);
   if(!actor||typeof actor.userId!=='string'||!actor.userId||typeof actor.tenantId!=='string'||!actor.tenantId||actor.verified!==true)return reply(res,401,{error:'AUTHENTICATION_REQUIRED'});
   if(await allowRequest(req,actor)!==true)return reply(res,429,{error:'RATE_LIMITED'});
   let raw='';
   if(req.body!==undefined){raw=typeof req.body==='string'?req.body:JSON.stringify(req.body);}
   else for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>MAX_BYTES)return reply(res,413,{error:'REQUEST_TOO_LARGE'});}
   if(Buffer.byteLength(raw)>MAX_BYTES)return reply(res,413,{error:'REQUEST_TOO_LARGE'});
   let input,draft;try{input=JSON.parse(raw);draft=prepare(input);}catch{return reply(res,400,{error:'INVALID_ENQUIRY'});}
   // The selected backend supplies identity; request bodies cannot nominate an owner/operator.
   const receipt=await store.receive({userId:actor.userId,tenantId:actor.tenantId,envelope:draft.envelope,payloadHash:draft.payloadHash});
   if(receipt?.status!=='received'||typeof receipt.reference!=='string'||!receipt.reference)return reply(res,503,{error:'RECEIVING_UNVERIFIED'});
   const record=await store.lookup({userId:actor.userId,tenantId:actor.tenantId,eventId:draft.envelope.eventId});
   if(record?.reference!==receipt.reference||record?.payloadHash!==draft.payloadHash)return reply(res,503,{error:'RECEIVING_UNVERIFIED'});
   // Shared Nexus witness is injected, not duplicated. No contact/question payload enters tracing.
   let witnessRecorded=false;if(!receipt.duplicate)try{const witness=await emitWitness({type:'enquiry.received',brand:'dr-nrpg',reference:receipt.reference,occurredAt:receipt.receivedAt,data:{eventId:draft.envelope.eventId,source:'nrpg-trade-show-hall',ownerHash:createHash('sha256').update(JSON.stringify([actor.tenantId,actor.userId])).digest('hex')}});witnessRecorded=witness?.delivered===true;}catch{}
   return reply(res,receipt.duplicate?200:201,{status:'received',reference:receipt.reference,receivedAt:receipt.receivedAt,duplicate:receipt.duplicate===true,deliveryStatus:'pending',witnessRecorded});
  }catch(error){return reply(res,error?.code==='IDEMPOTENCY_CONFLICT'?409:503,{error:error?.code==='IDEMPOTENCY_CONFLICT'?'IDEMPOTENCY_CONFLICT':'RECEIVING_UNAVAILABLE'});}
 };
}
