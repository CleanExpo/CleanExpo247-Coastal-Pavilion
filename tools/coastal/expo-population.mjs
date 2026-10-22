import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {addBoothFitout} from './booth-fitout.candidate.mjs';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {buildBoulevard} from './boulevard.mjs';
// Reuse the existing Expo models. Equipment geometry is illustrative, not a verified SKU replica.
export async function populate(scene,camera){
 const fitoutCandidate=new URLSearchParams(location.search).get('candidate')==='fitout';
 const loader=new GLTFLoader(),mixers=[],assets={},errors=[];
 await Promise.all(['tech','rep','pm','idle_m','idle_f','talk','dehu','mover','plant'].map(async name=>{
  try{assets[name]=await loader.loadAsync('models/'+name+'.json')}catch(e){errors.push(name)}
 }));
 function place(name,height,x,z,yaw,show=false){
  if(!assets[name])return null;x+=x>13?3:x>4?2:x< -4?-2:0;const g=clone(assets[name].scene),box=new T.Box3().setFromObject(g),size=box.getSize(new T.Vector3());
  const human=['tech','rep','pm'].includes(name);g.scale.setScalar(human?height/1.78:height/size.y);g.position.set(x,0,z);g.rotation.y=yaw;scene.add(g);g.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(g);if(!human){g.position.y-=bounds.min.y;if(fitoutCandidate&&['dehu','mover'].includes(name)&&z>0)g.position.y+=.275;}g.userData.population={name,human};if(human)g.visible=show; // Figures stay held out of architectural review except the Boulevard visitors below.
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(human){const materials=Array.isArray(o.material)?o.material:[o.material];for(const m of materials){m.metalness=0;m.roughness=.82;m.emissiveIntensity=0.25}}}});return g;
 }
 function rest(g){const m={};g.traverse(o=>{if(o.name)m[o.name]={q:o.quaternion.clone(),p:o.position.clone()}});return m}
 function idle(name,g,clipAsset){
  const source=assets[clipAsset||(name==='pm'?'idle_f':'idle_m')];if(!source?.animations[0])return;
  const A=rest(source.scene),B=rest(assets[name].scene),clip=source.animations[0].clone(),q=new T.Quaternion();
  clip.tracks=clip.tracks.filter(t=>t.name.endsWith('.quaternion')).map(t=>{const i=t.name.lastIndexOf('.'),n=t.name.slice(0,i),a=A[n],b=B[n];if(!a||!b)return t;const v=t.values.slice();for(let j=0;j<v.length;j+=4){q.fromArray(v,j).premultiply(b.q.clone().multiply(a.q.clone().invert())).toArray(v,j)}t.values=v;return t});
  const mixer=new T.AnimationMixer(g);mixer.clipAction(clip).play();mixers.push(mixer);
 }
 for(const [name,x,z,yaw]of [['rep',-4.7,11,Math.PI/2],['tech',-2,9,-Math.PI/2],['pm',2.7,5,Math.PI],['rep',-4.7,2,Math.PI/2],['tech',1.5,-13,0],['pm',3,-24,-Math.PI/2]]){
  const g=place(name,1.75,x,z,yaw);if(g)idle(name,g);
 }
 // Supplier Boulevard visitors: browsing the east booths, one staffing the Disaster Recovery counter, a pair talking, one at the CARSI pod.
 for(const [name,x,z,yaw,clip]of [['rep',-1.3,12.2,Math.PI/2],['pm',-1.4,10.4,Math.PI/2+.5],['rep',1.1,12.5,-Math.PI/2],['rep',-2.0,6.6,.9,'talk'],['pm',-1.2,7.2,-2.3],['rep',-6.0,2.6,-Math.PI/2],['rep',-1.2,1.0,Math.PI/2],['tech',-1.0,-6.0,Math.PI/2+.3]]){
  const g=place(name,1.75,x,z,yaw,true);if(g)idle(name,g,clip);
 }
 place('dehu',.95,-8.4,10.1,Math.PI/2);place('mover',.55,-8.1,12,Math.PI/2);
 place('dehu',.95,-8.4,-44,Math.PI/2);place('mover',.55,-8.1,-46,Math.PI/2);

 const planting=await decorateOwnedBooths(scene,errors);
 await plantFerns(scene,loader,planting,errors);
 await plantCanopies(scene,loader,errors);
 await ownedPosters(scene,errors);
 const fitout=fitoutCandidate?addBoothFitout(scene):null;
 const boulevard=await buildBoulevard(scene,camera,assets);errors.push(...boulevard.errors);mixers.push({update:boulevard.update}); // per-frame hook: booth videos play only near the viewer
 return {mixers,errors,loaded:Object.keys(assets),fitout,boulevard};
}
async function decorateOwnedBooths(scene,errors){
 const names=['Dri-Eaz LGR 7000XLi Dehumidifier 230V','XPOWER X-400 Air Mover · 2,720 m³/h (1600 CFM)','Razorback MaxxAir AAM Axial Air Mover'];
 const files=['ccw-lgr-7000xli-photo.jpg','ccw-xpower-x400-photo.jpg','ccw-razorback-maxxair-photo.png'];
 const photos=await Promise.all(files.map(file=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>{errors.push(file);resolve(null)};im.src='models/coastal/'+file})));
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=864;const ctx=canvas.getContext('2d');ctx.fillStyle='#f5f1e8';ctx.fillRect(0,0,1536,864);
 ctx.fillStyle='#183f32';ctx.fillRect(0,0,1536,150);ctx.fillStyle='#fff';ctx.font='52px system-ui';ctx.fillText('CARPET CLEANERS WAREHOUSE',60,95);
 for(let i=0;i<3;i++){const x=44+i*498,im=photos[i];ctx.fillStyle='#fff';ctx.fillRect(x,190,454,440);if(im){const scale=Math.min(414/im.width,400/im.height);ctx.drawImage(im,x+227-im.width*scale/2,410-im.height*scale/2,im.width*scale,im.height*scale)}ctx.fillStyle='#183f32';ctx.font='28px system-ui';const words=names[i].split(' ');let line='',y=685;for(const word of words){if(ctx.measureText(line+word).width>440){ctx.fillText(line,x,y);y+=36;line=''}line+=word+' '}ctx.fillText(line,x,y)}
 ctx.font='30px system-ui';ctx.fillText('Official product photographs · Explore the booth to compare equipment',44,822);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 for(const z of [11,-45]){const panel=new T.Mesh(new T.PlaneGeometry(2.55,1.43),new T.MeshBasicMaterial({map}));panel.position.set(-13.32,2.1,z);panel.rotation.y=Math.PI/2;panel.name='CCW genuine catalogue product display';scene.add(panel)}
 const plants=[[11.6,7.4],[11.6,9],[11.6,10.6],[6.1,15.2],[6.8,15],[6.1,-17],[6.8,-17],[13,-2],[13.5,-12.7]];
 return plants;
}

