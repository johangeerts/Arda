import * as T from './three.module.js'
import {crowd} from './citizens.js'

const {sin,cos,PI,hypot,abs,max}=Math,tau=PI*2
const smooth=T.MathUtils.smoothstep
export const valleyView={x:0,z:-9,focus:40,yaw:-.80,tilt:1.427,zoom:1.29}
export const rivendellViews={
 house:{label:'Last Homely House',x:-10,z:-19,focus:35,zoom:4.92,yaw:.39,tilt:1.39},
 council:{label:'Council of Elrond',x:26,z:1,focus:23.1,zoom:14.1,yaw:.55,tilt:1.17},
 bridge:{label:'Bridge of Rivendell',x:0,z:23,focus:17.2,zoom:4.65,yaw:-.32,tilt:1.49},
 falls:{label:'The Waterfalls',x:5,z:-4,focus:12.9,zoom:5.21,yaw:-.79,tilt:1.36}
}
// The Bruinen cuts through a stepped shelf of rock beneath the western galleries.
// The Bruinen bends west towards the ford as it leaves the valley.
const river=z=>2+6*sin(z*.062-1)-189*smooth(z,27,143)
// Local X runs east. The white ridge on the atlas lies 35–55 map units
// east of Imladris. Separate spurs leave deep breaks between the summits.
const peaks=[
 [131,-187,95,1.36],[161,-145,118,1.31],[126,-117,105,1.54],
 [163,-86,101,1.48],[137,-58,88,1.79],[172,-24,119,1.44],
 [152,8,98,1.65],[178,43,122,1.54],[154,73,93,1.49],
 [143,109,109,1.46],[166,144,122,1.71],[139,182,91,1.39]
]
function grain(x,z){
 const hash=(i,j)=>{
  let n=Math.imul(i,1580030173)^Math.imul(j,1013904223)
  n=Math.imul(n^(n>>>16),73244475)
  return (n^(n>>>15))/2147483648
 }
 const i=Math.floor(x),j=Math.floor(z),u=smooth(x-i,0,1),v=smooth(z-j,0,1)
 return (1-v)*((1-u)*hash(i,j)+u*hash(i+1,j))+v*((1-u)*hash(i,j+1)+u*hash(i+1,j+1))
}
function highRange(x,z,ripple){
 if(x<69)return 0
 const bend=4.1*grain(x*.044,z*.076)+1.2*grain(x*.12,z*.22)+.55*ripple
 const ridge=155+17*sin(z*.021)+7*cos(z*.093)
 const foot=smooth(x+bend,71,122)
 let summit=0
 for(const [u,v,h,gradient] of peaks){
  if(abs(z-v)>78)continue
  const dx=x-u,dz=z-v+.28*dx+bend
  const spine=abs(dx)*.81+abs(dz)*.34
  summit=max(summit,h-gradient*max(spine,hypot(dx*.58,dz*1.12)))
 }
 const base=62-.39*abs(x-ridge+bend)+4*sin(.17*z-.1*x)
 return foot*(max(base,summit)+1.32*bend+.76*ripple)
}
function level(x,z){
 const bank=abs(x-river(z))
 const ripple=grain(x*.113,z*.094)*1.95+.85*grain(x*.274,z*.257)+.38*grain(x*.57,z*.61)
 const lip=-10+1.3*sin(x*.21)
 const shelf=24*smooth(lip-z,-2,2)*(1-smooth(abs(x),62,118))*(1-smooth(-z,91,161))
 const side=16+2*cos(.18*x)+1.2*sin(.24*z)
 const ledges=side*smooth(bank,11+ripple,20+ripple)*(1-smooth(z,27,42))
 // Separate north, east and west ridges. The western spur falls away
 // before the river turns south, leaving the valley mouth open.
 const spur=x<0?-x-71-14*sin(z*.049):x-79+11*sin(z*.048)
 const wall=max(spur,-z-57+7*sin(x*.057))+3*ripple
 const east=highRange(x,z,ripple)
 const north=smooth(-z+6*sin(x*.064)+ripple,54,94)*(43+14*cos(x*.105)+2*ripple)
   *(1-smooth(abs(x+6+z*.22),53,165))*(1-smooth(-z,106,210))
 const west=smooth(-x-10*sin(z*.048)+ripple,69,101)*(29+13*sin(.102*z)+2*ripple)
   *(1-smooth(z,0,77))*(1-smooth(-x,110,184))*(1-smooth(-z,55,145))
 const mountains=max(east,north,west)+.09*Math.min(east,north)
 const hills=smooth(bank,7,32)*(6+ripple+3*sin(x*.12-z*.17))*smooth(z,22,55)
 const bluff=23.2*smooth(10+cos(.73*x)-hypot(x-5,z+14),0,3)
 const supports=17*smooth(13-hypot(x-26,z),0,5)
 const gardens=19*smooth(abs(x),36,46)*(1-smooth(abs(x),68,81))*(1-smooth(z,12,23))
 const shoulder=12.8*smooth(5-abs(abs(x)-25),0,2)*(1-smooth(z,22,25))
 return -1.5+max(gardens,shoulder,bluff,supports,shelf,ledges)+mountains+hills+smooth(bank,6,13)*2.1+ripple*(.59+smooth(wall,1,39)*1.25)*smooth(bank,4,11)
}
const cache=new Map()
function load(file){
 if(!cache.has(file)){
  const tex=new T.TextureLoader().load(file,()=>globalThis.dispatchEvent?.(new Event('atlas-textures')))
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  cache.set(file,tex)
 }
 return cache.get(file)
}
export function rivendell(){
 let seed=34152
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const scene=new T.Scene()
 const sun=new T.DirectionalLight(0xffe1ad,3.53)
 sun.position.set(-85,93,65);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-80,right:80,bottom:-80,top:80,near:1,far:300})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00015;sun.shadow.normalBias=.019
 sun.shadow.mapSize.setScalar(globalThis.innerWidth<750?2048:4096)
 sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
 scene.add(sun,new T.HemisphereLight(0xe0f3ff,0xb7a366,.69))
 scene.fog=new T.Fog(0xc3cfd5,100,280)
 const tiles=load('rivendell/atlas.webp'),cliff=load('minas-cinema/cliff.webp')
 const mat=(options={})=>new T.MeshStandardMaterial({roughness:.89,...options})
 const plain=mat(),leaves=mat({map:load('oak.webp'),alphaTest:.47,side:T.DoubleSide})
 const aged=mat({map:tiles,bumpMap:tiles,bumpScale:.053,side:T.DoubleSide})
 const rock=mat({map:cliff,bumpMap:cliff,bumpScale:.38,side:T.DoubleSide})
 const glass=mat({map:tiles,emissiveMap:tiles,emissive:0xffba57,emissiveIntensity:1.22})
 const types={
  block:[new T.BoxGeometry(),plain],post:[new T.CylinderGeometry(.85,1,1,7),plain],
  column:[new T.CylinderGeometry(.78,1,1,12),plain],disc:[new T.CylinderGeometry(1,1,1,56),plain],
  stonework:[new T.CylinderGeometry(1,1,1,12),plain],
  leaf:[new T.PlaneGeometry(),leaves],gem:[new T.OctahedronGeometry(1),plain],
  boulder:[new T.IcosahedronGeometry(1,1),rock],crag:[new T.DodecahedronGeometry(1),rock]
 }
 for(const [key,q] of Object.entries({stone:1,plank:2,window:3,roof:0,paving:1})){
  const g=key==='paving'?new T.CylinderGeometry(1,1,1,60):new T.BoxGeometry(),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(q%2)*.5+.008+.484*uv.getX(i),(q<2?.5:0)+.008+.484*uv.getY(i))
  types[key]=[g,key==='window'?glass:aged]
 }
 const batches={},o=new T.Object3D()
 function emit(key,color){
  o.updateMatrix()
  ;(batches[key]??=[]).push([o.matrix.clone(),new T.Color(color).multiplyScalar(.91+.16*rand())])
 }
 function put(key,x,y,z,w,h,d,color=0xffffff,a=0,rx=0,rz=0){
  o.position.set(x,y,z);o.rotation.set(rx,a,rz,'YXZ');o.scale.set(w,h,d)
  emit(key,color)
 }
 const oak=0x5d3920,trim=0x39251a,cream=0xe6d7ae
 const up=new T.Vector3(0,1,0)
 function stick(a,b,r,color=oak,kind='post'){
  const dir=new T.Vector3().subVectors(b,a)
  o.position.lerpVectors(a,b,.5)
  o.scale.set(r,dir.length()+.017,r);o.quaternion.setFromUnitVectors(up,dir.normalize())
  emit(kind,color)
 }
 const v=(x,y,z)=>new T.Vector3(x,y,z)
 function mesh(g,m,tag,cast=true){
  const item=new T.Mesh(g,m)
  item.receiveShadow=true;item.castShadow=cast;item.userData[tag]=true;scene.add(item)
  return item
 }

 const sheets={}
 function sheet(tag,n,m,point,texture){
  const b=sheets[tag]??={positions:[],indices:[],uv:[]}
  const start=b.positions.length/3
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const u=i/n,w=j/m,p=point(u,w)
   b.positions.push(p.x,p.y,p.z);b.uv.push(...texture(u,w,p))
   if(i<n&&j<m){
    const a=start+j*(n+1)+i
    b.indices.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)
   }
  }
 }
 const tile=(q,u,w)=>[q%2*.5+.009+.482*u,(q<2?.5:0)+.009+.482*w]
 const gold=0xbf8e46,ivory=0xffebc2,bronze=0x875a30,base=0xab9980
 const people=crowd(scene,put,load('rivendell/elves.webp'),true)
 const terrain=new T.PlaneGeometry(480,480,396,396).rotateX(-PI/2)
 const {position,uv}=terrain.attributes,colors=[],climate=[]
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i),y=level(x,z)
  position.setY(i,y)
  uv.setXY(i,(x+.39*y+2.3*sin(z*.057))/21,(z+.83*y+1.4*cos(x*.093))/21)
  const dx=level(x+1,z)-y,dz=level(x,z+1)-y,slope=hypot(dx,dz)
  const gully=grain(x*.08,z*.13)+grain(x*.22,z*.29)
  const cover=smooth(x,76,121)*smooth(y+5*gully,49,82)
  const snow=cover*(.045+.955*smooth(1/hypot(1,slope)+.21*gully+.035*dx,.18,.79))
  const grass=(1-smooth(y,29,60))*(1-smooth(slope,.68,2.1))
  climate.push(snow,grass)
  colors.push(...new T.Color(0xe4e1da).multiplyScalar(.73+.15*cos(.12*x+.064*z)+rand()*.16).toArray())
 }
 terrain.setAttribute('climate',new T.Float32BufferAttribute(climate,2))
 terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.computeVertexNormals()
 const ground=mat({map:cliff,bumpMap:cliff,bumpScale:.21,vertexColors:true})
 const meadow=load('minas-cinema/meadow.webp')
 ground.onBeforeCompile=shader=>{
  shader.uniforms.meadowMap={value:meadow}
  shader.vertexShader='attribute vec2 climate; varying vec2 vClimate;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>', '#include <begin_vertex>\nvClimate=climate;')
  shader.fragmentShader='uniform sampler2D meadowMap; varying vec2 vClimate;\n'+shader.fragmentShader.replace(
   '#include <map_fragment>',`
    vec3 rock=texture2D(map,vMapUv).rgb;
    vec2 uv2=mat2(.27,-.32,.32,.27)*vMapUv;
    vec3 face=texture2D(map,uv2).rgb;
    vec3 grass=texture2D(meadowMap,uv2*.81).rgb;
    float snow=smoothstep(.06,.78,vClimate.x+vClimate.x*(rock.r-.21)*1.26);
    diffuseColor.rgb*=mix(mix(rock,face,.47),grass*vec3(.86,1.04,.73),vClimate.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.81,.89,1.)*(.92+.34*face.r),snow);
   `)
 }
 mesh(terrain,ground,'townLandscape',false)
 const water=mat({color:0x204d50,roughness:.2,metalness:.27,side:T.DoubleSide})
 // Mix a fine roughness pattern with the sky reflections on the water.
 water.bumpMap=cliff;water.bumpScale=.057
 const whitewater=mat({color:0xc2e3ed,emissive:0x43535c,side:T.DoubleSide,transparent:true,opacity:.46,depthWrite:false,alphaMap:cliff})
 // Irregular filaments keep the spray permeable to views from behind the falls.
 whitewater.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <alphamap_fragment>',
   'diffuseColor.a*=.07+1.6*texture2D(alphaMap,vAlphaMapUv).g;')
 }
 sheet('river',24,184,(u,w)=>{
  const z=-10+154*w
  return v(river(z)+(1-smooth(w,.58,1)*.79)*30*(u-.5),.05+.054*sin(63*u+183*w)+.035*sin(69*u-280*w),z)
 },(u,w)=>[u*3,w*34])
 function cascade(x,z,y,width,end=0,drift=6){
  const n=Math.ceil(width*26)
  for(let i=0;i<n;i++){
   const k=x+(rand()-.5)*width,f=rand(),drop=drift*(.74+.4*rand()),w=.021+rand()*.17
   sheet('foam',1,14,(u,t)=>v(k+(u-.5)*w*(1+t*2)+t*t*1.37*sin(i)+t*.24*sin(t*12+i),
    y-(y-end)*t*t-.24*f,z+.64*f+drop*t+.14*sin(t*15+i)),(u,t)=>[u+.22*i,t*3.2+i*.42])
  }
 }
 sheet('river',24,44,(u,w)=>v(5+(u-.5)*7.1,26.01+.045*sin(19*u+42*w),-34+w*29),(u,w)=>[u,w])
 for(let i=0;i<62;i++){
  const z=-32+i*.42
  for(const x of [1,9])put('boulder',x,25.34,z,1.08,1.02,1.24,0x928573,i)
 }
 cascade(5,-5.7,26,6.8)
 cascade(2,-5.5,26,1.6)
 for(const x of [-36,13,39,-6]){
  const h=level(x,-86)
  cascade(x,-86,h-.45,3.5,22,36)
 }
 // Aerated plunge pool, fine droplets and two shallow limestone ledges.
 for(let i=0;i<580;i++){
  const a=rand()*tau,r=rand()**.59
  const x=5+r*sin(a)*6,z=-.3+r*5*cos(a)
  put('gem',x,.18+rand()*(1-r)*.74,z,.11+rand()*.57,.09+.48*(1-r),.16+rand()*.84,i%2?0xa9d2d2:0xecfcf8,a)
  if(i<220)put('gem',x,1+rand()*2.2,z,.034,.057,.032,0xf2ffff)
 }
 for(let i=0;i<28;i++){
  put('boulder',5+rand()*8-4,9.3+rand(),-3.72,1.48,1.3,1.63,0x948f78,i,.27)
  put('boulder',5+rand()*9-4.5,23.5+rand()*.72,-6,1.89,1.67,1.53,0xab9b82,i)
 }
 // Dark broken outcrops and white spray follow the river's bends.
 for(let i=0;i<1250;i++){
  const z=rand()*122-12,r=.44+rand()*1.93
  const x=river(z)+(rand()<.5?-1:1)*(7+rand()*13)
  const h=level(x,z)
  if(h>12||abs(z-23)<2&&h>8)continue
  put('boulder',x,h-r*.34,z,r,r*(.34+rand()*.39),r*.84,0xa59982,rand()*tau,.3,.2)
  if(h<1)put('gem',x,.12,z,r*1.17,.064,r*.83,0xacc7c2,rand())
 }
 for(let i=0;i<1100;i++){
  const z=-7+110*rand()
  put('gem',river(z)+17*(rand()-.5),.105+rand()*.038,z,.014+.09*rand(),.014,.1+1.95*rand(),i%5?0x396665:0xcce2dc,.32*cos(z*.062))
 }
 for(let i=0;i<1250;i++){
  const x=rand()*244-122,z=rand()*184-114,h=level(x,z)
  if(h<32||hypot(x,z)>137||x>93&&h>51)continue
  const r=1+rand()*5
  put('crag',x,h-2,z,r,r*(.5+rand()*1.14),r,.89>rand()?0xc4b9a2:0xbdb9b4,rand()*tau,.12,.19)
 }
 // A bay has paired ribs that split below the capital, then meet in a point.
 function arch(x,y,z,w,h,depth=0){
  for(const s of [-1,1]){
   let p=v(x+s*w/2,y+h*.45,z)
   for(let j=1;j<=7;j++){
    const t=j/7,q=v(x+s*w*.5*(1-t*t),y+h*(.45+.53*t),z)
    stick(p,q,.125,bronze);p=q
   }
   if(!depth)continue
   p=v(x+s*w*.5,y+h*.62,z+.07)
   for(let j=1;j<=6;j++){
    const t=j/6,q=v(x+s*w*.5*(1-t*.87),y+h*(.62+.29*t+.084*sin(PI*t)),z+.07)
    stick(p,q,.053,gold);p=q
   }
  }
  put('gem',x,y+h-.46,z,.13,.49,.13,gold)
 }
 function gallery(x,y,z,w,h,n){
  const gap=w/n
  for(let i=0;i<=n;i++){
   const k=x-w/2+gap*i
   put('column',k,y+h*.5,z,.19,h,.19,ivory)
   for(const b of [.24,h*.6,h-.25])put('stonework',k,y+b,z,.26,.18,.26,gold)
   put('stone',k,y+.34,z,.57,.68,.57,cream)
   if(i<n)arch(k+gap*.5,y,z,gap,h,true)
  }
  put('plank',x,y+h,z,w+.74,.38,.55,oak)
  put('block',x,y+h-.23,z,w+.6,.084,.59,gold)
 }
 function railing(a,b,tint=ivory){
  const n=Math.ceil(a.distanceTo(b)/1.45)
  const pt=(i,h)=>a.clone().lerp(b,i/n).addScaledVector(up,h)
  for(const h of [.11,.86])stick(pt(0,h),pt(n,h),.075,tint)
  for(let i=0;i<=n;i++){
   stick(pt(i,0),pt(i,.98),.067,tint)
   if(i<n)for(const d of [0,1])stick(pt(i+d,.82),pt(i+.5,.14),.034,gold)
  }
 }
 function hall(x,y,z,w,d,h,bays){
  const peak=w*.71,front=z+d*.5
  put('stone',x,y+h*.5,z,w-.37,h,d,ivory)
  for(let i=0;i<bays;i++){
   const u=x+w*((i+.5)/bays-.5)
   for(const s of [-1,1])put('window',u,y+h*.51,z+s*d*.5,w/bays*.8,h*.87,.24)
  }
  for(const s of [-1,1])for(let i=0;i<4;i++)put('window',x+s*(w/2-.2),y+h*.53,z+d*((i+.5)/4-.5),d*.2,h*.75,.18,0xffffff,PI/2)
  put('plank',x,y+.25,z,w+.23,.49,d+.48,oak)
  put('plank',x,y+h,z,w+.43,.53,d+.48,oak)
  gallery(x,y,front+1,w,h,bays)
  // Flared eaves, overlapping scalloped slates, projecting gilded verge boards.
  const roof=(s,t,u)=>v(x+s*w*.618*t,y+h+peak*(1-1.42*t+.43*t*t)+.47*u**6,z+(d*.5+2)*u)
  for(const s of [-1,1]){
   sheet('slate',10,16,(t,u)=>roof(s,t,2*u-1),(t,u)=>tile(0,u,1-t))
   for(const edge of [1,-1]){
    let p=roof(s,0,edge)
    for(let i=1;i<=12;i++){
     const q=roof(s,i/12,edge)
     stick(p,q,.235,oak)
     stick(p.clone().addScaledVector(up,.17),q.clone().addScaledVector(up,.17),.083,gold)
     p=q
    }
    const tip=p.clone().add(v(s*.74,.37,edge*.41))
    stick(p,tip,.126,gold)
    stick(tip,tip.clone().add(v(s*.35,.87,.17*edge)),.081,gold)
    sheet('slate',10,1,(t,f)=>{
     const p=roof(s,t,edge)
     p.y=y+h+(p.y-y-h)*f; p.z-=.18*edge
     return p
    },(t,f)=>tile(2,t,f))
    for(let k=1;k<=7;k++){
     const b=roof(s,k/8,edge)
     let start=v(x,y+h+.18,b.z)
     for(let j=1;j<=6;j++){
      const t=j/6,q=v(x+(b.x-x)*t**1.67,y+h+.18+(b.y-y-h-.18)*t,b.z)
      stick(start,q,.062,k%2?gold:bronze);start=q
     }
    }
    for(const k of [.1,.17]){
     const a=roof(s,k,edge)
     stick(v(x+s*w*k,y+h,a.z),a,.094,bronze)
    }
   }
   stick(roof(s,1,-1),roof(s,1,1),.18,bronze)
  }
  for(const u of [-1,1]){
   const peak=roof(1,0,u)
   put('gem',x,peak.y+.72,peak.z,.32,1.43,.32,gold)
   for(const sign of [-1,1])stick(peak,peak.clone().add(v(.67*sign,1.35,.2)),.088,gold)
  }
  stick(roof(1,0,-1),roof(1,0,1),.162,gold)
 }
 function turret(x,y,z,r,h){
  put('stonework',x,y+h*.5,z,r*.65,h,r*.65,cream)
  for(const a of [0,.5,.92,1])put('stonework',x,y+h*a,z,r*.83,.42,r*.83,bronze)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   put('window',x+r*.62*sin(a),y+h*.71,z+r*.62*cos(a),r*.41,h*.32,.15,0xffffff,a)
   put('column',x+r*.85*sin(a),y+h+r,z+r*.85*cos(a),.13,2*r,.13,ivory)
   const pos=(u,t)=>{
    const b=a+PI*u/4,l=r*1.35*(1-t)**1.85
    return v(x+l*sin(b),y+r*(2+t*3.1)+h+.32*cos(u*tau)*(1-t),z+l*cos(b))
   }
   sheet('slate',4,8,pos,(u,t)=>tile(0,u,t))
   for(let j=0;j<8;j++)stick(pos(0,j/8),pos(0,(j+1)/8),.085,gold)
  }
  put('gem',x,y+h+r*5,z,.28,2.4,.28,gold)
 }
 function terrace(x,z,y,w,d){
  put('stone',x,y-3.3,z,w,6.35,d,base)
  for(let i=0;i<w;i++){
   const k=x+i-w/2
   put('boulder',k,y-10,z+d*.5-1.6,2.4,5+rand()*3,2.3,0xab9d85,i,.08,.14)
  }
  put('stone',x,y-.45,z,w+.7,.88,d+.7,ivory)
  put('plank',x,y-.81,z,w+1,.18,d+.9,bronze)
  const bays=Math.round(w/4.5)
  for(let i=0;i<=bays;i++){
   const u=x-w/2+i*w/bays
   put('stone',u,y-4.9,z+d/2,.83,8.1,.94,cream)
   if(i<bays)arch(u+w/bays*.5,y-7,z+d/2+.24,w/bays,6)
  }
 }
 terrace(-11,-23,27,26,25)
 hall(-10,27,-26,15,12,8.5,5)
 hall(-10,27,-18,7.3,4,5.7,1)
 hall(-20,27,-26,6,12,6.1,2)
 turret(-21,27,-32,3.8,14)
 turret(-.6,27,-32,2.94,12)
 for(const [l,r] of [[-24,-14],[-6,2]])railing(v(l,27,-10.54),v(r,27,-10.54))
 for(const x of [-24,2])railing(v(x,27,-10.5),v(x,27,-20.4))
 // Distant library cloister and the two houses on the upper western shelf.
 terrace(-35,-37,27,19,14)
 hall(-35,27,-38,11,8,6,3)
 turret(-42,27,-41,2.1,9)
 terrace(32,-40,27,19,13)
 hall(32,27,-41,12,8,5.9,4)
 gallery(-29,27,-31,10,4.2,3)
 put('roof',-29,31.48,-32,10.36,.33,4,0xffffff,0,.24)
 for(let i=0;i<36;i++)put('stone',-25.4,18+i*.194,-14-i*.469,3,4,.48,ivory)
 railing(v(-26.7,20,-14),v(-26.7,27,-30.4))
 for(let i=0;i<9;i++)put('stone',-10,27+.115*i,-11.4-i*.38,8-i*.3,.26,.42,ivory)
 put('stone',-10,27.47,-15.68,6,.99,2.3,ivory)
 for(const s of [-1,1]){
  put('stone',-10+4*s,27.7,-11,1,1.4,1,ivory)
  put('gem',-10+4*s,28.67,-11,.38,.66,.38,gold)
  people.add(0,-10+3.45*s,-12,-s*.2,27.42,1.08)
 }
 terrace(-36,-6,20,19,22)
 hall(-36,20,-7,14,13,6.4,4)
 turret(-42,20,-13,2.56,8)
 terrace(29,-21,26,27,22)
 hall(31,26,-23,17,10,7.5,5)
 hall(21,26,-18,7,9,6.3,2)
 turret(39,26,-18,2.7,10)
 turret(15,24,-33,3.76,15)
 hall(4,26,-40,10,8,7.5,3)
 terrace(4,-40,26,12,12)
 put('stone',8.73,26.37,-24,14.4,1.25,4,ivory)
 gallery(8.73,27,-22,14.6,4.4,4)
 put('roof',8.73,31.7,-24,15,.36,5,0xffffff,0,.2)
 railing(v(2,27,-21.98),v(15.5,27,-21.98))
 // Homes, guest houses and open walks follow the two contours on each bank.
 const courts=[
  [-54,-34,27,13,16,6.1],[-54,-17,27,14,15,5.3],[-55,-2,22,15,14,5.1],
  [-48,10,21,14,11,4.6],[52,-35,27,16,15,6.2],[58,-20,27,15,15,5.1],
  [51,-6,22,17,13,5.4],[54,8,21,14,13,4.4],[43,10,21,9,10,4.8]
 ]
 for(const [i,[x,z,y,w,d,h]] of courts.entries()){
  terrace(x,z,y,w,d)
  hall(x,y,z-1.6,w*.61,d*.53,h,i%2?2:3)
  const front=z+d/2
  railing(v(x-w/2,y,front),v(x+w/2,y,front))
  people.add(1+i%4,x+1.6,front-.61,i*.62,y,1.04)
  if(i%3===0)turret(x+Math.sign(x)*(w*.5-1),y,z-3,1.83,6.8)
 }
 for(const s of [-1,1]){
  gallery(s*42.5,21,2.1,10.5,4,3)
  put('stone',s*42.5,20,1,11,2,4,cream)
  put('roof',s*42.5,25.25,1,11.3,.32,4,0xffffff,0,.24)
 }
 // The river crossing curves in both elevation and section.
 const bridgeY=x=>18.6-3*(x/24)**2
 const vault=x=>16.65-12*(1-Math.sqrt(max(0,1-(x/23)**2)))
 for(let s of [-1,1]){
  sheet('slate',92,2,(u,t)=>{
   const x=u*46-23
   return v(x,vault(x)*(1-t)+(bridgeY(x)-.1)*t,23+s*2.35)
  },(u,t)=>tile(1,u,t))
  for(let i=0;i<32;i++){
   const x=i*1.5-24,b=x+1.5
   railing(v(x,bridgeY(x),23+s*2.25),v(b,bridgeY(b),23+s*2.25))
   stick(v(x,bridgeY(x)-.3,23+s*2.39),v(b,bridgeY(b)-.3,23+s*2.39),.142,bronze)
  }
  for(let i=0;i<48;i++){
   const a=i/48*PI,b=a+PI/48
   const pt=t=>v(23*cos(t),vault(23*cos(t))+.21,23+s*2.42)
   stick(pt(a),pt(b),.34,cream)
  }
  for(const x of [-22,22]){
   put('stone',x,9,23+2.35*s,1.58,15,1.16,base)
   put('column',x,17.4,23+2.35*s,.43,3.8,.43,ivory)
   put('gem',x,19.5,23+2.35*s,.46,1.4,.46,gold)
  }
 }
 for(const floor of [true,false])sheet('slate',124,2,(u,t)=>{
  const x=(u-.5)*(floor?48:46)
  return v(x,floor?bridgeY(x):vault(x),23+(t-.5)*4.74)
 },(u,t)=>tile(1,u,t))
 for(const s of [-1,1])for(let i=0;i<=(s>0?27:45);i++){
  const y=15.6+(s>0?6.4:4.4)*i/(s>0?27:45)
  put('stone',s*(24+.05*i),y-2.2,23-i*.432,4.36,4.4,.46,ivory)
 }
 for(const s of [-1,1]){
  const h=s>0?22:20
  for(const a of [-2.08,2.08]){
   railing(v(s*24+a,15.65,23),v(s*26.25+a,h,s>0?11.36:3.55))
   stick(v(s*24+a,15.6,23),v(s*26.25+a,h,s>0?11.36:3.55),.24,cream)
  }
  put('stone',s*26,h-1.6,s>0?11.1:3.5,5,3.2,2.5,ivory)
 }
 // Inlaid council terrace, radial chair backs and leaf motifs.
 const seat=(a,r,h)=>v(26+r*sin(a),22+h,1+r*cos(a))
 for(let i=0;i<20;i++){
  const p=seat(tau*i/20,7.4,-12)
  put('boulder',p.x,p.y,p.z,3.9,9.4,3.58,0xb6ae9c,i)
  put('column',p.x,p.y+5,p.z,.74,12,.74,base)
 }
 put('paving',26,18.75,1,10.22,6.46,10.22,base)
 for(let i=0;i<24;i++){
  const a=tau*i/24,p=seat(a,10.26,-5.64)
  put('column',p.x,p.y,p.z,.33,9.95,.33,ivory)
  for(const s of [-1,1])for(let j=0;j<6;j++){
   const rib=t=>seat(a+s*t*t*PI/24,10.39,-3.96+3.19*t)
   stick(rib(j/6),rib((j+1)/6),.124,bronze)
  }
 }
 for(const [h,r,c] of [[-.85,10.66,gold],[-1.09,10.48,cream],[-.49,11.06,bronze]])put('disc',26,22+h,1,r,.18,r,c)
 put('paving',26,21.7,1,11,.6,11,ivory)
 for(let i=0;i<48;i++){
  const a=i*tau/48,b=(i+1)*tau/48
  if((i<21||i>27)&&i>=2&&i<46)railing(seat(a,10.7,0),seat(b,10.7,0))
  for(const r of [2.4,4.94,5.28,8.6])stick(seat(a,r,.016),seat(b,r,.016),.056,r===4.94?bronze:gold)
  if(i%2===0)for(const d of [-1,1]){
   stick(seat(a,2.4,0),seat(a+d*.105,3.38,0),.044,bronze)
   stick(seat(a,4.94,0),seat(a+d*.105,3.38,0),.044,bronze)
  }
 }
 for(let i=0;i<12;i++){
  const a=.27+i*PI/6,p=seat(a,4,0)
  const at=(x,y,z)=>v(p.x+x*cos(a)+z*sin(a),22+y,p.z+z*cos(a)-x*sin(a))
  put('plank',p.x,22.47,p.z,.8,.13,.73,oak,a)
  for(const s of [-1,1]){
   stick(at(.39*s,0,-.34),at(.3*s,.76,-.28),.059,oak)
   stick(at(.34*s,0,.32),at(.39*s,1.27,.39),.069,oak)
   stick(at(.31*s,.77,-.32),at(.34*s,.84,.35),.066,bronze)
   stick(at(.34*s,1.26,.39),at(0,1.59,.46),.055,bronze)
   for(let j=1;j<=3;j++)stick(at(0,.67,.34),at(.115*s*j,1.54-.09*j,.4),.031,gold)
  }
 }
 for(const [r,y,h,c] of [[1.14,.09,.18,base],[.77,.43,.63,ivory],[.9,.69,.15,gold],[1.04,.86,.27,cream]])
  put('paving',26,22+y,1,r,h,r,c)
 for(let i=0;i<24;i++){
  const a=tau*i/24
  stick(seat(a,.78,.14),seat(a+.11,.77,.71),.029,gold)
  stick(seat(a,.78,.14),seat(a-.11,.77,.71),.029,gold)
 }
 for(let i=0;i<32;i++){
  const a=i/32*tau,b=(i+1)/32*tau
  stick(seat(a,.103,1.007),seat(b,.103,1.007),.021,0xfac340)
 }
 for(let i=0;i<20;i++)put('stone',26,20+i*.21,-7.3-i*.36,4.6,4,.39,ivory)
 for(const x of [23.84,28.16])railing(v(x,22,-7.3),v(x,26,-14.14))
 gallery(26,26,-11,11,5.4,3)
 for(const [k,x,z,y,a] of [[2,-14,-13,27,1],[1,-12.7,-12.6,27,-1.7],[3,-7,-16,27,1],[4,-5.7,-15,27,-2],[2,1,-23,27,.21],[1,8,-23,27,.7],[3,12,-23,27,-1],[1,21,-4,22,1],[4,22.4,-3.6,22,-1.97],[2,31,6,22,1.72],[0,26,-6,22,0],[3,29,-5,22,.2],[0,-19,23,bridgeY(-19),1.6],[4,0,23,bridgeY(0),.03],[1,1.16,22.6,bridgeY(1.16),-.97],[2,12,23,bridgeY(12),1.8],[3,-33,2,20,.25],[2,33,-12,26,.1],[0,21,23,bridgeY(21),-1.6]])
  people.add(k,x,z,a,y,1.09)
 function tree(x,y,z,h,spread=.38,tint=0xffdb77){
  const crown=v(x+.11*h,y+h*.52,z)
  stick(v(x,y-.45,z),crown,h*.036,0x51412e)
  for(let j=0;j<10;j++){
   const a=j*2.399,r=h*spread*(.43+.55*rand())
   const end=v(x+sin(a)*r,y+h*(.68+rand()*.21)-r*.39,z+cos(a)*r)
   stick(v(x+.08*h,y+h*.36,z),end,h*.017,0x54402d)
   for(let k=0;k<4;k++){
    const t=k*1.73+j
    put('leaf',end.x+.08*h*sin(t),end.y+h*(rand()-.28)*.18,end.z+.08*h*cos(t),h*(.41+rand()*.25),h*(.4+rand()*.2),1,tint,t,-.31-k*.39,.3-rand()*.6)
   }
  }
 }
 const autumn=[0xffad39,0xff761c,0xed3913,0xeccd72,0x91aa52,0x798353]
 for(const [x,z,y,h,t] of [[34,1,22,11,2],[18,4,22,8,0],[-21,-15,27,8,1],[-1,-17,27,9,0],[-29,3,20,11,2],[36,-11,26,8,2],[-38,8,16,13,0],[43,8,17,14,1],[-27,-26,24,10,1],[11,-17,24,12,2]])tree(x,y,z,h,.39,autumn[t])
 for(let i=0;i<1290;i++){
  const x=rand()*254-127,z=rand()*198-100
  const y=level(x,z)
  if(z>26&&x<0&&abs(x+.92*z)<18)continue
  if(hypot(x,z)>137||y>52||y<.8||abs(x)<68&&z<21&&z>-46||abs(x)<26&&z>27)continue
  if(i%4===0)tree(x,y-.8,z,4+rand()*12,.34,autumn[i%5])
  else{
   const h=4+rand()*17
   stick(v(x,y-2,z),v(x,y+h,z),h*.028,trim)
   for(let j=0;j<10;j++){
    const d=j/10
    put('leaf',x,y+h*(.25+.75*d),z,h*(.46-.31*d),h*.33,1,0x6a8c71,j*2.4,-.78,.04)
   }
  }
 }
 // Ivy, ferns and dwarf trees cling to ledges under the arcades.
 for(let i=0;i<1750;i++){
  const x=rand()*86-43,z=rand()*71-20,h=level(x,z)
  if(h<.9||abs(x-river(z))<9||h>20||abs(z-23)<3||abs(x-26)<3&&z>3)continue
  const r=.62+rand()*2.21
  for(let j=0;j<4;j++)put('leaf',x,h+.33,z,r*1.5,r,1,autumn[3+i%3],i+j*1.86,-.84+.53*rand())
 }
 for(const [x,y,z] of [[-11,26,-10.04],[29,25,-9.6],[-36,19,5.46]]){
  for(let i=0;i<88;i++){
   const u=x+18*(rand()-.5),l=rand()**3*5
   if(x===29&&abs(u-26)<2.6)continue
   for(let j=0;j<l+.35;j+=.34)put('leaf',u+.18*sin(j*4),y-j,z,1.22,1.24,1,0x91aa58,.43*sin(i),-.45,i)
  }
 }
 for(const [tag,b] of Object.entries(sheets)){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
  g.setIndex(b.indices);g.computeVertexNormals()
  mesh(g,tag==='river'?water:tag==='foam'?whitewater:aged,tag,tag==='slate')
 }
 people.finish()
 for(const [key,list] of Object.entries(batches)){
  const [g,m]=types[key],inst=new T.InstancedMesh(g,m,list.length)
  list.forEach(([matrix,color],i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,color)})
  inst.userData.kind=key
  if(key==='leaf')inst.userData.foliage=true
  inst.castShadow=inst.receiveShadow=true;scene.add(inst)
 }
 return {scene,level,points:['house','council','bridge'].map(id=>{
  const {x,z,focus}=rivendellViews[id];return [x,focus,z]
 })}
}
