import {positions} from './gazetteer.js'
import {height,worldSurface,ancientShelf,numenor,cityScale} from './geography.js'
export {height}
import * as T from './three.module.js'
export function ground(scene,refresh){
 const lower={value:0,shire:{value:0},valley:{value:0}}
 const tex=new T.Texture(),loader=new T.TextureLoader()
 let base,west
 function compose(){
  if(!base||!west)return
  tex.image=worldSurface(base,west)
  tex.needsUpdate=true
  base=west=null
  refresh()
 }
 loader.load('arda.png',t=>{base=t.image;compose()})
 loader.load('west.webp',t=>{west=t.image;compose()})
 scene.userData.atlasMap=tex
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const plane=new T.PlaneGeometry(1536,1024,768,512).rotateX(-Math.PI/2)
 const p=plane.attributes.position
 for(let k=0;k<p.count;k++)p.setY(k,height(p.getX(k)+768,p.getZ(k)+512))
 const material=new T.MeshBasicMaterial({map:tex})
 material.onBeforeCompile=shader=>{
 shader.uniforms.lower=lower
 shader.uniforms.shire=lower.shire
 shader.uniforms.valley=lower.valley
 // Recess the coarse terrain only beneath a fully visible local mesh.
 // Derive the footprint from the exact same site and scale as MapCity.
 const recess=(id,uniform,depth)=>{
  const [x,y]=positions[id]
  const scale=cityScale(id)
  return `transformed.y-=${uniform}*${depth.toFixed(2)}*(1.-smoothstep(80.,120.,
    length(position.xz-vec2(${(x-768).toFixed(3)},${(y-512).toFixed(3)}))/${scale}));`
 }
 shader.vertexShader='uniform float lower,shire,valley;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  ${recess(2,'valley',9)}
  ${recess(0,'shire',2)}
  ${recess(8,'lower',6)}
 `)
 shader.fragmentShader=atlasGrain(shader.fragmentShader).replace('#include <map_fragment>',`#include <map_fragment>
 diffuseColor.rgb=grainAt(diffuseColor.rgb,vMapUv);
 `)
 }
 const land=new T.Mesh(plane,material);land.position.set(768,0,512);scene.add(land)
 return lower
}
// Local relief patches share the world coordinates and camera of the parent terrain.
// Depth contributes to the actual geometry and becomes visible in oblique views.
export class Districts {
 constructor(scene,refresh){this.scene=scene;this.refresh=refresh;this.tiles=new Map()}
 async load(id,tile){
 const key=String(id).replace('street','')
 const url=typeof id==='string'?(['2','5'].includes(key)?'a':'')+key+'.png':'a'+id+'.webp'
 try{
 const [tex,buffer]=await Promise.all([new T.TextureLoader().loadAsync(url),fetch(url+'.bin').then(r=>r.arrayBuffer())])
 if(!this.tiles.has(id)||this.tiles.get(id)!==tile){tex.dispose();return}
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const depth=new Uint8Array(buffer)
 if(depth.length!==264600)throw Error('Missing relief: '+id)
 const geo=new T.PlaneGeometry(1,1,314,209)
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
 const ix=Math.round((i%315)*629/314),iy=Math.round(Math.floor(i/315)*419/209)
 const d=depth[iy*630+ix]/255
 pos.setXYZ(i,pos.getX(i),d*.063,-pos.getY(i)*2/3)
 }
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide})
 mat.forceSinglePass=true
 mat.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 edge=min(vMapUv,1.-vMapUv);
 diffuseColor.a*=smoothstep(0.,.095,min(edge.x,edge.y));`)
 }
 tile.mesh=new T.Mesh(geo,mat)
 tile.mesh.renderOrder=2
 this.scene.add(tile.mesh);this.refresh()
 }catch(err){console.error(err)}
 }
 update(visible){
 for(const [id,tile] of this.tiles)if(!visible.has(id)){
 const mesh=tile.mesh
 if(mesh){this.scene.remove(mesh);mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose()}
 this.tiles.delete(id)
 }
 for(const [id,{x,z,width,alpha}] of visible){
 let tile=this.tiles.get(id)
 if(!tile){tile={};this.tiles.set(id,tile);this.load(id,tile)}
 if(tile.mesh){
 tile.mesh.position.set(x,height(x,z),z);tile.mesh.scale.setScalar(width)
 tile.mesh.material.opacity=alpha
 }
 }
 }
}

// Beleriand occupies the western shelf only during the First Age.
export function shelf(scene,refresh,island=false){
 const texture=new T.TextureLoader().load(island?'numenor.png':'beleriand.png',refresh)
 texture.colorSpace=T.SRGBColorSpace
 const material=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,depthTest:false})
 material.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 border=min(vMapUv,1.-vMapUv);
 diffuseColor.a*=smoothstep(0.,.11,min(border.x,border.y));`)
 }
 const [x,y,w,h]=island?numenor:ancientShelf
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h).rotateX(-Math.PI/2),material)
 mesh.position.set(x+w/2,0,y+h/2);mesh.visible=false;mesh.renderOrder=1;scene.add(mesh)
 return mesh
}

// Keep the atlas grain continuous across the edges of detailed terrain.
export function atlasGrain(source){
 return source.replace('void main() {', `
 float rand2(vec2 u) {
 vec3 q=fract(u.xyx*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
 }
 float terrainNoise(vec2 u){
 vec2 a=floor(u),f=fract(u);
 f=f*f*(3.-2.*f);
 return mix(mix(rand2(a),rand2(a+vec2(1.,0.)),f.x),mix(rand2(a+vec2(0.,1.)),rand2(a+1.),f.x),f.y);
 }
 vec3 grainAt(vec3 color,vec2 atlasUV){
 vec2 t=atlasUV*vec2(1536.,1024.);
 float fine=1.-smoothstep(.15,1.,length(fwidth(t)));
 float grain=terrainNoise(t*1.6)*.38+terrainNoise(t*4.3)*.28+terrainNoise(t*12.)*.22+terrainNoise(t*35.)*.12;
 return color*(1.+fine*(grain-.5)*1.24);
 }
 void main(){`)
}
