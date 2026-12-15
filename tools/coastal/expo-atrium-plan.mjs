// Coastal Atrium floor plan: one owner for where things are and where visitors may walk.
// The atrium is a round arrival room joined to the Pavilion's north glazing (z=19).
// Angles are measured in the x/z plane from +x towards +z: 0.5π faces the sea (+z),
// 1.5π faces back into the hall (-z). Plain numbers only, so the browser scene and the
// node tests read the same plan.
const PI=Math.PI,TAU=PI*2;
const plan={
 cx:.6,cz:32,r:12,h:8,skylight:4.4,
 opening:[1.36*PI,1.64*PI],
 glazing:[.18*PI,.82*PI],
 plinth:{r:2.3},
 shops:[{a0:.86*PI,a1:1.0*PI,icon:'tool'},{a0:1.02*PI,a1:1.16*PI,icon:'book'},{a0:1.18*PI,a1:1.32*PI,icon:'tool'}],
 shopPlinthRadius:9,
 lounge:[1.68*PI,2.14*PI],
 planters:[{r0:7.4,r1:8.6,a0:.26*PI,a1:.38*PI},{r0:7.4,r1:8.6,a0:.62*PI,a1:.74*PI}],
 arrival:[.6,1.7,23.2],
 // Brass floor paths from the entry: radius/angle of the bend and the medallion at the end.
 routes:[{bend:[4.4,1.3*PI],to:[6.6,1.09*PI],icon:'tool'},{bend:[4.4,1.7*PI],to:[6.6,1.91*PI],icon:'chat'},{bend:[7.2,1.0*PI],to:[6.2,.5*PI],icon:'view'}],
 routeEntry:[10.6,1.5*PI],
 // The model's own coast runs along x>16; this extends it around the north of the atrium.
 coast:{beach:{x0:-160,x1:40,z0:19,z1:64},surfZ:63,sea:{x0:-700,x1:700,z0:44,z1:760},seaY:-.32,fogFar:230,
  // The model's own Coral sea (x 37 to 178, up to z 45, y -0.3); the new sea must overlap it, just below it.
  modelSea:{x0:37,x1:177.8,z1:45,y:-.3},
  headlands:[{x:-80,z:185,w:150,d:60,h:13},{x:105,z:195,w:190,d:70,h:18},{x:-160,z:130,w:90,d:50,h:8}]},
 arrivalYaw:PI
};
export function atriumPolar(radius,angle){return {x:plan.cx+Math.cos(angle)*radius,z:plan.cz+Math.sin(angle)*radius}}
const norm=a=>((a%TAU)+TAU)%TAU;
export function angleWithin(a,a0,a1){a=norm(a);const s=norm(a0),span=a1-a0;return norm(a-s)<=span}
// Covered link from the Pavilion glazing (z 18.6) to the opening edge, with a solid wall each side.
{const edge=atriumPolar(plan.r,plan.opening[0]);plan.link=Object.freeze({halfWidth:Math.abs(plan.cx-edge.x),z0:18.6,z1:edge.z+.6,wall:.3})}
plan.loungeTables=Object.freeze([1.78,1.94,.06].map(f=>Object.freeze(atriumPolar(plan.r-3.4,f*PI))));
export const ATRIUM=Object.freeze(plan);
const loungeTables=ATRIUM.loungeTables;

// true = blocked, false = open atrium floor, null = not inside the atrium (use the hall rules).
export function atriumBlocked(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return true;
 const {halfWidth,z0,z1,wall}=ATRIUM.link,side=Math.abs(Math.abs(x-ATRIUM.cx)-halfWidth);
 // Each link wall plus the walker's own clearance (0.35 m) is solid, inside or outside the circle.
 if(z>=z0&&z<=z1&&side<wall/2+.35)return true;
 const {cx,cz,r}=ATRIUM,dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);
 if(d>=r)return null;
 const a=Math.atan2(dz,dx);
 if(d>=r-1.1)return !angleWithin(a,...ATRIUM.opening);
 if(d<ATRIUM.plinth.r+.5)return true;
 for(const s of ATRIUM.shops){const p=atriumPolar(ATRIUM.shopPlinthRadius,(s.a0+s.a1)/2);if(Math.hypot(x-p.x,z-p.z)<1.25)return true}
 for(const t of loungeTables)if(Math.hypot(x-t.x,z-t.z)<1.75)return true;
 for(const p of ATRIUM.planters)if(d>p.r0-.2&&d<p.r1+.2&&angleWithin(a,p.a0,p.a1))return true;
 return false;
}
