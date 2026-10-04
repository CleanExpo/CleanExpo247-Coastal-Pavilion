import {tools,createExecutor} from './purchase-cli.mjs';
export {tools};
const allowed=new Set(tools.map(t=>t.function.name));
// Trusted host supplies catalogue. Models can supply only function names and arguments.
export function createHostAdapter(catalogue){
 const execute=createExecutor(catalogue);
 return function dispatchToolCalls(calls){
  if(!Array.isArray(calls)||calls.length<1||calls.length>8)throw new Error('INVALID_TOOL_BATCH');
  const seen=new Set();
  return calls.map(call=>{
   if(!call||typeof call.id!=='string'||call.id.length>100||seen.has(call.id))throw new Error('INVALID_TOOL_ID');
   seen.add(call.id);let response;
   try{
    if(call.type!=='function'||!allowed.has(call.function?.name))throw new Error('UNSUPPORTED_TOOL');
    const raw=call.function.arguments;
    if(typeof raw!=='string'||Buffer.byteLength(raw)>65536)throw new Error('INVALID_ARGUMENTS');
    response=execute({tool:call.function.name,arguments:JSON.parse(raw)});
   }catch(e){response={ok:false,error:{code:e.code||e.message||'INVALID_ARGUMENTS'},limits:{canPurchase:false}};}
   return {role:'tool',tool_call_id:call.id,content:JSON.stringify(response)};
  });
 };
}
