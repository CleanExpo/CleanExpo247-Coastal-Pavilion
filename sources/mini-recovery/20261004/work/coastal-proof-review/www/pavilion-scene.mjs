import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {Sky} from 'three/addons/objects/Sky.js';
import {Reflector} from 'three/addons/objects/Reflector.js';

export async function createPavilionScene(){
const host=document.querySelector('#view'),loading=document.querySelector('#loading'),scene=new THREE.Scene();
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.append(renderer.domElement);
const camera=new THREE.PerspectiveCamera(52,1,.08,450),controls=new OrbitControls(camera,renderer.domElement);camera.layers.enable(1);
controls.enableDamping=true;controls.minDistance=.4;controls.maxDistance=45;controls.maxPolarAngle=Math.PI*.95;scene.fog=new THREE.FogExp2('#b8d2d4',.0018);
const sky=new Sky();sky.scale.setScalar(1000);Object.assign(sky.material.uniforms.turbidity,{value:2.5});sky.material.uniforms.rayleigh.value=1.3;
sky.material.uniforms.mieCoefficient.value=.003;sky.material.uniforms.mieDirectionalG.value=.8;sky.material.uniforms.sunPosition.value.set(8,18,8);scene.add(sky);
const sun=new THREE.DirectionalLight('#fff0d6',2.2);sun.position.set(8,18,8);sun.layers.set(1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-35,right:35,top:35,bottom:-35,near:.1,far:130});sun.shadow.normalBias=.02;sun.shadow.camera.layers.enable(1);scene.add(sun);
const hdr=await new RGBELoader().loadAsync('/assets/daylight.hdr'),pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromEquirectangular(hdr).texture;scene.environmentIntensity=.65;hdr.dispose();pmrem.dispose();
const [gltf,range,collisionData,light]=await Promise.all([new GLTFLoader().loadAsync('/depth.glb'),fetch('/depth-light-range.json').then(r=>r.json()),fetch('/depth-obstacles.json').then(r=>r.json()),new THREE.TextureLoader().loadAsync('/depth-light.png')]);scene.add(gltf.scene);
light.flipY=false;light.colorSpace=THREE.NoColorSpace;light.channel=2;
if(!THREE.ShaderChunk.lights_fragment_maps.includes('iblIrradiance += getIBLIrradiance( geometryNormal );'))throw Error('Lighting adapter needs review for this Three.js version');
let baked=0,exterior=0;
gltf.scene.traverse(o=>{
 if(!o.isMesh)return;for(let n=o.parent;n;n=n.parent){if(n.userData.depthExterior)o.userData.depthExterior=true;if(n.userData.sourceAsset)o.userData.sourceAsset=n.userData.sourceAsset;}const materials=Array.isArray(o.material)?o.material:[o.material];
 if(o.userData.depthExterior){exterior++;o.layers.set(1);o.castShadow=true;o.receiveShadow=true;return;}
 if(!o.geometry.attributes.uv2)throw Error('Missing baked UV: '+o.name);baked++;o.castShadow=false;o.receiveShadow=false;
 for(const m of materials){m.lightMap=light;m.lightMapIntensity=range.scale*Math.PI;m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_maps>',THREE.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );',''));};m.customProgramCacheKey=()=> 'coastal-depth-baked-v1';m.needsUpdate=true;}
});
const mirror=new Reflector(new THREE.PlaneGeometry(20,22),{textureWidth:1024,textureHeight:512,multisample:0,clipBias:.003,color:'#c6c3b8'});mirror.rotation.x=-Math.PI/2;mirror.position.y=.012;mirror.camera.layers.enable(1);mirror.material.transparent=true;mirror.material.depthWrite=false;mirror.material.fragmentShader=mirror.material.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );','vec2 reflectedUv=vUv.xy/vUv.w; vec4 base=texture2D(tDiffuse,reflectedUv)*.4; base+=texture2D(tDiffuse,reflectedUv+vec2(.0025,0.))*.15; base+=texture2D(tDiffuse,reflectedUv-vec2(.0025,0.))*.15; base+=texture2D(tDiffuse,reflectedUv+vec2(0.,.0025))*.15; base+=texture2D(tDiffuse,reflectedUv-vec2(0.,.0025))*.15;');mirror.material.fragmentShader=mirror.material.fragmentShader.replace('#include <tonemapping_fragment>','gl_FragColor.a=.22;\n#include <tonemapping_fragment>');scene.add(mirror);renderer.info.autoReset=false;

const obstacles=collisionData.obstacles.map(o=>({name:o.name,x0:o.min[0]-.24,x1:o.max[0]+.24,z0:-o.max[1]-.24,z1:-o.min[1]+.24}));
return {host,loading,scene,renderer,camera,controls,gltf,baked,exterior,obstacles};
}
