// These identities are the reviewed CCW references, not an arbitrary URL allowlist.
export const referenceSources=Object.freeze(Object.fromEntries([
 ['ccw-lgr-7000xli','dri-eaz-dehumidifier-lgr-7000xl-230volt'],
 ['ccw-xpower-x400','xpower-airmover-x400-1-2hp'],
 ['ccw-razorback-maxxair','razorback-maxxair-aam-axial-air-mover'],
 ['ccw-totalcheck','delmhorst-totalcheck-with-case-rh-t-sensor-cable'],
 ['ccw-techcheck','delmhorst-techcheck-plus-with-case'],
 ['ccw-probe','delmhorst-21-e-deep-wall-probe-with-3-25inch-penetration'],
 ['ccw-decon30','benefect-decon-30-disinfectant-cleaner-gal'],
 ['ccw-botanical','benefect-original-botanical-disinfectant-gal'],
 ['ccw-atomic','benefect-atomic-fire-soot-degreaser-gal']
].map(([id,handle])=>[id,'https://ccwonline.com.au/products/'+handle])));
export const CATALOGUE_MAX_AGE_MS=30*60*1000;
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const text=(value,max)=>typeof value==='string'&&value.trim().length>0&&value.length<=max;
const fail=code=>{throw Object.assign(new Error(code),{code});};

export function observedAvailability(variants){
 if(!Array.isArray(variants)||variants.length===0)return null;
 if(variants.some(v=>v?.available===true))return true;
 return variants.every(v=>v?.available===false)?false:null;
}

export function validateCatalogue(catalogue){
 if(!object(catalogue)||!text(catalogue.version,80)||!Array.isArray(catalogue.products)||catalogue.products.length!==Object.keys(referenceSources).length)fail('INVALID_CATALOGUE');
 const seen=new Set();
 for(const product of catalogue.products){
  if(!object(product)||typeof product.id!=='string'||!Object.hasOwn(referenceSources,product.id)||seen.has(product.id)||!object(product.source)||product.source.url!==referenceSources[product.id])fail('UNTRUSTED_SOURCE');
  seen.add(product.id);
  if(!text(product.name,240)||!text(product.category,120)||!text(product.vendor,120)||!Array.isArray(product.tags)||product.tags.length>30||product.tags.some(tag=>!text(tag,80)))fail('INVALID_CATALOGUE');
  if(!text(product.source.status,80))fail('INVALID_CATALOGUE');
 }
 return catalogue;
}

// Project the stored observation at read time so long-lived hosts cannot retain live claims.
export function projectCatalogue(trustedCatalogue,now=Date.now()){
 validateCatalogue(trustedCatalogue);
 if(!Number.isSafeInteger(now)||now<0)fail('INVALID_CLOCK');
 const catalogue=structuredClone(trustedCatalogue);
 let checked=0,stale=0;
 for(const product of catalogue.products){
  product.price=null;product.currency=null;
  const source=product.source,time=typeof source.retrievedAt==='string'?Date.parse(source.retrievedAt):NaN;
  const verified=source.status==='official-feed-retrieved'&&source.endpoint===referenceSources[product.id]+'.js'&&Number.isFinite(time)&&time<=now;
  const current=verified&&now-time<CATALOGUE_MAX_AGE_MS;
  source.current=current;source.maxAgeMs=CATALOGUE_MAX_AGE_MS;
  source.expiresAt=verified?new Date(time+CATALOGUE_MAX_AGE_MS).toISOString():null;
  if(current){checked++;source.ageMs=now-time;product.availability=observedAvailability(product.variants);}
  else{
   product.availability=null;
   if(Array.isArray(product.variants))product.variants=product.variants.map(variant=>({...variant,available:null}));
   if(verified||source.status==='official-feed-stale'){
    stale++;source.status='official-feed-stale';source.freshness='Feed observation has expired; confirm current information on the official product page.';
   }else if(source.status==='official-feed-retrieved'){
    source.status='feed-unavailable';source.error='INVALID_PROVENANCE';source.freshness='Feed provenance is invalid; use the official product page.';
   }
   source.ageMs=Number.isFinite(time)&&time<=now?now-time:null;
  }
 }
 catalogue.live=checked>0;
 catalogue.freshness={evaluatedAt:new Date(now).toISOString(),maxAgeMs:CATALOGUE_MAX_AGE_MS,checked,stale,unverified:catalogue.products.length-checked-stale,basis:'Time of retrieval, not the supplier stock update time.'};
 return catalogue;
}
