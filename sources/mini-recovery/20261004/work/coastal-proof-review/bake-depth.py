import bpy,json,math,hashlib,time
from pathlib import Path
from mathutils import Vector
r=Path('/Users/phill-mac/Documents/Codex/Coastal-Assistance-20261003')
out=r/'work/coastal-proof-review/depth-pass';start=time.time()
bpy.ops.wm.open_mainfile(filepath=str(out/'coastal-depth.blend'),use_scripts=False)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=256;scene.cycles.use_denoising=True
prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
gpus=[d for d in prefs.devices if d.type=='METAL'];assert gpus,'Metal unavailable: refusing CPU fallback'
for d in prefs.devices:d.use=d.type=='METAL'
scene.cycles.device='GPU'
world=bpy.data.worlds.new('Verified daylight bake');world.use_nodes=True;scene.world=world
nodes=world.node_tree.nodes;bg=nodes.get('Background');bg.inputs['Strength'].default_value=.65
env=nodes.new('ShaderNodeTexEnvironment');env.image=bpy.data.images.load(str(r/'models/coastal/coastal-daylight.hdr'));world.node_tree.links.new(env.outputs['Color'],bg.inputs['Color'])
data=bpy.data.lights.new('Coastal daylight sun','SUN');data.energy=2.2;data.angle=math.radians(5)
sun=bpy.data.objects.new('Coastal daylight sun',data);scene.collection.objects.link(sun);sun.rotation_euler=Vector((-8,-8,-18)).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.select_all(action='DESELECT');meshes=[o for o in scene.objects if o.type=='MESH' and not o.get('depthExterior',False)]
for o in meshes:
 o.data=o.data.copy()
 for i,uv in enumerate(o.data.uv_layers):uv.name='UVMap' if i==0 else 'SourceUV'+str(i)
 o.select_set(True)
bpy.context.view_layer.objects.active=meshes[0];bpy.ops.object.join();obj=bpy.context.object;obj.name='Coastal section lightmapped candidate'
# Explicit material UV links retain original photography while the second UV is baked.
for m in obj.data.materials:
 if not m or not m.use_nodes:continue
 for node in list(m.node_tree.nodes):
  if node.type=='TEX_IMAGE' and not node.inputs['Vector'].is_linked:
   uv=m.node_tree.nodes.new('ShaderNodeUVMap');uv.uv_map='UVMap';m.node_tree.links.new(uv.outputs['UV'],node.inputs['Vector'])
uv=obj.data.uv_layers.new(name='LightmapUV');obj.data.uv_layers.active=uv;uv.active_render=True
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.008);bpy.ops.object.mode_set(mode='OBJECT')
im=bpy.data.images.new('Coastal full-surface diffuse lighting',width=4096,height=4096,float_buffer=True);im.colorspace_settings.name='Non-Color'
for m in obj.data.materials:
 if not m or not m.use_nodes:continue
 for n in m.node_tree.nodes:n.select=False
 n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;n.select=True;m.node_tree.nodes.active=n
scene.render.bake.use_pass_direct=True;scene.render.bake.use_pass_indirect=True;scene.render.bake.use_pass_color=False;scene.render.bake.margin=12
print('BAKE_READY Metal diffuse direct plus indirect, 4096px, 256 samples',flush=True)
bpy.ops.object.bake(type='DIFFUSE')
import numpy as np
a=np.empty(len(im.pixels),dtype=np.float32);im.pixels.foreach_get(a);raw=a.reshape(-1,4)[:,:3];scale=max(1,float(np.max(raw)));rawMin=float(np.min(raw));rawMax=float(np.max(raw));a.reshape(-1,4)[:,:3]/=scale;im.pixels.foreach_set(a)
(out/'lightmap-range.json').write_text(json.dumps({'scale':scale,'min':rawMin,'max':rawMax,'encoding':'linear RGB normalized by scale'}))
im.filepath_raw=str(out/'section-diffuse-light.png');im.file_format='PNG';scene.render.image_settings.color_mode='RGB';scene.render.image_settings.color_depth='16';im.save()
# Mesh exports original maps using UV0 and the second atlas UV for browser lighting.
obj.data.uv_layers.active_index=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'coastal-section-lightmapped.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'coastal-section-lightmapped.glb'),export_format='GLB',export_materials='EXPORT',export_yup=True,export_lights=False,export_extras=True)
proof={'scope':'Diagnostic full-surface diffuse bake; not visual acceptance','device':[d.name for d in gpus],'seconds':round(time.time()-start,2),'resolution':4096,'samples':256,'passes':['direct','indirect'],'colourIncluded':False,'uvLayers':list(obj.data.uv_layers.keys()),'files':{}}
for name in ['coastal-section-lightmapped.blend','coastal-section-lightmapped.glb','section-diffuse-light.png']:proof['files'][name]={'bytes':(out/name).stat().st_size,'sha256':hashlib.sha256((out/name).read_bytes()).hexdigest()}
(out/'lightmap-proof.json').write_text(json.dumps(proof,indent=2));print(json.dumps(proof),flush=True)
