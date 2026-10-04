import test from 'node:test';
import assert from 'node:assert/strict';
import {validateCommercialDraft,portableCommercialDraft,journeyTypes} from './expo-commercial.mjs';
const draft={kind:'booth',name:'Example Person',business:'Example Studio',email:'visitor@example.com',website:'https://example.com/',message:'Please discuss an original exhibit preview.'};
test('all three journeys validate bounded proposals without reserving anything',()=>{for(const kind of journeyTypes){const input={...draft,kind};const result=validateCommercialDraft(input);assert.equal(result.ok,true);const portable=portableCommercialDraft(input);assert.equal(portable.status,'local-draft-not-submitted');assert.ok(!('price' in portable));assert.ok(!('booking' in portable));assert.ok(!('approved' in portable));assert.ok(!('zones' in portable));}});
test('reject malformed contact, non-text and oversized fields',()=>{for(const bad of [{email:'missing-domain'},{name:42},{message:'x'.repeat(1201)},{name:'bad\u0000name'},{kind:'paid-member'},{business:''}])assert.equal(validateCommercialDraft({...draft,...bad}).ok,false);assert.equal(validateCommercialDraft({...draft,kind:'member',business:''}).ok,true);});
test('reject unsafe links, credential URLs and injected transaction or visitor fields',()=>{for(const website of ['javascript:alert(1)','http://example.com','https://name:password@example.com'])assert.equal(validateCommercialDraft({...draft,website}).ok,false);for(const key of ['approved','price','stock','booking','zones'])assert.equal(validateCommercialDraft({...draft,[key]:true}).ok,false);});
test('portable draft preserves proposal as data and clearly dates historical offers',()=>{const proposed={...draft,message:'<script>example text</script>'};const result=portableCommercialDraft(proposed);assert.equal(result.message,proposed.message);assert.equal(result.historicalOffer.recordedDate,'2026-09-29');assert.equal(result.historicalOffer.source,'TODO/README.md');assert.equal(result.historicalOffer.currentAvailability,'unconfirmed');assert.equal(result.historicalOffer.currentContractApproval,'unconfirmed');assert.ok(!portableCommercialDraft({...draft,kind:'member'}).historicalOffer);assert.throws(()=>portableCommercialDraft({...draft,email:''}),/INVALID_COMMERCIAL_DRAFT/);});

test('session draft review, restoration and deletion work without external operations',async()=>{
 const {initCommercialJourneys}=await import('./expo-commercial.mjs');
 const original=globalThis.document,created=[];const records=new Map();
 const make=tag=>{const n={tag,children:[],value:'',append(...kids){this.children.push(...kids)},setAttribute(){},removeAttribute(){},setCustomValidity(){},focus(){},reportValidity(){}};created.push(n);return n};
 globalThis.document={createElement:make};const container=make('div'),show=()=>{created.length=0;container.children=[]},storage={getItem:k=>records.get(k),setItem:(k,v)=>records.set(k,v)};
 try{
  const ui=initCommercialJourneys({show,body:container,storage});ui.open('booth');
  const form=created.find(n=>n.tag==='form');for(const [key,value]of Object.entries(draft))if(key!=='kind')created.find(n=>n.name===key).value=value;
  form.onsubmit({preventDefault(){}});
  assert.equal(JSON.parse(records.get('coastal-commercial-drafts-v1')).booth.email,draft.email);
  assert.ok(created.some(n=>n.textContent==='Draft saved in this browser tab.'));
  const restored=initCommercialJourneys({show,body:container,storage});restored.open('booth');assert.equal(created.find(n=>n.name==='email').value,draft.email);
  created.find(n=>n.textContent==='Delete this local draft').onclick();assert.equal(JSON.parse(records.get('coastal-commercial-drafts-v1')).booth,undefined);assert.equal(created.find(n=>n.name==='email').value,'');
 }finally{if(original===undefined)delete globalThis.document;else globalThis.document=original;}
});

test('canonical website expansion remains bounded through export and restoration',()=>{
 const input={...draft,website:'https://example.test/'+ '\u4e00'.repeat(100)};
 const result=validateCommercialDraft(input);
 assert.equal(result.ok,false);
 assert.match(result.errors.website,/limit/);
 const bounded=validateCommercialDraft({...draft,website:'https://example.test/'+ '\u4e00'.repeat(20)});
 assert.equal(bounded.ok,true);
 assert.doesNotThrow(()=>portableCommercialDraft(bounded.draft));
 assert.equal(validateCommercialDraft(bounded.draft).ok,true);
});
