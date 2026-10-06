import {createHash} from 'node:crypto';
const identity=(userId,tenantId,eventId)=>createHash('sha256').update(JSON.stringify(['nrpg-trade-show-hall',tenantId,userId,eventId])).digest('hex');
const validIdentity=v=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=120&&!/[\u0000-\u001f\u007f]/.test(v);
function requireActor(userId,tenantId){if(!validIdentity(userId)||!validIdentity(tenantId))throw Error('VERIFIED_TENANT_ACTOR_REQUIRED');}
const scopedRead=`SELECT j.input,c."submittedAt" FROM background_jobs j
 JOIN contact_enquiries c ON c.id=j.input->>'reference'
 WHERE j.id=$1 AND j."tenantId"=$2 AND j."initiatedBy"=$3
 AND j.input->>'tenantId'=$2 AND j.input->>'userId'=$3`;
async function bindActor(client,userId,tenantId){
 await client.query("SELECT set_config('app.current_tenant_id',$1,true),set_config('app.current_user_id',$2,true)",[tenantId,userId]);
}
/** Reuse NRPG ContactEnquiry and BackgroundJob. Inject its reviewed scoped PostgreSQL pool. */
export function createEnquiryStore(pool){
 if(!pool||typeof pool.connect!=='function')throw Error('DATABASE_BINDING_REQUIRED');
 return {
  async receive({userId,tenantId,envelope,payloadHash}){
   requireActor(userId,tenantId);
   const client=await pool.connect(),key=identity(userId,tenantId,envelope.eventId),reference='hall-'+key,eventKey='hall-event-'+key;
   try{
    await client.query('BEGIN');await bindActor(client,userId,tenantId);
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))',[key]);
    const prior=await client.query(scopedRead,[eventKey,tenantId,userId]);
    if(prior.rows[0]){
     const row=prior.rows[0];if(row.input.payloadHash!==payloadHash)throw Object.assign(Error('IDEMPOTENCY_CONFLICT'),{code:'IDEMPOTENCY_CONFLICT'});
     await client.query('COMMIT');return {status:'received',reference:row.input.reference,receivedAt:new Date(row.submittedAt).toISOString(),duplicate:true};
    }
    const payload={userId,tenantId,reference,payloadHash,envelope};
    // Existing workers select PENDING jobs. HELD prevents unsupported handler execution/outbound effects.
    await client.query(`INSERT INTO background_jobs (id,"jobType",status,input,"tenantId","initiatedBy","updatedAt")
      VALUES ($1,'HALL_ENQUIRY_HANDOFF','HELD',$2::jsonb,$3,$4,now())`,[eventKey,JSON.stringify(payload),tenantId,userId]);
    const contact=envelope.payload.contact;
    // Preserve the supplied complete display name without inventing a surname.
    await client.query(`INSERT INTO contact_enquiries (id,"firstName","lastName",email,subject,message,source,"consentGivenAt","consentVersion")
      VALUES ($1,$2,'',$3,'TradeShow Hall enquiry',$4,'nrpg-trade-show-hall',$5,$6)`,[reference,contact.name,contact.email,envelope.payload.question,envelope.consent.recordedAt,envelope.consent.version]);
    const record=await client.query(scopedRead,[eventKey,tenantId,userId]);
    if(!record.rows[0]||record.rows[0].input.payloadHash!==payloadHash)throw Error('RECEIVING_UNVERIFIED');
    await client.query('COMMIT');
    return {status:'received',reference,receivedAt:new Date(record.rows[0].submittedAt).toISOString(),duplicate:false};
   }catch(error){await client.query('ROLLBACK').catch(()=>{});throw error;}finally{client.release();}
  },
  async lookup({userId,tenantId,eventId}){
   requireActor(userId,tenantId);
   const client=await pool.connect();try{
    await client.query('BEGIN');await bindActor(client,userId,tenantId);
    const result=await client.query(scopedRead,['hall-event-'+identity(userId,tenantId,eventId),tenantId,userId]);
    await client.query('COMMIT');const row=result.rows[0];
    return row?{reference:row.input.reference,receivedAt:new Date(row.submittedAt).toISOString(),payloadHash:row.input.payloadHash}:null;
   }catch(error){await client.query('ROLLBACK').catch(()=>{});throw error;}finally{client.release();}
  }
 };
}
