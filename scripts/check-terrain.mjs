// Run with Node 22.12+ from any directory. No browser or network required.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from '../three.module.js'
import {MapCity} from '../map-city.js'
import {sites} from '../places.js'
import {ground} from '../terrain.js'

T.TextureLoader.prototype.load=()=>new T.Texture()
const world=new T.Scene()
ground(world,()=>{})
for(const id of [2,8]){
 const region=new MapCity(world,sites[id],id)
 region.update(1)
 world.updateMatrixWorld()
 const land=region.group.children.find(m=>m.userData.townLandscape)
 const {position,atlasEdge,climate}=land.geometry.attributes
 const cache=id===8?readFileSync(new URL('../minas-cinema/mindolluin.bin',import.meta.url)):null
 let snow=0,maxY=0
 const point=new T.Vector3()
 for(let i=0;i<position.count;i++){
  point.fromBufferAttribute(position,i)
  const {x,y,z}=point
  assert(Number.isFinite(y))
  if(cache&&Math.max(Math.abs(x),Math.abs(z))<110)
   assert(Math.abs(cache.readInt16LE(i*2)/100-y)<.006)
  if(climate&&climate.getX(i)>.6){
   assert(x>75&&y>35)
   snow++
  }
  if(Math.max(Math.abs(x),Math.abs(z))>237)assert.equal(atlasEdge.getZ(i),1)
  point.applyMatrix4(region.group.matrixWorld)
  assert(Math.abs(point.x-1536*atlasEdge.getX(i))<.001)
  assert(Math.abs(point.z-1024*(1-atlasEdge.getY(i)))<.001)
  maxY=Math.max(maxY,y)
 }
 if(id===2)assert(snow>1000)
 if(id===8){
  const gate=region.group.localToWorld(new T.Vector3(0,0,60))
  assert(gate.x>region.group.position.x)
  assert(region.level(0,-145)>65&&region.level(0,145)<10)
 }
 const local=new T.PerspectiveCamera(42,1.58,.1,1000)
 local.position.set(-38,62,143)
 local.lookAt(0,21,0)
 local.updateMatrixWorld()
 const mapped=region.camera(local)
 for(const p of region.points){
  const v=new T.Vector3(...p)
  const expected=v.clone().project(local)
  assert(region.group.localToWorld(v).project(mapped).distanceTo(expected)<1e-5)
 }
 console.log(sites[id][0],position.count,'vertices, maximum height',maxY.toFixed(1))
}
