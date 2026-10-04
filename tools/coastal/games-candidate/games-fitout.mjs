import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export async function addGamesFitout({scene,obstacles,oak}){
 const group=new THREE.Group();group.name='Games lounge fitted furniture';scene.add(group);
 const sofa=(await new GLTFLoader().loadAsync('/assets/SheenWoodLeatherSofa.glb')).scene,bounds=new THREE.Box3().setFromObject(sofa),size=bounds.getSize(new THREE.Vector3()),centre=bounds.getCenter(new THREE.Vector3()),scale=2.7/size.x;
 for(const x of [-5.8,5.8]){const wrapper=new THREE.Group(),copy=sofa.clone(true);copy.scale.setScalar(scale);copy.position.set(-centre.x*scale,-bounds.min.y*scale,-centre.z*scale);copy.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});wrapper.add(copy);wrapper.position.set(x,0,2.9);wrapper.rotation.y=Math.PI;group.add(wrapper);obstacles.push({x0:x-1.6,x1:x+1.6,z0:2.9-size.z*scale/2-.25,z1:2.9+size.z*scale/2+.25})}
 const brass=new THREE.MeshStandardMaterial({color:'#ac8c56',roughness:.35,metalness:.65}),cream=new THREE.MeshStandardMaterial({color:'#e8dfca',roughness:.75});
 for(const x of [-5.8,5.8]){
  const top=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,.07,32),cream);top.position.set(x,.48,.95);top.receiveShadow=true;top.castShadow=true;group.add(top);
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,.44,16),brass);stem.position.set(x,.22,.95);group.add(stem);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.32,.38,.04,24),brass);base.position.set(x,.02,.95);group.add(base);obstacles.push({x0:x-.85,x1:x+.85,z0:.1,z1:1.8});
 }
 // Original continuous curved wall replaces segmented blocks.
 const vertices=[],indices=[],segments=48;
 for(let i=0;i<=segments;i++){const a=-1.23+i*2.46/segments;for(const radius of [0,1]){const rx=4+radius*.16,rz=1.65+radius*.16;for(const y of [0,2.8])vertices.push(Math.sin(a)*rx,y,-7-Math.cos(a)*rz)}}
 for(let i=0;i<segments;i++){const b=i*4,n=b+4;indices.push(b,n,b+1,b+1,n,n+1,b+2,b+3,n+2,b+3,n+3,n+2,b+1,n+1,b+3,b+3,n+1,n+3)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();const wall=new THREE.Mesh(geo,cream);wall.castShadow=true;wall.receiveShadow=true;group.add(wall);
 // Glazing leaves the centre route open.
 const glass=new THREE.MeshPhysicalMaterial({color:'#cbded9',roughness:.08,metalness:0,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false});
 for(const z of [-4,2]){const pane=new THREE.Mesh(new THREE.PlaneGeometry(5.65,5.9),glass);pane.rotation.y=-Math.PI/2;pane.position.set(7.96,3.3,z);group.add(pane)}
 for(const x of [-5,0,5]){const bar=new THREE.Mesh(new THREE.BoxGeometry(2.2,.035,.08),new THREE.MeshStandardMaterial({color:'#fff0cc',emissive:'#fff0cc',emissiveIntensity:1.8}));bar.position.set(x,6.36,-1);group.add(bar);const lamp=new THREE.PointLight('#ffe4bd',22,7,2);lamp.position.set(x,4,-2);group.add(lamp)}
 let triangles=0;scene.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3});if(triangles>250000)throw Error('GAMES_GEOMETRY_BUDGET_EXCEEDED');return {group,triangles};
}
