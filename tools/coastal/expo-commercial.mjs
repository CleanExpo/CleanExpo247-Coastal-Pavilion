const KEY='coastal-commercial-drafts-v1';
export const journeyTypes=Object.freeze(['booth','sponsor','member']);
const titles={booth:'Exhibit in the Coastal Pavilion',sponsor:'Explore a sponsorship',member:'Build your member opportunity profile'};
const offers={booth:'Historical founding offer: A$490/month + GST; first ten; rate locked for twelve months.',sponsor:'Historical hall sponsorship offer: A$1,500/month + GST; one proposed slot.'};
const fields={name:80,business:100,email:160,website:240,message:1200};
export function validateCommercialDraft(input){
 const errors={},clean={};
 if(!input||typeof input!=='object'||Array.isArray(input))return {ok:false,errors:{form:'Enter your draft details.'}};
 if(!journeyTypes.includes(input.kind))return {ok:false,errors:{kind:'Choose a recognised journey.'}};
 clean.kind=input.kind;
 for(const [key,max]of Object.entries(fields)){const value=input[key];if(value!==undefined&&typeof value!=='string'){errors[key]='Use text for this field.';continue}clean[key]=(value||'').trim();if(clean[key].length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(clean[key]))errors[key]='Use valid text within the stated limit.';}
 for(const key of ['name','email','message'])if(!clean[key])errors[key]='Complete this field.';
 if(clean.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email))errors.email='Enter a valid email address.';
 if(clean.kind!=='member'&&!clean.business)errors.business='Enter your business name.';
 if(clean.website){try{const u=new URL(clean.website);if(u.protocol!=='https:'||u.username||u.password)throw Error();clean.website=u.href;if(clean.website.length>fields.website)errors.website='Use a website address within the 240 character limit after URL encoding.';}catch{errors.website='Use a full HTTPS website address without login details.';}}
 if(Object.keys(input).some(k=>!['kind',...Object.keys(fields)].includes(k)))errors.form='The draft contains unsupported fields.';
 return {ok:!Object.keys(errors).length,errors,draft:clean};
}
export function portableCommercialDraft(input){
 const result=validateCommercialDraft(input);if(!result.ok)throw new Error('INVALID_COMMERCIAL_DRAFT');
 return {schema:'coastal-commercial-draft-v1',status:'local-draft-not-submitted',...result.draft,
 ...(offers[result.draft.kind]?{historicalOffer:{text:offers[result.draft.kind],source:'TODO/README.md',recordedDate:'2026-09-29',currentAvailability:'unconfirmed',currentContractApproval:'unconfirmed'}}:{}),
 scope:'No submission, reservation, exhibitor admission, membership, sponsorship approval, payment or earnings established.'};
}
function element(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function action(text,fn){const e=element('button',text);e.type='button';e.onclick=fn;return e}
export function initCommercialJourneys({show,container,body,storage}={}){
 container=container||body;
 if(typeof show!=='function'||!container)throw new Error('COMMERCIAL_UI_REQUIRED');
 if(storage===undefined){try{storage=globalThis.sessionStorage}catch{storage=null}}
 let drafts={};try{const saved=JSON.parse(storage?.getItem(KEY)||'{}');for(const kind of journeyTypes){const check=validateCommercialDraft(saved[kind]);if(check.ok&&check.draft.kind===kind)drafts[kind]=check.draft;}}catch{}
 const save=()=>{try{storage?.setItem(KEY,JSON.stringify(drafts));return !!storage}catch{return false}};
 const notice=()=>element('p','Private draft in this browser tab. Nothing is sent, reserved or paid. Closing the tab ends this session; browser recovery may restore it. Download a copy if you want to keep it.','commercial-notice');
 function open(kind){
  if(kind&&!journeyTypes.includes(kind))throw new Error('INVALID_COMMERCIAL_JOURNEY');
  show(kind?titles[kind]:'Exhibit, sponsor and connect','COASTAL OPPORTUNITIES');
  const wrap=element('section',undefined,'commercial');container.append(wrap);wrap.append(notice());
  if(!kind){for(const k of journeyTypes){const card=element('article');card.append(element('h3',titles[k]),element('p',k==='member'?'Describe the work, learning or trade opportunities you want to explore. Membership terms and access are not established.':k==='booth'?'Prepare your proposed exhibit and business details for review.':'Outline your audience, objectives and proposed sponsorship.'),action(drafts[k]?'Continue local draft':'Prepare local draft',()=>open(k)));wrap.append(card)}return}
  if(offers[kind])wrap.append(element('p',offers[kind]+' Recorded 29 September 2026 in TODO/README.md. Current availability and contract approval are unconfirmed. This is not a current booking offer.','commercial-offer'));
  const form=element('form');form.noValidate=true;const inputs={},previous=drafts[kind]||{};
  const labels={name:'Your name',business:kind==='member'?'Business or organisation (optional)':'Business or organisation',email:'Email for your draft',website:'Official website (optional, HTTPS)',message:kind==='member'?'What skills, services or opportunities would you like to explore?':kind==='booth'?'What would you exhibit, and what do you need from a booth?':'What would you sponsor, and what audience or objectives do you have?'};
  for(const [key,max]of Object.entries(fields)){const label=element('label'),span=element('span',labels[key]),input=element(key==='message'?'textarea':'input');input.id='commercial-'+key;input.name=key;input.maxLength=max;input.value=previous[key]||'';input.required=['name','email','message'].includes(key)||(key==='business'&&kind!=='member');if(key!=='message')input.type=key==='email'?'email':key==='website'?'url':'text';else input.rows=5;if(key==='name')input.autocomplete='name';if(key==='email')input.autocomplete='email';if(key==='business')input.autocomplete='organization';label.htmlFor=input.id;label.append(span,input,element('small',max+' characters maximum'));form.append(label);inputs[key]=input;}
  const status=element('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const submit=element('button','Review and save locally');submit.type='submit';form.append(submit,status);
  form.onsubmit=e=>{e.preventDefault();const raw={kind,...Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value]))},result=validateCommercialDraft(raw);for(const [k,i]of Object.entries(inputs)){i.setCustomValidity(result.errors[k]||'');i.setAttribute('aria-invalid',String(!!result.errors[k]));i.oninput=()=>{i.setCustomValidity('');i.removeAttribute('aria-invalid')}}if(!result.ok){status.textContent=Object.values(result.errors).join(' ');const invalid=Object.keys(inputs).find(k=>result.errors[k]);if(invalid){inputs[invalid].focus();inputs[invalid].reportValidity()}return}drafts[kind]=result.draft;const stored=save();review(kind,stored)};
  wrap.append(form,action('Back to opportunities',()=>open()));
  if(drafts[kind])wrap.append(action('Delete this local draft',()=>{delete drafts[kind];save();open(kind)}));
  inputs.name.focus();
 }
 function review(kind,stored){
  show('Review your '+(kind==='member'?'opportunity profile':kind+' enquiry'),'LOCAL DRAFT');
  const wrap=element('section',undefined,'commercial'),data=portableCommercialDraft(drafts[kind]);container.append(wrap);wrap.append(notice(),element('p',stored?'Draft saved in this browser tab.':'Session storage is unavailable. Download your draft before leaving this panel.','commercial-notice'));
  const dl=element('dl');for(const key of Object.keys(fields)){if(!data[key])continue;dl.append(element('dt',key==='message'?'Your proposal':key[0].toUpperCase()+key.slice(1)),element('dd',data[key]));}wrap.append(dl);
  if(data.historicalOffer)wrap.append(element('p',data.historicalOffer.text+' Historical source: TODO/README.md, 29 September 2026. Current availability and contract approval unconfirmed.','commercial-offer'));
  wrap.append(element('p','Next step: review your proposal with the hall operator. No external enquiry has been submitted, and no booth, sponsorship, membership or earnings are established.'));
  const status=element('p');status.setAttribute('role','status');
  const serial=()=>JSON.stringify(portableCommercialDraft(drafts[kind]),null,2);
  wrap.append(action('Edit draft',()=>open(kind)),action('Copy draft',async()=>{try{await navigator.clipboard.writeText(serial());status.textContent='Draft copied. You choose where to share it.';}catch{const text=element('textarea');text.value=serial();text.rows=12;text.setAttribute('aria-label','Portable draft for manual copying');wrap.append(text);text.focus();text.select();status.textContent='Clipboard unavailable. Select and copy this draft manually.';}}),action('Download draft',()=>{const blob=new Blob([serial()],{type:'application/json'}),url=URL.createObjectURL(blob),a=element('a');a.href=url;a.download='coastal-'+kind+'-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Draft download prepared. It includes the contact details you entered.';}));
  const link=element('a','Open NRPG online enquiries ↗');link.href='https://nrpg.business/';link.target='_blank';link.rel='noopener noreferrer';wrap.append(element('p','You can separately use the NRPG website to find its online enquiry options. Opening it does not transfer this draft.'),link,action('Delete local draft',()=>{delete drafts[kind];save();open(kind)}),status);
 }
 return {open};
}
