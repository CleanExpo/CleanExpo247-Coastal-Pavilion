import test from 'node:test';
import assert from 'node:assert/strict';
import {createHostAdapter} from './host-adapter.mjs';
import {snapshot,refreshCatalogue} from './catalogue-feed.mjs';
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
