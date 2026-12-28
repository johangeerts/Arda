import {breeViews,breeView} from './bree.js'
import {sites,eras,labelsOf} from './places.js'
import {rivendellViews,valleyView} from './rivendell.js'
import {shireViews,orbitFloor} from './hobbiton.js'
import {MinasFilm} from './minas-film.js'
import {MapCity} from './map-city.js'
import {minasViews} from './minas-tirith.js'
import {RGBELoader} from './RGBELoader.js'
import {ground,height,Districts,shelf} from './terrain.js'
import {positions,landmarks,localPoints,groups,regions,records,regionViews,ringRoute} from './gazetteer.js'
import * as T from './three.module.js'
import {town} from './town.js'
import {Atmosphere} from './atmosphere.js'
const $=s=>document.querySelector(s), icon=n=>'<i style="--i:url('+n+'.svg)"></i>',canvas=$('canvas'),panel=$('article'),foot=$('footer')
const layerNames=['Plaatsen','Gebergten en toppen','Passen en routes','Gebeurtenissen','Streeknamen','Reisroute']
const enabled=layerNames.map(()=>true)
const icons=['mountain','footprints','swords']
const clamp=T.MathUtils.clamp
let era=2,x=768,z=512,zoom=1,tilt=.16,yaw=0,focus=0,unit=1,dirty=true,flight=null,city=false,model=null,selected=null,items=[],spots=[],saved=null
const world=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,6000)
const lens=new T.PerspectiveCamera(42,1,.12,1200)
const renderer=new T.WebGLRenderer({canvas,antialias:true})
renderer.setClearColor(0x081b2a)
function refresh(){dirty=true}
const lower=ground(world,refresh)
const firstAge=shelf(world,refresh),island=shelf(world,refresh,true)
const districts=new Districts(world,refresh)
const streetViews=new Set()
const aside=$('aside')
function button(n,title,fn,parent=aside){
 const b=document.createElement('button')
 b.title=title;b.setAttribute('aria-label',title);b.innerHTML=icon(n);b.className='panel';b.onclick=fn;parent.append(b);return b
}
const layerBtn=button('layers','Kaartlagen',()=>layers.hidden=!layers.hidden)
const north=button('compass','Arda · hele wereld',()=>{if(city)leave();closePanel();fly(768,512,1,true)})
let box=document.createElement('div');box.className='panel';aside.append(box)
for(let d of [1,-1])button(d>0?'plus':'minus',d>0?'Inzoomen':'Uitzoomen',()=>{pick=null;scale(1.48**d)},box).className=''
button('rotate-ccw','Draai',()=>{flight=null;yaw+=Math.PI/6;refresh()})
function options(){
 layers.replaceChildren()
 layerNames.forEach((name,i)=>{
 const b=button('layers',name,()=>{enabled[i]=!enabled[i];options();refresh()},layers)
 b.className='';b.innerText=(enabled[i]?'✓  ':'○  ')+name
 b.setAttribute('aria-pressed',String(enabled[i]))
 })
}
options()
function updateCamera(){
 let w=innerWidth,h=innerHeight
 const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw))
 const fit=Math.min((w-10)/(1536*c+1024*s),(h-Math.min(h*.31,205))/((1024*c+1536*s)*Math.cos(tilt)+45*Math.sin(tilt)))
 unit=(city?Math.min(w,h)/142:fit)*zoom
 if(city){
  lens.aspect=w/h
  const integrated=embedded(modelID)
  const blend=integrated?approachFactor(zoom):1
  lens.fov=.04+41.96*blend
  const d=h/(2*Math.tan(lens.fov*Math.PI/360)*unit)
  lens.near=Math.max(.083,d-365);lens.far=d+780
  // Raise the orbit above the mountain shoulder as it passes behind the city.
  const behind=T.MathUtils.smoothstep(-Math.cos(yaw),.13,.97)
  const pitch=modelID===8?T.MathUtils.lerp(tilt,Math.min(tilt,.335),behind*T.MathUtils.smoothstep(d,18,98)):tilt
  lens.position.set(x+d*Math.sin(pitch)*Math.sin(yaw),focus+d*Math.cos(pitch),z+d*Math.sin(pitch)*Math.cos(yaw))
  if((modelID===1||modelID===2||modelID===8)&&d<340){
   const p=lens.position
   p.y=Math.max(p.y,active.level(p.x,p.z)+.68+1.32*T.MathUtils.smoothstep(d,16,70))
  }
  if(modelID===0&&d<310){
   const p=lens.position
   const ground=orbitFloor(p.x,p.z)+.68
   const lift=Math.max(0,ground-p.y)
   p.y+=lift
  }
  lens.lookAt(x,focus,z);lens.updateProjectionMatrix();lens.updateMatrixWorld()
  const fog=model.scene.fog
  fog.near=integrated?Math.max(4,d-34)*active.scale:d+35
  fog.far=integrated?(d+(modelID===2?390:modelID===8?320:285)+650*(1-blend))*active.scale:d+194
  return
 }
 if(!city){
 if(zoom===1)focus=0
 const margin=Math.min(1,(zoom-1)*1.3)
 x=clamp(x,768-768*margin,768+768*margin)
 z=clamp(z,512-512*margin,512+512*margin)
 }
 Object.assign(cam,{left:-w/2/unit,right:w/2/unit,top:h/2/unit,bottom:-h/2/unit})
 cam.position.set(x+1800*Math.sin(tilt)*Math.sin(yaw),1800*Math.cos(tilt)+focus,z+1800*Math.sin(tilt)*Math.cos(yaw))
 cam.lookAt(x,focus,z);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
