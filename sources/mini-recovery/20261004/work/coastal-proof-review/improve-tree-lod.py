import bpy,math,json,hashlib
from pathlib import Path
r=Path('/Users/phill-mac/Documents/Codex/Coastal-Assistance-20261003/work/coastal-proof-review');out=r/'depth-pass'
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(r/'landscape-source/island_tree_01/island_tree_01_1k.gltf'))
obj=next(o for o in bpy.data.objects if o.type=='MESH');bpy.context.view_layer.objects.active=obj;bpy.ops.object.select_all(action='DESELECT');obj.select_set(True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
records=[]
for o in [o for o in bpy.data.objects if o.type=='MESH']:
 bpy.context.view_layer.objects.active=o;name=o.data.materials[0].name;before=sum(len(p.vertices)-2 for p in o.data.polygons)
 if 'leaves' in name:
  mod=o.modifiers.new('Leaf surface planar simplification','DECIMATE');mod.decimate_type='DISSOLVE';mod.angle_limit=math.radians(18);mod.delimit={'UV','MATERIAL'};bpy.ops.object.modifier_apply(modifier=mod.name)
  planar=sum(len(p.vertices)-2 for p in o.data.polygons);target=19000
 else:planar=before;target=11000 if 'branches' in name else 4000
 if planar>target:
  mod=o.modifiers.new('Material bounded LOD','DECIMATE');mod.ratio=target/planar;mod.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier=mod.name)
 after=sum(len(p.vertices)-2 for p in o.data.polygons);records.append({'material':name,'sourceTriangles':before,'planarTriangles':planar,'triangles':after})
 print(json.dumps(records[-1]),flush=True)
bpy.ops.export_scene.gltf(filepath=str(out/'island_tree_01-lod.glb'),export_format='GLB',export_yup=True,export_lights=False)
(out/'tree-material-lod-receipt.json').write_text(json.dumps({'parts':records,'scope':'Material-separated candidate; visual fidelity pending','sha256':hashlib.sha256((out/'island_tree_01-lod.glb').read_bytes()).hexdigest()},indent=2))
