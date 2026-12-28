import * as T from './three.module.js'
import {town} from './town.js'
import {height} from './terrain.js'

export class MapCity {
 constructor(world, site, id=8) {
  this.id=id
  this.world=world
  this.site=site
  this.scale=.23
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
    for(let i=0;i<points.count;i++){
     const u=points.getX(i),v=points.getZ(i)
     const border=T.MathUtils.smoothstep(Math.hypot(u,v),158,231)
     const under=(height(x+u*scale,z+v*scale)-origin)/scale-.64
     points.setY(i,T.MathUtils.lerp(points.getY(i),under,border))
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
