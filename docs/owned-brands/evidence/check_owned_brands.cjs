const path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
const {chromium}=require(path.join(process.env.APPDATA,'npm/node_modules/playwright'));
const url=process.argv[2],out=process.argv[3];
const resources=[['IAQ Magazine','https://www.iaqmagazine.com.au/'],['BRII - Building Restoration Inspection Institute','https://brii.au'],['The Science of Property Restoration Podcast','https://open.spotify.com/show/2PtpuuiYKKlKa7fWI0IvaV?si=itR1spYOR6K62AYJuMpRYQ']];
const training='https://masterinspector.org.au/training-and-resources#f59662a6-7bcb-4dca-afb1-745176e04919';
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:false});try{
 for(const unavailable of [false,true])for(const width of [1280,390]){
 const page=await browser.newPage({viewport:{width,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 if(unavailable)await page.addInitScript(()=>{let imported;window.__ctorCalls=0;Object.defineProperty(window,'THREE',{configurable:true,get:()=>imported,set:value=>{window.__importsOK=typeof value.WebGLRenderer==='function';value.WebGLRenderer=new Proxy(value.WebGLRenderer,{construct(){window.__ctorCalls++;throw Error('owned brands fallback verification');}});imported=value;}});});
 await page.goto(url);await page.waitForFunction(state=>document.getElementById('stage').dataset.startup===state,unavailable?'unavailable':'ready',{timeout:30000});assert.deepEqual(errors,[]);
 if(unavailable){assert.equal(await page.evaluate(()=>window.__importsOK),true);assert.equal(await page.evaluate(()=>window.__ctorCalls),1);}
 const section=page.locator('#resources');await section.waitFor({state:'visible',timeout:5000});
 assert.equal(await section.locator('article').count(),3);
 for(let i=0;i<resources.length;i++){const article=section.locator('article').nth(i);assert.equal(await article.locator('h3').innerText(),resources[i][0]);assert.equal(await article.locator('a').first().getAttribute('href'),resources[i][1]);}
 assert.equal(await section.locator('a').count(),4);assert.equal(await section.locator('article').nth(1).locator('a').nth(1).getAttribute('href'),training);
 await section.scrollIntoViewIfNeeded();const layout=await section.evaluate(e=>({fits:e.scrollWidth<=e.clientWidth+1,headings:[...e.querySelectorAll('h3')].map(h=>({width:h.getBoundingClientRect().width,font:parseFloat(getComputedStyle(h).fontSize),overflow:h.scrollWidth>h.clientWidth+1}))}));assert.ok(layout.fits,'resource section must not overflow');assert.ok(layout.headings.every(h=>h.width>100&&h.font>=16&&!h.overflow),'long titles readable at actual viewport');
 await section.locator('a').first().focus();for(let n=1;n<4;n++){await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.closest('#resources')!==null),true);assert.equal(await page.evaluate(()=>document.activeElement.tagName),'A');}await page.keyboard.press('Shift+Tab');assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('href')),training);
 assert.equal(await page.locator('body').evaluate(e=>/\bCCW\b/.test(e.innerText)),false,'customer-visible copy must expand standalone CCW');
 if(!unavailable&&width===1280){assert.equal(await page.locator('#b-slot option').count(),6);for(const slot of ['2','3','4']){await page.selectOption('#b-slot',slot);assert.equal(await page.locator('#b-name').inputValue(),'Carpet Cleaners Warehouse');await page.locator('#b-preview').click();assert.equal(await page.locator('#card h3').innerText(),'Carpet Cleaners Warehouse');assert.equal(await page.locator('#card').evaluate(e=>/\bCCW\b/.test(e.innerText)),false);await page.locator('#card button').filter({hasText:'Close'}).click();}}
 if(out){fs.mkdirSync(out,{recursive:true});await section.scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,`resources-${unavailable?'fallback':'ready'}-${width}.png`)});}
 assert.deepEqual(errors,[]);await page.close();
 }
 console.log('PASS:OWNED_BRANDS exact resources/four links, keyboard, desktop390 readability, ready/fallback, full three pod names and six pods');
 }finally{await browser.close();}})().catch(e=>{console.error('FAIL:OWNED_BRANDS',e.stack);process.exitCode=1;});
