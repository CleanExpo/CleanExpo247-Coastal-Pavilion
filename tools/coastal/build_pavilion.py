import bpy, math, os, json, hashlib, sys, random
import numpy as np
from mathutils import Vector
random.seed(47)
ROOT=os.path.join(os.path.expanduser("~"),"CleanExpo247-coastal-assets-20261003")
OUT=os.path.join(ROOT,"models","coastal")
os.makedirs(OUT,exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
def material(name,color,rough=.5,metal=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    return m
wood=material('Australian warm glulam',(0.55,.31,.13),.48)
cream=material('Warm ceramic fascia',(.83,.79,.68),.33)
stone=material('Honed limestone',(.65,.63,.54),.4)
forest=material('NRPG forest',(.035,.11,.078),.56)
sage=material('Sage upholstery',(.3,.42,.34),.85)
metal=material('Bronze mullions',(.18,.13,.065),.36,.6)
leaf=material('Eucalyptus leaves',(.18,.29,.12),.88)
bark=material('Eucalyptus bark',(.36,.34,.27),.92)
sand=material('Coastal sand',(.72,.65,.46),.92)
land=material('Australian headland',(.22,.3,.16),1)
sea=material('Coral sea',(.08,.4,.46),.27,.12)
white=material('Wayfinding lettering',(.9,.88,.78),.6)
glass=material('Coastal glazing',(.8,.92,.94),.12)
gp=glass.node_tree.nodes.get('Principled BSDF'); gp.inputs['Alpha'].default_value=.075
glass.surface_render_method='DITHERED'
glow=material('Warm recessed illumination',(1,.71,.32),.35)
p=glow.node_tree.nodes.get("Principled BSDF"); p.inputs['Emission Color'].default_value=(1,.65,.25,1);p.inputs['Emission Strength'].default_value=2
def texture(mat,name,kind):
    n=512; rng=np.random.default_rng(47); y,x=np.mgrid[0:n,0:n]
    if kind=='wood':
        grain=.055*np.sin(y*.28+2*np.sin(x*.016))+.025*np.sin(y*.93+x*.013)+rng.normal(0,.015,(n,n))
        a=np.stack([.58+grain,.35+grain*.75,.17+grain*.5,np.ones((n,n))],axis=-1)
    else:
        grain=rng.normal(0,.018,(n,n))+.025*np.sin(x*.02+y*.05)
        a=np.stack([.7+grain,.68+grain,.6+grain,np.ones((n,n))],axis=-1)
    im=bpy.data.images.new(name,n,n);im.pixels.foreach_set(np.clip(a,0,1).astype(np.float32).ravel())
    im.filepath_raw=os.path.join(OUT,name+'.png');im.file_format='PNG';im.save();im.pack()
    nd=mat.node_tree.nodes; tex=nd.new('ShaderNodeTexImage');tex.image=im
    mat.node_tree.links.new(tex.outputs['Color'],nd.get('Principled BSDF').inputs['Base Color'])
texture(stone,'limestone','stone')
# Verified CC0 photography supplies real wood colour, roughness and normal detail.
cc0=os.path.join(OUT,'cc0')
for fn,socket in [('oak_veneer_01_diffuse.jpg','Base Color'),('oak_veneer_01_rough.jpg','Roughness'),('oak_veneer_01_nor_gl.jpg','Normal')]:
    fp=os.path.join(cc0,fn)
    if not os.path.isfile(fp):raise RuntimeError('Run import_cc0.py before this asset build')
    im=bpy.data.images.load(fp);im.pack()
    nd=wood.node_tree.nodes;node=nd.new('ShaderNodeTexImage');node.image=im
    if socket!='Base Color':im.colorspace_settings.name='Non-Color'
    if socket=='Normal':
        normal=nd.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value=.35
        wood.node_tree.links.new(node.outputs['Color'],normal.inputs['Color'])
        wood.node_tree.links.new(normal.outputs['Normal'],nd.get('Principled BSDF').inputs['Normal'])
    else:wood.node_tree.links.new(node.outputs['Color'],nd.get('Principled BSDF').inputs[socket])
def finish(o,name,mat,bevel=0):
    o.name=name;o.data.materials.append(mat)
    if bevel:
        mod=o.modifiers.new('Crafted edge radius','BEVEL');mod.width=bevel;mod.segments=3
        bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=mod.name)
    return o
def box(name,loc,size,mat,bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object
    o.dimensions=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(o,name,mat,bevel)
def cylinder(name,a,b,r,mat,verts=8):
    a,b=Vector(a),Vector(b);d=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=d.length,location=(a+b)/2)
    o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    return finish(o,name,mat)
def sweep(name,pts,w,d,mat):
    vs=[];faces=[]
    for i,p in enumerate(pts):
        t=Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(0,i-1)])
        t.normalize();u=Vector((0,1,0));v=t.cross(u).normalized()
        for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]:
            vs.append(tuple(Vector(p)+a*w/2*u+b*d/2*v))
    faces.append((3,2,1,0))
    for i in range(len(pts)-1):
        for j in range(4):faces.append((i*4+j,i*4+(j+1)%4,(i+1)*4+(j+1)%4,(i+1)*4+j))
    k=(len(pts)-1)*4;faces.append((k,k+1,k+2,k+3))
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],faces);me.update()
    o=bpy.data.objects.new(name,me);scene.collection.objects.link(o);finish(o,name,mat,.025)
    bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(island_margin=.02);bpy.ops.object.mode_set(mode='OBJECT');o.select_set(False)
    return o
