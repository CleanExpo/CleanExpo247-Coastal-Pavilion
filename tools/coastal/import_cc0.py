"""Download a bounded, verified CC0 material set for the Coastal Pavilion."""
import os,json,urllib.request,hashlib,datetime
ROOT=os.path.join(os.path.expanduser('~'),'CleanExpo247-coastal-assets-20261003')
OUT=os.path.join(ROOT,'models','coastal','cc0');os.makedirs(OUT,exist_ok=True)
def fetch(url):
    if not url.startswith(('https://api.polyhaven.com/','https://dl.polyhaven.org/')):raise ValueError('Unexpected asset host')
    req=urllib.request.Request(url,headers={'User-Agent':'NRPG-TradeHall-asset-import/1.0'})
    with urllib.request.urlopen(req,timeout=45)as response:return response.read(3000000)
d=json.loads(fetch('https://api.polyhaven.com/files/oak_veneer_01'))
records=[]
for channel in ['Diffuse','Rough','nor_gl']:
    item=d[channel]['1k']['jpg']
    if item['size']>2500000:raise ValueError('Asset budget exceeded')
    data=fetch(item['url'])
    if len(data)!=item['size']or hashlib.md5(data).hexdigest()!=item['md5']:raise ValueError('Asset checksum/size failed')
    fn='oak_veneer_01_'+channel.lower()+'.jpg'
    with open(os.path.join(OUT,fn),'wb')as f:f.write(data)
    records.append({'file':fn,'source':item['url'],'size':len(data),'sha256':hashlib.sha256(data).hexdigest()})
manifest={'asset':'Oak Veneer 01','publisher':'Poly Haven','page':'https://polyhaven.com/a/oak_veneer_01','licence':'CC0-1.0','licence_source':'https://polyhaven.com/license','downloaded':datetime.datetime.now(datetime.timezone.utc).isoformat(),'maps':records,'usage':'Original Coastal Pavilion glulam surfaces. No runtime asset API.'}
with open(os.path.join(OUT,'provenance.json'),'w')as f:json.dump(manifest,f,indent=2)
print('CC0_MAPS_VERIFIED',len(records),sum(r['size']for r in records))
