import test from 'node:test';
import assert from 'node:assert/strict';
import {buildProductGuidance} from './expo-advice.mjs';
import {snapshot,refreshCatalogue} from '../purchases/catalogue-feed.mjs';
import {createHostAdapter} from '../purchases/host-adapter.mjs';
test('exploration categories preserve genuine source names without performance ranking',()=>{
 const drying=buildProductGuidance({goal:'drying'},snapshot.products);
 assert.deepEqual(drying.references.map(p=>p.category),['Dehumidifier','Air mover','Air mover']);
 assert.ok(drying.references.every(p=>p.ranking===null&&p.price===null&&p.currency===null));
 assert.equal(buildProductGuidance({goal:'measurement'},snapshot.products).references.length,3);
 assert.equal(buildProductGuidance({goal:'chemicals'},snapshot.products).references.length,3);
 assert.equal(buildProductGuidance({query:'Razorback'},snapshot.products).references[0].name,'Razorback MaxxAir AAM Axial Air Mover');
});
test('verified availability remains a dated observation and raw amounts never become prices',async()=>{
 const feed=await refreshCatalogue(async url=>({ok:true,text:async()=>JSON.stringify({handle:new URL(url).pathname.split('/').pop().slice(0,-3),title:'Verified catalogue product',variants:[{id:47,title:'EACH',price:12300,available:true}]})}));
 const guide=buildProductGuidance({},feed.products);
 assert.ok(guide.references.every(p=>p.checkedAt&&p.availabilityAtCheck===true&&p.price===null&&p.currency===null));
 assert.match(guide.availabilityStatus,/dated feed observation/);
 assert.ok(!JSON.stringify(guide).includes('12300'));
});
test('feed failures and missing timestamps cannot imply current stock',async()=>{
 const failed=await refreshCatalogue(async()=>{throw Error('OFFLINE')});
 assert.ok(buildProductGuidance({},failed.products).references.every(p=>p.checkedAt===null&&p.availabilityAtCheck===null));
 const missing=structuredClone(snapshot.products);missing[0].source.status='official-feed-retrieved';missing[0].source.retrievedAt='invalid';missing[0].availability=true;
 assert.equal(buildProductGuidance({},missing).references[0].availabilityAtCheck,null);
});
test('malformed catalogue, untrusted URLs and oversized or unknown filters are rejected',()=>{
 assert.throws(()=>buildProductGuidance({goal:'buy-now'},snapshot.products));
 assert.throws(()=>buildProductGuidance({query:'x'.repeat(201)},snapshot.products));
 assert.throws(()=>buildProductGuidance({},[snapshot.products[0],snapshot.products[0]]));
 for(const url of ['javascript:alert(1)','https://evil.example/products/a','https://name:secret@ccwonline.com.au/products/a','https://ccwonline.com.au/products/a?checkout=true']){
  const products=structuredClone(snapshot.products);products[0].source.url=url;assert.throws(()=>buildProductGuidance({},products));
 }
});
test('host comparison supplies trusted identities and explicit category relationship',()=>{
 const adapter=createHostAdapter(snapshot);
 const result=JSON.parse(adapter([{id:'compare',type:'function',function:{name:'catalogue_compare',arguments:JSON.stringify({productIds:['ccw-lgr-7000xli','ccw-xpower-x400']})}}])[0].content);
 assert.equal(result.ok,true);assert.match(result.data.relationship,/do not treat as substitutes/);
 assert.equal(buildProductGuidance({},result.data.products).references.length,2);
 assert.equal(result.limits.canPurchase,false);
});

test('visitor guide uses bounded catalogue tools and draft IDs; stale responses stay detached',async()=>{
 const {initProductAdvice}=await import('./expo-advice.mjs');const original=globalThis.document,created=[];
 const make=tag=>{const n={tag,value:'',children:[],dataset:{},isConnected:true,append(...kids){this.children.push(...kids);if(this.tag==='select'&&!this.value)this.value=kids[0]?.value||''},replaceChildren(...kids){this.children=kids},setAttribute(){},focus(){},closest(){return {open:true}}};created.push(n);return n};
 globalThis.document={createElement:make,createTextNode:text=>({textContent:text})};
 try{
  const calls=[],added=[],adapter=createHostAdapter(snapshot);
  const tool=async(name,args={})=>{calls.push({name,args});const result=JSON.parse(adapter([{id:'call-'+calls.length,type:'function',function:{name,arguments:JSON.stringify(args)}}])[0].content);assert.equal(result.ok,true);return result.data};
  const container=make('main'),ui=initProductAdvice({show(){},container,tool,onAddDraft:id=>{added.push(id);return true}});
  await ui.open();assert.equal(calls[0].name,'catalogue_list');
  const checkboxes=created.filter(n=>n.type==='checkbox');for(const box of checkboxes.slice(0,2)){box.checked=true;box.onchange()}
  await created.find(n=>n.textContent==='Compare selected references').onclick();assert.deepEqual(calls[1],{name:'catalogue_compare',args:{productIds:['ccw-lgr-7000xli','ccw-xpower-x400']}});
  await created.find(n=>n.textContent==='Add reference to draft').onclick();assert.deepEqual(added,['ccw-lgr-7000xli']);
  let resolve;const delayed=initProductAdvice({show(){},container,tool:()=>new Promise(r=>{resolve=r})});const opening=delayed.open();
  const stale=created.filter(n=>n.className==='product-advice').at(-1);stale.isConnected=false;resolve({products:snapshot.products});await opening;assert.ok(!stale.children.some(n=>n.tag==='a'));
 }finally{if(original===undefined)delete globalThis.document;else globalThis.document=original;}
});

test('unknown variant availability does not acquire an out-of-stock claim',()=>{
 const products=structuredClone(snapshot.products);products[0].source.status='official-feed-retrieved';products[0].source.retrievedAt='2026-10-03T00:00:00Z';products[0].availability=false;products[0].variants=[{available:null}];
 assert.equal(buildProductGuidance({},products).references[0].availabilityAtCheck,null);
 products[0].variants=[{available:false},{available:null}];assert.equal(buildProductGuidance({},products).references[0].availabilityAtCheck,null);
 products[0].variants=[{available:false}];assert.equal(buildProductGuidance({},products).references[0].availabilityAtCheck,false);
});