const project=(a,b,h=height(a,b))=>{
 const p=new T.Vector3(a,h,b).project(city?lens:cam)
 if(city&&(p.z>1||p.z< -1))return [-1000,-1000]
 return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
}
function fly(a,b,k,reset=false,alt=0){
 const now=performance.now()
 flight={now,from:[x,z,Math.log(zoom),yaw,tilt,focus],to:[a,b,Math.log(k),reset?0:yaw,reset?.16:tilt,alt],ms:matchMedia('(prefers-reduced-motion: reduce)').matches?1:900}
 refresh()
}
// Fit a whole region at a common scale instead of flying to a single pin.
function regionView(name){
 const box=regionViews[name]
 if(!Array.isArray(box))return false
 const [cx,cy,w,h]=box
 const fit=Math.min((innerWidth-10)/1536,(innerHeight-Math.min(innerHeight*.31,205))/(1024*Math.cos(.01)+45*Math.sin(.01)))
 fly(cx,cy,Math.max(1,Math.min(innerWidth/w,(innerHeight-115)/h)/fit),true)
 flight.to[4]=.01
 return true
}
function flyTo(item,near=false){
 if(item.layer===4&&regionView(item.name.toLowerCase()))return
 const scaleGoal=embedded(item.id)&&!near?Math.min(innerWidth,innerHeight)*.006:near?Math.min(innerWidth*.93,innerHeight*1.35)/item.width:Math.max(Math.min(unit,13),Math.min(innerWidth,innerHeight)/85)
 fly(item.x,item.y,clamp(scaleGoal*zoom/unit,1,1200),false,height(item.x,item.y))
}
function closePanel(){panel.hidden=true;selected=null;refresh()}
function show(item,move=false){
 if(city)leave()
 if(!item.eras.includes(String(era)))setEra(Number(item.eras[0]))
 if(item.parent){streetViews.delete(item.parent.id);item.action();return}
 selected=item
 if(move)flyTo(item)
 panel.hidden=false
 panel.innerHTML='<button id=close aria-label="Sluiten">'+icon('x')+'</button><small>'+item.type+'</small><h2>'+item.name+'</h2><p>'+item.note+'</p>'
 $('#close').onclick=closePanel
 if(item.id!=null){
 const j=item.id,img=document.createElement('img')
 img.className='scenePreview';img.src='a'+j+'.webp';img.alt=item.name
 const near=()=>{panel.hidden=true;if(embedded(j))journey(j);else flyTo(item,true)}
 img.onclick=()=>embedded(j)?journey(j):enter(j);panel.append(img)
 const main=button('castle','Draaibaar 3D-model',()=>embedded(j)?journey(j):enter(j),panel)
 main.className='on';main.id='visit';main.append(embedded(j)?'Bekijk '+item.name:'Open 3D-model')
 if(!embedded(j)){const b=button('plus','Zoom naar '+item.name,near,panel);b.className='extra';b.append('Inzoomen op de kaart')}
 if([5,21].includes(j)){
 const street=button('footprints','Detailweergave',()=>{
 if(streetViews.has(j))streetViews.delete(j);else streetViews.add(j)
 near()
 },panel)
 street.className='extra';street.append(streetViews.has(j)?'Stadsgezicht':'Straatbeeld')
 }

 const seq=eras[era][2],step=seq.indexOf(j)
 if(step>=0){
 const bar=document.createElement('div');bar.className='journey'
 for(const d of [-1,1]){
 if(d===1)bar.append('Reis · '+(step+1)+' / '+seq.length)
 button(d===1?'chevron-right':'chevron-left',d===1?'Volgende':'Vorige',()=>show(towns[seq[(step+d+seq.length)%seq.length]],true),bar)
 }
 panel.append(bar)
 }
 }else{
 const b=button('plus','Bekijk locatie',()=>{panel.hidden=true;flyTo(item);refresh()},panel)
 b.className='on';b.id='visit';b.append('Bekijk locatie')
 }
 refresh()
}
const inMapMinas = new MapCity(world,sites[8])
const inMapShire = new MapCity(world,sites[0],0)
const inMapRivendell = new MapCity(world,sites[2],2)
const inMapBree = new MapCity(world,sites[1],1)
const scenery=[inMapMinas,inMapShire,inMapRivendell,inMapBree]
const sceneFor=id=>scenery.find(site=>site.id===id)
const embedded=id=>!!sceneFor(id)
let active=inMapMinas
const stops=()=>active.id===1?breeViews:active.id===2?rivendellViews:active.id===0?shireViews:minasViews
const overview=()=>active.id===1?breeView:active.id===2?valleyView:active.id===0?{z:2,focus:8.6,yaw:-.29,tilt:1.05+.055*T.MathUtils.smoothstep(innerWidth/innerHeight,.55,1)}:{z:10,focus:37,yaw:-.48,tilt:1.396}
const selectScene=id=>{active=sceneFor(id);inner=id===1?breeView.zoom:id===2?valleyView.zoom:id===0?1.31:.95}
const towns=sites.map(([name,x,y,s,type,note],id)=>({
 id,name,x,y,s,type,note,layer:0,eras:id===29?'0':id===28?'012':id===10||id===11||id===12||id===20?'12':id===17?'012':eras.map((e,i)=>e[3].includes(id)?i:'').join(''),
 width:[26,23,25,19,17,18,18,17,20,11,13,9,10,26,19,19,15,20,13,10,20,33,40,30,33,35,26,31,39,19][id]
}))
const places=records.map(r=>({...r,s:icons[r.kind],layer:1+r.kind,type:groups[r.kind]+(r.kind===2?' · '+eras[+r.eras[0]][0]:'')}))
const lands=regions.map(([name,x,y,eras='3012'])=>({name,x,y,eras,layer:4,s:'compass',type:'Region',note:'Streek op de overzichtskaart van Arda.'}))
const details=towns.flatMap((town,j)=>localPoints[j].split('|').map(point=>{
 const [name,xy]=point.split('@'),[u,v]=xy.split(',').map(Number)
 const item={name,x:town.x+(u-.5)*town.width,y:town.y+(v-.5)*town.width*2/3,
 h:height(town.x,town.y)+town.width*.026,eras:town.eras,layer:0,s:'landmark',parent:town,
 type:town.name,note:town.note}
 item.action=()=>{closePanel();if(j===1){
   enter(1);visitStop(Object.keys(breeViews).find(key=>breeViews[key].label===name));return
  }if(j===2){
   enter(2);visitStop(name==='Last Homely House'?'house':name==='Council Terrace'?'council':'falls');return
  }if(j===0){
   enter(0);visitStop(name==='Bag End'?'bagend':name==='The Mill'?'mill':'bridge');return
  }fly(item.x,item.y,Math.min(1200,zoom/unit*Math.max(innerWidth,innerHeight)*2/town.width),false,item.h)}
 return item
}))
const all=[...towns,...places,...lands,...details]
function marker(item){
 const el=document.createElement('button')
 el.className='pin kind'+item.layer+(item.parent?' local':'')
 el.innerHTML=icon(item.s)+'<span></span>';el.lastChild.textContent=item.name
 el.title=item.name;el.setAttribute('aria-label',item.name)
 el.onclick=()=>item.action?item.action():show(item)
 pins.append(el);items.push({item,el})
}
function setEra(e){
 if(city)leave()
 era=e;firstAge.visible=e===3;island.visible=e===0;closePanel();items=[];pins.replaceChildren();foot.replaceChildren()
 for(let i of [3,0,1,2]){
 const b=document.createElement('button')
 b.innerHTML='<small>'+labelsOf[i]+'</small>'+eras[i][0]
 b.className=i===era?'on':'';b.onclick=()=>setEra(i);foot.append(b)
 }
 for(const item of all)if(item.eras.includes(String(era)))marker(item)
 guide.innerHTML=icon('route')+'<span>Volg de reis</span>';guide.onclick=()=>show(towns[eras[e][2][0]],true)
 refresh()
}
let skyTexture
let skyRequest
function lightModel() {
 if (!skyRequest) {
  skyRequest = new RGBELoader().loadAsync('daylight.hdr').then(texture => {
   texture.mapping = T.EquirectangularReflectionMapping
   skyTexture = texture
   if(model) applySky()
  }).catch(() => { skyRequest = undefined })
 }
 if(skyTexture&&model) applySky()
}
function applySky() {
 const scene = model.scene
 scene.environment = skyTexture
 scene.environmentIntensity = modelID===1?.37:modelID===8?.35:[3,15,23].includes(modelID) ? .21 : .54
 scene.background = skyTexture
 scene.backgroundIntensity = .68
 scene.backgroundBlurriness = .034
 scene.backgroundRotation.y = -.8
 scene.environmentRotation.y = -.8
 refresh()
}
let modelID=-1,atmosphere=null
const modelTools=$('#modelTools'),toggleLabels=$('#modelLabels')
const cityStops=$('#cityStops')
const cinema=$('#cinema')
const filmStatus=$('#filmStatus')
const film=new MinasFilm(refresh)
let cinematic=false, currentView='overview'
function syncCinema() {
 document.body.classList.toggle('cinematic',cinematic)
 cinema.textContent=cinematic?'Vrij draaien':'Filmbeeld'
 cinema.setAttribute('aria-pressed',String(cinematic))
 for(const stop of cityStops.children){
  stop.setAttribute('aria-current',String(stop.dataset.view===currentView))
 }
}
function openFilm(id) {
 if(modelID===1)id='overview'
 travel=null;flight=null;inertia=0
 currentView=id
 cinematic=true
 syncCinema()
 filmStatus.textContent='Filmbeeld laden…'
 filmStatus.hidden=false
 film.show(modelID===1?'bree/overview':modelID===2?'rivendell/'+id:modelID===0?'hobbiton/'+(id==='bridge'?'mill':id):id).then(ready=>{
  if(ready&&cinematic)filmStatus.hidden=true
 }).catch(()=>{
  if(!cinematic||currentView!==id||!city)return
  closeFilm()
  filmStatus.textContent='Filmbeeld kon niet worden geladen. Vrij draaien is beschikbaar.'
  filmStatus.hidden=false
 })
 refresh()
}
function closeFilm(){
 cinematic=false
 film.close()
 filmStatus.hidden=true
 syncCinema()
 refresh()
}
cinema.onclick=()=>{
 if(cinematic){closeFilm();if(currentView==='overview')pose();else visitStop(currentView,true)}
 else openFilm(currentView)
}
const overviewButton=document.createElement('button')
overviewButton.textContent='Hele stad'
overviewButton.dataset.view='overview'
overviewButton.onclick=()=>{currentView='overview';if(cinematic)openFilm('overview');else pose()}
cityStops.append(overviewButton)
function visitStop(id, immediate=false){
 travel=null
 pick=null;inertia=0
 const stop=stops()[id]
 currentView=id
 syncCinema()
 const scale=stop.zoom*(modelID===1?Math.max(1,innerHeight/innerWidth*.76):id==='row' ? Math.min(1,Math.max(1,innerWidth/innerHeight)*.68) : Math.max(1,innerHeight/innerWidth))
 if(immediate){
  flight=null
  ;({x,z,focus,yaw,tilt}=stop)
  zoom=scale
  refresh()
  return
 }
 fly(stop.x,stop.z,scale,false,stop.focus)
 flight.to[3]=yaw+Math.atan2(Math.sin(stop.yaw-yaw),Math.cos(stop.yaw-yaw))
 flight.to[4]=stop.tilt
 if(embedded(modelID)&&Math.hypot(x-stop.x,z-stop.z)>(modelID===0?12:30)){
  flight.arc=modelID===1?27:modelID===0?17:64
  flight.ms=flight.ms===1?1:1550
 }
}
function fillStops(){
 cityStops.replaceChildren()
 cityStops.setAttribute('aria-label','Kijkpunten in '+sites[active.id][0])
 overviewButton.textContent=active.id===1?'Heel Bree':active.id===2?'Heel Rivendell':active.id===0?'Heel Hobbiton':'Hele stad'
 cityStops.append(overviewButton)
 for(const [id,stop] of Object.entries(stops())){
 const button=document.createElement('button')
 button.textContent=stop.label
 button.dataset.view=id
 button.onclick=()=>{
   if(cinematic&&modelID===1)closeFilm()
   if(cinematic)openFilm(id)
   else visitStop(id)
  }
 cityStops.append(button)
 }
}
let modelLabels=false
toggleLabels.onclick=()=>{modelLabels=!modelLabels;toggleLabels.textContent=modelLabels?'Verberg namen':'Toon namen';refresh()}
function pose(){
 travel=null
 flight=null;inertia=0;pick=null
 if(embedded(modelID)){
  currentView='overview'
  x=0;zoom=inner;({z,focus,tilt,yaw}=overview())
  syncCinema();refresh();return
 }
 zoom=1;focus=[8,21,29].includes(modelID)?16:modelID===6?10:6;x=z=0;yaw=.35;tilt=1.03;refresh()
}
$('#modelReset').onclick=()=>{if(cinematic){film.reset();refresh()}else pose()}
$('#daylight').onclick=()=>{
 const sun=embedded(modelID)?active.sun:model.scene.children.find(n=>n.isDirectionalLight)
 sun.position.applyAxisAngle(new T.Vector3(0,1,0),Math.PI*.5)
 sun.shadow.needsUpdate = true
 model.scene.environmentRotation.y += Math.PI*.5
 model.scene.backgroundRotation.y += Math.PI*.5
 refresh()
}
const outer=.27
let inner=.95
const approachFactor=k=>T.MathUtils.smoothstep(Math.log(k),Math.log(outer),Math.log(inner))
const modelScale=()=>Math.min(innerWidth,innerHeight)/142
let arrival, travel=null
function journey(id=8){
 selectScene(id)
 closePanel();inertia=0;updateCamera()
 if(!active.group){
  // Fetch high-detail surfaces during the aerial approach.
  const files=id===1?['hobbiton/doors','hobbiton/shire','hobbiton/facades','hobbiton/people','minas-cinema/meadow','minas-cinema/citizens','rivendell/atlas','oak']
   :id===2?['rivendell/atlas','rivendell/elves']
   :id===0?['doors','shire','people','facades'].map(name=>'hobbiton/'+name)
   :['cliff','meadow','fronts','wallart','citizens','gateart'].map(name=>'minas-cinema/'+name)
  for(const name of files){
   const link=document.createElement('link')
   link.rel='preload';link.as='image';link.crossOrigin='anonymous'
   link.href=name+'.webp'
   document.head?.append(link)
  }
  lightModel()
 }
 const point=towns[id]
 const current=unit*active.scale/modelScale()
 if(current>=outer&&Math.hypot(x-point.x,z-point.y)<Math.min(15,active.scale*82)){
  engage(current)
  if(current<inner)travel={now:performance.now(),from:current,ms:matchMedia('(prefers-reduced-motion: reduce)').matches?1:1550}
  return
 }
 const destination=outer*modelScale()/active.scale
 fly(point.x,point.y,destination*zoom/unit,false,height(point.x,point.y))
 flight.journey=true
 if(flight.ms>1)flight.ms=1420
}
function approach(k){
 const t=approachFactor(k),goal=overview()
 zoom=k
 x=arrival.x*(1-t);z=arrival.z*(1-t)+goal.z*t
 focus=T.MathUtils.lerp(arrival.focus,goal.focus,t)
 yaw=arrival.yaw+t*Math.atan2(Math.sin(goal.yaw-arrival.yaw),Math.cos(goal.yaw-arrival.yaw))
 tilt=T.MathUtils.lerp(arrival.tilt,goal.tilt,t)
 yaw+=(arrival.offsetYaw||0)*t
 tilt+=(arrival.offsetTilt||0)*t
}
function engage(k){
 const momentum=inertia, origin=towns[active.id]
 const dx=(x-origin.x)/active.scale,dz=(z-origin.y)/active.scale
 const c=Math.cos(active.bearing),s=Math.sin(active.bearing)
 arrival={x:dx*c-dz*s,z:dx*s+dz*c,
  focus:(focus-height(origin.x,origin.y)-.11)/active.scale,yaw:yaw-active.bearing,tilt}
 enter(active.id,true);inertia=momentum;approach(k);updateCamera()
}
function pullBack(k){
 const momentum=inertia
 leave()
 const site=towns[active.id]
 const c=Math.cos(active.bearing),s=Math.sin(active.bearing)
 x=site.x+(arrival.x*c+arrival.z*s)*active.scale
 z=site.y+(arrival.z*c-arrival.x*s)*active.scale
 yaw=arrival.yaw+active.bearing;tilt=arrival.tilt;focus=height(site.x,site.y)+.11+arrival.focus*active.scale
 updateCamera()
 zoom=Math.max(1,k*modelScale()/active.scale*zoom/unit)
 inertia=momentum
 updateCamera();refresh()
}
function enter(id,continuous=false){
 modelID=id;modelTools.hidden=false;cityStops.hidden=!embedded(id);cinema.hidden=!embedded(id);currentView='overview'
 saved={x,z,zoom,yaw,tilt,focus};flight=null;city=true
 if(embedded(id)){
  selectScene(id);fillStops()
  active.update(1)
  if(!continuous)arrival={x:0,z:0,focus:0,yaw:-active.bearing,tilt:.16}
  world.fog=active.fog
  model={scene:world,points:active.points}
  active.sun.shadow.needsUpdate=true
 }else model=town(id,sites[id])
 if(embedded(id)&&renderer.extensions?.has('EXT_color_buffer_float'))atmosphere=new Atmosphere()
 lightModel()
 document.body.classList.add('city')
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 foot.hidden=layers.hidden=layerBtn.hidden=panel.hidden=true;pose()
 items=[];pins.replaceChildren();path.innerHTML=''
 guide.innerHTML=icon('arrow-left')+sites[id][0]+' · Atlas';guide.onclick=leave
 landmarks[id].split('|').forEach((name,i)=>{
 const [a,h,b]=model.points[i]
 marker({name,x:a,y:b,h,s:['crown','landmark','castle'][i],layer:0,action:()=>id===1?visitStop(Object.keys(breeViews)[i]):id===2?visitStop(['house','council','bridge'][i]):id===0?visitStop(['bagend','party','dragon'][i]):id===8&&i!==0?visitStop(i===1?'citadel':'gate'):fly(a,b,4,false,h*.85)})
 })
 if(id===2){
  const stop=rivendellViews.falls
  marker({name:stop.label,x:stop.x,y:stop.z,h:stop.focus,s:'landmark',layer:0,action:()=>visitStop('falls')})
 }
 if(id===1)for(const key of ['south','hill']){
  const stop=breeViews[key]
  marker({name:stop.label,x:stop.x,y:stop.z,h:stop.focus,s:key==='hill'?'mountain':'castle',layer:0,action:()=>visitStop(key)})
 }
 if(id===0)for(const id of ['mill','bridge','row']){
  const stop=shireViews[id]
  marker({name:stop.label,x:stop.x,y:stop.z,h:stop.focus,s:'landmark',layer:0,action:()=>visitStop(id)})
 }
 if(embedded(id))syncCinema()
 refresh()
}
function leave(){
 if(!city)return
 inertia=0;pick=null
 closeFilm()
 city=false;flight=null;modelTools.hidden=true;cityStops.hidden=true
 travel=null
 if(embedded(modelID)){
  world.fog=null;world.environment=null;world.background=null
 }else model.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.dispose?.()})
 atmosphere?.dispose();atmosphere=null
 model=null;renderer.shadowMap.enabled=false;document.body.classList.remove('city')
 ;({x,z,zoom,yaw,tilt,focus}=saved)
 foot.hidden=layerBtn.hidden=false;setEra(era)
}
const clean=str=>str.normalize('NFD').replace(/[\u0300-\u036f’']/g,'').toLowerCase().trim()
q.onfocus=q.oninput=()=>{
 results.replaceChildren()
 const term=clean(q.value)
 for(const item of all.slice().sort((a,b)=>Number(clean(b.name)===term)-Number(clean(a.name)===term))){
 if(!clean([item.name,item.alias,item.note,item.id===28?'harad woestijn corsairs':item.id===12?'Mirkwood':item.id===11?'Esgaroth':item.id===2?'Imladris':item.id===17?'Mithlond':''].join(' ')).includes(term))continue
 const b=button(item.s,item.name,()=>{
 q.value='';q.blur();results.replaceChildren();enabled[item.layer]=true;options();show(item,true)
 },results)
 b.className='';b.append(item.name);if(item.parent)b.append(' · '+item.parent.name)
 }
 if(!results.children.length)results.innerText='Geen locaties gevonden'
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))results.replaceChildren();if(!e.target.closest('aside,#layers'))layers.hidden=true})

