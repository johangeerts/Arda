const canvas=document.querySelector('canvas')
if(canvas.getContext('webgl2',{antialias:true,alpha:true}))await import('./atlas.js')
else await import('./flat.js')
