import {bree} from './bree.js'
import {rivendell} from './rivendell.js'
import {hobbiton} from './hobbiton.js'
import {foothills} from './mountain.js'
import {paleCity,ridge,summit} from './gondor.js'
import {buildMinasDetail} from './minas-tirith.js'
import {landscape,masonry,gable} from './craft.js'
import * as T from './three.module.js'
let leafTexture
function leafMaterial(){
 if(!leafTexture){
  leafTexture=new T.TextureLoader().load('oak.webp',()=>globalThis.dispatchEvent?.(new Event('atlas-textures')))
  leafTexture.colorSpace=T.SRGBColorSpace
  leafTexture.anisotropy=4
 }
 return new T.MeshStandardMaterial({map:leafTexture,side:T.DoubleSide,alphaTest:.49,roughness:.89})
}
export function town(j,[name,,,symbol,race]){
if(j===0)return hobbiton()
if(j===1)return bree()
if(j===2)return rivendell()
const scene=new T.Scene(),hob=j===0,elf=race==='Elven',dark=race==='Orks',stone=race==='Dwergen'||j===3,gond=j===21,white=j===8||gond||j===29,water=[11,13,17,25,27,28].includes(j),vol=j===9
let seed=23+j,rand=()=> (seed=seed*16807%2147483647)/2147483647
const wall=j===8?0xd4cfc3:dark?0x514b47:white?0xeee5ce:elf?0xe9cd98:stone?0x918579:0xd9b982,roof=j===29?0x254979:gond?0xd4a451:dark?0x272429:elf?0x357776:j===8?0x414044:white?0x5d7382:stone?0x4c575c:0x784736,grass=dark?0x473b34:stone?0x675e55:0x788047,wood=0x543422,gold=0xf3b24b,road=dark?0x73645b:stone?0x938271:0xc2ac82
let sun=new T.DirectionalLight(0xffdfad,2.4);sun.position.set(-65,98,48);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-95,right:95,top:95,bottom:-95,far:300});sun.shadow.normalBias=.028
scene.add(sun,new T.HemisphereLight(0xe4eeff,0xa3917a,dark?.43:.69))
sun.position.set(-67,82,56)
sun.intensity=dark?1.6:2.95
scene.background=new T.Color(dark?0x9a8172:0xc9dce1)
scene.fog=new T.Fog(scene.background,180,385)
sun.shadow.bias=-.00013
sun.shadow.mapSize.set(4096,4096)
sun.shadow.autoUpdate=false
sun.shadow.needsUpdate=true
if(j===8){
 sun.position.set(-112,83,60)
 sun.color.setHex(0xffe6ca)
 sun.intensity=3.25
 sun.shadow.normalBias=.018
 sun.shadow.camera.far=370
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(globalThis.innerWidth<750?2048:4096,globalThis.innerWidth<750?2048:4096)
 scene.children[1].intensity=.46
 scene.fog.color.setHex(0xa6b1b8)
}
const level=landscape(scene,j,water,dark,stone)
const lifted=[0,1,2,4,6,12,14,16,20].includes(j)
let offset=0
function onGround(x,z,fn){
 let old=offset;offset=lifted?level(x,z)-.55:0;fn();offset=old
}
let forms=[new T.BoxGeometry(),new T.CylinderGeometry(1,1,1,32),new T.ConeGeometry(1,1,12),new T.DodecahedronGeometry(1,1),new T.ConeGeometry(1,1,4).rotateY(Math.PI/4),new T.SphereGeometry(1,12,8),new T.TorusGeometry(1,.15,6,20,Math.PI),new T.CylinderGeometry(.56,1,1,10),gable(),new T.TorusGeometry(1,.088,8,36),new T.CylinderGeometry(.28,1,1,7),new T.CylinderGeometry(1,1,1,128)],batches=forms.map(()=>[]),obj=new T.Object3D()
function put(f,x,y,z,w,h,d,c,a=0,rx=0,rz=0){
if(![x,y,z,w,h,d,a,rx,rz,offset].every(Number.isFinite))throw Error(JSON.stringify({j,f,x,y,z,w,h,d,a,rx,rz,offset}))
let finish=j===8&&[0xbeb9ac,0xbfb8a4,0xbab4a1,0xaaa18d,0xc0b5a7,0x827d72,0xa9a498].includes(c)?1:c===wood?2:c===roof||c===0x4a4b47?3:c===wall||c===road?1:c===grass?4:c===0x235b65||c===0x387888?5:c===0xff8822||c===0xff4a0a||c===0xff8440?7:f===3?6:0
obj.position.set(x,y+offset,z);obj.rotation.set(rx,a,rz,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix();batches[f].push([obj.matrix.clone(),new T.Color(c).multiplyScalar(.85+.26*rand()),finish])}
const box=(...v)=>put(0,...v),disk=(x,y,z,r,h,c)=>put(1,x,y,z,r,h,r,c)
if(water)disk(0,-2,0,850,4,0x235b65)
function tree(x,z,y=0){let l=2+rand()*4,c=elf&&rand()>.42?0xe0a333:rand()>.5?0x42602b:0x627633
disk(x,y+l*.36,z,.24,l*.72,wood)
for(let t=0;t<3;t++)put(elf||hob?3:2,x,y+l*(.7+t*.22),z,l*(.46-t*.08),l*.84,l*(.46-t*.08),c)}
function grove(x,z,y){
 let h=3+rand()*4
 disk(x,y+h*.38,z,.18,h*.76,wood)
 let shade=elf&&rand()>.56?0xc58527:rand()>.5?0x4d612c:0x374929
 for(let k=0;k<11;k++){
 let a=k*2.4,r=1.8*rand()
 put(3,x+Math.sin(a)*r,y+h-r*.5+rand(),z+Math.cos(a)*r,1.35,1.55,1.35,shade)
 }
}
const foliage = []
function oak(x,y,z,h=6){
 const bark = 0x594a35
 disk(x,y+h*.32,z,.043*h,.66*h,wood)
 const hue=elf&&rand()>.42?0xeeaf62:[0xc3ca8e,0xb7c298,0xacbf93][Math.floor(rand()*3)]
 for(let k=0;k<8;k++){
  const angle=k*2.39996
  const spread=h*(.12+rand()*.16)
  const dx=Math.sin(angle)*spread,dz=Math.cos(angle)*spread
  put(10,x+dx*.5,y+h*.52,z+dz*.5,.027*h,h*.49,.029*h,bark,angle,.55)
  for(let t=0;t<3;t++){
   const azimuth=angle+t*2.1
   const sprig = new T.Object3D()
   sprig.position.set(x+dx+Math.sin(azimuth)*h*.11, y+h*(.73+rand()*.22)-spread*.33, z+dz+Math.cos(azimuth)*h*.11)
   sprig.rotation.set(-.42-t*.53,azimuth,.4-rand()*.8,'YXZ')
   sprig.scale.set(h*(.37+rand()*.22),h*(.34+rand()*.19),1)
   sprig.updateMatrix()
   foliage.push([sprig.matrix,new T.Color(hue).multiplyScalar(.78+rand()*.48)])
  }
 }
}
for(let i=0;i<(j===8?510:350);i++){
 let a=rand()*6.283,r=79+rand()*97,x=r*Math.sin(a),z=r*Math.cos(a)
 if(j===8&&z>52&&Math.abs(x)<34)continue
 if(!dark&&!stone&&!water&&level(x,z)<21&&i%2===0)oak(x,level(x,z)-.28,z,3+rand()*6)
}
function arch(x,y,z,r,h,depth,a=0,c=wall){
 for(let side of [-1,1]){
 let dx=Math.cos(a)*side*r,dz=-Math.sin(a)*side*r
 box(x+dx,y+h/2,z+dz,r*.34,h,depth,c,a)
 box(x+dx,y+h,z+dz,r*.53,.3,depth+.2,c,a)
 }
 put(6,x,y+h,z,r,r,depth/.3,c,a)
}
function pennant(x,y,z,c){
 disk(x,y+1.6,z,.055,3.2,wood)
 for(let k=0;k<8;k++)box(x+.13+k*.24,y+2.55+.08*Math.sin(k),z+.15*Math.sin(k*.8),.27,1.05-.07*k,.05,c)
}
function tower(x,y,z,r,h){
disk(x,y+h/2-.39,z,r,h+.78,wall)
for(let k=0;k<8;k++){
 let a=k*Math.PI/4
 box(x+Math.sin(a)*r,y+h*.32,z+Math.cos(a)*r,.47,h*.64,.56,wall,a)
}
for(let i=0;i<8;i++){
let a=i*Math.PI/4,u=Math.sin(a),v=Math.cos(a)
disk(x+u*r,y+h*.45,z+v*r,.16,h*.9,wall)
for(let t of [.22,.52]){
box(x+u*r,y+h*t,z+v*r,.56,1.3,.16,0x263336,a)
put(6,x+u*(r+.09),y+h*t+.65,z+v*(r+.09),.35,.35,.55,wall,a)
box(x+u*r,y+h*t-.65,z+v*r,.86,.16,.51,wall,a)}
}
if(gond){put(5,x,y+h,z,r*1.25,r*1.55,r*1.25,gold)}

for(let b=0;b<=3;b++)disk(x,y+h*b/3,z,r*1.08,.46,b===3&&j!==8?gold:wall)
for(let k=0;k<12;k++){let a=k*Math.PI/6;box(x+Math.sin(a)*r,y+h*.81,z+Math.cos(a)*r,.47,h*.13,.18,dark?0xff8440:j===8?0x303435:wood,a)
if(!elf&&j!==8)box(x+Math.sin(a)*r,y+h+.6,z+Math.cos(a)*r,.7,1,.6,wall,a)}
if(j===8){
 disk(x,y+h+.11,z,r*1.03,.22,wall)
 for(let k=0;k<16;k++){
  const a=k*Math.PI/8
  box(x+Math.sin(a)*r,y+h+.48,z+Math.cos(a)*r,r*.19,.77,.38,wall,a)
 }
}else if(j===7||j===5||j===19||j===22){
 disk(x,y+h+.09,z,r*.92,.18,road)
 for(let k=0;k<32;k++){
 const a=k*Math.PI/16
 box(x+Math.sin(a)*r,y+h+.48,z+Math.cos(a)*r,.105*r,1.1,.7,wall,a)
 }
 if(j===7)pennant(x,y+h,z,0x285138)
}else{
 put(2,x,y+h+r*1.25,z,r*1.21,r*2.5,r*1.21,roof);disk(x,y+h+r*2.5,z,.12,2,gold)
}}
function house(x,y,z,a){onGround(x,z,()=>building(x,y,z,a))}
function building(x,y,z,a){
if(hob){
for(let sign of [-1,1]){
for(let i=0;i<9;i++){
let a=x+sign*(1.55+i*.35),b=z+4+rand()*.75
disk(a,y+.45,z+5,.072,1,wood)
put(3,a,y+.28,b,.47,.49,.42,0x49752f)
put(5,a,y+.76,b,.14,.12,.14,[gold,0xe7dede,0xba5145][i%3])}
box(x+sign*3,y+.6,z+5,3.2,.12,.13,wood)
for(let [r,c,b] of [[.76,wood,3.9],[.6,gold,4.03]])put(1,x+sign*2.35,y+1.36,z+b,r,.23,r,c,0,Math.PI/2)
box(x+sign*2.35,y+1.36,z+4.18,1.26,.1,.12,wood)
box(x+sign*2.35,y+1.36,z+4.18,.11,1.26,.12,wood)}
put(5,x,y-.5,z,5.9,4.6,4.6,grass)
put(9,x,y+1.28,z+4.05,1.39,1.39,1.48,wood)
for(let t=0;t<5;t++)box(x,y+.12-t*.029,z+4.25+t*.52,2.1,.17,.55,road)
for(let t=0;t<12;t++)put(3,x+rand()*6-3,y+3.45,z+rand()*2-1,1,.6,1,grass)
put(1,x,y+1.25,z+3.96,1.42,.4,1.42,wood,0,Math.PI/2);put(1,x,y+1.25,z+4.17,1.16,.2,1.16,rand()>.5?0x295339:0x913823,0,Math.PI/2);put(5,x,y+1.25,z+4.31,.13,.13,.13,gold);box(x+2,y+3,z,1,3,1,wood);return}
let h=2.8+rand()*.65+Math.floor(rand()*2)*2.35
function local(u,v,t,w,b,d,c,f=0){put(f,x+u*Math.cos(a)+t*Math.sin(a),y+v,z+t*Math.cos(a)-u*Math.sin(a),w,b,d,c,a)}
local(0,h/2-.47,0,4,h+.94,4,wall);let slate=rand()<.25?0x4a4b47:roof
const rise=elf?3.2:1.55+rand()*.88
local(0,h,0,4.15,rise,4.18,wall,8)
for(let s of [-1,1]){
 const angle=Math.atan2(rise,2.1)
 put(0,x+s*1.17*Math.cos(a),y+h+rise*.482,z-s*1.17*Math.sin(a),2.49/Math.cos(angle),.19,5.12,slate,a,0,-s*angle)
 for(let t of [-1,1]){
  const X=x+s*1.16*Math.cos(a)+t*2.54*Math.sin(a),Z=z+t*2.54*Math.cos(a)-s*1.16*Math.sin(a)
  put(0,X,y+h+rise*.48,Z,2.52/Math.cos(angle),.18,.16,wood,a,0,-s*angle)
  local(s*1.94,h/2,t*2,.18,h,.14,wood)
  local(s*.91,1.65,t*2.03,.72,1.07,.1,0x233440)
  local(s*.91,1.65,t*2.12,.08,1.15,.095,wood)
  local(s*.91,1.65,t*2.12,.77,.08,.095,wood)
 }
 local(0,h+rise*.34,s*2.1,.7,.8,.08,0x293132)
 local(0,h+rise*.34,s*2.17,.08,.86,.08,wood)
 local(s*2.26,h-.08,0,.13,.19,5.2,wood)
}
local(0,h+rise+.09,0,.22,.21,5.32,elf?gold:slate)
for (const side of [-1,1]) {
 for (let k=0;k<8;k++) {
  const offset=-1.87+k*.53
  local(side*2.08,.22,offset,.22,.48,.54,wall)
  if (k%2===0) local(side*2.14,h-.14,offset,.14,.27,.11,wood)
 }
 for(const depth of [-2.04,2.04]) {
  const windowY=h*.65
  local(side*1.17,windowY,depth,.58,h*.20,.09,0x263031)
  local(side*1.17,windowY-h*.10,depth*1.065,.81,.095,.34,wall)
  local(side*1.17,windowY,depth*1.035,.051,h*.21,.13,wood)
  local(side*1.17,windowY,depth*1.035,.61,.05,.13,wood)
 }
}
if(h>4||elf){
 local(0,3.16,2.46,3.51,.19,1.06,wood)
 local(0,4,2.94,3.55,.1,.11,wood)
 for(let k=-5;k<=5;k++)local(k*.34,3.56,2.94,.075,.85,.075,wood)
}
if(h>4)for(let side of [-1,1]){
 local(side,3.95,2.05,.81,1.1,.14,0x293740)
 local(side,3.95,2.14,.085,1.1,.08,wood)
 local(side,3.95,2.14,.85,.08,.08,wood)
 local(side,3.3,2.16,1.14,.16,.44,wood)}

local(0,1,2.02,.92,2,.1,wood);local(0,h-.3,0,4.2,.25,4.2,wood)
for(let u of [-1.34,1.34]){local(u,1.65,2.04,.185,1.23,.13,wood);local(u,h/2,2.1,.12,h,.14,wood)}
for(let side of [-1,1]){
for(let t of [-1,1]){
local(side*2.03,h*.62,t,.12,1.1,.7,0x273b41)
local(side*2.1,h*.62-.58,t,.23,.13,.98,wall)}
local(side*.55,1,2.14,.13,2,.19,wall)}
local(0,.1,2.3,1.7,.2,.65,wall)
local(0,2.12,2.17,1.5,.18,.4,wall)
if(!elf)local(1.3,h+1.1,-.8,.7,3,.7,wall)}
const port=[11,13,17,25,27,28].includes(j),village=[0,1,6,16,20].includes(j),mine=[3,10,15,23,24,26].includes(j)
const strong=dark&&!mine||j===7,forest=[2,4,12,14].includes(j)
let rings=j===29?4:white?7:2,dy=j===8?7.5:white?3.5:0,top=(rings-1)*dy+.6,H=white?29:elf?17:12
let points=[[0,top+35,-3],[0,top+2,9],[0,3,56]]
function lane(x,z,w,d,c=road){
 if(lifted){
 if(c===grass)return
 const along=d>w,n=Math.ceil(Math.max(w,d)/1.5),step=Math.max(w,d)/n
 for(let k=0;k<n;k++){
 let a=(k+.5-n/2)*step,u=x+(along?0:a),v=z+(along?a:0)
 const slope=Math.atan((level(u+(along?0:.75),v+(along?.75:0))-level(u-(along?0:.75),v-(along?.75:0)))/1.5)
 put(0,u,level(u,v)-.175,v,along?w:step+.18,.53,along?step+.18:d,c,0,along?-slope:0,along?0:slope)
 }
 return
 }
 box(x,c===grass?.425:c===wood?.51:c===0x387888?.54:.49,z,w,.22,d,c)}
function hall(x,z,w,d,h,c=roof){onGround(x,z,()=>buildHall(x,z,w,d,h,c))}
function buildHall(x,z,w,d,h,c){
 box(x,h/2-.38,z,w,h+1.96,d,wall)
 put(8,x,h+.6,z,w,w*.34,d,wood)
 for(let sign of [-1,1]){
 for(let p=-2;p<=2;p++){
 box(x+p*w*.17,h*.48+.6,z+sign*d*.51,.32,h*.97,.46,wood)
 box(x+p*w*.17,h*.71+.6,z+sign*d*.515,1.35,h*.22,.25,0x253644)
 box(x+p*w*.17,h*.71+.6,z+sign*(d*.515+.14),.12,h*.25,.12,wood)
 }
 for(let f of [.15,.52,.9])box(x,h*f+.6,z+sign*d*.51,w+.35,.28,.4,wood)
 }
 arch(x,.65,z+d*.52,1.62,3.8,.85,0,wood)
 for(let side of [-1,1])for(let m=0;m<4;m++)box(x+side*(1+m*1.7),h+.6+m*.01,z+d*.52,.24,w*.33-m*1.1,.24,wood)
 for(let s of [-1,1]){
 put(0,x+s*w*.25,h+w*.18+.6,z,w*.69,.42,d+1.6,c,0,0,-s*.59)
 for(let i=0;i<6;i++){
 let t=z+d*(i/5-.5)
 box(x+s*w*.49,h*.51+.6,t,.55,h*1.04,.55,wood)
 if(i<5)box(x+s*w*.5,h*.65,t+d/10,.12,h*.34,d*.09,gold)
 }}
 box(x,h+w*.35+.6,z,.4,.45,d+2,elf?gold:wood)
 for(let s of [-1,1])for(let i=1;i<6;i++)box(x,h+.6+i*w*.055,z+s*d/2,w*(1-i*.155),w*.06,.24,wood)
 box(x,2.4,z+d/2,3,3.8,.4,wood)
 for(let s of [-1,1])box(x+s*2.7,h*.55+.6,z+d/2+.25,.95,h*.8,.13,j===6?0x286045:0x85352a)
}
function stall(x,z){onGround(x,z,()=>stand(x,z))}
function stand(x,z){
 for(let side of [-1,1])for(let t of [-1,1])box(x+side*1.55,1.8,z+t,.11,2.5,.11,wood)
 box(x,1.14,z,3.4,1,1.8,wood)
 let cloth=[0x963c2b,0x446268,0x927039][Math.floor(rand()*3)]
 for(let i=-3;i<=3;i++)put(0,x+i*.53,3,z,.54,.11,2.7,i%2?cloth:0xe9d2a2,0,.15)
 for(let i=0;i<18;i++)put(3,x+rand()*2.9-1.45,1.77,z+rand()-.5,.16,.17,.16,i%2?gold:0xb54a25)
}
function bridge(x,z,length){
 lane(x,z,7,length,wood)
 for(let s of [-1,1]){
 box(x+s*3.3,1.6,z,.16,.14,length,wood)
 for(let k=-length/2;k<=length/2;k+=3)disk(x+s*3.3,.4,z+k,.2,3,wood)
 }
}
function boat(x,z){
 for(let k=-8;k<=8;k++){
 let w=2.2-.027*k*k
 box(x,.15+.009*k*k,z+k*.76,w*2,1.44,.8,wood)
 for(let s of [-1,1])box(x+s*w,1.05+.009*k*k,z+k*.76,.16,.69,.84,wood)
 }
 disk(x,6,z,.13,12,wood)
 for(let k=0;k<21;k++){
 let h=k*.37
 box(x,3+h,z+1.1*Math.sin(h*.41),7-h*.6,.42,.18,j===28?0x272327:0xeeddb6)
 }
 for(let s of [-1,1])put(0,x,5,z+3*s,.046,10.7,.046,wood,0,-s*.62)
 box(x+.9,12,z,1.8,.74,.1,0x8b3126)
}
let districts
if(white){
if(j===8){
 top=summit
 districts=paleCity({scene,put,box,disk,wall,roof,rand,oak,tower})
}else for(let m=rings-1;m>=0;m--){
let r=12+m*(46/(rings-1)),y=(rings-1-m)*dy+.6
disk(0,y/2,0,r,y,white||stone?wall:water?wood:grass);disk(0,y,0,r-.2,.14,road)
if(m===0)break
disk(0,y+.04,0,r-2,.16,water?wood:grass)
let count=Math.floor(6.28*r/(hob?13:7))
for(let k=1;k<count;k++){
let a=k*6.283/count,s=Math.sin(a),c=Math.cos(a),x=s*(r-5),z=c*(r-5)
if(white||dark||stone){box(r*s,y+1,r*c,7.4,2,.8,wall,a);for(let u=-3;u<=3;u+=2)box(r*s+u*c,y+2.35,r*c-u*s,.9,.8,.8,wall,a)}
if(vol)put(3,x,y,z,5,rand()*12,6,wall)
else if(k%8===0&&!hob&&!water)tower(x,y,z,2,6+rand()*6)
else if(rand()<.24&&!dark&&!stone&&!white&&!water)tree(x,z,y)
else house(x,y,z,a)
}
box(0,y+.14,r-4,6,.25,10,road)
}
if(j===29){
 disk(-5,top+2.6,6,.45,5.5,0xb7a286)
 for(let i=0;i<19;i++){let a=i*2.4;put(3,-5+Math.cos(a)*2,top+5+rand()*2,6+Math.sin(a)*2,1.7,1.35,1.6,0xfffcf0)}
}

if(hob)house(0,top,-3,0)
else if(vol){put(2,0,top+9,0,16,22,16,0x211c1b);disk(0,top+18,0,4,1,0xff5600)}
else if(j===8){
 const z=-3
 for(let k=0;k<8;k++){
  const y=top+k*3.65, radius=2.28-k*.195
  disk(0,y+1.79,z,radius,3.62,wall)
  disk(0,y+.42,z,radius+.19,.28,wall)
  for(let n=0;n<8;n++){
   const a=n*Math.PI/4,u=Math.sin(a),v=Math.cos(a)
   box(u*radius,y+2.18,z+v*radius,.36,1.74,.11,0x343738,a)
   for(const side of [-1,1]){
    const b=a+side*.26
    disk(Math.sin(b)*radius,y+1.85,z+Math.cos(b)*radius,.098,3.59,wall)
   }
   put(6,u*radius,y+3.03,z+v*radius,.23,.29,.44,wall,a)
   box(u*radius,y+3.36,z+v*radius,.77,.23,.22,wall,a)
  }
 }
 put(2,0,top+33.7,z,.96,8.7,.96,wall)
 disk(0,top+38.5,z,.067,1.45,wall)
 for(let k=0;k<17;k++){
  const x=k*.24
  box(x+.13,top+38.51+.16*Math.sin(x*2),z+.21*Math.sin(x*2.7),.26,1.11-k*.028,.076,0x232e37)
 }
 for(let k=0;k<8;k++){
  const a=k*Math.PI/4,u=Math.sin(a),v=Math.cos(a)
  disk(u*1.06,top+28.61,z+v*1.06,.153,2.2,wall)
  put(2,u*1.06,top+30.54,z+v*1.06,.18,2.16,.18,wall)
 }
 for(const side of [-1,1])tower(side*6,top,-1,2.15,7.85)
}else{tower(0,top,-3,4,H);for(let s of [-1,1]){tower(s*6,top,0,2.2,H*.58);box(s*4,top+4,-1,5,8,4,wall)}}
if(!hob&&!vol&&j!==8)for(let s of [-1,1])tower(s*5,.6,57,3,10)
if(hob)tree(-7,1,top)
if(white||elf){
disk(0,top+.33,7,2.5,.55,wall);disk(0,top+.62,7,2.17,.1,j===8?0x387888:0x58abbb)
disk(0,top+1.5,7,.28,2.4,wall);disk(0,top+2.25,7,1.2,.24,wall)
for(let k=0;k<12;k++){
let a=k*Math.PI/6
for(let m=0;m<10;m++){let r=1.1+m*.075
put(5,r*Math.sin(a),top+2.38-m*m*.019,7+r*Math.cos(a),.045,.16,.045,0x97daec)}}
if(j!==8)for(let s of [-1,1])for(let i=0;i<5;i++){
let z=14+i*2.2,y=.8+dy*Math.floor((58-z)/(46/(rings-1)))
disk(s*3,y+1.55,z,.21,3.1,wall)
put(6,s*3,y+3,z+1.1,1.1,1.1,1.7,wall,Math.PI/2)}
}
if(j!==8)for(let m=0;m<rings-1;m++){
let z=12+m*46/(rings-1),y=top-m*dy
for(let t=0;t<12;t++)box(0,y+.15-dy*t/12,z+t*.29,5.2,.35,.34,road)}
}else if(port){
 lane(0,-14,105,46,j===11?wood:road)
 for(let i=-2;i<=2;i++){
 let x=i*20,L=i?30+rand()*20:58
 bridge(x,8+L/2,L)
 for(let t=13;t<L;t+=9){
 if(j===11||i%2===0&&t<32){
 lane(x+6,t,6,7,wood);house(x+6,.6,t,-Math.PI/2)
 for(let side of [-1,1])disk(x+8,.1,t+side*2,.24,1.1,wood)
 }}
 boat(x-8,20+rand()*22)
 }
 for(let r=-32;r<7;r+=8)for(let k=-46;k<=46;k+=6.8)if(Math.abs(k)>11&&!(elf&&Math.abs(k)<18&&Math.abs(r+15)<5))house(k,.6,r+rand(),r%3===0?Math.PI:0)
 for(let k=-7;k<=7;k++)for(let r=-35;r<8;r+=7)disk(k*7.2,-.13,r,.36,1.36,wood)
 for(let s of [-1,1])for(let k=0;k<3;k++){
 const x=s*(23+k*10)
 put(0,x,6.2,9,.14,10,.14,wood,0,0,s*.14)
 box(x,10.7,9,6,.17,.22,wood)
 disk(x+s*2.7,9,9,.039,3.6,wood)
 box(x+s*2.7,7,9,1.32,1.37,1.29,wood)
 }
 hall(0,-8,14,17,8)
 if(elf)for(let s of [-1,1])tower(s*14,.6,-15,3,18)
 for(let x of [-10,-5,5,10])stall(x,5)
 points=[[0,12,-6],[8,3,6],[0,2,58]]
}else if(mine){
 lane(0,0,105,118,road)
 for(let side of [-1,1]){
 for(let k=0;k<7;k++){
 let z=k*12-36,h=j===3&&k%3===0?5:21
 for(let r=0;r<2;r++){
 let x=side*(11+r*19)
 box(x,h/2+.6,z,4,h,4,wall)
 for(let v of [1,2,h-1,h])box(x,v+.6,z,5.6,.6,5.6,v===2?gold:wall)
 for(let s of [-1,1])box(x+s*1.5,h*.5,z+2,.16,h*.8,.2,gold)
 if(h>6&&k<6)box(x,h,z+6,4,2,12,wall)
 }
 disk(side*7,1.6,z,.65,2,wood)
 put(2,side*7,3.1,z,.66,1.5,.66,0xff8822)
 }
 for(let i=0;i<60;i++){
 const h=7+rand()*18
 put(4,side*(50+rand()*12),h*.29,rand()*102-51,5+rand()*6,h*1.63,9,wall,rand(),rand()*.35)
 }
 }
 for(let i=0;i<9;i++)box(0,.7+i*.42,-12-i,20-i,.65,15,wall)
 box(0,7,-24,5,7,3,wood)
 for(let side of [-1,1]){
 for(let k=0;k<9;k++){
 let u=side*(18+k*3.7)
 box(u,9,-38,3.4,18+rand()*10,8,wall)
 put(4,u,23,-38,2.1,7,2.1,roof)
 }
 for(let k=0;k<4;k++){
 const x=side*(11+k*5)
 box(x,10,-44,3,20,3,wall)
 box(x,20,-44,4.2,1.5,4.2,gold)
 }
 }
 for(let n=0;n<6;n++)arch(-35+n*14,.6,40,7,10,2.5)
 box(0,18,40,86,1.5,3.6,wall)
 for(let s of [-1,1]){
 for(let i=0;i<18;i++){
 const x=s*(4+i*2.5)
 put(4,x,4,-47-rand()*6,6+rand()*7,40+rand()*27,12,0x4c4947,rand())
 }
 }
 for(let i=0;i<120;i++)put(3,15+rand()*9,1,rand()*12-2,.6,rand()*2,.7,j===10?gold:wall)
 bridge(0,54,18);points=[[0,11,-22],[18,4,5],[0,3,58]]
}else if(strong&&j!==7&&j!==18&&!vol){
 lane(0,0,125,124,grass);lane(0,28,8,66)
 for(let k=0;k<64;k++){
 let a=k*Math.PI/32,x=Math.sin(a)*54,z=Math.cos(a)*54
 if(vol){
 let r=7+rand()*30
 put(3,Math.sin(a)*r,0,Math.cos(a)*r,8,33-r*.7,8,0x332624)
 }else if(k){
 box(x,4,z,6,8,3,wall,a)
 for(let u of [-2,0,2])box(x+u*Math.cos(a),8.65,z-u*Math.sin(a),1.1,1.5,2,wall,a)
 if(k%8===0)tower(x,0,z,3,12)
 }}
 if(vol){disk(0,31,0,8,1,0xff4a0a);points=[[0,32,0],[12,9,30],[0,1,53]]}
 else{
 H=j===19||j===5?44:j===22?33:18
 for(let i=0;i<5;i++)box(0,H*(i+.5)/5,-6,16-i*2,H/5,16-i*2,wall)
 for(let s of [-1,1])for(let t of [-1,1]){
 box(5*s,H*.54,-6+t*5,2,H*1.08,2,roof)
 put(4,5*s,H*1.08+3,-6+t*5,1.6,7,1.6,roof)
 }
 for(let s of [-1,1]){
 tower(s*6,0,53,4,j===18?23:12)
 for(let z of [-24,-8,8,24]){hall(s*27,z,10,11,4);disk(s*19,.7,z,2,.6,0xb64b22)}
 }
 box(0,9,53,9,4,4,wall);points=[[0,H+3,-6],[19,3,8],[0,12,53]]
 }
}else if(!strong){
 lane(0,0,140,130,grass)
 lane(0,26,6,72);lane(0,6,23,14)
 if(hob){house(0,1,-6,0);oak(-7,level(-7,-5),-5,10)}
 else if(j===4||j===12){
 for(let k=0;k<9;k++){let a=k*2.4,x=Math.sin(a)*15,z=Math.cos(a)*12-9
 disk(x,9,z,1.6,18,wood);disk(x,10,z,5,.65,wood);building(x,10.3,z,a)
 for(let m=0;m<8;m++)put(3,x+rand()*7-3.5,18+rand()*5,z+rand()*7-3.5,4,4,4,m%2?0xa38a30:0x556337)}
 }else hall(0,-8,16,17,j===6?10:7,j===6?0xc99747:roof)
 function bend(t,r){return Math.sin(t*.073+r)*2.8+Math.sin(t*.168+r*.6)*.82}
 function ribbon(nodes,width,color){
  const curve=new T.CatmullRomCurve3(nodes.map(([x,z])=>new T.Vector3(x,level(x,z),z)))
  const samples=curve.getSpacedPoints(Math.ceil(curve.getLength()/1.1))
  for(let n=1;n<samples.length;n++){
   const a=samples[n-1],b=samples[n],v=b.clone().sub(a),c=a.clone().lerp(b,.5)
   if((j===2||j===20)&&Math.abs(c.x+24)<5)continue
   put(0,c.x,c.y-.23,c.z,width,.64,v.length()+.32,color,Math.atan2(v.x,v.z),-Math.atan2(v.y,Math.hypot(v.x,v.z)))
  }
 }
 for(let r=0;r<6;r++){
 const z=-35+r*16
 const roadNodes=[]
 for(let k=-8;k<=8;k++)roadNodes.push([k*6.8,z+bend(k*6.8,r)])
 ribbon(roadNodes,j===6?3.7:2.55,road)
 for(let side of [-1,1])for(let k=0;k<4;k++){
 let x=side*(13+12*k+rand()*2.2),b=z+bend(x,r)-6.2
 if((j===2||j===20)&&k===1&&side===-1)continue
 if((j===1||j===6||j===16)&&Math.hypot(x/61,b/56)>.89)continue
 if((j===4||j===12)&&Math.hypot(x,b+9)<21)continue
 if(j===2&&Math.hypot(x-25,b-4)<11)continue
 let a=(rand()-.5)*.49-Math.atan((bend(x+1,r)-bend(x-1,r))*.5)
 if(rand()<(forest?.38:hob?.24:.12))oak(x,level(x,b),b,7+rand()*5)
 else if(elf&&k===2)tower(x,level(x,b),b,1.8+rand(),8+rand()*10)
 else{
 house(x,.6,b,a)
 if(!hob)ribbon([[x+Math.sin(a),b+1],[x+2*Math.sin(a),b+4],[x,b+6]],1.3,road)
 if(village&&!hob&&rand()<.52)house(x+side*5.2,.6,b+rand()*1.5,a+.16)
 }
 if(rand()<.74)oak(x+5.1,level(x+5.1,b-2),b-2,3+rand()*4)
 for(let t=0;t<12;t++){
 const u=x-5.3+rand(),v=b-3+t*.69
 put(3,u,level(u,v)+.27,v,.57,.53+rand()*.31,.58,0x46602a)
 }
 if(hob||j===16||j===1){
 for(let f=0;f<6;f++){
 const u=x-3.1+f,v=b-4.9
 box(u,level(u,v)+.12,v,.75,.22,2.4,0x675137)
 for(let t=-1;t<=1;t++)put(3,u,level(u,v)+.39,v+t*.75,.34,.33,.31,f%2?0x769138:0x486136)
 }
 }
 }}
 if(j===2||j===20){
 for(let n=-110;n<111;n++){
 let y=level(-24,n)+.18
 put(0,-24,y,n,10,.5,1.58,0x387888,0,-Math.atan((level(-24,n+1)-level(-24,n-1))*.5))
 for(let s of [-1,1])put(3,-24+s*(5.2+rand()*.42),y+.23,n,.85,.67,.95,0x837767)
 }
 for(let t of [-35,-19,-3,13,29,45]){
 const h=level(-24,t)
 for(let k=-8;k<=8;k++){
 const v=h+1.1-k*k*.013
 box(-24+k,v,t,1.01,.5,4,wood)
 for(let s of [-1,1]){disk(-24+k,v+.5,t+s*2,.09,1.2,wood);box(-24+k,v+1.15,t+s*2,1.08,.12,.19,wood)}
 }
 }
 }
 if(!hob)for(let s of [-1,1])for(let z of [8,17,26])stall(s*5,z)
 if(hob){oak(6,level(6,7),7,8);house(8,.6,49,0)}
 else for(let s of [-1,1])tower(s*5,level(s*5,55),55,2,8)
 points=[[0,hob?5:13,-6],[5,4,8],[hob?8:0,4,53]]
}
if(lifted){
 for(let k=0;k<260;k++){
 const x=(rand()-.5)*140,z=(rand()-.5)*127
 if(Math.abs(x)<8||Math.abs((z+67)%16)<2||Math.abs(x+24)<6&&(j===2||j===20))continue
 if(Math.abs(x)>56||Math.abs(z)>48){
 if(rand()<.4)oak(x,level(x,z)-.2,z,4+rand()*5)
 }else if(rand()<.33)put(3,x,level(x,z)+.26,z,.7,.69,.74,0x405829)
 }
 if(j===6||j===1||j===16){
 for(let k=0;k<240;k++){
 let a=k*Math.PI/120,x=61*Math.sin(a),z=56*Math.cos(a)
 if(z>0&&Math.abs(x)<6)continue
 let y=level(x,z),h=j===6?4.8:2.5
 for(let s of [-.47,.47]){
 let u=x+s*Math.cos(a),v=z-s*Math.sin(a)
 disk(u,y+h/2-.2,v,.29,h+.4,wood)
 put(2,u,y+h+.32,v,.29,.69,.29,wood)
 }
 box(x,y+h*.68,z,1.8,.22,.71,wood,a)
 if(k%24===0)tower(x,y,z,1.8,h+1.9)
 }
 }
 if(j===6){
 const y=level(0,-8)
 for(let s of [-1,1]){
 for(let k=0;k<5;k++)disk(s*6,y+4,2+k*.93,.22,8-k*.88,wood)
 for(let k=0;k<3;k++)pennant(s*7,level(s*7,10+k*9),10+k*9,0x1d4832)
 put(0,s*1.5,y+16.3,1.9,.38,5.5,.4,gold,0,0,-s*.85)
 }
 for(let k=0;k<12;k++)box(0,y+1.45-k*.13,1+k*.4,10,.4,.52,road)
 }
 if(j===0||j===1||j===16){
 for(let k=0;k<36;k++){
 let a=k*.1745,x=66*Math.sin(a),z=56*Math.cos(a)
 if(z>0&&Math.abs(x)<5)continue
 for(let v=-4;v<=4;v++){
 let u=x+v*Math.cos(a),b=z-v*Math.sin(a)
 box(u,level(u,b)+.62,b,.14,1.32,.14,wood,a)
 for(let y of [.5,1.04])box(u,level(u,b)+y,b,1.1,.13,.12,wood,a)
 }
 }
}
if(j===14){
 for(let n=0;n<12;n++)arch(-44+n*8,level(-44+n*8,-23),-23,4,8,2.4)
 box(0,15.2,-23,98,1.5,3.8,wall)
 tower(0,level(0,-21),-21,6,20)
 }
 if(j===2){
 for(let k=0;k<14;k++){
 const x=-29+rand()*10
 put(0,x,6,-57,.86,13+rand()*3,.72,0x8db6bc,0,-.17)
 put(3,x,.83,-55,1.3,1,1.2,0xd1e4dc)
 }
 for(let k=0;k<9;k++){
 let a=k*Math.PI/4.5,u=8*Math.sin(a)+25,v=8*Math.cos(a)+4
 disk(u,5.5,v,.34,9,wall);disk(u,10,v,.58,.46,gold)
 }
 disk(25,10,4,9,.32,wall);put(2,25,14,4,9.3,8,9.3,roof)
 }
}
if(white){
 const R=j===29?42:58
 if(j!==8)for(let a=0;a<Math.PI*2;a+=.145){
 const u=Math.sin(a),v=Math.cos(a)
 if(v>0&&Math.abs(u)<.16)continue
 const r=R-.22
 for(let h of [1.2,2.4])box(r*u,h,r*v,8.7,.21,1.67,wall,a)
 box((r+.53)*u,1.56,(r+.53)*v,1.1,3.35,1.16,wall,a)
 }
 arch(0,.64,57,3.15,5.8,2)
 box(0,9.7,57,8,1.7,3,wall)
 for(let s of [-1,1])pennant(5*s,12,57,j===8?0x192430:0x26489a)
 if(j===8){
 ridge(scene,box,wall,rand)
 for(const side of [-1,1]){
  const x=side*6.8
  box(x,6,57,6,12,5.97,wall)
  tower(side*10.4,.35,56.9,2.55,14.6)
  for(const yy of [.8,9.3,11.8])box(x,yy,57,6.32,.37,6.25,wall)
  for(let i=0;i<6;i++)box(side*(4.15+i),12.54,59.68,.64,1,.65,wall)
 }
 box(0,10.36,57,8.07,2.97,4.2,wall)
 for(let i=-3;i<=3;i++)box(i,12.21,58.8,.63,.94,.64,wall)
 tower(-10,top,-5,1.55,13)
 tower(10,top,-5,1.55,13)
 }
}
if(port){
 for(let s of [-1,1]){
 const X=55*s
 for(let k=0;k<18;k++){
 let z=k*3-20
 box(X,.56,z,5,1.84,3.12,wall)
 for(let u of [-1,1])disk(X+u*1.87,1.44,z,.24,1.3,wood)
 }
 if(j!==11&&j!==25){tower(X,1.4,29,4,j===28?20:14);pennant(X,j===28?30:24,29,0x925332)}
 }
 for(let t=0;t<45;t++){
 let x=rand()*88-44,z=rand()*36-32
 if(Math.abs(x)<12)continue
 box(x,1,z,1,.85,1,wood)
 for(let h of [.73,1.26])box(x,h,z,1.08,.09,1.08,0x2d2726)
 }
}
if(mine){
 for(let s of [-1,1])for(let n=0;n<6;n++){
 const z=n*12-30
 arch(s*30,.6,z,6,13,3,Math.PI/2)
 if(j!==3&&j!==23){
 for(let k=0;k<4;k++)box(s*(38-k*1.2),k*3+2,z,6,3,11,wall)
 box(s*36,13,z,8,.6,12,road)
 }
 if(j===23||j===24){
 const a=n*Math.PI/3
 put(10,s*20,13,z,2,25,2,0x83684f)
 for(let t=-2;t<=2;t++)put(10,s*20+t,21,z,1,11,1,0x83684f,a,.3*t)
 }
 }
 for(let k=0;k<5;k++){
 const z=-32-k*2
 box(0,12,z,41-k*4,24,2.1,wall)
 box(0,8,z+1.1,12,16,.21,0x1c191a)
 for(let s of [-1,1]){
 box(s*(7+k),9,z+1.3,2,18,.75,wall)
 put(0,s*3,17,z+1.5,8,.56,.63,gold,0,0,-s*.68)
 }}
 for(let v of [-1,1]){const light=new T.PointLight(0xff9a42,78,17,1.7);light.position.set(v*7,4,0);scene.add(light)}
}
if(j===5||j===19||j===22){
 const floors=j===19?11:8
 for(let k=0;k<floors;k++){
 let r=9-k*.47,y=k*4.3+2
 for(let side of [-1,1])for(let t of [-1,1]){
 box(side*r,y,-6+t*r,.88,5.7,.88,0x232227)
 put(4,side*r,y+4.4,-6+t*r,.74,4,.74,roof)
 }
 for(let u=0;u<4;u++){
 const a=u*Math.PI/2
 box(r*Math.sin(a),y,-6+r*Math.cos(a),r*2,.55,.73,roof,a)
 for(let b=-3;b<=3;b++)box(r*Math.sin(a)+b*Math.cos(a),y+1,-6+r*Math.cos(a)-b*Math.sin(a),.28,1.27,.1,k%3===0?0xff8440:0x110e0d,a)
 }
 }
 if(j===19){
 put(9,0,54,-6,4.2,4.2,3,0xff8822)
 for(let s of [-1,1])put(4,s*6,53,-6,2.4,19,3,roof,0,0,s*.12)
 }
}
if(vol){
 const g=new T.PlaneGeometry(106,106,144,144).rotateX(-Math.PI/2),p=g.attributes.position
 const col=[]
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=p.getZ(i),a=Math.atan2(u,v),r=Math.hypot(u,v)
  const rough=Math.sin(a*16+Math.sin(r*.24))*.06+Math.cos(a*34+r*.04)*.044+Math.sin(v*.62+u*.36)*.034
  const y=Math.max(0,39*Math.pow(Math.max(0,1-r/50),1.25)*(1+rough))
  p.setY(i,r>48?-1:r<7?Math.min(y,20+r):y)
  const lava=(Math.abs(Math.sin(a*4+.3*Math.sin(r*.27)))<.065&&r<33)||r<7
  let c=new T.Color(lava?0xff5811:0x342e2d).multiplyScalar(lava?2.6:.78+rand()*.41)
  col.push(c.r,c.g,c.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
 let mountain=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.99}))
 mountain.receiveShadow=mountain.castShadow=true;scene.add(mountain)
}
if(j===7){
 // Hornburg on a raised spur and a linear wall from the spur to the eastern cliff.
 disk(-23,5,-12,21,10,0x776b59)
 tower(-24,10,-10,11,14);tower(-33,10,-17,5,21)
 tower(-13,10,-15,4,16)
 arch(-23,10,7,3.8,4,2.4)
 for(let s of [-1,1])tower(-23+s*5.2,10,6,2.35,9)
 for(let k=0;k<22;k++){
 const a=k*.29
 put(4,-38+Math.sin(a)*12,2,-23+Math.cos(a)*25,8+rand()*5,24+rand()*27,11,0x777063,a)
 }
 for(let i=0;i<48;i++){
 const u=18+Math.sin(i*.115)*3
 box(u,.06,i,3,.44,1.23,0x387888)
 }
 for(let n=0;n<36;n++){
 let a=n*2*Math.PI/36
 box(-23+Math.sin(a)*20,11,-12+Math.cos(a)*20,3.8,5,1.8,wall,a)
 }
 for(let k=0;k<15;k++){
 let x=-6+k*4
 if(k!==7)box(x,4,0,4.1,8,3,wall)
 else{arch(x,.5,0,2,2,3);box(x,6,0,4.2,4,3,wall)}
 for(let t of [-1,1])box(x+t,8.5,0,.94,1.3,1.45,wall)
 if(k%3===0)box(x,4.3,1.7,1.8,8.6,1.4,wall)
 }
 for(let i=0;i<34;i++){
 let h=10-i*.28
 box(-23,h*.5,8+i,7,h,1.2,wall)
 for(let s of [-1,1])box(-23+s*3.1,h+.48,8+i,.67,1,1.03,wall)
 }
 points=[[-23,25,-10],[-23,12,8],[18,10,0]]
}
if(j===18){
 for(let s of [-1,1])for(let n=0;n<12;n++){
 let u=s*(29+2*n)
 put(4,u,0,-12-rand()*17,7,31+rand()*29,12,0x393336,rand())
 put(4,u,0,9+rand()*8,6,18+rand()*14,8,0x393336,rand())
 }
 for(let side of [-1,1]){
 const u=side*20
 for(let k=0;k<5;k++)box(u,4+8*k,0,15-k*1.6,8,17-k,wall)
 for(let t=-2;t<=2;t++)put(4,u+t*1.8,42,0,1.32,7,1.3,roof)
 box(side*38,9,0,25,18,8,wall)
 for(let k=0;k<17;k++){
 let a=side*(k+.5)*.8
 box(a,8.3,0,.85,16.6,1.9,0x211c1a)
 put(4,a,17,0,.8,4,1.3,roof)
 }
 for(let h of [2,8,14])box(side*6.6,h,0,13.3,.6,2.4,wall)
 }
 points=[[-20,42,0],[17,2,27],[0,17,0]]
}
if(j===5||j===19||j===22){
 for(let k=0;k<8;k++){
 const a=k*Math.PI/4+.37,u=Math.sin(a)*37,v=Math.cos(a)*37
 disk(u,.52,v,6,.45,0x171312)
 disk(u,.8,v,4.8,.12,0xff8822)
 for(let t=0;t<22;t++){
 const b=t*Math.PI/11
 box(u+Math.sin(b)*5.7,1.13,v+Math.cos(b)*5.7,1.72,1.66,.53,roof,b)
 }
 box(u,2.25,v,1.5,.4,13,wood,a)
 }
 if(j===22)for(let k=-1;k<=1;k++){
 put(4,k*29,13,-39,23,56+rand()*19,27,0x392c28,.65)
 for(let n=0;n<8;n++)put(4,k*29+rand()*18-9,11,-35+rand()*15,7,35+rand()*19,11,0x463832,rand())
 }
 if(j===5)for(let k=0;k<4;k++){
 let a=k*Math.PI*.5
 box(Math.sin(a)*30,.72,Math.cos(a)*30,3,.18,43,road,a)
 }
}
if(port){
 if(j!==11){
 for(let s of [-1,1]){
 for(let k=0;k<42;k++){
 let x=58*s+Math.cos(k*.68)*6,z=k-36
 put(3,x,-.4,z,4+rand()*3,1+rand()*2.5,4,0x726954)
 }
 }
 for(let k=0;k<18;k++){
 let x=-51+k*6
 if(j!==25&&k%3!==0)house(x,level(x,-46),-46,.12)
 else oak(x,level(x,-46),-46,5+rand()*4)
 }
 }
 if(j===11)for(let s of [-1,1])for(let n=0;n<6;n++){
 let z=10+n*7,x=s*29
 lane(x,z,7,7,wood)
 house(x,.61,z,1.57*s)
 for(let t of [-2,2])disk(x+t,-.22,z,.23,1.46,wood)
 }
 if(j===25){
 for(let n=0;n<13;n++){
 const u=(n-6)*1.45,b=7-u*u*.063
 put(6,u,4.6,-17,Math.max(1,b),4,.87,wood,Math.PI*.5,0,Math.PI)
 }
 }
 if(j===28){
 for(let s of [-1,1]){
 box(s*47,6,-29,14,12,14,wall)
 put(5,s*47,12,-29,6,6,6,0x9d6940)
 for(let k=0;k<5;k++)tower(s*49,1,k*9-32,2.5,11)
 }}
 if(j===13||j===17||j===27){
 for(let k=0;k<12;k++)arch(k*7-38.5,.7,-33,3.5,6.5,1.9)
 box(0,11,-33,86,1.7,3.6,wall)
 for(let s of [-1,1])tower(s*38,1,-35,4,j===27?15:23)
 if(j===13)for(let k=0;k<19;k++)oak(k*4-37,0,-41,10+rand()*4)
 }
}
if(mine){
 if(j===10||j===26){
 for(let side of [-1,1]){
 const u=side*17
 box(u,8,32,8,16,6,wall)
 box(u,19,32,9,7,7,wall)
 put(4,u,13,35,3,10,3,wood,0,Math.PI)
 put(4,u,24,32,6,6,6,roof)
 for(let s of [-1,1])box(u+s*2,20,35.6,1.6,.68,.5,0x231e14)
 box(u+side*6,10,32,1,19,1,wood)
 put(4,u+side*6,21,32,2.8,5,1,gold)
 }
 }
 if(j===3||j===15){
 for(let k=0;k<21;k++){
 let x=k*4-40
 box(x,.74,28,4.25,.25,12,j===3?0x231e1c:0x2a6676)
 if(j===3)put(3,x,.92,25+rand()*7,1.25,.18,1.69,0xff8822)
 }
 for(let n=0;n<16;n++)box(0,1.02+Math.sin(n*.21)*.72,20+n,3,.52,1.19,wall)
 if(j===15)for(let s of [-1,1])for(let k=0;k<12;k++)put(0,s*40+rand()*3,10,26,.42,20,.62,0x89b2ba,0,.22)
 }
 if(j===23||j===24){
 for(let n=0;n<32;n++){
 let a=n*.71,r=rand()*6+2
 put(3,Math.sin(a)*r,23+rand()*3,Math.cos(a)*r-29,3.1,3.4,3,0xa09248)
 }
 disk(0,12,-29,2.5,24,wood)
 for(let s of [-1,1])disk(20*s,.74,14,8,.28,0x387888)
 }
}
if(j===4||j===12){
 for(let n=0;n<120;n++){
 let a=n*.159
 box(Math.sin(a)*5,level(0,0)+n*.116,Math.cos(a)*5-9,1.06,.22,2.5,wood,a)
 }
 for(let k=0;k<9;k++){
 let a=k*2.4
 box(Math.sin(a)*8,10.3,Math.cos(a)*8-9,2.15,.42,15,wood,a)
 }
}
if(vol)points=[[0,31,0],[12,9,30],[0,1,53]]
for(let i=0;i<(vol||j===8?0:68);i++){
let z=11+46*(i+rand()*.45)/68,x=(i%2?1:-1)*(.5+rand()*1.7),d=46/(rings-1),tier=Math.max(0,Math.ceil((z-12)/d)),y=top+.23-tier*dy+(tier?dy*Math.max(0,1-(z-12-(tier-1)*d)/3.48):0),h=(hob?.71:stone?.83:1)*(.94+rand()*.14),c=dark?0x76805b:[0xd9a17c,0xb67c53,0xe3b796][i%3]
let cloth=[roof,0x386654,0x68435e,0x983722,0x2a4156][i%5],hair=dark?0x282728:[wood,0x473326,0xd4b172][i%3]
if(!white){
 y=.61
 if(village||forest){if(i%3===0){x=(rand()-.5)*85;z=13+16*(i%2)+rand()*1.7}}
 if(port&&i%2===0){x=(Math.floor(rand()*5)-2)*20+rand()*4-2;z=10+rand()*25}
 if(mine&&i%2===0){x=(i%4?1:-1)*(3+rand()*5);z=rand()*41-5}
 if(strong&&i%2===0){x=(i%4?1:-1)*(6+rand()*10);z=rand()*28+1}
}
if(j===7||j===18)y=level(x,z)+.03
if((j===3||j===15)&&z>21&&z<35){x*=.37;y=1.28+Math.sin((z-20)*.21)*.72}
if(lifted)y=level(x,z)+.12
if(j===8&&z>12&&z<48)x+=Math.sign(x)*2.1
const facing=rand()*6.28,ca=Math.cos(facing),sa=Math.sin(facing)
function part(f,u,v,w,a,b,d,col,lean=0,tilt=0){
 put(f,x+(u*ca+w*sa)*h,y+v*h,z+(w*ca-u*sa)*h,a*h,b*h,d*h,col,facing,lean,tilt)
}
for(let u of [-1,1]){
part(1,u*.106,.35,u*.06,.085,.67,.085,wood)
part(5,u*.106,.07,u*.06+.05,.097,.076,.17,hob?c:0x30271d)
part(5,u*.21,1.15,.023,.088,.205,.102,cloth,.17,u*.14)
part(5,u*.245,.92,.07,.062,.157,.068,cloth,.23,u*.075)
part(5,u*.258,.797,.096,.061,.084,.057,c,.28)
part(5,u*.142,1.56,0,.033,elf?.093:.052,.04,c)
part(5,u*.056,1.59,.138,.016,.012,.014,wood)}
part(7,0,.65,0,.285,elf?.98:.45,.24,cloth)
part(5,0,1.14,0,.219,.29,.151,cloth)
part(5,0,1.27,-.015,.247,.155,.132,cloth)
if (i%3===0 || elf) {
 part(7,0,.89,-.102,.265,.88,.115,cloth,-.09)
 part(0,0,1.276,.14,.055,.072,.036,gold)
}
if (i%3===1 && !hob) {
 part(5,0,1.68,-.021,.17,.12,.17,dark?0x4d4a3e:0x9a8f7e)
 part(0,0,1.627,.099,.272,.05,.07,dark?0x342f2b:0x655549)
}
if (!dark&&i%4===0) {
 part(5,-.294,.655,.14,.13,.14,.105,0x6a4830)
 part(9,-.294,.768,.14,.104,.11,.08,0x8a603e)
}
part(1,0,.91,0,.174,.075,.16,wood)
part(0,0,.91,.16,.08,.063,.029,gold)
part(1,0,1.38,0,.08,.18,.08,c)
part(5,0,1.56,0,.15,.19,.15,c)
part(5,0,1.65,-.033,.165,.136,.152,hair)
part(5,0,1.55,.152,.025,.037,.026,c)
if(elf||hob)part(5,0,1.47,-.099,.16,elf?.33:.14,.094,hair)
if(stone)part(5,0,1.37,.112,.13,.19,.084,hair)
if(i%4===0){part(1,.36,1,0,.026,2.1,.026,wood);part(2,.36,2.11,0,.08,.24,.08,gold)}}
if(j===8){
 buildMinasDetail({scene,put,box,disk,tower,building:districts.home,arch,oak,rand,stone:wall,wood,road,top})
 districts.finish()
 foothills(scene,level,rand,oak)
 points=[[0,top+35,-3],[-3.9,top+3.1,5.1],[0,6.0,59]]
}
if(lifted)points.forEach(p=>p[1]+=level(p[0],p[2])-.55)
const material=new T.MeshStandardMaterial({roughness:.83})
masonry(material,j===8)
batches.forEach((items,i)=>{
 if(!items.length)return
 const mesh=new T.InstancedMesh(forms[i],material,items.length)
 const finish=new Float32Array(items.length)
 items.forEach(([m,c,f],k)=>{mesh.setMatrixAt(k,m);mesh.setColorAt(k,c);finish[k]=f})
 forms[i].setAttribute('finish',new T.InstancedBufferAttribute(finish,1))
 mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
})
if(foliage.length) {
 const canopy=new T.InstancedMesh(new T.PlaneGeometry(),leafMaterial(),foliage.length)
 canopy.userData.foliage=true
 foliage.forEach(([matrix,color],index)=>{
  canopy.setMatrixAt(index,matrix)
  canopy.setColorAt(index,color)
 })
 canopy.receiveShadow=canopy.castShadow=true
 scene.add(canopy)
}
return {scene,points,level}
}
