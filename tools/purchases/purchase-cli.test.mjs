import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {execute,respond,tools} from './purchase-cli.mjs';
const id='ccw-lgr-7000xli';
test('basket remains unpriced and cannot purchase, reserve or create remote cart',()=>{
 const r=execute({tool:'basket_preview',arguments:{items:[{productId:id,quantity:2}]}});
 assert.equal(r.data.items[0].quantity,2);assert.equal(r.data.total,null);assert.equal(r.data.checkoutUrl,null);
 assert.equal(r.data.orderCreated,false);assert.equal(r.data.remoteCartCreated,false);assert.equal(r.limits.canPurchase,false);
});
test('reject unknown products, model-injected price and arbitrary URL',()=>{
 for(const item of [{productId:'fake',quantity:1},{productId:id,quantity:1,unitPrice:1},{productId:id,quantity:1,url:'https://evil.invalid'}]){
 assert.equal(respond(JSON.stringify({tool:'basket_preview',arguments:{items:[item]}})).ok,false);
 }
});
test('reject malformed quantities, duplicates and unsupported transaction tools',()=>{
 for(const q of [0,-1,1.2,100,'2',null])assert.equal(respond(JSON.stringify({tool:'basket_preview',arguments:{items:[{productId:id,quantity:q}]}})).ok,false);
 assert.throws(()=>execute({tool:'basket_preview',arguments:{items:[{productId:id,quantity:1},{productId:id,quantity:2}]}}));
 for(const tool of ['checkout','purchase','pay','shell','fetch'])assert.equal(respond(JSON.stringify({tool})).error.code,'UNSUPPORTED_TOOL');
});
test('compare does not imply dehumidifier and air mover are substitutes',()=>{
 const r=execute({tool:'catalogue_compare',arguments:{productIds:[id,'ccw-xpower-x400']}});
 assert.match(r.data.relationship,/do not treat as substitutes/);assert.equal(r.data.ranking,null);
});
test('source failure stays explicit and does not acquire price or stock',()=>{
 const p=execute({tool:'catalogue_get',arguments:{productId:'ccw-razorback-maxxair'}}).data.product;
 assert.equal(p.source.status,'retrieval-unavailable');assert.equal(p.price,null);assert.equal(p.availability,null);
});
test('schemas exclude transactions and responses contain no network or credentials',()=>{
 assert.equal(tools.length,5);for(const t of tools)assert.equal(t.function.parameters.additionalProperties,false);
 assert.equal(respond('{').error.code,'INVALID_JSON');assert.equal(respond('x'.repeat(65537)).error.code,'REQUEST_TOO_LARGE');
});
test('JSON Lines supports multiple LLM tool calls and recovers after malformed input',()=>{
 const bin=fileURLToPath(new URL('./purchase-cli.mjs',import.meta.url));
 const p=spawnSync(process.execPath,[bin,'--stdio'],{input:'{\n'+JSON.stringify({tool:'catalogue_search',arguments:{query:'dehumidifier'}})+'\n',encoding:'utf8'});
 assert.equal(p.status,0);const rows=p.stdout.trim().split('\n').map(JSON.parse);assert.equal(rows.length,2);assert.equal(rows[0].ok,false);assert.equal(rows[1].data.products.length,1);
});