async function plantFerns(scene,loader,planting,errors){
 try{
  const [gltf,alpha]=await Promise.all([loader.loadAsync('models/coastal/fern-cc0.glb'),new T.TextureLoader().loadAsync('models/coastal/fern-alpha.png')]);const source=gltf.scene;alpha.flipY=false;alpha.colorSpace=T.NoColorSpace;source.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(source),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
  const beds=planting.map(([x,z],i)=>[x,z,.77,1.05+(i%3)*.12]);
  for(const z of [14.7,5.4,-4,-22,-31])beds.push([-6.7,z,.7,1.3]);
  for(const z of [-18,-55])beds.push([10.8,z,.6,1.45]);
  const ceramic=new T.MeshStandardMaterial({color:'#e7dfce',roughness:.4}),soil=new T.MeshStandardMaterial({color:'#30271b',roughness:1});
  const pots=beds.slice(3),pot=new T.InstancedMesh(new T.CylinderGeometry(.48,.43,.62,24,1,true),ceramic,pots.length),surface=new T.InstancedMesh(new T.CircleGeometry(.465,24),soil,pots.length),placement=new T.Object3D();
  pots.forEach(([x,z],i)=>{placement.position.set(x,.31,z);placement.rotation.set(0,0,0);placement.updateMatrix();pot.setMatrixAt(i,placement.matrix);placement.position.y=.55;placement.rotation.x=-Math.PI/2;placement.updateMatrix();surface.setMatrixAt(i,placement.matrix);beds[i+3][2]=.56;});
  pot.name='Cream fern planters';pot.castShadow=true;pot.receiveShadow=true;pot.computeBoundingSphere();surface.name='Planter soil';surface.computeBoundingSphere();scene.add(pot,surface);
  const variants=[];source.traverse(o=>{if(o.isMesh)variants.push(o)});const dummy=new T.Object3D();
  variants.forEach((o,variant)=>{const materials=Array.isArray(o.material)?o.material:[o.material];for(const m of materials){m.alphaMap=alpha;m.alphaTest=.45;m.transparent=false;m.side=T.DoubleSide;m.roughness=.82;m.needsUpdate=true;}
   const b=new T.Box3().setFromObject(o),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),scale=1/Math.max(s.x,s.z);
   const normalize=new T.Matrix4().makeScale(scale,scale,scale).multiply(new T.Matrix4().makeTranslation(-c.x,-b.min.y,-c.z));
   const positions=beds.filter((_,i)=>i%variants.length===variant),mesh=new T.InstancedMesh(o.geometry,o.material,positions.length);mesh.name='CC0 fern planting';mesh.castShadow=true;mesh.receiveShadow=true;
   positions.forEach(([x,z,y,w],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,i*2.39996+variant,0);dummy.scale.setScalar(w);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix.clone().multiply(normalize).multiply(o.matrixWorld));});mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();scene.add(mesh);
  });scene.userData.fernPlanting={instances:beds.length,variants:variants.length,source:'Poly Haven fern_02',license:'CC0-1.0',placement:'Individual variants normalized by footprint and rooted inside planters'};
 }catch(e){errors.push('fern-cc0.glb');console.error('Verified fern planting failed',e)}
}
async function plantCanopies(scene,loader,errors){
 try{
  const gltf=await loader.loadAsync('models/coastal/coastal-canopy.glb'),source=gltf.scene;source.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(source),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
  const normalize=new T.Matrix4().makeScale(1/size.y,1/size.y,1/size.y).multiply(new T.Matrix4().makeTranslation(-center.x,-box.min.y,-center.z));
  const beds=[[21,10,.6,7.2],[22,-8,.6,7.4],[21,-26,.6,7.2],[22,-46,.6,7.4],[-6.7,14.7,.56,3.3],[-6.7,-22,.56,3.3]];
  let batches=0;source.traverse(o=>{if(!o.isMesh)return;const mesh=new T.InstancedMesh(o.geometry,o.material,beds.length),dummy=new T.Object3D();mesh.name='Original Sapling canopy '+o.name;
   mesh.castShadow=true;mesh.receiveShadow=true;
   beds.forEach(([x,z,y,height],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,i*2.39996,0);dummy.scale.setScalar(height);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix.clone().multiply(normalize).multiply(o.matrixWorld));});
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();scene.add(mesh);batches++;
  });scene.userData.canopyPlanting={instances:beds.length,batches,source:'Original project Sapling geometry',assetTriangles:14300,license:'Original project authored',species:'Illustrative broadleaf; no botanical species claim'};
 }catch(e){errors.push('coastal-canopy.glb');console.error('Original canopy load failed',e)}
}

