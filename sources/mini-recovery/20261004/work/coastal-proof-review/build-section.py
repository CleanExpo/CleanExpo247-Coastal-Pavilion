import bpy,math,json,hashlib,shutil
from pathlib import Path
from mathutils import Vector,Matrix
r=Path('/Users/phill-mac/Documents/Codex/Coastal-Assistance-20261003')
out=r/'work/coastal-proof-review/section';out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;scene.unit_settings.system='METRIC'
def mat(name,color,rough=.5,metal=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 return m
def maps(m,paths):
 p=m.node_tree.nodes.get('Principled BSDF')
 for socket,path in paths.items():
  im=bpy.data.images.load(str(path),check_existing=True);im.pack()
  n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im
  if socket!='Base Color':im.colorspace_settings.name='Non-Color'
  if socket=='Normal':
   nn=m.node_tree.nodes.new('ShaderNodeNormalMap');nn.inputs['Strength'].default_value=.3
   m.node_tree.links.new(n.outputs['Color'],nn.inputs['Color']);m.node_tree.links.new(nn.outputs['Normal'],p.inputs['Normal'])
  else:m.node_tree.links.new(n.outputs['Color'],p.inputs[socket])
oak=mat('CC0 photographic oak',(.6,.4,.2),.55)
maps(oak,{s:r/'models/coastal/cc0'/f for s,f in [('Base Color','oak_veneer_01_diffuse.jpg'),('Roughness','oak_veneer_01_rough.jpg'),('Normal','oak_veneer_01_nor_gl.jpg')]})
stone=mat('CC0 honed marble',(.8,.78,.72),.65)
maps(stone,{'Base Color':out/'stone-diff.jpg','Roughness':out/'stone-rough.jpg','Normal':out/'stone-normal.jpg'})
cream=mat('Warm mineral plaster',(.85,.82,.74),.8);bronze=mat('Brushed bronze',(.32,.22,.1),.4,.72)
green=mat('Owned NRPG forest',(.025,.09,.065),.7);sage=mat('Sage woven upholstery',(.32,.43,.37),.95)
soil=mat('Planter soil',(.06,.045,.025),1);white=mat('Warm white lettering',(.96,.93,.86),.5)
glow=mat('Recessed warm strips',(1,.72,.4),.4)
p=glow.node_tree.nodes.get('Principled BSDF');p.inputs['Emission Color'].default_value=(1,.62,.28,1);p.inputs['Emission Strength'].default_value=2
def finish(o,name,m,bevel=0):
 o.name=name;o.data.materials.append(m)
 if bevel:
  mod=o.modifiers.new('Soft manufactured edge','BEVEL');mod.width=bevel;mod.segments=3
  bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=mod.name)
 if o.type=='MESH':
  if not o.data.uv_layers:o.data.uv_layers.new(name='UVMap')
  uv=o.data.uv_layers.active
  for f in o.data.polygons:
   axes=[i for i in range(3) if i!=max(range(3),key=lambda i:abs(f.normal[i]))]
   for k in f.loop_indices:
    v=o.data.vertices[o.data.loops[k].vertex_index].co;uv.data[k].uv=(v[axes[0]]*.5,v[axes[1]]*.5)
 return o
