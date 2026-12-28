// Run with Node 22.12+ from any directory. No browser or network required.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from '../three.module.js'
import {MapCity} from '../map-city.js'
import {breeViews} from '../bree.js'
import {sites} from '../places.js'
import {ground,height} from '../terrain.js'
import {positions,records,regions,ringRoute} from '../gazetteer.js'
import {mapX,mapY} from '../geography.js'

// Keep the two axes at the same scale. The relief grid is north-up.
assert(Math.abs((mapX(500)-mapX(0))-(mapY(500)-mapY(0)))<1e-8)
assert.equal(positions.length,sites.length)
for(const [x,y] of [...positions,...records.map(r=>[r.x,r.y]),...regions.map(r=>r.slice(1,3)),...ringRoute]){
 assert(x>=0&&x<=1536&&y>=0&&y<=1024&&Number.isFinite(height(x,y)))
}
function point(name){
 const site=sites.find(s=>s[0]===name)
 if(site)return site.slice(1,3)
 const {x,y}=records.find(r=>r.name===name&&r.eras.includes('2'))
 return [x,y]
}
for(const name of ['Misty Mountains','White Mountains','Ash Mountains','Mountains of Shadow'])
 assert(height(...point(name))>2,name+' should be on a ridge')
for(const name of ['Gap of Rohan','High Pass','Black Gate','Cirith Ungol'])
 assert(height(...point(name))<1,name+' should be a pass')
const westToEast=['Minas Tirith','Osgiliath','Minas Morgul','Mount Doom','Barad-dûr'].map(point)
for(let i=1;i<westToEast.length;i++)assert(westToEast[i][0]>westToEast[i-1][0])
const [,seaX,seaY]=regions.find(r=>r[0]==='Sea of Núrnen')
const [doomX,doomY]=point('Mount Doom')
assert(point('Black Gate')[1]<doomY&&doomY<seaY&&doomX<seaX)
assert(ringRoute.some(([x,y])=>x===point('Cirith Ungol')[0]&&y===point('Cirith Ungol')[1]))
console.log('Map scale, ridge lines, passes and Mordor locations verified')

T.TextureLoader.prototype.load=()=>new T.Texture()
const world=new T.Scene()
ground(world,()=>{})
for(const id of [0,1,2,8]){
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
 if(id===0){
  // The head of the stream must be hidden in the slope. Check the bed
  // under the bridge and through both bends, then the atlas at the outlet.
  const stream=region.group.children.find(m=>m.userData.stream)
  const {position:p,atlasEdge:edge,uv}=stream.geometry.attributes
  let bridge=false
  for(let i=0;i<p.count;i++){
   point.fromBufferAttribute(p,i)
   const {x,y,z}=point
   if(x===0&&uv.getX(i)===1){
    assert.equal(z,26)
    assert.equal(edge.getZ(i),0)
    bridge=true
   }
   if(x===p.getX(0))assert(region.level(x,z)>y)
   if(x===p.getX(p.count-1))assert.equal(edge.getZ(i),1)
   if(uv.getX(i)===1&&x>=-120&&x<=125)assert(region.level(x,z)<y)
   point.applyMatrix4(region.group.matrixWorld)
   assert(Math.abs(point.x-1536*edge.getX(i))<.001)
   assert(Math.abs(point.z-1024*(1-edge.getY(i)))<.001)
  }
  assert(bridge)
 }
 if(id===1){
  const {west,south,hill,pony}=breeViews
  assert(west.x<pony.x&&south.z>pony.z)
  assert(region.level(hill.x,hill.z)>region.level(pony.x,pony.z)+24)
  // The road runs across two causeways. Neither should dip into the ditch.
  const road=land.geometry.attributes.road
  for(const gate of [west,south]){
   let at=0
   while(at<position.count&&(position.getX(at)!==gate.x||position.getZ(at)!==gate.z))at++
   assert(at<position.count)
   assert(road.getX(at)>.9)
   assert(position.getY(at)>2.8)
   assert.equal(atlasEdge.getZ(at),0)
  }
  assert(region.level(-79,-10)<region.level(-76,0))
  const people=region.group.children.filter(m=>m.userData.residents)
  assert(people.reduce((count,m)=>count+m.count,0)>40)
  // Separating-axis test in plan view for each pair of cottage foundations.
  const stone=region.group.children.find(m=>m.name==='Bree · stone')
  const foundations=[]
  for(let i=0;i<stone.count;i++){
   const m=new T.Matrix4()
   stone.getMatrixAt(i,m)
   const size=new T.Vector3().setFromMatrixScale(m)
   if(Math.abs(size.y-5.25)>.001)continue
   const center=new T.Vector3().setFromMatrixPosition(m)
   const axes=[0,2].map(j=>new T.Vector3().setFromMatrixColumn(m,j).normalize())
   const radius=n=>(Math.abs(n.dot(axes[0]))*size.x+Math.abs(n.dot(axes[1]))*size.z)/2
   for(const other of foundations){
    const delta=center.clone().sub(other.center)
    assert([...axes,...other.axes].some(n=>Math.abs(delta.dot(n))>=radius(n)+other.radius(n)))
   }
   foundations.push({center,axes,radius})
  }
  assert.equal(foundations.length,86)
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
