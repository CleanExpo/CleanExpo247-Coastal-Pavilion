import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Original editable joinery study for the first two owned booths only.
// Opt-in visual candidate; no product dimensions, availability or admission claims.
export function addBoothFitout(scene){
 const group=new T.Group();group.name='First-section fitted booth candidate';
 const batches=new Map(),footprints=[];let sideDesk=false;
 const materials={
  oak:new T.MeshStandardMaterial({color:'#9e7850',roughness:.65}),
  stone:new T.MeshStandardMaterial({color:'#e8e1d5',roughness:.48}),
  bronze:new T.MeshStandardMaterial({color:'#655742',metalness:.65,roughness:.4}),
  sage:new T.MeshStandardMaterial({color:'#526858',roughness:.92})
 };
 const oakCanvas=document.createElement('canvas');oakCanvas.width=256;oakCanvas.height=512;
 const ctx=oakCanvas.getContext('2d');ctx.fillStyle='#c3a17a';ctx.fillRect(0,0,256,512);
 // Deterministic original grain; does not inherit a third-party texture licence.
 for(let i=0;i<150;i++){const x=(i*73)%256;ctx.strokeStyle=`rgba(70,42,20,${.025+(i%7)*.009})`;ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+Math.sin(i)*4,170,x-3,340,x+Math.cos(i)*5,512);ctx.stroke();}
 const oakMap=new T.CanvasTexture(oakCanvas);oakMap.colorSpace=T.SRGBColorSpace;oakMap.wrapS=oakMap.wrapT=T.RepeatWrapping;oakMap.anisotropy=4;materials.oak.map=oakMap;
 function add(mat,g,x,y,z){g.translate(x,y,z);if(sideDesk){g.translate(12.4,0,-2);g.rotateY(Math.PI/2);g.translate(-11.25,0,4.0);}if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push(g)}
 function box(mat,x,y,z,w,h,d){add(mat,new T.BoxGeometry(w,h,d),x,y,z)}
 function cylinder(mat,x,y,z,r,h){add(mat,new T.CylinderGeometry(r,r,h,24),x,y,z)}
 function footprint(x,z,w,d){if(sideDesk){const sx=-11.25+z-2,sz=4.0-x-12.4;footprints.push([sx-d/2,sx+d/2,sz-w/2,sz+w/2]);}else footprints.push([x-w/2,x+w/2,z-d/2,z+d/2])}
 // Low shadow-gap plinths support the existing illustrative equipment geometry.
 for(const [x,z,w,d]of [[-10.4,10.1,1.05,1.05],[-10.1,12,.95,1.0]]){
  box('bronze',x,.035,z,w-.1,.07,d-.1);box('stone',x,.155,z,w,.24,d);
  box('oak',x,.12,z+d/2+.006,w-.12,.13,.012);footprint(x,z,w,d);
 }
 // Rear joinery flanks the existing genuine catalogue photographic display.
 for(const z of [8.95,13.05]){
  box('oak',-13.22,1.65,z,.12,2.65,.66);
  for(let i=0;i<7;i++)box('oak',-13.12,1.65,z-.27+i*.09,.08,2.65,.035);
 }
 box('oak',-13.17,.55,11,.28,.9,3.7);
 box('stone',-13.08,1.02,11,.5,.07,3.8);
 // CARSI: a fitted resource desk, open shelves and an original upholstered stool.
 sideDesk=true;
 box('bronze',-12.45,.065,2,1.0,.13,3.5);
 box('oak',-12.45,.52,2,1.08,.78,3.6);
 box('stone',-12.40,.955,2,1.22,.09,3.7);
 for(const z of [.28,3.72])box('bronze',-12.22,1.47,z,.04,.95,.04);
 box('oak',-12.30,1.52,2,.55,.045,3.5);
 box('oak',-12.30,1.95,2,.55,.045,3.5);
 for(let i=0;i<9;i++)box(i%3?'stone':'sage',-12.13,1.68,.75+i*.27,.18,.26,.12);
 for(const [z,y]of [[1.0,1.05],[2.4,1.05],[3.05,1.99]]){
  box('sage',-12.04,y,z,.24,.025,.34);box('stone',-12.04,y+.022,z,.22,.02,.32);
 }
 cylinder('bronze',-11.15,.23,2,.035,.43);cylinder('bronze',-11.15,.035,2,.28,.035);
 cylinder('sage',-11.15,.49,2,.33,.14);cylinder('bronze',-11.15,.405,2,.30,.03);
 footprint(-12.4,2,1.3,3.7);footprint(-11.15,2,.66,.66);
 sideDesk=false;
 let triangles=0;
 for(const [name,parts]of batches){const geometry=mergeGeometries(parts);for(const g of parts)g.dispose();triangles+=geometry.index.count/3;const mesh=new T.Mesh(geometry,materials[name]);mesh.name='Candidate fitted '+name;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh)}
 // Existing rear shelving crossed the poster plane in this older GLB.
 // Bring only the first CCW/CARSI displays in front of that shelf edge.
 for(const o of scene.children){
  if(o.name==='CCW genuine catalogue product display'&&o.position.z>0)o.position.x+=.30;
  if(o.name==='Owned learning and publication display posters'){
   const position=o.geometry.getAttribute('position');
   for(let i=0;i<position.count;i++)if(position.getZ(i)>.7&&position.getZ(i)<3.3)position.setX(i,position.getX(i)+.30);
   position.needsUpdate=true;o.geometry.computeBoundingBox();o.geometry.computeBoundingSphere();
  }
 }
 scene.add(group);
 const receipt={revision:'first-section-fitout-3',scope:'CCW and CARSI first-section joinery only; owner visual acceptance pending',geometry:'Original project authored procedural joinery',sourceTriangles:triangles,materialBatches:batches.size,footprints,lightmapStatus:'Unbaked candidate; existing scene lighting only',equipment:'Existing illustrative models, with official photographs retained'};
 scene.userData.boothFitoutCandidate=receipt;
 scene.userData.reflectionRevision=(scene.userData.reflectionRevision||0)+1;
 return receipt;
}
