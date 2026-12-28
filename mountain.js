import * as T from './three.module.js'
import {surface} from './gondor.js'
const blend=T.MathUtils.smoothstep
// The lateral spurs of Mindolluin spread out behind the concentric streets.
// Keep the hall's shelf intact. Elevation is shared by the rocks, vegetation and camera.
export function mindolluin(x,z,noise,variation){
 const r=Math.hypot(x,z), n=noise(x,z)
 const slope=-z-.55*Math.abs(x)-3.4
 const edge=blend(slope,0,20)
 const fold=noise(x*1.35+z*.34,z*.6)
 const valley=variation(x*.036,z*.017)
 const main= Math.max(0,Math.min(slope,20))*2.72+
  Math.max(0,slope-20)*.77
 const escarpment=main*(1+edge*(.23*fold+.16*valley))+
   edge*(1.9*noise(x*5,z*3)+noise(x*12,z*5))
 // Mindolluin rises behind the citadel and joins a high, broken ridge
 // to the west. There is no enclosing rim on the Pelennor side.
 const side=(1-blend(z,-66,10))*blend(r,48,119)*
   (32+15*n+10*fold+4*noise(x*3,z))
 const knoll=blend(r,60,104)*(5.2+3.3*n+1.6*fold+.4*noise(x*3,z*3))*
   (1-blend(z,45,95)*(1-blend(Math.abs(x),10,41)))
 const saddle=blend(-z,8,17)*(1-blend(Math.abs(x),7,18))
 const face=Math.min(escarpment,39+saddle*9+Math.max(0,-z-15)*3.1)
 const axis=150+12*Math.sin(.024*x)+5*valley
 const spine=Math.max(0,1-Math.abs(-z-axis)/104)
 const outcrop=blend(-z,47,129)*(spine*(83+14*n+15*fold+18*valley)+14*spine**4)
 const peak=face*(1-blend(-z,99,200))*(1-blend(Math.abs(x),43,135))
 return Math.max(.095*n,knoll,side,outcrop,peak)+edge*.6

}
export function mountainSurface(mat){
 mat.onBeforeCompile=s=>{
  s.uniforms.granite={value:surface('cliff')}
  s.uniforms.grassMap={value:surface('meadow')}
  s.vertexShader='varying vec3 rockPos,rockDir;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  rockPos=position;rockDir=normal;`)
  s.fragmentShader=`varying vec3 rockPos,rockDir;
  uniform sampler2D granite,grassMap;
  vec3 escarpment(vec3 p,vec3 w){
   return texture2D(granite,p.zy).rgb*w.x+texture2D(granite,p.xz).rgb*w.y+texture2D(granite,p.xy).rgb*w.z;
  }
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 rn=normalize(rockDir);
  vec3 w=pow(abs(rn),vec3(3.));
  w/=max(.001,dot(w,vec3(1.)));
  vec3 p=rockPos/32.;
  vec3 raw=escarpment(p,w);
  vec3 strata=escarpment(vec3(-p.x,p.y,-p.z)*2.87,w);
  vec3 crag=(raw*.75+strata*.25)*(.4+strata.r*2.7);
  float steep=1.-smoothstep(.59,.9,rn.y);
  float cap=smoothstep(65.,108.,rockPos.y+strata.r*20.-6.);
  float snow=cap*smoothstep(.04,.77,rn.y+.31*(raw.r-.18)+.1*rn.z);
  vec2 g=rockPos.xz/19.;
  vec3 meadow=texture2D(grassMap,g).rgb*.77+texture2D(grassMap,g.yx*.37).rgb*.23;
  float road=1.-smoothstep(2.2,4.7,abs(rockPos.x-10.*sin(max(0.,rockPos.z-91.)*.045))+strata.b*2.);
  meadow=mix(meadow,vec3(.32,.259,.18)*(.42+strata.r*2.),road*smoothstep(85.,90.,rockPos.z));
  float high=smoothstep(12.,44.,rockPos.y);
  vec3 ground=mix(meadow,crag*vec3(.76,.8,.82),max(high,steep));
  diffuseColor.rgb=mix(ground,vec3(.82,.89,.98)*(.85+raw.r*.51),snow)*(.62+.48*vColor.r);
  float relief=dot(ground,vec3(.33))*.38;
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
   vec3 u=cross(dy,normal),v=cross(normal,dx);
   float jac=dot(dx,u);
   normal=normalize(normal-sign(jac)*(u*dFdx(relief)+v*dFdy(relief))/max(abs(jac),.000001));
  `)
 }
}
export function foothills(scene,level,rand,oak){
 const stones=[],shrubs=[]
 const object=new T.Object3D()
 function place(batch,x,y,z,w,h,d){
  object.position.set(x,y,z)
  object.rotation.set(rand()*.7,6.28*rand(),rand()-.5)
  object.scale.set(w,h,d)
  object.updateMatrix()
  batch.push(object.matrix.clone())
 }
 for(let i=0;i<167;i++){
  const a=rand()*6.28,r=60+rand()*53
  const x=r*Math.sin(a),z=r*Math.cos(a)
  if(Math.abs(x)<24&&z>52)continue
  const y=level(x,z)
  if(y>26)continue
  for(let k=0;k<8;k++){
   const u=x+rand()*8-4,v=z+rand()*8-4,h=.21+rand()**3*1.55
   if(Math.hypot(u,v)<59)continue
   place(stones,u,level(u,v)-h*.22,v,h*1.6,h*.81,h)
   if(k%2===0)place(shrubs,u+1,level(u+1,v)+.27,v,h+1,h+.9,h+.6)
  }
  if(i%3===0)oak(x,y-.24,z,rand()*4+3.1)
 }
 for(let side of [-1,1])for(let i=0;i<58;i++){
  const x=side*(21+rand()*6),z=61+rand()*28,h=rand()*1.41
  place(stones,x,level(x,z),z,h+.4,h+.1,h)
  place(shrubs,x+.3,level(x,z)+.21,z,h+1,h+.7,h+.4)
 }
 // Scrub clusters and irregular talus gather along the foot of the wall.
 for(let i=0;i<94;i++){
  const angle=(i/93-.5)*4.18
  if(Math.abs(angle)<.38)continue
  const r=60.3+rand()*1.92
  const x=r*Math.sin(angle),z=r*Math.cos(angle),y=level(x,z)
  if(y>6)continue
  for(let n=0;n<6;n++){
   const u=x+rand()*3-1.5,v=z+rand()*3-1.5
   const h=.55+rand()*2.2
   place(shrubs,u,level(u,v)+h*.27,v,h+1,h,h)
   place(stones,u,level(u,v),v,h*.5,h*.29,h*.57)
  }
  if(i%6===1)oak(x,y-.22,z,3+rand()*4)
 }
 for(let side of [-1,1])for(let i=0;i<32;i++){
  const z=86+rand()*21,x=side*(8+rand()*10)+10*Math.sin(Math.max(0,z-91)*.045)
  place(shrubs,x,level(x,z)+.39,z,2.4,1.8,1.8)
  if(i%8===0)oak(x,level(x,z)-.23,z,3+rand()*4.6)
 }
 const boulder=new T.DodecahedronGeometry(1,1)
 const b=boulder.attributes.position
 for(let i=0;i<b.count;i++){
  const x=b.getX(i),y=b.getY(i),z=b.getZ(i)
  const scale=1+.13*Math.cos(x*7+y*4)+.09*Math.sin(z*12-x*6)
  b.setXYZ(i,x*scale,y*scale,z*scale)
 }
 boulder.computeVertexNormals()
 const blocks=new T.InstancedMesh(boulder,new T.MeshStandardMaterial({map:surface('cliff'),roughness:1}),stones.length)
 stones.forEach((m,k)=>{blocks.setMatrixAt(k,m);blocks.setColorAt(k,new T.Color(0x918a7f).multiplyScalar(.64+rand()*.63))})
 blocks.castShadow=blocks.receiveShadow=true
 const leaves=new T.TextureLoader().load('oak.webp',()=>globalThis.dispatchEvent?.(new Event('atlas-textures')))
 leaves.colorSpace=T.SRGBColorSpace
 const brush=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshStandardMaterial({map:leaves,side:T.DoubleSide,alphaTest:.49}),shrubs.length)
 shrubs.forEach((m,k)=>{brush.setMatrixAt(k,m);brush.setColorAt(k,new T.Color(k%2?0xa9a052:0x9faf60))})
 brush.userData.foliage=true
 brush.castShadow=brush.receiveShadow=true
 scene.add(blocks,brush)
}
