// Coastal Atrium: the round arrival room in front of the Pavilion's north glazing.
// Layout comes from expo-atrium-plan.mjs (one owner). Everything here is procedural and
// illustrative: shelf stock, display equipment and the map are simple shapes, not products.
// Light lives in the architecture (emissive coves and rings) so the room adds one light only.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ATRIUM,atriumPolar} from './expo-atrium-plan.mjs';

const TAU=Math.PI*2,{cx,cz,r,h}=ATRIUM;
let seed=11;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;

function canvasTex(w,hh,draw,{srgb=true,repeat}={}){
 const c=document.createElement('canvas');c.width=w;c.height=hh;draw(c.getContext('2d'),w,hh);
 const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 if(repeat){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat)}return t;
}
function speckle(g,w,hh,n,a,col){for(let i=0;i<n;i++){g.fillStyle=col(rand());g.globalAlpha=a*rand();g.fillRect(rand()*w,rand()*hh,1+rand()*3,1+rand()*3)}g.globalAlpha=1}
function veins(g,w,hh,n,colour,width){g.strokeStyle=colour;g.lineCap='round';for(let i=0;i<n;i++){let x=rand()*w,y=rand()*hh,ang=rand()*TAU;g.lineWidth=width*(.3+rand());g.globalAlpha=.15+rand()*.35;g.beginPath();g.moveTo(x,y);for(let k=0;k<40;k++){ang+=(rand()-.5)*.5;x+=Math.cos(ang)*14;y+=Math.sin(ang)*14;g.lineTo(x,y)}g.stroke()}g.globalAlpha=1}
function icon(kind,ring='#e9cf98',bg='#14273a'){
 return canvasTex(256,256,(g,w)=>{
  const c=w/2;g.fillStyle=bg;g.beginPath();g.arc(c,c,c-4,0,TAU);g.fill();
  g.strokeStyle=ring;g.lineWidth=8;g.beginPath();g.arc(c,c,c-14,0,TAU);g.stroke();
  g.lineWidth=9;g.lineJoin=g.lineCap='round';g.beginPath();
  if(kind==='book'){g.moveTo(c,92);g.lineTo(c,170);g.moveTo(c,92);g.quadraticCurveTo(c-40,80,c-62,92);g.lineTo(c-62,166);g.quadraticCurveTo(c-40,156,c,170);g.moveTo(c,92);g.quadraticCurveTo(c+40,80,c+62,92);g.lineTo(c+62,166);g.quadraticCurveTo(c+40,156,c,170)}
  if(kind==='tool'){for(let i=0;i<8;i++){const a=i*TAU/8;g.moveTo(c+Math.cos(a)*34,c+Math.sin(a)*34);g.lineTo(c+Math.cos(a)*54,c+Math.sin(a)*54)}g.moveTo(c+34,c);g.arc(c,c,34,0,TAU)}
  if(kind==='chat'){g.moveTo(c-54,c-40);g.lineTo(c+54,c-40);g.lineTo(c+54,c+26);g.lineTo(c-6,c+26);g.lineTo(c-30,c+52);g.lineTo(c-30,c+26);g.lineTo(c-54,c+26);g.closePath()}
  if(kind==='view'){g.moveTo(c-60,c+20);g.lineTo(c-20,c-24);g.lineTo(c+8,c+4);g.lineTo(c+30,c-14);g.lineTo(c+60,c+20);g.moveTo(c-60,c+40);g.lineTo(c+60,c+40)}
  g.stroke();
 });
}

