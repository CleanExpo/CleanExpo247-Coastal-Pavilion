# Original deterministic art pass, executed in the authored builder namespace.
# All additions share existing materials and keep the delivery batch count bounded.
for o in list(scene.objects):
    if o.name.startswith(('Roof timber cassette','Continuous oak roof lining')):
        bpy.data.objects.remove(o,do_unlink=True)
# Connected curved shell eliminates gaps between stepped horizontal boards.
vs=[];fs=[]
for x in np.linspace(-13,13,65):
    z=8.2+3*math.cos(x/13*math.pi/2)+.26
    vs.extend([(float(x),-19,z),(float(x),65,z),(float(x),-19,z+.12),(float(x),65,z+.12)])
for i in range(64):
    n=i*4;fs.extend([(n,n+4,n+5,n+1),(n+2,n+3,n+7,n+6),(n,n+2,n+6,n+4),(n+1,n+5,n+7,n+3)])
fs.extend([(0,1,3,2),(256,258,259,257)])
fs=[tuple(reversed(face))for face in fs]
me=bpy.data.meshes.new('Continuous curved roof shell');me.from_pydata(vs,[],fs);me.update()
uv=me.uv_layers.new(name='UVMap')
for p in me.polygons:
    for i in p.loop_indices:
        co=me.vertices[me.loops[i].vertex_index].co;uv.data[i].uv=(co.x/4,co.y/4)
o=bpy.data.objects.new('Continuous curved oak roof',me);scene.collection.objects.link(o);finish(o,o.name,wood)
# Dune surface extends alongside the full learning promenade.
vs=[];fs=[]
for iy in range(55):
    y=-28+iy*2
    for ix in range(13):
        x=14+ix*1.55
        ridge=math.exp(-((x-19)/3.6)**2)
        z=-.15+1.1*ridge*(.8+.2*math.sin(y*.12))+.055*math.sin(x*.8+y*.21)
        vs.append((x,y,z))
for iy in range(54):
    for ix in range(12):
        n=iy*13+ix;fs.extend([(n,n+1,n+14),(n,n+14,n+13)])
me=bpy.data.meshes.new('Sculpted sand dune');me.from_pydata(vs,[],fs);me.update()
o=bpy.data.objects.new('Coastal dune berm',me);scene.collection.objects.link(o);finish(o,o.name,sand)
for p in me.polygons:p.use_smooth=True
# Thin irregular surf edge; original geometry, no photographic background.
for k in range(3):
    vs=[];fs=[]
    for i in range(81):
        y=-35+i*1.6;x=34+k*2+.65*math.sin(y*.09+k)
        vs.extend([(x,y,-.225+k*.008),(x+.12+.12*math.sin(y*.14)**2,y,-.225+k*.008)])
    fs.extend((i*2,i*2+1,i*2+3,i*2+2)for i in range(80))
    me=bpy.data.meshes.new('Surf edge');me.from_pydata(vs,[],fs);me.update()
    o=bpy.data.objects.new('Coastal surf edge',me);scene.collection.objects.link(o);finish(o,o.name,white)
# Dense native grass clumps use folded blades rather than cylinder sticks.
def grass(x,y,z,seed,count=20):
    rng=random.Random(seed);vs=[];fs=[]
    for j in range(count):
        a=rng.random()*math.tau;r=rng.uniform(.02,.24)
        c=Vector((x+math.cos(a)*r,y+math.sin(a)*r,z))
        d=Vector((math.cos(a),math.sin(a),0));u=Vector((-math.sin(a),math.cos(a),0))
        h=rng.uniform(.28,.73);bend=rng.uniform(.18,.43);w=rng.uniform(.009,.023)
        mid=c+d*bend*.35+Vector((0,0,h*.62));tip=c+d*bend+Vector((0,0,h))
        n=len(vs);vs.extend([tuple(c-u*w),tuple(c+u*w),tuple(mid-u*w*.6),tuple(mid+u*w*.6),tuple(tip)])
        fs.extend([(n,n+1,n+3),(n,n+3,n+2),(n+2,n+3,n+4)])
    me=bpy.data.meshes.new('Folded native grass blades');me.from_pydata(vs,[],fs);me.update()
    o=bpy.data.objects.new('Native grass planting',me);scene.collection.objects.link(o);finish(o,o.name,leaf)
for i,y in enumerate(range(-22,72,3)):
    x=18+1.3*math.sin(y*.19);ridge=math.exp(-((x-19)/3.6)**2)
    z=-.15+1.1*ridge*(.8+.2*math.sin(y*.12))+.055*math.sin(x*.8+y*.21)
    grass(x,y,z,180+i);grass(x+1,y+.7,z-.1,280+i)
for y in [-15,17,58,-9,1,11]:
    cx=4.5 if y in [-15,17,58]else 9.7
    for j in range(8):grass(cx+(j%2-.5)*.75,y+(j//2-1.5)*.65,.82,400+j+int(y)*10)
# Curved seat cushions add seams and a softer profile to the learning bays.
for y in [8,25,36,47]:
    for cy in [-1.75,0,1.75]:
        for x in [5.5,7]:
            rounded('Theatre tailored seat cushion',x,y+cy,.7,.76,.76,.09,.17,sage)
            rounded('Theatre tailored back pad',x+.21,y+cy,.87,.14,.73,.31,.06,sage)
# A gently rippled water surface gives reflected daylight a coastal scale.
for o in list(scene.objects):
    if o.name.startswith('Coastal beach'):
        o.dimensions.y=120;o.location.y=20
    if o.name.startswith('Australian coastal headland'):
        for p in o.data.polygons:p.use_smooth=True
    if o.name.startswith('Ocean horizon'):bpy.data.objects.remove(o,do_unlink=True)
vs=[];fs=[]
for iy in range(33):
    for ix in range(33):
        x=34+ix*4.4;y=-45+iy*5.2
        vs.append((x,y,-.31+.018*math.sin(x*1.8+y*.18)+.015*math.sin(y*.7)))
for iy in range(32):
    for ix in range(32):
        n=iy*33+ix;fs.extend([(n,n+1,n+34),(n,n+34,n+33)])
me=bpy.data.meshes.new('Quiet coastal water');me.from_pydata(vs,[],fs);me.update()
o=bpy.data.objects.new('Ocean horizon',me);scene.collection.objects.link(o);finish(o,o.name,sea)
for p in me.polygons:p.use_smooth=True
tri=sum(sum(len(p.vertices)-2 for p in o.data.polygons)for o in scene.objects if o.type=='MESH')
if tri>250000 and not globals().get('_deferFinalGeometryBudget',False):raise RuntimeError(f'Architecture budget exceeded before saving: {tri}')
print('COASTAL_ART_PASS',tri,flush=True)
