#!/usr/bin/env node
// Supplier Boulevard check: starts the local Hall, then proves the Boulevard is built, lit and walkable.
// Exit 0 only when every line is green. Usage: node tools/coastal/blvd-check.cjs [--frames <dir>]
const {spawn,execFileSync}=require('child_process'),fs=require('fs'),net=require('net'),os=require('os'),path=require('path'),http=require('http');
const root=path.resolve(__dirname,'../..'),args=process.argv.slice(2),framesDir=args.includes('--frames')?args[args.indexOf('--frames')+1]:null;
const failures=[];const line=(ok,name,detail)=>{console.log(`${(ok?'green':'red').padEnd(8)}${name.padEnd(18)}${detail}`);if(!ok)failures.push(name)};
const freePort=()=>new Promise((ok,fail)=>{const s=net.createServer();s.on('error',fail);s.listen(0,'127.0.0.1',()=>{const {port}=s.address();s.close(()=>ok(port))})});
function loadPlaywright(){
 const tries=[root];try{tries.push(execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim())}catch{}
 tries.push(path.join(os.homedir(),'.local/lib/node_modules'),'/opt/homebrew/lib/node_modules','/usr/local/lib/node_modules');
 for(const dir of tries){try{return require(require.resolve('playwright',{paths:[dir]}))}catch{}}
 return null;
}
(async()=>{
 const playwright=loadPlaywright();if(!playwright){line(false,'playwright','not installed (local or global)');process.exit(1)}
 const port=await freePort(),origin=`http://127.0.0.1:${port}`;
 // Stand-in store: AUD confirmed, one priced product, so the live-price line is repeatable.
 const store=http.createServer((q,r)=>{const u=new URL(q.url,'http://store');r.setHeader('Content-Type','application/json');if(u.pathname==='/meta.json')return r.end(JSON.stringify({currency:'AUD'}));if(u.pathname==='/products.json')return r.end(JSON.stringify({products:u.searchParams.get('page')==='1'?[{handle:'dri-eaz-dehumidifier-lgr-7000xl-230volt',variants:[{price:'7438.95',available:true}]}]:[]}));r.statusCode=404;r.end('{}')});
 const storePort=await freePort();await new Promise(ok=>store.listen(storePort,'127.0.0.1',ok));store.unref();
 const server=spawn(process.execPath,['tools/coastal/expo-server.mjs'],{cwd:root,env:{...process.env,COASTAL_PORT:String(port),COASTAL_CCW_ORIGIN:`http://127.0.0.1:${storePort}`},stdio:['ignore','pipe','pipe']});
 let log='';server.stdout.on('data',d=>log+=d);server.stderr.on('data',d=>log+=d);
 let browser;
 try{
  for(let i=0;i<40&&!log.includes('Coastal Expo');i++)await new Promise(r=>setTimeout(r,500));
  if(!log.includes('Coastal Expo'))throw new Error('server did not start: '+log.trim().split('\n').pop());
  try{browser=await playwright.chromium.launch({headless:true})}catch(e){if(!/Executable doesn't exist/.test(String(e.message)))throw e;browser=await playwright.chromium.launch({headless:true,channel:'chrome'})}
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/trade-hall/',{waitUntil:'load',timeout:60000});
  await page.waitForFunction(()=>window.coastalExpo&&window.coastalExpo.populated,null,{timeout:120000});
  const state=await page.evaluate(()=>{const e=window.coastalExpo,b=e.scene.userData.boulevard||{booths:[],errors:['boulevard not built']};
   const walk=[];for(let z=16.5;z>=-20;z-=.25)if(e.blocked(-3.5,z))walk.push(+z.toFixed(2));
   // Visible visitors (standing and walking) and the strongest self-glow on any of their materials.
   const figs=[];e.scene.traverse(o=>{if(o.userData.population?.human&&o.visible)figs.push(o)});figs.push(...(b.walkers||[]));
   let glow=0;for(const g of figs)g.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))glow=Math.max(glow,(m.emissiveIntensity??0)*Math.max(m.emissive?.r||0,m.emissive?.g||0,m.emissive?.b||0))});
   return {figures:figs.length,glow,booths:b.booths,errors:[...(b.errors||[]),...((e.population&&e.population.errors)||[])],screens:b.screens||0,lights:b.lights||0,walk}});
  const dressed=state.booths.filter(b=>b.header&&b.screen&&b.light);
  line(dressed.length>=11,'booths',`${dressed.length} dressed of ${state.booths.length} (${state.booths.map(b=>b.name).join(', ')||'none'})`);
  const pods=state.booths.filter(b=>b.side==='west').length,fresh=state.booths.length-pods;
  line(pods===6&&fresh>=5,'layout',`${pods} existing pods, ${fresh} new booths`);
  line(state.walk.length===0,'aisle',state.walk.length?`blocked at z=${state.walk.slice(0,5).join(', ')}`:'centreline x=-3.5 clear from z=16.5 to z=-20');
  // Walking visitors: positions sampled 3 s apart; each must cover more than 1 m.
  const where=()=>page.evaluate(()=>((window.coastalExpo.scene.userData.boulevard||{}).walkers||[]).map(g=>[g.position.x,g.position.z]));
  const before=await where();await page.waitForTimeout(3000);const after=await where();
  const moved=before.filter((p,i)=>after[i]&&Math.hypot(after[i][0]-p[0],after[i][1]-p[1])>1).length;
  line(moved>=4,'walkers',`${moved} of ${before.length} visitors walked more than 1 m in 3 s`);
  line(state.figures>=12&&state.glow<=.3,'figures',`${state.figures} visible visitors, strongest self-glow ${state.glow.toFixed(2)} (needs <= 0.30)`);
  line(state.errors.length===0,'assets',state.errors.length?state.errors.join(', '):'all Boulevard and population assets loaded');
  // Walk the aisle with the real controls and keep scene-only frames (overlays hidden) for review and the lighting check.
  await page.addStyleTag({content:'.scene-caption,#status,[data-move],.location,#walk-tip,#explore{visibility:hidden!important}'});
  await page.evaluate(()=>window.coastalExpo.view('blvd'));await page.waitForTimeout(2500);
  const shots=[],start=await page.evaluate(()=>window.coastalExpo.camera.position.z);
  if(framesDir)fs.mkdirSync(framesDir,{recursive:true});
  for(let i=0;i<4;i++){
   if(framesDir){const file=path.join(framesDir,`blvd-walk-${i}.jpg`);await page.locator('#scene').screenshot({path:file,type:'jpeg',quality:82});shots.push(file)}
   await page.keyboard.down('w');await page.waitForTimeout(1400);await page.keyboard.up('w');await page.waitForTimeout(900);
  }
  const end=await page.evaluate(()=>window.coastalExpo.camera.position.z);
  line(start-end>4,'walk',`camera moved ${(start-end).toFixed(1)} m down the aisle (z ${start.toFixed(1)} to ${end.toFixed(1)})`);
  // Film zone screens: each plays its own film, muted, once the viewer stands in that zone.
  const previews=[];for(const id of ['theatre','carsi','break1','break2']){await page.evaluate(id=>window.coastalExpo.view(id),id);await page.waitForTimeout(3500);
   previews.push(await page.evaluate(id=>{const m=window.coastalExpo.scene.getObjectByName('Zone screen · '+id),v=m?.userData.preview;return !!(m&&m.material.map?.isVideoTexture&&v&&!v.paused&&v.currentTime>.5)},id))}
  line(previews.every(Boolean),'previews',`${previews.filter(Boolean).length} of 4 film screens playing (theatre, CARSI, Breakout 1, Breakout 2)`);
  // Drying Lab: opened from the supplier panel; the figures must match the Node calculation in both unit systems.
  const {removalLitresPerDay}=await import(path.join(root,'tools/coastal/drying-lab.mjs')),{airState}=await import(path.join(root,'tools/coastal/psychro.mjs'));
  const want=removalLitresPerDay(513,airState(24,.65),airState(33,.28));
  await page.evaluate(()=>{try{localStorage.removeItem('tradehall-units-v1')}catch{}document.querySelector('#suppliers').click()});
  await page.getByRole('button',{name:'Drying Lab'}).click();await page.waitForSelector('.lab-results[data-litres]',{timeout:15000});
  const read=()=>page.evaluate(()=>{const t=document.querySelector('.lab-results');return {units:t.dataset.units,litres:+t.dataset.litres,text:t.innerText,water:[...t.rows].find(r=>r.cells[0].textContent==='Water removed').cells[1].textContent,movers:Object.fromEntries([...document.querySelectorAll('.lab-movers tr[data-mover]')].map(r=>[r.dataset.mover,r.cells[1].textContent]))}});
  const metric=await read();if(framesDir)await page.locator('#panel').screenshot({path:path.join(framesDir,'lab-metric.jpg')});
  await page.getByRole('button',{name:'US (imperial)'}).click();const imperial=await read();if(framesDir)await page.locator('#panel').screenshot({path:path.join(framesDir,'lab-imperial.jpg')});
  await page.getByRole('button',{name:'Australian (metric)'}).click();const back=await read();
  const pints=parseFloat(imperial.water.replace(/,/g,'')),labOk=metric.units==='metric'&&Math.abs(metric.litres-want)<1e-9&&metric.water===want.toFixed(1)+' L/day'&&!/GPP|°F|CFM|pints|inHg/.test(metric.text)
   &&imperial.units==='imperial'&&imperial.litres===metric.litres&&/pints\/day$/.test(imperial.water)&&Math.abs(pints-want/0.473176473)<.06&&/GPP/.test(imperial.text)&&/°F/.test(imperial.text)&&back.water===metric.water
   &&metric.movers['ccw-xpower-x400']==='2,718 m³/h'&&imperial.movers['ccw-xpower-x400']==='1,600 CFM'&&metric.movers['ccw-razorback-maxxair-aam']==='not published'&&imperial.movers['ccw-razorback-maxxair-aam']==='not published';
  line(labOk,'drying lab',`metric ${metric.water} (Node ${want.toFixed(2)}), imperial ${imperial.water}, back to ${back.water}; X-400 ${metric.movers['ccw-xpower-x400']} / ${imperial.movers['ccw-xpower-x400']}, Razorback ${metric.movers['ccw-razorback-maxxair-aam']}`);
  // Full CCW range: every product listed, search narrows it, and every link stays on CCW's own store.
  const range=JSON.parse(fs.readFileSync(path.join(root,'tools/coastal/ccw-range.json'),'utf8'));
  await page.evaluate(()=>document.querySelector('#suppliers').click());
  await page.getByRole('button',{name:'Browse the full CCW range'}).click();await page.waitForSelector('.range-list li a',{timeout:15000});
  const all=await page.evaluate(()=>+document.querySelector('[aria-live][data-total]').dataset.total);
  await page.getByRole('searchbox',{name:'Search the CCW range'}).fill('LGR 7000');
  const found=await page.evaluate(()=>({total:+document.querySelector('[aria-live][data-total]').dataset.total,hrefs:[...document.querySelectorAll('.range-list li a')].map(a=>a.href),boxW:Math.round(document.querySelector('.search-row input[type=search]').getBoundingClientRect().width)}));
  const store='https://ccwonline.com.au/products/',rangeOk=all===range.count&&found.total>0&&found.total<all&&found.hrefs.includes(store+'dri-eaz-dehumidifier-lgr-7000xl-230volt')&&found.hrefs.every(h=>h.startsWith(store))&&found.boxW>=200;
  line(rangeOk,'ccw range',`${all} of ${range.count} products listed; "LGR 7000" finds ${found.total}, links on ${found.hrefs.every(h=>h.startsWith(store))?'ccwonline.com.au only':'another host'}, search box ${found.boxW}px`);
  // Live price: the Hall server's price for the LGR 7000XLi appears on its row in Australian dollars; rows without a store price say so.
  await page.waitForFunction(()=>document.querySelector('.range-prices')?.dataset.state,null,{timeout:15000}).catch(()=>{});
  const live=await page.evaluate(()=>{const h='dri-eaz-dehumidifier-lgr-7000xl-230volt';return {state:document.querySelector('.range-prices')?.dataset.state,lgr:document.querySelector(`li[data-handle="${h}"] .range-price`)?.textContent||'',other:[...document.querySelectorAll('.range-list li')].filter(li=>li.dataset.handle!==h).map(li=>li.querySelector('.range-price')?.textContent)}});
  line(live.state==='live'&&live.lgr==='$7,438.95 · available'&&live.other.every(t=>t==="Price on CCW's site"),'ccw live',`LGR 7000XLi shows "${live.lgr}" (${live.state||'no state'}); ${live.other.length} other rows`);
  // Industry calendar: only countries with confirmed events, official links only, a pointer to tax guidance but no tax claim, no excluded business.
  await page.evaluate(()=>{try{localStorage.removeItem('tradehall-country-v1')}catch{}});
  await page.evaluate(()=>document.querySelector('#suppliers').click());
  await page.getByRole('button',{name:'Industry calendar'}).click();await page.waitForSelector('.cal-list li a, #panel .notice',{timeout:15000});
  const calAU=await page.evaluate(()=>({country:document.querySelector('select[aria-label="Choose your country"]')?.value,n:document.querySelectorAll('.cal-list li').length,all:[...document.querySelectorAll('.cal-list li')].every(li=>li.dataset.country==='AU'),tax:[...document.querySelectorAll('.cal-tax a')].map(a=>a.href),text:document.querySelector('#panel').innerText}));
  let calNZ={n:0,all:false,hrefs:[]};
  if(calAU.country){await page.getByRole('combobox',{name:'Choose your country'}).selectOption('NZ');calNZ=await page.evaluate(()=>({n:document.querySelectorAll('.cal-list li').length,all:[...document.querySelectorAll('.cal-list li')].every(li=>li.dataset.country==='NZ'),hrefs:[...document.querySelectorAll('.cal-list li a')].map(a=>a.href)}))}
  const ato=calAU.tax.some(h=>h.startsWith('https://www.ato.gov.au/')),banned=/coach ?8|deductible/i.test(calAU.text);
  line(calAU.country==='AU'&&calAU.n>0&&calAU.all&&ato&&calNZ.n>0&&calNZ.all&&calNZ.hrefs.every(h=>h.startsWith('https://'))&&!banned,'calendar',`AU ${calAU.n} events, NZ ${calNZ.n}; ATO guidance ${ato?'linked':'missing'}; ${banned?'BANNED TEXT SHOWN':'no banned text'}`);
  line(errors.length===0,'page errors',errors.length?errors.slice(0,2).join(' | ').slice(0,160):'none');
  if(framesDir)line(shots.length===4&&shots.every(f=>fs.statSync(f).size>20000),'frames',`${shots.length} written to ${framesDir}`);
 }catch(e){line(false,'check',String(e&&e.message||e).slice(0,160))}
 finally{if(browser)await browser.close();server.kill('SIGTERM')}
 console.log(failures.length?`RED: ${failures.join(', ')}`:'GREEN');process.exit(failures.length?1:0);
})();
