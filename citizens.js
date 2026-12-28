import * as T from './three.module.js'
import {surface} from './gondor.js'

// Costume measurements are in pixels of the paired front and rear reference plates.
// Build closed volumes for the head, clothing, arms, boots and separate mantles.
function sculpt(type,shire=false,elf=false){
 const pos=[],uv=[],indices=[]
 const cx=(elf?[227,504,773,1033,1303]:shire?[240,510,769,1031,1293]:[210,497,770,1044,1324])[type]
 const back=(elf?[230,505,773,1035,1305]:shire?[237,504,766,1026,1295]:[210,497,770,1044,1330])[type]
 const guard=!type, dress=type===1||type===3
 const start=(elf?[5,23,6,23,5]:[19,28,17,25,16])[type],chin=(elf?[87,82,71,81,73]:[89,88,78,94,83])[type]
 const radius=(elf?[23,22,22,22,24]:[27,22,25,29,28])[type]
 const belt=[44,36,47,38,53][type]
 const shoulder=[53,44,55,48,56][type]
 function body(rows,pleat=0,steps=14){
  for(const sign of [1,-1]){
   const base=pos.length/3
   rows.forEach(([y,w,d,x=0,z=0],n)=>{
    for(let i=0;i<=steps;i++){
     const a=(i/steps-.5)*Math.PI
     const u=Math.sin(a),v=Math.cos(a)
     const f=1+pleat*Math.cos(12*a)
     const px=x+w*u, pz=z+sign*d*v*f
     pos.push(px/275,((shire?504:492)-y)/275,pz/275)
     const cloak=steps===28
     const U=sign===1&&!cloak?cx+px:back-px
     const V=elf?y*.936+(sign===1&&!cloak?0:496):sign===1&&!cloak?y:y+512
     uv.push(U/1536,1-V/1024)
     if(n&&i){
      const b=base+n*(steps+1)+i,c=b-steps-1
      if(sign===1)indices.push(c-1,b-1,c,c,b-1,b)
      else indices.push(c-1,c,b-1,c,b,b-1)
     }
    }
   })
  }
 }
 if(shire){
  const r=[39,31,37,35,39][type],w=dress?47:63
  body([[11,0,0],[16,r*.57,21],[25,r*.86,31],[43,r,39],[65,r*.93,36,0,4],[81,r*.73,31,0,6],[91,r*.52,18,0,7],[94,0,0,0,16]],0,22)
  body([[76,19,21],[102,23,20],[122,26,21]])
  body([[91,24,18],[105,w*.9,33],[128,w,44],[169,w+2,46],[207,w-3,42],[231,w,43],[270,w+4,45],[275,0,0]],.02,22)
  if(dress||type===4){
   const h=dress?471:424,hem=dress?94:83
   body([[209,w-2,41],[253,w+7,46],[302,w+18,51],[h-5,hem,65],[h,0,0]],.06,22)
  }
  for(const s of [-1,1]){
   const u=dress?63:85
   body([[107,0,0,s*(u-27)],[116,15,20,s*(u-17)],[145,19,22,s*(u-10)],[180,20,20,s*(u-3)],[212,19,22,s*u],[232,14,16,s*u,4],[270,11,12,s*(u-2),11],[284,13,9,s*(u-3),17],[307,11,7,s*(u-5),19],[316,0,0,s*(u-5),19]],0,12)
   const f=dress?31:type===4?36:41
   body([[248,31,27,s*31],[271,35,36,s*33],[319,34,32,s*34],[363,31,29,s*f],[398,31,29,s*f],[408,26,26,s*f],[417,21,24,s*f],[464,13,16,s*f],[478,16,19,s*(f+1),6],[492,22,37,s*(f+7),21],[501,22,39,s*(f+9),23],[504,0,0,s*f,22]],0,14)
  }
 }else{
 const h=start,r=radius
 body([[h,0,0],[h+3,r*.53,16],[h+11,r*.86,25],[h+23,r,30],[chin-21,r*.92,29,0,2],[chin-11,r*.76,25,0,5],[chin-4,r*.51,18,0,10],[chin,0,0,0,20]],0,22)
 body([[chin-19,15,12],[chin+5,16,16],[112,23,21]])
 const bottom=dress?(type===1?468:489):type===4?432:317
 const skirt=dress?86:type===4?76:49
 body([[87,15,17],[99,27,24],[112,shoulder,33],[140,shoulder,39],[172,belt+5,34],[193,belt,32],[215,belt+4,35],[250,Math.min(belt+9,49),37],[300,Math.min(skirt,53),40],[bottom-2,skirt,skirt*.65],[bottom,0,0]],.045,24)
 for(const s of [-1,1]){
  const arm=dress?56:type===2?58:63
  body([[110,3,6,40*s],[121,15,21,45*s],[142,18,21,(arm-9)*s],[190,14,16,arm*s],[212,16,17,(arm+2)*s,4],[252,14,15,(arm+5)*s,11],[258,9,10,(arm+5)*s,14],[274,10,7,(arm+4)*s,15],[289,5,4,(arm+2)*s,17],[291,0,0,arm*s,17]],0,10)
  const leg=dress?15:type===2?35:41
  body([[291,22,26,s*25],[342,18,21,s*leg*.86],[372,16,19,s*leg*.94],[395,18,20,s*leg],[446,12,16,s*leg],[465,12,16,s*leg],[475,15,27,s*(leg+2),9],[484,16,34,s*(leg+5),14],[491,15,32,s*(leg+5),14],[492,0,0,s*(leg+5),14]],0,10)
  if(guard)body([[6,0,0,s*18],[28,6,5,s*25],[49,8,7,s*26],[66,0,0,s*21]],0,8)
 }
 if(!dress){
  const hem=guard?456:type===2?406:430
  body([[86,16,15,0,-12],[115,57,16,0,-19],[156,66,21,0,-25],[232,78,19,0,-29],[hem-2,guard?98:type===2?117:91,26,0,-45],[hem,0,0,0,-45]],.16,28)
 }
 if(type===1&&!elf)body([[307,36,27,-75,18],[316,41,33,-75,18],[353,32,28,-75,18],[361,0,0,-75,18]],.03)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 return geo
}

export function crowd(scene,put,portraits=null,elf=false){
 const actors=[[],[],[],[],[]]
 function add(type,x,z,angle,y=.736,size=1){
  const o=new T.Object3D()
  o.position.set(x,y,z);o.rotation.y=angle;o.scale.setScalar(size)
  o.updateMatrix()
  actors[type].push(o.matrix)
  if(type===0&&!portraits){
   const u=x+size*(.32*Math.cos(angle)+.07*Math.sin(angle))
   const v=z+size*(.07*Math.cos(angle)-.32*Math.sin(angle))
   put(1,u,y+1.12*size,v,.018,2.25*size,.018,0x443423)
   put(2,u,y+2.32*size,v,.047,.23,.06,0x848786)
  }
 }
 function finish(){
  const mat=new T.MeshStandardMaterial({map:portraits||surface('citizens'),roughness:.78,side:T.DoubleSide})
  actors.forEach((list,k)=>{
   const mesh=new T.InstancedMesh(sculpt(k,!!portraits&&!elf,elf),mat,list.length)
   list.forEach((matrix,i)=>{
    mesh.setMatrixAt(i,matrix)
    const v=.85+(i*7%5)*.064
    mesh.setColorAt(i,new T.Color(v,v*.97,v*.94))
   })
   mesh.castShadow=mesh.receiveShadow=true
   mesh.userData.residents=true
   scene.add(mesh)
  })
 }
 return {add,finish}
}
