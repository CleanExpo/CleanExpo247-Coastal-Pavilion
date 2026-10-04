# Extend the original authored master; retain editable geometry and merge only for GLB.
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[2]
src=(root/'tools/coastal/build_pavilion.py').read_text()
src=src[:src.index('# Master has physical daylight')]
src=src.replace('ROOT=os.path.join(os.path.expanduser("~"),"CleanExpo247-coastal-assets-20261003")','ROOT='+repr(str(root)))
exec(compile(src, str(root/'tools/coastal/build_pavilion.py'), 'exec'))
# Keep the promenade open into the new learning wing.
for o in list(scene.objects):
    if o.name.startswith('Rear portal glazing') or o.name.startswith('Portal timber mullion'):
        bpy.data.objects.remove(o,do_unlink=True)
# Closed timber roof stops the unfinished striped sunlight effect.
for y in range(-16,66,6):
    if y>=20:
        sweep('Learning wing curved rib',[(float(x),y,8.2+3*math.cos(x/13*math.pi/2)) for x in np.linspace(-13,13,29)],.32,.5,wood)
for x in np.arange(-12.6,13,.9):
    z=8.2+3*math.cos(x/13*math.pi/2)
    box('Continuous oak roof lining',(float(x),23,z+.3),(.905,84,.09),wood)
box('Learning promenade',(0,42,-.12),(26,46,.22),stone)
box('Arrival terrace',(0,-22,-.12),(26,6,.22),stone)
for y in range(21,66,6):
    for x in [-12,12]:
        box('Learning wing column',(x,y,3.2),(.45,.5,6.4),wood,.04)
        for dx in [-2.5,2.5]:
            ex=max(-12.7,min(12.7,x+dx))
            sweep('Learning forked support',[(x+(ex-x)*t,y,5.5+3.6*t+.4*math.sin(t*math.pi))for t in np.linspace(0,1,10)],.32,.38,wood)
    box('Learning coastal mullion',(13,y,4.6),(.09,.09,9.2),metal)
box('Learning coastal glass',(13,42,4.6),(.018,46,9.2),glass)
# Six genuine/preview supplier pods, with matching neutral original identities.
for y,title in [(25,'BRII'),(34,'IAQ MAGAZINE'),(45,'CARPET CLEANERS\nWAREHOUSE')]:
    rounded('Learning resource pod',-8.7,y,3.1,6.7,6.7,.85,.7,cream)
    box('Resource booth rear',(-11.8,y,1.6),(.15,6,3.2),wood,.03)
    for dy in [-2.9,2.9]:box('Resource booth reveal',(-8.7,y+dy,1.55),(6.4,.22,3.1),cream,.08)
    rounded('Resource fluted counter',-6.2,y,.15,1.1,3.5,1,.32,cream)
    label(title,(-5.31,y,3.52),.32,forest)
# Original unpaid exhibitor preview, explicitly labelled.
rounded('Original preview pod',-8.7,57,3.1,6.7,6.7,.85,.7,cream)
box('Preview timber rear',(-11.8,57,1.6),(.15,6,3.2),wood)
label('TIDELINE STUDIO\nORIGINAL PREVIEW',(-5.31,57,3.52),.25,forest)
# Theatre and breakout bays face the promenade; leave a continuous accessible aisle.
def learning_bay(y,title):
    box('Learning screen rear',(9,y,2.1),(.12,6.2,4.2),forest,.03)
    rounded('Learning fascia',7.5,y,4.1,6.2,7,.65,.65,cream)
    label(title,(4.38,y,4.42),.28,forest,(math.pi/2,0,-math.pi/2))
    box('Inset screen',(8.92,y,2.4),(.025,4.7,2.65),metal,.025)
    for cy in [-1.75,0,1.75]:
        for cx in [5.5,7]:
            rounded('Theatre seat',cx,y+cy,.3,.8,.8,.4,.12,sage)
            rounded('Theatre back',cx+.32,y+cy,.63,.17,.8,.65,.07,sage)
