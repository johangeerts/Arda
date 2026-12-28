import * as T from './three.module.js'
import {surface} from './gondor.js'
import {crowd} from './citizens.js'

// Local units are metres. North is -Z and east is +X. Keep the two gates
// and the bend of the East Road fixed when changing the surrounding relief.
const {sin,cos,hypot,PI}=Math, smooth=T.MathUtils.smoothstep
const west=[-76,0],south=[22,56]
const rise=(x,z)=>3.4+.46*sin(x*.085)*cos(z*.083)
 +35*smooth(102-hypot((x-55)*1.12,z+47),18,99)
 +9*smooth(112-hypot(x-85,(z+24)*.88),0,100)
 +6*smooth(hypot(x,z),65,151)*(1+sin(.046*x)*cos(.049*z))
export const breeView={z:0,focus:10,yaw:-.78,tilt:.96,zoom:.9}
export const breeViews={
 pony:{label:'The Prancing Pony',x:0,z:-2,focus:10.1,zoom:6.17,yaw:-.91,tilt:1.42},
 market:{label:'Market Square',x:-18,z:15,focus:5,zoom:8.55,yaw:-.15,tilt:.83},
 west:{label:'West-gate',x:west[0],z:west[1],focus:7,zoom:7.8,yaw:-1.46,tilt:1.46},
 south:{label:'South-gate',x:south[0],z:south[1],focus:6.7,zoom:7.65,yaw:.79,tilt:1.35},
 hill:{label:'Bree-hill',x:39,z:-43,focus:rise(39,-43)+1,zoom:2.9,yaw:-.82,tilt:1.1}
}

function texture(file){
 const map=new T.TextureLoader().load(file,()=>globalThis.dispatchEvent?.(new Event('atlas-textures')))
 map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=8
 return map
}
function quadrant(geometry,id){
 const uv=geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5*(id%2)+.005+.49*uv.getX(i),(id<2?.5:0)+.005+.49*uv.getY(i))
 return geometry
}
function workshop(scene,shire){
 const doors=texture('hobbiton/doors.webp')
 const wall=texture('hobbiton/facades.webp'),tiles=texture('materials.png')
 const types=new Map(),obj=new T.Object3D()
 const box=()=>new T.BoxGeometry()
 function define(name,geometry=box(),map=null,options={}){
  types.set(name,{geometry,material:new T.MeshStandardMaterial({map,roughness:.89,...options}),instances:[]})
 }
 for(const [key,q] of [['brick',0],['plaster',1],['oak',2],['stone',3]])define(key,quadrant(box(),q),wall)
 // Roof planes slope along local X. Place the courses across the slope.
 const slate=box(),st=slate.attributes.uv
 for(let i=0;i<st.count;i++)st.setXY(i,st.getY(i),st.getX(i))
 define('slate',quadrant(slate,2),tiles,{bumpMap:tiles,bumpScale:.042})
 define('straw',quadrant(box(),3),shire)
 define('wood',quadrant(box(),1),tiles)
 define('iron')
 define('light',box(),null,{emissive:0xff9f38,emissiveIntensity:2.7})
 const panes=box(),uv=panes.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.637+.22*uv.getX(i),.04+.262*uv.getY(i))
 const glass=texture('rivendell/atlas.webp')
 define('glass',panes,glass,{emissiveMap:glass,emissive:0xffc478,emissiveIntensity:1.04})
 define('barrel',quadrant(new T.CylinderGeometry(.45,.5,1,12),2),wall)
 define('ring',new T.TorusGeometry(.45,.05,6,20))
 define('round',quadrant(new T.CylinderGeometry(.5,.5,1,32).rotateX(PI/2),2),wall)
 for(let i=0;i<4;i++)define('door'+i,quadrant(new T.CircleGeometry(.5,32),i),doors)
 define('leaves',new T.PlaneGeometry(),texture('oak.webp'),{alphaTest:.43,side:T.DoubleSide})
 define('bush',new T.IcosahedronGeometry(.5,1),surface('meadow'))
 define('fruit',new T.IcosahedronGeometry(.5,0))
 define('sign',new T.PlaneGeometry(),texture('pony.svg'),{side:T.DoubleSide,alphaTest:.45})
 const triangle=new T.BufferGeometry()
 triangle.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,0,1,0],3))
 triangle.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2))
 triangle.computeVertexNormals()
 define('gable',quadrant(triangle,1),wall,{side:T.DoubleSide})
 function put(kind,x,y,z,w,h,d,color=0xffffff,a=0,rx=0,rz=0){
  obj.position.set(x,y,z);obj.rotation.set(rx,a,rz,'YXZ')
  obj.scale.set(w,h,d);obj.updateMatrix()
  types.get(kind).instances.push([obj.matrix.clone(),new T.Color(color)])
 }
 function finish(){
  for(const [kind,{geometry,material,instances}] of types){
   if(!instances.length)continue
   const mesh=new T.InstancedMesh(geometry,material,instances.length)
   instances.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
   if(kind==='leaves')mesh.userData.foliage=true
   mesh.name='Bree · '+kind
   mesh.castShadow=!['glass','light','fruit'].includes(kind)
   mesh.receiveShadow=true
   scene.add(mesh)
  }
 }
 return {put,finish}
}

