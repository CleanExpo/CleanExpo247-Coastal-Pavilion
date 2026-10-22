import * as T from 'three';
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {EXRLoader} from 'three/addons/loaders/EXRLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {FXAAShader} from 'three/addons/shaders/FXAAShader.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
function floorReflection(scene){
 const shader={...Reflector.ReflectorShader,uniforms:T.UniformsUtils.clone(Reflector.ReflectorShader.uniforms)};
 shader.fragmentShader=shader.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );','vec2 uv=vUv.xy/vUv.w;vec2 d=vec2(0.003);vec4 base=texture2D(tDiffuse,uv)*.4+(texture2D(tDiffuse,uv+d)+texture2D(tDiffuse,uv-d)+texture2D(tDiffuse,uv+vec2(d.x,-d.y))+texture2D(tDiffuse,uv+vec2(-d.x,d.y)))*.15;');
 shader.fragmentShader=shader.fragmentShader.replace('blendOverlay( base.rgb, color ), 1.0','blendOverlay( base.rgb, color ), 0.18');
 const mirror=new Reflector(new T.PlaneGeometry(32,90),{color:new T.Color(.5,.5,.5),textureWidth:512,textureHeight:512,clipBias:.002,shader,multisample:0});
 mirror.rotation.x=-Math.PI/2;mirror.position.set(0,-.006,-20);mirror.name='Soft reflection of actual Pavilion geometry';mirror.material.transparent=true;mirror.material.depthWrite=false;
 const original=mirror.onBeforeRender,lastWorld=new T.Matrix4(),lastProjection=new T.Matrix4();let lastRevision='',hasFrame=false;
 mirror.onBeforeRender=function(renderer,scene,camera,...rest){
  if(scene.overrideMaterial)return;
  const video=document.querySelector('video'),dynamic=scene.userData.dynamicReflections||renderer.shadowMap.autoUpdate||(video&&!video.paused&&!video.ended);
  const revision=JSON.stringify([scene.children.length,scene.environment?.uuid,scene.background?.uuid,scene.userData.floorLighting?.current,scene.userData.reflectionRevision||0,video?.currentSrc||video?.src||'',video?.currentTime||0,video?.readyState||0]);
  if(hasFrame&&!dynamic&&lastWorld.equals(camera.matrixWorld)&&lastProjection.equals(camera.projectionMatrix)&&revision===lastRevision){scene.userData.reflectionCacheHits=(scene.userData.reflectionCacheHits||0)+1;return}
  original.call(this,renderer,scene,camera,...rest);
  lastWorld.copy(camera.matrixWorld);lastProjection.copy(camera.projectionMatrix);lastRevision=revision;hasFrame=true;scene.userData.reflectionFramesRendered=(scene.userData.reflectionFramesRendered||0)+1;
 };
 scene.add(mirror);
}
let composer,depthPass,edgePass;
export function initVisualDepth(renderer,scene,camera){composer=new EffectComposer(renderer);renderer.shadowMap.autoUpdate=false;renderer.info.autoReset=false;composer.addPass(new RenderPass(scene,camera));depthPass=new GTAOPass(scene,camera,512,512,undefined,{radius:.8,distanceExponent:1.5,thickness:.6,scale:1,samples:8});depthPass.blendIntensity=.6;composer.addPass(depthPass);composer.addPass(new UnrealBloomPass(new T.Vector2(512,512),.22,.25,2));composer.addPass(new OutputPass());edgePass=new ShaderPass(FXAAShader);composer.addPass(edgePass)}
export function resizeVisualDepth(w,h){if(!composer)return;composer.setSize(w,h);depthPass.setSize(Math.max(1,Math.round(w*.5)),Math.max(1,Math.round(h*.5)));const ratio=composer.renderer.getPixelRatio();edgePass.material.uniforms.resolution.value.set(1/(w*ratio),1/(h*ratio))}
// Architecture and visible planting/equipment are static; invalidate shadows after asset loading.
// Enable updates again when moving visible actors are introduced.
export function renderVisualDepth(){composer.renderer.info.reset();composer.render()}
async function loadFloorLighting(){
 const response=await fetch('api/visual-status');if(!response.ok)throw Error('Visual source check unavailable');
 const status=(await response.json()).floorBake;if(!status.current)return {current:false,reason:status.reason};
 const [irradiance,contact]=await Promise.all([new EXRLoader().loadAsync('models/coastal/coastal-floor-irradiance.exr'),new T.TextureLoader().loadAsync('models/coastal/coastal-floor-contact.png')]);
 for(const map of [irradiance,contact]){map.colorSpace=T.NoColorSpace;map.channel=0;map.wrapS=map.wrapT=T.ClampToEdgeWrapping;}
 return {...status,irradiance,contact};
}
export async function tuneCoastalSurfaces(group){
 const loader=new T.TextureLoader(),[color,rough,normal,bake]=await Promise.all([...['diff','rough','nor_gl'].map(kind=>loader.loadAsync('models/coastal/coastal-stone-'+kind.replace('_','-')+'.jpg')),loadFloorLighting()]);
 color.colorSpace=T.SRGBColorSpace;for(const map of [color,rough,normal]){map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;}
 group.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(m.name==='Honed limestone'){m.map=color;m.roughnessMap=rough;m.normalMap=normal;m.normalScale.set(.16,.16);m.color.set('#eee4d4');m.roughness=.4;
  if(bake.current){m.lightMap=bake.irradiance;m.lightMapIntensity=.6;m.aoMap=bake.contact;m.aoMapIntensity=.38;}
  m.onBeforeCompile=s=>{
   s.vertexShader='varying float coastalSurfaceHeight;\n'+s.vertexShader;
   s.fragmentShader='varying float coastalSurfaceHeight;\n'+s.fragmentShader;
   s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvec3 coastalWorld=(modelMatrix*vec4(position,1.0)).xyz;\ncoastalSurfaceHeight=coastalWorld.y;\nvMapUv=coastalWorld.xz*.25;\nvRoughnessMapUv=coastalWorld.xz*.25;\nvNormalMapUv=coastalWorld.xz*.25;'+(bake.current?'\nvLightMapUv=vec2((coastalWorld.x+16.0)/32.0,(25.0-coastalWorld.z)/90.0);\nvAoMapUv=vLightMapUv;':''));
   if(bake.current){const mask='step(abs(coastalSurfaceHeight),0.025)';s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_maps>',T.ShaderChunk.lights_fragment_maps.replaceAll('lightMapIntensity','(lightMapIntensity*'+mask+')'));s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>',T.ShaderChunk.aomap_fragment.replaceAll('aoMapIntensity','(aoMapIntensity*'+mask+')'));}
  };
  m.customProgramCacheKey=()=> 'coastal-world-floor-v3-'+bake.current;m.needsUpdate=true;
 }if(m.name==='Sage upholstery')m.roughness=.92;
 if(m.name==='Australian warm glulam'){m.roughness=.58;m.normalScale?.set(.16,.16);}
 });
 group.userData.stoneSurface='verified-polyhaven-cc0-marble_01';group.userData.floorLighting={current:bake.current,source:bake.sourceGlbSha256,dimensions:bake.dimensions,scope:bake.scope,reason:bake.reason};
}
const localLights=[];let lastLightingZ=Infinity;
export function updateSpatialLighting(camera){if(Math.abs(camera.position.z-lastLightingZ)<1)return;lastLightingZ=camera.position.z;const nearest=[...localLights].sort((a,b)=>Math.abs(a.position.z-camera.position.z)-Math.abs(b.position.z-camera.position.z)).slice(0,2);for(const light of localLights)light.visible=nearest.includes(light)}
// The inherited Expo uses a PMREM room; this palette matches the Coastal materials.
export function lightEnvironment(renderer,scene){
 floorReflection(scene); // Matched baked contact and live GTAO replace illustrative floor patches.
 const ao=new T.Texture();ao.colorSpace=T.NoColorSpace; // Retired narrow-hall bake is no longer requested.
 const mat=new T.ShaderMaterial({uniforms:{map:{value:ao}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform sampler2D map;varying vec2 vUv;void main(){float shade=mix(1.0,texture2D(map,vUv).r,0.35);gl_FragColor=vec4(vec3(shade),1.0);}',transparent:true,blending:T.MultiplyBlending,depthWrite:false,toneMapped:false});
 const floor=new T.Mesh(new T.PlaneGeometry(26,90),mat);floor.rotation.x=-Math.PI/2;floor.position.set(0,-.0075,-20);floor.name='Metal GPU baked floor contact shading';floor.renderOrder=1;floor.visible=false;scene.add(floor); // Prior narrow-hall AO is not valid for revised architecture.
 RectAreaLightUniformsLib.init();
 const daylight=new T.RectAreaLight(0xd9e8ee,0.6,80,8);daylight.position.set(15.7,4.6,-20);daylight.lookAt(0,2,-20);daylight.name='Coastal window diffuse daylight';scene.add(daylight);
 for(const z of [11,2,-7,-25,-34,-45]){const light=new T.RectAreaLight(0xffecd0,3.2,4.5,4);light.position.set(-10.7,3,z);light.lookAt(-10.7,0,z);light.name='Supplier interior soft light';light.visible=false;localLights.push(light);scene.add(light)}
 for(const z of [10,-20,-50]){const light=new T.RectAreaLight(0xfff2dd,0.5,9,22);light.position.set(0,8.7,z);light.lookAt(0,0,z);light.name='Promenade ceiling bounce';light.visible=false;localLights.push(light);scene.add(light)}
 const room=new T.Scene(),wall=new T.MeshBasicMaterial({color:'#dcd8c9',side:T.BackSide});
 room.add(new T.Mesh(new T.BoxGeometry(26,12,40),wall));
 for(const [x,y,z,w,h,d,k]of [[0,5.8,0,24,.1,34,1.1],[12.9,1,0,.1,10,36,2],[-12.9,1,0,.1,6,32,.6],[0,1,-19.9,24,10,.1,1.6]]){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(k,k*.97,k*.9)}));m.position.set(x,y,z);room.add(m);
 }
 const pm=new T.PMREMGenerator(renderer),target=pm.fromScene(room,.08);scene.environment=target.texture;scene.environmentIntensity=.2;pm.dispose();
 room.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
 new RGBELoader().load('./models/coastal/coastal-daylight.hdr',hdr=>{hdr.mapping=T.EquirectangularReflectionMapping;const generator=new T.PMREMGenerator(renderer),sky=generator.fromEquirectangular(hdr);scene.environment=sky.texture;scene.environmentIntensity=0.12;scene.background=hdr;scene.backgroundIntensity=0.8;scene.backgroundRotation.y=.8;scene.environmentRotation.y=.8;generator.dispose();target.dispose();scene.userData.daylight='verified-polyhaven-cc0'},undefined,e=>console.error('Daylight environment failed',e));
 return target;
}

