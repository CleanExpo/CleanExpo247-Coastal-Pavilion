import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import pg from 'pg';
import {createEnquiryStore} from './enquiry-store.mjs';
// Local ephemeral PostgreSQL ONLY. Real product hosts are never accepted by this test.
const port=Number(process.env.HALL_TEST_POSTGRES_PORT);
if(!Number.isSafeInteger(port)||port<1024||port>65535)throw Error('LOCAL_POSTGRES_TEST_PORT_REQUIRED');
const admin=new pg.Pool({host:'127.0.0.1',port,user:'postgres',database:'postgres'});
const runtime=new pg.Pool({host:'127.0.0.1',port,user:'coastal_runtime',database:'postgres',max:8});
try{
 await admin.query('CREATE ROLE coastal_runtime LOGIN');
 await admin.query(await fs.readFile(new URL('../../docs/launch/enquiry-schema.sql',import.meta.url),'utf8'));
 const store=createEnquiryStore(runtime),envelope={eventId:'synthetic-001',payload:{contact:{name:'Synthetic',email:'synthetic@example.invalid'},question:'Synthetic Hall enquiry'},consent:{recordedAt:'2026-10-06T00:00:00Z',version:'test-v1'}},payloadHash='a'.repeat(64);
 const receipts=await Promise.all(Array.from({length:8},()=>store.receive({userId:'synthetic-user-a',tenantId:'synthetic-tenant-a',envelope,payloadHash})));
 assert.equal(new Set(receipts.map(r=>r.reference)).size,1);assert.equal(receipts.filter(r=>!r.duplicate).length,1);
 const counts=await admin.query('SELECT (SELECT count(*) FROM contact_enquiries)::int AS enquiries,(SELECT count(*) FROM background_jobs)::int AS outbox');assert.deepEqual(counts.rows[0],{enquiries:1,outbox:1});
 assert.equal(await store.lookup({userId:'synthetic-user-b',tenantId:'synthetic-tenant-a',eventId:envelope.eventId}),null);
 assert.equal(await store.lookup({userId:'synthetic-user-a',tenantId:'synthetic-tenant-b',eventId:envelope.eventId}),null);
 await assert.rejects(store.receive({userId:'synthetic-user-a',envelope,payloadHash}),/VERIFIED_TENANT_ACTOR_REQUIRED/);
 await assert.rejects(store.receive({userId:'synthetic-user-a',tenantId:'synthetic-tenant-a',envelope,payloadHash:'b'.repeat(64)}),/IDEMPOTENCY_CONFLICT/);
 const connection=await runtime.connect();try{
  await connection.query('BEGIN');await connection.query("SELECT set_config('app.current_tenant_id','synthetic-tenant-a',true),set_config('app.current_user_id','synthetic-user-b',true)");
  assert.equal((await connection.query('SELECT * FROM background_jobs')).rows.length,0);
  assert.equal((await connection.query('SELECT * FROM contact_enquiries')).rows.length,0);
  await connection.query("SELECT set_config('app.current_tenant_id','synthetic-tenant-b',true),set_config('app.current_user_id','synthetic-user-a',true)");
  assert.equal((await connection.query('SELECT * FROM background_jobs')).rows.length,0);
  assert.equal((await connection.query('SELECT * FROM contact_enquiries')).rows.length,0);
  await assert.rejects(connection.query("INSERT INTO background_jobs (id,\"jobType\",status,input,\"updatedAt\") VALUES ('forged','HALL_ENQUIRY_HANDOFF','HELD',$1::jsonb,now())",[JSON.stringify({userId:'synthetic-user-a',tenantId:'synthetic-tenant-a'})]),/row-level security/);
  await connection.query('ROLLBACK');
 }finally{connection.release();}
 // Reject the contact write after the event insert to prove the entire transaction rolls back.
 await admin.query('REVOKE INSERT ON contact_enquiries FROM coastal_runtime');
 await assert.rejects(store.receive({userId:'synthetic-user-a',tenantId:'synthetic-tenant-a',envelope:{...envelope,eventId:'rollback-001'},payloadHash}),/permission denied/);
 assert.equal((await admin.query("SELECT count(*)::int AS count FROM background_jobs WHERE input->'envelope'->>'eventId'='rollback-001'")).rows[0].count,0);
 console.log('PASS: actual local PostgreSQL; 8 concurrent retries=1 NRPG contact+1 held background job, payload conflict, two-user/two-tenant scoped denial and local RLS denial, atomic rollback');
}finally{await runtime.end();await admin.end();}
