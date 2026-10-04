const {chromium}=require(require('path').join(process.env.APPDATA,'npm/node_modules/playwright'));
const path=require('path'),out=path.resolve(__dirname,'../../docs/coastal-assets');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:false});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  await page.goto('http://127.0.0.1:8896/trade-hall/');
  await page.waitForFunction(()=>window.coastalExpo?.populated,{timeout:60000});
  for(const [id,name]of [['foyer','arrival'],['blvd','ccw'],['lounge','lounge'],['theatre','theatre']]){
   await page.evaluate(id=>coastalExpo.view(id),id);
   await page.waitForTimeout(900);
   await page.screenshot({path:path.join(out,'art-pass-'+name+'.png')});
  }
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>coastalExpo.view('lounge'));
  await page.waitForTimeout(500);
  await page.screenshot({path:path.join(out,'art-pass-mobile-lounge.png')});
  console.log('Five working-scene review captures saved.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
