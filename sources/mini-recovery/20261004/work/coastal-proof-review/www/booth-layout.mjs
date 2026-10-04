export function validateBoothLayout(library,input){
 if(!input||input.schema!=='coastal-booth-layout-v1'||Object.keys(input).some(k=>!['schema','businessName','items'].includes(k)))throw Error('INVALID_LAYOUT');
 if(typeof input.businessName!=='string'||!input.businessName.trim()||input.businessName.length>60||/[\u0000-\u001f]/.test(input.businessName))throw Error('INVALID_BUSINESS_NAME');
 if(!Array.isArray(input.items)||input.items.length>library.limits.maxItems)throw Error('MODULE_LIMIT');
 const wallBoxes=[],boxes=[],items=input.items.map(i=>{
  if(!i||Object.keys(i).some(k=>!['module','x','z'].includes(k)))throw Error('INVALID_MODULE_FIELDS');
  const m=library.modules.find(m=>m.id===i.module);if(!m||!Number.isFinite(i.x)||!Number.isFinite(i.z))throw Error('UNKNOWN_MODULE');
  const [w,,d]=m.size;if(Math.abs(i.x)+w/2>library.booth.width/2||Math.abs(i.z)+d/2>library.booth.depth/2)throw Error('OUTSIDE_BOOTH');
  if(m.mount==='wall'&&Math.abs(i.z+1.88)>.01)throw Error('WALL_ATTACHMENT_REQUIRED');
  if(m.mount==='wall'){const b={x0:i.x-w/2,x1:i.x+w/2};if(wallBoxes.some(a=>b.x0<a.x1&&b.x1>a.x0))throw Error('MODULES_OVERLAP');wallBoxes.push(b);}
  if(m.mount==='floor'){
   if(i.x-w/2<library.limits.centralAisle/2&&i.x+w/2> -library.limits.centralAisle/2)throw Error('KEEP_CENTRAL_AISLE_CLEAR');
   const b={x0:i.x-w/2,x1:i.x+w/2,z0:i.z-d/2,z1:i.z+d/2};if(boxes.some(a=>b.x0<a.x1&&b.x1>a.x0&&b.z0<a.z1&&b.z1>a.z0))throw Error('MODULES_OVERLAP');boxes.push(b);
  }
  return {module:m.id,x:i.x,z:i.z};
 });
 return {schema:input.schema,businessName:input.businessName.trim(),items};
}
