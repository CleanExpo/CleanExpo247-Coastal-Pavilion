import test from 'node:test';
import assert from 'node:assert/strict';
import {createHostAdapter} from './host-adapter.mjs';
import {snapshot,refreshCatalogue} from './catalogue-feed.mjs';
import {CATALOGUE_MAX_AGE_MS,referenceSources,projectCatalogue} from './catalogue-policy.mjs';
import {catalogueSourceText} from './source-format.mjs';
import {createExecutor} from './purchase-cli.mjs';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
const call=(id,name,args)=>({id,type:'function',function:{name,arguments:JSON.stringify(args)}});
test('host returns real tool responses from trusted catalogue, never model prices',()=>{
 const dispatch=createHostAdapter(snapshot),id='ccw-lgr-7000xli';
 const responses=dispatch([call('one','catalogue_get',{productId:id}),call('two','basket_preview',{items:[{productId:id,quantity:1,unitPrice:1}]}),call('three','checkout',{})]);
 assert.equal(responses[0].role,'tool');assert.equal(JSON.parse(responses[0].content).data.product.id,id);
 assert.equal(JSON.parse(responses[1].content).error.code,'INVALID_ARGUMENTS');assert.equal(JSON.parse(responses[2].content).error.code,'UNSUPPORTED_TOOL');
});
test('host rejects ambiguous or oversized batches and snapshots trusted data',()=>{
 const c=structuredClone(snapshot),dispatch=createHostAdapter(c);c.products.length=0;
 assert.equal(JSON.parse(dispatch([call('one','catalogue_list',{})])[0].content).data.products.length,9);
 assert.throws(()=>dispatch(Array.from({length:9},(_,i)=>call('x'+i,'catalogue_list',{}))));
 assert.throws(()=>dispatch([call('x','catalogue_list',{}),call('x','catalogue_list',{})]));
});
test('feed reads only official product JSON, preserves source failures and omits currency guesses',async()=>{
 const called=[];
 const c=await refreshCatalogue(async url=>{called.push(url);const handle=new URL(url).pathname.split('/').pop().slice(0,-3);return {ok:true,text:async()=>JSON.stringify({handle,title:'Verified product',variants:[{id:47,title:'EACH',price:12300,available:true}]})}});
 assert.equal(c.products.length,9);assert.ok(called.every(u=>u.startsWith('https://ccwonline.com.au/products/')&&u.endsWith('.js')));
 assert.equal(c.products[0].price,null);assert.equal(c.products[0].currency,null);assert.equal(c.products[0].availability,true);
 const failed=await refreshCatalogue(async()=>{throw new Error('OFFLINE')});assert.equal(failed.live,false);assert.ok(failed.products.every(p=>p.source.status==='feed-unavailable'&&p.availability===null&&p.price===null));
});
test('feed rejects malformed product identity',async()=>{
 const c=await refreshCatalogue(async()=>({ok:true,text:async()=>JSON.stringify({handle:'not-the-product',title:'Injected',variants:[]})}));
 assert.equal(c.live,false);assert.ok(c.products.every(p=>p.source.error==='INVALID_PRODUCT'));
});

const feedResponse=(url,variants=[{id:47,title:'EACH',price:12300,available:true}],extra={})=>({ok:true,text:async()=>JSON.stringify({handle:new URL(url).pathname.split('/').pop().slice(0,-3),title:'Verified product',variants}),...extra});

test('host accepts only the nine pinned source identities and copies immutable observations',()=>{
 assert.equal(Object.keys(referenceSources).length,9);
 assert.throws(()=>{snapshot.products[0].source.url='https://evil.invalid';},TypeError);
 for(const changed of [
  catalogue=>{catalogue.products[0].source.url='https://ccwonline.com.au/products/other-product'},
  catalogue=>{catalogue.products[0].source.url+='?variant=1'},
  catalogue=>{catalogue.products[0].id='ccw-new-unreviewed'},
  catalogue=>{catalogue.products[1]=structuredClone(catalogue.products[0])},
  catalogue=>{catalogue.products.pop()}
 ]){const catalogue=structuredClone(snapshot);changed(catalogue);assert.throws(()=>createHostAdapter(catalogue));}
});

test('unknown flags remain unknown while verified false and true availability are preserved',async()=>{
 for(const [flags,expected]of [[[null],null],[[false,null],null],[[false,false],false],[[false,true],true]]){
  const catalogue=await refreshCatalogue(url=>feedResponse(url,flags.map((available,index)=>({id:index+1,title:'Variant '+index,available,price:'99'}))));
  assert.ok(catalogue.products.every(product=>product.availability===expected&&product.currency===null&&product.price===null&&product.variants.every(variant=>variant.priceMinor===null)));
 }
});

