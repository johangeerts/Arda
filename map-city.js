import * as T from './three.module.js'
import {town} from './town.js'
import {height} from './terrain.js'

export class MapCity {
 constructor(world, site, id=8) {
  this.id=id
  this.world=world
  this.site=site
  this.scale=id===2?.30:.23
  // The Great Gate faces east. The local +Z axis points out of the gate.
  this.bearing=id===8?Math.PI/2:0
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
  eye.position.multiplyScalar(this.scale).applyQuaternion(this.group.quaternion).add(this.group.position)
  eye.quaternion.premultiply(this.group.quaternion)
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
  group.rotation.y=this.bearing
  const c=Math.cos(this.bearing),s=Math.sin(this.bearing)
  const decorated=new Set()
  for(const object of [...scene.children]){
   if(!object.isMesh)continue
   if(object.userData.townLandscape){
    const geometry=object.geometry
    const {position:points,climate}=geometry.attributes
    const foothills=this.id===2||this.id===8
    const cover=foothills?new Float32Array(points.count*3):null
    for(let i=0;i<points.count;i++){
     const u=points.getX(i),v=points.getZ(i)
     const mapX=x+scale*(c*u+s*v),mapZ=z+scale*(c*v-s*u)
     const under=(height(mapX,mapZ)-origin)/scale-.64
     let border
     if(foothills){
      // Blend the meadow sooner than the spine of either mountain chain.
      const crest=this.id===2?u:-v
      const along=this.id===2?v:u
      const edge=Math.max(Math.abs(along+9*Math.sin(.054*crest)),
        crest-10+6*Math.cos(.045*along),-crest+14*Math.sin(.06*along))
      const high=T.MathUtils.smoothstep(crest,45,131)
      border=T.MathUtils.smoothstep(edge,130+36*high,220)
      cover[i*3]=mapX/1536
      cover[i*3+1]=1-mapZ/1024
      cover[i*3+2]=T.MathUtils.smoothstep(edge,98+60*high,207)
     }else border=T.MathUtils.smoothstep(Math.hypot(u,v),158,231)
     const altitude=T.MathUtils.lerp(points.getY(i),under,border)
     points.setY(i,altitude)
     // Keep the snow line on the final slope, including the descent to the map.
     if(climate)climate.setX(i,climate.getX(i)*T.MathUtils.smoothstep(altitude,35,55))
    }
    if(foothills){
     // Match the source map at the seam, preserving the local snow shader.
     geometry.setAttribute('atlasEdge',new T.BufferAttribute(cover,3))
     const surface=object.material.onBeforeCompile.bind(object.material)
     object.material.onBeforeCompile=shader=>{
      surface(shader)
      shader.uniforms.atlasMap={value:this.world.userData.atlasMap}
      shader.vertexShader='attribute vec3 atlasEdge; varying vec3 vAtlasEdge;\n'+shader.vertexShader.replace(
       '#include <begin_vertex>', '#include <begin_vertex>\nvAtlasEdge=atlasEdge;')
      shader.fragmentShader='uniform sampler2D atlasMap; varying vec3 vAtlasEdge;\n'+shader.fragmentShader.replace(
       '#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,texture2D(atlasMap,vAtlasEdge.xy).rgb,vAtlasEdge.z);\n#include <opaque_fragment>')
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