def rounded(name,x,y,z,w,d,h,r,mat):
    pts=[]
    for cx,cy,start in [(w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)]:
        for i in range(7):
            a=math.radians(start+i*90/6);pts.append((x+cx+r*math.cos(a),y+cy+r*math.sin(a)))
    n=len(pts);vs=[(a,b,z+t)for t in (0,h)for a,b in pts];fs=[]
    fs.append(tuple(reversed(range(n))));fs.append(tuple(range(n,2*n)))
    fs.extend((i,(i+1)%n,(i+1)%n+n,i+n)for i in range(n))
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update()
    o=bpy.data.objects.new(name,me);scene.collection.objects.link(o);return finish(o,name,mat,.025)
# First production module: 26m wide, 38m long. Open south entrance.
box('Limestone promenade',(0,0,-.12),(26,38,.22),stone,.03)
# Curved primary beams, detailed secondary glulam ceiling and forked supports.
for y in range(-16,20,6):
    pts=[(x,y,8.2+3.0*math.cos(x/13*math.pi/2))for x in np.linspace(-13,13,29)]
    sweep('Curved glulam roof rib',pts,.32,.5,wood)
for x in np.arange(-12.6,13,.9):
    z=8.2+3*math.cos(x/13*math.pi/2)
    box('Roof timber cassette',(float(x),0,z+.25),(.86,38,.12),wood,.014)
for x in [-12,12]:
    for y in [-15,-3,9]:
        box('Structural glulam column',(x,y,3.2),(.45,.5,6.4),wood,.055)
        for dx,dy in [(-3,0),(3,0),(0,-3),(0,3)]:
            ex=max(-12.7,min(12.7,x+dx)); ey=y+dy
            pts=[]
            for t in np.linspace(0,1,10):
                pts.append((x+(ex-x)*t,y+(ey-y)*t,5.5+3.6*t+.4*math.sin(t*math.pi)))
            sweep('Sculpted forked support',pts,.32,.38,wood)
# Glazing wall to the coastal east. Narrow modules share one material.
for y in np.arange(-17.5,19,3):
    box('Bronze glazing mullion',(13,float(y),4.6),(.09,.09,9.2),metal,.01)
