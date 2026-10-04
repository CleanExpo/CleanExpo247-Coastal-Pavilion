import * as THREE from 'three';
import {createPavilionScene} from '/pavilion-scene.mjs';
import {addPavilionDetails} from '/pavilion-details.mjs';
import {addGamesStations} from '/games-stations.mjs';
const {host,loading,scene,renderer,camera,controls,baked,exterior,obstacles}=await createPavilionScene();
const details=await addPavilionDetails({scene,camera,renderer,obstacles});
const stations=addGamesStations({scene,obstacles,start:window.coastalGames.start,games:window.coastalGames.games});
if(243346+details.triangles+stations.triangles>250000)throw Error('GAMES_SECTION_GEOMETRY_BUDGET_EXCEEDED');
const views={entrance:{p:[.4,1.65,9.2],t:[-1,2.4,-8]},games:{p:[-.8,1.65,-2.5],t:[-1.8,2,-9.3]},lounge:{p:[1.3,1.65,3],t:[7.3,2,-4]}};
function view(id){camera.position.fromArray(views[id].p);controls.target.fromArray(views[id].t);controls.update();window.coastalGames.view=id;document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===id)))}
const keys=new Set(),moves={forward:[1,0],back:[-1,0],left:[0,-1],right:[0,1]};
function walk(forward,side,distance){const direction=camera.getWorldDirection(new THREE.Vector3());direction.y=0;direction.normalize();const right=new THREE.Vector3(-direction.z,0,direction.x),delta=direction.multiplyScalar(forward*distance).add(right.multiplyScalar(side*distance)),next=camera.position.clone().add(delta);if(next.x< -9.45||next.x>9.45||next.z>10.35||next.z< -12.5||obstacles.some(o=>next.x>o.x0&&next.x<o.x1&&next.z>o.z0&&next.z<o.z1))return false;camera.position.add(delta);controls.target.add(delta);controls.update();return true}
const dialog=document.querySelector('#challenge');
document.addEventListener('keydown',e=>{if(dialog.open||e.target.closest('button,input,select,textarea,a'))return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys.add(k);e.preventDefault()}});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());dialog.addEventListener('close',()=>keys.clear());
document.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>walk(...moves[b.dataset.move],.4));document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));document.querySelector('#reset-view').onclick=()=>view('entrance');
function resize(){renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(host);resize();
Object.assign(window.coastalGames,{scene,camera,renderer,controls,baked,exterior,obstacles,walk,screens:stations.screens,fitout:{triangles:243346+details.triangles+stations.triangles},views,setView:view,entrance:()=>view('entrance'),frameTimes:[]});view('games');let last=performance.now();
renderer.setAnimationLoop(t=>{const elapsed=t-last,dt=Math.min(elapsed/1000,.05);last=t;if(!dialog.open){const f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown')),s=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));if(f||s)walk(f,s,dt*1.5)}controls.update();renderer.info.reset();renderer.render(scene,camera);const times=window.coastalGames.frameTimes;times.push(elapsed);if(times.length>300)times.shift()});
loading.remove();document.querySelector('#ready').textContent='Pavilion Games area';window.coastalGames.ready=true;
