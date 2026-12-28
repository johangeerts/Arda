// North-up survey grid. 250 miles span 157 grid units in the West map.
// The same isotropic transform drives the gazetteer, relief and surface.
export const mapX=x=>493+.62*x
export const mapY=y=>57+.62*y
export const bounds=[448,0,952,880]

// Ridge lines, width to foothills, peak elevation and material. Gaps are
// explicit e.g. the Isen between Methedras and the White Mountains.
const ranges=[
 [21,11,'ice',[115,81,161,53,206,34]],
 [22,13,'ice',[129,93,135,143,128,172,140,214]],
 [19,10,'stone',[169,270,151,309,178,347,191,354]],
 [14,6,'stone',[175,317,205,320,246,308]],
 [19,6,'moor',[266,116,273,158,253,193]],
 [13,4,'moor',[257,185,305,173]],
 [11,3,'moor',[352,174,382,141]],
 [13,2.4,'moor',[208,248,255,248,276,236]],
 [11,3,'moor',[398,201,426,233]],
 [10,2.5,'moor',[369,263,415,269]],
 [9,2,'moor',[354,240,356,264]],
 [20,11,'ice',[368,47,422,56,457,72,495,74,532,83,558,106]],
 [18,9,'ice',[503,133,526,141,557,149]],
 [23,17,'snow',[568,109,580,153,597,194,595,212]],
 [24,19,'snow',[592,228,585,261,570,290,557,324,551,344,536,375,527,405,510,436,498,465,500,481]],
 [14,9,'snow',[554,304,529,317]],
 [14,9,'snow',[526,411,480,432]],
 [12,7,'stone',[502,456,483,491]],
 [17,13,'ice',[597,111,640,105,684,103,726,108,769,96]],
 [9,6,'stone',[716,115,811,122]],
 [10,4,'moor',[691,196,757,199]],
 [15,16,'snow',[779,151,781,154]],
 [17,8,'stone',[867,150,904,159,962,152,989,157]],
 [12,4,'moor',[690,358,695,363]],
 [19,7,'stone',[963,400,993,442]],
 [17,8,'stone',[467,569,433,571,400,580,359,616,345,661,309,692]],
 [21,11,'snow',[517,532,526,554,562,575,602,595,657,609,700,616,741,627]],
 [20,12,'snow',[482,599,501,572,528,562]],
 [12,6,'stone',[564,579,552,604,547,632]],
 [14,6,'stone',[607,597,590,619]],
 [12,6,'stone',[665,617,646,636]],
 [11,4,'moor',[605,661,581,686,569,715]],
 [13,3,'moor',[419,644,473,637]],
 [14,4,'moor',[680,506,685,530]],[15,5,'moor',[726,494,705,509,700,533]],
 // Ered Lithui, the spurs carrying Barad-dûr and the sides of Udûn.
 [11,8,'ash',[780,544,795,548,806,561,842,567,879,567]],
 [16,9,'ash',[872,566,936,556,990,553,1030,543,1074,550]],
 [9,6,'ash',[843,568,838,582,830,590]],
 [11,5,'ash',[974,561,946,594,904,624]],
 [7,5,'ash',[783,567,791,568,802,562]],
 // Ephel Dúath, parallel Morgai and the southern wall curving into Khand.
 [10,9,'ash',[772,546,763,560,765,579,771,611]],
 [11,10,'ash',[774,624,792,659,788,692,795,738,819,757]],
 [7,5,'ash',[772,573,782,590,786,608]],[7,4,'ash',[788,616,799,642]],
 [10,5,'ash',[795,659,829,664,863,659]],
 [15,9,'ash',[803,749,853,759,899,760,970,758,1027,730,1056,698,1091,688]],
 [12,13,'fire',[809,589,810,590]],
 [13,3,'moor',[676,810,634,840]],
 [21,6,'stone',[1171,97,1254,113,1304,97,1371,111]],
 [24,7,'stone',[1195,747,1291,724,1366,668]],
 [25,6,'stone',[739,1010,803,1023,829,1064]],
 [29,8,'stone',[881,1100,990,1087,1084,1064,1135,1079]]
]
const types=['moor','stone','ice','snow','ash','fire']
const stride=1537
const field=new Float32Array(stride*1025),rock=new Uint8Array(field.length)
function random(i,j){
 let n=Math.imul(i,761393)^Math.imul(j,713533)
 n=Math.imul(n^n>>>15,0x45d9f3b)
 return ((n^n>>>13)>>>0)/4294967296-.5
}
export function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
 const a=u*u*(3-2*u),b=v*v*(3-2*v)
 return (random(i,j)*(1-a)+random(i+1,j)*a)*(1-b)+(random(i,j+1)*(1-a)+random(i+1,j+1)*a)*b
}
function drawRange([radius,high,type,path]){
 const kind=types.indexOf(type)
 for(let i=2;i<path.length;i+=2){
  const u=mapX(path[i-2]),v=mapY(path[i-1])
  const dx=mapX(path[i])-u,dy=mapY(path[i+1])-v,r=radius*.84
  const length=dx*dx+dy*dy
  for(let y=Math.floor(v-r+Math.min(0,dy));y<=v+r+Math.max(0,dy);y++){
   for(let x=Math.floor(u-r+Math.min(0,dx));x<=u+r+Math.max(0,dx);x++){
    const distortion=Math.min(1,r/11)
    const U=x-u+(noise(x/11,y/11)*6+noise(y/4,x/5)*2)*distortion
    const V=y-v+(noise(y/14,x/12)*7+noise(x/3,y/4)*2)*distortion
    const t=Math.max(0,Math.min(1,(U*dx+V*dy)/length))
    const d=Math.hypot(U-t*dx,V-t*dy)/r
    if(d>=1)continue
    const end=Math.min(i===2?t*length**.5:50,i===path.length-2?(1-t)*length**.5:50)
    const taper=length<380?1:.56+.44*Math.min(1,end/(r*1.2))
    const a=high*(1-d)**1.63*taper*(.96+noise(x*.16,y*.16)*.47+noise(x*.48,y*.48)*.3)
    const k=y*stride+x
    if(a>field[k]){field[k]=a;rock[k]=kind}
   }
  }
 }
}
ranges.forEach(drawRange)
// Outer lands have no common survey scale with the published West map.
for(const [w,h,line] of [
 [36,18,[280,55,206,202,151,320,147,454,194,555,208,698,236,819,312,933]],
 [28,8,[1354,154,1395,199,1361,243]],
 [29,10,[1460,333,1422,385,1362,407,1313,397]],
 [25,9,[1232,714,1289,679,1343,620]],
 [26,7,[1211,798,1329,871,1410,899]]
])drawRange([w/.62,h,'stone',line.map((v,i)=>(v-(i%2?57:493))/.62)])
// Notches through the ridges at the Morannon, the Morgul Vale and Isengard.
for(const [x,y,rx,ry] of [[775,544,3.8,5],[774,613,7,2.1],[505,474,4,5],[594,221,6,2.5]]){
 const cx=mapX(x),cy=mapY(y)
 for(let j=Math.floor(cy-ry);j<=cy+ry;j++)for(let i=Math.floor(cx-rx);i<=cx+rx;i++){
  const t=Math.min(1,Math.hypot((i-cx)/rx,(j-cy)/ry))
  field[j*stride+i]*=.1+.9*t*t*(3-2*t)
 }
}
export function rockType(x,y){
 return types[rock[Math.round(y)*stride+Math.round(x)]]
}
export function elevation(x,y){
 if(x<0||y<0||x>=1536||y>=1024)return 0
 const i=Math.floor(x),j=Math.floor(y),k=i+j*stride,u=x-i,v=y-j
 return (1-v)*(field[k]*(1-u)+field[k+1]*u)+v*(field[k+stride]*(1-u)+field[k+stride+1]*u)
}

// Modest vertical exaggeration keeps passes legible at atlas zoom.
export const height=(x,y)=>elevation(x,y)*.36

// Both renderers use exactly the same footprint and texture coordinates.
export const ancientShelf=[305,26,305,307]
export const numenor=[305,380,210,140]
export const cityScale=id=>({0:.17,1:.112,2:.155,8:.106})[id]

export function worldSurface(base,west){
 const canvas=document.createElement('canvas')
 canvas.width=3072;canvas.height=2048
 const ctx=canvas.getContext('2d')
 ctx.scale(2,2)
 ctx.drawImage(base,0,0,1536,1024)
 ctx.drawImage(west,...bounds)
 return canvas
}