for z in [3.3,6.4,9.1]:box('Glazing transom',(13,0,z),(.095,38,.075),metal)
box('Full height coastal glass',(13,0,4.6),(.018,38,9.2),glass)
# Rear open framed ocean portal and western timber screen.
for x in np.arange(-12,13,3):box('Portal timber mullion',(float(x),19,4.6),(.12,.13,9.2),wood,.02)
box('Rear portal glazing',(0,19,4.6),(26,.018,9.2),glass)
for y in np.arange(-18.5,19,.28):box('West acoustic timber batten',(-13,float(y),2.4),(.12,.09,4.8),wood,.015)
# Three pavilion pods. CCW is first and is the interactive acceptance booth.
for i,y in enumerate([-11,-2,7]):
    x=-8.7
    rounded('Rounded supplier fascia',x,y,3.1,6.7,6.7,.85,.7,cream)
    rounded('Supplier limestone plinth',x,y,.01,6.6,6.6,.12,.7,stone)
    box('Timber booth rear',(x-3.1,y,1.6),(.15,6,3.2),wood,.035)
    for dy in [-2.9,2.9]:
        box('Soft edged booth reveal',(x,y+dy,1.55),(6.4,.22,3.1),cream,.09)
        box('Recessed booth lighting',(x,y+dy,3.06),(5.9,.06,.035),glow)
    rounded('CCW curved counter',x+2.5,y,.15,1.1,3.5,1.0,.32,cream)
    rounded('Counter stone top',x+2.5,y,1.17,1.2,3.6,.07,.33,stone)
    for dy in np.arange(-1.4,1.5,.14):
        box('Counter oak fluting',(x+3.06,y+float(dy),.65),(.065,.07,.91),wood,.018)
# Lounge furniture, native planting with custom leaf geometry.
for y in [-9,1,11]:
    rounded('Cream integrated lounge planter',9.7,y,.01,3.0,4.6,.8,.65,cream)
    rounded('Sage lounge sofa',6.5,y,.25,2.0,3.6,.38,.4,sage)
    rounded('Sage back cushion',7.22,y,.58,.5,3.6,.66,.23,sage)
    rounded('Cream coffee table',4.5,y,.02,1.1,1.3,.45,.34,cream)
def tree(x,y,h,seed):
    rng=random.Random(seed)
    cylinder('Eucalyptus trunk',(x,y,0),(x+.22,y,h*.78),.12,bark,9)
    for j in range(7):
        a=j*2.399;start=(x+.1,y,h*.5+j*.025*h)
        end=(x+math.cos(a)*1.4,y+math.sin(a)*1.4,h*.83+rng.random()*.7)
        cylinder('Eucalyptus branch',start,end,.035,bark,6)
        vs=[];fs=[]
        for k in range(250):
            cx=end[0]+rng.uniform(-.8,.8);cy=end[1]+rng.uniform(-.8,.8);cz=end[2]+rng.uniform(-.5,.6)
            az=rng.random()*math.tau;le=rng.uniform(.09,.17);wi=rng.uniform(.025,.045)
            d=Vector((math.cos(az)*le,math.sin(az)*le,-le*.25))
            u=Vector((-math.sin(az)*wi,math.cos(az)*wi,0));c=Vector((cx,cy,cz))
            n=len(vs);vs.extend([tuple(c-d),tuple(c+u),tuple(c+d),tuple(c-u)]);fs.extend([(n,n+1,n+2),(n,n+2,n+3)])
        me=bpy.data.meshes.new('Lanceolate eucalyptus leaves');me.from_pydata(vs,[],fs);me.update()
        o=bpy.data.objects.new('Native eucalyptus canopy',me);scene.collection.objects.link(o);finish(o,o.name,leaf)
for i,y in enumerate([-9,1,11]):tree(9.7,y,4.2,47+i)
for i,y in enumerate(range(-20,31,7)):tree(16+i%2*3,y,8,70+i)
# True modelled coastal environment: beach, sea, gently contoured headlands.
box('Coastal beach',(24,6,-.21),(22,100,.2),sand)
box('Ocean horizon',(100,40,-.3),(140,160,.08),sea)
for k in range(3):
    vs=[];fs=[]
    for iy in range(16):
        for ix in range(22):
            x=32+ix*4;y=70+k*22+iy*3
            z=(5+k*3)*max(0,math.sin(ix/21*math.pi))*max(0,math.sin(iy/15*math.pi)) + .7*math.sin(ix*.7+iy*.4)
            vs.append((x,y,z))
    for iy in range(15):
        for ix in range(21):
            n=iy*22+ix;fs.extend([(n,n+1,n+23),(n,n+23,n+22)])
    me=bpy.data.meshes.new('Coastal terrain');me.from_pydata(vs,[],fs);me.update()
    o=bpy.data.objects.new('Australian coastal headland',me);scene.collection.objects.link(o);finish(o,o.name,land)
