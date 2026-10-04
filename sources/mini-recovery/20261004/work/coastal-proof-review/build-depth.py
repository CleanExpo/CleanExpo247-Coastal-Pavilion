import bpy,math,json,hashlib
from pathlib import Path
from mathutils import Vector,Matrix
r=Path('/Users/phill-mac/Documents/Codex/Coastal-Assistance-20261003/work/coastal-proof-review');out=r/'depth-pass'
bpy.ops.wm.open_mainfile(filepath=str(r/'section/coastal-section.blend'),use_scripts=False)
scene=bpy.context.scene;scene.unit_settings.system='METRIC'
# Reduce duplicate chair geometry and use its genuine CC0 peacock textile variant.
peacock=bpy.data.materials.get('fabric Mystere Peacock Velvet')
for o in list(scene.objects):
 if o.type=='MESH' and o.name.startswith('CC0 lounge chair'):
  o.data=o.data.copy()
  for i,m in enumerate(o.data.materials):
   if m and 'Mango' in m.name and peacock:o.data.materials[i]=peacock
  bpy.context.view_layer.objects.active=o
  mod=o.modifiers.new('Chair detail LOD','DECIMATE');mod.ratio=.45;mod.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier=mod.name)
def mat(name,color,rough=.6,metal=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;return m
cream=bpy.data.materials['Warm mineral plaster'];oak=bpy.data.materials['CC0 photographic oak'];green=bpy.data.materials['Owned NRPG forest'];stone=bpy.data.materials['CC0 honed marble']
def box(name,loc,size,m,bevel=.04):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if bevel:
  mod=o.modifiers.new('Edge relief','BEVEL');mod.width=bevel;mod.segments=3;bpy.ops.object.modifier_apply(modifier=mod.name)
 return o
def label(text,loc,size,m):
 c=bpy.data.curves.new('Owned sign lettering','FONT');c.body=text;c.align_x='CENTER';c.size=size;c.extrude=.004
 o=bpy.data.objects.new(text,c);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(math.pi/2,0,0);o.data.materials.append(m);bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.convert(target='MESH');return o
# Bring one existing planter cluster into the foreground.
for o in list(scene.objects):
 if o.type=='MESH' and abs(o.location.x-8)<.3 and abs(o.location.y-1)<.3:
  o.location.y-=5.8;o.location.x-=2.2
# Actual source geometry defines foreground, middle and distant layers.
def place_source(name,placements):
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(out/(name+'-lod.glb')))
 added=[o for o in bpy.data.objects if o not in before];meshes=[o for o in added if o.type=='MESH']
 bounds=[o.matrix_world@Vector(v)for o in meshes for v in o.bound_box]
 mn=Vector(tuple(min(v[i]for v in bounds)for i in range(3)));mx=Vector(tuple(max(v[i]for v in bounds)for i in range(3)));centre=(mn+mx)/2
 for index,(x,y,z,scale,angle) in enumerate(placements):
  transform=Matrix.Translation(Vector((x,y,z))) @ Matrix.Rotation(math.radians(angle),4,'Z') @ Matrix.Scale(scale,4) @ Matrix.Translation(-Vector((centre.x,centre.y,mn.z)))
  for source in meshes:
   o=source.copy();o.data=source.data;scene.collection.objects.link(o);o.parent=None;o.matrix_world=transform @ source.matrix_world
   o.name=name+' depth '+str(index)+' '+source.name;o['depthExterior']=True;o['sourceAsset']=name
 for o in added:
  if o.name in bpy.data.objects:bpy.data.objects.remove(o,do_unlink=True)
place_source('island_tree_01',[(5.8,-4.8,.92,.9,12),(11.5,12,0,1.55,-28)])
place_source('coast_land_rocks_02',[(11,28,-.1,3,55),(25,43,-.1,4,-5)])
place_source('potted_plant_02',[(-3.1,-4.7,0,2.5,25)])
# Recessed distant learning portal gives the promenade a destination and layered silhouette.
box('Distant learning stone platform',(-.8,12,-.12),(7,5,.24),stone)
box('CARSI distant learning wall',(-.8,13.8,2.1),(6.5,.2,4.2),cream,.12)
box('CARSI recessed learning portal',(-.8,13.65,1.75),(4.8,.14,2.9),green,.08)
label('CARSI LEARNING',(-.8,13.5,3.45),.32,green)
label('BUILD YOUR SKILLS',(-.8,13.5,1.8),.24,cream)
# Wayfinding at another height separates signage from architecture.
box('Suspended pavilion wayfinding',(-1.2,3.8,4.9),(4.1,.1,.85),green,.045)
label('SUPPLIERS  ·  LEARNING',(-1.2,3.73,4.79),.23,cream)
for x in [-2.7,.3]:box('Sign suspension rod',(x,3.8,6.25),(.015,.015,1.85),oak,.001)
# Sea and a narrow coastal terrace are real distant surfaces, with reflection supplied in browser.
sea=mat('Original coastal water',(.035,.27,.32),.22,.18)
o=box('Distant coastal sea',(10,130,-.24),(250,210,.08),sea,0);o['depthExterior']=True
o=box('Coastal stone terrace',(11,6,-.18),(4,28,.18),stone,.015);o['depthExterior']=True
# Keep editable objects and collision footprints before a lightmap merge.
obstacles=[]
for o in scene.objects:
 if o.type=='MESH' and any(t in o.name for t in ['reception counter','lounge chair','planting vessel','potted_plant','lounge base','Primary glulam column','booth side pier','booth rear']):
  corners=[o.matrix_world@Vector(v)for v in o.bound_box];obstacles.append({'name':o.name,'min':[min(v[i]for v in corners)for i in [0,1]],'max':[max(v[i]for v in corners)for i in [0,1]]})
(out/'walking-obstacles.json').write_text(json.dumps({'scope':'Bounded section collision candidates; no full Expo claim','obstacles':obstacles},indent=2))
tri=sum(sum(len(p.vertices)-2 for p in o.data.polygons)for o in scene.objects if o.type=='MESH');assert tri<=250000,tri
for im in bpy.data.images:
 if im.source=='FILE':im.pack()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'coastal-depth.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'coastal-depth.glb'),export_format='GLB',export_yup=True,export_lights=False,export_extras=True)
proof={'scope':'Layered depth candidate; no visual acceptance','triangles':tri,'objects':len(scene.objects),'sources':['CC0 Poly Haven island_tree_01/coast_land_rocks_02/potted_plant_02','CC0 Wayfair chair peacock textile variant'],'files':{}}
for n in ['coastal-depth.blend','coastal-depth.glb']:proof['files'][n]={'bytes':(out/n).stat().st_size,'sha256':hashlib.sha256((out/n).read_bytes()).hexdigest()}
(out/'depth-proof.json').write_text(json.dumps(proof,indent=2));print(json.dumps(proof),flush=True)
