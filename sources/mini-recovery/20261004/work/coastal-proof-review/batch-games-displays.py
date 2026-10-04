from pathlib import Path
p=Path('/Users/phill-mac/Documents/Codex/Coastal-Assistance-20261003/work/coastal-proof-review/www/games-stations.mjs')
s=p.read_text()
s=s.replace("const mineral=new", "const atlas=document.createElement('canvas');atlas.width=atlas.height=2048;const atlasContext=atlas.getContext('2d'),atlasTexture=new THREE.CanvasTexture(atlas);atlasTexture.colorSpace=THREE.SRGBColorSpace;const displayMaterial=new THREE.MeshBasicMaterial({map:atlasTexture,toneMapped:false}),panelGeometry=[],panelIds=[];let screenBatch;\n const mineral=new")
old="const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));mesh.position.set(...p);mesh.layers.set(1);mesh.userData.gameId=id;group.add(mesh);if(id)screens.push(mesh);return mesh"
new="const slot=panelIds.length,col=slot%2,row=Math.floor(slot/2);atlasContext.drawImage(c,col*1024,row*1024,1024,1024);const geometry=new THREE.PlaneGeometry(w,h),uv=geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+col)/2,(uv.getY(i)+1-row)/2);const mesh=new THREE.Mesh(geometry,displayMaterial);mesh.position.set(...p);mesh.userData.gameId=id;const baked=geometry.clone();baked.translate(...p);panelGeometry.push(baked);panelIds.push(id);if(id)screens.push(mesh);return mesh"
assert old in s;s=s.replace(old,new)
s=s.replace("[1.17,1.23,.08],brass","[1.17,1.23,.08],mineral")
s=s.replace(" const ray=new THREE.Raycaster();"," atlasTexture.needsUpdate=true;screenBatch=new THREE.Mesh(mergeGeometries(panelGeometry),displayMaterial);screenBatch.layers.set(1);group.add(screenBatch);panelGeometry.forEach(g=>g.dispose());\n const ray=new THREE.Raycaster();")
s=s.replace("if(hit?.object.userData.gameId)start(hit.object.userData.gameId)","const id=hit?.object===screenBatch?panelIds[Math.floor(hit.faceIndex/2)]:hit?.object.userData.gameId;if(id)start(id)")
p.write_text(s)
print('Station displays atlas-batched; mineral frames share geometry batch.')
