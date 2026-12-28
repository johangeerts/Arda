import * as T from './three.module.js'
import {cityScale} from './geography.js'
import {town} from './town.js'
import {height,atlasGrain} from './terrain.js'

export class MapCity {
 constructor(world, site, id=8) {
  this.id=id
  this.world=world
  this.site=site
  this.scale=cityScale(id)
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
   const water=this.id===0&&object.userData.stream
   if(object.userData.townLandscape||water){
    const geometry=object.geometry
    const {position:points,climate}=geometry.attributes
    const cover=new Float32Array(points.count*3)
    for(let i=0;i<points.count;i++){
     const u=points.getX(i),v=points.getZ(i)
     const mapX=x+scale*(c*u+s*v),mapZ=z+scale*(c*v-s*u)
     const under=(height(mapX,mapZ)-origin)/scale-.64
     let border,fade
     if(this.id===0){
      // Follow the folds of the downs, retaining the village and its trees
      // at full height. The Water meets the painted river to the southeast.
      const edge=Math.max(Math.abs(u+11*Math.sin(.046*v)+5*Math.cos(.091*v)),
        Math.abs(v+9*Math.sin(.067*u)+6*Math.cos(.04*u)))
      border=T.MathUtils.smoothstep(edge,170,213)
      fade=T.MathUtils.smoothstep(edge,83,185)
      const outlet=T.MathUtils.smoothstep(u,112,136)
      // Keep the high pasture east of Hobbiton off Bree's western road.
      // Bend around the northern copse and the Water's outlet.
      const east=u-18*T.MathUtils.smoothstep(-v,0,25)-60*T.MathUtils.smoothstep(v,66,100)
      border=Math.max(border,T.MathUtils.smoothstep(east,118,138))
      fade=Math.max(fade,T.MathUtils.smoothstep(east,100,136))
      if(water)fade=outlet
      else fade=Math.max(fade,outlet*T.MathUtils.smoothstep(v,94,126))
     }else if(this.id===1){
      // Narrow the western transition before reaching the Shire.
      const edge=Math.hypot(u*(u<0?1.13:.92),v)+9*Math.sin(.061*v+.04*u)+6*Math.cos(.09*u)
      border=T.MathUtils.smoothstep(edge,170,219)
      fade=T.MathUtils.smoothstep(edge,96,184)
     }else{
      // Blend the meadow sooner than the spine of either mountain chain.
      const crest=this.id===2?u:-v
      const along=this.id===2?v:u
      const edge=Math.max(Math.abs(along+9*Math.sin(.054*crest)),
        crest-10+6*Math.cos(.045*along),-crest+14*Math.sin(.06*along))
      const high=T.MathUtils.smoothstep(crest,45,131)
      border=T.MathUtils.smoothstep(edge,130+36*high,220)
      fade=T.MathUtils.smoothstep(edge,98+60*high,207)
     }
     cover[i*3]=mapX/1536
     cover[i*3+1]=1-mapZ/1024
     cover[i*3+2]=fade
     const altitude=T.MathUtils.lerp(points.getY(i),under,border)
     points.setY(i,altitude)
     // Keep the snow line on the final slope, including the descent to the map.
     if(climate)climate.setX(i,climate.getX(i)*T.MathUtils.smoothstep(altitude,35,55))
    }
    // Preserve each surface's local shading and sample the atlas at the seam.
    geometry.setAttribute('atlasEdge',new T.BufferAttribute(cover,3))
    const surface=object.material.onBeforeCompile.bind(object.material)
    object.material.onBeforeCompile=shader=>{
     surface(shader)
     shader.uniforms.atlasMap={value:this.world.userData.atlasMap}
     if(this.id===1)shader.fragmentShader=atlasGrain(shader.fragmentShader)
     const sample='texture2D(atlasMap,vAtlasEdge.xy).rgb'
     const atlasColor=this.id===1?'grainAt('+sample+',vAtlasEdge.xy)':sample
     shader.vertexShader='attribute vec3 atlasEdge; varying vec3 vAtlasEdge;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvAtlasEdge=atlasEdge;')
     shader.fragmentShader='uniform sampler2D atlasMap; varying vec3 vAtlasEdge;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,'+atlasColor+',vAtlasEdge.z);\n#include <opaque_fragment>')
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
