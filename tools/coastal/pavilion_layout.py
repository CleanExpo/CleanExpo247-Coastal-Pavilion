# Reference-led architecture pass, after the original authored polish.
# Preserve booth identities and dimensions; replace the speculative curved vault.
remove=('Continuous curved oak roof','Curved glulam roof rib','Learning wing curved rib','Sculpted forked support','Learning forked support')
floors=('Limestone promenade','Learning promenade','Arrival terrace')
theatre=('Learning screen rear','Learning fascia','Inset screen','Theatre seat','Theatre back','Theatre tailored seat cushion','Theatre tailored back pad','DEMO THEATRE')
lounge=('Sage lounge sofa','Sage back cushion','Cream coffee table','Cream integrated lounge planter')
for o in list(scene.objects):
    if o.type!='MESH':continue
    corners=[o.matrix_world@Vector(c)for c in o.bound_box]
    cx=sum(c.x for c in corners)/8;cy=sum(c.y for c in corners)/8
    if o.name.startswith(remove)or(o.name.startswith(theatre)and abs(cy-8)<4):bpy.data.objects.remove(o,do_unlink=True);continue
    if o.name.startswith(lounge)and (abs(cy+9)<.1 or abs(cy-1)<.1 or abs(cy-11)<.1):bpy.data.objects.remove(o,do_unlink=True);continue
    if o.name.startswith(('Native eucalyptus canopy','Eucalyptus trunk','Eucalyptus branch'))and 7<cx<12 and -.5<cy<15:bpy.data.objects.remove(o,do_unlink=True);continue
    if o.name in floors:o.scale.x*=32/26;continue
    if o.name.startswith(('Structural glulam column','Learning wing column')):o.location.x+=3 if cx>0 else -3
    elif o.name.startswith(('Bronze glazing mullion','Glazing transom','Full height coastal glass','Learning coastal mullion','Learning coastal glass')):o.location.x+=3
    elif o.name.startswith('West acoustic timber batten'):o.location.x-=3
    elif cx>13:o.location.x+=3
    elif cx<-4:o.location.x-=2
    elif cx>4:o.location.x+=2
    if o.name.startswith(('Rounded supplier fascia','Learning resource pod','Original preview pod')):o.location.z+=.45
    if o.name.startswith(('CARPET CLEANERS','CARSI','RESTOREASSIST','BRII','IAQ MAGAZINE','TIDELINE STUDIO')):o.location.z+=.45
# Angular pitched canopy with longitudinal clerestory openings.
def roof_z(x):return 12.0-(12.0-9.15)*abs(x+3)/(13 if x<-3 else 19)
for left,right in [(-16,-6),(-5.3,.2),(.9,8),(8.7,16)]:
    xs=sorted(set([left,right]+([-3]if left<-3<right else [])))
    vs=[];fs=[]
    for x in xs:vs.extend([(x,-19,roof_z(x)),(x,65,roof_z(x))])
    for i in range(len(xs)-1):n=i*2;fs.append((n,n+1,n+3,n+2))
    me=bpy.data.meshes.new('Pitched oak roof deck');me.from_pydata(vs,[],fs);me.update()
    uv=me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for k in p.loop_indices:
            c=me.vertices[me.loops[k].vertex_index].co;uv.data[k].uv=(c.x/4,c.y/4)
    o=bpy.data.objects.new('Coastal pitched roof deck',me);scene.collection.objects.link(o);finish(o,o.name,wood)
    solid=o.modifiers.new('Timber deck thickness','SOLIDIFY');solid.thickness=.14
    bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=solid.name)
for y in [-15,-3,9,21,33,45,57]:
    sweep('Coastal pitched glulam rafter',[(-16,y,roof_z(-16)-.24),(-3,y,11.76),(16,y,roof_z(16)-.24)],.3,.46,wood)
    for x in [-15,15]:
        for dx in [-1,2]:
            ex=max(-16,min(16,x+dx));ez=roof_z(ex)-.28
            sweep('Coastal diagonal roof support',[(x,y,6.1),(x+(ex-x)*.5,y,7.65),(ex,y,ez)],.26,.34,wood)