def box(name,loc,size,m,bevel=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.dimensions=size
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return finish(o,name,m,bevel)
def beam(name,a,b,width,depth,m):
 a,b=Vector(a),Vector(b);d=b-a;o=box(name,(a+b)/2,(width,depth,d.length),m,.025)
 o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o
def arc(name,centre,radius,start,end,width,z,height,m):
 n=64;pts=[]
 for zz in [z,z+height]:
  for rr in [radius-width/2,radius+width/2]:
   for i in range(n+1):
    a=math.radians(start+(end-start)*i/n);pts.append((centre[0]+rr*math.cos(a),centre[1]+rr*math.sin(a),zz))
 N=n+1;faces=[]
 for i in range(n):
  faces.extend([(i,i+1,N+i+1,N+i),(2*N+i,3*N+i,3*N+i+1,2*N+i+1),(i,2*N+i,2*N+i+1,i+1),(N+i,N+i+1,3*N+i+1,3*N+i)])
 faces.extend([(0,N,3*N,2*N),(n,2*N+n,3*N+n,N+n)])
 me=bpy.data.meshes.new(name);me.from_pydata(pts,[],faces);me.update();o=bpy.data.objects.new(name,me);scene.collection.objects.link(o)
 return finish(o,name,m,.03)
def label(text,loc,size,m,rotation=(math.pi/2,0,0)):
 c=bpy.data.curves.new('Owned lettering','FONT');c.body=text;c.size=size;c.align_x='CENTER';c.extrude=.004;c.bevel_depth=.001
 o=bpy.data.objects.new(text,c);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=rotation;o.data.materials.append(m);return o
# A bounded 20 by 22 metre section; wide open promenade instead of a long corridor.
box('Honed stone platform',(0,0,-.12),(20,22,.24),stone)
for x in [-9,9]:
 for y in [-9,-2,5,10]:
  box('Primary glulam column',(x,y,3.6),(.38,.44,7.2),oak,.04)
  box('Bronze base shoe',(x,y,.16),(.46,.52,.3),bronze)
  for dx in [-1.8,1.8]:beam('Diagonal timber brace',(x,y,5.5),(x+dx,y,7.45),.2,.25,oak)
for y in [-9,-2,5,10]:
 for side in [-1,1]:beam('Pitched glulam rafter',(side*10,y,7.25),(0,y,9.4),.24,.42,oak)
for x in [-9.5,-7,-4.5,-2,2,4.5,7,9.5]:
 z=9.4-abs(x)*.215;box('Longitudinal oak purlin',(x,.5,z),(.2,21,.24),oak)
# Deep timber cassettes leave a central skylight and side daylight slots.
for side in [-1,1]:
 for x0 in [2.5,4,5.5,7,8.5]:
  x=side*x0;z=9.55-abs(x)*.215;o=box('Oak roof cassette',(x,.5,z),(1.32,21,.08),oak,.008);o.rotation_euler.y=side*.212
# Light coastal edge framing keeps the lounge visually open.
for y in [-9,-2,5,10]:box('Slim coastal mullion',(9.7,y,3.5),(.045,.055,7),bronze,.008)
for z in [2.5,5.4]:box('Horizontal glazing rail',(9.7,.5,z),(.055,21,.04),bronze,.005)
# Approved owned booth with layered reveals, recessed lights and oak joinery.
box('NRPG booth rear',(-6,4,1.85),(6,.14,3.7),oak)
box('NRPG booth fascia',(-6,.65,3.65),(6.4,.35,1),cream,.13)
for x in [-9,-3]:
 box('Fitted booth side pier',(x,2.2,1.7),(.24,3.3,3.4),cream,.08)
 box('Recessed booth strip',(x,2.2,3.38),(.055,3,.04),glow,.01)
label('NRPG',(-6,.44,3.5),.59,green)
label('RESTORING AUSTRALIAN COMMUNITIES',(-6,.435,3.22),.14,green)
box('Booth display backdrop',(-6,3.9,2.1),(3.9,.08,1.65),green)
label('CONNECT  ·  LEARN  ·  GROW',(-6,3.835,2),.23,white)
box('Fitted reception counter',(-4.8,1.65,.65),(2.5,.9,1.2),cream,.12)
box('Honed counter top',(-4.8,1.65,1.3),(2.6,1,.09),stone,.035)
for i in range(25):box('Fine oak counter fluting',(-6+i*.1,1.18,.65),(.045,.035,1.05),oak,.011)
box('Under counter warm strip',(-4.8,1.13,.13),(2.3,.025,.025),glow,.008)
# Curved lounge faces the promenade; cushions are individual upholstered parts.
arc('Curved mineral lounge base',(5,4),3,5,150,.85,.05,.42,cream)
arc('Continuous sage backrest',(5,4),3.35,5,150,.24,.4,.7,sage)
for i in range(7):
 a=math.radians(15+i*20);o=box('Individual lounge cushion',(5+3*math.cos(a),4+3*math.sin(a),.55),(.95,.76,.2),sage,.095);o.rotation_euler.z=a+math.pi/2
arc('Lounge recessed toe lighting',(5,4),2.56,5,150,.035,.11,.035,glow)
for x,y in [(4,4),(6,3)]:
 bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.7,depth=.065,location=(x,y,.65));finish(bpy.context.object,'Round honed table',stone,.015)
 bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=.22,depth=.6,location=(x,y,.31));finish(bpy.context.object,'Bronze table pedestal',bronze,.015)
