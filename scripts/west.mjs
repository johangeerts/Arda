// Bake the terrain colour layer from the survey and drainage network.
// Run with Node 22+ and sharp. No raster references are used as input.
import sharp from 'sharp'
import {elevation as height,rockType,mapX,mapY,bounds} from '../geography.js'
const [left,top,width,depth]=bounds
const scale=3,W=width*scale,H=depth*scale,N=W*H
const {floor,round,abs,hypot,min,max,sqrt,sin}=Math
const clip=t=>Math.max(0,Math.min(1,t))
function smooth(a,b,x){const t=clip((x-a)/(b-a));return t*t*(3-2*t)}
function hash(x,y){
 let h=Math.imul(x,1318717)^Math.imul(y,2137393)
 h=Math.imul(h^h>>>15,0x45d9f3b)
 return ((h^h>>>13)>>>0)/4294967296
}
function noise(x,y){
 const i=floor(x),j=floor(y),a=smooth(0,1,x-i),b=smooth(0,1,y-j)
 return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b-.5
}
const X=x=>(mapX(x)-left)*scale,Y=y=>(mapY(y)-top)*scale
function polygon(layer,points,value=1){
 const n=points.length
 for(let y=0;y<H;y++){
  const hits=[]
  for(let i=0,k=n-2;i<n;k=i,i+=2){
   const v=Y(points[i+1]),w=Y(points[k+1])
   if((v>y)===(w>y))continue
   hits.push(round(X(points[i])+(y-v)/(w-v)*(X(points[k])-X(points[i]))))
  }
  hits.sort((a,b)=>a-b)
  for(let i=0;i<hits.length;i+=2){
   const start=max(0,hits[i]),end=min(W,hits[i+1])
   if(start<end)layer.fill(value,y*W+start,y*W+end)
  }
 }
}
const land=new Uint8Array(N),forest=new Uint8Array(N),shadow=new Uint8Array(N)
polygon(land,[-20,180,28,149,66,100,124,62,171,38,194,44,197,72,218,87,211,95,243,92,251,70,226,57,238,41,235,4,270,-10,314,-130,1600,-130,1600,1400,270,1400,310,1210,373,1112,420,1086,513,991,585,969,606,956,559,965,571,946,600,942,617,910,682,863,650,836,638,791,617,765,626,744,680,722,713,709,670,715,619,725,603,766,574,729,581,686,561,711,543,681,554,660,507,666,489,653,479,672,430,658,391,676,375,649,361,672,306,712,268,708,304,687,328,650,324,588,304,546,310,520,292,530,267,503,255,453,230,453,255,390,225,373,214,411,173,413,115,388,73,340,66,305,94,281,122,266,155,255,182,222,140,237,104,235,72,223,56,190,47,215,22,233,-20,217])
// Estuaries, islands and the two inland seas.
polygon(land,[593,737,604,726,607,743,599,755,590,752])
polygon(land,[613,740,623,727,636,721,628,738,613,753])
polygon(land,[96,243,101,236,107,243,101,249])
polygon(land,[17,284,21,278,28,283,24,290])
polygon(land,[1019,320,1051,325,1080,313,1109,350,1101,379,1114,402,1090,437,1061,409,1032,437,1015,426,1020,404,1000,383,1017,356],0)
polygon(land,[913,708,953,694,974,682,986,662,995,680,988,704,1001,698,976,719,937,718,923,725],0)
polygon(land,[275,165,291,163,286,178,263,184],0)
polygon(land,[774,167,780,162,786,178,781,195,777,187],0)
polygon(land,[680,521,689,514,693,532,689,540,682,535],0)
// Woods are kept apart by the Anduin and the cultivated vales.
for(const wood of [
 [644,145,680,126,744,134,752,157,773,176,785,223,779,287,742,304,748,321,785,334,769,372,735,397,695,394,651,371,694,323,679,254,667,192],
 [524,404,590,420,597,462,556,480,511,464],
 [565,348,585,360,621,363,616,385,588,379],
 [310,234,337,232,345,258,330,264,316,254],
 [368,231,377,228,381,243,371,248],
 [485,228,511,216,540,227,526,236],
 [202,210,231,196,208,230],
 [690,599,721,600,718,617,687,612],
 [600,560,612,551,628,563,627,570,609,570],
 [748,563,766,582,775,664,770,722,731,695,762,617],
 [1047,322,1079,291,1102,310,1124,343,1100,332,1084,311],
 [488,646,452,648,419,643,432,637],
 [273,226,285,205,310,209,324,232]
])polygon(forest,wood)
polygon(shadow,[773,545,810,563,857,566,936,556,1013,552,960,611,889,647,854,662,791,656,765,566])
const water=new Float32Array(N)
function river(r,p){
 for(let i=2;i<p.length;i+=2){
  const u=X(p[i-2]),v=Y(p[i-1]),a=X(p[i])-u,b=Y(p[i+1])-v,d=a*a+b*b
  const w=r*scale*.62
  for(let j=floor(v+min(0,b)-w-2);j<=v+max(0,b)+w+2;j++)
   for(let k=floor(u+min(0,a)-w-2);k<=u+max(0,a)+w+2;k++){
    const t=clip(((k-u)*a+(j-v)*b)/d)
    const f=smooth(w+1,w-.7,hypot(k-u-a*t,j-v-b*t))
    const index=j*W+k
    water[index]=max(water[index],f)
   }
 }
}
// Anduin and tributaries. The falls precede the mouths of the Entwash.
river(.98,[576,113,623,129,631,155,628,176,644,224,655,268,653,307,635,340,626,364,619,386,635,401,673,420,663,435,683,441,692,472,679,493,688,525,693,541,703,560])
river(1.65,[693,541,703,560,711,574,735,589,750,596,756,616,750,623,747,631,755,663,748,678,730,698,689,714,642,725,626,734])
river(1.1,[642,725,611,730,594,726,570,719])
river(.65,[709,571,667,570,609,554,581,542,571,493,596,461,577,441])
river(.6,[553,343,575,359,601,366,626,364])
river(.6,[583,281,606,275,643,286,653,286])
river(.73,[578,599,594,646,567,666])
river(.63,[629,608,659,660,669,695,640,704,602,705,581,701])
river(.52,[739,621,748,622,756,616])
river(.72,[776,616,756,616])
river(.88,[793,715,750,725,730,739,690,714])
river(.9,[814,756,855,818,805,846,758,840,697,857,662,856])
// Celduin and Carnen flow into the Sea of Rhûn, not the Anduin.
river(.95,[779,154,779,174,781,191,809,233,851,269,915,277,936,319,992,319,1030,343])
river(.86,[899,160,913,188,934,188,929,218,941,248,915,277])
river(.73,[641,107,631,125,688,161,718,164,747,159,779,173])
// Eriador and the Isen.
river(.92,[278,174,311,175,309,212,319,239,342,274,334,291,268,302,231,358,203,407])
river(1.03,[568,351,507,367,470,349,413,352,357,390,319,422,301,469,296,542])
river(.8,[526,162,500,186,490,228,478,286,432,317,413,352])
river(.78,[578,208,561,222,546,239,535,268,478,286])
river(.98,[506,474,503,510,448,511,412,540,371,523,295,542])
river(.65,[511,519,466,526,412,540])
river(.68,[856,669,914,688,965,703])
river(.65,[1054,565,1004,627,1013,655,985,688])
// A distance field supplies shoals and coast highlights.
function distance(mask){
 const field=new Float32Array(N).fill(200)
 for(let i=W+1;i<N-W-1;i++){
  if(mask[i]!==mask[i-1]||mask[i]!==mask[i-W])field[i]=0
  else field[i]=min(field[i],field[i-1]+1,field[i-W]+1,field[i-W-1]+1.414,field[i-W+1]+1.414)
 }
 for(let i=N-W-2;i>=W;i--)field[i]=min(field[i],field[i+1]+1,field[i+W]+1,field[i+W+1]+1.414,field[i+W-1]+1.414)
 return field
}
const coast=distance(land),shore=new Float32Array(N),wood=distance(forest),ash=distance(shadow)
const streams=new Float32Array(N)
const zmap=new Float32Array(N),green=new Float32Array(N),soot=new Float32Array(N),bio=new Float32Array(N)
function mix(a,b,t){return a+(b-a)*t}
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const k=j*W+i,x=left+i/scale,y=j/scale
 const broad=noise(x*.034,y*.034),detail=noise(x*.148,y*.148),fine=noise(x*.71,y*.71),grit=noise(x*1.52,y*1.52)
 const u=x+broad*4+detail*2+fine*.64,v=y+noise(y*.06,x*.06)*4+noise(y*.21,x*.21)*1.6+grit*.67
 const h=height(u,v)
 const xw=round(i+detail*6+noise(x*.059,y*.059)*8+fine*2.7)
 const yw=round(j+noise(y*.145,x*.145)*6+noise(y*.056,x*.056)*8+noise(y*.57,x*.57)*2.7)
 const m=max(0,min(N-1,yw*W+xw))
 const c=coast[m]*(land[m]?1:-1)+detail*6+fine*3+grit*1.9
 const stream=streams[k]=water[m]
 const trees=smooth(-4,4,wood[m]*(forest[m]?1:-1)+fine*13+detail*14+broad*12)
 const dark=smooth(-18,20,ash[k]*(shadow[k]?1:-1)+detail*10+broad*18)
 const ridge=1-abs(noise(u*.42,v*.42))*1.38
 const ground=.59+broad*.71+detail*.47+fine*.18+grit*.057
 const fire=hypot(x-mapX(810),y-mapY(590))
 const volcanic=10*smooth(8,0,fire)*(.79+fine*.25)-3*smooth(1.7,0,fire)
 zmap[k]=(ground+trees*(.44+grit*.39+fine*.23)+h*(.45+ridge*.53+fine*.19+grit*.08)+volcanic)
  *smooth(-.2,6,c)*(1-stream*.68)
 shore[k]=c;green[k]=trees;soot[k]=dark
 bio[k]=h
}
const data=Buffer.alloc(N*4)
let r,g,b
function tint(R,G,B,f){r=mix(r,R,f);g=mix(g,G,f);b=mix(b,B,f)}
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const k=j*W+i,x=left+i/scale,y=j/scale,c=shore[k],h=bio[k]
 const broad=noise(x*.024,y*.024),detail=noise(x*.143,y*.143),fine=noise(x*.68,y*.68),grain=hash(i,j)-.5
 const a=broad*.62+detail*.43+fine*.27+grain*.14
 const f=green[k],dark=soot[k]
 const arid=smooth(508,667,y+broad*59+detail*26+max(0,x-1060)*.35)
 const north=smooth(178,61,y+broad*42)
 const biome=rockType(x,y)
 r=101+80*a;g=135+70*a;b=42+26*a
 tint(166,151,78,.75*smooth(985,1265,x+broad*108))
 tint(60,94,63,north)
 tint(222+73*a,166+61*a,92+46*a,arid)
 tint(44+53*a,75+52*a,32+26*a,f*.96)
 tint(100+66*a,91+41*a,75+43*a,dark)
 if(x>969&&x<1181&&y>397&&y<536)tint(112,110,66,smooth(462,503,y)*smooth(988,1030,x)*smooth(536,510,y)*smooth(1181,1111,x)*.57)
 const basalt=biome==='ash'||biome==='fire'
 if(h>.08){
  const t=smooth(.11,3.7,h+detail*1.35)
  if(basalt)tint(105+50*a,98+37*a,94+31*a,t)
  else if(biome==='moor')tint(88,93,57,t*.76)
  else tint(105+50*a,98+37*a,88+25*a,t)
 }
 const snow=biome==='ice'?5.4:biome==='snow'?7.3:19
 tint(224,229,236,max(smooth(snow-2,snow+1.6,h+fine*3.1+detail*1.2),smooth(135,64,y+detail*16+broad*38-h*2)))
 const dx=(zmap[k+1]-zmap[k-1])*scale*.42,dy=(zmap[k+W]-zmap[k-W])*scale*.42
 const light=(.93+dx*.94+dy*.63)/sqrt(1+dx*dx+dy*dy)
 const shade=min(1.43,max(.23,.36+light*.70))+grain*.16+fine*.18
 const occlusion=clip(.99-max(0,zmap[k-3*W-5]-zmap[k]-1.1)*.063)
 const brightness=shade*occlusion*(1+.33*a)
 r*=brightness;g*=brightness;b*=brightness
 if(h>1)tint(38,49,71,.49*clip(.75-brightness))
 const ice=smooth(74,38,y+a*32)*smooth(485,621,x)
 if(c<1.6){
  const shelf=clip(1+c/39)**2
  const glint=clip(1+c/5)**2
  const t=smooth(1.6,-1.25,c)
  tint(1+7*shelf+17*glint,27+49*shelf+70*glint,61+46*shelf+52*glint,t)
  tint(178,212,206,.81*smooth(2,0,abs(c)))
  tint(216,230,240,ice*clip(.8+detail+fine))
 }
 tint(50,121,147,streams[k]*.92)
 // A small summit vent with short radial fissures at Orodruin.
 const u=x-mapX(810),v=y-mapY(590),d=hypot(u,v)
 if(d<9){
  const lava=abs(sin(Math.atan2(v,u)*3.5+sin(d*1.5)*.51+detail*.87))
  tint(248,87,20,max(smooth(2.1,.4,d),smooth(.47,.08,lava)*smooth(8,1,d)))
  tint(255,201,65,smooth(1.05,.12,d))
 }
 const alpha=smooth(458,525,x+detail*7)*smooth(34,90,y+broad*28+detail*12)
  *smooth(1393,1316,x+broad*30)*smooth(860,742,y+detail*26+broad*52)
 data[4*k]=round(255*clip(r/255));data[4*k+1]=round(255*clip(g/255));data[4*k+2]=round(255*clip(b/255));data[4*k+3]=round(255*alpha)
}
await sharp(data,{raw:{width:W,height:H,channels:4}}).webp({quality:88,alphaQuality:76,effort:5}).toFile(new URL('../west.webp',import.meta.url).pathname)
