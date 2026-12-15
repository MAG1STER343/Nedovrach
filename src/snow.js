import * as T from "three"

export function snow(canvas){
 const context=canvas.getContext('webgl2',{alpha:true,antialias:false, powerPreference:'low-power'})
 if(!context)return false
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.1,15)
 camera.position.z=6
 const geometry=new T.BufferGeometry()
 const xyz=new Float32Array(1600*3)
 const pos=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute("position",pos)
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{ratio:{value:1}},
  vertexShader:`uniform float ratio;
   varying float opacity;
   void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*p;
     gl_PointSize=ratio*21./-p.z;
     opacity=.22+.42*smoothstep(0.,1.,sin(position.x+position.y*.7));
   }`,
  fragmentShader:`varying float opacity;
   void main(){gl_FragColor=vec4(.88,.95,1.,opacity*(1.-smoothstep(.08,.5,length(gl_PointCoord-.5))));}`
 })
 const flakes=new T.Points(geometry,material)
 flakes.frustumCulled=false
 scene.add(flakes)
 let count=0,span=0,wind=0,frame,last=0
 const resize=new ResizeObserver(()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   const ratio=Math.min(devicePixelRatio,1.4,Math.sqrt(2200000/(w*h)))
   material.uniforms.ratio.value=ratio
   renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
   camera.aspect=w/h;camera.updateProjectionMatrix()
   span=9*camera.aspect+.8
   count=Math.min(1600,Math.max(230,Math.round(w*h/1050)))
   geometry.setDrawRange(0,count)
   for(let i=0;i<count*3;i+=3){
     xyz[i]=(Math.random()-.5)*span;xyz[i+1]=(Math.random()-.5)*9;xyz[i+2]=Math.random()*6-3
   }
   pos.needsUpdate=true
 })
 resize.observe(canvas)
 const pointer=e=>{wind=e.clientX/innerWidth-.5}
 window.addEventListener('pointermove',pointer,{passive:true})
 function draw(t){
   frame=requestAnimationFrame(draw)
   if(t-last<33)return
   const dt=Math.min(.065,(t-last)/1000);last=t
   wind*=.98
   camera.position.x+=(wind-camera.position.x)*dt
   for(let i=0;i<count*3;i+=3){
     xyz[i]+=dt*(Math.sin(i+t*.001)*.18+wind*.65)
     xyz[i+1]-=dt*(.34+(i%11)*.045)
     if(xyz[i+1]<-4.5){xyz[i+1]=4.5;xyz[i]=(Math.random()-.5)*span}
   }
   pos.needsUpdate=true;renderer.render(scene,camera)
 }
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 function resume(){
   cancelAnimationFrame(frame)
   if(!document.hidden&&!motion.matches)frame=requestAnimationFrame(draw)
 }
 document.addEventListener('visibilitychange',resume)
 motion.addEventListener('change',resume)
 resume()
 return true
}
