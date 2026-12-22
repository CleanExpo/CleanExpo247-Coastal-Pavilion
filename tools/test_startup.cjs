const path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
const {chromium}=require(path.join(process.env.APPDATA,'npm/node_modules/playwright'));
const url=process.argv[2],out=process.argv[3],controls='#enter,.zlink,#snd,#rz,#b-preview,#b-save';
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:false});try{
 async function failing(focusCanvas){
 const page=await browser.newPage();const errors=[],warnings=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('[hall] renderer startup unavailable'))warnings.push(m.text());});
 await page.addInitScript(()=>{window.__constructorCalls=0;window.__rejections=[];addEventListener('unhandledrejection',e=>window.__rejections.push(String(e.reason)));let imported;Object.defineProperty(window,'THREE',{configurable:true,get:()=>imported,set:value=>{window.__importedRenderer=typeof value.WebGLRenderer==='function';value.WebGLRenderer=new Proxy(value.WebGLRenderer,{construct(){window.__constructorCalls++;throw Error('forced renderer startup failure');}});imported=value;}});});
 let release;const hold=new Promise(r=>release=r);let holding=true;
 await page.route('**/build/three.module.js',async route=>{const response=await route.fetch();if(holding)await hold;await route.fulfill({response});});
 await page.goto(url,{waitUntil:'domcontentloaded'});
 const pending=await page.evaluate(selector=>{const before=document.getElementById('gate').className;document.querySelectorAll(selector).forEach(e=>e.click());return {state:document.getElementById('stage').dataset.startup,before,after:document.getElementById('gate').className};},controls);
 if(focusCanvas)await page.locator('#c').focus();else await page.locator('a[href="https://nrpg.business/"]').first().focus();
 const focusBefore=await page.evaluate(()=>document.activeElement.getAttribute('href'));
 holding=false;release();await page.waitForFunction(()=>window.__constructorCalls>0);
 assert.equal(await page.evaluate(()=>window.__importedRenderer),true,'actual THREE imports must succeed');
 await page.locator('#hall-unavailable').waitFor({state:'visible',timeout:5000});
 assert.equal(pending.state,'pending');assert.equal(pending.before,pending.after);
 if(focusCanvas)assert.equal(await page.evaluate(()=>document.activeElement.id),'hall-tools');else assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('href')),focusBefore);
 assert.deepEqual(errors,[]);assert.deepEqual(await page.evaluate(()=>window.__rejections),[]);assert.equal(warnings.length,1);
 assert.equal(await page.locator('#c').getAttribute('tabindex'),'-1');
 assert.equal(await page.locator(controls).evaluateAll(es=>es.every(e=>e.disabled)),true);
 await page.locator(controls).evaluateAll(es=>es.forEach(e=>e.click()));assert.deepEqual(errors,[]);
 await page.locator('#hall-reload').focus();await page.keyboard.press('Shift+Tab');await page.keyboard.press('Shift+Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'hall-tools');
 if(out){fs.mkdirSync(out,{recursive:true});await page.screenshot({path:path.join(out,'startup-unavailable.png'),fullPage:true});}
 await page.locator('a[href$="#inside"]').click();assert.equal(new URL(page.url()).hash,'#inside');assert.equal(await page.locator('#inside').count(),1,'still on the hall page');assert.notEqual(await page.evaluate(()=>document.activeElement.id),'c');
 await page.locator('#hall-tools').focus();await page.keyboard.press('Enter');await page.waitForURL(/tools\/drying.html/);
 await page.fill('#temp','25');await page.fill('#rh','60');await page.dispatchEvent('#rh','input');
 const results=await page.evaluate(()=>Object.fromEntries([...document.querySelectorAll('[data-out]')].map(e=>[e.dataset.out,parseFloat(e.dataset.value)])));
 assert.ok(Math.abs(results.gpk-11.9)<.2);assert.ok(Math.abs(results.gpp-83)<1);assert.ok(Math.abs(results.dew-16.7)<.3);assert.ok(Math.abs(results.vp-1.90)<.05);
 await page.fill('#rh','40');await page.dispatchEvent('#rh','input');assert.notEqual(parseFloat(await page.locator('[data-out="gpk"]').getAttribute('data-value')),results.gpk);
 await page.goto(url);await page.locator('#hall-unavailable').waitFor();const beforeWarnings=warnings.length;
 const navigation=page.waitForEvent('framenavigated',f=>f===page.mainFrame());await page.locator('#hall-reload').click();await navigation;await page.locator('#hall-unavailable').waitFor();
 assert.equal(await page.evaluate(()=>window.__constructorCalls),1);assert.equal(warnings.length,beforeWarnings+1);assert.deepEqual(errors,[]);assert.deepEqual(await page.evaluate(()=>window.__rejections),[]);await page.close();
 }
 await failing(true);await failing(false);
 const ready=await browser.newPage();const readyErrors=[];ready.on('pageerror',e=>readyErrors.push(e.message));await ready.goto(url);await ready.waitForFunction(()=>document.getElementById('stage').dataset.startup==='ready',{},{timeout:30000});await ready.locator('#enter').click();assert.equal(await ready.locator('#gate').evaluate(e=>e.classList.contains('out')),true);await ready.locator('.zlink[data-z="theatre"]').click();await ready.waitForFunction(()=>document.querySelector('#zone b').textContent.includes('Demo Theatre'));assert.deepEqual(readyErrors,[]);if(out)await ready.screenshot({path:path.join(out,'startup-ready.png')});assert.equal(await ready.locator('#b-save').isDisabled(),true,'no-database builder Save must stay disabled');await ready.locator('a[href*="tools/drying.html"]:visible').first().click();await ready.waitForURL(/tools\/drying.html/);assert.equal(await ready.locator('#temp').isVisible(),true);
 console.log('PASS:STARTUP pending guards, imported constructor failure, unavailable controls, focus, keyboard, information, calculator, reload and ready journey');
 }finally{await browser.close();}})().catch(e=>{console.error('FAIL:STARTUP',e.stack);process.exitCode=1;});
