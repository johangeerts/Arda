import * as T from './three.module.js'
import {surface} from './gondor.js'
import {crowd} from './citizens.js'

export const minasViews = {
 market: {label:'Gate Market', x:1.2, z:73.3, focus:1.91, zoom:28, yaw:.23, tilt:1.49},
 gate: {label:'Great Gate', x:0, z:60, focus:5.7, zoom:8.6, yaw:-.12, tilt:1.485},
 citadel: {label:'Citadel', x:0, z:1, focus:51, zoom:5.7, yaw:-.34, tilt:1.26},
}

export function buildMinasDetail({scene,put,box,disk,tower,building,arch,oak,rand,stone,wood,road,top}) {
 const iron = 0x32383d
 const linen = 0xd8c8a9
 const stoneTrim = 0xbfb8a4
 const bronze = 0xb18448
 const blue = 0x2d4556
 const archX = [-10.4,10.4]
 const earth = 0x72685a
 const tau = Math.PI*2

 // The paved approach climbs past two irregular terraces of shops and houses.
 box(0,.27,72,41,.63,29,stone)
 box(0,.55,72,37,.22,29,road)
 for(let row=0; row<61; row++) {
  for(let col=0; col<45; col++){
   const x=(col-22)*.82+(row%2)*.41,z=57+row*.48
   const color=[0xbab4a1,0xaaa18d,0xc0b5a7,0x827d72,0xa9a498][Math.floor(rand()*5)]
   box(x,.66+rand()*.014,z,.796,.13,.458,color,(rand()-.5)*.043)
  }
 }
 for(const side of [-1,1]){
  const signYaw=side===1 ? -Math.PI/2 : Math.PI/2
  for(let i=0;i<5;i++){
   const z=62.8+i*4.85
   building(side*(15.1+.75*Math.sin(i)),.77,z,signYaw,4.52,4.75,7.85+rand()*2.75)
   box(side*12.32,.81,z,.54,.23,4.7,stoneTrim)
   for(let j=0;j<4;j++)box(side*19.85,.78+j*.26,z,.62,.32,4.9,stoneTrim)
   if(i!==3){
    const eave=side*12.65
    for(const k of [-1,1])box(eave-side*2.35,1.76,z+k*1.41,.085,2.1,.085,wood)
    for(let k=0;k<8;k++){
     const tint=(i+1)%3===0 ? 0x7a463a : i%2 ? blue : 0x697552
     put(0,eave-side*1.19,3,z+(k-3.5)*.378,2.7,.063,.382,k%3===0?linen:tint,0,0,side*.18)
    }
   }
  }
  for(let i=0;i<12;i++){
   const z=61.1+i*2.16
   box(side*19.9,.55,z,1.06,1.4,2.17,stone)
   box(side*19.9,1.3,z,1.24,.15,2.21,stoneTrim)
  }
  for(const z of [64.3,72.3,80.8]){
   const x=side*11.4
   box(x,1.29,z,1.67,.17,2.39,wood)
   for(const a of [-1,1])for(const b of [-1,1])box(x+a*.7,1.01,z+b*.98,.12,.64,.13,wood)
   for(let t=0;t<20;t++){
    const u=x+(rand()-.5)*1.41,v=z+(rand()-.5)*1.78
    put(5,u,1.46+rand()*.13,v,.089,.092,.099,[0xb95523,0xa98227,0x78844d,0xcb9b49,0x944033][t%5])
   }
   for(let i=0;i<3;i++){
    const a=side*(10.3+i*.88),b=z+1.65,h=.64+i*.08
    put(7,a,.73+h*.5,b,.34,h,.34,wood)
    for(const y of [.13,.48])disk(a,.73+y,b,.35,.055,iron)
    disk(a,.74+h,b,.31,.05,wood)
   }
  }
  for(const z of [61,76,84.6]){
   const x=side*9.36
   disk(x,.86,z,.31,.29,stone)
   disk(x,2.00,z,.074,2.3,iron)
   box(x,3.21,z,.29,.52,.29,iron)
   box(x,3.22,z+.153,.19,.32,.022,0xd18c45)
   put(2,x,3.61,z,.23,.33,.23,iron)
  }
 }
 for(let i=0;i<11;i++){
  const z=87.1+i*.84, span=13-i*.62
  box(0,.36-i*.078,z,span,.59,1.27,stoneTrim)
  for(const side of [-1,1])box(side*span*.48,.6-i*.078,z,.45,.53,1.27,stone)
 }
 // Fountain rim and a sheet of water occupy the offset market square.
 const fx=-5.15,fz=70.6
 disk(fx,.87,fz,2.04,.35,stone)
 disk(fx,1.00,fz,1.66,.025,0x387888)
 disk(fx,1.41,fz,.22,1.35,stone)
 disk(fx,2.03,fz,.72,.13,stone)
 for(let n=0;n<32;n++){
  const a=n*tau/32,x=fx+Math.cos(a)*1.84,z=fz+Math.sin(a)*1.84
  box(x,1.16,z,.40,.48,.41,stoneTrim,-a)
  if(n%4===0)for(let k=0;k<7;k++){
   const offset=.56+k*.086
   put(5,fx+Math.cos(a)*offset,2.07-k*k*.022,fz+Math.sin(a)*offset,.017,.087,.019,0x80999a,a,-.56)
  }
 }
 // Recessed portcullis and dressed stone voussoirs follow the arch instead of closing it.
 for(const x of [-5.9,5.9]){
  for(let floor=0;floor<17;floor++){
   const y=.97+floor*.58
   for(const edge of [-1,1]){
    box(x+edge*1.55,y,60.05,1.15,.55,.44,stoneTrim)
    box(x+edge*1.55,y,54.05,1.15,.55,.44,stoneTrim)
   }
  }
  for(const h of [4.1,7.15,10.4]){
   box(x,h,60.02,.52,1.39,.19,iron)
   box(x,h-.76,60.13,.91,.16,.41,stone)
  }
 }
 for(let i=0;i<=24;i++){
  const t=i*Math.PI/24, radius=3.23
  put(0,Math.cos(t)*radius,5.82+Math.sin(t)*radius,59.15,.65,.49,.83,stone,0,0,t)
 }
 for(let i=-9;i<=9;i++){
  const x=i*.302
  box(x,7.35,55.55,.085,2.72,.085,iron)
  put(2,x,5.93,55.55,.07,.29,.075,iron,0,Math.PI)
 }
 for(const h of [6.92,7.9])box(0,h,55.55,5.69,.13,.14,iron)
 const oakDoor=surface('gateart')
 const greatGate=new T.Mesh(new T.BoxGeometry(5.88,8.35,.35),new T.MeshStandardMaterial({map:oakDoor,bumpMap:oakDoor,bumpScale:.117,metalness:.27,roughness:.56}))
 greatGate.geometry.translate(0,4.81,56.15)
 greatGate.castShadow=greatGate.receiveShadow=true
 greatGate.userData.gate=true
 scene.add(greatGate)
 for(const side of [-1,1]){
  put(9,side*1.22,3.04,56.4,.345,.35,.27,bronze)
  for(const x of [3.3,3.66]){
   disk(side*x,3.17,59.15,.17,5.46,stone)
   for(const h of [.9,1.21,5.53,5.86])disk(side*x,h,59.15,.26,.19,stoneTrim)
  }
  for(const x of [4.1,7.88]){
   for(let i=0;i<22;i++)box(side*x,.87+i*.48,60.09,.61,.464,.55,stone)
   for(const h of [1.2,1.42,10.17,10.58])box(side*x,h,60.15,.81,.21,.76,stone)
  }
  for(let i=0;i<3;i++){
   const x=side*(4.68+i*1.25)
   box(x,10.91,60.01,.57,1.27,.14,iron)
   box(x,10.91,60.12,.08,1.27,.12,stoneTrim)
   box(x,10.16,60.22,.91,.16,.51,stone)
   put(6,x,11.51,60.1,.37,.38,.76,stone)
  }
 }
 for(let i=0;i<32;i++){
  const t=(i+.5)*Math.PI/32
  put(0,3.62*Math.cos(t),5.82+3.62*Math.sin(t),59.16,.362,.28,.75,stoneTrim,0,0,t)
 }
 // Dark banners carry an emblem in raised, thin geometry.
 function banner(x,y,z){
  box(x,y,z,.98,2.39,.047,blue)
  box(x,y+1.19,z,1.18,.065,.084,bronze)
  box(x,y-.07,z+.032,.068,.88,.025,linen)
  for(const side of [-1,1])for(let n=0;n<4;n++){
   put(0,x+side*.12,y+.09+n*.14,z+.035,.047,.30,.027,linen,0,0,-side*.85)
   put(5,x+side*.28,y+.18+n*.114,z+.04,.058,.071,.019,linen)
  }
  for(let i=-2;i<=2;i++)put(5,x+i*.15,y+.77+(.13-.032*i*i),z+.04,.034,.033,.021,linen)
 }
 banner(-5.65,7,60.21)
 banner(5.65,7,60.21)
 for(const x of archX)banner(x,6.65,59.60)

 // Citadel terrace, the Hall of Kings and an individually branched White Tree.
 box(0,top+.33,-5,20,.62,14,stoneTrim)
 box(0,top+3.03,-9.6,14.4,5.5,6.4,stone)
 put(8,0,top+5.73,-9.6,14.5,2.5,6.49,stone)
 for(const x of [-6,-4,-2,0,2,4,6]){
  disk(x,top+2.7,-5.95,.31,4.58,stone)
  disk(x,top+5.0,-5.95,.49,.30,stoneTrim)
  box(x,top+2.72,-6.27,1.19,3.44,.14,iron)
 }
 box(0,top+5.24,-5.92,15.2,.39,.91,stoneTrim)
 for(let j=0;j<10;j++)box(0,top+.14+j*.055,-4.65-j*.15,14.6,.23,.24,stone)
 for(let s of [-1,1]){
  tower(s*8.6,top,-8.4,1.86,8.5)
  banner(s*4.8,top+3.39,-5.6)
 }
 const tx=-3.9,tz=5.1
 disk(tx,top+.41,tz,1.36,.6,stone)
 disk(tx,top+.735,tz,1.13,.05,earth)
 // The White Tree has tapering limbs, forked twigs and sparse spring blossom.
 const tint=0xe6e1d3
 function branch(x,y,z,az,pitch,length,thickness,steps){
  const u=Math.cos(az)*Math.cos(pitch)*length
  const v=Math.sin(pitch)*length
  const w=Math.sin(az)*Math.cos(pitch)*length
  const a=Math.atan2(u,w)
  put(10,x+u/2,y+v/2,z+w/2,thickness,length*1.06,thickness,tint,a,Math.PI/2-pitch)
  if(steps<=0){
   if(rand()>.36)put(3,x+u,y+v,z+w,.063,.078,.073,linen)
   return
  }
  for(const sign of [-1,1]){
   branch(x+u,y+v,z+w,az+sign*(.39+rand()*.65),Math.min(1.47,pitch+rand()*.78-.23),length*(.56+.3*rand()),thickness*.59,steps-1)
  }
 }
 for(let i=0;i<6;i++)branch(tx,top+.76,tz,i*1.047,.18,.72,.127,2)
 disk(tx,top+1.6,tz,.146,1.7,tint)
 for(let i=0;i<12;i++){
  const angle=i*2.3999
  branch(tx,top+1.72+rand()*.72,tz,angle,.21+rand()*1.25,1.28+rand()*.32,.113,4)
 }
 oak(20.8,.28,84.8,5.1)
 oak(-20.8,.28,85.1,5.4)


 const {add,finish}=crowd(scene,put)
 add(0,-3.15,60.9,.2)
 add(0,3.15,60.9,-.2)
 add(1,.57,74.18,.52)
 add(2,1.63,73.64,-.83)
 add(4,-2.16,72.29,1.4)
 add(3,4.13,71.98,-.38)
 add(0,-.8,66.43,2.94)
 add(0,.35,66.04,3.07)
 add(4,-5.43,76.32,.32)
 add(3,-4.5,77.14,-2.28)
 for(let i=0;i<9;i++){
  const side=i%2?1:-1,z=62.71+i*2.46
  add(1+(i%4),side*(7.95+rand()),z,-side*1.5,.736,.92+rand()*.16)
  add(1+((i+2)%4),side*6.92,z+.69,side*1.86,.736,.94+rand()*.13)
 }
 for(const side of [-1,1]){
  add(0,side*2.42,-3.68,-side*.19,top+.68)
  add(side>0?3:2,side*5,3.2,-side*1.38,top+.11)
  add(0,side*2.36,17,side*1.48,top+.66)
 }
 finish()
}
