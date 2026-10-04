import bpy,sys,json,math,random,hashlib,time
from pathlib import Path
from mathutils import Vector,Matrix
root=Path(__file__).resolve().parents[2]
status=json.loads((root/'docs/render-worker-status.json').read_text())
if status.get('status') in ['rendering','downloading']:raise RuntimeError('Render worker busy; defer asset job')
out=root/'work/canopy-review';out.mkdir(parents=True,exist_ok=True)
assets=root/'models/coastal';assets.mkdir(parents=True,exist_ok=True)
sys.path.insert(0,str(root/'work/production-tools/blender-addons'))
import sapling_tree_gen
sapling_tree_gen.register()
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
params=dict(seed=247,scale=4.1,scaleV=.15,levels=3,shape='1',shapeS='1',baseSize=.36,
 branches=(0,28,8,2),length=(1,.46,.44,.22),lengthV=(.05,.16,.12,.1),
 curveRes=(7,4,3,1),curve=(12,-28,-15,0),curveV=(12,30,35,0),
 downAngle=(0,55,48,25),downAngleV=(0,13,15,10),rotate=(0,137.5,137.5,137.5),
 rotateV=(10,20,20,0),ratio=.021,ratioPower=1.3,scale0=1.05,scaleV0=.05,
 taper=(1,1,1,1),autoTaper=True,minRadius=.002,rootFlare=1.15,
 baseSplits=1,segSplits=(0,.06,0,0),splitAngle=(22,35,25,0),
 splitAngleV=(5,8,5,0),bevel=True,bevelRes=0,resU=2,handleType='0',
 showLeaves=True,leaves=105,leafShape='hex',leafScale=.135,leafScaleX=.32,
 leafScaleV=.3,leafScaleT=.12,leafDownAngle=48,leafDownAngleV=-18,
 leafRotate=137.5,leafRotateV=25,horzLeaves=False,bend=.35,
 leafDist='6',useArm=False,armAnim=False,leafAnim=False)
rna=bpy.ops.curve.tree_add.get_rna_type()
unknown=set(params)-set(rna.properties.keys())
if unknown:raise RuntimeError('Unknown Sapling parameters: '+str(unknown))
(out/'sapling-parameters.json').write_text(json.dumps(params,indent=2))
bpy.ops.curve.tree_add(**params)
tree=bpy.data.objects.get('tree');leaves=bpy.data.objects.get('leaves')
if not tree or not leaves:raise RuntimeError('Sapling missing tree or leaves')
world_matrix=leaves.matrix_world.copy();leaves.parent=None;leaves.matrix_world=world_matrix
bpy.ops.object.select_all(action='DESELECT');tree.select_set(True);bpy.context.view_layer.objects.active=tree
bpy.ops.object.convert(target='MESH');tree=bpy.context.object;tree.name='Coastal canopy tapered branches'
def triangles(obj):obj.data.calc_loop_triangles();return len(obj.data.loop_triangles)
raw={'woodTriangles':triangles(tree),'leafTriangles':triangles(leaves)}
if triangles(tree)>3600:
 mod=tree.modifiers.new('Bounded branch optimisation','DECIMATE');mod.ratio=3500/triangles(tree)
 bpy.context.view_layer.objects.active=tree;bpy.ops.object.modifier_apply(modifier=mod.name)
# Keep complete paired half-leaves, spatially distributed by deterministic sampling.
if len(leaves.data.polygons)%2:raise RuntimeError('Unexpected Sapling leaf topology')
total=len(leaves.data.polygons)//2; keep=min(total,2700)
if total>keep:
 chosen=sorted(random.Random(10247).sample(range(total),keep));vertices=[];faces=[];uvs=[]
 original=leaves.data
 for n in chosen:
  for p in [original.polygons[n*2],original.polygons[n*2+1]]:
   ids=[]
   for loop in p.loop_indices:
    ids.append(len(vertices));vertices.append(original.vertices[original.loops[loop].vertex_index].co.copy())
    uvs.append(original.uv_layers.active.data[loop].uv.copy())
   faces.append(ids)
 mesh=bpy.data.meshes.new('Bounded leaves');mesh.from_pydata(vertices,[],faces);mesh.update()
 uv=mesh.uv_layers.new(name='leafUV')
 for i,v in enumerate(uvs):uv.data[i].uv=v
 leaves.data=mesh
leaves.name='Coastal canopy narrow curved leaves'
# Folded hexagonal leaf faces remain real geometry, with muted natural variations.
for i,color in enumerate([(0.105,.185,.078,1),(.13,.22,.09,1),(.17,.25,.11,1),(.095,.16,.065,1)]):
 m=bpy.data.materials.new('Original olive leaf '+str(i));m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=color
 p.inputs['Roughness'].default_value=.74;p.inputs['Metallic'].default_value=0
 p.inputs['Subsurface Weight'].default_value=.045;m.use_backface_culling=False
 leaves.data.materials.append(m)
rng=random.Random(247)
for i in range(0,len(leaves.data.polygons),2):
 material=rng.randrange(4)
 for p in leaves.data.polygons[i:i+2]:p.material_index=material
# Store leaf variations as vertex colour: one foliage primitive rather than four.
attribute=leaves.data.color_attributes.new(name='LeafVariation',type='BYTE_COLOR',domain='CORNER')
for polygon in leaves.data.polygons:
 colour=leaves.data.materials[polygon.material_index].node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value
 for loop in polygon.loop_indices:attribute.data[loop].color=colour
