import bpy,sys,json,hashlib,time,math
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]; source=Path(args[0]).resolve(); out=Path(args[1]).resolve();out.mkdir(parents=True,exist_ok=True)
started=time.time(); digest=hashlib.sha256(source.read_bytes()).hexdigest()
bpy.ops.wm.open_mainfile(filepath=str(source)); scene=bpy.context.scene
prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
gpu=[d for d in prefs.devices if d.type=='METAL']
if not gpu:raise RuntimeError('Metal GPU unavailable; CPU fallback disabled')
for d in prefs.devices:d.use=d.type=='METAL'
scene.render.engine='CYCLES';scene.cycles.device='GPU';scene.cycles.samples=48;scene.cycles.use_denoising=True
scene.render.resolution_x=1280;scene.render.resolution_y=800;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.view_settings.exposure=-.7;scene.render.image_settings.file_format='PNG'
# Four offline studies use the same authored model. These are not browser screenshots.
camera=scene.camera
if not camera:
 data=bpy.data.cameras.new('Review camera');camera=bpy.data.objects.new('Review camera',data);scene.collection.objects.link(camera);scene.camera=camera
camera.data.lens=26;camera.data.clip_end=300
views=[('arrival',(0,-20,1.7),(0,3,3)),('supplier',(-2,-9,1.7),(-9,2,2.2)),('theatre',(1,17,1.7),(9,23,2.5)),('lounge',(0,52,1.7),(9,57,2))]
record={'inputSha256':digest,'processorSha256':hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),'blender':bpy.app.version_string,'device':[d.name for d in gpu],'samples':48,'status':'rendering','scope':'Offline architectural studies; not proof of browser realism','files':{}}
def receipt():
 record['elapsedSeconds']=round(time.time()-started,2);(out/'receipt.json').write_text(json.dumps(record,indent=2))
receipt()
for name,position,target in views:
 camera.location=position;camera.rotation_euler=(Vector(target)-camera.location).to_track_quat('-Z','Y').to_euler()
 path=out/(name+'.png');scene.render.filepath=str(path);bpy.ops.render.render(write_still=True)
 record['files'][path.name]=hashlib.sha256(path.read_bytes()).hexdigest();receipt()
# A floor indirect-light test is a derivative; the visitor GLB is never overwritten here.
objects=[o for o in scene.objects if o.type=='MESH' and any(m and m.name=='Honed limestone' for m in o.data.materials)]
bpy.ops.object.select_all(action='DESELECT')
for o in objects:o.select_set(True)
if not objects:raise RuntimeError('No limestone floor found')
bpy.context.view_layer.objects.active=objects[0];bpy.ops.object.join();floor=bpy.context.object
original= floor.data.uv_layers.active
uv=floor.data.uv_layers.new(name='CoastalBakeUV');floor.data.uv_layers.active=uv
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.02);bpy.ops.object.mode_set(mode='OBJECT')
image=bpy.data.images.new('coastal-floor-indirect',width=1024,height=1024,float_buffer=True);image.colorspace_settings.name='Non-Color'
for material in floor.data.materials:
 material.use_nodes=True;node=material.node_tree.nodes.new('ShaderNodeTexImage');node.image=image;material.node_tree.nodes.active=node
scene.cycles.samples=64;scene.render.bake.margin=8
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'INDIRECT'})
image.filepath_raw=str(out/'coastal-floor-indirect.exr');image.file_format='OPEN_EXR';image.save()
if original:floor.data.uv_layers.active=original;original.active_render=True
bpy.ops.wm.save_as_mainfile(filepath=str(out/'bake-review.blend'))
for name in ['coastal-floor-indirect.exr','bake-review.blend']:
 record['files'][name]=hashlib.sha256((out/name).read_bytes()).hexdigest()
record['status']='completed';receipt();print('COASTAL_RENDER_COMPLETED',json.dumps(record),flush=True)

