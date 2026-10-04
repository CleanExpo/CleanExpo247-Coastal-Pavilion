# Fourth authored pass: replace five measured primitive objects with reviewed furniture.
# Executed in complete_pavilion.py's builder namespace, before the editable master save.
import hashlib
from mathutils import Matrix, Vector
kit_path=Path(OUT)/'coastal-booth-kit.blend'
kit_sha='c6d0fac1f4d078d67b5c554ae91705137f57af20120762c112012a1fc533bb77'
if not kit_path.is_file() or hashlib.sha256(kit_path.read_bytes()).hexdigest()!=kit_sha:
    raise RuntimeError('Reviewed original furniture source missing or hash changed')
def measured_bounds(obj):
    points=[obj.matrix_world@v.co for v in obj.data.vertices]
    return [[min(p[i] for p in points) for i in range(3)],[max(p[i] for p in points) for i in range(3)]]
expected_removals={
 'Coastal lounge entry bench':('Sage upholstery',[7.2,-11.25,.22],[9.8,-6.75,.64]),
 'Coastal lounge tailored back':('Sage upholstery',[9.23,-11.15,.65],[9.63,-6.85,1.4]),
 'Coastal lounge limestone table':('Honed limestone',[5.175,-9.8,.03],[6.425,-8.2,.48]),
 'Networking sofa.001':('Sage upholstery',[9.25,54.4,.25],[10.75,57.6,.65]),
 'Networking back.001':('Sage upholstery',[10.3,54.4,.65],[10.7,57.6,1.35])
}
removals=[]
for name,(material,low,high) in expected_removals.items():
    obj=scene.objects.get(name)
    if obj is None or obj.type!='MESH':
        raise RuntimeError('Required old furniture missing: '+name)
    obj.data.calc_loop_triangles()
    actual=measured_bounds(obj)
    if len(obj.data.loop_triangles)!=444 or [m.name for m in obj.data.materials]!=[material]:
        raise RuntimeError('Old furniture geometry/material differs: '+name)
    if any(abs(actual[k][i]-[low,high][k][i])>.002 for k in range(2) for i in range(3)):
        raise RuntimeError('Old furniture placement differs: '+name)
    removals.append({'name':name,'boundsBlenderXYZ':actual,'triangles':444})
# Validate every removal before mutating the scene.
for name in expected_removals:
    bpy.data.objects.remove(scene.objects[name],do_unlink=True)
wanted=['CoastalKit_DisplayShelf','CoastalKit_LoungeChair_A','CoastalKit_LoungeChair_B','CoastalKit_SideTable']
with bpy.data.libraries.load(str(kit_path),link=False) as (available,loaded):
    if not set(wanted).issubset(available.objects):
        raise RuntimeError('Reviewed kit does not contain required furniture')
    loaded.objects=list(wanted)  # Blender replaces this list with Object IDs on exit.
sources={obj.name:obj for obj in loaded.objects if obj is not None}
expected_triangles={'CoastalKit_DisplayShelf':316,'CoastalKit_LoungeChair_A':2488,'CoastalKit_LoungeChair_B':2488,'CoastalKit_SideTable':452}
source_world={}
def stored_world(obj,stack=None):
    # Unlinked library objects have no evaluated dependency-graph matrix_world.
    # These reviewed objects have ordinary object parenting and no constraints/drivers.
    stack=set() if stack is None else stack
    if obj.as_pointer() in stack:raise RuntimeError('Cyclic furniture parent hierarchy')
    if len(obj.constraints) or obj.animation_data is not None:
        raise RuntimeError('Furniture requires an evaluated animation/constraint graph: '+obj.name)
    if obj.parent is None:return obj.matrix_basis.copy()
    if obj.parent_type!='OBJECT':raise RuntimeError('Unsupported furniture parent type')
    return stored_world(obj.parent,stack|{obj.as_pointer()})@obj.matrix_parent_inverse@obj.matrix_basis
for name in wanted:
    obj=sources[name]
    obj.data.calc_loop_triangles()
    if len(obj.data.loop_triangles)!=expected_triangles[name]:
        raise RuntimeError('Reviewed furniture topology differs: '+name)
    source_world[name]=stored_world(obj)