// A bank and ditch follow the hedge. Leave earth causeways where the
// road crosses them. Both ends of the bank run up into the hillside.
function radius(t){return 66+2.5*sin(5*t)*sin(t)+1.4*sin(8*t)*sin(t)}
function bank(x,z){
 const t=Math.atan2((z+5)/1.045,x+10)
 const r=hypot(x+10,(z+5)/1.045)-radius(t)
 if(r < -5||r>9)return 0
 const gate=smooth(Math.min(hypot(x+76,z),hypot(x-22,z-56)),4,9)
 const end=smooth(Math.abs(t+.43),.91,1.34)
 return gate*end*(1.15*smooth(3.2-Math.abs(r),0,3.2)-2.15*smooth(3.45-Math.abs(r-4.1),0,3.45))
}

function countryside(scene,level,shire){
 // Half-metre samples through the village, progressively wider on the downs.
 const n=512,geo=new T.PlaneGeometry(n,n,n,n).rotateX(-PI/2)
 const {position,uv}=geo.attributes,colors=new Float32Array(position.count*3)
 const distance=i=>i*.5+Math.sign(i)*Math.max(0,Math.abs(i)-194)**2*.03
 const axis=Array.from({length:n+1},(_,i)=>distance(i-n/2))
 const track=new Float32Array(position.count)
 function road(width,points,strength=1){
  const path=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
  let ix=0,iz=0
  for(const {x,z} of path.getPoints(Math.ceil(path.getLength()*2))){
   const r=width*.5+1.05
   while(ix>0&&axis[ix]>x-r)ix--
   while(iz>0&&axis[iz]>z-r)iz--
   while(axis[ix]<x-r)ix++
   while(axis[iz]<z-r)iz++
   for(let j=iz;axis[j]<=z+r;j++)for(let k=ix;axis[k]<=x+r;k++){
    const i=j*(n+1)+k
    track[i]=Math.max(track[i],strength*smooth(r-hypot(axis[k]-x,axis[j]-z),0,1.55))
   }
  }
 }
 road(5.8,[[-153,-6],[-116,-1],west,[-44,0],[-18,0],[-9,4],[-5,13],[-2,25],[8,41],south,[49,74],[86,69],[157,41]])
 road(3.6,[[-98,-143],[-108,-62],[-116,-1],[-114,48],[-127,145]],.72)
 road(10,[[-13,3],[-5,3],[0,-2]])
 road(4.4,[[0,-2],[6,-8],[11,-13]])
 road(15,[[-19,15],[-14,14],[-7,12]])
 for(const x of [-55,-33])road(2.4,[[x-3,36],[x,18],[x,0],[x-1,-23],[x+2,-41]],.71)
 for(const z of [-14,-26,-38])road(2.2,[[-59,z],[-33,z],[-9,z],[7,z-2],[29,z-4]],.65)
 road(2.6,[[-12,0],[-12,-23],[-8,-53]],.85)
 road(2.8,[[-4,22],[10,19],[27,14],[43,-6],[54,-23]],.75)
 road(2.4,[[-51,15],[-18,16],[-16,34],[6,42]],.74)
 road(2.1,[[8,40],[19,31],[37,25]],.63)
 road(1.37,[[22,-50],[32,-43],[38,-37],[37,-29],[41,-23],[50,-15]],.71)
 road(1.38,[[30,-15],[34,-25],[32,-36],[31,-47],[36,-52]],.69)
 for(let i=0;i<position.count;i++){
  const x=axis[i%(n+1)],z=axis[Math.floor(i/(n+1))]
  const y=level(x,z)
  position.setXYZ(i,x,y,z);uv.setXY(i,x/9,z/9)
  const green=.84+.18*sin(x*.24+sin(z)) *cos(z*.36)+.18*sin(.068*z+x*.093)+.1*sin(x*3+z*2)
  colors.set([.83*green,1.14*green,.63*green],i*3)
 }
 geo.setAttribute('color',new T.BufferAttribute(colors,3))
 geo.setAttribute('road',new T.BufferAttribute(track,1))
 geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({map:surface('meadow'),vertexColors:true,roughness:1})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.paving={value:shire}
  shader.vertexShader='attribute float road; varying float street;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstreet=road;')
  shader.fragmentShader='uniform sampler2D paving; varying float street;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 grass=vMapUv*1.78;
   vec3 turf=textureGrad(paving,vec2(.01,.51)+.48*fract(grass),.48*dFdx(grass),.48*dFdy(grass)).rgb;
   vec3 broad=texture2D(map,vMapUv*.219+vec2(.21,.57)).rgb;
   diffuseColor.rgb=(diffuseColor.rgb*.85+turf*.73*vColor.rgb)*(.65+1.6*broad.g);
   vec2 pavingUV=vMapUv*4.8;
   vec3 stones=textureGrad(paving,vec2(.51)+.48*fract(pavingUV),.48*dFdx(pavingUV),.48*dFdy(pavingUV)).rgb;
   float t=smoothstep(.04,1.,street+(stones.r-.26)*.65);
   diffuseColor.rgb=mix(diffuseColor.rgb,stones*vec3(.52,.46,.39)*(.64+1.33*broad.g),t);
  `)
 }
 const land=new T.Mesh(geo,mat)
 land.userData.townLandscape=true
 land.receiveShadow=true
 scene.add(land)
}

export function bree(){
 const scene=new T.Scene(),shire=texture('hobbiton/shire.webp')
 const {put,finish}=workshop(scene,shire)
 let seed=9103
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(rand()*a.length)]
 const oak=0x856448,dark=0x493527,iron=0x37342f,ash=0xb9ae9d
 const roofs=[0x93867a,0xb5aba2,0x93989b,0x958477,0x827d78,0xb7b5a6]
 const paints=[0x733e28,0x334a43,0x5c4235,0x644138,0x525545]
 function frame(x,y,z,a){
  const c=cos(a),s=sin(a)
  return (key,u,v,t,w,h,d,color,angle=0,rx=0,rz=0)=>
   put(key,x+u*c+t*s,y+v,z+t*c-u*s,w,h,d,color,a+angle,rx,rz)
 }
 function roof(p,u,y,t,w,h,d,color,kind='slate'){
  const slope=Math.atan2(h,w/2)
  for(const side of [-1,1]){
   const len=hypot(w/2,h)+.45
   p(kind,u+side*(w*.25+.225*cos(slope)),y+h/2-.225*sin(slope),t,len,.17,d+.78,color,0,0,-side*slope)
   for(const e of [-1,1])p('wood',u+side*w*.25,y+h*.5-.09,t+e*(d*.5+.35),len+.21,.2,.16,oak,0,0,-side*slope)
  }
  p('wood',u,y+h+.06,t,.21,.23,d+1,oak)
  for(const s of [-1,1]){
   const edge=t+s*d/2
   p('gable',u,y,edge,w,h,1,0xe3d1b4)
   p('oak',u,y+h*.48,edge+s*.045,.19,h,.16,dark)
   p('wood',u,y,edge,w+.3,.23,.22,dark)
   for(const k of [-1,1])p('oak',u+k*w*.21,y+h*.28,edge+s*.035,.125,h*.56,.13,oak)
  }
 }
 function pane(p,u,v,t,w,h,lit,rich=false){
  p('oak',u,v,t,w+.21,h+.2,.13,dark)
  p(lit?'glass':'iron',u,v,t+.079,w,h,.04,lit?0xf9d678:0x36434c)
  p('oak',u,v,t+.11,.059,h,.05,oak)
  p('wood',u,v+.09,t+.11,w,.054,.05,oak)
  p('wood',u,v-h/2-.12,t+.09,w+.35,.1,.3,oak)
  if(rich)for(const k of [-1,1]){
   p('oak',u+k*(w*.5+.29),v,t+.08,.34,h+.14,.12,0x79563a)
   for(const l of [-1,1])p('iron',u+k*(w*.5+.29),v+l*h*.31,t+.16,.32,.05,.05,iron)
   for(const m of [-1,1])p('iron',u+m*w*.25,v,t+.104,.022,hypot(h,w/2),.026,dark,0,0,k*Math.atan(w*.5/h))
  }
 }
 function lamp(p,u,v,t){
  p('iron',u,v+.38,t+.22,.06,.065,.69,iron)
  p('iron',u,v+.23,t+.51,.035,.28,.035,iron)
  p('light',u,v-.07,t+.51,.21,.36,.21)
  for(const k of [-1,1]){
   p('iron',u,v-.07+k*.21,t+.51,.31,.07,.31,iron)
   for(const l of [-1,1])p('iron',u+k*.105,v-.07,t+.51+l*.105,.024,.4,.024,iron)
  }
 }
 function chimney(p,u,v,t){
  p('brick',u,v-1.6,t,.84,3.8,.72,0xb69b87)
  p('brick',u,v+.35,t,1,.21,.88,ash)
  for(const k of [-1,1])p('barrel',u+k*.21,v+.62,t,.29,.45,.29,0xa96c4b)
 }
 // Cut benches for the doors into the slope. House foundations extend to
 // the downhill side. Smials retain the turf behind their entrance.
 const cuts=new Map()
 function bench(x,z,a,w,d,y){
  const c=cos(a),s=sin(a),r=Math.ceil(hypot(w,d)+3)
  const cut={x,z,c,s,w,d,y}
  for(let i=Math.floor((x-r)/8);i<=Math.floor((x+r)/8);i++)
   for(let j=Math.floor((z-r)/8);j<=Math.floor((z+r)/8);j++){
    const key=i+128*j
    if(!cuts.has(key))cuts.set(key,[])
    cuts.get(key).push(cut)
   }
 }
 function level(x,z){
  let y=rise(x,z)+bank(x,z)
  const near=cuts.get(Math.floor(x/8)+128*Math.floor(z/8))
  if(near)for(const lot of near){
   const u=x-lot.x,t=z-lot.z
   const gap=Math.max(Math.abs(u*lot.c-t*lot.s)-lot.w,Math.abs(t*lot.c+u*lot.s)-lot.d)
   if(gap<2.1)y=T.MathUtils.lerp(lot.y,y,smooth(gap,0,2.1))
  }
  return y
 }
 function house(x,z,a,w,d,floors=2,rich=false){
  const y=rise(x+sin(a)*d*.35,z+cos(a)*d*.35)
  bench(x,z,a,w/2-.16,d/2+.24,y)
  const p=frame(x,y,z,a),h=2.61*floors+.2,g=w*(.46+rand()*.19)
  const tint=pick([0xd1c4b6,0xffe6c6,0xdfd5c9,0xc0ad9c,0xe7dcbf])
  p('stone',0,.12,0,w,5.25,d,ash)
  if(floors>1)p(pick(['plaster','plaster','stone','oak']),0,3.99,0,w+.34,2.66,d+.36,tint)
  const thatch=floors===1&&rand()<.52
  const transverse=sin(x*1.37+z*2.14)>.15
  const ridge=transverse?frame(x,y,z,a+PI/2):p
  roof(ridge,0,h,0,transverse?d+.36:w+.35,g,transverse?w+.35:d+.36,thatch?0xab906c:pick(roofs),thatch?'straw':'slate')
  if(transverse&&floors>1){
   p('plaster',-.51,h-.16,d*.34,2.4,.74,d*.44,tint)
   roof(p,-.51,h+.21,d*.34,2.44,1.37,d*.44,0x918679)
   pane(p,-.51,h+.54,d*.56,.61,.72,true)
  }
  if(rand()>.15)chimney(ridge,w*.24,h+g*.64+.48,-d*.24)
  for(let k=0;k<4;k++){
   const face=frame(x,y,z,a+k*PI/2),width=k%2?d:w,t=(k%2?w:d)/2
   face('wood',0,2.69,t+.12,width+.48,.23,.32,dark)
   if(floors>1){
    face('wood',0,h,t+.2,width+.51,.18,.18,dark)
    for(const s of [-1,1]){
     face('oak',s*(width*.5+.08),4,t+.19,.19,2.58,.2,dark)
     face('oak',s*width*.38,4,t+.19,.15,2.89,.16,oak,0,0,-s*.55)
    }
    pane(face,0,4,t+.21,1.08,1.23,rand()<.46,k===0&&rich)
   }
   if(k!==0)pane(face,0,1.51,t,.79,.96,rand()<.32)
  }
  const front=d/2,door=w*.2
  p('wood',door,1.07,front,1.36,2.22,.21,dark)
  p('oak',door,1.04,front+.12,1.06,2.07,.12,pick(paints))
  p('iron',door+.34,1,front+.2,.11,.11,.11,0xdfb472)
  p('stone',door,.07,front+.26,1.49,.18,.66,ash)
  pane(p,-door,1.43,front,1.01,1.13,rand()<.59,rich)
  if(rich||rand()<.22)lamp(p,door-.84,2,front)
  if(w>6&&!transverse)pane(p,0,h+1.12,front+.2,.61,.8,rand()<.4)
 }
 // Crofts follow the contour north of the road, with shorter irregular
 // rows south of the market, leaving the gate approaches open.
 const lots=[]
 function row(z,xs,a){
  for(const x of xs){
   const w=4.88+rand()*1.72,d=5.65+rand()*2.13
   const v=z+rand()*2.68-1.34+.87*sin(x*.32)
   house(x,v,a+rand()*.32-.16,w,d,rand()<.34?1:2,Math.abs(z)<13)
   lots.push([x,v])
  }
 }
 row(-8,[-64,-48,-40,-25,-17],0)
 row(-20,[-62,-49,-40,-27,-18,-5,6,16,25],0)
 row(-32,[-60,-49,-40,-26,-17,-5,6,16,26],0)
 row(-44,[-48,-38,-26,-16,-4,7,18],0)
 row(-55,[-36,-25,-14,-2,10],0)
 row(-65.6,[-23,-12,1],0)
 row(8,[-60,-48,-39],PI)
 row(22,[-61,-48,-39,-28,-8],PI)
 row(33,[-48,-38,-26,-8],PI)
 row(43,[-41,-29,-18,-7],PI)
 row(54,[-27,-16,-4,8],PI)
 row(-7,[22,32,42],-.55)
 row(5,[14,25,36],-.42)
 row(15,[6,17,28],0)
 row(29,[6,16,28,39],PI)
 row(38,[16,28],PI)
 row(8,[-30],PI)
 row(30,[-18],PI)
 row(22,[35],.65)
 row(-38,[48],-.7)
 row(-27,[56],-.55)
 row(-15,[59],-1.24)
 row(1,[52],-1)
 row(15,[44],-1.24)
 row(6.7,[46],-1.6)
 row(-23,[36],-.63)
 row(-42,[-56],PI/2)
 // The inn straddles a carriage passage. Its rear wings are one storey
 // shorter where the courtyard climbs up the hillside.
 const innY=rise(0,-2),innAngle=-PI/4
 bench(2.4,-4.4,innAngle,9,4.4,innY)
 bench(7.7,-9.7,innAngle,8.9,3.8,innY+1.4)
 function inn(){
  const p=frame(0,innY,-2,innAngle)
  for(const s of [-1,1]){
   p('stone',s*5.45,.96,-3.5,7.1,5.22,7,0xc0ad98)
   p('stone',s*6,2.4,-11,6,6.4,8,ash)
   p('plaster',s*6,6.94,-11,6.4,2.84,8.3,0xd2c4b8)
   roof(p,s*6,8.32,-11,6.4,3.41,8.3,0x948e86)
   chimney(p,s*7,11.43,-11)
   for(const e of [-1,1]){
    const u=s*6+e*3.2,q=frame((u+11)*Math.SQRT1_2,innY,-2+(u-11)*Math.SQRT1_2,e*PI/2+innAngle)
    for(const k of [-3,0,3]){
     pane(q,k,6.95,0,1.12,1.47,true)
     pane(q,k,4,-.17,.9,1.23,false)
     q('oak',k+1,7,0,.2,2.8,.22,dark)
    }
    q('wood',0,5.51,0,8.57,.23,.26,dark)
   }
  }
  // Stone voussoirs around the through-arch and its recessed oak doors.
  for(let i=0;i<17;i++){
   const a=PI*(i+.5)/17
   p('stone',-2.03*cos(a),1.85+1.63*sin(a),-3.4,.39,.59,7.34,pick([ash,0xe6d4bb,0xbda387]),0,0,a-PI/2)
  }
  for(const s of [-1,1]){
   p('stone',s*2,.89,.06,.55,2,.48,ash)
   p('oak',s*1.86,1.36,-1.7,.16,2.7,1.96,0x573b29)
   lamp(p,s*2.52,2.67,.13)
   for(const u of [4,7.25])pane(p,s*u,1.87,0,1.52,1.7,true,true)
  }
  for(let i=0;i<2;i++){
   const y=3.56+i*2.67,t=.28+i*.32
   p('plaster',0,y+1.34,-3.5,18+t*2,2.69,7+2*t,0xc3b299)
   for(let j=0;j<4;j++){
    const a=innAngle+j*PI/2,q=frame(3.5*Math.SQRT1_2,innY,-2-3.5*Math.SQRT1_2,a)
    const n=j%2?3:7,w=(j%2?7:18)+2*t,d=(j%2?9:3.5)+t
    q('wood',0,y,d,w+.38,.24,.31,dark)
    q('wood',0,y+2.55,d,w+.38,.19,.28,dark)
    for(let k=0;k<=n;k++){
     const u=w*(k/n-.5)
     q('oak',u,y+1.33,d,.22,2.65,.24,dark)
     q('oak',u,y-.34,d-.15,.19,.95,.18,oak,0,.6)
     if(k<n){
      if(i===1&&(k===0||k===n-1))for(const l of [-1,1])q('oak',u+w/n*.5,y+1.3,d,.16,3.54,.16,oak,0,0,l*.8)
      else pane(q,u+w/n*.5,y+1.37,d+.01,1.35,1.59,rand()<.81,true)
     }
    }
   }
  }
  roof(frame(3.5*Math.SQRT1_2,innY,-2-3.5*Math.SQRT1_2,innAngle+PI/2),0,8.9,0,8.33,4.09,19.4,0xa69e98)
  for(const u of [-6.6,0,6.6]){
   const w=u?3.51:6.14,g=u?2.16:3.67
   p('plaster',u,8.88,-1.05,w,.44,4,0xf0dcbf)
   roof(p,u,9.08,-1.05,w,g,4,0x898582)
   pane(p,u,u?9.72:10.15,.98,u?.72:1.15,u?.8:1.38,true,!u)
  }
  chimney(p,-5,13.8,-4.4);chimney(p,5,13.31,-4.3)
  // Open passage leading to a paved court, steps and a recessed entrance.
  for(let i=0;i<10;i++)p('stone',0,.142*i-.13,-5.34-i*.47,3.98,.32,.5,0xa49982)
  p('stone',0,1.3,-12.1,6.12,.34,4.87,ash)
  p('oak',0,2.38,-14.5,6.04,2.32,.19,oak)
  for(const s of [-1,1]){
   p('wood',s*1.14,2.23,-3.65,1.62,.14,.18,oak,0,0,s*.71)
   p('oak',s*1.72,1.32,-3.65,.18,2.75,.2,oak)
   p('oak',s*1.73,1.19,-4.88,.16,2.45,1.94,dark)
   for(let j=0;j<3;j++)p('wood',s*1.62,.46+j*.8,-4.88,.11,.13,1.95,oak)
   // Benches, flower boxes and small climbing vines by the outer bays.
   for(const u of [4,7.25]){
    p('wood',s*u,.92,.28,2.04,.26,.38,0x936947)
    for(let j=-4;j<=4;j++){
     const v=1.09+.15*sin(j*27+u)
     p('leaves',s*u+j*.2,v,.46,.54,.66,1,0x9db576,j*.42)
     p('fruit',s*u+j*.2,v+.1,.51,.1,.13,.12,j%3===0?0xffbe53:0xc8412f)
    }
   }
   for(let j=0;j<13;j++){
    const u=s*(8.9-.76*sin(j*.44))
    p('leaves',u,j*.45+.45,.66,2.15,1.71,1,0xb7cb84,j*.19)
   }
   p('wood',5.51*s,.51,1.36,3.48,.16,.56,0xa88259)
   for(const k of [-1,1])p('oak',5.51*s+k*1.14,.24,1.36,.22,.52,.45,oak)
  }
  p('wood',-3,5.75,1.46,.17,.19,2.8,oak)
  for(const k of [-1,1])p('iron',-3+k*.64,5.43,2.29,.04,.68,.045,iron)
  p('wood',-3,5.68,2.29,1.88,.12,.17,dark)
  p('sign',-3,4.33,2.3,1.79,1.98,1)
  lamp(p,-3,6.04,1.78)
  lamp(p,-1.34,2.07,-4.67)
  // Brackets under the projecting storey and the gable vents.
  for(const u of [-8.35,-5.68,-3.14,3.14,5.68,8.35]){
   p('oak',u,1.71,.16,.22,3.54,.26,dark)
   for(const s of [-1,1])p('oak',u+.34*s,3.16,.19,.15,1,.14,oak,0,0,-s*.79)
  }
 }
 inn()
 function gate([x,z],a){
  const y=rise(x,z),p=frame(x,y,z,a)
  bench(x,z,a,5,3,y)
  for(const s of [-1,1]){
   for(let j=0;j<=4;j++){
    p('stone',s*(4.7+j*.94),.74-j*.14,0,1.08,4.18-j*.22,1.43,ash)
    p('stone',s*(4.7+j*.94),2.89-j*.25,0,1.15,.22,1.68,0xb3ab99)
   }
   p('stone',s*3.36,1.63,0,2.1,5.31,4.25,ash)
   p('stone',s*3.36,3.96,0,2.35,.42,4.6,0xdbcfb8)
   for(const e of [-1,1]){
    p('oak',s*2.42,2.23,e*2.06,.4,4.61,.39,oak)
    p('oak',s*1.86,3.66,e*2.05,.31,1.84,.32,oak,0,0,s*.79)
    lamp(frame(x,y,z,a+(e<0?PI:0)),s*3.34,2.69,2.08)
   }
   p('oak',s*2.24,2.03,.05,.22,4,3.77,0x664532)
   for(const h of [.4,2.06,3.64])p('iron',s*2.09,h,0,.12,.14,3.74,iron)
  }
  p('plaster',0,5.25,0,9,2.49,4.61,0xe5ccab)
  for(const e of [-1,1]){
   const q=frame(x,y,z,a+(e<0?PI:0))
   for(const v of [4.08,6.46])q('wood',0,v,2.33,9.6,.24,.38,dark)
   for(const u of [-4.47,-2.36,-1,1,2.36,4.47])q('oak',u,5.32,2.35,.19,2.48,.21,dark)
   for(const s of [-1,1])q('oak',3.42*s,5.23,2.34,.16,3.13,.19,oak,0,0,-s*.76)
   pane(q,0,5.33,2.33,1.27,1.27,true,true)
  }
  roof(frame(x,y,z,a+PI/2),0,6.51,0,4.87,2.34,9.36,0xa09d91)
  for(const s of [-1,1]){
   for(let j=0;j<5;j++)p('oak',s*3.41,1.85,j*.45,.09,3.24,.11,dark)
   p('iron',s*2.88,2.41,2.11,.1,.84,.14,iron)
   p('wood',s*2.93,2.34,2.34,.14,1.61,.14,oak,0,.4)
   for(let j=0;j<6;j++)p('leaves',s*(4.47+j*.33),.7,1.67,2.4,1.81,1,0xc0c97c,j*.44)
  }
  roof(p,0,6.47,1.33,3.44,2.21,2.65,0xafaba6)
  pane(p,0,7.19,2.67,.71,.76,true)
  house(x+8*cos(a)-6.75*sin(a),z-8*sin(a)-6.75*cos(a),a-.24,5.9,6.7,1,true)
 }
 gate(west,-PI/2);gate(south,.78)
 // Higher up, grass-covered homes have a low stone retaining wall.
 for(const [x,z,a] of [[36,-39,-1],[40,-51,-1.2],[27,-56,-1.1],[20,-63,-.9],[44,-27,-.63],[51,-18,-.4],[34,-18,-.41],[13,-51,-.85]]){
  const y=rise(x,z)-.82,p=frame(x,y,z,a)
  bench(x+sin(a)*1.6,z+cos(a)*1.6,a,2.92,1.67,y)
  p('stone',0,.87,-.47,6.42,2.3,1.43,ash)
  p('bush',0,1.95,-.91,7.63,1.63,3.6,0x99cc63)
  p('round',0,.92,.3,2,2,.21,dark)
  p('door'+pick([0,1,2]),0,.92,.44,1.72,1.72,1)
  p('brick',1.64,2.18,-1.34,.66,2,.56,ash)
  p('brick',1.64,3.23,-1.34,.78,.19,.68,ash)
  for(const s of [-1,1]){
   p('round',s*1.98,1.06,.31,1,1,.12,oak)
   p('door3',s*1.98,1.06,.39,.82,.82,1)
   for(let j=0;j<4;j++)p('leaves',s*(2.84+.55*rand()),.8+rand(),.5,2.7,2.32,1,0xcac995,rand()-.5)
  }
  p('iron',0,.92,.54,.11,.11,.09,0xffd871)
  for(let k=0;k<6;k++){
   const t=1+k*.6
   p('stone',0,level(x+sin(a)*t,z+cos(a)*t)-y-.07,t,1.5,.25,.64,ash)
  }
 }
 countryside(scene,level,shire)
 function cask(x,z,s=1){
  const y=level(x,z)
  put('barrel',x,y+.47*s,z,.77*s,.98*s,.77*s,0xca9e71)
  for(const h of [.14,.71])put('barrel',x,y+h*s,z,.8*s,.07*s,.8*s,iron)
 }
 function stall(x,z,a,tint){
  const p=frame(x,level(x,z),z,a)
  for(const u of [-1.63,1.63])for(const t of [-1,1])p('oak',u,1.2,t,.11,2.77,.11,oak)
  for(let i=-4;i<=4;i++)for(const k of [-1,1])
   p('iron',i*.43,2.69,k*.65,.434,.07,1.49,i%2?tint:0xf5dfb2,0,k*.46)
  p('wood',0,.39,.61,3.38,.88,1.02,0xc0a17e)
  for(let j=-1;j<=1;j++){
   p('wood',j,.87,.61,.96,.2,.81,oak)
   for(let i=0;i<23;i++)p('fruit',j+rand()*.78-.39,.99+rand()*.13,.34+rand()*.56,.18,.18,.18,[0xab3822,0xf5b435,0x829e32][j+1])
  }
 }
 stall(-24,12,1.46,0x923720);stall(-20,9,.14,0x50736a)
 stall(-13,10,-.5,0xa26b21);stall(-12,18,-2.14,0x8c4239)
 stall(-20,21,3.14,0x526646)
 const well=frame(-18,level(-18,15),15,.38)
 for(let j=0;j<14;j++){
  const a=j*PI/7
  well('stone',sin(a)*1.12,.39,cos(a)*1.12,.58,.88,.36,ash,a)
 }
 for(const s of [-1,1])well('oak',1.14*s,1.44,0,.18,2.97,.18,oak)
 well('wood',0,2.1,0,2.94,.18,.19,oak)
 roof(well,0,2.85,0,2.83,1.1,2.37,0x92857a)
 for(const [x,z] of [[-7,-6],[-8,-5],[-7,-4],[2,5],[2,6],[-22,19],[-21,18],[-13,14],[-65,-3],[-37,4],[12,37],[-79,6]])cask(x,z,.83+rand()*.32)
 function wagon(x,z,a){
  const p=frame(x,level(x,z),z,a)
  p('wood',0,.85,0,1.56,.18,2.84,oak)
  for(const s of [-1,1]){
   for(const v of [1.01,1.24,1.47])p('wood',.76*s,v,0,.12,.19,2.86,0xb38a5f)
   p('oak',.51*s,.69,2,.12,.14,3,oak)
   for(const t of [-.91,.91]){
    p('ring',s*.94,.61,t,1.22,1.22,1.22,iron,PI/2)
    for(let i=0;i<5;i++)p('wood',s*.94,.61,t,1.11,.07,.07,oak,PI/2,0,i*PI/5)
   }
  }
 }
 wagon(-29,3.13,PI/2);wagon(-3,30,.44);wagon(-85,-4,1.6)
 const people=crowd(scene,put),small=crowd(scene,put,texture('hobbiton/people.webp'))
 function person(x,z,a,short=false){
  ;(short?small:people).add(1+Math.floor(rand()*4),x,z,a,level(x,z),(short?.69:1)*(.95+rand()*.09))
 }
 for(const [x,z] of [[-4,0],[-5,1],[-1,3],[-7,2],[-16,11],[-16,17],[-14,16],[-20,12],[-22,14],[-9,16],[-19,18],[-78,1],[-81,-1],[-71,0],[21,56],[26,58],[27,-40],[34,-37]]){
  person(x,z,rand()*6.28,z< -20||rand()<.31)
 }
 for(let i=0;i<37;i++){
  const x=-68+rand()*53
  person(x,(rand()-.5)*4,rand()*6.28,i%4===0)
 }
 people.finish();small.finish()
 function shrub(x,z,h){
  const y=level(x,z)
  put('bush',x,y+.34*h,z,1.39*h,h,1.31*h,pick([0x769654,0x869b5e,0x64784d]),rand()*6)
  for(let i=0;i<4;i++)put('leaves',x+rand()*h-.5*h,y+h*.54,z+rand()*h-.5*h,1.49*h,1.36*h,1,0xcdd688,rand()*6,rand()-.5)
 }
 function tree(x,z,h){
  // Keep the view across the well open and trunks clear of roofs.
  if(hypot(x+18,z-22)<10||lots.some(([u,v])=>hypot(u-x,v-z)<3.74))return
  const y=level(x,z),tint=pick([0xd2c875,0xc0c775,0xc5c97d,0x93aa65,0xe3b460])
  put('barrel',x,y+h*.26,z,.064*h,.62*h,.065*h,0x6a5242)
  for(let i=0;i<10;i++){
   const a=i*2.4,r=rand()*.27*h
   put('leaves',x+sin(a)*r,y+h*(.62+rand()*.19),z+cos(a)*r,h*.8,h*.81,1,tint,a,rand()-.5)
  }
  shrub(x,z,1+rand())
 }
 for(let i=0;i<=321;i++){
  const a=.69+i*.0133,r=radius(a)+rand()*.94-.5,x=-10+r*cos(a),z=-5+r*1.045*sin(a)
  if(hypot(x+76,z)<5||hypot(x-22,z-56)<5)continue
  shrub(x,z,1.85+rand()*1.22)
  if(i%11===1&&hypot(x+76,z)>12&&hypot(x-22,z-56)>12)tree(x,z,5+rand()*5)
 }
 for(let i=0;i<460;i++){
  const x=rand()*259-119,z=rand()*276-138
  if(hypot(x,z)>141||hypot(x+10,z+5)<76||x< -102||Math.abs(z)<7||z>32&&z<83&&x>18)continue
  if(sin(x*.076)*sin(z*.12)<-.22)continue
  tree(x,z,6+rand()*10)
 }
 for(const [x,z] of [[-57,-8],[-54,9],[-30,-6],[-28,10],[-13,-18],[11,12],[23,19],[38,16],[-35,24],[-14,40],[3,47],[42,-46],[57,-31],[32,-52],[-51,-31],[-42,-50]])tree(x,z,7+rand()*5)
 // Orchard strips, garden boundaries and hedgerows along the hill lanes.
 function fence(x,z,u,v,count){
  const a=Math.atan2(z-v,u-x),len=hypot(u-x,v-z)/count
  for(let i=0;i<=count;i++){
   const X=x+(u-x)*i/count,Z=z+(v-z)*i/count,y=level(X,Z)
   put('oak',X,y+.43,Z,.14,1.08,.14,oak,a)
   if(i<count){
    const dh=level(X+len*cos(a),Z-len*sin(a))-y
    for(const h of [.31,.76])put('wood',X+.5*len*cos(a),y+h+.5*dh,Z-.5*len*sin(a),hypot(len,dh)+.04,.105,.08,oak,a,0,Math.atan2(dh,len))
   }
  }
 }
 for(const args of [[-60,13,-41,13,11],[-31,20,-32,37,9],[-46,39,-30,39,9],
  [28,-50,28,-42,5],[34,-32,40,-31,4],[33,-15,38,-17,4],[39,-14,44,-18,4],
  [21,50,16,45,4],[22,33,30,30,5],[-71,-5,-61,-5,6],
  [29,68,46,79,10],[48,80,74,79,13],[-50,65,-32,74,10]])fence(...args)
 for(let i=0;i<78;i++){
  const a=rand()*2*PI,r=20+rand()*43,x=46+cos(a)*r,z=-38+sin(a)*r
  if(x>23&&z< -4&&!lots.some(([u,v])=>hypot(u-x,v-z)<5.4)&&Math.abs(level(x,z)-rise(x,z))<.1)shrub(x,z,.44+rand()*.91)
 }
 for(const [x,z] of lots){
  if(rand()<.74)shrub(x-3.68,z,1.02+rand()*1.5)
  if(sin(x+.24*z)>.72&&Math.abs(z)>10)tree(x+3.99,z+1,4.6+rand()*4)
 }
 // Split-rail pasture fences on both sides of the approaches.
 for(const s of [-1,1])for(let i=0;i<12;i++){
  const x=-111+i*2.48,z=s*6-.8+sin(x*.14),y=level(x,z)
  put('oak',x,y+.49,z,.13,1.34,.14,oak)
  for(const h of [.48,.91])put('wood',x+1.24,y+h,z,2.58,.11,.08,oak,-.14*cos(x*.14))
 }
 finish()
 const sun=new T.DirectionalLight(0xffdda5,4.2)
 sun.position.set(-127,84,-11)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-97,right:97,top:97,bottom:-97,near:1,far:360})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.018;sun.shadow.bias=-.00014
 sun.shadow.mapSize.setScalar(globalThis.innerWidth<750?2048:4096)
 sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
 scene.add(sun,new T.HemisphereLight(0xe5edff,0xa48b71,.45))
 scene.fog=new T.Fog(0xc9cfbf,100,320)
 return {scene,level,points:Object.values(breeViews).slice(0,3).map(v=>[v.x,v.focus,v.z])}
}