function floorContacts(scene){
 // Subtle static contact shading supplements the directional shadow map.
 // All patches share one instanced draw; this is illustrative ambient shading.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64);
 gradient.addColorStop(0,'rgba(24,29,21,.24)');gradient.addColorStop(.4,'rgba(24,29,21,.12)');gradient.addColorStop(1,'rgba(24,29,21,0)');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const patches=[[-4.7,11,.6,.5],[-2,9,.6,.5],[2.7,5,.6,.5],[-4.7,2,.6,.5],[1.5,-13,.6,.5],[3,-24,.6,.5]];
 for(const z of [9,-1,-11])patches.push([6.5,z,1.6,2.4],[4.5,z,1,1],[9.7,z,2,2.8]);
 for(const z of [-8,-25,-36,-47])for(const x of [5.5,7])for(const d of [-1.75,0,1.75])patches.push([x,z+d,.7,.7]);
 for(const z of [-56,-61])for(const x of [5.5,8])patches.push([x,z,1.2,2.1]);
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(2,2),mat,patches.length),dummy=new T.Object3D();
 patches.forEach(([x,z,w,d],i)=>{dummy.position.set(x+(x>4?2:x< -4?-2:0),.001,z);dummy.rotation.x=-Math.PI/2;dummy.scale.set(w,d,1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});
 mesh.name='Original static contact shading';mesh.instanceMatrix.needsUpdate=true;scene.add(mesh);
}
