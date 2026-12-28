// A flat atlas is available on machines where the browser cannot start WebGL 2.
import {worldSurface,ancientShelf,numenor} from './geography.js'
import {regionViews} from './gazetteer.js'
import {sites,eras,labelsOf} from './places.js'
const el=selector=>document.querySelector(selector)
const canvas=el('canvas'),ctx=canvas.getContext('2d'),pins=el('#pins'),search=el('#q'),matches=el('#results')
const source=file=>globalThis.offlineURL?.(file)??file
const buttons=[],markers=[],touches=new Map()
let era=2,x=768,y=512,k=1,scale=1
function button(parent,label,click){
 const node=document.createElement('button')
 node.type='button';node.textContent=label;node.onclick=click;parent.append(node)
 return node
}
function picture(file){
 const img=new Image()
 img.onload=draw;img.src=source(file)
 return img
}
let world
const base=picture('arda.png'),survey=picture('west.webp'),west=picture('beleriand.png'),island=picture('numenor.png')
function visible(id){
 return id===29?era===0:id===28?era!==3:eras[era][3].includes(id)
}
function draw(){
 const w=innerWidth,h=innerHeight
 scale=k*Math.min(w/1536,h/1024)
 const left=w/2-x*scale,top=h/2-y*scale
 ctx.clearRect(0,0,w,h)
 if(!world&&base.naturalWidth&&survey.naturalWidth)world=worldSurface(base,survey)
 if(world)ctx.drawImage(world,left,top,1536*scale,1024*scale)
 function drawShelf(image,[x,y,w,h]){ctx.drawImage(image,left+x*scale,top+y*scale,w*scale,h*scale)}
 if(era===3&&west.naturalWidth)drawShelf(west,ancientShelf)
 if(era===0&&island.naturalWidth)drawShelf(island,numenor)
 const used=[]
 for(const [id,pin] of markers){
  const [,u,v]=sites[id],a=left+u*scale,b=top+v*scale
  pin.hidden=!visible(id)||used.some(([i,j])=>Math.abs(i-a)<100&&Math.abs(j-b)<54)
  if(pin.hidden)continue
  used.push([a,b])
  pin.style.left=a+'px';pin.style.top=b+'px'
 }
 for(const [n,b] of buttons)b.classList.toggle('on',era===n)
}
function resize(){
 const d=Math.min(devicePixelRatio,2)
 canvas.width=innerWidth*d;canvas.height=innerHeight*d
 canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px'
 ctx.setTransform(d,0,0,d,0,0);draw()
}
function reset(){x=768;y=512;k=1;draw()}
function zoom(f,a=innerWidth/2,b=innerHeight/2){
 const next=Math.max(1,Math.min(30,k*f))
 x+=(a-innerWidth/2)/scale*(1-k/next);y+=(b-innerHeight/2)/scale*(1-k/next)
 k=next
 if(k===1)reset();else draw()
}
function show(id,stop){
 const [name,u,v]=sites[id]
 if(!visible(id))era=eras.findIndex(e=>e[3].includes(id))
 search.value='';matches.replaceChildren()
 x=u;y=v;k=Math.max(6,k);draw()
 const view=document.createElement('div'),image=new Image(),caption=document.createElement('div')
 view.id='view';caption.id='caption';caption.className='panel';caption.textContent=name+' · 2D'
 const dir=({0:'hobbiton',2:'rivendell',8:'minas-cinema'})[id]
 image.src=source(dir&&['house','council','bridge','falls'].includes(stop)&&id===2?dir+'/'+stop+'.webp':'a'+id+'.webp')
 image.alt=name
 view.append(image,caption)
 button(view,'← Atlas',()=>view.remove()).id='back'
 view.lastChild.className='panel';document.body.append(view)
}
for(const id of [2,0,8,...sites.map((_,i)=>i).filter(i=>![2,0,8].includes(i))]){
 const pin=button(pins,sites[id][0],()=>show(id)),icon=document.createElement('i')
 icon.style.setProperty('--i','url('+source(sites[id][3]+'.svg')+')')
 pin.prepend(icon);pin.className='pin';markers.push([id,pin])
}
for(const i of [3,0,1,2]){
 const b=button(el('footer'),eras[i][0],()=>{era=i;reset()})
 b.append(document.createElement('small'));b.lastChild.textContent=labelsOf[i]
 buttons.push([i,b])
}
for(const [label,action] of [['+',()=>zoom(1.6)],['−',()=>zoom(1/1.6)],['⌂',reset]])button(el('aside'),label,action).className='panel'
search.placeholder='Zoek een plaats…'
search.oninput=()=>{
 matches.replaceChildren()
 const q=search.value.trim().toLowerCase()
 if(q)sites.forEach(([name],i)=>{if(name.toLowerCase().includes(q))button(matches,name,()=>show(i))})
}
el('#guide').hidden=true
const note=document.createElement('small')
note.className='panel'
note.style.cssText='display:inline-block;padding:5px 9px;margin-bottom:6px;letter-spacing:.7px'
note.textContent='2D · WebGL 2 niet beschikbaar'
el('h1').after(note)
document.body.classList.add('arda')
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,e)}
canvas.onpointerup=canvas.onpointercancel=e=>touches.delete(e.pointerId)
canvas.onpointermove=e=>{
 const old=touches.get(e.pointerId)
 if(!old)return
 touches.set(e.pointerId,e)
 if(touches.size===2){
  const other=[...touches.values()].find(t=>t!==e)
  const dist=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY)
  zoom(dist(e)/Math.max(1,dist(old)),(e.clientX+other.clientX)/2,(e.clientY+other.clientY)/2)
 }else{
  x=Math.max(0,Math.min(1536,x+(old.clientX-e.clientX)/scale))
  y=Math.max(0,Math.min(1024,y+(old.clientY-e.clientY)/scale))
  draw()
 }
}
window.addEventListener('keydown',e=>{if(e.key==='Escape')el('#view')?.remove()})
window.addEventListener('resize',resize);resize()
function openLocation(){
 el('#view')?.remove()
 if(!location.hash){reset();return}
 const [place,stop]=location.hash.replace(/^#(3d\/)?/,'').split('/')
 const box=regionViews[place.toLowerCase()]
 if(Array.isArray(box)){
  if(era===3||era===0&&place.toLowerCase()==='mordor')era=2
  const [cx,cy,w,h]=box
  x=cx;y=cy;k=Math.max(1,Math.min(innerWidth/w,(innerHeight-115)/h)/Math.min(innerWidth/1536,innerHeight/1024))
  draw();return
 }
 const id=sites.findIndex(([name])=>name.replaceAll(' ','-')===place)
 if(id>=0)show(id,stop)
}
window.addEventListener('hashchange',openLocation)
if(location.hash)openLocation()
