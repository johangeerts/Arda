import {surface} from './gondor.js'
import {mountainSurface,mindolluin} from './mountain.js'
import * as T from './three.module.js'

// Centimetre height samples of the 413×413 mesh. The analytical surface
// below remains available on a slow connection and for arbitrary coordinates.
let heights
if(typeof window!=='undefined')fetch('minas-cinema/mindolluin.bin')
 .then(r=>r.ok?r.arrayBuffer():null)
 .then(b=>{if(b?.byteLength===413*413*2)heights=new Int16Array(b)})
 .catch(()=>{})
let palette
export function fabric(){
 if(!palette){
  palette=new T.TextureLoader().load('materials.png',()=>globalThis.dispatchEvent?.(new Event('atlas-textures')))
  palette.anisotropy=8
  palette.colorSpace=T.SRGBColorSpace
 }
 return palette
}
export function masonry(material,minas=false){
 const palette=fabric()
 material.customProgramCacheKey=()=>minas?'gondor-ashlar':'masonry'
 material.onBeforeCompile=shader=>{
 if(minas)shader.uniforms.ashlar={value:surface('wallart')}
 shader.uniforms.tiles={value:palette}
 shader.vertexShader=`attribute float finish;
 varying float coat;
 varying vec3 course;
 varying vec3 face;
 varying vec3 site;
 `+shader.vertexShader.replace('#include <project_vertex>',`
 coat=finish;
 vec3 len=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 face=normal;
 site=(instanceMatrix*vec4(position,1.)).xyz;
 course=position*len;
 #include <project_vertex>`)
 shader.fragmentShader=(minas?'#define GONDOR\nuniform sampler2D ashlar;\n':'')+`uniform sampler2D tiles;
 varying float coat;
 varying vec3 course;
 varying vec3 face;
 varying vec3 site;
 vec3 grain(vec2 p,vec2 cell){
  vec2 uv=fract(p)*.486+.007+cell;
  return textureGrad(tiles,uv,dFdx(p)*.486,dFdy(p)*.486).rgb;
 }
 `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 weights=pow(abs(normalize(face)),vec3(6.));
 weights/=max(.001,dot(weights,vec3(1.)));
 vec2 cell=coat<1.5?vec2(0.,.5):coat<2.5?vec2(.5,.5):coat<3.5?vec2(0.):vec2(.5,0.);
 vec3 p=course/(coat<1.5?5.7:coat<2.5?3.9:coat<3.5?4.1:6.);
 vec3 raw=grain(p.zy,cell)*weights.x+grain(p.xz,cell)*weights.y+grain(p.xy,cell)*weights.z;
 #ifdef GONDOR
 if(coat>.5&&coat<1.5){
  vec3 w=course/7.7;
  vec3 weather=texture2D(ashlar,w.zy+.5).rgb*weights.x+texture2D(ashlar,w.xz+.5).rgb*weights.y+texture2D(ashlar,w.xy+.5).rgb*weights.z;
  raw=mix(raw,weather,.82);
  diffuseColor.rgb*=.87+.22*smoothstep(-.4,.16,w.y);
 }
 #endif
 float mean=coat<1.5?.71:coat<2.5?.55:coat<3.5?.39:.435;
 float bump=0.;
 if(coat>.5&&coat<4.5){
 vec3 tint=raw/pow(mean,2.2);
 diffuseColor.rgb*=mix(vec3(1.),clamp(tint,.16,2.8),coat>3.5?.92:.76);
 float stains=sin(site.x*.28+sin(site.z*.51))*cos(site.y*.51+site.z*.19);
 if(coat<1.5)diffuseColor.rgb*=mix(vec3(.77,.83,.76),vec3(1.09,1.05,.98),.5+.5*stains);
 bump=(dot(raw,vec3(.333)) - pow(mean,2.2))*.092;
 }
 if(coat>4.5&&coat<5.5){
 vec2 wave=vec2(site.x*.035,site.z*.22)+sin(site.zx*.48)*.06;
 float ripple=grain(wave,vec2(.5,.5)).g;
 diffuseColor.rgb*=.79+ripple*.52;
 diffuseColor.rgb+=vec3(.008,.015,.018)*smoothstep(.59,.83,ripple);
 float swells=sin(site.x*.28+site.z*.73+sin(site.z*.105)*.8);
 bump=swells*.021+sin(site.x*.8-site.z*1.7)*.008+(ripple-.35)*.058;
 }
 if(coat>5.5&&coat<6.5){
 diffuseColor.rgb*=.64+.65*grain(site.xz*.54,vec2(.5,0.)).r;
 }
 `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 tangentX=dFdx(-vViewPosition),tangentY=dFdy(-vViewPosition);
 vec3 gradX=cross(tangentY,normal),gradY=cross(normal,tangentX);
 float det=dot(tangentX,gradX);
 vec3 grad=gradX*dFdx(bump)+gradY*dFdy(bump);
 normal=normalize(normal-sign(det)*grad/max(abs(det),.000001));
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 if(coat>6.5)totalEmissiveRadiance+=diffuseColor.rgb*1.35;
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 if(coat>4.5&&coat<5.5)roughnessFactor=.14+.25*bump;
 if(coat>.5&&coat<4.5)roughnessFactor=clamp(.84-dot(raw,vec3(.333))*.35,.43,.92);
 `)
 }
}
export function gable(){
 const outline=new T.Shape()
 outline.moveTo(-.5,0);outline.lineTo(.5,0);outline.lineTo(0,1);outline.closePath()
 return new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
}
const blend=(v,a,b)=>T.MathUtils.smoothstep(v,a,b)
export function landscape(scene,j,water,dark,stone){
 const sea=water,basalt=dark||stone||[23,24].includes(j)
 const ridge=[2,7,8,10,18,21,22,26].includes(j)
 const hash=(x,z)=>{
  const t=Math.sin(x*127.1+z*311.7+j*.72)*43758.5453
  return t-Math.floor(t)
 }
 function variation(x,z){
  const u=Math.floor(x),v=Math.floor(z)
  const a=blend(x-u,0,1),b=blend(z-v,0,1)
  return T.MathUtils.lerp(T.MathUtils.lerp(hash(u,v),hash(u+1,v),a),T.MathUtils.lerp(hash(u,v+1),hash(u+1,v+1),a),b)*2-1
 }
 function noise(x,z){
  const warp=variation(x*.013,z*.019)*17
  return variation((x+warp)*.051,z*.058)*.94 +
   variation(x*.12,z*.13)*.38 + variation(x*.28,z*.27)*.18
 }
 function level(x,z){
 if(j===8)return mindolluin(x,z,noise,variation)-.23
 const r=Math.hypot(x,z),n=noise(x,z)
 let base=(ridge?26:basalt?17:9)*(1+.5*n)*blend(r,78,152)*(.67+.34*Math.cos(x*.054+z*.017))
 if(j===2||j===20){
 const bank=blend(Math.abs(x+24),4.3,8)
 base=base*bank-(1-bank)*1.1
 }
 if(sea)return j===11&&r<110?-4:base*blend(-z,16,75)+blend(-z,29+2*n,45)*5-2.7
 if(j===7||j===18)base+=38*blend(Math.abs(x),43,77)*(1+.26*n)
 if(j===0||j===6||j===16||j===1||j===2||j===20||j===12||j===4||j===14){
 let hill=j===6?15:j===0?6:3
 base+=hill*(1-blend(Math.hypot(x*.88,z+15),9,81))+.33*n
 if(j===2||j===20)base=base*blend(Math.abs(x+24),5.2,10)-.68
 }
 return base-.23
 }
 const mesh=new T.PlaneGeometry(480,480,j===8?412:300,j===8?412:300).rotateX(-Math.PI/2)
 const p=mesh.attributes.position,colors=[],v=new T.Color()
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),z=p.getZ(i),h
 if(j===8){
  x*=.46+.54*Math.abs(x)/240
  z*=.46+.54*Math.abs(z)/240
  h=heights?heights[i]*.01:level(x,z)
  p.setXYZ(i,x,h,z)
  const l=.48+.13*variation(x*.079,z*.12)+.07*variation(x*.317,z*.386)
  colors.push(l,l,l)
  continue
 }
 h=level(x,z)
 p.setY(i,h)
 let slope=Math.hypot(level(x+1,z)-h,level(x,z+1)-h)
 v.setHex(basalt?0x554942:j===6?0xa69350:0x738144)
 v.lerp(new T.Color(basalt?0x37302d:0x756c60),blend(slope,.36,1.65))
 if(ridge&&!dark)v.lerp(new T.Color(0xe1e4df),blend(h+noise(z,x)*3,40,58))
 v.multiplyScalar(.92+.20*variation(x*.15,z*.15)+.09*variation(x*.42,z*.42))
 colors.push(v.r,v.g,v.b)
 }
 mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));mesh.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:1})
 mat.onBeforeCompile=s=>{
 s.uniforms.tiles={value:fabric()}
 s.vertexShader='varying vec3 groundPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngroundPos=position;')
 s.fragmentShader='varying vec3 groundPos; uniform sampler2D tiles;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 t=(groundPos.xz+groundPos.y*vec2(.14,.37))/7.;
 vec3 patchColor=textureGrad(tiles,.49*fract(t)+vec2(.505,.005),dFdx(t)*.49,dFdy(t)*.49).rgb;
 float crisp=dot(patchColor,vec3(.333));
 diffuseColor.rgb*=.44+3.45*crisp;
 float grade=.5+.3*sin(groundPos.x*.18+sin(groundPos.z*.38))*cos(groundPos.z*.13)+.18*sin(groundPos.x*.73+groundPos.z*.34);
 diffuseColor.rgb*=mix(vec3(.87,.86,.75),vec3(1.07,1.12,1.),grade);
 `)
 }
 if(j===8)mountainSurface(mat)
 const land=new T.Mesh(mesh,mat);land.receiveShadow=true;land.castShadow=true;land.userData.townLandscape=true;scene.add(land)
 return level
}
