import bpy,json,hashlib,numpy as np
from pathlib import Path
r=Path('/Users/phill-mac/Documents/Codex/Coastal-Assistance-20261003/work/coastal-proof-review');out=r/'depth-pass'
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(r/'landscape-source/island_tree_01/island_tree_01_1k.gltf'))
o=next(o for o in bpy.data.objects if o.type=='MESH');me=o.data;leaf=next(i for i,m in enumerate(me.materials)if 'leaves' in m.name);material=me.materials[leaf];matrix=o.matrix_world.copy()
parent={i:i for p in me.polygons if p.material_index==leaf for i in p.vertices}
def find(i):
 while parent[i]!=i:parent[i]=parent[parent[i]];i=parent[i]
 return i
for p in me.polygons:
 if p.material_index!=leaf:continue
 a=find(p.vertices[0])
 for i in p.vertices[1:]:
  b=find(i)
  if a!=b:parent[b]=a
groups={}
for i in parent:groups.setdefault(find(i),[]).append(i)
verts=[];faces=[];sourceIndices=[]
for k,g in enumerate(groups.values()):
 if k%8:continue
 a=np.array([me.vertices[i].co[:]for i in g]);centre=a.mean(axis=0);_,_,basis=np.linalg.svd(a-centre,full_matrices=False);xy=(a-centre)@basis[:2].T
 selected=[int(np.argmin(xy[:,0])),int(np.argmax(xy[:,1])),int(np.argmax(xy[:,0])),int(np.argmin(xy[:,1]))]
 if len(set(selected))<4:continue
 start=len(verts);verts.extend([tuple(centre+(a[i]-centre)*2.2)for i in selected]);sourceIndices.extend([g[i]for i in selected]);faces.extend([(start,start+1,start+2),(start,start+2,start+3)])
new=bpy.data.meshes.new('Retained whole-leaf diamond LOD');new.from_pydata(verts,[],faces);new.update()
needed=set(sourceIndices);firstLoop={}
for p in me.polygons:
 if p.material_index!=leaf:continue
 for li in p.loop_indices:
  vi=me.loops[li].vertex_index
  if vi in needed and vi not in firstLoop:firstLoop[vi]=li
for layer in me.uv_layers:
 uv=new.uv_layers.new(name=layer.name)
 for li,loop in enumerate(new.loops):uv.data[li].uv=layer.data[firstLoop[sourceIndices[loop.vertex_index]]].uv
obj=bpy.data.objects.new('Leaf-preserving spatial sample',new);bpy.context.scene.collection.objects.link(obj);obj.matrix_world=matrix;new.materials.append(material);material.use_backface_culling=False
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
for part in list(bpy.data.objects):
 if part.type!='MESH' or part==obj:continue
 m=part.data.materials[0].name
 if 'leaves' in m:bpy.data.objects.remove(part,do_unlink=True);continue
 n=sum(len(p.vertices)-2 for p in part.data.polygons);target=11000 if 'branches' in m else 4000
 bpy.context.view_layer.objects.active=part;mod=part.modifiers.new('Wood component LOD','DECIMATE');mod.ratio=min(1,target/n);mod.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier=mod.name)
tri=sum(sum(len(p.vertices)-2 for p in a.data.polygons)for a in bpy.data.objects if a.type=='MESH')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'island_tree_01-leaf-preserving.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'island_tree_01-lod.glb'),export_format='GLB',export_yup=True,export_lights=False)
proof={'sourceLeaves':len(groups),'representedWholeLeaves':len(faces)//2,'leafTriangles':len(faces),'totalTriangles':tri,'method':'Deterministic 1-in-8 whole leaf positions; 4 original outline vertices/UVs per leaf; 2.2x leaflet size for sampled-crown coverage; wood simplified separately','scope':'Candidate approximation; no accepted fidelity or native-species claim','sha256':hashlib.sha256((out/'island_tree_01-lod.glb').read_bytes()).hexdigest()}
(out/'tree-leaf-preserving-receipt.json').write_text(json.dumps(proof,indent=2));print(json.dumps(proof),flush=True)
