import * as T from './three.module.js'
import {crowd} from './citizens.js'

const {sin,cos,PI,exp,hypot}=Math,tau=PI*2
const smooth=T.MathUtils.smoothstep
// The Water rises among the wooded western folds, passes under Stone Bridge
// and widens below Bywater before meeting the blue line on the atlas.
function river(x){
 const through=26+3.4*sin(x*.053)+1.2*sin(x*.127)
 if(x<0)return through-33*smooth(-x,66,92)-46*smooth(-x,99,144)
 const bend=through+35*smooth(x,63,85)+44*smooth(x,85,103)+29*smooth(x,102,124)
 return T.MathUtils.lerp(bend,134,smooth(x,116,128))
}
const breadth=x=>1+.96*smooth(x,44,58)*(1-smooth(x,61,73))
 +.48*smooth(x,71,82)*(1-smooth(x,107,130))-.43*smooth(-x,81,143)
// The Hill is one south-facing slope. Its contour continues behind the
// gardens and across the gaps between neighbouring frontages.
function pasture(x,z){
 const bank=Math.abs(z-river(x))/breadth(x)
 const spring=smooth(-x,123,150)
 const hill=9.6*exp(-((x/28)**2+((z+44)/30)**2))
 const flanks=4.3*exp(-(((x+44)/19)**2+((z+11)/32)**2))+4.6*exp(-(((x-47)/25)**2+((z+10)/36)**2))
 const fold=z+9*sin(x*.034)+4*sin(.054*x+.037*z)
 const fields=(10+4.3*sin(.039*x+.065*fold)+3.6*cos(.066*x-.041*z)+
  2.8*cos(.097*fold-.021*x)+1.2*sin(.11*x+.078*z))*smooth(hypot(.92*x,z),53,137)
 const humps=.38*sin(x*.24)*cos(z*.2)+.55*sin(x*.085-z*.114)
 const rise=15.8*smooth(22-z,0,85)*(1-smooth(-z,54,93))*(1-smooth(Math.abs(x),49,88))
 const south=5.1*(smooth(-x,8,26)+smooth(x,28,40))*(1-smooth(Math.abs(x),53,74))
  *smooth(z,25,32)*(1-smooth(z,32,47))
 const meadow=2.37+hill+flanks+rise+south+fields*smooth(bank,5,39)+smooth(bank,9,23)*humps
 const land=-1.42+spring*(2.5+fields)+(1-spring)*smooth(bank,3.8,7.2)*meadow
 // Flatten the riverbed into the atlas beyond the confluence.
 return T.MathUtils.lerp(land,1+fields,smooth(x,132,161))
}
// Each address has its own frontage, door offset, radius, paint, wall,
// eave shape, garden, and independently placed round or casement windows.
const plots=[
 [0,-34,0,6.65,0,1.15,'green',1,'arch','steps',[-4.7,-2.62,2.54,4.27]],
 [-44,-17,.16,3.8,.82,1,'wine',3,'gable','logs',[-1.81]],
 [-29,-21,.14,4.04,-.83,1.04,'blue',0,'timber','pumpkin',[1.68]],
 [-13,-19,-.17,3.38,.67,.91,'gold',1,'low','wash',[-1.52]],
 [17,-19,.09,4.95,-.62,1.07,'teal',1,'arch','hedge',[-3.1,1.97,3.4]],
 [32,-20,.24,3.62,.31,.98,'wine',0,'gable','steps',[-2,2.52]],
 [49,-15,.14,4.65,.91,1.04,'green',3,'timber','logs',[-2.8,-1.23,3.11]],
 [-48,0,.19,4.52,-1.3,1.01,'gold',1,'gable','wash',[1.13,2.9]],
 [-32,-1,-.28,3.5,.4,.92,'red',1,'arch','hedge',[-1.84,2.55]],
 [16,1,0,3.5,.69,.97,'teal',1,'timber','hedge',[-1.63]],
 [23,1,0,3.5,0,1.084,'red',1,'gable','logs',[-2.12,2.1]],
 [30,1,0,3.5,-.51,1.01,'gold',1,'low','wash',[1.94]],
 [-24,-41,.16,3.54,.41,.89,'red',3,'low','logs',[-1.88]],
 [24,-39,-.23,4.33,-.65,1.03,'green',0,'arch','steps',[-3,1.76]],
 [-49,37,-.16,4.25,-.42,1.01,'blue',1,'gable','hedge',[-2.72,1.94]],
 [-26,37,.11,4.72,1.13,1.05,'gold',3,'timber','pumpkin',[-2.47,-1.17,3.41]],
 [42,38,.22,3.21,-.47,.96,'wine',1,'low','steps',[1.91]]
]
const streets=[-38,-19,0,37]
const cuts=plots.map(([x,z,a,w,dx,r,,,style],index)=>{
 const c=cos(a),s=sin(a)
 const street=streets.reduce((best,n)=>Math.abs(n-z)<Math.abs(best-z)?n:best)
 const floor=pasture(x+dx*c,z-dx*s)-1.68
 const spring=r*2+.71+(index===0?.33:style==='low'?-.2:0)
 const row=index>=9&&index<=11
 function roof(u){
  const f=Math.abs((u-dx)/w)
  const arch=style==='gable'?.84*Math.max(0,1-f*1.83):.31*cos(PI*f)
  const h=spring+arch-.51*f*f+.068*sin(3*u+index)
  if(!row)return h
  return T.MathUtils.lerp(h,pasture(x+u,z)-1.68+2.6-floor,smooth(Math.abs(u),w-1.08,w))
 }
 const lip=u=>.59+.09*cos(u*1.28+index)+.13*cos(u-dx)
 return {x,z,c,s,w,dx,street,floor,spring,roof,lip,row}
})
// A section runs north to south at a fixed longitude. At the doorway it
// folds back under the eave, down behind the masonry and out into the lawn.
function section(x,street){
 if(Math.abs(x)>62)return
 for(const home of cuts){
  if(home.street!==street)continue
  const {x:cx,z,c,s,w,dx,roof,lip,floor,row}=home
  const u=(x-cx)/c,edge=Math.abs(u)-w
  if(edge>=3.05)continue
  if(row&&edge>0&&x>12.5&&x<33.5)continue
  const weight=1-smooth(edge,-.21,3.05)
  const atEdge=T.MathUtils.clamp(u,-w,w)
  const join=row&&x>=12.5&&x<=33.5
  const blend=join?1:weight
  const front=z-u*s
  const cutZ=T.MathUtils.lerp(street,front,1-smooth(edge,0,3.05))
  const seam=row?smooth(Math.abs(atEdge),w-1.08,w):0
  const sill=T.MathUtils.lerp(floor,pasture(x,z)-1.68,seam)
  const top=floor+roof(atEdge)+.095
  const depth=join?T.MathUtils.lerp(lip(atEdge),.59,seam):lip(atEdge)
  // Let turf wrap over the outer jambs into the garden, with room for
  // a soft bank instead of a sheer vertical edge beside the plaster.
  const shoulder=join?0:2.55*smooth(edge,-.42,1.66)
  return {cutZ,blend,top,sill,depth,dx,u,shoulder}
 }
}
function elevation(x,z,cut,upper=false){
 const h=pasture(x,z)
 if(!cut)return h
 const {cutZ,blend,top,sill,u,dx}=cut
 const d=z-cutZ
 if(d<-.00001||upper){
  const t=Math.max(0,-d)
  const cover=top+.37*(1-exp(-t*1.65))
  return T.MathUtils.lerp(h,cover,blend*(1-smooth(t,0,5.8)))
 }
 // Flatten just the threshold, then gradually pick up the natural grade.
 const apron=sill-.07-.055*d+.016*(u-dx)*d
 const yard=T.MathUtils.lerp(h,apron,blend*(1-smooth(d,.46,6.45)))
 if(d>=cut.shoulder)return yard
 return T.MathUtils.lerp(T.MathUtils.lerp(h,top,blend),yard,smooth(d,0,cut.shoulder))
}
function level(x,z){
 if(Math.abs(x)<62&&z>-48&&z<48){
  for(const street of streets){
   if(Math.abs(z-street)>10)continue
   const cut=section(x,street)
   if(cut&&Math.abs(z-cut.cutZ)<6.5)return elevation(x,z,cut)
  }
 }
 return pasture(x,z)
}
// A smooth upper envelope keeps the orbit above the turf at the rear
// of a house without a sudden jump at the vertical face of a doorway.
export function orbitFloor(x,z){
 let floor=pasture(x,z)
 for(const street of streets){
  if(Math.abs(z-street)>11)continue
  const cut=section(x,street)
  if(!cut)continue
  const d=z-cut.cutZ
  const above=elevation(x,Math.min(z,cut.cutZ),cut,true)
  const lawn=elevation(x,z,cut)
  floor=Math.max(floor,lawn,T.MathUtils.lerp(above,lawn,smooth(d,.95,3.8)))
 }
 return floor
}
const eye=(label,x,z,up,zoom,yaw,tilt)=>({label,x,z,focus:level(x,z)+up,zoom,yaw,tilt})
export const shireViews={
 bagend:eye('Bag End',0,-33.5,1.79,13.7,-.21,1.38),
 row:eye('Bagshot Row',23,2.4,1.59,8.35,-.12,1.298),
 party:eye('Party Field',-6,2,2.1,11,.39,1.30),
 mill:eye('The Mill',-16,16,2.83,8.52,-.44,1.27),
 bridge:{label:'Stone Bridge',x:0,z:26,focus:2,zoom:8,yaw:-1.39,tilt:1.27},
 dragon:eye('The Green Dragon',17,39,2.58,8.46,PI+.49,1.31)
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
export function hobbiton(){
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
 scene.fog=new T.Fog(0xd0d5be,100,280)
 const tiles=load('hobbiton/shire.webp'),door=load('hobbiton/doors.webp')
 const mat=(options={})=>new T.MeshStandardMaterial({roughness:.89,...options})
 const plain=mat(),leaves=mat({map:load('oak.webp'),alphaTest:.47,side:T.DoubleSide})
 const aged=mat({map:tiles,bumpMap:tiles,bumpScale:.053,side:T.DoubleSide})
 const facades=load('hobbiton/facades.webp')
 const masonry=mat({map:facades,bumpMap:facades,bumpScale:.047,side:T.DoubleSide})
 const pigment=mat({map:facades,bumpMap:facades,bumpScale:.055})
 pigment.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
   float grain=texture2D(map,vMapUv).r;
   diffuseColor.rgb*=.41+1.83*grain;
  `)
 }
 const lamp=mat({emissive:0xffa339,emissiveIntensity:1.14})
 const frames=mat({map:door,bumpMap:door,bumpScale:.075})
 const types={
  block:[new T.BoxGeometry(),plain],post:[new T.CylinderGeometry(.84,1,1,10),plain],
  sphere:[new T.SphereGeometry(1,12,8),plain],bud:[new T.IcosahedronGeometry(1),plain],
  ring:[new T.TorusGeometry(1,.083,8,42),plain],disc:[new T.CircleGeometry(1,48),frames],
  leaf:[new T.PlaneGeometry(),leaves],glow:[new T.SphereGeometry(1,10,7),lamp],
  barrel:[new T.CylinderGeometry(1,1,1,14),plain],pennant:[new T.ConeGeometry(1,1,3),plain]
 }
 for(const [key,q] of Object.entries({stone:1,plank:2,straw:3})){
  const g=new T.BoxGeometry(),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(q%2)*.5+.008+.484*uv.getX(i),(q<2?.5:0)+.008+.484*uv.getY(i))
  types[key]=[g,aged]
 }
 for(const [key,g,q,m] of [
  ['brick',new T.BoxGeometry(),0,masonry],['board',new T.BoxGeometry(),2,masonry],
  ['painted',new T.CircleGeometry(1,48),2,pigment],['flag',new T.CylinderGeometry(1,1,1,8),3,masonry]
 ]){
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,q%2*.5+.01+.48*uv.getX(i),(q<2?.5:0)+.01+.48*uv.getY(i))
  types[key]=[g,m]
 }
 const batches={},o=new T.Object3D()
 function emit(key,color,idx=0){
  o.updateMatrix()
  ;(batches[key]??=[]).push([o.matrix.clone(),new T.Color(color).multiplyScalar(.91+.16*rand()),idx])
 }
 function put(key,x,y,z,w,h,d,color=0xffffff,a=0,rx=0,rz=0,idx=0){
  o.position.set(x,y,z);o.rotation.set(rx,a,rz,'YXZ');o.scale.set(w,h,d)
  emit(key,color,idx)
 }
 const oak=0x5d3920,trim=0x39251a,cream=0xe6d7ae,iron=0x35312b,slate=0x8e8475
 const up=new T.Vector3(0,1,0)
 function stick(a,b,r,color=oak,kind='post'){
  const dir=new T.Vector3().subVectors(b,a)
  o.position.lerpVectors(a,b,.5)
  o.scale.set(r,dir.length()+.017,r);o.quaternion.setFromUnitVectors(up,dir.normalize())
  emit(kind,color)
 }
 const v=(x,y,z)=>new T.Vector3(x,y,z)
 const ground=(x,z,h=0)=>v(x,level(x,z)+h,z)
 function mesh(g,m,tag,cast=true){
  const item=new T.Mesh(g,m)
  item.receiveShadow=true;item.castShadow=cast;item.userData[tag]=true;scene.add(item)
  return item
 }
 // Organic surfaces are laid out in strips so turf, paths and thatch curve with the hills.
 const sheets={}
 function sheet(tag,n,m,point,texture){
  const b=sheets[tag]??={positions:[],indices:[],uv:[],edge:[]}
  const start=b.positions.length/3
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const u=i/n,w=j/m,p=point(u,w)
   b.positions.push(p.x,p.y,p.z);b.uv.push(...texture(u,w,p))
   if(tag==='path')b.edge.push(u)
   if(i<n&&j<m){
    const a=start+j*(n+1)+i
    b.indices.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)
   }
  }
 }
 const tile=(q,u,w)=>[q%2*.5+.009+.482*u,(q<2?.5:0)+.009+.482*w]
 // Use one indexed mesh, including the soil above every door. Insert extra
 // samples along each frontage so even slanted walls meet the grass cleanly.
 const coords=[],uvs=[],colors=[],indices=[]
 const hue=new T.Color(),straw=new T.Color(0xcbd98e),mud=new T.Color(0x83684f)
 const longitudes=[]
 for(let i=0;i<=560;i++){
  const sign=Math.sign(i-280),k=Math.abs(i-280)
  longitudes.push(sign*(k<=204?k/3:68+172*((k-204)/76)**1.37))
 }
 let stride
 for(const x of longitudes){
  const start=coords.length/3
  function vertex(z,y){
   coords.push(x,y,z);uvs.push(x/9,(z-.57*y)/9)
   const patch=.5+.3*sin(x*.18+cos(z*.14))+.2*sin(z*.23+x*.13)
   hue.setHex(0x8dbd65).lerp(straw,patch).multiplyScalar(.96+.047*sin(x*2.9+z*2.4))
   const hedgerow=x+7*sin(z*.058)+.35*z
   const fieldTint=.5+.24*sin(.074*z+.017*x)+.26*cos(.112*hedgerow)
   hue.multiplyScalar(1-.12*smooth(y,2,14))
   hue.lerp(straw,.49*fieldTint*smooth(Math.abs(hedgerow),48,100))
   if(y<.45)hue.lerp(mud,.7)
   colors.push(hue.r,hue.g,hue.b)
  }
  let prev=-240
  // Carry the dense samples used under the bridge around the bends as
  // well. Keep the two outside boundaries fixed on the world terrain.
  const shift=Math.abs(x)<=68?0:river(x)-26
  function span(end,n){
   for(let j=0;j<n;j++){
    const t=prev+(end-prev)*j/n
    const z=t+shift*(t<10?(240+t)/250:t>42?(240-t)/198:1)
    vertex(z,level(x,z))
   }
   prev=end
  }
  span(-86,53)
  span(-52,35)
  for(const [i,street] of streets.entries()){
   if(Math.abs(x)>68){
    span(street-1,[31,47,45,87][i])
    span(street+.28,12)
    continue
   }
   const cut=section(x,street),z=cut?.cutZ??street
   const blend=cut?.blend??0
   span(z-1,[31,47,45,87][i])
   for(const d of [-1,-.68,-.44,-.21,0]){
    const overhang=blend*(cut?.depth??0)*smooth(d,-1,0)*(1-smooth(cut?.shoulder??0,0,.81))
    vertex(z+d+overhang,elevation(x,z+d,cut,true))
   }
   // The folded portion is hidden inside the wall except at the grassy jambs.
   const top=elevation(x,z,cut,true),reach=cut?.shoulder??0
   const fold=blend*(1-smooth(reach,0,.81))
   vertex(z+.04-.15*fold,top-.12*fold)
   for(let j=1;j<=6;j++){
    const d=j*(reach+.24-.21*fold)/6
    vertex(z+d-.091*fold*(1-j/6),elevation(x,z+d,cut))
   }
   prev=z+reach+.28-.22*fold
  }
  span(55,41);span(89,32);span(240,55);vertex(240,level(x,240))
  stride=coords.length/3-start
  if(start)for(let k=start;k<start+stride-1;k++){
   indices.push(k-stride,k+1-stride,k,k,k+1-stride,k+1)
  }
 }
 const field=new T.BufferGeometry()
 field.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 field.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 field.setIndex(indices)
 field.setAttribute('color',new T.Float32BufferAttribute(colors,3));field.computeVertexNormals()
 const meadow=mat({map:load('minas-cinema/meadow.webp'),vertexColors:true})
 meadow.onBeforeCompile=s=>{
  s.uniforms.sward={value:tiles}
  s.fragmentShader='uniform sampler2D sward;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  vec2 slopeUV=vMapUv*1.78;
  vec3 turf=textureGrad(sward,fract(slopeUV)*.48+vec2(.01,.51),.48*dFdx(slopeUV),.48*dFdy(slopeUV)).rgb;
  vec3 broad=texture2D(map,vMapUv*.219+vec2(.21,.57)).rgb;
  diffuseColor.rgb=(diffuseColor.rgb*.91+turf*.79)*vec3(.82,.99,.67)*(.78+.85*broad.g);
  `)
 }
 mesh(field,meadow,'townLandscape')
 const channel=longitudes.filter(x=>x>=-146&&x<=142)
 sheet('stream',14,channel.length-1,(u,t)=>{
  const x=channel[Math.round(t*(channel.length-1))]
  return v(x,.038*sin(x*3+u*5)+.011*cos(x+u*16),river(x)+13*breadth(x)*(u-.5))
 },(u,t)=>[u*2,t*49])
 const roadSamples=[]
 function walk(coords,width,taperEnds=0){
  const path=new T.CatmullRomCurve3(coords.map(([x,z])=>ground(x,z)))
  const n=Math.ceil(path.getLength()/.35)
  sheet('path',6,n,(u,t)=>{
   const p=path.getPoint(t),d=path.getTangent(t)
   if(u===0)roadSamples.push([p.x,p.z,width*.53+.62])
   const taper=(taperEnds===2?smooth(t,0,.14):1)*(taperEnds?1-smooth(t,.84,1):1)
   const off=taper*width*(u-.5)*(.96+.076*sin(t*34)+.046*sin(t*79))
   return ground(p.x+d.z*off,p.z-d.x*off,.08+.025*sin(PI*u))
  },(u,t)=>[u*width*.54,t*n*.173])
 }
 walk([[0,-29.54],[.7,-27.8],[4,-23],[5,-17],[3,-12],[0,-4],[0,2],[1,11],[0,18]],2.46)
 walk([[-67,10],[-62,4],[-57,-10],[-40,-6],[-24,-10],[-9,-12],[3,-12],[17,-10],[34,-10],[56,-5],[68,-9],[80,-24],[98,-27]],2.1,2)
 walk([[-68,8],[-62,12],[-38,8],[-15,8],[0,14],[18,10],[39,9],[65,10],[74,4],[80,-24]],2.36,2)
 walk([[0,34],[1,40],[-3,54],[2,67],[15,80],[21,99],[13,119]],3.1,1)
 walk([[-94,31],[-76,44],[-55,46],[-42,45],[-26,43],[-19,41],[1,38],[16,38],[28,38],[47,50],[55,71],[41,84],[25,88],[16,85]],2.61,2)
 function tree(x,y,z,h,spread=.38){
  const crown=v(x+.11*h,y+h*.52,z)
  stick(v(x,y-.45,z),crown,h*.062,0x51412e)
  for(let j=0;j<10;j++){
   const a=j*2.399,r=h*spread*(.43+.55*rand())
   const end=v(x+sin(a)*r,y+h*(.68+rand()*.21)-r*.39,z+cos(a)*r)
   stick(v(x+.08*h,y+h*.36,z),end,h*.025,0x54402d)
   for(let k=0;k<4;k++){
    const t=k*1.73+j
    put('leaf',end.x+.08*h*sin(t),end.y+h*(rand()-.28)*.18,end.z+.08*h*cos(t),h*(.41+rand()*.25),h*(.4+rand()*.2),1,[0xd2d991,0xdadb9c,0x9caa78,0xb7ce81][j%4],t,-.31-k*.39,.3-rand()*.6)
   }
  }
 }
 function fence(points,space=1.55,high=.89){
  const path=new T.CatmullRomCurve3(points.map(([x,z])=>ground(x,z)))
  const count=Math.ceil(path.getLength()/space)
  let prev
  for(let i=0;i<=count;i++){
   const p=path.getPoint(i/count),h=high*(.94+.14*rand())
   p.y=level(p.x,p.z)
   put('plank',p.x,p.y+h*.46,p.z,.115,h*1.13,.14,0xbca88e,rand()*.4,0,.08-rand()*.16)
   if(prev)for(const d of [.36,.81]){
    stick(prev.clone().addScaledVector(up,d*h),p.clone().addScaledVector(up,d*h),.083,0xc3aa93,'plank')
   }
   prev=p
  }
 }
 const flowers=[0xe96840,0xffdb69,0xb1476a,0xf5ebca,0x8560ba,0xf2914b]
 function bush(x,y,z,size=.65,bloom=true){
  const color=flowers[Math.floor(rand()*flowers.length)]
  for(let k=0;k<4;k++){
   put('leaf',x,y+size*.3,z,size*1.74,size*1.27,1,0xb7cb83,1.82*k,-k*.39)
   if(bloom)for(let l=0;l<3;l++){
    const a=rand()*tau,r=rand()*size*.61
    put('bud',x+r*sin(a),y+size*(.84+rand()*.28)-r*.38,z+r*cos(a),.067,.073,.06,color)
   }
  }
 }
 function local(x,y,z,a){
  const at=(u,b,d)=>v(x+u*cos(a)+d*sin(a),y+b,z+d*cos(a)-u*sin(a))
  const part=(type,u,b,t,w,h,d,col,ang=0,rx=0,rz=0,index=0)=>{
   const p=at(u,b,t);put(type,p.x,p.y,p.z,w,h,d,col,a+ang,rx,rz,index)
  }
  function round(u,b,t,r,id){
   part('post',u,b,t,r*1.15,.22,r*1.15,trim,0,PI/2)
   part('disc',u,b,t+.137,r,r,1,0xffffff,0,0,0,id)
   part('ring',u,b,t+.16,r*1.04,r*1.04,r*1.16,oak)
   if(id!==3){
    part('sphere',u,b,t+.22,.093,.093,.085,0xc39844)
    part('ring',u,b,t+.12,r*1.19,r*1.19,r*.84,trim)
    for(let i=0;i<24;i++){
     const angle=i*tau/24
     part('stone',u+sin(angle)*r*1.29,b+cos(angle)*r*1.29,t,.32*r,.18*r,.36,0xd5b18c,0,0,-angle)
    }
   }else{
    part('plank',u,b-r-.11,t+.11,r*2.7,.12,.55,0xbda288)
   }
  }
  return {at,part,round}
 }
 const people=crowd(scene,put,load('hobbiton/people.webp'))
 function hob(type,x,z,angle,size=1,h=level(x,z)){
  people.add(type,x,z,angle,h+.06,size*.77)
 }
 function chimney(at,side,bottom,top){
  const pos=at(side,0,-2.36)
  const x=pos.x,z=pos.z,h=top-bottom
  put('stone',x,pos.y+(top+bottom)/2,z,.79,h,.86,0xc68a62)
  for(const s of [-1,1]){
   put('barrel',x+.19*s,pos.y+top+.28,z,.148,.64,.148,0x854323)
   put('barrel',x+.19*s,pos.y+top+.61,z,.188,.09,.188,0xc48b66)
   put('barrel',x+.19*s,pos.y+top+.659,z,.132,.025,.132,0x261d15)
  }
  for(const b of [bottom,top-.24,top])put('stone',x,pos.y+b,z,1.04,.17,1.08,0xebd2b0)
 }
 function cottage([x,z,a,w,dx,r,paint,wall,style,yard,windows],index){
  const hero=index===0,row=index>=9&&index<=11
  const {floor:y,spring,roof,lip}=cuts[index]
  const {at,part}=local(x,y,z,a)
  const pad=(u,d,b=0)=>{
   const p=at(u,0,d);p.y=level(p.x,p.z)+b;return p
  }
  const gable=style==='gable',half=style==='timber',low=style==='low'
  const point=(u,t=0)=>{
   const p=at(u,roof(u),lip(u)-10.2*t)
   if(t>0)p.y=level(p.x,p.z)
   return p
  }
  for(const s of [-1,1]){
   if(row&&(s>0?index<11:index>9))continue
   for(let i=0;i<13;i++){
    const p=pad((w+.2+rand()*1.34)*s,1.12+rand()*.95)
    bush(p.x,p.y,p.z,.7+rand()*.89,i%5===0)
   }
  }
  // Continuous plaster or masonry with a rubble plinth, following the turf eave.
  for(const base of [false,true]){
   const count=base?Math.ceil(w*.83):Math.ceil(w*.46)
   for(let k=0;k<count;k++)sheet('front',28,8,(u,t)=>{
    const f=((u+k)*2/count-1)*w,top=base?.32:roof(f)
    return at(f,top-(top+1.42)*t,base?.048:0)
   },(u,t,p)=>tile(base?3:wall,k%2?1-u:u,(p.y-y+1.42)/(base?1.77:5.54)))
  }
  sheet('front',54,2,(u,t)=>{
   const p=point((2*u-1)*w)
   return at((2*u-1)*w,p.y-y-.06,(p.z-z+(2*u-1)*w*sin(a))/cos(a)*(1-t)-t*.07)
  },(u,t)=>tile(2,u,t))
  for(let i=0;i<36;i++){
   const u=(i/18-1)*w,p=point(u),q=point(u+w/18)
   stick(p,q,.145,0xa4856c,'board')
   for(let j=0;j<3;j++){
    const l=point(u+j*w/54)
    put('leaf',l.x,l.y+.08,l.z,.51,.28+.37*rand(),1,0x93bd65,a,-rand()*.82,rand())
   }
  }
  const timber=0x8e7155
  const beam=(u,h,b,k,d=.11,size=.15)=>stick(at(u,h,d),at(b,k,d),size,timber,'board')
  for(const s of [-1,1]){
   const u=dx+s*(r+.49)
   if(!low){
    beam(u,-.76,u,roof(u),.16,.19)
    if(half||hero)beam(u,roof(u)-.91,u+s*.74,roof(u+s*.74)-.04,.17)
   }
   if(half||hero||gable){
    beam(w*.93*s,-1.34,w*.93*s,roof(w*.93*s))
    if(half)beam(s*(w-.94),.41,s*(w-.28),roof(w*s)-.12)
   }
   if(gable){
    for(let j=0;j<9;j++){
     const off=j*.24,peak=spring+.88
     part('board',dx+s*(off+.12),peak-(off+.12)*.41,.63,.298,.128,1.4,0x8d7560,0,0,-s*.39)
    }
    beam(dx,spring+.88,dx+s*2.23,spring-.03,1.32,.19)
    beam(u,-.63,u,spring+.23,1.04,.13)
   }
  }
  // Individually set radial bricks with recessed mortar, oak trim and brasswork.
  function arch(u,b,rad,brick){
   const n=rad>.6?33:15
   part('ring',u,b,.165,rad,rad,.91,0x83533c)
   for(let i=0;i<n;i++){
    const th=PI*(i/(n-1)-.5)
    part('block',u+sin(th)*rad,b+cos(th)*rad,.176,rad*PI/n*.96,brick,.325,
     [0x9e5438,0xb5664c,0x8c4d39,0xa4694f][Math.floor(rand()*4)],0,0,-th)
   }
  }
  const b=r+.115
  const tint={teal:0x116253,blue:0x1767a6,wine:0xaa4145}[paint]
  part('post',dx,b,.127,r*1.19,.32,r*1.19,trim,0,PI/2)
  if(tint){
   part('painted',dx,b,.31,r,r,1,tint)
   if(paint==='blue'){
    for(const s of [-1,1]){
     part('board',dx+s*.68*r,b,.34,.11,1.62*r,.14,timber)
     part('block',dx+s*.816*r,b,.335,.203,1.1*r,.073,trim)
     part('block',dx+s*.816*r,b+.23,.382,.18,.43,.045,0x8b9993)
    }
   }
  }else part('disc',dx,b,.31,r,r,1,0xffffff,0,0,0,{green:0,gold:1,red:2}[paint])
  part('ring',dx,b,.329,1.042*r,1.042*r,1.37,half?0x70462c:trim)
  if(!half&&!low||hero)arch(dx,b,r*1.21,.23)
  if(paint==='gold'||paint==='blue'){
   part('board',dx,b+.42,.37,.398,.398,.094,0xe4c89d,0,0,PI/4)
   part('block',dx,b+.42,.427,.291,.291,.05,0x253339,0,0,PI/4)
  }
  if(paint==='wine')part('barrel',dx,b+.4,.38,.095,.075,.095,iron,0,PI/2)
  part('sphere',dx,b,.412,.092,.092,.089,hero?0xe2af4d:0x986837)
  for(const u of windows){
   const h=low?1.13:1.26+.115*cos(u+index)
   const size=.335+.123*rand()
   if(low||yard==='wash'&&u>0){
    part('board',u,h,.134,.86,1.17,.23,timber)
    for(const s of [-1,1])for(const t of [-1,1])part('block',u+s*.165,h+.23*t,.26,.267,.39,.066,0x766451)
    part('plank',u,h+.65,.32,1.17,.108,.83,0x92755b,0,.23)
   }else{
    part('disc',u,h,.16,size,size,1,0xc3b69e,0,0,0,3)
    part('ring',u,h,.204,size*1.06,size*1.06,.87,hero?0x2a503a:oak)
    if(!half)arch(u,h,size+.15,.175)
   }
   part('board',u,h-.59,.29,1.16,.118,.51,timber)
   if(hero||yard==='hedge'){
    part('plank',u,h-.72,.42,1.12,.26,.42,0x876f57)
    for(let j=-1;j<2;j++){const p=at(u+j*.36,h-.62,.43);bush(p.x,p.y,p.z,.33)}
   }
  }
  // Lamps and trailing vines are anchored to the edge of each eave.
  const lampU=gable?dx:dx+1.48*(dx>0?-1:1)
  const lampH=gable?spring+.58:roof(lampU)-.08,lampD=gable?1.13:.46
  part('post',lampU,lampH-.14,lampD,.019,.34,.02,iron)
  part('glow',lampU,lampH-.44,lampD,.109,.173,.11,0xf5b748)
  for(const dh of [-.61,-.26])part('barrel',lampU,lampH+dh,lampD,.152,.068,.152,iron)
  for(let i=0;i<9;i++){
   const u=(rand()*2-1)*w,top=point(u)
   for(let j=0;j<(Math.abs(u-dx)<r?3:Math.abs(u)>w-.69?14:4+3*rand());j++){
    put('leaf',top.x+cos(a)*.14*sin(j)+.14*sin(a),top.y-.12*j,top.z-sin(a)*.14*sin(j)+.14*cos(a),.73,.69,1,0x71a869,a+rand()-.5,-.4*rand(),.5-rand())
   }
  }
  for(const s of hero?[-1,1]:[index%2?-1:1]){
   const u=w*s*.65,p=point(u,.31),high=.74+rand()*(row?.69:1.04)
   put('brick',p.x,p.y+high*.5-.71,p.z,.72,high+1.48,.65,0xeccbbb,a)
   for(let j=0;j<2;j++)put('brick',p.x,p.y+high-j*.26,p.z,.858,.139,.806,0xf9dfc3,a)
   put('block',p.x,p.y+high+.073,p.z,.49,.032,.41,iron,a)
  }
  if(row&&index!==9){
   for(let j=0;j<20;j++){
    const u=-w+.46*sin(j*2.39),d=1.44+rand()*3.32,p=pad(u,d)
    bush(p.x,p.y,p.z,.74+rand()*.74,j%7===0)
   }
  }
  if(hero)tree(x+1.5,level(x+1.5,z-5),z-5,13.2,.46)
  const bend=hero?0:Math.sign(-dx||1)*(.46+rand()*.41)
  const pathX=t=>dx+bend*smooth(t,0,1)+.19*sin(t*tau)
  const reach=hero?4.8:5.54
  const exit=pad(pathX(1),reach)
  // Vary the length and bearing of each weathered flagstone.
  for(let i=0;i<10;i++){
   const t=i/9,p=pad(pathX(t),.4+(reach-.4)*t,.05)
   put('flag',p.x,p.y-.139,p.z,(hero?1.03:.7)+rand()*.15,.242,.335+rand()*.055,0xe5ddd7,a+rand()*.58)
  }
  const side=dx>0?-1:1
  const spot=pad(dx+side*2.08,2.1)
  const prop=local(spot.x,spot.y,spot.z,a+.1)
  if(yard==='logs'){
   for(let j=0;j<4;j++)for(let k=0;k<5-j;k++){
    const u=(k-2+j*.5)*.212
    prop.part('barrel',u,.119+.186*j,0,.108,.7,.111,oak,0,PI/2)
    prop.part('barrel',u,.119+.186*j,.35,.086,.04,.088,0xc79962,0,PI/2)
   }
  }else if(yard==='pumpkin'){
   prop.part('board',0,.61,0,1.51,.1,.76,0xb69b77)
   for(const s of [-1,1])prop.part('board',.58*s,.25,0,.15,.69,.6,0xb79a7a)
   for(let j=-1;j<3;j++){
    const size=j===2?.37:.16+.06*rand(),u=j*.47-.12,h=j===2?size:.65+size
    for(let i=0;i<9;i++)prop.part('sphere',u+size*.61*cos(i*.698),h,size*.61*sin(i*.698),size*.55,size,size*.55,0xd66d23)
    prop.part('post',u,h+size,0,.038,.21,.038,0x584124)
   }
  }else if(yard==='wash'){
   const A=point(-2.01,.29),B=point(2.12,.29)
   for(const p of [A,B]){
    p.y+=1.61;stick(p.clone().addScaledVector(up,-1.95),p,.051,oak)
   }
   for(let j=0;j<7;j++){
    const sag=t=>A.clone().lerp(B,t).addScaledVector(up,-.28*sin(t*PI))
    stick(sag(j/7),sag((j+1)/7),.013,cream)
    const p=sag((j+.5)/7),len=.43+.42*rand()
    if(j!==1)put('block',p.x,p.y-len/2,p.z,.47,len,.029,[0xe6d9bb,0x526d93,0xaa5648,0x95afb8][j%4],a,.11,rand()*.17-.08)
   }
  }
  for(const s of [-1,1]){
   const edge=pathX(1)+s*.94,end=s*(w-.24)
   const pts=[pad(end,1.42),pad(end,4.27),pad(end*.86,4.97),pad(edge,5.08)]
   if(yard!=='steps'||hero)fence(pts.map(p=>[p.x,p.z]),1.19,.74)
   if(row||yard==='pumpkin'||yard==='wash'){
    const n=Math.ceil(Math.abs(end*.86-edge)/.209)
    for(let i=0;i<n;i++){
     const u=edge+(end*.86-edge)*i/n,p=pad(u,5.025),h=.73+.18*rand()
     put('board',p.x,p.y+h*.45,p.z,.166,h,.079,0xcfbe9f,a,0,.095-rand()*.19)
    }
   }
   for(let j=0;j<(hero?36:20);j++){
    const d=.79+rand()*4.15,start=pathX(d/reach)+s*1.07
    const u=start+(s*w-start)*rand()
    if(side===s&&['logs','pumpkin'].includes(yard)&&Math.abs(u-dx)<3&&d<2.87)continue
    const p=pad(u,d),size=(.34+.63*rand())*(yard==='hedge'?1.26:1)
    bush(p.x,p.y,p.z,size,j%3!==0)
   }
  }
  if(hero){
   hob(0,-.8,z+1.52,.62);hob(1,.79,z+2.29,-1.07)
  }else if(index===9){
   hob(3,14.53,7.44,.95);hob(2,15.57,7.54,-1.19)
  }else if([1,2,4,6,8,12,13,16].includes(index)){
   const p=pad(pathX(.41),2.36,.1)
   hob(index%5,p.x,p.z,a-.36,1,p.y)
  }
  return [exit.x,exit.z]
 }
 plots.forEach((plot,i)=>{
  const [x,z]=plot,exit=cottage(plot,i)
  if(i===0)return
  if(z<-26)walk([exit,[x*.74,-29],[4,-23]],1.25)
  else walk([exit,[exit[0]+1,z>20?(x<0?42:47):z< -7?-10:9]],1.29)
 })
 // Timbered mill and inn. Sagged ridges, deep straw eaves and gable end timbers.
 function lodge(x,z,a,w,h,d,mill){
  const y=level(x,z)+.07
  const {at,part,round}=local(x,y,z,a)
  part('stone',0,-.34,0,w,3,d,0xcbc1aa)
  part('block',0,(h+1)*.5,0,w-.12,h-1,d-.14,cream)
  const rise=mill?3.84:3.26
  for(const s of [-1,1]){
   for(let k=0;k<21;k++){
    const u=(k+.5)/21-.5,H=rise*(1-2*Math.abs(u))
    part('block',s*w*.49,h-.2+H*.5,d*u,.34,H+.37,d/20,cream)
   }
   for(let i=-2;i<=2;i++){
    const f=i*.18,roof=rise*(1-2*Math.abs(f))
    part('plank',s*w*.5,(roof+h)/2,d*f,.23,h+roof,.22,0x714326)
   }
   for(let k=0;k<=8;k++){
    const u=w*(k/8-.5)
    part('plank',u,h*.5,s*d*.5,.21,h,.23,0x775331)
    if(k<8){
     const dir=k%2?1:-1
     stick(at(u,dir>0?h*.55:h,s*d*.5),at(u+w/8,dir>0?h:h*.55,s*d*.5),.145,oak,'plank')
    }
   }
   for(const b of [1,h*.64,h])part('plank',0,b,s*d*.5,w+.44,.22,.28,0x805831)
   function roofPoint(u,t){
    const sag=-.45*sin(PI*u)+.088*cos(u*15)
    return at((u-.5)*(w+1.62),h+rise+.82+sag-(rise+1.03)*t+.24*sin(t*PI),s*t*(d*.5+1.06))
   }
   sheet('thatch',42,12,roofPoint,(u,t)=>tile(3,u,1-t))
   for(let i=0;i<36;i++){
    const p=roofPoint(i/36,1),q=roofPoint((i+1)/36,1)
    stick(p,q,.32,0xc99653,'straw')
   }
   for(const u of [0,1])for(let i=0;i<10;i++)stick(roofPoint(u,i/10),roofPoint(u,(i+1)/10),.29,0xbc914c,'straw')
   for(const f of [-.37,-.185,.185,.37]){
    const face=s===1?round:local(x,y,z,a+PI).round
    face(w*f,2.13,d*.5+.09,.61,3)
   }
  }
  for(let i=0;i<26;i++){
   const u=i/26,b=h+rise+.84-.45*sin(PI*u)+.088*cos(u*15)
   part('straw',(u-.48)*(w+1.61),b,0,(w+2.5)/26,.36,.83,0xcdb088)
  }
  chimney(at,-w*.31,h-1,h+rise+1.61)
  round(0,1.26,d*.5+.17,1.13,mill?2:0)
  if(!mill){
   chimney(at,w*.37,h-1,h+rise+1.24)
   for(const s of [-1,1]){
    for(let i=0;i<14;i++){
     const p=at((2.1+rand()*(w*.5-2))*s,0,d*.5+.76+rand())
     bush(p.x,level(p.x,p.z),p.z,.56+rand()*.62)
    }
   }
   const sign=at(-2.51,2.98,d*.5+1.73)
   part('plank',-2.51,3.54,d*.5+.94,.12,.17,2.28,0xb68751)
   put('post',sign.x,sign.y,sign.z,.57,.13,.67,0x244633,a,PI/2)
   put('ring',sign.x,sign.y,sign.z-.079,.55,.63,.54,0xc9a256,a)
   for(let i=0;i<18;i++){
    const t=i*.32
    part('sphere',-2.51+.26*sin(t),2.98+.29*cos(t),d*.5+1.81,.06,.047,.03,0xd5b46d)
   }
  }
 }
 lodge(-16,13.8,0,12,5.12,7,true)
 lodge(17,44,PI,19,4.2,8.2,false)
 // Timber overshot wheel with twin rims, paddles, keyed spokes and axle.
 for(const side of [-1,1]){
  put('ring',-18.7,2.39,18.48+side*.56,2.81,2.81,1.41,oak)
  for(let j=0;j<12;j++){
   const a=tau*j/12
   put('plank',-18.7+1.34*cos(a),2.39+1.34*sin(a),18.48+side*.56,.18,2.73,.19,0xa78364,0,0,a-PI*.5)
  }
 }
 for(let i=0;i<32;i++){
  const a=i*tau/32
  put('plank',-18.7+2.84*cos(a),2.39+2.84*sin(a),18.48,.226,.44,1.43,0xac8865,0,0,a+.32)
 }
 put('barrel',-18.7,2.39,18,.38,3.64,.38,oak,0,PI/2)
 put('barrel',-18.7,2.39,19.86,.24,.14,.24,iron,0,PI/2)
 for(let i=0;i<22;i++)put('plank',-13.27+(i%6)*.62,1.04,18.12+Math.floor(i/6)*.55,.65,.16,.57,0xac8a69)
 hob(2,-13,18.32,.47,1,1.1);hob(4,-11.2,18.45,-.96,1,1.1)
 function bridgeY(z){return 1.1+2.34*Math.max(0,1-((z-26)/8.72)**2)}
 for(let i=0;i<38;i++){
  const z=17.43+i*.463,y=bridgeY(z),pitch=Math.atan(.0616*(z-26))
  put('stone',0,y-.44,z,4.14,.91,.53,0xe4ddca,0,pitch)
  for(const s of [-1,1]){
   put('stone',s*1.98,y+.27,z,.41,.83,.5,0xe0d5be,0,pitch)
   put('stone',s*1.98,y+.72,z,.55,.18,.51,0xebd9be,0,pitch)
   const arch=Math.sqrt(Math.max(0,5.03**2-(z-26)**2))*.61-.55
   if(arch<y-.56)put('stone',s*1.78,(arch+y-.54)*.5,z,.68,y-.51-arch,.52,0xb7af97)
  }
 }
 for(const s of [-1,1])for(let i=0;i<29;i++){
  const a=PI*(i+.5)/29
  put('stone',s*2.08,3.05*sin(a)-.45,26+5.04*cos(a),.33,.5,.61,0xf6e6c6,0,Math.atan2(3.05*cos(a),5.04*sin(a)))
 }
 for(let i=0;i<3;i++)hob([3,0,4][i],i%2?.55:-.39,23+i*2.19,i===2?3.5:.38,.96,bridgeY(23+i*2.19))
 // The Party Tree, bunting, suspended lanterns and outdoor supper tables.
 tree(-9,level(-9,-1),-1,15.2,.53)
 function garland(x,z,u,w){
  const A=ground(x,z,4.05),B=ground(u,w,4.05)
  for(const p of [A,B])stick(p.clone().addScaledVector(up,-4.18),p,.081)
  const span=A.distanceTo(B),n=Math.ceil(span/.51)
  for(let i=0;i<n;i++){
   const sag=t=>A.clone().lerp(B,t).addScaledVector(up,-Math.sin(t*PI)*.91)
   const p=sag(i/n)
   stick(p,sag((i+1)/n),.019,trim)
   if(i%4===0){
    put('glow',p.x,p.y-.26,p.z,.164,.232,.164,0xffc777)
    for(const y of [-.04,-.48])put('barrel',p.x,p.y+y,p.z,.092,.044,.091,iron)
   }else put('pennant',p.x,p.y-.24,p.z,.205,.48,.12,[0xa74132,0xc38932,0x597457,0x416573,0xe2c57f][i%5],Math.atan2(w-z,u-x),PI)
  }
 }
 for(const pair of [[-18,-7,-3,-5],[-3,-5,-2,7],[-2,7,-19,5],[-19,5,-18,-7],[-18,-7,-2,7],[9,36,23,37]])garland(...pair)
 function supper(x,z,a){
  const {part}=local(x,level(x,z),z,a)
  for(let i=-2;i<=2;i++)part('plank',i*.201,.79,0,.2,.11,3.16,0xcdab83)
  for(let s of [-1,1]){
   part('plank',s*.86,.43,0,.36,.15,3.04,0xcaa174)
   for(let b of [-1,1]){
    part('post',s*.36,.29,b*1.25,.079,1.02,.08,oak)
    part('post',s*.86,.11,b*1.11,.072,.6,.073,oak)
   }
  }
  for(let i=-2;i<=2;i++){
   part('barrel',.17*(i%2),.87,i*.58,.18,.05,.18,0xd2c3a2)
   part('sphere',.17*(i%2),.95,i*.58,.154,.087,.11,i%2?0xb24e1f:0xc49143)
   part('barrel',-.33,1.01,i*.58,.074,.29,.074,0x674225)
  }
 }
 for(const [x,z,a] of [[-15,-2,.07],[-5,1.7,-.21],[-12,3,.36],[10,37.75,.22],[23,38,-.2]])supper(x,z,a)
 for(const [i,x,z,a] of [[3,-7.12,2,.75],[2,-6.76,3.12,3.29],[0,-3.1,2.4,-1.7],[4,-9,4.4,1.87],[1,-10,5.61,2.45],[3,-14,2,-1.28],[2,-16.5,-1,1.3],[1,-13,-2,-1.65],[0,16.3,38.81,-2.61],[3,15.31,37.48,.61],[2,11.51,37,-1.46],[4,21.5,38,1.37],[1,24.6,37,-.61],[4,4,-9,1.37],[2,5,-9.41,-1.51]])hob(i,x,z,a)
 for(const s of [-1,1]){
  fence([[s*3.1,17],[s*7,16],[s*8.15,12]],1.7,1.03)
  fence([[s*2.43,41],[s*3.87,49],[s*4.86,60]],2.34,1)
  for(let i=0;i<205;i++){
   const x=(rand()-.5)*147,z=river(x)+s*(6.34*breadth(x)+rand()*2.2)
   if(Math.abs(x)<3||x<-8&&x>-24&&s===-1||x>4&&x<28&&s>0)continue
   if(!roadSamples.some(([u,v,r])=>(x-u)**2+(z-v)**2<r*r))bush(x,level(x,z),z,.46+rand()*.82,i%4===0)
  }
 }
 // Copse edges follow the contours. Leave open paddocks on the sunny
 // side and trees along the headwaters, rather than a ring around town.
 function clear(x,z){
  return Math.abs(z-river(x))>7.5*breadth(x)&&
   !plots.some(([u,w])=>Math.abs(x-u)<9&&z>w-2&&z<w+16)&&
   !roadSamples.some(([u,w,r])=>(x-u)**2+(z-w)**2<(r+1.6)**2)
 }
 for(const [u,w,rx,rz,count] of [
  [-91,-47,34,26,61],[-118,-26,24,33,48],[-43,-62,29,25,34],
  [11,-116,41,21,35],[35,-43,18,12,11],[106,-51,36,47,38],
  [-93,41,28,21,30],[-43,83,37,29,44],[47,112,37,22,33],[98,20,18,32,28],[-37,112,29,22,22],[6,70,21,17,14],[-60,-24,14,28,9]
 ]){
  for(let i=0;i<count;i++){
   const x=u+(rand()+rand()-1)*rx,z=w+(rand()+rand()-1)*rz
   if(clear(x,z))tree(x,level(x,z)-.23,z,3+rand()*8.1)
  }
 }
 for(const side of [-1,1])for(let i=0;i<68;i++){
  const x=(i%2?1:-1)*(57+rand()*76)
  const z=river(x)+side*(breadth(x)*7.5+rand()*7)
  if(!clear(x,z))continue
  if(rand()<.43)tree(x,level(x,z)-.16,z,4+rand()*5.6)
  else bush(x,level(x,z),z,1+rand()*1.7,false)
 }
 // Narrow hedges divide the pasture, with gaps at the lanes.
 for(const [a,b,c,d] of [[-51,55,-86,89],[-29,48,-34,81],[6,55,46,68],
  [34,98,63,70],[-57,-33,-19,-60],[40,-36,85,-81],[71,-30,112,-8]]){
  const n=Math.ceil(hypot(c-a,d-b)/1.4)
  for(let i=0;i<=n;i++){
   const t=i/n,x=a+(c-a)*t+1.1*sin(t*9),z=b+(d-b)*t+sin(t*12)
   if(clear(x,z))bush(x,level(x,z),z,1.1+rand()*.58,false)
  }
 }
 for(const [x,z] of [[-17,-30],[12,-24],[41,-17],[-39,1],[40,-4],[8,6],[-23,3],[-25,12],[38,16],[9,14],[-8,37],[31,43],[46,10],[-53,9],[57,8],[6,46]])tree(x,level(x,z),z,6+rand()*4)
 for(let i=0;i<94;i++){
  const x=rand()*104-52,z=rand()*80-35
  if(Math.abs(z-river(x))<10||Math.abs(x)<18||z<-13&&z>-24||z>-4&&z<5)continue
  if(!roadSamples.some(([u,v,r])=>(x-u)**2+(z-v)**2<r*r))bush(x,level(x,z),z,.5+rand()*.83,i%3===0)
 }
 // Seed small irregular stands of reeds along the waterline outside the mill race.
 for(const side of [-1,1])for(let i=0;i<88;i++){
  const x=rand()*120-60
  if(Math.abs(x)<3||side<0&&x>-22&&x<-10)continue
  const z=river(x)+side*breadth(x)*(5.32+rand()*.65)
  const family=.38+rand()*.69
  for(let k=0;k<11;k++){
   const height=family*(.54+rand()*.66)
   const base=v(x+rand()*1.34-.67,-.23,z+rand()*.63-.32)
   const top=base.clone().add(v(rand()*.44-.22,height+.16,-side*rand()*.38))
   stick(base,top,.021,k%2?0x989454:0x758238)
   if(k%4===0)put('bud',top.x,top.y,top.z,.038,.132,.038,0x714124)
  }
 }
 // The environment map supplies the sky reflection on the rippled stream.
 const stream=mat({color:0x336660,roughness:.16,metalness:.27,side:T.DoubleSide})
 stream.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 waterXZ;\n'+s.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\nwaterXZ=position.xz;')
  s.fragmentShader='varying vec2 waterXZ;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec2 p=waterXZ;
   vec2 ripple=vec2(sin(p.x*4.+p.y*6.+1.8*cos(p.y*3.)),cos(p.y*8.-p.x*2.+sin(p.x*5.)));
   ripple+=.57*vec2(cos(p.x*15.+p.y*7.),sin(p.y*13.+p.x*9.));
   normal=normalize(normal+mat3(viewMatrix)*vec3(.047*ripple.x,0.,.037*ripple.y));
  `)
 }
 const path=mat({color:0xd9bf94,side:T.DoubleSide,roughness:1})
 path.onBeforeCompile=s=>{
  s.uniforms.gravel={value:tiles}
  s.vertexShader='attribute float roadU;varying float lateral;varying vec2 trail;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntrail=uv;lateral=roadU;')
  s.fragmentShader='uniform sampler2D gravel;varying float lateral;varying vec2 trail;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 c=textureGrad(gravel,.48*fract(trail)+.51,.48*dFdx(trail),.48*dFdy(trail)).rgb;
  float fringe=smoothstep(.54,.99,abs(lateral*2.-1.));
  float wear=textureGrad(gravel,.48*fract(trail*1.9)+vec2(.01,.51),.91*dFdx(trail),.91*dFdy(trail)).g;
  diffuseColor.rgb=mix(diffuseColor.rgb*(.19+1.05*c.r),vec3(.14,.21,.038)*(.49+wear*1.3),fringe);
  if(fringe>.58+wear*.51)discard;`)
 }
 for(const [tag,b] of Object.entries(sheets)){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
  if(b.edge.length)g.setAttribute('roadU',new T.Float32BufferAttribute(b.edge,1))
  g.setIndex(b.indices);g.computeVertexNormals()
  mesh(g,tag==='front'?masonry:tag==='stream'?stream:tag==='path'?path:aged,tag,!['stream','path'].includes(tag))
 }
 frames.onBeforeCompile=s=>{
  s.vertexShader='attribute vec2 tile;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   vMapUv=tile+.006+vMapUv*.488;vBumpMapUv=vMapUv;`)
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   if(vMapUv.x>.5&&vMapUv.y<.5)totalEmissiveRadiance+=diffuseColor.rgb*.61;`)
 }
 people.finish()
 for(const [key,list] of Object.entries(batches)){
  const [g,m]=types[key],inst=new T.InstancedMesh(g,m,list.length),offsets=[]
  for(let i=0;i<list.length;i++){
   const [matrix,color,q]=list[i]
   inst.setMatrixAt(i,matrix);inst.setColorAt(i,color)
   if(key==='disc')offsets.push(.5*(q%2),q<2?.5:0)
  }
  if(key==='disc')g.setAttribute('tile',new T.InstancedBufferAttribute(new Float32Array(offsets),2))
  inst.userData.kind=key
  if(key==='leaf')inst.userData.foliage=true
  inst.castShadow=inst.receiveShadow=true;scene.add(inst)
 }
 return {scene,level,points:['bagend','party','dragon'].map(id=>{
  const {x,z,focus}=shireViews[id];return [x,focus,z]
 })}
}