# Two detailed CC0 chairs, retained as linked mesh copies with original UVs and texture maps.
before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(r/'work/free-source-kit/SheenChair.glb'));imported=[o for o in bpy.data.objects if o not in before]
meshes=[o for o in imported if o.type=='MESH']
for o in meshes:
 world=o.matrix_world.copy();o.parent=None;o.matrix_world=world
bounds=[o.matrix_world@Vector(v) for o in meshes for v in o.bound_box];mn=Vector(tuple(min(v[i] for v in bounds)for i in range(3)));mx=Vector(tuple(max(v[i] for v in bounds)for i in range(3)));centre=(mn+mx)/2
for i,(x,y,angle) in enumerate([(3,1,25),(5,.8,-25)]):
 for source in meshes:
  o=source.copy();o.data=source.data;scene.collection.objects.link(o);o.name='CC0 lounge chair '+str(i)+' '+source.name
  o.matrix_world=Matrix.Translation(Vector((x,y,0))) @ Matrix.Rotation(math.radians(angle),4,'Z') @ Matrix.Translation(-Vector((centre.x,centre.y,mn.z))) @ source.matrix_world
for o in imported:
 if o.name in bpy.data.objects:bpy.data.objects.remove(o,do_unlink=True)
# Verified CC0 photographic fern clusters, original UVs and alpha preserved.
before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(r/'models/coastal/fern-cc0.glb'));parts=[o for o in bpy.data.objects if o not in before];plants=[o for o in parts if o.type=='MESH']
for x,y in [(8,1),(8,5),(1,8),(-9,-5)]:
 box('Mineral planting vessel',(x,y,.45),(1.25,1.25,.9),cream,.2);box('Visible planter soil',(x,y,.89),(1.1,1.1,.06),soil,.1)
 for source in plants:
  o=source.copy();o.data=source.data;scene.collection.objects.link(o);world=source.matrix_world.copy();o.parent=None;o.matrix_world=world;o.location+=Vector((x,y,.9));o.name='CC0 fern cluster'
for o in parts:
 if o.name in bpy.data.objects:bpy.data.objects.remove(o,do_unlink=True)
# Protect canonical inputs. Save editable isolated candidate and browser GLB.
for o in list(scene.objects):
 if o.type=='FONT':
  bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o.select_set(False)
tri=sum(sum(len(p.vertices)-2 for p in o.data.polygons)for o in scene.objects if o.type=='MESH')
assert tri<=250000,tri
bpy.ops.wm.save_as_mainfile(filepath=str(out/'coastal-section.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'coastal-section.glb'),export_format='GLB',export_materials='EXPORT',export_yup=True,export_cameras=False,export_lights=False)
proof={'scope':'First-section composition candidate; GI and reference acceptance pending','triangles':tri,'objects':len(scene.objects),'sourceChair':'CC0 Eric Chadwick / Wayfair','plants':'CC0 Poly Haven fern_02','floor':'CC0 Poly Haven marble_01','wood':'verified CC0 oak_veneer_01','files':{}}
for name in ['coastal-section.blend','coastal-section.glb']:proof['files'][name]={'bytes':(out/name).stat().st_size,'sha256':hashlib.sha256((out/name).read_bytes()).hexdigest()}
(out/'section-proof.json').write_text(json.dumps(proof,indent=2));print(json.dumps(proof))