function render(){
 if(cinematic&&film.scene.children.length){film.draw(renderer);return}
 updateCamera()
 north.firstChild.style.transform='rotate('+yaw+'rad)'
 const visible=new Map(),w=innerWidth,h=innerHeight
 let detail=0, nearby=null
 for(const site of scenery)site.visibility=0
 if(!city){
 for(const town of towns){
 if(!town.eras.includes(String(era)))continue
 const [a,b]=project(town.x,town.y),size=unit*town.width
 if(size<76||a<-size||b<-size||a>w+size||b>h+size)continue
 if(embedded(town.id)){
  const site=sceneFor(town.id)
  site.visibility=T.MathUtils.smoothstep(size,76,195)
  if(Math.hypot(a-w/2,b-h/2)<Math.min(size*.68,w*.45))nearby=town
  continue
 }
 visible.set(streetViews.has(town.id)?'street'+town.id:town.id,{x:town.x,z:town.y,width:town.width,alpha:T.MathUtils.smoothstep(size,50,175)})
 }
 }
 for(const site of scenery){
  const level=city&&modelID===site.id?1:site.visibility
  site.update(level)
  const sink=site.id===2?lower.valley:site.id===0?lower.shire:lower
  if(site.id!==1)sink.value=T.MathUtils.smoothstep(level,.94,1)
  detail=Math.max(detail,level)
 }
 if(detail>.65){
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
 }else if(!city)renderer.shadowMap.enabled=false
 districts.update(visible)
 renderer.toneMapping = city ? T.ACESFilmicToneMapping : T.NoToneMapping
 renderer.toneMappingExposure = city ? (modelID===8?.91:1.05) : 1
 const camera=city?(embedded(modelID)?active.camera(lens):lens):cam
 if(atmosphere)atmosphere.draw(renderer,model.scene,camera)
 else renderer.render(city?model.scene:world,camera)
 const used=[]
 if(!city){
 const close=[...visible].filter(([,v])=>v.width*unit>235&&Math.hypot(...project(v.x,v.z).map((u,n)=>u-(n?h:w)/2))<Math.min(.48*v.width*unit,w*.45)).sort((a,b)=>Math.hypot(a[1].x-x,a[1].z-z)-Math.hypot(b[1].x-x,b[1].z-z))[0]
 const shortcut=$('#street')
 shortcut.hidden=!close&&!nearby
 if(nearby){
 shortcut.textContent=nearby.name+' · 3D'
 shortcut.onclick=()=>journey(nearby.id)
 }else if(close){
 const n=parseInt(String(close[0]).replace('street',''))
 shortcut.textContent=towns[n].name+' · 3D';shortcut.onclick=()=>enter(n)
 }
 }else $('#street').hidden=true
 document.body.classList.toggle('compact',!city&&unit<.51)
 const ranked=items.slice().sort((a,b)=>score(a.item)-score(b.item))
 function score(i){
 if(i.parent)return -101
 if(i===selected)return -100
 if(city)return 0
 if(i.layer===4&&['Mordor','Sea of Núrnen','Sea of Rhûn'].includes(i.name))return -2
 if(i.layer===4&&unit<.75)return -2
 if(i.id===9||i.id===19||i.id===18||i.id===8)return -1.5
 if(i.layer===1&&unit<5.4&&/Mountains$|Mountains of Shadow|Emyn Muil|Morgai/.test(i.name))return -.5
 if(i.id!=null)return [0,1,2,8,10,9,21,28,13].includes(i.id)?-1:0
 return i.layer
 }
 for(const {item:i,el} of ranked){
 const [a,b]=project(i.x,i.y,i.h)
 const hot=i===selected,kind=i.layer,area=kind===4
 el.hidden=true
 if(city&&!modelLabels)continue
 if(a<-45||b<-40||a>w+45||b>h+25)continue
 if(embedded(i.parent?.id))continue
 if(i.parent&&(unit*i.parent.width<440||streetViews.has(i.parent.id)))continue
 if(!city&&!hot){
 if(!enabled[kind])continue
 if(area&&(unit>5||i.name==='Middle-earth'&&unit>=.75||unit<.9&&!['Harad','Rhûn','Aman','Middle-earth','Belegaer','Beleriand','Mordor'].includes(i.name)))continue
 if(kind>0&&!area&&(unit<1.15||kind===3&&unit<3.6||kind===2&&unit<2.8))continue
 if(!i.parent&&kind>0&&unit>17&&Math.abs(a-w/2)<w*.5&&Math.abs(b-h/2)<h*.5&&[...visible.values()].some(t=>Math.abs(i.x-t.x)<t.width*.48&&Math.abs(i.y-t.z)<t.width*.31))continue
 }
 const huge=!city&&i.width*unit>330
 // Use small, anchored labels at regional scale. Keep the point fixed
 // and try both sides before falling back to an unlabelled dot.
 const label=!city&&!hot&&i.id!=null&&unit>=.75&&unit<5.4
 el.classList.toggle('mapname',label)
 if(label){
  const width=18+i.name.length*(innerWidth<600?7:7.9)
  const sides=[0,5,7,8,9,13,14,18].includes(i.id)?[-1,1]:[1,-1]
  const side=sides.find(sign=>{
   const cx=a+sign*(width/2-3)
   return cx-width/2>=1&&cx+width/2<w&&!used.some(([u,v,r,t])=>Math.abs(cx-u)<(r+width)/2+1&&Math.abs(b-v)<(t+21)/2+1)
  })
  if(side){
   el.classList.toggle('toLeft',side===-1)
   el.classList.toggle('active',false);el.classList.toggle('dot',false)
   el.style.left=a+'px';el.style.top=b+'px';el.hidden=false
   used.push([a+side*(width/2-3),b,width,21])
   continue
  }
  el.classList.toggle('mapname',false)
 }
 const range=kind===1&&unit>=1.15&&unit<5.4&&/Mountains$|Mountains of Shadow|Emyn Muil|Morgai/.test(i.name)
 el.classList.toggle('ridge',range)
 const dot=!hot&&!city&&!area&&!range&&(label||unit<.75||huge||kind>0&&unit<3.6)
 const width=dot?23:Math.min(250,20+i.name.length*(area?11:8.7))
 const bh=dot?23:range?18:area?26:kind?43:62
 const cy=b+(area||dot||range?0:10)
 if(!hot&&used.some(([u,v,r,t])=>Math.abs(a-u)<(r+width)/2+4&&Math.abs(cy-v)<(t+bh)/2+3))continue
 if(!city&&huge&&panel.hidden&&!streetViews.has(i.id))continue
 if(!city&&huge&&unit>28&&!streetViews.has(i.id))continue
 el.style.left=a+'px';el.style.top=b+'px'
 el.classList.toggle('active',hot);el.classList.toggle('dot',dot)
 el.hidden=false;used.push([a,cy,width,bh])
 }
 if(!city&&enabled[5]&&unit<18){
 const route=era===2?ringRoute:eras[era][2].map(j=>positions[j])
 const pts=route.map(([a,b])=>new T.Vector3(a,height(a,b),b))
 let d='M'+new T.CatmullRomCurve3(pts).getPoints(Math.max(110,pts.length*6)).map(v=>project(v.x,v.z,v.y).join(',')).join(' L')
 path.innerHTML='<path d="'+d+'" stroke="#ffdb85" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="3 7" fill="none" style="filter:drop-shadow(0 1px 2px black)"/>'
 path.style.opacity=Math.min(1,(18-unit)/9)
 }else path.replaceChildren()
}
function resize(){
 renderer.setPixelRatio(Math.min(1.65,devicePixelRatio));renderer.setSize(innerWidth,innerHeight);refresh()
}
function pan(a,b){
 if(city){
  const u=a/unit,v=b/unit
  x+=u*Math.cos(yaw)+v*Math.sin(yaw)*Math.cos(tilt)
  z+=v*Math.cos(yaw)*Math.cos(tilt)-u*Math.sin(yaw)
  focus=clamp(focus-v*Math.sin(tilt),.9,100)
  return
 }
 b/=Math.cos(tilt)
 x+=(a*Math.cos(yaw)+b*Math.sin(yaw))/unit;z+=(b*Math.cos(yaw)-a*Math.sin(yaw))/unit
}
// Intersect once per gesture. Moving eye and pivot by the same ratio preserves
// the point under the pointer even on a tall spire or a close facade.
let pick=null
const ray=new T.Raycaster()
function pickCity(a,b){
 updateCamera()
 model.scene.updateMatrixWorld()
 ray.setFromCamera(new T.Vector2(2*a/innerWidth,-2*b/innerHeight),active.camera(lens))
 const hits=ray.intersectObjects(active.group.children.filter(n=>n.isMesh&&!n.userData.foliage),false)
 const target=hits[0]?.point
 if(target)return active.group.worldToLocal(target)
 return new T.Vector3(a/unit,-b/unit,0).applyQuaternion(lens.quaternion).add(new T.Vector3(x,focus,z))
}
function scale(k,a=0,b=0){
 travel=null
 if(cinematic){film.magnify(k);refresh();return}
 flight=null
 const next=clamp(zoom*k,city?(embedded(modelID)?.04:.55):1,city?(embedded(modelID)?110*Math.max(1,innerHeight/innerWidth):24):Math.max(150,160*zoom/unit))
 if(city&&embedded(modelID)){
  if(next<=outer){pullBack(next);return}
  if(next<inner){
   if(zoom>=inner){
    arrival.offsetYaw=Math.atan2(Math.sin(yaw-overview().yaw),Math.cos(yaw-overview().yaw))
    arrival.offsetTilt=tilt-overview().tilt
   }
   approach(next)
   unit=modelScale()*zoom;refresh();return
  }
  if(zoom<inner){approach(inner);unit=modelScale()*inner}
  if(next>zoom){
   if(!pick)pick=pickCity(a,b)
   const t=1-zoom/next
   x+=(pick.x-x)*t;focus+=(pick.y-focus)*t;z+=(pick.z-z)*t
  }else if(next<zoom){
   pick=null
   const t=clamp((1/next-1/zoom)/Math.max(1/inner-1/zoom,.01),0,1)
   x=T.MathUtils.lerp(x,0,t);z=T.MathUtils.lerp(z,overview().z,t);focus=T.MathUtils.lerp(focus,overview().focus,t)
  }
 }else pan(a*(1-zoom/next),b*(1-zoom/next))
 unit*=next/zoom;zoom=next
 if(!city&&k>1)for(const region of scenery){
  const site=towns[region.id],ratio=unit*region.scale/modelScale()
  if(!site.eras.includes(String(era)))continue
  if(ratio>=outer&&Math.hypot(x-site.x,z-site.y)<Math.min(15,region.scale*82)){
   selectScene(site.id);closePanel();engage(ratio);break
  }
 }
 if(!touches.size&&Math.abs(inertia)<.0006)pick=null
 refresh()
}
function wheel(e){
 travel=null
 if(Math.abs(inertia)<.003||Math.hypot(anchor[0]-e.clientX+innerWidth/2,anchor[1]-e.clientY+innerHeight/2)>32)pick=null
 e.preventDefault()
 flight=null;inertia=clamp(inertia-e.deltaY*(e.deltaMode===1?17:1)*.00165,-1.7,1.7);anchor=[e.clientX-innerWidth/2,e.clientY-innerHeight/2]
}
canvas.onwheel=pins.onwheel=wheel
let touches=new Map(),skip=false,inertia=0,anchor=[0,0]
function start(e){
 travel=null
 pick=null
 inertia=0
 flight=null
 if(!touches.size)skip=false
 e.target.dataset.start=e.clientX+','+e.clientY
 e.target.setPointerCapture(e.pointerId);touches.set(e.pointerId,e)
 if(touches.size>1)skip=true
}
function move(e){
 const old=touches.get(e.pointerId);if(!old)return
 let a=e.clientX-old.clientX,b=e.clientY-old.clientY
 if(e.target.dataset.start){const [sx,sy]=e.target.dataset.start.split(',');if(Math.hypot(sx-e.clientX,sy-e.clientY)>6)skip=true}
 if(touches.size===2){
 const other=[...touches.values()].find(t=>t!==old),dist=t=>Math.hypot(t.clientX-other.clientX,t.clientY-other.clientY)
 if(!city){
  const angle=t=>Math.atan2(t.clientY-other.clientY,t.clientX-other.clientX)
  const turn=angle(e)-angle(old)
  yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))
 }
 scale(dist(e)/Math.max(1,dist(old)),(old.clientX+other.clientX-innerWidth)/2,(old.clientY+other.clientY-innerHeight)/2)
 a/=2;b/=2
 }
 if(cinematic){
  if(touches.size===1&&e.buttons!==2&&!e.shiftKey)film.orbit(a,b)
  else film.pan(a,b)
 }else if(city?touches.size===1&&e.buttons!==2&&!e.shiftKey:e.buttons===2||e.shiftKey){yaw-=a*.008;tilt=clamp(tilt-b*.006,.01,city?1.51:.85)}
 else pan(-a,-b)
 touches.set(e.pointerId,e);refresh()
}
for(const surface of [canvas,pins]){
 surface.onpointerdown=start;surface.oncontextmenu=e=>e.preventDefault()
 surface.addEventListener('click',e=>{if(skip&&e.detail){e.preventDefault();e.stopPropagation()}},true)
}
window.addEventListener('pointermove',move)
for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>touches.delete(e.pointerId))
window.addEventListener('atlas-textures',()=>{
 for(const site of scenery)if(site.sun)site.sun.shadow.needsUpdate=true
 if(model)model.scene.traverse(object=>{
  if(object.isDirectionalLight)object.shadow.needsUpdate=true
 })
 refresh()
})
onresize=resize;onkeydown=e=>{if(e.key==='Escape'){if(city)leave();else closePanel();layers.hidden=true;results.replaceChildren()}}
resize();setEra(2)
function loop(time){
 if(flight)inertia=0
 if(Math.abs(inertia)>.0005){let step=inertia*.24;inertia-=step;scale(Math.exp(step),...anchor)}
 if(flight){
 const t=T.MathUtils.smoothstep(time-flight.now,0,flight.ms)
 const [a,b,k,r,l,f]=flight.to.map((v,i)=>T.MathUtils.lerp(flight.from[i],v,t))
 x=a;z=b;zoom=Math.exp(k);yaw=r;tilt=l;focus=f
 if(flight.arc&&t<1){
  const curve=Math.sin(Math.PI*t)
  focus+=flight.arc*curve
  tilt-=.47*curve
  zoom/=1+1.9*curve
 }
 if(t>=1){
  const descend=flight.journey
  ;[x,z,,yaw,tilt,focus]=flight.to;flight=null
  if(descend){engage(outer);travel={now:time,ms:matchMedia('(prefers-reduced-motion: reduce)').matches?1:1850}}
 }
 refresh()
 }
 if(travel){
  const t=T.MathUtils.smoothstep(time-travel.now,0,travel.ms)
  const start=travel.from||outer
  approach(start*(inner/start)**t)
  if(t===1)travel=null
  refresh()
 }
 if(dirty){dirty=false;render()}
 requestAnimationFrame(loop)
}
loop(performance.now())
// A shared link can change only the fragment of an already open atlas.
function openLocation(){
 if(city)leave()
 flight=null;travel=null;inertia=0;pick=null
 closePanel();results.replaceChildren();layers.hidden=true
 updateCamera()
 if(!location.hash){fly(768,512,1,true);return}
 let hash
 try{hash=decodeURIComponent(location.hash.slice(1))}catch{return}
 const parts=hash.split('/')
 if(parts[0]==='3d'||parts[1]==='zoom'){
  const direct=parts[0]==='3d'
  const name=clean((parts[direct?1:0]||'').replaceAll('-',' '))
  const place=towns.find(t=>clean(t.name.replaceAll('-',' '))===name)
  if(!place)return
  if(!place.eras.includes(String(era)))setEra(+place.eras[0])
  if(!direct&&embedded(place.id)){journey(place.id);return}
  enter(place.id)
  if(embedded(place.id)){
   const stop=parts[2]
   if(Object.hasOwn(stops(),stop))visitStop(stop,true)
   if(parts.at(-1)==='film')openFilm(currentView)
  }
  return
 }
 if(regionView(hash.toLowerCase())){
  if(era===3||hash.toLowerCase()==='mordor'&&era===0)setEra(2)
  return
 }
 const wanted=clean(hash.replaceAll('-',' '))
 const item=all.find(i=>clean(i.name.replaceAll('-',' '))===wanted)
 if(item){
  show(item,true)
  if(item.id!=null){
   panel.hidden=true
   if(embedded(item.id))journey(item.id)
   else flyTo(item,true)
  }
 }
}
window.addEventListener('hashchange',openLocation)
if(location.hash)openLocation()