async function ownedPosters(scene,errors){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=2048;const ctx=canvas.getContext('2d');
 const cards=[['CARSI','LEARN WITH THE TRADE','Course introductions and learning resources','carsi.au',2],['RestoreAssist','EXPLORE RESTORATION RESOURCES','Open the owned resource booth for official links','restoreassist.com.au',-7],['BRII','BUILDING RESTORATION INSPECTION','Training and inspection resources','brii.au',-25],['IAQ Magazine','INDOOR AIR QUALITY','Explore the official publication','iaqmagazine.com.au',-34]];
 const geometries=[];
 cards.forEach(([name,kicker,line,url,z],i)=>{
  const y=i*512;ctx.fillStyle=i%2?'#eae3d5':'#183f32';ctx.fillRect(0,y,1024,512);ctx.fillStyle=i%2?'#183f32':'#f4eee0';ctx.font='26px system-ui';ctx.fillText(kicker,64,y+78);ctx.font='68px system-ui';ctx.fillText(name,64,y+190);ctx.font='30px system-ui';ctx.fillText(line,64,y+306);ctx.font='25px system-ui';ctx.fillText('Explore this booth for the official website',64,y+415);
  const g=new T.PlaneGeometry(2.55,1.275),uv=g.getAttribute('uv');for(let j=0;j<uv.count;j++)uv.setY(j,(uv.getY(j)+3-i)/4);g.rotateY(Math.PI/2);g.translate(-13.30,2.10,z);geometries.push(g);
 });
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;const mesh=new T.Mesh(mergeGeometries(geometries),new T.MeshBasicMaterial({map}));mesh.name='Owned learning and publication display posters';scene.add(mesh);for(const g of geometries)g.dispose();scene.userData.ownedPosters={count:cards.length,scope:'Owned resource identities and sourced resource descriptions; no new availability or service claims'};
}

