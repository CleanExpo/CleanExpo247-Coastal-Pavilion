import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {ATRIUM,atriumBlocked,atriumPolar} from './expo-atrium-plan.mjs';

const {cx,cz,r}=ATRIUM;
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

test('the open floor between the destinations is walkable',()=>{
 for(const a of [0,.25,.5,.75,1,1.25,1.5,1.75])for(const d of [4.2,6.5]){const p=atriumPolar(d,Math.PI*a);assert.equal(atriumBlocked(p.x,p.z),false,'blocked at angle '+a+'π, radius '+d)}
});

test('points outside the atrium fall back to the hall rules',()=>{
 assert.equal(atriumBlocked(cx,cz-r-.5),null);
 assert.equal(atriumBlocked(cx+r+.5,cz),null);
});

test('the hall server serves the atrium modules',{timeout:10000},async t=>{
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
 const probe=net.createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');const port=probe.address().port;
 await new Promise(resolve=>probe.close(resolve));
 const directory=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'coastal-atrium-test-'));
 const fixture=path.join(directory,'offline.mjs');
 fs.writeFileSync(fixture,"globalThis.fetch=async()=>{throw Error('offline test')};");
 const child=spawn(process.execPath,['--import',fixture,'tools/coastal/expo-server.mjs'],{cwd:root,env:{...process.env,COASTAL_PORT:String(port)},stdio:['ignore','pipe','pipe']});
 t.after(async()=>{if(child.exitCode===null){const exited=once(child,'exit');child.kill('SIGKILL');await exited}fs.rmSync(directory,{recursive:true,force:true})});
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('host did not start')),3000);
  child.stdout.on('data',data=>{if(data.toString().includes('Coastal Expo ')){clearTimeout(timer);resolve()}});
  child.once('exit',code=>{clearTimeout(timer);reject(Error('host exited '+code))});
 });
 for(const file of ['expo-atrium.mjs','expo-atrium-plan.mjs']){
  const response=await fetch('http://127.0.0.1:'+port+'/hall/view/tools/coastal/'+file,{signal:AbortSignal.timeout(2000)});
  assert.equal(response.status,200,file);assert.match(response.headers.get('content-type'),/javascript/);
 }
});
