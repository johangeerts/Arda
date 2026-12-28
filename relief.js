import * as T from './three.module.js'
const clamp=T.MathUtils.clamp
async function surface(name){
 const file=name+'.png'
 const [texture,buffer]=await Promise.all([new T.TextureLoader().loadAsync(file),fetch(file+'.bin').then(r=>r.arrayBuffer())])
 const depth=new Uint8Array(buffer)
 if(depth.length!==630*420)throw Error('Geen dieptekaart')
 texture.colorSpace=T.SRGBColorSpace
 const geo=new T.PlaneGeometry(3,2,314,209),p=geo.attributes.position
 // Back-project the estimated inverse depths along the original camera rays.
 for(let i=0;i<p.count;i++){
   const ix=Math.round((i%315)*629/314),iy=Math.round(Math.floor(i/315)*419/209)
   const distance=2.8/(1+depth[ix+630*iy]/180)
   p.setXYZ(i,p.getX(i)*distance/2,p.getY(i)*distance/2,-distance)
 }
 return new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,transparent:true,depthWrite:true}))
}
export class Relief {
 constructor(id,refresh){
  this.scene=new T.Scene()
  this.cam=new T.PerspectiveCamera(53,1,.05,8)
  this.zoom=1;this.u=this.v=this.angle=0
  this.ready=surface('a'+id).then(mesh=>{
    this.add(mesh)
    if(!this.closed&&[0,8,21].includes(id))surface(id).then(detail=>{
      this.add(detail);refresh()
    }).catch(console.warn)
  })
 }
 add(m){
  if(this.closed){this.release(m);return}
  m.renderOrder=this.scene.children.length
  this.scene.add(m)
 }
 release(m){m.geometry.dispose();m.material.map.dispose();m.material.dispose()}
 dispose(){this.closed=true;this.scene.children.forEach(m=>this.release(m))}
 factor(){return Math.max(innerWidth/3,innerHeight/2)*1.055*this.zoom}
 pan(dx,dy){this.u+=dx/this.factor();this.v+=dy/this.factor()}
 scale(k,a,b){
  const before=this.factor()
  this.zoom=clamp(this.zoom*k,1,6)
  this.u+=a*(1/before-1/this.factor())
  this.v+=b*(1/before-1/this.factor())
 }
 draw(renderer){
  let w=innerWidth,h=innerHeight,f=this.factor(),cam=this.cam
  const mx=Math.max(0,1.46-w/(2*f)),my=Math.max(0,.965-h/(2*f))
  this.u=clamp(this.u,-mx,mx);this.v=clamp(this.v,-my,my)
  const dx=.034*this.u+.027*Math.sin(this.angle),dy=-.031*this.v
  cam.position.set(dx,dy,.055*(1-1/this.zoom))
  cam.setViewOffset(3*f,2*f,(1.5+this.u-dx)*f-w/2,(1+this.v+dy)*f-h/2,w,h)
  const [base,detail]=this.scene.children
  if(detail){
    let t=T.MathUtils.smoothstep(this.zoom,1.75,2.4)
    detail.visible=t>0;base.visible=t<1;detail.material.opacity=t
    detail.material.depthTest=true
    detail.onBeforeRender=()=>renderer.clearDepth()
  }
  renderer.render(this.scene,cam)
 }
}