export function buildAtrium(scene){
 const group=new T.Group();group.name='Coastal Atrium';
 const add=(geo,mat,x=0,y=0,z=0,cast=true)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;group.add(m);return m};
 const P=(radius,angle,y=0)=>{const p=atriumPolar(radius,angle);return new T.Vector3(p.x,y,p.z)};

 const floorMap=canvasTex(1024,1024,(g,w,hh)=>{g.fillStyle='#2a3138';g.fillRect(0,0,w,hh);speckle(g,w,hh,60000,.35,v=>v>.5?'#3a434c':'#1c2228');veins(g,w,hh,18,'#8c96a0',1.4);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,hh);g.stroke();g.beginPath();g.moveTo(0,i*hh/4);g.lineTo(w,i*hh/4);g.stroke()}},{repeat:[7,7]});
 const floorRough=canvasTex(512,512,(g,w,hh)=>{g.fillStyle='#5a5a5a';g.fillRect(0,0,w,hh);speckle(g,w,hh,30000,.5,v=>v>.5?'#7a7a7a':'#3a3a3a')},{srgb:false,repeat:[7,7]});
 const travertine=canvasTex(1024,512,(g,w,hh)=>{g.fillStyle='#d8cbb4';g.fillRect(0,0,w,hh);for(let y=0;y<hh;y+=3){g.fillStyle=`rgba(${150+rand()*40},${130+rand()*30},${100+rand()*20},${.06+rand()*.1})`;g.fillRect(0,y,w,1+rand()*3)}speckle(g,w,hh,9000,.4,v=>v>.6?'#b8a688':'#efe6d6');g.strokeStyle='rgba(110,95,70,.35)';g.lineWidth=1.5;for(let y=0;y<hh;y+=hh/4){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}},{repeat:[8,1]});
 const oak=canvasTex(256,1024,(g,w,hh)=>{g.fillStyle='#a8764a';g.fillRect(0,0,w,hh);for(let x=0;x<w;x+=2){g.fillStyle=`rgba(${90+rand()*60},${55+rand()*30},${25+rand()*20},${.12+rand()*.2})`;g.fillRect(x,0,1+rand()*2,hh)}});
 const topo=canvasTex(1024,1024,(g,w,hh)=>{const grd=g.createRadialGradient(w*.5,hh*.5,10,w*.5,hh*.5,w*.5);grd.addColorStop(0,'#1f6b84');grd.addColorStop(1,'#0d2f42');g.fillStyle=grd;g.fillRect(0,0,w,hh);const land=(x,y)=>.55-Math.hypot(x-.62,y-.42)*1.4+Math.sin(x*9)*.07+Math.cos(y*7+x*3)*.06+Math.sin((x+y)*17)*.025;const img=g.getImageData(0,0,w,hh);for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const v=land(x/w,y/hh);if(v<=0)continue;const band=Math.floor(v*14),edge=Math.abs(v*14-band-.5)>.46,i=(y*w+x)*4,t=Math.min(1,v*1.6),c=edge?[245,225,170]:[150+t*70,160+t*50,120+t*40];img.data[i]=c[0];img.data[i+1]=c[1];img.data[i+2]=c[2]}g.putImageData(img,0,0)});

 const M={
  floor:new T.MeshStandardMaterial({map:floorMap,roughnessMap:floorRough,roughness:.42,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
  brass:new T.MeshStandardMaterial({color:0xc9a062,metalness:1,roughness:.28}),
  stone:new T.MeshStandardMaterial({map:travertine,roughness:.78}),
  oak:new T.MeshStandardMaterial({map:oak,roughness:.6}),
  navy:new T.MeshStandardMaterial({color:0x16263a,roughness:.55}),
  plaster:new T.MeshStandardMaterial({color:0xe9e2d6,roughness:.92,side:T.DoubleSide}),
  glow:new T.MeshStandardMaterial({color:0xffd39a,emissive:0xffc27a,emissiveIntensity:1.9}),
  glowSoft:new T.MeshStandardMaterial({color:0xffe2b8,emissive:0xffcf95,emissiveIntensity:1.1}),
  glass:new T.MeshPhysicalMaterial({color:0xdfeef2,roughness:.04,transmission:.92,thickness:.02,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}),
  mullion:new T.MeshStandardMaterial({color:0x20262b,metalness:.6,roughness:.4}),
  seat:new T.MeshStandardMaterial({color:0x2c3b52,roughness:.8}),
  grass:new T.MeshStandardMaterial({color:0x8a9a62,roughness:.9,side:T.DoubleSide}),
  rock:new T.MeshStandardMaterial({color:0xa79c8a,roughness:.95,flatShading:true}),
  bark:new T.MeshStandardMaterial({color:0x8d8170,roughness:.95})
 };
 // A curved band seen from inside the room (inner face).
 function arcBand(radius,a0,a1,y0,y1,mat){
  const m=add(new T.CylinderGeometry(radius,radius,y1-y0,64,1,true,Math.PI/2-a1,a1-a0),mat.clone(),cx,(y0+y1)/2,cz);m.material.side=T.BackSide;
  if(mat.map){m.material.map=mat.map.clone();m.material.map.needsUpdate=true;m.material.map.repeat.set(Math.max(1,Math.round(radius*(a1-a0)/4)),1)}return m;
 }
 function ring(r0,r1,a0,a1,y,mat,depth=.02){
  const s=new T.Shape();s.absarc(0,0,r1,a0,a1,false);s.absarc(0,0,r0,a1,a0,true);
  const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:96});g.rotateX(Math.PI/2);return add(g,mat,cx,y+depth,cz,false);
 }
 const disc=(radius,mat,x,y,z)=>add(new T.CircleGeometry(radius,48).rotateX(-Math.PI/2),mat,x,y,z,false);

 // Floor, brass rings, paths and medallions.
 add(new T.CircleGeometry(r+.3,128).rotateX(-Math.PI/2),M.floor,cx,.015,cz,false);
 for(const rr of [3.2,5.6,5.75])ring(rr,rr+.06,0,TAU,.015,M.brass,.004);
 const entry=P(r-1.4,1.5*Math.PI,.02),routes=[{to:P(6.6,1.09*Math.PI,.02),bend:P(4.4,1.3*Math.PI,.02),icon:'tool'},{to:P(6.6,1.91*Math.PI,.02),bend:P(4.4,1.7*Math.PI,.02),icon:'chat'},{to:P(6.2,.5*Math.PI,.02),bend:P(4.2,1.05*Math.PI,.02),icon:'view'}];
 for(const route of routes){
  const curve=new T.QuadraticBezierCurve3(entry,route.bend,route.to);
  add(new T.TubeGeometry(curve,96,.018,4,false),M.brass,0,0,0,false);
  disc(.6,new T.MeshStandardMaterial({map:icon(route.icon,'#d8b77c','#20272e'),roughness:.4}),route.to.x,.026,route.to.z).rotation.y=Math.PI;
 }
 add(new T.TubeGeometry(new T.LineCurve3(new T.Vector3(cx,.02,18.6),entry),8,.018,4,false),M.brass,0,0,0,false);

 // Centrepiece: coastal map table on a slatted oak drum, with a halo ring overhead.
 const pr=ATRIUM.plinth.r;
 add(new T.CylinderGeometry(pr-.12,pr-.12,.95,64),M.navy,cx,.475,cz);
 const slat=new T.BoxGeometry(.05,.86,.09),slats=[];
 for(let i=0;i<140;i++){const a=i/140*TAU,g=slat.clone();g.rotateY(-a);g.translate(cx+Math.cos(a)*pr,.5,cz+Math.sin(a)*pr);slats[slats.length]=g}
 add(mergeGeometries(slats),M.oak);
 add(new T.TorusGeometry(pr-.05,.03,8,96).rotateX(Math.PI/2),M.glow,cx,.06,cz,false);
 add(new T.CylinderGeometry(pr+.18,pr+.12,.12,96),M.stone,cx,1,cz);
 add(new T.TorusGeometry(pr+.1,.025,8,96).rotateX(Math.PI/2),M.glowSoft,cx,.93,cz,false);
 add(new T.CylinderGeometry(pr-.05,pr-.05,.02,96),new T.MeshStandardMaterial({map:topo,emissiveMap:topo,emissive:0xffffff,emissiveIntensity:.35,roughness:.25}),cx,1.07,cz,false);
 add(new T.TorusGeometry(pr+.16,.02,6,96).rotateX(Math.PI/2),M.brass,cx,1.065,cz,false);
 const halo=3.4;
 add(new T.TorusGeometry(halo,.05,10,128).rotateX(Math.PI/2),M.glow,cx,5.0,cz,false);
 const band=add(new T.CylinderGeometry(halo+.05,halo+.05,.8,128,1,true),M.stone.clone(),cx,5.45,cz,false);band.material.side=T.DoubleSide;
 add(new T.TorusGeometry(halo,.05,10,128).rotateX(Math.PI/2),M.glow,cx,5.88,cz,false);
 for(let i=0;i<6;i++){const p=P(halo,i/6*TAU);add(new T.CylinderGeometry(.008,.008,h-5.85,4),M.mullion,p.x,(h+5.85)/2,p.z,false)}
 const glowLight=new T.PointLight(0xffc98a,10,12,2);glowLight.position.set(cx,4.6,cz);group.add(glowLight);

 // Ceiling: radial oak battens around a round skylight.
 const sk=ATRIUM.skylight,batten=new T.BoxGeometry(r-sk,.12,.07),battens=[];
 for(let i=0;i<160;i++){const a=i/160*TAU,g=batten.clone();g.translate((r+sk)/2,0,0);g.rotateY(-a);g.translate(cx,0,cz);battens[battens.length]=g}
 add(mergeGeometries(battens),M.oak,0,h-.1,0,false);
 add(new T.RingGeometry(sk,r+.6,96).rotateX(Math.PI/2),M.plaster,cx,h+.2,cz);
 const well=add(new T.CylinderGeometry(sk,sk,.9,96,1,true),M.oak.clone(),cx,h+.25,cz,false);well.material.side=T.DoubleSide;
 add(new T.TorusGeometry(sk,.04,8,128).rotateX(Math.PI/2),M.glowSoft,cx,h-.2,cz,false);

 // Perimeter: glazing to the sea, limestone elsewhere, open towards the hall.
 const [g0,g1]=ATRIUM.glazing,[o0,o1]=ATRIUM.opening;
 add(new T.CylinderGeometry(r,r,h,96,1,true,Math.PI/2-g1,g1-g0),M.glass,cx,h/2,cz,false).renderOrder=2;
 for(let i=0;i<=12;i++){const p=P(r,g0+i/12*(g1-g0));add(new T.BoxGeometry(.08,h,.14),M.mullion,p.x,h/2,p.z,false)}
 arcBand(r+.05,g1,o0,0,h,M.stone);arcBand(r+.05,o1,g0+TAU,0,h,M.stone);
 arcBand(r+.05,o0,o1,3.6,h,M.stone);
 // Covered link from the Pavilion glazing to the opening.
 const link=P(r,o0),linkW=Math.abs(cx-link.x)*2,linkZ0=18.6,linkZ1=link.z+.6;
 add(new T.BoxGeometry(linkW,.25,linkZ1-linkZ0),M.oak,cx,3.72,(linkZ0+linkZ1)/2,false);
 for(const sx of [-1,1])add(new T.BoxGeometry(.3,3.6,linkZ1-linkZ0),M.stone,cx+sx*linkW/2,1.8,(linkZ0+linkZ1)/2);
 add(new T.BoxGeometry(linkW,.04,linkZ1-linkZ0),M.floor,cx,.012,(linkZ0+linkZ1)/2,false);

 // Supplier fronts: slatted oak, stocked shelves with light under each shelf, navy fascia and icon badge.
 const tones=[0xf2efe8,0xe8e2d4,0x1f3550,0xb33b2e,0x2f6d8c,0xd9c48a,0x3e3e3e];
 const bottle=new T.CylinderGeometry(.045,.05,.22,10),box=new T.BoxGeometry(.16,.2,.12);
 for(const shop of ATRIUM.shops){
  const {a0,a1}=shop,mid=(a0+a1)/2;arcBand(r-.02,a0,a1,0,3.2,M.oak);
  const n=Math.floor(r*(a1-a0)/.14),s0=new T.BoxGeometry(.04,3,.06),shopSlats=[];
  for(let i=0;i<n;i++){const a=a0+(i+.5)/n*(a1-a0),g=s0.clone(),p=P(r-.1,a);g.rotateY(-a);g.translate(p.x,1.5,p.z);shopSlats[shopSlats.length]=g}
  add(mergeGeometries(shopSlats),M.oak,0,0,0,false);
  arcBand(r-.35,a0,a1,3.2,4.2,M.navy);ring(r-.45,r-.3,a0,a1,3.17,M.glowSoft,.03);
  for(const [shelfY,depth] of [[.9,.55],[1.45,.5],[2,.45]]){
   ring(r-.2-depth,r-.2,a0+.02,a1-.02,shelfY-.02,M.plaster,.03);
   ring(r-.22-depth,r-.19-depth,a0+.02,a1-.02,shelfY-.05,M.glowSoft,.015);
   const count=Math.floor(r*(a1-a0)/.12);
   for(const geo of [bottle,box]){
    const im=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.45}),count),m4=new T.Matrix4(),col=new T.Color();
    for(let i=0;i<count;i++){const a=a0+.04+rand()*(a1-a0-.08),p=P(r-.25-rand()*depth*.7,a,shelfY+.11);m4.makeRotationY(-a+rand()*.3);m4.setPosition(p);im.setMatrixAt(i,m4);im.setColorAt(i,col.setHex(tones[(rand()*tones.length)|0]))}
    im.castShadow=true;group.add(im);
   }
  }
  const bp=P(r-.4,mid,3.7),badge=add(new T.CircleGeometry(.4,48),new T.MeshStandardMaterial({map:icon(shop.icon),roughness:.4}),bp.x,bp.y,bp.z,false);badge.lookAt(cx,3.7,cz);
  const pp=P(ATRIUM.shopPlinthRadius,mid);
  add(new T.CylinderGeometry(.9,.95,.75,48),M.stone,pp.x,.375,pp.z);
  add(new T.TorusGeometry(.93,.02,6,64).rotateX(Math.PI/2),M.glow,pp.x,.05,pp.z,false);
  add(new T.CylinderGeometry(.22,.24,.55,24),new T.MeshStandardMaterial({color:0xbfc6cc,metalness:.9,roughness:.25}),pp.x-.3,1.03,pp.z);
  add(new T.BoxGeometry(.42,.3,.32),new T.MeshStandardMaterial({color:0x1b2633,roughness:.5}),pp.x+.3,.9,pp.z+.1);
 }

 // Lounge: round tables with low seats and glowing pendants, facing the sea.
 for(const t of ATRIUM.loungeTables){
  add(new T.CylinderGeometry(.75,.75,.05,32),M.oak,t.x,.72,t.z);
  add(new T.CylinderGeometry(.08,.12,.7,12),M.navy,t.x,.36,t.z);
  for(let c=0;c<4;c++){const a=c*TAU/4+.4;add(new T.BoxGeometry(.5,.45,.5),M.seat,t.x+Math.cos(a)*1.1,.23,t.z+Math.sin(a)*1.1)}
  add(new T.SphereGeometry(.26,24,16),M.glowSoft,t.x,2.4,t.z,false);
  add(new T.CylinderGeometry(.005,.005,h-2.6,4),M.mullion,t.x,(h+2.6)/2,t.z,false);
 }

 // Planters with rock, native grasses and a small tree, glowing at the base.
 const leafGeo=new T.PlaneGeometry(.07,.22);leafGeo.translate(0,-.11,0);
 const leafMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.8,side:T.DoubleSide});
 for(const pl of ATRIUM.planters){
  ring(pl.r0,pl.r1,pl.a0,pl.a1,0,M.stone,.5);ring(pl.r0-.04,pl.r0,pl.a0,pl.a1,.03,M.glow,.02);
  const n=Math.floor((pl.r0+pl.r1)/2*(pl.a1-pl.a0)*22),blade=new T.ConeGeometry(.03,.55,3);blade.translate(0,.27,0);
  const im=new T.InstancedMesh(blade,M.grass,n),m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=new T.Vector3();
  for(let i=0;i<n;i++){const p=P(pl.r0+.1+rand()*(pl.r1-pl.r0-.2),pl.a0+rand()*(pl.a1-pl.a0),.5);e.set((rand()-.5)*.7,rand()*TAU,(rand()-.5)*.7);q.setFromEuler(e);s.setScalar(.6+rand()*.9);m4.compose(p,q,s);im.setMatrixAt(i,m4)}
  im.castShadow=true;group.add(im);
  for(let k=0;k<3;k++){const g=new T.IcosahedronGeometry(.3+rand()*.25,1),pos=g.attributes.position;for(let i=0;i<pos.count;i++)pos.setXYZ(i,pos.getX(i)*(.8+rand()*.5),pos.getY(i)*(.6+rand()*.3),pos.getZ(i)*(.8+rand()*.5));g.computeVertexNormals();const p=P((pl.r0+pl.r1)/2,pl.a0+(k+.5)/3*(pl.a1-pl.a0),.56);add(g,M.rock,p.x,p.y,p.z)}
  const base=P((pl.r0+pl.r1)/2,(pl.a0+pl.a1)/2,.5),tip=[];
  const trunk=new T.CatmullRomCurve3([base,base.clone().add(new T.Vector3(.15,1.8,-.1)),base.clone().add(new T.Vector3(-.1,3.3,.1))]);
  add(new T.TubeGeometry(trunk,16,.08,8,false),M.bark);
  for(let b=0;b<6;b++){const a=b/6*TAU+rand(),start=trunk.getPoint(.45+rand()*.5),end=start.clone().add(new T.Vector3(Math.cos(a)*(.7+rand()*.6),.5+rand()*.8,Math.sin(a)*(.7+rand()*.6)));add(new T.TubeGeometry(new T.LineCurve3(start,end),2,.03,5,false),M.bark,0,0,0,false);tip[tip.length]=end}
  const leaves=new T.InstancedMesh(leafGeo,leafMat,1800),col=new T.Color();
  for(let i=0;i<1800;i++){const c=tip[i%tip.length],rr=.85*Math.cbrt(rand()),th=rand()*TAU,ph=Math.acos(2*rand()-1);e.set((rand()-.5)*.9,rand()*TAU,(rand()-.5)*.9);q.setFromEuler(e);s.setScalar(.7+rand()*.6);m4.compose(new T.Vector3(c.x+rr*Math.sin(ph)*Math.cos(th),c.y+rr*.6*Math.cos(ph),c.z+rr*Math.sin(ph)*Math.sin(th)),q,s);leaves.setMatrixAt(i,m4);leaves.setColorAt(i,col.setHSL(.24+rand()*.06,.22+rand()*.15,.26+rand()*.14))}
  leaves.castShadow=true;group.add(leaves);
 }

 // North coast seen through the glazing: beach, surf, sea and headlands, using the model's own
 // sea and sand materials where they exist so the new coast matches the east coast.
 const named={};scene.traverse(o=>{if(o.isMesh&&o.material?.name)named[o.material.name]??=o.material});
 const {beach,sea,seaY,surfZ,headlands}=ATRIUM.coast;
 const sandTex=canvasTex(512,512,(g,w,hh)=>{g.fillStyle='#d9c7a2';g.fillRect(0,0,w,hh);speckle(g,w,hh,40000,.45,v=>v>.55?'#c4ad85':'#eadbbd');for(let i=0;i<60;i++){g.strokeStyle='rgba(150,128,90,.18)';g.lineWidth=2+rand()*4;const y=rand()*hh;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rand()*30-15,w*.7,y+rand()*30-15,w,y+rand()*20-10);g.stroke()}},{repeat:[24,6]});
 const sandMat=new T.MeshStandardMaterial({map:sandTex,roughness:.95,color:named['Coastal sand']?.color?.clone()??new T.Color(0xffffff)});
 const beachGeo=new T.PlaneGeometry(beach.x1-beach.x0,beach.z1-beach.z0,80,24).rotateX(-Math.PI/2),bp=beachGeo.attributes.position;
 for(let i=0;i<bp.count;i++){const z=bp.getZ(i)+(beach.z0+beach.z1)/2,x=bp.getX(i);bp.setY(i,z>surfZ-6?-.15-(z-(surfZ-6))*.04:Math.sin(x*.21)*.06+Math.cos(z*.37+x*.05)*.05-.15)}
 beachGeo.computeVertexNormals();
 const beachMesh=add(beachGeo,sandMat,(beach.x0+beach.x1)/2,0,(beach.z0+beach.z1)/2,false);beachMesh.castShadow=false;
 // Dune grass along the back of the beach, clear of the atrium and the hall.
 const tuft=new T.ConeGeometry(.04,.7,3);tuft.translate(0,.32,0);
 const dune=new T.InstancedMesh(tuft,M.grass,2600),dm=new T.Matrix4(),dq=new T.Quaternion(),de=new T.Euler(),ds=new T.Vector3();let placed=0;
 for(let i=0;i<2600;i++){const x=beach.x0+10+rand()*(beach.x1-beach.x0-20),z=beach.z0+rand()*(surfZ-12-beach.z0);if(Math.hypot(x-cx,z-cz)<r+2||(z<26&&x>-18&&x<18))continue;de.set((rand()-.5)*.6,rand()*TAU,(rand()-.5)*.6);dq.setFromEuler(de);ds.setScalar(.6+rand()*1.2);dm.compose(new T.Vector3(x,-.05,z),dq,ds);dune.setMatrixAt(placed++,dm)}
 dune.count=placed;group.add(dune);
 const seaMat=named['Coral sea']??new T.MeshStandardMaterial({color:0x2f7d8f,roughness:.12,metalness:.05});
 add(new T.PlaneGeometry(sea.x1-sea.x0,sea.z1-sea.z0).rotateX(-Math.PI/2),seaMat,(sea.x0+sea.x1)/2,seaY,(sea.z0+sea.z1)/2,false).castShadow=false;
 const surf=new T.MeshStandardMaterial({color:0xf4f1e8,roughness:.6,transparent:true,opacity:.75});
 for(const [dz,wid] of [[0,.9],[2.6,.5],[5.4,.3]]){const g=new T.PlaneGeometry(beach.x1-beach.x0,wid,160,1).rotateX(-Math.PI/2),pp=g.attributes.position;for(let i=0;i<pp.count;i++)pp.setZ(i,pp.getZ(i)+Math.sin(pp.getX(i)*.13+dz)*.6);add(g,surf,(beach.x0+beach.x1)/2,seaY+.02,surfZ+dz,false).castShadow=false}
 const land=new T.MeshStandardMaterial({color:0x7d8a68,roughness:1}),cliff=new T.MeshStandardMaterial({color:0xb3a68c,roughness:1});
 for(const hd of headlands){
  const g=new T.SphereGeometry(1,48,16,0,TAU,0,Math.PI/2),pos=g.attributes.position;
  for(let i=0;i<pos.count;i++){const y=pos.getY(i),ang=Math.atan2(pos.getZ(i),pos.getX(i)),k=1+Math.sin(ang*3+hd.x)*.06;pos.setXYZ(i,pos.getX(i)*k,y*(.9+Math.sin(ang*5)*.08),pos.getZ(i)*k)}
  g.computeVertexNormals();g.scale(hd.w/2,hd.h,hd.d/2);add(g,land,hd.x,seaY,hd.z,false).castShadow=false;
  const face=new T.CylinderGeometry(hd.w/2*.98,hd.w/2,hd.h*.35,28,1,true,Math.PI*.7,Math.PI*.6);face.scale(1,1,hd.d/hd.w);add(face,cliff,hd.x,seaY+hd.h*.17,hd.z,false).castShadow=false;
 }

 scene.add(group);
 return group;
}
