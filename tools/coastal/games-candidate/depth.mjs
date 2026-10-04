import * as THREE from 'three';
import {createPavilionScene} from '/pavilion-scene.mjs';
import {addPavilionDetails} from '/pavilion-details.mjs';
import {addGamesGateway} from '/games-gateway.mjs';
const {host,loading,scene,renderer,camera,controls,baked,exterior,obstacles}=await createPavilionScene();
const views={entrance:{p:[.4,1.65,9.2],t:[-1,2.4,-8]},booth:{p:[-1,1.65,2],t:[-6,2,-3]},lounge:{p:[1.3,1.65,3],t:[7.3,2,-4]}};
function view(key){camera.position.fromArray(views[key].p);controls.target.fromArray(views[key].t);controls.update();document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===key)));window.coastalDepth.view=key;}

const keys=new Set(),moves={forward:[1,0],back:[-1,0],left:[0,-1],right:[0,1]};
function walk(forward,side,distance){
 const direction=camera.getWorldDirection(new THREE.Vector3());direction.y=0;direction.normalize();const right=new THREE.Vector3(-direction.z,0,direction.x);
 const delta=direction.multiplyScalar(forward*distance).add(right.multiplyScalar(side*distance)),next=camera.position.clone().add(delta);
 if(next.x< -9.45||next.x>9.45||next.z>10.35||next.z< -12.5||obstacles.some(o=>next.x>o.x0&&next.x<o.x1&&next.z>o.z0&&next.z<o.z1))return false;
 camera.position.add(delta);controls.target.add(delta);controls.update();return true;
}
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,button'))return;const key=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key)){keys.add(key);e.preventDefault();}});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-move]').forEach(b=>b.addEventListener('click',()=>walk(...moves[b.dataset.move],.4)));
window.coastalDepth={ready:false,scope:'Layered depth candidate, not accepted Expo',scene,camera,controls,renderer,walk,obstacles,baked,exterior,views};
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>view(b.dataset.view)));
function resize(){renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(host);resize();view('entrance');let last=performance.now(),frameTimes=[];
renderer.setAnimationLoop(time=>{const elapsed=time-last,dt=Math.min(elapsed/1000,.05);last=time;
 const f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown')),s=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 if(f||s)walk(f,s,dt*1.5);controls.update();renderer.info.reset();renderer.render(scene,camera);frameTimes.push(elapsed);if(frameTimes.length>300)frameTimes.shift();
});window.coastalDepth.frameTimes=frameTimes;window.coastalDepth.details=await addPavilionDetails({scene,camera,renderer,obstacles});loading.style.display='none';document.querySelector('#ready').textContent='Layered candidate ready';window.coastalDepth.gamesGateway=addGamesGateway({scene,camera,renderer});window.coastalDepth.ready=true;
