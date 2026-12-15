// npm install --prefix work/browser-check playwright three@0.186.0
// node tools/coastal/review-fitout.cjs
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),deps=path.join(root,'work/browser-check/node_modules');
const {chromium}=require(path.join(deps,'playwright'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
(async()=>{
 const out=path.join(root,'work/fitout-review');fs.mkdirSync(out,{recursive:true});
 const errors=[],failures=[];
 const sources=['tools/coastal/booth-fitout.candidate.mjs','tools/coastal/expo-population.mjs','tools/coastal/expo.mjs','tools/coastal/expo-atrium.mjs','tools/coastal/expo-atrium-plan.mjs','models/coastal/coastal-pavilion.glb'];
 const beforeHashes=Object.fromEntries(sources.map(p=>[p,hash(p)]));
 const browser=await chromium.launch({executablePath:process.env.COASTAL_CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 const context=await browser.newContext({viewport:{width:1000,height:680},recordVideo:{dir:out,size:{width:1000,height:680}}});
 const page=await context.newPage();page.setDefaultTimeout(120000);
 await page.route('https://cdn.jsdelivr.net/npm/three@0.186.0/**',r=>r.fulfill({path:path.join(deps,'three',new URL(r.request().url()).pathname.split('three@0.186.0/')[1]),contentType:'text/javascript'}));
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failures.push({url:r.url(),reason:r.failure()?.errorText}));
 const records=[];
 for(const candidate of (process.argv.includes('--candidate-only')?[true]:[false,true])){
  await page.goto('http://127.0.0.1:8896/trade-hall/'+(candidate?'?candidate=fitout':''));
  await page.waitForFunction(()=>window.coastalExpo?.populated,null,{timeout:180000});
  console.log('Loaded',candidate?'candidate':'baseline');
  for(const [id,label]of [['plaza','arrival'],['foyer','foyer'],['blvd','ccw'],['carsi-booth','carsi'],['ccw-interior','ccw-interior'],['carsi-interior','carsi-interior']]){
   await page.evaluate(id=>{coastalExpo.view(id.includes('interior')||id==='carsi-booth'?'blvd':id);if(id==='carsi-booth')coastalExpo.camera.position.z=2;if(id==='ccw-interior')coastalExpo.camera.position.set(-9.1,1.7,11);if(id==='carsi-interior')coastalExpo.camera.position.set(-9.0,1.7,2)},id);
   await page.waitForTimeout(1500);await page.screenshot({path:path.join(out,(candidate?'candidate-':'baseline-')+label+'.png'),timeout:120000});
   console.log('Captured',candidate,label);
  }
  records.push(await page.evaluate(()=>({candidate:coastalExpo.population.fitout,populationErrors:coastalExpo.population.errors,footprints:coastalExpo.furnitureFootprints.length,geometry:coastalExpo.scene.userData.boothFitoutCandidate||null})));
 }
 await page.evaluate(()=>coastalExpo.view('blvd'));
 const before=await page.evaluate(()=>coastalExpo.camera.position.toArray());
 await page.locator('#scene').focus();await page.keyboard.down('w');await page.waitForTimeout(2400);await page.keyboard.up('w');
 const after=await page.evaluate(()=>coastalExpo.camera.position.toArray());
 if(before[0]-after[0]<.3)throw Error('Keyboard walking did not advance');
 // Approach the CARSI desk and stop outside its padded footprint.
 await page.evaluate(()=>{coastalExpo.view('blvd');coastalExpo.camera.position.set(-10.4,1.7,2.75)});
 await page.keyboard.down('w');await page.waitForTimeout(2400);await page.keyboard.up('w');
 const collisionStop=await page.evaluate(()=>coastalExpo.camera.position.toArray());
 if(collisionStop[0]<-10.671)throw Error('Stool collision crossed');
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>coastalExpo.view('blvd'));await page.waitForTimeout(1500);
 await page.screenshot({path:path.join(out,'candidate-mobile.png'),timeout:120000});
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
 if(overflow)throw Error('Mobile horizontal overflow');
 if(failures.some(f=>f.reason!=='net::ERR_ABORTED'))throw Error('Failed assets '+JSON.stringify(failures));
 if(errors.length||records.some(r=>r.populationErrors.length))throw Error('Scene errors '+JSON.stringify({errors,records}));
 const afterHashes=Object.fromEntries(sources.map(p=>[p,hash(p)]));
 if(JSON.stringify(beforeHashes)!==JSON.stringify(afterHashes))throw Error('Source changed during review');
 const receipt={date:new Date().toISOString(),scope:'First-section candidate; no visual acceptance or full Expo/mobile-device performance claim',renderer:'Headless Chromium software WebGL on cloud executor; not PC/Mini GPU evidence',imports:'Exact three@0.186.0 locally fulfilled at CDN URLs for browser review',records,walking:{before,after,collisionStop},mobile:{viewport:[390,844],overflow},errors,failures,requestFailureNote:'Completed scene loads; aborted requests are retained separately from failed assets',sourceHashes:afterHashes,sourceStable:true};
 await context.close();fs.writeFileSync(path.join(out,'receipt.json'),JSON.stringify(receipt,null,2));console.log(JSON.stringify(receipt));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
