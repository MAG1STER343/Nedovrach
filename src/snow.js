import * as T from "three";
export function snow(hero){
 const canvas=hero.querySelector("canvas");
 const context=canvas.getContext("webgl2",{alpha:true,antialias:false});
 if(!context)return ()=>{};
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.1,15);
 camera.position.z=6;
 const geometry=new T.BufferGeometry(),xyz=new Float32Array(1100*3);
 for(let i=0;i<xyz.length;i+=3){
   xyz[i]=(Math.random()-.5)*30;xyz[i+1]=(Math.random()-.5)*8;xyz[i+2]=Math.random()*6-3;
 }
 const pos=new T.BufferAttribute(xyz,3);
 geometry.setAttribute("position",pos);
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:`void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=20./-p.z;}`,
 fragmentShader:`void main(){gl_FragColor=vec4(.91,.98,1.,.83*(1.-smoothstep(.12,.5,length(gl_PointCoord-.5))));}`});
 scene.add(new T.Points(geometry,material));
 const resize=new ResizeObserver(()=>{camera.aspect=hero.clientWidth/hero.clientHeight;camera.updateProjectionMatrix();renderer.setSize(hero.clientWidth,hero.clientHeight,false)});
 resize.observe(hero);
 let wind=0,frame,last=0,visible=false;
 hero.onpointermove=e=>wind=(e.clientX-hero.getBoundingClientRect().left)/hero.clientWidth-.5;
 hero.onpointerleave=()=>wind=0;
 function draw(t){
  frame=requestAnimationFrame(draw);
  if(t-last<33)return;
  const dt=Math.min(.06,(t-last)/1000);last=t;
  camera.position.x+=(wind-camera.position.x)*dt*2;
  for(let i=0;i<xyz.length;i+=3){
    xyz[i]+=dt*(Math.sin(i+t*.001)*.23+wind*.8);
    xyz[i+1]-=dt*(.4+(i%7)*.08);
    if(xyz[i+1]<-4){xyz[i+1]=4;xyz[i]=(Math.random()-.5)*30}
  }
  pos.needsUpdate=true;renderer.render(scene,camera)
 }
 function resume(){cancelAnimationFrame(frame);if(visible&&!document.hidden)frame=requestAnimationFrame(draw)}
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()});
 observer.observe(hero);document.addEventListener("visibilitychange",resume);
 return ()=>{cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",resume);observer.disconnect();resize.disconnect();geometry.dispose();material.dispose();renderer.dispose()}
}
