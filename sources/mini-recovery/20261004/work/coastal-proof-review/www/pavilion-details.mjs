import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export function makeMediaDraft(inventory,packageId,placementId,days){
 const pack=inventory.packages.find(p=>p.id===packageId),place=inventory.placements.find(p=>p.id===placementId);
 if(!pack||!place||!pack.kinds.includes(place.kind)||!pack.termOptions.includes(days))throw Error('INVALID_MEDIA_SELECTION');
 return {schema:'coastal-media-draft-v1',status:'local-draft-not-submitted',packageId,placementId,requestedDays:days,dimensionsMetres:place.size,price:null,currency:null,availability:'unconfirmed',scope:'No booking, reservation, sponsor admission, submission or payment.'};
}
function artwork(p){
 const c=document.createElement('canvas');c.width=768;c.height=1152;const x=c.getContext('2d'),preview=p.theme==='preview';
 const bg=preview?'#eee9df':'#203f36',fg=preview?'#203f36':'#f1eddf';x.fillStyle=bg;x.fillRect(0,0,768,1152);
 x.fillStyle=fg;x.font='24px Arial';x.fillText(p.copy[0],60,88);
 x.strokeStyle=preview?'#b2a48b':'#839c82';x.lineWidth=1;x.beginPath();x.moveTo(60,120);x.lineTo(708,120);x.stroke();
 x.font='68px Georgia';p.copy.slice(1).forEach((t,i)=>x.fillText(t,60,240+i*90));
 // Original editorial coastal illustration; no stock image or third-party identity.
 x.fillStyle=preview?'#789e98':'#719087';x.beginPath();x.moveTo(0,670);x.bezierCurveTo(260,550,420,820,768,640);x.lineTo(768,1152);x.lineTo(0,1152);x.fill();
 x.fillStyle='#b9c8bd';x.beginPath();x.moveTo(0,805);x.bezierCurveTo(290,680,510,960,768,785);x.lineTo(768,1152);x.lineTo(0,1152);x.fill();
 x.fillStyle='#d6c7ab';x.beginPath();x.moveTo(0,950);x.bezierCurveTo(250,770,500,1120,768,940);x.lineTo(768,1152);x.lineTo(0,1152);x.fill();
 x.fillStyle='#203f36';x.font='22px Arial';x.fillText(preview?'ORIGINAL PREVIEW · NO SPONSOR BOOKED':'AUSTRALIAN COASTAL PAVILION',60,1070);
 x.font='20px Arial';x.fillText('Explore the placement below',60,1106);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
export async function addPavilionDetails({scene,camera,renderer,obstacles}){
 const inventory=await fetch('/media-inventory.json').then(r=>{if(!r.ok)throw Error('MEDIA_INVENTORY_UNAVAILABLE');return r.json()});
 const group=new THREE.Group();group.name='Original pavilion surroundings and proposed media';scene.add(group);
 const brass=new THREE.MeshStandardMaterial({color:'#a68752',metalness:.65,roughness:.35}),stone=new THREE.MeshStandardMaterial({color:'#dbd4c4',roughness:.85}),green=new THREE.MeshStandardMaterial({color:'#294b38',roughness:.95,side:THREE.DoubleSide});
 let sourceOak;scene.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.map&&/oak/i.test(m.name))sourceOak=m});
 const timber=sourceOak?sourceOak.clone():new THREE.MeshStandardMaterial({color:'#ad8052',roughness:.7});timber.lightMap=null;timber.onBeforeCompile=()=>{};timber.customProgramCacheKey=()=> 'surroundings-original-v1';
 const batches=new Map(),posters=[];
 function box(p,s,m){const g=new THREE.BoxGeometry(...s);g.translate(...p);if(!batches.has(m))batches.set(m,[]);batches.get(m).push(g)}
 for(const p of inventory.placements){
  const [w,h]=p.size,[x,y,z]=p.position;
  box([x,y,z],[w+.12,h+.12,.12],timber);box([x,y,z+.065],[w+.03,h+.03,.012],brass);
  const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:artwork(p),roughness:.92,emissive:'#ffffff',emissiveIntensity:.055}));
  face.position.set(x,y,z+.079);face.layers.set(1);face.userData.placementId=p.id;face.name=p.name;group.add(face);posters.push(face);
  if(p.kind==='promenade'){for(const sx of [-w*.38,w*.38])box([x+sx,6.65,z],[.018,Math.max(.15,6.65-y-h/2)*2,.018],brass);}
  if(p.kind==='lounge'||p.kind==='learning'){box([x,.65,z],[.08,1.3,.08],brass);box([x,.045,z],[w+.2,.09,.55],stone);obstacles.push({name:p.name,x0:x-w/2-.24,x1:x+w/2+.24,z0:z-.55,z1:z+.55});}
 }
 // Exterior terrace furniture remains outside the central walking corridor.
 for(const z of [-2,-8]){
  box([11,.43,z],[1.25,.18,2.5],timber);
  for(const dz of [-.85,.85])box([11,.22,z+dz],[1.05,.44,.12],brass);
  box([11.48,.8,z],[.14,.6,2.5],timber);
  box([11,.24,z-2],[1.4,.48,1],stone);box([11,.5,z-2],[1.23,.035,.83],green);
  for(let i=0;i<14;i++){const g=new THREE.BufferGeometry(),v=[],idx=[],height=.48+(i%3)*.08,bx=10.48+(i%7)*.17,bz=z-2-.24+Math.floor(i/7)*.48;for(let j=0;j<=4;j++){const t=j/4,lean=(i%2?1:-1)*t*t*.22,width=(1-t)*.035;v.push(bx+lean-width,.5+t*height,bz,bx+lean+width,.5+t*height,bz+.018*t);}for(let j=0;j<4;j++){const a=j*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Array(20).fill(0),2));g.setIndex(idx);g.computeVertexNormals();if(!batches.has(green))batches.set(green,[]);batches.get(green).push(g);}
 }
 // Continuous terrace edge and restrained brass railing detail.
 box([12.9,-.01,-3],[.18,.15,22],stone);
 for(const z of [6,1,-4,-9,-14])box([12.65,.55,z],[.04,1.1,.04],brass);
 box([12.65,1.1,-4],[.04,.04,20],brass);
 let triangles=posters.length*2;
 for(const [m,parts]of batches){const g=mergeGeometries(parts);if(!g)throw Error('SURROUNDINGS_GEOMETRY_MERGE_FAILED');const mesh=new THREE.Mesh(g,m);mesh.layers.set(1);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);triangles+=g.index.count/3;for(const p of parts)p.dispose();}
 if(243346+triangles>250000)throw Error('SECTION_GEOMETRY_BUDGET_EXCEEDED');
 const panel=document.querySelector('#media-panel'),select=document.querySelector('#media-placement'),packs=document.querySelector('#media-package'),term=document.querySelector('#media-term'),status=document.querySelector('#media-status');
 if(!panel)return {inventory,group,posters,triangles,makeDraft:(...args)=>makeMediaDraft(inventory,...args)};
 const option=(text,value)=>{const o=document.createElement('option');o.textContent=text;o.value=value;return o};
 inventory.placements.forEach(p=>select.append(option(p.name,p.id)));inventory.packages.forEach(p=>packs.append(option(p.name,p.id)));
 function update(){const place=inventory.placements.find(p=>p.id===select.value),pack=inventory.packages.find(p=>p.id===packs.value);if(!pack.kinds.includes(place.kind))packs.value=inventory.packages.find(p=>p.kinds.includes(place.kind)).id;const chosen=inventory.packages.find(p=>p.id===packs.value);document.querySelector('#media-description').textContent=place.size.join(' × ')+' m · '+chosen.inclusions.join(' · ')+'. '+chosen.approval+'. Rates and availability unconfirmed.';status.textContent='';}
 select.onchange=update;packs.onchange=()=>{const pack=inventory.packages.find(p=>p.id===packs.value);select.value=inventory.placements.find(p=>pack.kinds.includes(p.kind)).id;update()};update();
 const ray=new THREE.Raycaster();ray.layers.enable(1);let down;
 renderer.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
 renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const rect=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);const hit=ray.intersectObjects(scene.children,true).find(h=>h.object.visible);if(!hit?.object.userData.placementId)return;select.value=hit.object.userData.placementId;update();panel.open=true;select.focus();});
 document.querySelector('#media-download').onclick=()=>{const draft=makeMediaDraft(inventory,packs.value,select.value,Number(term.value)),u=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='coastal-media-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);status.textContent='Draft downloaded. Nothing has been submitted or reserved.';};
 return {inventory,group,posters,triangles,makeDraft:(...args)=>makeMediaDraft(inventory,...args)};
}
