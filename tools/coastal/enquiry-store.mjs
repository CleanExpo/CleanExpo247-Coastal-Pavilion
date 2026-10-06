import {createHash} from 'node:crypto';
const identity=(ownerId,eventId)=>createHash('sha256').update(JSON.stringify(['nrpg-trade-show-hall',ownerId,eventId])).digest('hex');
/** Reuse NRPG ContactEnquiry and BackgroundJob. Inject its reviewed scoped PostgreSQL pool. */
export function createEnquiryStore(pool){
 if(!pool||typeof pool.connect!=='function')throw Error('DATABASE_BINDING_REQUIRED');
 return {
  async receive({ownerId,envelope,payloadHash}){
   const client=await pool.connect(),key=identity(ownerId,envelope.eventId),reference='hall-'+key;
   try{
    await client.query('BEGIN');
    await client.query("SELECT set_config('coastal.owner_id',$1,true)",[ownerId]);
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))',[key]);
    const prior=await client.query('SELECT input,"createdAt" FROM background_jobs WHERE id=$1',['hall-event-'+key]);
    if(prior.rows[0]){
     const row=prior.rows[0];if(row.input.payloadHash!==payloadHash||row.input.ownerId!==ownerId)throw Object.assign(Error('IDEMPOTENCY_CONFLICT'),{code:'IDEMPOTENCY_CONFLICT'});
     await client.query('COMMIT');return {status:'received',reference:row.input.reference,receivedAt:new Date(row.createdAt).toISOString(),duplicate:true};
    }
    const payload={ownerId,reference,payloadHash,envelope};
    // Existing workers select PENDING jobs. HELD prevents unsupported handler execution/outbound effects.
    await client.query(`INSERT INTO background_jobs (id,"jobType",status,input,"updatedAt")
      VALUES ($1,'HALL_ENQUIRY_HANDOFF','HELD',$2::jsonb,now())`,['hall-event-'+key,JSON.stringify(payload)]);
    const contact=envelope.payload.contact;
    // Preserve the supplied complete display name without inventing a surname.
    await client.query(`INSERT INTO contact_enquiries (id,"firstName","lastName",email,subject,message,source,"consentGivenAt","consentVersion")
      VALUES ($1,$2,'',$3,'TradeShow Hall enquiry',$4,'nrpg-trade-show-hall',$5,$6)`,[reference,contact.name,contact.email,envelope.payload.question,envelope.consent.recordedAt,envelope.consent.version]);
    const record=await client.query('SELECT "submittedAt" FROM contact_enquiries WHERE id=$1',[reference]);
    await client.query('COMMIT');
    return {status:'received',reference,receivedAt:new Date(record.rows[0].submittedAt).toISOString(),duplicate:false};
   }catch(error){await client.query('ROLLBACK').catch(()=>{});throw error;}finally{client.release();}
  },
  async lookup({ownerId,eventId}){
   const client=await pool.connect();try{
    await client.query('BEGIN');await client.query("SELECT set_config('coastal.owner_id',$1,true)",[ownerId]);
    const result=await client.query('SELECT input,"createdAt" FROM background_jobs WHERE id=$1',['hall-event-'+identity(ownerId,eventId)]);
    await client.query('COMMIT');const row=result.rows[0];
    return row&&row.input.ownerId===ownerId?{reference:row.input.reference,receivedAt:new Date(row.createdAt).toISOString(),payloadHash:row.input.payloadHash}:null;
   }catch(error){await client.query('ROLLBACK').catch(()=>{});throw error;}finally{client.release();}
  }
 };
}