learning_bay(25,'CARSI LEARNING THEATRE')
learning_bay(36,'BREAKOUT 1')
learning_bay(47,'BREAKOUT 2')
learning_bay(8,'DEMO THEATRE')
# Editorial banners: geometry and words owned by this project.
for y,text in [(-13,'RESTORING AUSTRALIAN\nHOMES AND COMMUNITIES'),(-4,'LEARN FROM THE TRADE'),(5,'BUILD STRONGER TOGETHER')]:
    box('Editorial hanging banner',(-4.4,y,5.65),(.06,2.4,2.5),cream)
    label(text,(-4.36,y,5.65),.18,forest)
# Supplier shelf stock is illustrative; actual catalogue identity appears in UI.
for y in [-11,-2,7,25,34,45]:
    for z in [.8,1.65,2.45]:
        box('Oak shelf',(-11.55,y,z),(.65,4.5,.08),wood,.01)
        for j in range(6):
            cylinder('Illustrative display stock',(-11.45,y-1.6+j*.62,z+.04),(-11.45,y-1.6+j*.62,z+.34),.07,cream,8)
            cylinder('Illustrative display cap',(-11.45,y-1.6+j*.62,z+.34),(-11.45,y-1.6+j*.62,z+.39),.04,forest,8)
# Planted arrival island and curved counters avoid an empty architectural shell.
for y in [-15,17,58]:
    rounded('Promenade native planter',4.5,y,.02,2.4,3.4,.65,.7,cream)
    for i in range(5):
        x=4.5+(i%2-.5)*.8; cy=y+(i//2-1)*.6
        for j in range(6):
            a=j*math.tau/6
            cylinder('Native planting frond',(x,cy,.65),(x+math.cos(a)*.5,cy+math.sin(a)*.5,1.35),.035,leaf,5)
# Networking / after-party lounge; no claim of live events or remote booking.
for y in [56,61]:
    for x in [5.5,8]:
        rounded('Networking sofa',x,y,.25,1.5,3.2,.4,.4,sage)
        rounded('Networking back',x+.5,y,.65,.4,3.2,.7,.18,sage)
    rounded('Networking table',3.7,y,.05,1,1.5,.5,.25,cream)
label('NETWORKING LOUNGE',(3.6,60,3),.28,forest,(math.pi/2,0,-math.pi/2))
_deferFinalGeometryBudget=True  # Final post-layout guard runs before the master is saved.
# Apply the original deterministic planting, coast and upholstery art pass.
exec(compile((root/'tools/coastal/polish_pavilion.py').read_text(),str(root/'tools/coastal/polish_pavilion.py'),'exec'))
exec(compile((root/'tools/coastal/pavilion_layout.py').read_text(),str(root/'tools/coastal/pavilion_layout.py'),'exec'))
exec(compile((root/'tools/coastal/furnish_pavilion.py').read_text(),str(root/'tools/coastal/furnish_pavilion.py'),'exec'))
# New editable master and bounded merged delivery scene.
world=bpy.data.worlds.new('Australian daylight');scene.world=world;world.use_nodes=True
nd=world.node_tree.nodes;sk=nd.new('ShaderNodeTexSky');sk.sky_type='NISHITA';sk.sun_elevation=math.radians(32)
world.node_tree.links.new(sk.outputs['Color'],nd.get('Background').inputs['Color'])
bpy.ops.object.camera_add(location=(1,-17,1.7));scene.camera=bpy.context.object
scene.camera.rotation_euler=(Vector((0,8,3.5))-scene.camera.location).to_track_quat('-Z','Y').to_euler()
scene.camera.data.lens=24
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'coastal-pavilion-master.blend'))
# Keep seven editable furniture objects in the master; split delivery faces by material.
_delivery_triangles_before=sum(len(o.data.loop_triangles) for o in scene.objects if o.type=='MESH')
# Delivery only: encode world vertices before joining distant/rotated material groups.
_delivery_objects=[o for o in scene.objects if o.type=='MESH']
bpy.ops.object.select_all(action='DESELECT')
for obj in _delivery_objects:obj.select_set(True)
bpy.context.view_layer.objects.active=_delivery_objects[0]
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
for obj in _delivery_objects:
    if any(abs(obj.matrix_world[i][j]-(1 if i==j else 0))>1e-6 for i in range(4) for j in range(4)):
        raise RuntimeError('Delivery transform must be identity before batching: '+obj.name)
    obj.data.calc_loop_triangles()