test('a partial refresh exposes only successful dated observations and keeps all official references',async()=>{
 const first=referenceSources['ccw-lgr-7000xli']+'.js';
 const catalogue=await refreshCatalogue(url=>url===first?feedResponse(url):Promise.reject(Error('offline')));
 assert.equal(catalogue.products.length,9);assert.equal(catalogue.live,true);assert.equal(catalogue.freshness.checked,1);assert.equal(catalogue.freshness.unverified,8);
 for(const product of catalogue.products){assert.equal(product.source.url,referenceSources[product.id]);if(product.id!=='ccw-lgr-7000xli'){assert.equal(product.source.current,false);assert.equal(product.availability,null);assert.equal(product.source.retrievedAt,null);}}
});

test('malformed variant identifiers, duplicate variants and fabricated titles cannot become verified data',async()=>{
 for(const variants of [
  [{title:'EACH',available:true}],
  [{id:47,title:{injected:true},available:true}],
  [{id:47,title:'EACH'},{id:'47',title:'EACH'}],
  [{id:-1,title:'EACH'}],
  [{id:47,title:' '.repeat(2)}],
  Array.from({length:101},(_,index)=>({id:index+1,title:'EACH'})),
  [null]
 ]){
  const catalogue=await refreshCatalogue(url=>feedResponse(url,variants));
  assert.equal(catalogue.live,false);assert.ok(catalogue.products.every(product=>product.source.error==='INVALID_PRODUCT'&&product.availability===null&&!product.variants));
 }
});

test('redirects, response URL substitution and HTML feeds fail closed without losing official links',async()=>{
 for(const [extra,code]of [
  [{redirected:true},'REDIRECT_REJECTED'],
  [{url:'https://ccwonline.com.au/products/different.js'},'REDIRECT_REJECTED'],
  [{headers:{get:name=>name==='content-type'?'text/html':null}},'INVALID_CONTENT_TYPE'],
  [{ok:false,status:503},'HTTP_503']
 ]){
  const catalogue=await refreshCatalogue((url,options)=>{assert.equal(options.redirect,'error');assert.ok(options.signal instanceof AbortSignal);return feedResponse(url,undefined,extra)});
  assert.equal(catalogue.live,false);assert.ok(catalogue.products.every(product=>product.source.error===code&&product.source.url===referenceSources[product.id]));
 }
});

test('UTF-8 and streamed response limits apply before data can become trusted',async()=>{
 const oversized=await refreshCatalogue(()=>({ok:true,text:async()=> 'é'.repeat(524289)}));
 assert.ok(oversized.products.every(product=>product.source.error==='RESPONSE_TOO_LARGE'));
 let cancellations=0;
 const streamed=await refreshCatalogue(()=>({ok:true,body:{getReader(){let index=0;return {read:async()=>({done:false,value:new Uint8Array(index++===0?1048576:1)}),cancel:async()=>{cancellations++},releaseLock(){}}}}}));
 assert.equal(cancellations,9);assert.ok(streamed.products.every(product=>product.source.error==='RESPONSE_TOO_LARGE'));
});

test('early rejected response headers abort requests and cancel unread streaming bodies',async()=>{
 for(const [extra,code]of [
  [{headers:{get:name=>name==='content-length'?'1048577':null}},'RESPONSE_TOO_LARGE'],
  [{headers:{get:name=>name==='content-type'?'text/html':null}},'INVALID_CONTENT_TYPE'],
  [{ok:false,status:503},'HTTP_503'],
  [{url:'https://elsewhere.invalid/'},'REDIRECT_REJECTED']
 ]){
  let aborted=0,cancelled=0;
  const catalogue=await refreshCatalogue((url,{signal})=>{
   signal.addEventListener('abort',()=>{aborted++},{once:true});
   return feedResponse(url,undefined,{body:new ReadableStream({cancel(){cancelled++}}),...extra});
  });
  assert.equal(aborted,9);assert.equal(cancelled,9);assert.ok(catalogue.products.every(product=>product.source.error===code));
 }
});

test('fetch and body deadlines release refresh slots, and raw upstream errors are redacted',async()=>{
 for(const fetcher of [()=>new Promise(()=>{}),()=>({ok:true,text:()=>new Promise(()=>{})})]){
  const start=Date.now(),catalogue=await refreshCatalogue(fetcher,{timeoutMs:15});
  assert.ok(Date.now()-start<1000);assert.ok(catalogue.products.every(product=>product.source.error==='FEED_TIMEOUT'&&product.availability===null));
 }
 const catalogue=await refreshCatalogue(()=>{throw Error('secret-token https://user:password@private.invalid')});
 assert.ok(catalogue.products.every(product=>product.source.error==='FEED_UNAVAILABLE'));
 assert.ok(!JSON.stringify(catalogue).includes('secret-token'));assert.ok(!JSON.stringify(catalogue).includes('password'));
});