instances=[]
def placement(x,z,pivot_x,pivot_z,yaw=math.pi/2):
    # glTF (x,y,z) maps to Blender (x,-z,y); glTF yaw maps to Blender Z rotation.
    return Matrix.Translation((x,-z,0))@Matrix.Rotation(yaw,4,'Z')@Matrix.Translation((-pivot_x,pivot_z,0))
def add_piece(source_name,label,transform):
    source=sources[source_name]
    obj=source.copy()
    obj.data=source.data.copy()
    obj.parent=None
    obj.name='Coastal furnishings '+label
    obj.matrix_world=transform@source_world[source_name]
    scene.collection.objects.link(obj)
    obj['furniture_source']='Original project Coastal kit, reviewed 3 October 2026'
    scene.view_layers[0].update()
    obj.data.calc_loop_triangles()
    low,high=measured_bounds(obj)
    instances.append({'name':obj.name,'sourceObject':source_name,'triangles':len(obj.data.loop_triangles),'materials':[m.name for m in obj.data.materials],'boundsGLTF':{'min':[low[0],low[2],-high[1]],'max':[high[0],high[2],-low[1]]}})
for label,x,z in [('foreground',8.5,9),('networking',10,-56)]:
    transform=placement(x,z,1.55325186252594,.9660799503326416,-math.pi/2)
    for source_name,suffix in [('CoastalKit_LoungeChair_A','chair A'),('CoastalKit_LoungeChair_B','chair B'),('CoastalKit_SideTable','side table')]:
        add_piece(source_name,label+' '+suffix,transform)
add_piece('CoastalKit_DisplayShelf','RestoreAssist display shelf',placement(-12.55,-8.1,-1.44674813747406,-1.3839199542999268))
expected_instance_bounds={
 'Coastal furnishings foreground chair A':([7.929097,0,7.821678],[8.788928,.858855,8.679261]),
 'Coastal furnishings foreground chair B':([7.929097,0,9.320739],[8.788928,.858855,10.178322]),
 'Coastal furnishings foreground side table':([8.25,0,8.75],[8.75,.5,9.25]),
 'Coastal furnishings networking chair A':([9.429097,0,-57.178322],[10.288928,.858855,-56.320739]),
 'Coastal furnishings networking chair B':([9.429097,0,-55.679261],[10.288928,.858855,-54.821678]),
 'Coastal furnishings networking side table':([9.75,0,-56.25],[10.25,.5,-55.75]),
 'Coastal furnishings RestoreAssist display shelf':([-12.725,0,-9.4],[-12.375,2.1,-6.8])
}
if {v['name'] for v in instances}!=set(expected_instance_bounds):
    raise RuntimeError('Furniture instance identity/count differs')
for instance in instances:
    low,high=expected_instance_bounds[instance['name']]
    actual=instance['boundsGLTF']
    if any(abs(actual[key][i]-expected[i])>.002 for key,expected in [('min',low),('max',high)] for i in range(3)):
        raise RuntimeError('Furniture world placement differs before master save: '+instance['name'])
for obj in scene.objects:
    if obj.type=='MESH':obj.data.calc_loop_triangles()
triangles=sum(len(obj.data.loop_triangles) for obj in scene.objects if obj.type=='MESH')
if triangles>250000:
    raise RuntimeError('Furnished architecture exceeds 250k triangle ceiling: '+str(triangles))
proof={'sourceBlendSha256':kit_sha,'source':'Original project Coastal furniture kit','scope':'Two chair/table pods and one RestoreAssist rear shelf; approved identities and counters preserved','removed':removals,'added':instances,'removedTriangles':2220,'addedTriangles':11172,'architectureTriangles':triangles,'collisionPaddingMetres':.25}
(Path(OUT)/'furniture-placement-proof.json').write_text(json.dumps(proof,indent=2),encoding='utf-8')
print('COASTAL_FURNITURE_PASS',json.dumps(proof),flush=True)