def label(txt,loc,size,mat,rotation=(math.pi/2,0,math.pi/2)):
    cu=bpy.data.curves.new('Original wayfinding','FONT');cu.body=txt;cu.size=size;cu.align_x='CENTER';cu.align_y='CENTER';cu.extrude=.001
    o=bpy.data.objects.new(txt,cu);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=rotation;o.data.materials.append(mat)
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o.select_set(False)
label('CARPET CLEANERS\nWAREHOUSE',(-5.31,-11,3.51),.32,forest)
label('CARSI',(-5.31,-2,3.52),.5,forest)
label('RESTOREASSIST',(-5.31,7,3.52),.34,forest)
box('Forest suspended wayfinding',(0,3,6.2),(5.1,.1,1.45),forest,.12)
label('SUPPLIER BOULEVARD\nTRAINING  /  NETWORKING',(0,2.93,6.2),.28,white,(math.pi/2,0,0))
# Master has physical daylight for subsequent art and lighting bake work.
world=bpy.data.worlds.new('Australian daylight');scene.world=world;world.use_nodes=True
nd=world.node_tree.nodes;sk=nd.new('ShaderNodeTexSky');sk.sky_type='NISHITA';sk.sun_elevation=math.radians(32);sk.sun_rotation=math.radians(118)
world.node_tree.links.new(sk.outputs['Color'],nd.get('Background').inputs['Color']);nd.get('Background').inputs['Strength'].default_value=.25
bpy.ops.object.light_add(type='SUN',location=(20,-15,18));sun=bpy.context.object;sun.name='Coastal afternoon daylight';sun.data.energy=2.2;sun.data.angle=.055;sun.rotation_euler=(.6,-.5,-.8)
for y in [-12,0,12]:
    bpy.ops.object.light_add(type='AREA',location=(0,y,7));o=bpy.context.object;o.data.energy=650;o.data.shape='DISK';o.data.size=9
bpy.ops.object.camera_add(location=(1,-17,1.7));cam=bpy.context.object;cam.rotation_euler=(Vector((0,8,3.5))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=20;scene.camera=cam
scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=True
scene.render.resolution_x=1280;scene.render.resolution_y=800;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
# Save editable master before combining render meshes for the delivery asset.
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'coastal-pavilion-master.blend'))
# Merge static meshes by material: only a bounded number of submissions in web runtime.
for mat in list(bpy.data.materials):
    obs=[o for o in scene.objects if o.type=='MESH' and len(o.data.materials)==1 and o.data.materials[0]==mat]
    if not obs:continue
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join()
    obs[0].name='Coastal / '+mat.name
bpy.ops.object.select_all(action='DESELECT')
for o in scene.objects:
    if o.type=='MESH':o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'coastal-pavilion.glb'),export_format='GLB',use_selection=True,export_apply=True,export_cameras=False,export_lights=False,export_extras=True)
tri=sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in scene.objects if o.type=='MESH')
manifest={'status':'authored architecture module; visual acceptance and full Expo integration pending','author':'Original project geometry authored for Phill McGurk / NRPG TradeHall','generator':'Blender 4.5.9','units':'metres','triangles':tri,'mesh_groups':len([o for o in scene.objects if o.type=='MESH']),'textures':['cc0/oak_veneer_01_diffuse.jpg','cc0/oak_veneer_01_rough.jpg','cc0/oak_veneer_01_nor_gl.jpg','limestone.png'],'reference':'NRPG Australian Coastal Trade Pavilion.png','excluded':['payments','unpaid real vendor identities','third party art assets'],'anchors':{'arrival':[1,1.7,17],'ccw':[-3.6,1.7,11],'promenade':[0,1.7,0]},'lighting':'Physical master daylight; web lighting not yet baked'}
with open(os.path.join(OUT,'manifest.json'),'w')as f:json.dump(manifest,f,indent=2)
print('COASTAL_EXPORT',json.dumps(manifest),flush=True)
scene.render.filepath=os.path.join(OUT,'architecture-review.png')
if '--render-review' in sys.argv:bpy.ops.render.render(write_still=True)
