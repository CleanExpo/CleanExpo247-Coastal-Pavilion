import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import crypto from 'node:crypto';import {inspectFloorBake,createFloorBakeInspector} from './floor-bake-status.mjs';
test('Exact source and map hashes required; mapping and missing files fail explicitly',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'coastal-bake-'));const folder=path.join(root,'models/coastal');fs.mkdirSync(folder,{recursive:true});
 const data={'coastal-pavilion.glb':'model','coastal-pavilion-master.blend':'master','coastal-floor-irradiance.exr':'GI','coastal-floor-contact.png':'AO'};
 const hash=s=>crypto.createHash('sha256').update(s).digest('hex');for(const [n,s]of Object.entries(data))fs.writeFileSync(path.join(folder,n),s);
 const receipt={dimensions:{width:32,length:90,visitorUv:'((x+16)/32,(25-z)/90)'},receiverHeight:.015,mapResolution:1024,visitorGlbSha256:hash('model'),sourceMasterSha256:hash('master'),files:Object.fromEntries(['coastal-floor-irradiance.exr','coastal-floor-contact.png'].map(n=>[n,{sha256:hash(data[n])}]))};
 const p=path.join(folder,'floor-bake-provenance.json');fs.writeFileSync(p,JSON.stringify(receipt));const inspect=createFloorBakeInspector(root);assert.equal(inspect().current,true);
 fs.writeFileSync(path.join(folder,'coastal-pavilion.glb'),'changed model');assert.deepEqual(inspect(),{current:false,reason:'BAKE_SOURCE_CHANGED'});
 fs.writeFileSync(path.join(folder,'coastal-pavilion.glb'),'model');assert.equal(inspect().current,true);
 fs.writeFileSync(path.join(folder,'coastal-floor-contact.png'),'corrupted');assert.equal(inspect().reason,'BAKE_ARTIFACT_CHANGED');
 fs.writeFileSync(path.join(folder,'coastal-floor-contact.png'),'AO');assert.equal(inspect().current,true);
 receipt.dimensions.width=26;fs.writeFileSync(p,JSON.stringify(receipt));assert.equal(inspectFloorBake(root).reason,'BAKE_MAPPING_MISMATCH');
 fs.renameSync(p,p+'.held');assert.equal(inspect().reason,'BAKE_UNAVAILABLE');
});

