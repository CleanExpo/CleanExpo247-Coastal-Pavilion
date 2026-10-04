export const adviceGoals=Object.freeze([
 {id:'all',label:'Explore all catalogue references',categories:null,questions:['Confirm the current product identity and variant.','Check manufacturer specifications and job-specific suitability.']},
 {id:'drying',label:'Explore drying equipment',categories:['Dehumidifier','Air mover'],questions:['Ask about operating conditions, capacity, power supply and placement.','A room-specific drying plan and equipment quantities need assessment.']},
 {id:'measurement',label:'Explore moisture measurement',categories:['Moisture meter','Probe'],questions:['Confirm the material, measurement method and required calibration.','Check probe compatibility with the selected instrument.']},
 {id:'chemicals',label:'Explore cleaning chemical references',categories:['Cleaning chemical'],questions:['Read the current SDS and product label before selecting a chemical.','Confirm permitted use, surface compatibility and application requirements with the supplier.']}
]);
const officialURL=raw=>{try{const u=new URL(raw);return u.origin==='https://ccwonline.com.au'&&!u.username&&!u.password&&/^\/products\/[a-z0-9-]+$/.test(u.pathname)&&!u.search&&!u.hash?u.href:null}catch{return null}};
export function buildProductGuidance({goal='all',query=''}={},products){
 const chosen=adviceGoals.find(g=>g.id===goal);if(!chosen||typeof query!=='string'||query.length>200)throw Error('INVALID_ADVICE_FILTER');
 if(!Array.isArray(products)||products.length>50)throw Error('INVALID_CATALOGUE');
 const seen=new Set(),q=query.trim().toLocaleLowerCase('en-AU');
 const references=products.map(p=>{
  if(!p||typeof p.id!=='string'||p.id.length>80||seen.has(p.id)||typeof p.name!=='string'||!p.name||p.name.length>240||typeof p.category!=='string'||!officialURL(p.source?.url))throw Error('INVALID_CATALOGUE');
  seen.add(p.id);const time=Date.parse(p.source.retrievedAt),checked=p.source.status==='official-feed-retrieved'&&Number.isFinite(time);
  const variants=Array.isArray(p.variants)?p.variants:null,observed=variants?(variants.some(v=>v.available===true)?true:variants.length&&variants.every(v=>v.available===false)?false:null):typeof p.availability==='boolean'?p.availability:null;
  return {id:p.id,name:p.name,category:p.category,url:officialURL(p.source.url),sourceStatus:p.source.status||'unverified',checkedAt:checked?new Date(time).toISOString():null,
   availabilityAtCheck:checked?observed:null,
   price:null,currency:null,specifications:'Not independently verified in this guide',ranking:null};
 }).filter(p=>(!chosen.categories||chosen.categories.includes(p.category))&&(!q||[p.name,p.category].join(' ').toLocaleLowerCase('en-AU').includes(q)));
 return {goal:chosen.id,label:chosen.label,references,questions:[...chosen.questions],basis:'Filtered from catalogue names and categories; no suitability recommendation or performance ranking.',priceStatus:'Prices, currency, shipping, tax and totals are unconfirmed here. Check the official product page.',availabilityStatus:'Availability is a dated feed observation, not a stock reservation or delivery promise.'};
}
const element=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const action=(text,fn)=>{const b=element('button',text);b.type='button';b.onclick=fn;return b};
function sourceLine(p){return p.checkedAt?'Official feed checked '+new Date(p.checkedAt).toLocaleString('en-AU',{timeZone:'Australia/Brisbane'}):'Current feed unavailable or unverified; check the official page.'}
function availabilityLine(p){return p.availabilityAtCheck===null?'Availability unconfirmed.':p.availabilityAtCheck?'At least one variant was available at that check; confirm the variant and current stock.':'No variant was available at that check; confirm current stock.'}
export function initProductAdvice({show,body,container,tool,onAddDraft,onBasket,onCatalogue}={}){
 container=container||body;if(typeof show!=='function'||!container||typeof tool!=='function')throw Error('ADVICE_UI_REQUIRED');
 let generation=0;
 async function open(){
  const version=++generation;show('Explore your product options','CARPET CLEANERS WAREHOUSE');
  const wrap=element('section',undefined,'product-advice');container.append(wrap);
  wrap.append(element('p','Choose what you want to explore. This guide filters genuine catalogue references and prepares comparison questions; it does not size a job or select a technically suitable product.','advice-notice'));
  const form=element('form'),goalLabel=element('label','I want to explore'),goal=element('select');goal.id='advice-goal';goalLabel.htmlFor=goal.id;
  for(const g of adviceGoals){const option=element('option',g.label);option.value=g.id;goal.append(option)}goalLabel.append(goal);
  const queryLabel=element('label','Filter product names or categories'),query=element('input');query.id='advice-query';query.maxLength=200;query.type='search';queryLabel.htmlFor=query.id;queryLabel.append(query);
  const apply=element('button','Explore references');apply.type='submit';form.append(goalLabel,queryLabel,apply);wrap.append(form);
  const status=element('p','Loading catalogue references…');status.setAttribute('role','status');status.setAttribute('aria-live','polite');wrap.append(status);
  const summary=element('div'),list=element('div',undefined,'advice-products'),comparison=element('section',undefined,'advice-comparison'),selected=new Set();wrap.append(summary,list,comparison);
  const controls=element('div',undefined,'advice-actions'),compare=action('Compare selected references',async()=>{
   if(selected.size<2){status.textContent='Select two to six references to compare.';return}
   compare.disabled=true;try{const result=await tool('catalogue_compare',{productIds:[...selected]});if(!current())return;const checked=buildProductGuidance({},result.products);
    if(checked.references.length!==selected.size||checked.references.some(p=>!selected.has(p.id)))throw Error('INVALID_COMPARISON');
    comparison.replaceChildren(element('h3','Your comparison'),element('p',result.relationship),element('p','Price, capacity, power use, noise, compatibility and suitability have not been verified for comparison. No product is ranked best.'));
    const dl=element('dl');for(const p of checked.references)dl.append(element('dt',p.name),element('dd',p.category+' · '+sourceLine(p)+' · '+availabilityLine(p)));comparison.append(dl);status.textContent=checked.references.length+' references compared using the catalogue tool.';
   }catch{if(current())status.textContent='Comparison unavailable. Use the official product pages to confirm details.'}finally{if(current())compare.disabled=false}
  });controls.append(compare);if(onBasket)controls.append(action('View draft basket',onBasket));if(onCatalogue)controls.append(action('Browse catalogue',onCatalogue));wrap.append(controls);
  const current=()=>version===generation&&wrap.isConnected&&wrap.closest('dialog')?.open!==false;
  let products=[];function render(){
   const data=buildProductGuidance({goal:goal.value,query:query.value},products);selected.clear();comparison.replaceChildren();summary.replaceChildren(element('p',data.basis),element('p',data.priceStatus),element('p',data.availabilityStatus));
   const questions=element('ul');for(const text of data.questions)questions.append(element('li',text));summary.append(element('h3','Questions to confirm before selecting'),questions);list.replaceChildren();
   for(const p of data.references){const card=element('article');card.dataset.adviceProduct=p.id;const a=element('a',p.name+' ↗');a.href=p.url;a.target='_blank';a.rel='noopener noreferrer';card.append(a,element('p',p.category),element('p',sourceLine(p)),element('p',availabilityLine(p)),element('p','Price and currency: unconfirmed here.'));
    const label=element('label'),checkbox=element('input');checkbox.type='checkbox';checkbox.setAttribute('aria-label','Compare reference '+p.name);label.append(checkbox,document.createTextNode(' Compare reference'));checkbox.onchange=()=>{if(checkbox.checked&&selected.size>=6){checkbox.checked=false;status.textContent='Compare at most six references.';return}checkbox.checked?selected.add(p.id):selected.delete(p.id)};card.append(label);
    if(onAddDraft)card.append(action('Add reference to draft',async()=>{try{const result=await onAddDraft(p.id);if(current())status.textContent=result===false?'Draft quantity limit reached.':p.name+' added to your local draft. No order or reservation created.';}catch{if(current())status.textContent='Could not update the local draft.'}}));list.append(card);
   }status.textContent=data.references.length?data.references.length+' catalogue references match your exploration.':'No matching references. Try another category or clear the filter.';
  }
  form.onsubmit=e=>{e.preventDefault();try{render()}catch{status.textContent='Choose a recognised category and keep the search within 200 characters.'}};
  try{const result=await tool('catalogue_list');if(!current())return;products=result.products;render();goal.focus()}catch{if(current()){status.textContent='Catalogue guidance is unavailable. The official CCW catalogue remains accessible.';const a=element('a','Open official CCW catalogue ↗');a.href='https://ccwonline.com.au/';a.target='_blank';a.rel='noopener noreferrer';wrap.append(a)}}
 }
 return {open};
}