test('executor and catalogue API projections expire data at read time, including variant flags',async()=>{
 let clock=Date.parse('2026-10-04T01:00:00.000Z');
 const catalogue=await refreshCatalogue(url=>feedResponse(url),{now:()=>clock});
 const execute=createExecutor(catalogue,{now:()=>clock});
 assert.equal(execute({tool:'catalogue_get',arguments:{productId:'ccw-lgr-7000xli'}}).data.product.availability,true);
 clock+=CATALOGUE_MAX_AGE_MS;
 const expired=execute({tool:'catalogue_list'});
 assert.equal(expired.provenance.live,false);assert.equal(expired.provenance.freshness.stale,9);
 assert.ok(expired.data.products.every(product=>product.source.status==='official-feed-stale'&&product.availability===null&&product.variants.every(variant=>variant.available===null)));
 assert.equal(catalogue.products[0].availability,true,'Projection must not mutate the stored receipt');
 const future=structuredClone(catalogue);future.products[0].source.retrievedAt=new Date(clock+1).toISOString();
 const product=projectCatalogue(future,clock).products[0];assert.equal(product.source.error,'INVALID_PROVENANCE');assert.equal(product.availability,null);
});

test('supplier cards distinguish unknown availability from an observed unavailable variant',()=>{
 const product={source:{status:'official-feed-retrieved',retrievedAt:'2026-10-04T01:00:00.000Z'}};
 assert.match(catalogueSourceText({...product,availability:true}),/ · available at that check$/);
 assert.match(catalogueSourceText({...product,availability:false}),/ · unavailable at that check$/);
 for(const availability of [null,undefined,'false'])assert.match(catalogueSourceText({...product,availability}),/ · availability unconfirmed$/);
 assert.match(catalogueSourceText({...product,source:{...product.source,status:'official-feed-stale'}}),/verify on CCW/);
});

test('loopback host serves the exact browser helper and preserves unknown stock without rewriting reviewed receipts',{timeout:10000},async t=>{
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
 const probe=net.createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');const port=probe.address().port;
 await new Promise(resolve=>probe.close(resolve));
 const reviewedReceipt=path.join(root,'docs/coastal-assets/catalogue-feed-evidence.json'),before=fs.readFileSync(reviewedReceipt);
 // The fixture import is private scratch; source and reviewed receipts remain read-only.
 const directory=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'coastal-catalogue-test-'));
 const fixture=path.join(directory,'offline-feed-fixture.mjs');
 fs.writeFileSync(fixture,"globalThis.fetch=async url=>{if(!url.startsWith('https://ccwonline.com.au/products/')||!url.endsWith('.js'))throw Error('Unapproved fixture endpoint');return new Response(JSON.stringify({handle:new URL(url).pathname.split('/').pop().slice(0,-3),title:'Offline fixture reference',variants:[{id:47,title:'EACH',price:12300}]}),{headers:{'Content-Type':'application/json'}})};\n");
 const child=spawn(process.execPath,['--import',fixture,'tools/coastal/expo-server.mjs'],{cwd:root,env:{...process.env,COASTAL_PORT:String(port),COASTAL_CATALOGUE_RECEIPT_DIR:path.join(directory,'receipts')},stdio:['ignore','pipe','pipe']});
 let errors='';child.stderr.on('data',data=>{errors+=data.toString().slice(0,1000)});
 t.after(async()=>{
  if(child.exitCode===null){const exited=once(child,'exit');child.kill('SIGKILL');await exited;}
  fs.rmSync(directory,{recursive:true,force:true});
 });
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('Fixture host did not start: '+errors)),3000);
  const listener=data=>{if(data.toString().includes('Coastal Expo ')){clearTimeout(timer);child.stdout.off('data',listener);resolve()}};
  child.stdout.on('data',listener);child.once('error',error=>{clearTimeout(timer);reject(error)});child.once('exit',code=>{clearTimeout(timer);reject(Error('Fixture host exited '+code+': '+errors))});
 });
 const origin='http://127.0.0.1:'+port;
 const helper=await fetch(origin+'/trade-hall/tools/purchases/source-format.mjs',{signal:AbortSignal.timeout(2000)});
 assert.equal(helper.status,200);assert.match(helper.headers.get('content-type'),/javascript/);assert.match(await helper.text(),/export function catalogueSourceText/);
 assert.equal((await fetch(origin+'/tools/purchases/catalogue-policy.mjs',{signal:AbortSignal.timeout(2000)})).status,404);
 const response=await fetch(origin+'/trade-hall/api/catalogue',{signal:AbortSignal.timeout(2000)}),catalogue=await response.json();
 assert.equal(response.status,200);assert.equal(catalogue.freshness.checked,9);assert.ok(catalogue.products.every(product=>product.availability===null&&product.currency===null&&product.price===null));
 const result=await fetch(origin+'/api/tools',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({tool:'catalogue_get',arguments:{productId:'ccw-lgr-7000xli'}}),signal:AbortSignal.timeout(2000)});
 assert.equal(result.status,200);assert.match(catalogueSourceText((await result.json()).data.product),/availability unconfirmed/);
 assert.deepEqual(fs.readFileSync(reviewedReceipt),before);
});
