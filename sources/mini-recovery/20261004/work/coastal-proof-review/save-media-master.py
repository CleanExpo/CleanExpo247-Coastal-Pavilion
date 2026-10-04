import bpy,json,hashlib
from pathlib import Path
r=Path('/Users/phill-mac/Documents/Codex/Coastal-Assistance-20261003/work/coastal-proof-review');d=r/'depth-pass'
bpy.ops.wm.open_mainfile(filepath=str(d/'coastal-depth.blend'),use_scripts=False)
before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(d/'pavilion-surroundings-media.glb'))
added=[o for o in bpy.data.objects if o not in before]
for o in added:
 if o.type=='MESH':o['depthExterior']=True;o['sourceAsset']='Original owned pavilion media and surroundings'
tri=sum(sum(len(p.vertices)-2 for p in o.data.polygons)for o in bpy.context.scene.objects if o.type=='MESH')
assert tri<=250000,tri
for im in bpy.data.images:
 if im.source=='FILE':im.pack()
p=d/'coastal-media-surroundings.blend';bpy.ops.wm.save_as_mainfile(filepath=str(p))
receipt={'scope':'Isolated editable depth scene plus original poster/surroundings supplement; not promoted or visually accepted','triangles':tri,'addedObjects':len(added),'master':{'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()},'supplementSha256':hashlib.sha256((d/'pavilion-surroundings-media.glb').read_bytes()).hexdigest(),'artwork':'Original editorial canvas artwork, owned NRPG/CARSI wordmarks and clearly labelled original sponsor previews'}
(d/'media-master-receipt.json').write_text(json.dumps(receipt,indent=2));print(json.dumps(receipt),flush=True)
