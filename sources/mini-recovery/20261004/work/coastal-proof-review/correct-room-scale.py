from pathlib import Path
p=Path('/Users/phill-mac/Documents/Codex/Coastal-Assistance-20261003/work/coastal-proof-review/www/hazard-room.mjs')
s=p.read_text()
s=s.replace("for(let i=0;i<12;i++)box([-3.1+i*.56,.015,0],[.008,.006,6.2],metal);","const grout=new THREE.MeshStandardMaterial({color:'#b8b0a1',roughness:1});for(let i=0;i<12;i++)box([-3.1+i*.56,.015,0],[.003,.003,6.2],grout);\n// The damaged panel belongs to a continuous room ceiling.\nfor(const [position,size]of [[[-2.4,3.13,0],[2.2,.08,6.3]],[[2.5,3.13,0],[2,.08,6.3]],[[.1,3.13,-2.6],[2.8,.08,1.1]],[[.1,3.13,1.8],[2.8,.08,2.7]]])box(position,size,plaster);\nconst windowFill=new THREE.PointLight('#f5e9d2',45,12,2);windowFill.position.set(0,2.8,3.8);scene.add(windowFill);")
s=s.replace("64,.035,8,false","64,.0125,8,false").replace("[.18,.09,.12],metal,'trip'","[.12,.045,.06],metal,'trip'")
p.write_text(s)
print('Ceiling connected to shell; cable and floor-joint scale corrected.')
