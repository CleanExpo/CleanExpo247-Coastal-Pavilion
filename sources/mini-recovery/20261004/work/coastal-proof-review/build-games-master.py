import bpy, pathlib, json, hashlib
from mathutils import Vector
from math import radians
root=pathlib.Path('/Users/phill-mac/Documents/Codex/Coastal-Assistance-20261003')
work=root/'work/coastal-proof-review'
bpy.ops.wm.open_mainfile(filepath=str(work/'depth-pass/coastal-media-surroundings.blend'))
before=set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=str(work/'depth-pass/games-stations.glb'))
added=[o for o in bpy.data.objects if o not in before]
for o in added:o['coastalCandidate']='Games stations v3';o['provenance']='Original fixtures/artwork; verified CC0 oak'
scene=bpy.context.scene
triangles=sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in scene.objects if o.type=='MESH')
if triangles>250000:raise RuntimeError('Source triangle budget exceeded')
world=scene.world or bpy.data.worlds.new('Coastal daylight');scene.world=world;world.use_nodes=True
nodes=world.node_tree.nodes;nodes.clear();env=nodes.new('ShaderNodeTexEnvironment');env.image=bpy.data.images.load(str(root/'models/coastal/coastal-daylight.hdr'));background=nodes.new('ShaderNodeBackground');background.inputs['Strength'].default_value=.65;out=nodes.new('ShaderNodeOutputWorld');world.node_tree.links.new(env.outputs['Color'],background.inputs['Color']);world.node_tree.links.new(background.outputs[0],out.inputs[0])
data=bpy.data.lights.new('Coastal afternoon sun','SUN');data.energy=2;data.angle=.08;sun=bpy.data.objects.new('Coastal afternoon sun',data);scene.collection.objects.link(sun);sun.rotation_euler=(radians(38),radians(-22),radians(-35))
data=bpy.data.cameras.new('Games study camera');camera=bpy.data.objects.new('Games study camera',data);scene.collection.objects.link(camera);camera.location=(-.8,2.5,1.65);camera.rotation_euler=(Vector((-1.8,9.3,2))-camera.location).to_track_quat('-Z','Y').to_euler();data.lens=30;scene.camera=camera
scene.render.engine='CYCLES';prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
gpu=[device for device in prefs.devices if device.type=='METAL']
if not gpu:raise RuntimeError('No Metal GPU available')
for device in prefs.devices:device.use=device.type=='METAL'
scene.cycles.device='GPU';scene.cycles.samples=64;scene.cycles.use_denoising=True;scene.render.resolution_x=1280;scene.render.resolution_y=800;scene.render.resolution_percentage=100;scene.view_settings.view_transform='AgX'
bpy.ops.file.pack_all()
output=work/'depth-pass/coastal-games-candidate.blend';bpy.ops.wm.save_as_mainfile(filepath=str(output))
scene.render.filepath=str(work/'captures/games-metal-study.png');bpy.ops.render.render(write_still=True)
receipt={'sourceTriangles':triangles,'addedObjects':len(added),'editableMaster':str(output),'gpu':[d.name for d in gpu],'samples':64,'renderScope':'Offline actual source study; walking browser remains primary acceptance','sourceSha256':hashlib.sha256(output.read_bytes()).hexdigest()}
(work/'games-source-receipt.json').write_text(json.dumps(receipt,indent=2))
print('GAMES_SOURCE_RECEIPT '+json.dumps(receipt))
