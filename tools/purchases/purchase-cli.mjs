#!/usr/bin/env node
import {snapshot as catalogue} from './catalogue-feed.mjs';
import {projectCatalogue,validateCatalogue} from './catalogue-policy.mjs';
import path from 'node:path';
import readline from 'node:readline';
import {fileURLToPath} from 'node:url';
const LIMIT=65536;
const object=(v)=>v!==null&&typeof v==='object'&&!Array.isArray(v);
function fail(code){throw Object.assign(new Error(code),{code});}
function fields(v,allowed){if(!object(v)||Object.keys(v).some(k=>!allowed.includes(k)))fail('INVALID_ARGUMENTS');}
function string(v,max=200){if(typeof v!=='string'||!v.trim()||v.length>max)fail('INVALID_ARGUMENTS');return v.trim();}
function product(id){const p=catalogue.products.find(p=>p.id===string(id,80));if(!p)fail('UNKNOWN_PRODUCT');return structuredClone(p);}
function ids(v){if(!Array.isArray(v)||v.length<2||v.length>6||new Set(v).size!==v.length)fail('INVALID_ARGUMENTS');return v.map(product);}
export const tools=[
 {type:'function',function:{name:'catalogue_list',description:'List the bounded CCW catalogue snapshot. Prices and stock are unconfirmed. Does not fetch, recommend suitability or purchase.',parameters:{type:'object',properties:{},additionalProperties:false}}},
 {type:'function',function:{name:'catalogue_search',description:'Search factual product names and categories in the snapshot.',parameters:{type:'object',properties:{query:{type:'string',minLength:1,maxLength:200}},required:['query'],additionalProperties:false}}},
 {type:'function',function:{name:'catalogue_get',description:'Read a product reference, its official URL and source status.',parameters:{type:'object',properties:{productId:{type:'string',maxLength:80}},required:['productId'],additionalProperties:false}}},
 {type:'function',function:{name:'catalogue_compare',description:'Compare two to six references. Different equipment categories are complementary, not automatically interchangeable. No invented performance or price comparison.',parameters:{type:'object',properties:{productIds:{type:'array',items:{type:'string'},minItems:2,maxItems:6,uniqueItems:true}},required:['productIds'],additionalProperties:false}}},
 {type:'function',function:{name:'basket_preview',description:'Return an unpriced draft selection for visitor review. No remote basket, reservation, checkout or payment is created.',parameters:{type:'object',properties:{items:{type:'array',minItems:1,maxItems:20,items:{type:'object',properties:{productId:{type:'string'},quantity:{type:'integer',minimum:1,maximum:99}},required:['productId','quantity'],additionalProperties:false}}},required:['items'],additionalProperties:false}}}
];
export function createExecutor(trustedCatalogue,{now=Date.now}={}){
 if(typeof now!=='function')fail('INVALID_CLOCK');
 const stored=structuredClone(validateCatalogue(trustedCatalogue));
 let catalogue=projectCatalogue(stored,now());
 function product(id){const p=catalogue.products.find(p=>p.id===string(id,80));if(!p)fail('UNKNOWN_PRODUCT');return structuredClone(p);}
 function ids(v){if(!Array.isArray(v)||v.length<2||v.length>6||new Set(v).size!==v.length)fail('INVALID_ARGUMENTS');return v.map(product);}
 return function execute(request){
 catalogue=projectCatalogue(stored,now());
 fields(request,['tool','arguments']);
 const args=request.arguments??{}; let result;
 switch(request.tool){
 case 'catalogue_list':fields(args,[]);result={products:structuredClone(catalogue.products)};break;
 case 'catalogue_search':fields(args,['query']);{const q=string(args.query).toLocaleLowerCase('en-AU');result={query:q,products:catalogue.products.filter(p=>[p.name,p.category,p.vendor,...p.tags].join(' ').toLocaleLowerCase('en-AU').includes(q))};}break;
 case 'catalogue_get':fields(args,['productId']);result={product:product(args.productId)};break;
 case 'catalogue_compare':fields(args,['productIds']);{const ps=ids(args.productIds);result={products:ps,relationship:new Set(ps.map(p=>p.category)).size>1?'Different equipment categories; do not treat as substitutes.':'Same broad category; suitability and specifications require verification.',ranking:null};}break;
 case 'basket_preview':fields(args,['items']);{
 if(!Array.isArray(args.items)||args.items.length<1||args.items.length>20)fail('INVALID_ARGUMENTS');
 const seen=new Set(),items=args.items.map(i=>{
 fields(i,['productId','quantity']);const p=product(i.productId);
 if(!Number.isSafeInteger(i.quantity)||i.quantity<1||i.quantity>99||seen.has(p.id))fail('INVALID_ARGUMENTS');seen.add(p.id);
 return{productId:p.id,name:p.name,vendor:p.vendor,quantity:i.quantity,productUrl:p.source.url,sourceStatus:p.source.status,sourceCheckedAt:p.source.retrievedAt,sourceCurrent:p.source.current,unitPrice:null,lineTotal:null};
 });
 result={status:'draft-unpriced',items,subtotal:null,shipping:null,tax:null,total:null,currency:null,orderCreated:false,remoteCartCreated:false,checkoutUrl:null,requiresLiveRevalidation:['product identity and variant','current price and currency','stock and fulfilment','shipping and tax','visitor confirmation']};}break;
 default:fail('UNSUPPORTED_TOOL');
 }
 return{ok:true,schemaVersion:1,data:result,provenance:{catalogueVersion:catalogue.version,reviewedAt:catalogue.reviewedAt,live:catalogue.live===true,freshness:catalogue.freshness},limits:{adviceOnly:true,canPurchase:false,canReserveStock:false,canChangeRemoteCart:false}};
}
}
export const execute=createExecutor(catalogue);
export function respond(raw){
 try{if(typeof raw!=='string'||Buffer.byteLength(raw)>LIMIT)fail('REQUEST_TOO_LARGE');return execute(JSON.parse(raw));}
 catch(e){return{ok:false,error:{code:e.code??(e instanceof SyntaxError?'INVALID_JSON':'REQUEST_FAILED')},limits:{canPurchase:false}};}
}
async function main(){
 const args=process.argv.slice(2);
 if(args.length===1&&args[0]==='--tools'){console.log(JSON.stringify({tools},null,2));return;}
 if(args.length===1&&args[0]==='--stdio'){
 // JSON Lines tool adapter; this is not the MCP JSON-RPC protocol.
 const input=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
 for await(const line of input){if(line.trim())process.stdout.write(JSON.stringify(respond(line))+'\n');}
 return;
 }
 if(args.length===2&&args[0]==='--request'){
 const response=respond(args[1]);console.log(JSON.stringify(response,null,2));if(!response.ok)process.exitCode=1;return;
 }
 console.error('Usage: node purchase-cli.mjs --tools | --stdio | --request <JSON>');process.exitCode=1;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(()=>{console.error('CLI_FAILED');process.exitCode=1});
