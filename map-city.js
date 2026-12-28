import * as T from './three.module.js'
import {town} from './town.js'
import {height} from './terrain.js'

export class MapCity {
 constructor(world, site, id=8) {
  this.id=id
  this.world=world
  this.site=site
  this.scale=id===2?.30:.23
  this.eye=new T.PerspectiveCamera()
  this.amount={value:0}
 }
 update(amount) {
  if(!this.group && amount>0) this.build()
  if(!this.group) return
  this.group.visible=amount>0
  this.amount.value=amount
 }
 // Convert the local orbit camera to atlas coordinates. The mounted meshes
 // stay in the same scene throughout the approach, orbit and return journey.
 camera(local){
  const eye=this.eye.copy(local)
  eye.position.multiplyScalar(this.scale).add(this.group.position)
  eye.near*=this.scale;eye.far*=this.scale
  eye.updateProjectionMatrix();eye.updateMatrixWorld()
  return eye
 }
 build() {
  const {scene,level,points}=town(this.id,this.site)
  this.level=level;this.points=points
  const [,x,z]=this.site
  const scale=this.scale
  const origin=height(x,z)+.11
  const group=new T.Group()
  group.position.set(x,origin,z)
  group.scale.setScalar(scale)
  const decorated=new Set()
  for(const object of [...scene.children]){
   if(!object.isMesh)continue
   if(object.userData.townLandscape){
    const geometry=object.geometry
    const points=geometry.attributes.position
    const valley=this.id===2
    const cover=valley?new Float32Array(points.count):null
    for(let i=0;i<points.count;i++){
     const u=points.getX(i),v=points.getZ(i)
     // Follow the foothills instead of cutting a circular island in the map.
     const edge=valley?Math.max(-u+14*Math.sin(.06*v),u-22+13*Math.cos(.045*v),
       -v+15*Math.sin(.054*u),v-10+16*Math.sin(.062*u)):Math.hypot(u,v)
     const border=valley?T.MathUtils.smoothstep(edge,142,214):T.MathUtils.smoothstep(edge,158,231)
     if(valley)cover[i]=1-T.MathUtils.smoothstep(edge,125,206)
     const under=(height(x+u*scale,z+v*scale)-origin)/scale-.64
     points.setY(i,T.MathUtils.lerp(points.getY(i),under,border))
    }
    if(valley){
     geometry.setAttribute('coverage',new T.BufferAttribute(cover,1))
     object.material.onBeforeCompile=shader=>{
      shader.vertexShader='attribute float coverage; varying float terrainCover;\n'+shader.vertexShader.replace(
       '#include <begin_vertex>', '#include <begin_vertex>\nterrainCover=coverage;')
      shader.fragmentShader='varying float terrainCover;\n'+shader.fragmentShader.replace(
       '#include <alphatest_fragment>', '#include <alphatest_fragment>\nif(fract(dot(floor(gl_FragCoord.xy),vec2(.7548777,.5698403)))>terrainCover) discard;')
     }
    }
    points.needsUpdate=true
    geometry.computeVertexNormals()
   }
   const material=object.material
   if(!decorated.has(material)){
    decorated.add(material)
    const previous=material.onBeforeCompile.bind(material)
    const cache=material.customProgramCacheKey()
    material.customProgramCacheKey=()=>cache+'-map-city-'+this.id
    material.onBeforeCompile=shader=>{
     previous(shader)
     shader.uniforms.revealCity=this.amount
     shader.fragmentShader='uniform float revealCity;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
      float mask = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      if (mask > revealCity) discard;
     `)
    }
   }
   group.add(object)
  }
  const sun=scene.children.find(o=>o.isDirectionalLight)
  this.sun=sun
  this.fog=scene.fog
  const camera=sun.shadow.camera
  for(const key of ['left','right','top','bottom','near','far'])camera[key]*=scale
  sun.shadow.normalBias*=scale
  camera.updateProjectionMatrix()
  group.add(sun,sun.target,scene.children.find(o=>o.isHemisphereLight))
  this.world.add(group)
  this.group=group
 }
}
