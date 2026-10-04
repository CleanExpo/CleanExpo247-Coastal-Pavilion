import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const files=['models/coastal/coastal-pavilion.glb','models/coastal/coastal-pavilion-master.blend','models/coastal/floor-bake-provenance.json','models/coastal/coastal-floor-irradiance.exr','models/coastal/coastal-floor-contact.png'];
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
export function inspectFloorBake(root){
 try{
 const p=JSON.parse(fs.readFileSync(path.join(root,files[2]),'utf8'));
 if(p.dimensions?.width!==32||p.dimensions?.length!==90||p.dimensions?.visitorUv!=='((x+16)/32,(25-z)/90)'||p.receiverHeight!==.015)return {current:false,reason:'BAKE_MAPPING_MISMATCH'};
 if(sha(path.join(root,files[0]))!==p.visitorGlbSha256||sha(path.join(root,files[1]))!==p.sourceMasterSha256)return {current:false,reason:'BAKE_SOURCE_CHANGED'};
 for(const name of ['coastal-floor-irradiance.exr','coastal-floor-contact.png'])if(sha(path.join(root,'models/coastal',name))!==p.files?.[name]?.sha256)return {current:false,reason:'BAKE_ARTIFACT_CHANGED'};
 return {current:true,sourceGlbSha256:p.visitorGlbSha256,dimensions:[32,90],resolution:p.mapResolution,scope:p.scope};
 }catch{return {current:false,reason:'BAKE_UNAVAILABLE'}}
}
export function createFloorBakeInspector(root){
 let stamp='',cached;
 return ()=>{let next;try{next=files.map(file=>{const s=fs.statSync(path.join(root,file));return s.size+':'+s.mtimeMs+':'+s.ctimeMs}).join('|')}catch{return {current:false,reason:'BAKE_UNAVAILABLE'}}
 if(next!==stamp){cached=inspectFloorBake(root);stamp=next}return cached;
 };
}

