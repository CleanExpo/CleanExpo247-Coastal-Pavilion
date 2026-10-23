import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
// Supplier Boulevard: a walkable aisle of dressed booths. The six existing owned pods (west side) get lit headers,
// screens and floor insets; new booths face them and extend the aisle south. Identities follow docs/owned-brands/names-manifest.md.
const POD_FRONT=-7.45,EAST_BACK=2.9,WEST_BACK=-10.9,W=5.6,D=3.4,H=3.2;
const BRANDS=[
 {id:'ccw',side:'west',z:11,wallS:13.79,name:'Carpet Cleaners Warehouse',tag:'Restoration and cleaning equipment',logo:'logos/ccw.png',base:'#0d4f84',accent:'#4aa8e8',film:'story-see-it-work'},
 {id:'carsi',side:'west',z:2.1,wallS:4.79,name:'CARSI',tag:'Restoration courses and learning',logo:'logos/carsi.png',base:'#13294b',accent:'#8bc34a',film:'carsi-trailer'},
 {id:'restoreassist',side:'west',z:-6.9,wallS:-4.21,name:'RestoreAssist',tag:'Job and claim reporting software',logo:null,base:'#1b3954',accent:'#4fc3c9',film:'story-built-by-trade'},
 // Southern pods stand on the hall floor (y -0.01) rather than a raised pod base.
 {id:'brii',side:'west',z:-25,wallS:-22.21,floor:-.01,name:'BRII',tag:'Building Restoration Inspection Institute · training resources',logo:null,base:'#1d3b36',accent:'#b8d4c4',film:null},
 {id:'iaq',side:'west',z:-34,wallS:-31.21,floor:-.01,name:'IAQ Magazine',tag:'Indoor air quality reading',logo:null,base:'#24344a',accent:'#9fc3e0',film:null},
 {id:'ccw-demo',side:'west',z:-45,wallS:-42.21,floor:-.01,name:'Carpet Cleaners Warehouse',tag:'Equipment demonstrations',logo:'logos/ccw.png',base:'#0d4f84',accent:'#4aa8e8',film:'story-see-it-work'},
 {id:'disaster-recovery',side:'east',z:11,name:'Disaster Recovery',tag:'Property restoration services',logo:'logos/disaster-recovery.png',base:'#12504f',accent:'#f26b21',film:'fire',kit:['dehu','mover']},
 {id:'synthex',side:'east',z:2.1,name:'Synthex',tag:'Marketing for the restoration trade',logo:'logos/synthex.png',base:'#141a4a',accent:'#2bb3b1',film:'story-open-247',kit:[]},
 {id:'booth-available',side:'east',z:-6.9,name:'Booth Available',tag:'Exhibit on Supplier Boulevard',logo:null,base:'#183f32',accent:'#c9a46a',film:null,kit:[]},
 {id:'podcast',side:'westNew',z:-15.8,name:'The Science of Property Restoration Podcast',short:'Restoration Podcast',tag:'The restoration podcast on Spotify',logo:null,base:'#2a2140',accent:'#e0a84f',film:null,kit:[]},
 {id:'nrpg',side:'east',z:-15.8,name:'NRPG',tag:'Industry network and online enquiries',logo:null,base:'#183f32',accent:'#9cc8a8',film:'story-learn',kit:[]}
];
// Walkers pace the aisle; x stays inside the clear lane between the planters (x -6.05) and the east booths (x -0.5).
const WALKS=[['tech',-2.8,14.5,-19,1.25,0],['pm',-3.4,-19,14.5,1.05,.35],['pm',-4.0,13,-18,1.0,.62],['tech',-4.5,-18,13.5,1.3,.18]];
const image=src=>new Promise(resolve=>{if(!src)return resolve(null);const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src});
function canvasTexture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function fit(ctx,text,max,size,font){let s=size;do{ctx.font=font.replace('#',s)}while(ctx.measureText(text).width>max&&--s>12);return s}
function wallGraphic(b,logo){
 return canvasTexture(1920,1100,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,b.base);g.addColorStop(1,'#0b1220');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  ctx.globalAlpha=.16;ctx.fillStyle=b.accent;ctx.beginPath();ctx.moveTo(w*.48,0);ctx.lineTo(w*.78,0);ctx.lineTo(w*.58,h);ctx.lineTo(w*.28,h);ctx.fill();ctx.globalAlpha=1;
  ctx.fillStyle=b.accent;ctx.fillRect(0,h-26,w,26);
  const x=w*.56;
  let y=560;
  if(logo){const card=[x,150,w*.4,300];ctx.fillStyle='#ffffff';ctx.beginPath();ctx.roundRect(...card,26);ctx.fill();const s=Math.min((card[2]-80)/logo.width,(card[3]-70)/logo.height);ctx.drawImage(logo,card[0]+card[2]/2-logo.width*s/2,card[1]+card[3]/2-logo.height*s/2,logo.width*s,logo.height*s)}
  else{
   // Wrap long names (the podcast) onto up to three lines instead of shrinking them to an unreadable size.
   ctx.fillStyle='#ffffff';const size=b.name.length>24?84:130;ctx.font='600 '+size+'px Georgia, serif';const lines=[''];
   for(const word of b.name.split(' ')){const next=(lines.at(-1)+' '+word).trim();if(ctx.measureText(next).width>w*.4&&lines.at(-1))lines.push(word);else lines[lines.length-1]=next}
   lines.slice(0,4).forEach((l,k)=>ctx.fillText(l,x,240+k*size*1.12));y=Math.max(y,240+(Math.min(lines.length,4)-1)*size*1.12+140);
  }
  ctx.fillStyle='#ffffff';fit(ctx,b.tag,w*.4,64,'500 #px system-ui, sans-serif');ctx.fillText(b.tag,x,y);
  ctx.fillStyle=b.accent;ctx.fillRect(x,y+40,120,8);
  ctx.fillStyle='rgba(255,255,255,.82)';ctx.font='400 40px system-ui, sans-serif';
  ctx.fillText(b.id==='booth-available'?'Booking opens soon · prepare an enquiry':'Explore this booth for official links',x,y+130);
 });
}
function headerGraphic(b,logo){
 return canvasTexture(2048,184,(ctx,w,h)=>{
  ctx.fillStyle=b.base;ctx.fillRect(0,0,w,h);ctx.fillStyle=b.accent;ctx.fillRect(0,h-12,w,12);
  const label=(b.short||b.name).toUpperCase();ctx.fillStyle='#ffffff';ctx.letterSpacing='10px';const s=fit(ctx,label,w-200,96,'600 #px system-ui, sans-serif');ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='600 '+s+'px system-ui, sans-serif';ctx.fillText(label,w/2,h/2-4);
 });
}
function idleScreen(b,logo){
 return canvasTexture(1280,720,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(w/2,h/2,40,w/2,h/2,w*.7);g.addColorStop(0,b.accent);g.addColorStop(1,b.base);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#ffffff';ctx.textAlign='center';fit(ctx,b.name,w-160,120,'600 #px Georgia, serif');ctx.fillText(b.name,w/2,h/2+10);
  ctx.font='400 40px system-ui, sans-serif';ctx.fillText(b.id==='booth-available'?'Your brand on Supplier Boulevard':b.tag,w/2,h/2+90);
 });
}
function screen(b,logo,width){
 const group=new T.Group(),hgt=width*9/16;
 const bezel=new T.Mesh(new RoundedBoxGeometry(width+.06,hgt+.06,.05,3,.015),new T.MeshStandardMaterial({color:'#111317',roughness:.35,metalness:.4}));
 const idle=idleScreen(b,logo),mat=new T.MeshBasicMaterial({map:idle,toneMapped:false}),face=new T.Mesh(new T.PlaneGeometry(width,hgt),mat);face.position.z=.027;
 group.add(bezel,face);let video=null;
 if(b.film){video=document.createElement('video');Object.assign(video,{muted:true,loop:true,playsInline:true,preload:'none',crossOrigin:'anonymous'});video.src='media/'+b.film+'.mp4';
  video.addEventListener('playing',()=>{if(mat.map===idle){const t=new T.VideoTexture(video);t.colorSpace=T.SRGBColorSpace;mat.map=t;mat.needsUpdate=true}},{once:true})}
 group.userData.screen={video,face};return group;
}
// Layer 1: seen by the walk camera, skipped by the floor reflector, so strips do not streak the stone.
function ledStrip(length){const m=new T.Mesh(new T.BoxGeometry(length,.03,.04),new T.MeshBasicMaterial({color:new T.Color(2.6,2.45,2.15)}));m.name='Boulevard LED strip';m.layers.set(1);return m}
function spot(x,y,z,tx,ty,tz){const s=new T.SpotLight(0xffe6c4,24,10,.72,.85,2);s.position.set(x,y,z);s.target.position.set(tx,ty,tz);s.name='Boulevard booth spot';return [s,s.target]}
function header(b,logo,width){
 const g=new T.Group(),front=new T.MeshStandardMaterial({map:headerGraphic(b,logo),roughness:.55}),edge=new T.MeshStandardMaterial({color:b.base,roughness:.6});
 const box=new T.Mesh(new T.BoxGeometry(width,.46,.2),[edge,edge,edge,edge,front,edge]);box.castShadow=true;g.add(box);
 const led=ledStrip(width-.3);led.position.set(0,-.25,.06);g.add(led);g.userData.header=true;return g;
}
export async function buildBoulevard(scene,camera,people={}){
 const loader=new GLTFLoader(),errors=[],booths=[],footprints=[],screens=[],lights=[];
 const [logos,models]=await Promise.all([
  Promise.all(BRANDS.map(b=>image(b.logo))),
  Promise.all(['dehu','mover'].map(n=>loader.loadAsync('models/'+n+'.json').then(g=>[n,g.scene]).catch(()=>{errors.push(n+'.json');return [n,null]})))
 ]);
 const kit=Object.fromEntries(models);
 if(camera)camera.layers.enable(1);
 let hallTimber=null;scene.traverse(o=>{if(!hallTimber&&o.isMesh&&o.material?.name==='CoastalKit pale warm timber')hallTimber=o.material});
 const timber=hallTimber||new T.MeshStandardMaterial({color:'#d8bf98',roughness:.6}),white=new T.MeshStandardMaterial({color:'#f3efe7',roughness:.5}),
  stone=new T.MeshPhysicalMaterial({color:'#f6f3ee',roughness:.22,clearcoat:.6,clearcoatRoughness:.25}),dark=new T.MeshStandardMaterial({color:'#20262c',roughness:.4,metalness:.5});
 // Pod ceilings glow at 2.0 in the source; at 1.0 they read as warm recessed light, not a flat lit panel.
 scene.traverse(o=>{if(o.isMesh&&o.material?.name==='Warm recessed illumination')o.material.emissiveIntensity=1});
 const slats=[],caps=[]; // [x,y,z,width x,height,depth z] boxes, drawn as two instanced meshes after the booths.
 // Call after the mesh is attached: the footprint is its world box, used by walk collision.
 const solid=mesh=>{mesh.castShadow=true;mesh.receiveShadow=true;mesh.updateWorldMatrix(true,false);const bb=new T.Box3().setFromObject(mesh);footprints.push([+bb.min.x.toFixed(3),+bb.max.x.toFixed(3),+bb.min.z.toFixed(3),+bb.max.z.toFixed(3)]);return mesh};
 const add=(parent,mesh,x,y,z)=>{mesh.position.set(x,y,z);parent.add(mesh);return mesh};
 BRANDS.forEach((b,i)=>{
  const logo=logos[i],booth={id:b.id,name:b.name,side:b.side,header:false,screen:false,light:false};
  const root=new T.Group();root.name='Boulevard booth · '+b.name;scene.add(root);
  if(b.side==='west'){
   // Existing pod keeps its own name fascia; it gains an LED strip under that fascia, a side-wall screen, a carpet inset and a spot on the back wall.
   const led=ledStrip(W-.2);led.position.set(POD_FRONT,2.94,b.z);led.rotation.y=Math.PI/2;root.add(led);booth.header=true;
   const sc=screen(b,logo,1.7);sc.position.set(-10.2,1.7,b.wallS-.04);sc.rotation.y=Math.PI;root.add(sc);screens.push(sc);booth.screen=true;
   const inset=new T.Mesh(new T.PlaneGeometry(5.0,4.8),new T.MeshStandardMaterial({color:b.base,roughness:.95}));inset.rotation.x=-Math.PI/2;inset.position.set(-10.4,(b.floor??.13)+.004,b.z);inset.receiveShadow=true;root.add(inset);
   root.add(...spot(-8,2.9,b.z,-13,1.4,b.z));booth.light=true;lights.push(root.children.at(-2));
   // Every owned pod shares one counter (front x -7.65, back x -8.75, top y 1.15, z +-1.65): timber slats on its front, a stone cap on top,
   // and a slatted feature panel on the south side wall (z-2.79).
   const fy=b.floor??.13,cb=fy+.05,ct=1.12,wt=2.8;
   for(let k=0;k<36;k++)slats.push([-7.63,(cb+ct)/2,b.z-1.6+k*.0914,.03,ct-cb,.05]);
   caps.push([-8.2,1.17,b.z,1.2,.04,3.4]);
   for(let k=0;k<44;k++)slats.push([-12.9+k*.0914,(cb+wt)/2,b.z-2.77,.05,wt-cb,.03]);
  }else{
   // New booth, open to the aisle: local +z faces west on the east side and east on the west side.
   const east=b.side==='east';root.position.set(east?EAST_BACK:WEST_BACK,0,b.z);root.rotation.y=east?-Math.PI/2:Math.PI/2;root.updateMatrixWorld(true);
   const wallMat=new T.MeshStandardMaterial({map:wallGraphic(b,logo),roughness:.6});
   const floor=new T.Mesh(new RoundedBoxGeometry(W,.08,D,2,.02),new T.MeshStandardMaterial({color:b.base,roughness:.95}));floor.position.set(0,.04,D/2);floor.receiveShadow=true;root.add(floor);
   solid(add(root,new T.Mesh(new T.BoxGeometry(W,H,.16),[white,white,white,white,wallMat,white]),0,H/2,.08));
   for(const s of [-1,1]){solid(add(root,new T.Mesh(new RoundedBoxGeometry(.14,H,1.5,2,.03),white),s*(W/2-.07),H/2,.75));solid(add(root,new T.Mesh(new T.BoxGeometry(.08,3.75,.08),dark),s*(W/2-.05),1.875,D-.08))}
   add(root,header(b,logo,W),0,3.5,D-.08);booth.header=true;
   const sc=add(root,screen(b,logo,2.0),-W/2+1.55,1.95,.19);screens.push(sc);booth.screen=true;
   const counter=add(root,new T.Group(),W/2-1.25,0,D-.75);
   const body=add(counter,new T.Mesh(new RoundedBoxGeometry(1.7,1.0,.62,3,.04),white),0,.5,0);
   for(let k=0;k<13;k++)add(counter,new T.Mesh(new T.BoxGeometry(.07,.9,.04),timber),-.78+k*.13,.5,.33);
   add(counter,new T.Mesh(new RoundedBoxGeometry(1.82,.06,.72,3,.025),stone),0,1.03,0);solid(body);counter.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});
   (b.kit||[]).forEach((name,k)=>{const x=-1.9+k*1.3;solid(add(root,new T.Mesh(new RoundedBoxGeometry(.8,.3,.8,2,.03),white),x,.15,2.1));
    if(!kit[name])return;const m=kit[name].clone(),bb=new T.Box3().setFromObject(m),sz=bb.getSize(new T.Vector3()),s=(name==='dehu'?.9:.55)/sz.y;m.scale.setScalar(s);m.rotation.y=.5;m.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});add(root,m,x,.3-bb.min.y*s,2.1)});
   if(b.id==='booth-available'){const sign=add(root,new T.Mesh(new RoundedBoxGeometry(1.1,1.5,.05,2,.02),new T.MeshStandardMaterial({map:idleScreen(b,logo),roughness:.5})),-.6,.95,2.2);sign.rotation.x=-.12;solid(sign)}
   root.add(...spot(0,3.3,D-.3,0,1.2,.3));booth.light=true;lights.push(root.children.at(-2));
  }
  booths.push(booth);
 });
 // Walking visitors: own walk clip, rotation tracks only so they walk in place while the route moves them.
 // They cast no shadow because the shadow map is baked once after loading.
 const unit=new T.BoxGeometry(1,1,1),m4=new T.Matrix4(),q=new T.Quaternion();
 const instanced=(list,mat,name)=>{if(!list.length)return;const mesh=new T.InstancedMesh(unit,mat,list.length);list.forEach(([x,y,z,sx,sy,sz],i)=>mesh.setMatrixAt(i,m4.compose(new T.Vector3(x,y,z),q,new T.Vector3(sx,sy,sz))));mesh.castShadow=mesh.receiveShadow=true;mesh.name=name;scene.add(mesh)};
 instanced(slats,timber,'Owned pod timber slats');instanced(caps,stone,'Owned pod counter stone caps');
 // A soft contact shadow follows each walker instead; layer 1 keeps it out of the floor reflection.
 const blobCanvas=document.createElement('canvas');blobCanvas.width=blobCanvas.height=64;const bc=blobCanvas.getContext('2d'),bg=bc.createRadialGradient(32,32,0,32,32,32);
 bg.addColorStop(0,'rgba(22,16,8,.55)');bg.addColorStop(.45,'rgba(22,16,8,.25)');bg.addColorStop(1,'rgba(22,16,8,0)');bc.fillStyle=bg;bc.fillRect(0,0,64,64);
 const blobMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(blobCanvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const walkers=[];
 for(const [name,x,z0,z1,speed,phase]of WALKS){
  const asset=people[name];if(!asset?.animations?.[0]){errors.push(name+' walk clip');continue}
  const g=clone(asset.scene);g.scale.setScalar(1.75/1.78);g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;for(const m of [].concat(o.material)){m.metalness=0;m.roughness=.82;m.emissiveIntensity=0.25}}});scene.add(g);
  const blob=new T.Mesh(new T.PlaneGeometry(.95,.75),blobMat);blob.rotation.x=-Math.PI/2;blob.position.y=.012;blob.layers.set(1);blob.name='Walker contact shadow';g.add(blob);
  const clip=asset.animations[0].clone();clip.tracks=clip.tracks.filter(t=>t.name.endsWith('.quaternion'));const mixer=new T.AnimationMixer(g);mixer.clipAction(clip).play();mixer.update(phase*clip.duration);
  const length=Math.abs(z1-z0);walkers.push({g,mixer,x,z0,dir:Math.sign(z1-z0),length,speed,s:phase*length*2});
 }
 if(walkers.length)scene.userData.dynamicReflections=true;
 function walk(dt){for(const w of walkers){w.s=(w.s+w.speed*dt)%(w.length*2);const back=w.s>w.length,d=back?w.length*2-w.s:w.s,dir=back?-w.dir:w.dir;w.g.position.set(w.x,0,w.z0+w.dir*d);w.g.rotation.y=dir>0?0:Math.PI;w.mixer.update(dt)}}
 // Booth videos only decode near the viewer.
 const tmp=new T.Vector3();
 function update(dt=0){walk(dt);for(const sc of screens){const v=sc.userData.screen.video;if(!v)continue;sc.getWorldPosition(tmp);const near=camera&&tmp.distanceTo(camera.position)<16;if(near&&v.paused)v.play().catch(()=>{});else if(!near&&!v.paused)v.pause()}}
 walk(0);
 scene.userData.boulevard={booths,screens:screens.length,lights:lights.length,errors,walkers:walkers.map(w=>w.g)};
 return {booths,footprints,update,errors};
}