if sum(len(o.data.loop_triangles) for o in _delivery_objects)!=_delivery_triangles_before:
    raise RuntimeError('Applying delivery transforms changed triangle count')
for obj in list(scene.objects):
    if obj.type!='MESH' or len(obj.data.materials)<=1:continue
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True);bpy.context.view_layer.objects.active=obj
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.separate(type='MATERIAL')
    bpy.ops.object.mode_set(mode='OBJECT')
for obj in scene.objects:
    if obj.type!='MESH':continue
    used={p.material_index for p in obj.data.polygons}
    if len(used)!=1:raise RuntimeError('Delivery component must use exactly one material: '+obj.name)
    material=obj.data.materials[next(iter(used))]
    obj.data.materials.clear();obj.data.materials.append(material)
    for polygon in obj.data.polygons:polygon.material_index=0
    obj.data.calc_loop_triangles()
if sum(len(o.data.loop_triangles) for o in scene.objects if o.type=='MESH')!=_delivery_triangles_before:
    raise RuntimeError('Material splitting changed triangle count')
for mat in list(bpy.data.materials):
    obs=[o for o in scene.objects if o.type=='MESH' and len(o.data.materials)==1 and o.data.materials[0]==mat]
    if not obs:continue
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();obs[0].name='Coastal / '+mat.name
for o in scene.objects:
    if o.type=='MESH':o.data.calc_loop_triangles()
_delivery_triangles_after=sum(len(o.data.loop_triangles) for o in scene.objects if o.type=='MESH')
_delivery_meshes=len([o for o in scene.objects if o.type=='MESH'])
if _delivery_triangles_after!=_delivery_triangles_before or _delivery_triangles_after>250000:
    raise RuntimeError('Delivery merger changed triangles or exceeded budget')
if _delivery_meshes!=19:
    raise RuntimeError('Expected fourteen architecture and five shared furniture material batches: '+str(_delivery_meshes))
print('COASTAL_DELIVERY_BATCHES',_delivery_meshes,_delivery_triangles_after,flush=True)
bpy.ops.object.select_all(action='DESELECT')
for o in scene.objects:
    if o.type=='MESH':o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'coastal-pavilion.glb'),export_format='GLB',use_selection=True,export_apply=True,export_cameras=False,export_lights=False,export_extras=True)
tri=sum(sum(len(p.vertices)-2 for p in o.data.polygons)for o in scene.objects if o.type=='MESH')
manifest={'status':'extended Coastal Expo; visual reference parity remains under review','generator':'Blender 4.5.9','triangles':tri,'mesh_groups':len([o for o in scene.objects if o.type=='MESH']),'dimensions_metres':[32,90],'geometry':'Original project authored','textureProvenance':'Verified CC0 oak; see cc0 provenance','payments':False,'architectureTrianglesScope':'Full static main architecture including original fitted furniture','furniture':{'instances':len(proof['added']),'sourceBlendSha256':proof['sourceBlendSha256'],'placementProof':'furniture-placement-proof.json','boundsGLTF':[{'name':v['name'],'bounds':v['boundsGLTF']} for v in proof['added']]}}
with open(os.path.join(OUT,'manifest.json'),'w',newline='\n')as f:json.dump(manifest,f,indent=2)
print('COASTAL_EXPORT',json.dumps(manifest),flush=True)
