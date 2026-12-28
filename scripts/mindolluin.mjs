// Rebuild the centimetre height cache after changing the analytical surface.
// Run with node scripts/mindolluin.mjs.
import {writeFileSync} from 'node:fs'
import {Scene} from '../three.module.js'
import {landscape} from '../craft.js'
const scene=new Scene()
landscape(scene,8,false,false,false)
const position=scene.children[0].geometry.attributes.position
const data=new DataView(new ArrayBuffer(position.count*2))
for(let i=0;i<position.count;i++){
 const h=Math.round(position.getY(i)*100)
 if(!Number.isFinite(h)||Math.abs(h)>32767)throw Error('Invalid terrain altitude')
 data.setInt16(i*2,h,true)
}
writeFileSync(new URL('../minas-cinema/mindolluin.bin',import.meta.url),new Uint8Array(data.buffer))