leaves.data.materials.clear()
leafmat=bpy.data.materials.new('Original olive foliage vertex colours');leafmat.use_nodes=True;leafmat.use_backface_culling=False
principled=leafmat.node_tree.nodes.get('Principled BSDF');principled.inputs['Roughness'].default_value=.74
principled.inputs['Subsurface Weight'].default_value=.045
colour=leafmat.node_tree.nodes.new('ShaderNodeVertexColor');colour.layer_name='LeafVariation'
leafmat.node_tree.links.new(colour.outputs['Color'],principled.inputs['Base Color']);leaves.data.materials.append(leafmat)
for polygon in leaves.data.polygons:polygon.material_index=0
# Original bark texture; no third-party image/mesh assets.
size=256;image=bpy.data.images.new('Original warm bark grain',width=size,height=size)
pixels=[]
for y in range(size):
 for x in range(size):
  ridge=math.sin(x*.41+math.sin(y*.033)*1.8)+.38*math.sin(x*1.13-y*.012)
  grain=random.Random(y*size+x).uniform(-.025,.025);v=.21+.023*ridge+grain
  pixels.extend([v*1.05,v,v*.9,1])
image.pixels=pixels;image.filepath_raw=str(out/'original-bark.png');image.file_format='PNG';image.save();image.pack()
m=bpy.data.materials.new('Original finely grained warm bark');m.use_nodes=True
p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=.88
n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=image;m.node_tree.links.new(n.outputs['Color'],p.inputs['Base Color'])
tree.data.materials.append(m);uv=tree.data.uv_layers.new(name='Original bark cylindrical projection')
for polygon in tree.data.polygons:
 polygon.use_smooth=True
 for loop in polygon.loop_indices:
  co=tree.data.vertices[tree.data.loops[loop].vertex_index].co
  uv.data[loop].uv=(math.atan2(co.y,co.x)/(2*math.pi)+.5,co.z*.65)
objects=[tree,leaves];bpy.context.view_layer.update()
world=[o.matrix_world@Vector(v) for o in objects for v in o.bound_box]
low=Vector([min(v[i] for v in world) for i in range(3)]);high=Vector([max(v[i] for v in world) for i in range(3)])
factor=4/(high.z-low.z)
for o in objects:
 transform=o.matrix_world.copy()
 for vertex in o.data.vertices:vertex.co=(transform@vertex.co-Vector((0,0,low.z)))*factor
 o.matrix_world=Matrix.Identity(4)
bpy.context.view_layer.update()
tris=sum(triangles(o) for o in objects)
if tris>15000:raise RuntimeError('Canopy triangle cap exceeded: '+str(tris))
source=assets/'coastal-canopy.blend';glb=assets/'coastal-canopy.glb'
bpy.ops.wm.save_as_mainfile(filepath=str(source))
bpy.ops.object.select_all(action='DESELECT')
for o in objects:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',use_selection=True,export_materials='EXPORT')
gpu=[]
if '--geometry-only' not in sys.argv:
 # Add study-only ground/camera/light after exporting the standalone asset.
 bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.02));ground=bpy.context.object
 gm=bpy.data.materials.new('Study neutral floor');gm.diffuse_color=(.42,.4,.36,1);ground.data.materials.append(gm)
 bpy.ops.object.camera_add(location=(7,-9,3.1));camera=bpy.context.object
 camera.rotation_euler=(Vector((0,0,2.1))-camera.location).to_track_quat('-Z','Y').to_euler()
 camera.data.lens=57;scene=bpy.context.scene;scene.camera=camera
 bpy.ops.object.light_add(type='AREA',location=(4,-4,7));bpy.context.object.data.energy=1300;bpy.context.object.data.shape='DISK';bpy.context.object.data.size=5
 scene.world.color=(.35,.35,.35)
 prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
 gpu=[d for d in prefs.devices if d.type=='METAL']
 if not gpu:raise RuntimeError('Metal unavailable; no CPU fallback')
 for d in prefs.devices:d.use=d.type=='METAL'
 scene.render.engine='CYCLES';scene.cycles.device='GPU';scene.cycles.samples=48;scene.cycles.use_denoising=True
 scene.render.resolution_x=960;scene.render.resolution_y=960;scene.render.resolution_percentage=100
 scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='PNG';scene.render.filepath=str(out/'coastal-canopy-study.png')
 bpy.ops.render.render(write_still=True)

sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
report={'asset':'Original coastal broadleaf planter tree','species':'Original illustrative broadleaf form; not a botanically verified species',
 'generator':'Official Sapling Tree Gen GPL-2.0-or-later; project-authored parameters and resulting geometry',
 'sourceTool':'https://extensions.blender.org/add-ons/sapling-tree-gen/',
 'materials':'Original procedural bark and leaf colours; no external mesh/image assets',
 'scope':'Standalone staged asset, no runtime promotion; Cycles study is not browser proof',
 'raw':raw,'triangles':tris,'woodTriangles':triangles(tree),'leafTriangles':triangles(leaves),
 'retainedLeafCount':len(leaves.data.polygons)//2,'targetHeightMetres':4,
 'parameters':params,'blender':bpy.app.version_string,'metalDevices':[d.name for d in gpu],
 'files':{str(p.relative_to(root)):{'bytes':p.stat().st_size,'sha256':sha(p)} for p in [source,glb,out/'coastal-canopy-study.png',out/'original-bark.png',Path(__file__)] if p.exists()}}
(out/'coastal-canopy-provenance.json').write_text(json.dumps(report,indent=2))
print('COASTAL_CANOPY_READY',json.dumps({k:report[k] for k in ['triangles','woodTriangles','leafTriangles','retainedLeafCount']}),flush=True)

