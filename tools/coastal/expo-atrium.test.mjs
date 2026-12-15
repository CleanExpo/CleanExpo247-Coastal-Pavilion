import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {ATRIUM,atriumBlocked,atriumPolar,angleWithin} from './expo-atrium-plan.mjs';

const {cx,cz,r}=ATRIUM;
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const walkable=(x,z)=>atriumBlocked(x,z)!==true;

test('the hall entry links into the atrium and on to the arrival point',()=>{
 // The Pavilion glazing ends at z=19; the existing hall rules allow walking up to z=24.
 for(let z=19;z<=ATRIUM.arrival[2];z+=.05)assert.ok(walkable(ATRIUM.arrival[0],z),'link blocked at z='+z.toFixed(2));
 assert.equal(atriumBlocked(ATRIUM.arrival[0],ATRIUM.arrival[2]),false);
});

test('the centrepiece, the outer wall and the furniture block walking',()=>{
 assert.equal(atriumBlocked(cx,cz),true);
 assert.equal(atriumBlocked(cx+ATRIUM.plinth.r,cz),true);
 const glazing=atriumPolar(r-.4,Math.PI*.5);assert.equal(atriumBlocked(glazing.x,glazing.z),true);
 for(const shop of ATRIUM.shops){const p=atriumPolar(ATRIUM.shopPlinthRadius,(shop.a0+shop.a1)/2);assert.equal(atriumBlocked(p.x,p.z),true)}
 for(const table of ATRIUM.loungeTables){assert.equal(atriumBlocked(table.x,table.z),true)}
});

test('both planters block across their whole bed, centre and edges',()=>{
 for(const p of ATRIUM.planters)for(const d of [p.r0,(p.r0+p.r1)/2,p.r1])for(const a of [p.a0+.01,(p.a0+p.a1)/2,p.a1-.01]){
  const q=atriumPolar(d,a);assert.equal(atriumBlocked(q.x,q.z),true,'planter open at r='+d+' a='+(a/Math.PI).toFixed(2)+'π');
 }
});

test('the covered link walls are solid on both sides, and the middle of the link stays open',()=>{
 const {halfWidth,z0,z1}=ATRIUM.link;
 for(const sx of [-1,1])for(let z=z0;z<=z1;z+=.25){
  assert.equal(atriumBlocked(cx+sx*halfWidth,z),true,'link wall open at side '+sx+' z='+z.toFixed(2));
  assert.equal(atriumBlocked(cx+sx*(halfWidth+.3),z),true,'link wall clearance open at side '+sx+' z='+z.toFixed(2));
 }
 // A sideways walk from the middle of the link cannot reach the far side of either wall.
 for(const sx of [-1,1]){let crossed=true;for(let x=cx;Math.abs(x-cx)<halfWidth+1;x+=sx*.05)if(!walkable(x,20)){crossed=false;break}assert.equal(crossed,false,'walked through the link wall at side '+sx)}
 for(let x=cx-halfWidth+1;x<=cx+halfWidth-1;x+=.25)assert.ok(walkable(x,20),'link floor blocked at x='+x.toFixed(2));
});

test('missing or non-finite positions are never open floor',()=>{
 for(const [x,z] of [[undefined,32],[.6,NaN],[NaN,NaN],[Infinity,32],[.6,-Infinity]])assert.equal(atriumBlocked(x,z),true,String([x,z]));
 assert.equal(atriumBlocked(4.25,30.5),false,'a fractional open-floor position must stay open');
});

test('the open floor between the destinations is walkable',()=>{
 for(const a of [0,.25,.5,.75,1,1.25,1.5,1.75])for(const d of [4.2,6.5]){const p=atriumPolar(d,Math.PI*a);assert.equal(atriumBlocked(p.x,p.z),false,'blocked at angle '+a+'π, radius '+d)}
});

test('every brass floor path is a walkable route that clears the map table and the furniture',()=>{
 const e=atriumPolar(...ATRIUM.routeEntry);
 for(const route of ATRIUM.routes){
  const b=atriumPolar(...route.bend),t=atriumPolar(...route.to);
  for(let i=0;i<=1000;i++){const u=i/1000,k0=(1-u)**2,k1=2*(1-u)*u,k2=u*u,x=k0*e.x+k1*b.x+k2*t.x,z=k0*e.z+k1*b.z+k2*t.z;
   assert.equal(atriumBlocked(x,z),false,route.icon+' path blocked at u='+u.toFixed(3)+' ('+x.toFixed(2)+','+z.toFixed(2)+')');
   assert.ok(Math.hypot(x-cx,z-cz)>ATRIUM.plinth.r+.5,route.icon+' path runs under the map table');
  }
 }
});

test('points outside the atrium fall back to the hall rules',()=>{
 assert.equal(atriumBlocked(cx,cz-r-.5),null);
 assert.equal(atriumBlocked(cx+r+.5,cz),null);
});

