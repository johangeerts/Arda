import * as T from './three.module.js'
const textures=new Map()
export function surface(name){
 if(!textures.has(name)){
  const tex=new T.TextureLoader().load('minas-cinema/'+name+'.webp',()=>globalThis.dispatchEvent?.(new Event('atlas-textures')))
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=8
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  textures.set(name,tex)
 }
 return textures.get(name)
}

// Each district uses the same units. The outer wall surrounds the first street.
export const summit=45.6
export function paleCity({scene,put,box,disk,wall,roof,rand,oak,tower}){
 const tau=2*Math.PI
 const iron=0x323836, limestone=0xbeb9ac
 const fronts=[]
 function home(x,y,z,a,w=4.5,d=4,h=7.6){
  const c=Math.cos(a),s=Math.sin(a)
  function beam(u,v,t,W,H,D,color=wall,roll=0){
   put(0,x+u*c+t*s,y+v,z+t*c-u*s,W,H,D,color,a,0,roll)
  }
  const tone=rand()*.44+.64
  const kind=Math.floor(rand()*4)
  // Place the relief-clad wall on each face, with independent proportions.
  for(let k=0;k<4;k++){
   const angle=a+k*Math.PI*.5, width=k%2?d:w, depth=k%2?w:d
   const tile=k%2?2:kind
   const o=new T.Object3D()
   o.position.set(x+Math.sin(angle)*depth*.5,y+h*.5,z+Math.cos(angle)*depth*.5)
   o.scale.set(width,h,1)
   o.rotation.y=angle
   o.updateMatrix()
   fronts.push([o.matrix,tile,tone])
  }
  for(const u of [-1,1])for(const v of [-1,1])beam(u*w*.495,h*.5,v*d*.495,.22,h,.22)
  beam(0,h-.06,0,w+.34,.23,d+.36)
  beam(0,.15,0,w+.18,.3,d+.17,limestone)
  for(const f of [.48,.735])beam(0,h*f,0,w+.14,.12,d+.14)
  if(rand()<.24){
   beam(0,h+.09,0,w,.26,d,limestone)
   for(const s of [-1,1]){
    beam(s*w*.5,h+.39,0,.24,.63,d)
    beam(0,h+.39,s*d*.5,w,.63,.24)
    beam(s*w*.5,h+.73,0,.32,.115,d+.16)
    beam(0,h+.73,s*d*.5,w+.16,.115,.32)
   }
   return
  }
  const rise=.68+rand()*1.25
  const slope=Math.atan2(rise,w*.5)
  put(8,x,y+h,z,w,rise,d,wall,a)
  for(const sign of [-1,1]){
   beam(sign*w*.25,h+rise*.5,0,(w*.5+.32)/Math.cos(slope),.17,d+.56,roof,-sign*slope)
   beam(sign*w*.5,h-.21,0,.24,.18,d+.36,limestone)
  }
  beam(0,h+rise+.09,0,.22,.19,d+.68,roof)
  if(rand()>.26){
   const u=w*(rand()-.5)*.68
   beam(u,h+rise*.6,.28*d,.54,2.9,.66)
   beam(u,h+rise*.6+1.43,.28*d,.7,.18,.79,limestone)
  }
  if(kind===3){
   beam(0,h*.45,d*.5+.35,w*.48,.18,.81)
   for(let i=-5;i<=5;i++)beam(i*w*.023,h*.45+.42,d*.5+.73,.055,.8,.055,iron)
   beam(0,h*.45+.82,d*.5+.73,w*.5,.06,.06,iron)
  }
 }
 function spool(r,y,h,c){
  if(h<=0)return
  put(11,0,y,0,r,h,r,c)
 }
 for(let tier=0;tier<=6;tier++){
  const r=58-tier*46/6,y=.6+7.5*tier,parapet=tier===0?7.2:tier===6?1.75:3.58
  spool(r,y*.5-.1,y+.2,wall)
  spool(r-.04,y+.05,.12,limestone)
  const bays=Math.round(tau*r/5.5),arc=tau*r/bays
  for(let k=0;k<bays;k++){
   const a=k*tau/bays,s=Math.sin(a),c=Math.cos(a)
   if(r*c<-14-Math.abs(r*s)*.56)continue
   const gap=tier===0&&c>.976
   const base=tier===0?0:y-7.5
   const high=y+parapet
   const depth=high-base
   function radial(u,v,b,w,h,d,color=wall){
    box(s*(r+b)+c*u,v,c*(r+b)-s*u,w,h,d,color,a)
   }
   if(!gap){
    radial(0,(high+base)*.5,-.35,arc+.15,depth,1.02)
    radial(0,high-.48,-.31,arc+.26,.29,1.45)
    radial(0,base+.46,.05,arc+.22,.78,.88)
    radial(0,base+depth*.45,.37,.79,depth*.9,1.03)
    radial(0,high-.71,.53,1.02,.37,1.21)
    for(let i=-2;i<=2;i++)radial(i*arc/5,high+.29,-.25,.62,.65,.79)
    for(const dir of [-1,1]){
     radial(dir*1.35,high-2.55,.18,.29,1.62,.08,iron)
     radial(dir*1.35,high-3.42,.26,.56,.14,.4)
     radial(dir*1.35,high-1.69,.25,.49,.11,.34)
    }
    if(tier>0&&tier<6&&k%3!==2){
     const u=s*(r+.56),v=c*(r+.56)
     radial(0,high-2.85,.56,1.29,3.69,.13,iron)
     radial(0,high-2.85,.69,.14,3.68,.22)
     put(6,u,high-1.08,v,.73,.77,1.26,wall,a)
     radial(0,high-4.77,.64,1.78,.23,.74)
    }
    if(k%5===2&&tier<6){
     const x=s*(r+.3),z=c*(r+.3)
     const top=high+1+rand()*2.5
     disk(x,(base+top)/2,z,1.7,top-base,wall)
     for(const yy of [base+.51,high-.5,top])disk(x,yy,z,1.89,.34,wall)
     for(let q=0;q<12;q++){
      const b=q*tau/12
      box(x+1.62*Math.sin(b),top+.46,z+1.62*Math.cos(b),.47,.74,.5,wall,b)
      if(q%2===0)box(x+1.69*Math.sin(b),top-1.56,z+1.69*Math.cos(b),.33,1.37,.11,iron,b)
     }
    }
   }
   if(tier===6)continue
   const mid=r-4.45,x=s*mid,z=c*mid
   if(z>0&&Math.abs(x)<(tier===0?9:5.7)||z<-19&&Math.abs(x)<10)continue
   if(k%13===4) tower(x,y,z,1.73,10+rand()*5)
   else if(k%11===5)oak(x,y,z,5+rand()*3)
   else home(x,y,z,a,(arc-.44)*mid/r,3.8+rand()*.73,6+rand()*4.6)
  }
 }
 function finish(){
  const geo=new T.PlaneGeometry()
  const map=surface('fronts')
  const mat=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.085,roughness:.89})
  const tile=[]
  const houses=new T.InstancedMesh(geo,mat,fronts.length)
  fronts.forEach(([matrix,id,tone],i)=>{
   houses.setMatrixAt(i,matrix)
   houses.setColorAt(i,new T.Color(tone,tone*.99,tone*.965))
   tile.push(.5*(id%2),id<2?.5:0)
  })
  geo.setAttribute('tile',new T.InstancedBufferAttribute(new Float32Array(tile),2))
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='attribute vec2 tile;\n'+shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
     vMapUv=vMapUv*.492+tile+.004;
     vBumpMapUv=vMapUv;`)
  }
  houses.receiveShadow=houses.castShadow=true
  houses.userData.fronts=true
  scene.add(houses)
 }
 return {home,finish}
}

// World-space projections keep the same rock grain on vertical and horizontal cuts.
export function stoneFace(mat){
 mat.onBeforeCompile=s=>{
  s.uniforms.cliff={value:surface('cliff')}
  s.vertexShader='varying vec3 loc,dir;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  loc=position;dir=normal;`)
  s.fragmentShader='varying vec3 loc,dir; uniform sampler2D cliff;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 weight=pow(abs(dir),vec3(3.));
  weight/=max(.001,dot(weight,vec3(1.)));
  vec3 p=loc*vec3(.063,.036,.063);
  vec3 grain=texture2D(cliff,p.zy).rgb*weight.x+texture2D(cliff,p.xz).rgb*weight.y+texture2D(cliff,p.xy).rgb*weight.z;
  float chalk=dot(grain,vec3(.38,.47,.15));
  float detail=texture2D(cliff,vec2(loc.x+loc.z*.7,loc.y)*.53).g;
  diffuseColor.rgb*=clamp(.12+chalk*3.1+detail*.42,.21,2.1)*vec3(.94,.98,1.04);
  `)
 }
}
export function ridge(scene,box,wall,rand){
 const position=[],color=[],index=[]
 const pale=new T.Color(0xbdb9ad)
 const length=112, slices=46
 for(let k=0;k<=length;k++){
  const t=k/length,z=7+t*44
  const crown=summit+.55
  const w=4.18*(1-t)**.81+.31
  for(let n=0;n<=slices;n++){
   const v=n/slices
   const h=Math.min(v,1-v)*2
   const ripple=Math.sin(1.35*k-h*3)*.78+Math.sin(k*.39+h*4)*.83+rand()*.91
   const u=(v<.5?-1:1)*(w*(1.25-h*.25)+ripple*Math.sin(h*Math.PI)+1.62*(1-h)+.12)
   position.push(v===.5?0:u,h*crown,z+(1-h)*(Math.sin(t*7)+t**5*(2.5+rand()*.72)))
   const pigment=pale.clone().multiplyScalar(.64+.13*Math.sin(n*.27+k*.33)+rand()*.2)
   color.push(pigment.r,pigment.g,pigment.b)
   if(k<length&&n<slices){
    const j=k*(slices+1)+n
    index.push(j,j+slices+1,j+1,j+1,j+slices+1,j+slices+2)
   }
  }
  if(k===length)for(let i=0;i<slices/2;i++){
   const a=k*(slices+1)+i,b=k*(slices+1)+slices-i
   index.push(a,b,a+1,b,b-1,a+1)
  }
  if(k%2===0){
   const y=crown-.15
   box(0,y,z,w*2+.32,.53,.88,wall)
   for(const side of [-1,1]){
    box(side*w,y+.46,z,.28,.81,.88,wall)
    box(side*w,y+.89,z,.41,.13,.86,wall)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.setIndex(index);geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.99,side:T.DoubleSide})
 stoneFace(mat)
 const prow=new T.Mesh(geo,mat)
 prow.receiveShadow=prow.castShadow=true;scene.add(prow)
}
