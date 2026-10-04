const {chromium}=require('../browser-check/node_modules/playwright'),fs=require('fs'),path=require('path');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
const page=await browser.newPage({viewport:{width:1440,height:900}});await page.goto('http://127.0.0.1:8890/depth.html');await page.waitForFunction(()=>window.coastalDepth?.ready,{timeout:90000});
const collision=await page.evaluate(()=>{const p=coastalDepth,o=p.obstacles.find(o=>o.name.includes('reception counter'));if(!o)throw Error('Counter obstacle missing');
const pos=p.camera.position.clone(),target=p.controls.target.clone();p.camera.position.set(o.x0-.05,1.65,(o.z0+o.z1)/2);p.controls.target.copy(p.camera.position).add(pos.clone().set(0,0,-1));p.controls.update();
const rejected=!p.walk(0,1,.15);p.camera.position.copy(pos);p.controls.target.copy(target);p.controls.update();return {name:o.name,rejected};});
await page.setViewportSize({width:390,height:844});await page.locator('[data-view=entrance]').click();
const before=await page.evaluate(()=>coastalDepth.camera.position.toArray());await page.locator('[data-move=forward]').click();const after=await page.evaluate(()=>coastalDepth.camera.position.toArray());
const stepMoved=Math.hypot(after[0]-before[0],after[2]-before[2])>.3;
await page.evaluate(()=>document.querySelector('video').load());await page.waitForFunction(()=>document.querySelector('video').readyState>=2,{timeout:15000});
const video=await page.evaluate(()=>({readyState:document.querySelector('video').readyState,duration:document.querySelector('video').duration}));
const result={at:new Date().toISOString(),scope:'Bounded counter collision, emulated narrow viewport button, and decoded camera recording',collision,stepMoved,video};
fs.writeFileSync(path.join(__dirname,'depth-interaction-receipt.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));if(!collision.rejected||!stepMoved)process.exitCode=1;
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
