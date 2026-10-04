import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {validateBoothLayout} from '/booth-layout.mjs';
const host=document.querySelector('#view'),status=document.querySelector('#builder-status'),scene=new THREE.Scene();scene.background=new THREE.Color('#e3e9e5');
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.append(renderer.domElement);
const camera=new THREE.PerspectiveCamera(42,1,.1,100);camera.position.set(7,4.8,8);const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,1.4,0);controls.enableDamping=true;controls.minDistance=3;controls.maxDistance=18;controls.maxPolarAngle=Math.PI*.49;
const sun=new THREE.DirectionalLight('#fff2df',3);sun.position.set(4,8,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:25});sun.shadow.normalBias=.02;scene.add(sun);
const [library,gltf,hdr]=await Promise.all([fetch('/booth-library.json').then(r=>r.json()),new GLTFLoader().loadAsync('/depth.glb'),new RGBELoader().loadAsync('/assets/daylight.hdr')]);
const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromEquirectangular(hdr).texture;scene.environmentIntensity=.65;hdr.dispose();pmrem.dispose();
const cream=new THREE.MeshStandardMaterial({color:'#eee7d9',roughness:.8}),green=new THREE.MeshStandardMaterial({color:'#294d40',roughness:.85}),brass=new THREE.MeshStandardMaterial({color:'#ab8855',metalness:.6,roughness:.38});
let timber;gltf.scene.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.map&&/oak/i.test(m.name))timber=m.clone()});if(!timber)throw Error('Verified oak material unavailable');
const plantSource=new THREE.Group();gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{if(!o.isMesh)return;let isPlant=false;for(let n=o;n;n=n.parent)if(n.userData.sourceAsset==='potted_plant_02')isPlant=true;if(isPlant){const c=new THREE.Mesh(o.geometry,o.material);c.matrix.copy(o.matrixWorld);c.matrixAutoUpdate=false;plantSource.add(c);}});
if(!plantSource.children.length)throw Error('CC0 source planting missing');const plantBounds=new THREE.Box3().setFromObject(plantSource),plantSize=plantBounds.getSize(new THREE.Vector3()),plantCentre=plantBounds.getCenter(new THREE.Vector3()),plantScale=Math.min(.62/plantSize.x,.85/plantSize.y,.62/plantSize.z);
let group=new THREE.Group();scene.add(group);
const preset=document.querySelector('#preset'),selected=document.querySelector('#selected'),name=document.querySelector('#business-name');
let layout={schema:'coastal-booth-layout-v1',businessName:name.value,items:structuredClone(library.presets[0].items)};
function option(text,value){const o=document.createElement('option');o.textContent=text;o.value=value;return o}
library.presets.forEach(p=>preset.append(option(p.name,p.id)));
function box(parent,p,size,m,rounded=true){const o=new THREE.Mesh(rounded?new RoundedBoxGeometry(...size,1,.035):new THREE.BoxGeometry(...size),m);o.position.set(...p);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function panel(parent,words,p,w,h,dark=false){
 const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const x=c.getContext('2d');x.fillStyle=dark?'#1f3c32':'#eee9df';x.fillRect(0,0,c.width,c.height);x.fillStyle=dark?'#eee9df':'#1f3c32';x.font='bold '+(c.height<180?36:62)+'px Arial';words.forEach((s,i)=>x.fillText(s,70,Math.min(120,c.height*.68)+i*85,c.width-140));x.fillStyle='#819d93';x.beginPath();x.moveTo(0,c.height*.67);x.bezierCurveTo(320,c.height*.5,650,c.height*.86,1024,c.height*.64);x.lineTo(1024,c.height);x.lineTo(0,c.height);x.fill();
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshStandardMaterial({map:t,roughness:.88}),o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(...p);o.userData.disposeMaterial=true;parent.add(o);
}
function rebuild(){
 group.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.userData.disposeMaterial){o.material.map?.dispose();o.material.dispose()}}});scene.remove(group);group=new THREE.Group();scene.add(group);
 box(group,[0,-.075,0],[6.2,.15,4.2],cream);box(group,[0,1.65,-2.03],[6,3.3,.12],cream);
 for(const x of [-2.9,2.9])box(group,[x,1.65,-.15],[.15,3.3,.15],timber);
 box(group,[0,3.13,-.15],[6,.45,.2],cream);panel(group,[layout.businessName.toUpperCase()],[0,3.13,-.039],5.6,.35);
 layout.items.forEach((item,index)=>{
  const module=library.modules.find(m=>m.id===item.module),node=new THREE.Group();node.position.set(item.x,0,item.z);node.name=module.name;node.userData.moduleId=module.id;node.userData.itemIndex=index;group.add(node);
  switch(item.module){
   case 'counter':box(node,[0,.5,0],[2.1,1,.72],timber);box(node,[0,1.025,0],[2.1,.05,.72],cream);for(let i=0;i<15;i++)box(node,[-.98+i*.14,.48,.378],[.045,.86,.035],timber,false);break;
   case 'plinth':box(node,[0,.4,0],[.85,.8,.85],cream);box(node,[0,.78,0],[.78,.04,.78],timber);break;
   case 'poster':box(node,[0,1.6,0],[1.24,1.84,.12],timber);panel(node,['Your story.','Your expertise.','ORIGINAL PREVIEW'],[0,1.6,.066],1.2,1.8);break;
   case 'screen':box(node,[0,1.7,0],[1.55,.92,.12],brass);panel(node,['Your business','Media preview'],[0,1.7,.065],1.48,.85,true);break;
   case 'shelf':for(const x of [-.45,.45])box(node,[x,.85,0],[.05,1.7,.36],timber);for(const y of [.18,.68,1.18,1.63])box(node,[0,y,0],[.95,.04,.36],timber);for(const y of [.38,.88,1.38])box(node,[0,y,.08],[.62,.27,.08],green);break;
   case 'seat':box(node,[0,.42,0],[.75,.16,.8],timber);box(node,[0,.54,0],[.72,.14,.73],green);box(node,[0,.7,-.32],[.72,.3,.15],green);for(const x of [-.28,.28])for(const z of [-.28,.28])box(node,[x,.2,z],[.05,.4,.05],brass);break;
   case 'planter':{const normalized=new THREE.Group(),copy=plantSource.clone(true);copy.position.set(-plantCentre.x,-plantBounds.min.y,-plantCentre.z);normalized.scale.setScalar(plantScale);normalized.add(copy);copy.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.castShadow=true;o.receiveShadow=true;}});node.add(normalized);break;}
   case 'light':box(node,[0,3.14,0],[.15,.15,.15],brass);box(node,[0,3.22,0],[.025,.16,.025],brass);const light=new THREE.PointLight('#ffe5b6',9,4,2);light.position.set(0,2.98,0);node.add(light);break;
  }
  if(index===Number(selected.value)){const outline=new THREE.BoxHelper(node,'#a67b44');group.add(outline);}
 });
 const previous=selected.value;selected.replaceChildren(...layout.items.map((i,n)=>option((n+1)+'. '+library.modules.find(m=>m.id===i.module).name,String(n))));selected.value=previous!==''&&layout.items[Number(previous)]?previous:'0';
 window.boothStudio.layout=structuredClone(layout);
}
function commit(next){try{layout=validateBoothLayout(library,next);rebuild();status.textContent='Layout updated. Central access remains clear.';return true}catch(e){const messages={KEEP_CENTRAL_AISLE_CLEAR:'Keep the central access aisle clear.',MODULES_OVERLAP:'These modules overlap. Choose another position.',OUTSIDE_BOOTH:'Keep the module inside your booth.',WALL_ATTACHMENT_REQUIRED:'Wall displays stay attached to the back wall.',MODULE_LIMIT:'This preview supports up to twelve modules.',INVALID_BUSINESS_NAME:'Enter a business name up to sixty characters.'};status.textContent=messages[e.message]||'This placement is unavailable.';return false;}}
window.boothStudio={ready:false,library,layout,scene,camera,renderer,commit};selected.onchange=rebuild;
preset.onchange=()=>commit({schema:layout.schema,businessName:name.value,items:structuredClone(library.presets.find(p=>p.id===preset.value).items)});
name.oninput=()=>commit({...layout,businessName:name.value});
for(const m of library.modules){const b=document.createElement('button');b.textContent='Add '+m.name;b.dataset.add=m.id;b.onclick=()=>{
 const candidates=m.mount==='wall'?[[-1.6,-1.88],[1.6,-1.88],[0,-1.88]]:m.mount==='ceiling'?[[-1.6,0],[1.6,0]]:[[-1.7,.9],[1.7,.9],[-2.2,-.8],[2.2,-.8],[-1.4,-.9],[1.4,-.9]];
 for(const [x,z]of candidates){try{const next=validateBoothLayout(library,{...layout,items:[...layout.items,{module:m.id,x,z}]});commit(next);selected.value=String(next.items.length-1);rebuild();return}catch{}}
 status.textContent='No clear placement for this module. Move or remove a module first.';};document.querySelector('#module-list').append(b);}
document.querySelectorAll('[data-shift]').forEach(b=>b.onclick=()=>{const i=Number(selected.value),items=structuredClone(layout.items);if(!items[i])return;const d={left:[-.25,0],right:[.25,0],back:[0,-.25],front:[0,.25]}[b.dataset.shift];items[i].x+=d[0];items[i].z+=d[1];commit({...layout,items});});
document.querySelector('#remove').onclick=()=>commit({...layout,items:layout.items.filter((_,i)=>i!==Number(selected.value))});
document.querySelector('#download-layout').onclick=()=>{const draft={...validateBoothLayout(library,layout),status:'local-draft-not-submitted',librarySchema:library.schema,price:null,scope:'No submission, booth booking, publication, payment or owner access established.'},u=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='coastal-booth-layout-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);status.textContent='Layout draft downloaded.';};
function resize(){renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(host);resize();renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera)});commit(layout);document.querySelector('#loading').style.display='none';window.boothStudio.ready=true;
