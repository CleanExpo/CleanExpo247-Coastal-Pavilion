import fs from 'node:fs';
const base=JSON.parse(fs.readFileSync(new URL('./catalogue.json',import.meta.url),'utf8'));
const extra=[
 ['ccw-totalcheck','Delmhorst TotalCheck 3 in 1','Moisture meter','delmhorst-totalcheck-with-case-rh-t-sensor-cable'],
 ['ccw-techcheck','Delmhorst TechCheck Plus 2 in 1','Moisture meter','delmhorst-techcheck-plus-with-case'],
 ['ccw-probe','Delmhorst 21-E Deep Wall Probe','Probe','delmhorst-21-e-deep-wall-probe-with-3-25inch-penetration'],
 ['ccw-decon30','Benefect Decon 30','Cleaning chemical','benefect-decon-30-disinfectant-cleaner-gal'],
 ['ccw-botanical','Benefect Botanical Disinfectant','Cleaning chemical','benefect-original-botanical-disinfectant-gal'],
 ['ccw-atomic','Benefect Atomic Fire & Soot Degreaser','Cleaning chemical','benefect-atomic-fire-soot-degreaser-gal']
];
export const snapshot={...base,version:'coastal-catalogue-2',products:[...base.products,...extra.map(([id,name,category,handle])=>({id,name,category,vendor:'Carpet Cleaners Warehouse',tags:[category.toLowerCase()],source:{url:'https://ccwonline.com.au/products/'+handle,status:'inherited-reference',retrievedAt:null,freshness:'Current official listing has not yet been checked.'},price:null,availability:null,suitability:'Specifications, SDS and job-specific suitability require verification.'}))]};
export async function refreshCatalogue(fetcher=fetch){
 const products=await Promise.all(snapshot.products.map(async original=>{
  const p=structuredClone(original),now=new Date().toISOString();p.price=null;p.availability=null;
  try{
   const url=new URL(p.source.url);if(url.origin!=='https://ccwonline.com.au'||!/^\/products\/[a-z0-9-]+$/.test(url.pathname))throw new Error('UNTRUSTED_SOURCE');
   const r=await fetcher(url.href+'.js',{signal:AbortSignal.timeout(12000),redirect:'error',headers:{Accept:'application/json'}});
   if(!r.ok)throw new Error('HTTP_'+r.status);
   const text=await r.text();if(text.length>1048576)throw new Error('RESPONSE_TOO_LARGE');
   const v=JSON.parse(text);if(v.handle!==url.pathname.split('/').pop()||typeof v.title!=='string'||!Array.isArray(v.variants)||!v.variants.length)throw new Error('INVALID_PRODUCT');
   p.name=v.title.slice(0,240);p.variants=v.variants.slice(0,100).map(x=>({id:String(x.id),title:String(x.title).slice(0,120),priceMinor:Number.isSafeInteger(x.price)&&x.price>=0?x.price:null,available:typeof x.available==='boolean'?x.available:null}));
   p.source={...p.source,status:'official-feed-retrieved',retrievedAt:now,freshness:'Official product feed retrieved now; variant availability may change.',endpoint:url.href+'.js'};
   p.availability=p.variants.some(v=>v.available===true);p.currency=null;p.price=null;
   p.source.currencyStatus='Feed has no currency field. Display amounts only on the official product page.';
  }catch(e){p.source={...p.source,status:'feed-unavailable',lastAttemptAt:now,error:String(e.message).slice(0,80),freshness:'Unverified reference; use the official product page.'};}
  return p;
 }));
 return {...snapshot,reviewedAt:new Date().toISOString(),products,live:products.some(p=>p.source.status==='official-feed-retrieved')};
}
