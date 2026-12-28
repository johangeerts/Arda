import * as T from './three.module.js'

export class MinasFilm {
 constructor(refresh) {
  this.refresh=refresh
  this.scene=new T.Scene()
  this.camera=new T.PerspectiveCamera(54,1,.08,16)
  this.textures=new T.TextureLoader()
  this.cache=new Map()
  this.reset()
 }
 reset(){
  this.lookX=0;this.lookY=0;this.centerX=0;this.centerY=0;this.zoom=1
 }
 async prepare(key) {
  const url=key==='bree/overview'?'a1':key.includes('/')?key:'minas-cinema/'+key
  const [texture,depth]=await Promise.all([
   this.textures.loadAsync(url+'.webp'),
   fetch(url+(url==='a1'?'.webp.bin':'.bin')).then(response=>{
    if(!response.ok)throw Error('Depth unavailable')
    return response.arrayBuffer()
   }).then(data=>new Uint8Array(data)),
  ])
  if(depth.length!==630*420){texture.dispose();throw Error('Unexpected image dimensions')}
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=8
  const geometry=new T.PlaneGeometry(3,2,419,279)
  const position=geometry.attributes.position
  const f=Math.tan(this.camera.fov*Math.PI/360)
  for(let i=0;i<position.count;i++){
   const x=i%420,y=Math.floor(i/420)
   const d=depth[Math.round(y*419/279)*630+Math.round(x*629/419)]/255
   const distance=4.8/(1+2.55*d)
   position.setXYZ(i,position.getX(i)*f*distance,position.getY(i)*f*distance,-distance)
  }
  const material=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false})
  return new T.Mesh(geometry,material)
 }
 async show(key) {
  this.request=key
  if(!this.cache.has(key)){
   this.cache.set(key,this.prepare(key).catch(error=>{this.cache.delete(key);throw error}))
  }
  const mesh=await this.cache.get(key)
  if(this.request!==key)return false
  this.scene.clear()
  this.scene.add(mesh)
  this.reset()
  this.refresh()
  return true
 }
 close(){this.request=null}
 orbit(dx,dy){
  this.lookX=T.MathUtils.clamp(this.lookX+dx*.00145,-.18,.18)
  this.lookY=T.MathUtils.clamp(this.lookY-dy*.00135,-.10,.10)
 }
 pan(dx,dy){
  const scale=Math.max(innerWidth/3,innerHeight/2)*this.zoom
  this.centerX-=dx/scale
  this.centerY-=dy/scale
 }
 magnify(factor){
  this.zoom=T.MathUtils.clamp(this.zoom*factor,1,2.65)
 }
 draw(renderer){
  const w=innerWidth,h=innerHeight
  const unit=Math.max(w/3,h/2)*1.085*this.zoom
  const limitX=Math.max(0,1.48-w/(2*unit)),limitY=Math.max(0,.98-h/(2*unit))
  this.centerX=T.MathUtils.clamp(this.centerX,-limitX,limitX)
  this.centerY=T.MathUtils.clamp(this.centerY,-limitY,limitY)
  const x=this.lookX,y=this.lookY
  this.camera.position.set(x,y,0)
  // Follow the middle depth as the eye moves, allowing nearer objects to cross the background.
  this.camera.setViewOffset(unit*3,unit*2,(1.5+this.centerX-x*.65)*unit-w/2,(1+this.centerY+y*.65)*unit-h/2,w,h)
  renderer.render(this.scene,this.camera)
 }
}
