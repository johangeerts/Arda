import * as T from './three.module.js'

// A short, depth-aware ambient occlusion pass. It runs only when the camera or
// lighting changes and uses the same depth buffer as the visible geometry.
export class Atmosphere {
 constructor(){
  const target=this.target=new T.WebGLRenderTarget(1,1,{
   type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1),samples:0
  })
  this.size=new T.Vector2()
  this.world=new T.Scene()
  this.eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
  this.shader=new T.ShaderMaterial({
   depthTest:false,depthWrite:false,
   uniforms:{picture:{value:target.texture},zbuffer:{value:target.depthTexture},size:{value:this.size},lens:{value:new T.Vector4()}},
   vertexShader:`varying vec2 v;
   void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`uniform sampler2D picture,zbuffer;
   uniform vec2 size;
   uniform vec4 lens;
   varying vec2 v;
   vec3 readPoint(vec2 uv){
    float z=texture2D(zbuffer,uv).r;
    float d=lens.x*lens.y/(lens.y-z*(lens.y-lens.x));
    return vec3((2.*uv-1.)*lens.zw*d,-d);
   }
   void main(){
    vec3 color=texture2D(picture,v).rgb;
    vec3 p=readPoint(v);
    vec3 dx=dFdx(p),dy=dFdy(p);
    if(p.z > -340.){
     vec3 n=normalize(cross(dx,dy));
     float radius=clamp(-p.z*.033,.12,3.8);
     float pixels=clamp(radius*size.y/(-2.*p.z*lens.w),4.,72.);
     float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
     vec2 dir=vec2(cos(seed*6.283),sin(seed*6.283));
     float dark=0.;
     for(int i=0;i<16;i++){
      dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
      float f=(float(i)+.5)/16.;
      vec2 uv=v+dir*(1.3+f*f*pixels)/size;
      vec3 diff=readPoint(uv)-p;
      float dist=max(.00001,length(diff));
      float angle=max(0.,dot(diff,n)/dist-.085);
      dark+=angle*(1.-smoothstep(.0,1.56,dist/radius));
     }
     color*=1.-min(.54,dark*.124);
    }
    float light=dot(color,vec3(.21,.72,.07));
    color=mix(vec3(light),color,.885);
    color*=mix(vec3(.94,.99,1.07),vec3(1.035,1.,.959),smoothstep(.11,.81,light));
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
  })
  this.world.add(new T.Mesh(new T.PlaneGeometry(2,2),this.shader))
 }
 draw(renderer,scene,camera){
  renderer.getDrawingBufferSize(this.size)
  // Limit memory on high-density phones and large external displays.
  const scale=Math.min(1,Math.sqrt(2950000/(this.size.x*this.size.y)))
  this.size.multiplyScalar(scale).floor()
  this.target.setSize(this.size.x,this.size.y)
  const f=Math.tan(camera.fov*Math.PI/360)
  this.shader.uniforms.lens.value.set(camera.near,camera.far,f*camera.aspect,f)
  renderer.setRenderTarget(this.target)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  renderer.render(this.world,this.eye)
 }
 dispose(){this.target.dispose();this.shader.dispose();this.world.children[0].geometry.dispose()}
}
