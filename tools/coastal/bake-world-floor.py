import bpy,sys,json,hashlib,time,math
from pathlib import Path
from mathutils import Vector
root=Path('/Users/phill-mac/Documents/Codex/Coastal-Assistance-20261003');source=root/'models/coastal/coastal-pavilion-master.blend';out=root/'models/coastal';start=time.time()
bpy.ops.wm.open_mainfile(filepath=str(source));scene=bpy.context.scene
prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
for d in prefs.devices:d.use=d.type=='METAL'
if not any(d.use and d.type=='METAL' for d in prefs.devices):raise RuntimeError('Metal unavailable')
scene.render.engine='CYCLES';scene.cycles.device='GPU';scene.cycles.samples=64
# Match visitor photographic sky and warm directional sunlight.
hdr=out/'coastal-daylight.hdr'
if hashlib.sha256(hdr.read_bytes()).hexdigest()!='206c67e3a1b992282821cf06662bdd69bbb4915c1c4444a66338a40d6a7d4e34':raise RuntimeError('HDR digest mismatch')
world=bpy.data.worlds.new('Verified visitor sky for floor bake');world.use_nodes=True;scene.world=world
nodes=world.node_tree.nodes;nodes.clear();env=nodes.new('ShaderNodeTexEnvironment');env.image=bpy.data.images.load(str(hdr))
coord=nodes.new('ShaderNodeTexCoord');mapping=nodes.new('ShaderNodeMapping');mapping.inputs['Rotation'].default_value[2]=.8
background=nodes.new('ShaderNodeBackground');background.inputs['Strength'].default_value=.38;output=nodes.new('ShaderNodeOutputWorld')
links=world.node_tree.links;links.new(coord.outputs['Generated'],mapping.inputs['Vector']);links.new(mapping.outputs['Vector'],env.inputs['Vector']);links.new(env.outputs['Color'],background.inputs['Color']);links.new(background.outputs[0],output.inputs[0])
for object in scene.objects:
 if object.type=='LIGHT' and object.data.type=='SUN':
  object.location=(26,-12,25);object.rotation_euler=(Vector((0,22,0))-object.location).to_track_quat('-Z','Y').to_euler();object.data.energy=2.3;object.data.color=(1,.84,.66)
bpy.ops.mesh.primitive_plane_add(size=2,location=(0,20,.015));receiver=bpy.context.object;receiver.name='World aligned floor bake receiver';receiver.scale=(16,45,1);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
material=bpy.data.materials.new('White irradiance receiver');material.use_nodes=True;material.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(1,1,1,1);receiver.data.materials.append(material)
tex=material.node_tree.nodes.new('ShaderNodeTexImage');material.node_tree.nodes.active=tex;scene.render.bake.margin=4
files={}
for kind,type,format,float_buffer in [('irradiance','DIFFUSE','OPEN_EXR',True),('contact','AO','PNG',False)]:
 image=bpy.data.images.new('coastal-floor-'+kind,width=1024,height=1024,float_buffer=float_buffer);image.colorspace_settings.name='Non-Color';tex.image=image
 if type=='DIFFUSE':bpy.ops.object.bake(type=type,pass_filter={'INDIRECT'})
 else:bpy.ops.object.bake(type=type)
 path=out/('coastal-floor-'+kind+('.exr' if float_buffer else '.png'));image.filepath_raw=str(path);image.file_format=format;image.save();files[path.name]={'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'bytes':path.stat().st_size}
record={'sourceMasterSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'visitorGlbSha256':hashlib.sha256((out/'coastal-pavilion.glb').read_bytes()).hexdigest(),'dimensions':{'width':32,'length':90,'blenderMin':[-16,-25],'blenderMax':[16,65],'visitorUv':'((x+16)/32,(25-z)/90)'},'receiverHeight':.015,'mapResolution':1024,'samples':64,'device':'Metal','files':files,'scope':'Architecture-only world-aligned indirect light and ambient contact; runtime population excluded','elapsedSeconds':round(time.time()-start,2)}
(out/'floor-bake-provenance.json').write_text(json.dumps(record,indent=2));print('WORLD_FLOOR_BAKE_COMPLETED',json.dumps(record),flush=True)