test('the hall scene builds the atrium before it is ready and asks the atrium first when walking',()=>{
 const source=fs.readFileSync(path.join(root,'tools/coastal/expo.mjs'),'utf8');
 assert.ok(source.includes("scene.add(g.scene);buildAtrium(scene);ready=true;view('plaza');"),'buildAtrium must run after the model is added and before ready, and the hall must open at the atrium');
 const start=source.indexOf('function blocked(x,z){');assert.ok(start>0);
 assert.match(source.slice(start,start+120),/^function blocked\(x,z\)\{\s*const inAtrium=atriumBlocked\(x,z\);if\(inAtrium!==null\)return inAtrium;/,'blocked() must defer to the atrium inside it and to the hall rules outside it');
 assert.match(source,/\{id:'plaza',name:'Coastal Atrium',sub:'[^']+',p:\[\.\.\.ATRIUM\.arrival\],yaw:ATRIUM\.arrivalYaw\}/);
});

test('the sea view: one continuous sea, and two different headlands seen through the glazing from arrival',()=>{
 const {beach,sea,headlands,fogFar,seaY,modelSea}=ATRIUM.coast;
 // The beach runs from the hall glazing past the atrium and sits wholly over the sea.
 assert.ok(beach.z0<=19&&beach.z1>cz+r,'beach must run from the hall glazing past the atrium');
 assert.ok(sea.x0<=beach.x0&&sea.x1>=beach.x1&&sea.z0<beach.z1,'sea must meet the beach on both axes');
 // It joins the model's own sea on the east side, overlapping it, just below it so the two never fight.
 assert.ok(sea.z0<=modelSea.z1&&sea.x0<=modelSea.x0&&sea.x1>=modelSea.x1,'gap between the new sea and the model sea');
 assert.ok(seaY<modelSea.y&&modelSea.y-seaY<.1,'new sea must sit just below the model sea');
 const [ax,,az]=ATRIUM.arrival,seen=new Set();
 for(const h of headlands){
  const dx=h.x-ax,dz=h.z-az,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
  // Where the line of sight leaves the atrium circle; the headland must be beyond the glass.
  const fx=ax-cx,fz=az-cz,b=fx*ux+fz*uz,c=fx*fx+fz*fz-r*r,t=-b+Math.sqrt(b*b-c);
  if(!(t>0&&t<len-h.d/2)||len>fogFar-20)continue;
  if(angleWithin(Math.atan2(az+uz*t-cz,ax+ux*t-cx),...ATRIUM.glazing))seen.add(h.x+','+h.z);
 }
 assert.ok(seen.size>=2,'at least two different headlands must be visible through the glazing, got '+seen.size);
});

test('the hall server serves the atrium modules without touching the repository catalogue receipt',{timeout:15000},async t=>{
 const directory=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'coastal-atrium-test-'));
 const fixture=path.join(directory,'offline.mjs'),receipts=path.join(directory,'receipts');
 fs.writeFileSync(fixture,"globalThis.fetch=async()=>{throw Error('offline test')};");
 const repoReceipt=path.join(root,'work/catalogue/latest.json'),before=fs.existsSync(repoReceipt)?fs.readFileSync(repoReceipt):null;
 const child=spawn(process.execPath,['--import',fixture,'tools/coastal/expo-server.mjs'],{cwd:root,env:{...process.env,COASTAL_PORT:'0',COASTAL_CATALOGUE_RECEIPT_DIR:receipts},stdio:['ignore','pipe','pipe']});
 t.after(async()=>{if(child.exitCode===null){const exited=once(child,'exit');child.kill('SIGKILL');await exited}fs.rmSync(directory,{recursive:true,force:true})});
 let output='';child.stderr.on('data',d=>{output+=d});
 const port=await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('host did not start: '+output)),5000);
  child.stdout.on('data',data=>{output+=data;const m=/Coastal Expo http:\/\/127\.0\.0\.1:(\d+)\//.exec(output);if(m){clearTimeout(timer);resolve(Number(m[1]))}});
  child.once('exit',code=>{clearTimeout(timer);reject(Error('host exited '+code))});
 });
 assert.ok(port>0);
 for(const file of ['expo-atrium.mjs','expo-atrium-plan.mjs']){
  const response=await fetch('http://127.0.0.1:'+port+'/hall/view/tools/coastal/'+file,{signal:AbortSignal.timeout(2000)});
  assert.equal(response.status,200,file);assert.match(response.headers.get('content-type'),/javascript/);
 }
 assert.equal((await fetch('http://127.0.0.1:'+port+'/hall/view/tools/coastal/expo-atrium.test.mjs',{signal:AbortSignal.timeout(2000)})).status,404,'the allow-list must not serve the test file');
 // Wait for the first catalogue refresh to settle, then check where its receipt went.
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('no catalogue refresh: '+output)),8000);const check=()=>{if(/Catalogue (checked|refresh unavailable)/.test(output)){clearTimeout(timer);resolve()}};check();child.stdout.on('data',check);child.stderr.on('data',check)});
 const after=fs.existsSync(repoReceipt)?fs.readFileSync(repoReceipt):null;
 assert.deepEqual(after,before,'the test host must not rewrite the repository catalogue receipt');
 if(/Catalogue checked/.test(output))assert.ok(fs.existsSync(path.join(receipts,'latest.json')),'receipt should go to the test folder');
});
