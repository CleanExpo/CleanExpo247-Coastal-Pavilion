import bpy,json,hashlib,math
from pathlib import Path
from mathutils import Vector
r=Path('/Users/phill-mac/Documents/Codex/Coastal-Assistance-20261003/work/coastal-proof-review')
out=r/'depth-pass';out.mkdir(exist_ok=True);records=[]
for name,target in [('coast_land_rocks_02',8000),('island_tree_01',20000),('potted_plant_02',14000)]:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(r/'landscape-source'/name/(name+'_1k.gltf')))
 meshes=[o for o in bpy.data.objects if o.type=='MESH'];before=sum(sum(len(p.vertices)-2 for p in o.data.polygons)for o in meshes)
 if name=='potted_plant_02':
  # This source includes two alternative pots. Keep the simple pot and actual leaves.
  largest=max(meshes,key=lambda o:len(o.data.polygons));bpy.data.objects.remove(largest,do_unlink=True);meshes=[o for o in meshes if o!=largest]
 current=sum(sum(len(p.vertices)-2 for p in o.data.polygons)for o in meshes)
 for o in meshes:
  o.data=o.data.copy();bpy.context.view_layer.objects.active=o
  n=sum(len(p.vertices)-2 for p in o.data.polygons);ratio=min(1,target/current)
  if ratio<1:
   mod=o.modifiers.new('Reviewed candidate LOD','DECIMATE');mod.ratio=ratio;mod.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier=mod.name)
 corners=[o.matrix_world@Vector(v)for o in meshes for v in o.bound_box]
 minimum=[min(v[i]for v in corners)for i in range(3)];maximum=[max(v[i]for v in corners)for i in range(3)]
 after=sum(sum(len(p.vertices)-2 for p in o.data.polygons)for o in meshes)
 for im in bpy.data.images:
  if im.source=='FILE':im.pack()
 bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'-lod.blend')))
 bpy.ops.export_scene.gltf(filepath=str(out/(name+'-lod.glb')),export_format='GLB',export_yup=True,export_lights=False)
 records.append({'name':name,'sourceTriangles':before,'lodTriangles':after,'bounds':{'min':minimum,'max':maximum},'scope':'Candidate LOD; source silhouette/material fidelity not yet accepted','sha256':hashlib.sha256((out/(name+'-lod.glb')).read_bytes()).hexdigest()})
 print(json.dumps(records[-1]),flush=True)
(out/'lod-receipt.json').write_text(json.dumps(records,indent=2))