for y in [-12,24,54]:
    sweep('Long diagonal Coastal glulam', [(-15,y,5.9),(-9,y+3,9.1),(-5,y+4.5,11.46)],.36,.5,wood)
# A large circular learning theatre occupies the right middle foreground.
tx,ty,r=10.7,8,5.3
def ring(name,inner,outer,z0,z1,start,end,mat,steps=56):
    vs=[];fs=[]
    for i in range(steps+1):
        a=math.radians(start+(end-start)*i/steps)
        for radius,z in [(inner,z0),(outer,z0),(inner,z1),(outer,z1)]:
            vs.append((tx+radius*math.cos(a),ty+radius*math.sin(a),z))
    for i in range(steps):
        n=i*4
        fs.extend([(n,n+4,n+6,n+2),(n+1,n+3,n+7,n+5),(n+2,n+6,n+7,n+3),(n,n+1,n+5,n+4)])
    fs.extend([(0,2,3,1),(steps*4,steps*4+1,steps*4+3,steps*4+2)])
    fs=[tuple(reversed(f))for f in fs]
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update()
    uv=me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for k in p.loop_indices:
            c=me.vertices[me.loops[k].vertex_index].co;uv.data[k].uv=(c.y/2,c.z/2)
    o=bpy.data.objects.new(name,me);scene.collection.objects.link(o);finish(o,name,mat)
    return o
ring('Curved theatre timber envelope',r,r+.2,.05,5.15,-40,130,wood)
ring('Curved theatre cream fascia',r-.25,r+.28,5.15,6.1,-180,180,cream)
ring('Curved theatre oak crown',r-.22,r+.3,6.1,6.7,-180,180,wood)
ring('Theatre fascia recessed warm light',r-.26,r-.20,5.13,5.17,-180,180,glow)
for a in [145,215]:
    rad=math.radians(a);x=tx+r*math.cos(rad);y=ty+r*math.sin(rad)
    cylinder('Theatre entrance bronze post',(x,y,.03),(x,y,5.16),.055,metal,10)
label('LEARNING THEATRE',(tx,ty-r-.32,5.72),.48,forest,(math.pi/2,0,0))
box('Theatre acoustic rear',(15.2,ty,2.4),(.12,8.6,4.8),forest,.035)
for x in [7.4,9,10.6,12.2]:
    for dy in [-3,-1,1,3]:
        rounded('Curved theatre upholstered seat',x,ty+dy,.28,.86,.86,.4,.19,sage)
        rounded('Curved theatre upholstered back',x-.3,ty+dy,.66,.2,.86,.72,.07,sage)
# Foreground lounge: rounded cream perimeter, tailored seating and lit planter.
lx,ly=8.5,-9
rounded('Coastal lounge entry bench',lx,ly,.22,2.6,4.5,.42,.75,sage)
rounded('Coastal lounge tailored back',lx+.93,ly,.65,.4,4.3,.75,.18,sage)
rounded('Coastal lounge limestone table',lx-2.7,ly,.03,1.25,1.6,.45,.52,stone)
rounded('Coastal lounge native trough',lx+3.1,ly,.02,2.6,5.2,.8,.75,cream)
rounded('Coastal lounge warm light recess',lx+3.1,ly,.075,2.62,5.22,.035,.75,glow)
for j in range(14):grass(lx+3.1+(j%2-.5)*.8,ly+(j//2-3)*.6,.84,3100+j)
# Fitted owned-booth screens and warm lighting. Content is assigned in the visitor runtime.
for y in [-11,-2,7,25,34,45]:
    box('Owned booth framed screen',(-13.37,y,2.1),(.045,2.6,1.55),forest,.025)
    box('Owned booth warm ceiling reveal',(-10.7,y,3.0),(5.4,4.7,.025),glow)
# Geometry limit checked before saving a new master.
for o in scene.objects:
    if o.type=='MESH':o.data.calc_loop_triangles()
total=sum(len(o.data.loop_triangles)for o in scene.objects if o.type=='MESH')
if total>250000:raise RuntimeError('Reference pass exceeds architecture budget: '+str(total))
print('COASTAL_REFERENCE_LAYOUT',total,flush=True)

