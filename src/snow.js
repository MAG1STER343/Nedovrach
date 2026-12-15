import * as T from 'three'

const LIMIT=1000, MARGIN=28
const random=(min,max)=>min+Math.random()*(max-min)
function smooth(x){
  x=Math.max(0,Math.min(1,x))
  return x*x*(3-2*x)
}

// Signed distance to each visible, rounded glass surface, in CSS pixels.
function glassAt(x,y,panels){
  let nearest=12
  for(const p of panels){
    const dx=Math.abs(x-p.x)-p.w, dy=Math.abs(y-p.y)-p.h
    if(dx>=nearest||dy>=nearest)continue
    const a=dx+p.r,b=dy+p.r
    const d=a>0&&b>0?Math.sqrt(a*a+b*b)-p.r:Math.max(dx,dy)
    nearest=Math.min(nearest,d)
    if(nearest<=-8)return 1
  }
  return smooth((9-nearest)/17)
}

// The depth factor scales both the projected size and the terminal velocity.
function flake(w,h){
  const depth=Math.pow(Math.random(),1.8)
  const size=random(.8,1.35)*(1.4+depth*4.8)
  return {x:random(-MARGIN,w+MARGIN),y:random(-MARGIN,h+MARGIN),
    depth,size,phase:random(0,Math.PI*2),spin:random(-1.4,1.4),
    focus:smooth((depth-.7)/.3),speed:random(.74,1.22)*(23+depth*64),
    drift:random(.65,1.3),opacity:random(.5,.94)*(.72+.28*depth)}
}

function webgl(canvas,context,coords,styles){
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true})
  const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1,1,0,.1,10)
  camera.position.z=2
  const geometry=new T.BufferGeometry()
  const position=new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage)
  const style=new T.BufferAttribute(styles,4).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',position)
  geometry.setAttribute('style',style)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,
    uniforms:{ratio:{value:1}},
    vertexShader:`attribute vec4 style;
      uniform float ratio;
      varying vec3 shape;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=style.x*ratio;
        shape=style.yzw;
      }`,
    fragmentShader:`varying vec3 shape;
      void main(){
        vec2 uv=gl_PointCoord*2.-1.;
        float r2=dot(uv,uv);
        if(r2>1.)discard;
        float blur=shape.y;
        float angle=atan(uv.y,uv.x+.00001)+shape.z;
        float edge=.41+.08*cos(angle*6.)+.045*cos(angle*3.);
        float crystal=1.-smoothstep(edge-.18,edge+.15,sqrt(r2));
        float glow=exp(-4.8*r2);
        float intensity=mix(.82*crystal+.18*glow,glow,blur);
        gl_FragColor=vec4(.92,.965,1.,shape.x*intensity);
      }`
  })
  const points=new T.Points(geometry,material)
  points.frustumCulled=false
  scene.add(points)
  return {
    resize(w,h,ratio){
      camera.right=w;camera.top=h;camera.updateProjectionMatrix()
      material.uniforms.ratio.value=ratio
      renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
    },
    render(n){
      geometry.setDrawRange(0,n)
      position.needsUpdate=style.needsUpdate=true
      renderer.render(scene,camera)
    }
  }
}

// Reuse two pre-rendered sprites on WebViews without WebGL 2.
function flat(canvas,coords,styles){
  const ctx=canvas.getContext('2d')
  if(!ctx)return null
  const sprites=[false,true].map(soft=>{
    const tile=document.createElement('canvas')
    tile.width=tile.height=48
    const g=tile.getContext('2d'),gradient=g.createRadialGradient(24,24,0,24,24,24)
    gradient.addColorStop(0,'white')
    gradient.addColorStop(.4,soft?'#ecf6ff70':'#ecf6ffbc')
    gradient.addColorStop(.65,soft?'#ecf6ff20':'#ecf6ff08')
    gradient.addColorStop(1,'#ecf6ff00')
    g.fillStyle=gradient;g.fillRect(0,0,48,48)
    return tile
  })
  let width,height
  return {
    resize(w,h,ratio){
      width=w;height=h;canvas.width=w*ratio;canvas.height=h*ratio
      ctx.setTransform(ratio,0,0,ratio,0,0)
    },
    render(n){
      ctx.clearRect(0,0,width,height)
      for(let i=0;i<n;i++){
        const k=i*4,s=styles[k]
        ctx.globalAlpha=styles[k+1]
        ctx.drawImage(sprites[Number(styles[k+2]>.5)],coords[i*3]-s/2,height-coords[i*3+1]-s/2,s,s)
      }
    }
  }
}

export function snow(canvas){
  const coords=new Float32Array(LIMIT*3),styles=new Float32Array(LIMIT*4)
  const context=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'})
  const display=context?webgl(canvas,context,coords,styles):flat(canvas,coords,styles)
  if(!display)return false
  const flakes=[]
  let w=0,h=0,panels=[],dirty=true,clock=0,last=0,frame,wind=0
  const invalidate=()=>{dirty=true}
  const resize=new ResizeObserver(invalidate)
  const surfaces='header,nav,.hero,.panel,.welcome'
  function track(){
    resize.disconnect()
    resize.observe(canvas)
    document.querySelectorAll(surfaces).forEach(node=>resize.observe(node))
    invalidate()
  }
  const changes=new MutationObserver(track)
  for(const root of document.querySelectorAll('main,header'))changes.observe(root,{childList:true})
  track()
  window.addEventListener('scroll',invalidate,{passive:true})
  window.addEventListener('resize',invalidate,{passive:true})
  window.addEventListener('pointermove',e=>{wind=e.clientX/innerWidth-.5},{passive:true})
  function measure(){
    dirty=false
    const width=canvas.clientWidth,height=canvas.clientHeight
    if(!width||!height)return
    if(width!==w||height!==h){
      for(const f of flakes){f.x*=width/w;f.y*=height/h}
      w=width;h=height
      display.resize(w,h,Math.min(devicePixelRatio,1.65,Math.sqrt(2400000/(w*h))))
      const n=Math.min(context?LIMIT:450,Math.max(120,Math.round(w*h/1750)))
      while(flakes.length<n)flakes.push(flake(w,h))
      flakes.length=n
    }
    panels=[]
    for(const node of document.querySelectorAll(surfaces)){
      const box=node.getBoundingClientRect()
      if(!box.width||!box.height||box.bottom<0||box.top>h)continue
      const r=parseFloat(getComputedStyle(node).borderTopLeftRadius)||0
      panels.push({x:box.left+box.width/2,y:box.top+box.height/2,w:box.width/2,h:box.height/2,r})
    }
  }
  function draw(t){
    frame=requestAnimationFrame(draw)
    if(t-last<32&&!dirty)return
    if(dirty)measure()
    if(!w)return
    const dt=Math.min(.066,(t-last)/1000)
    last=t;clock+=dt;wind*=Math.exp(-dt*1.7)
    const gust=6+Math.sin(clock*.53)*8+Math.sin(clock*.21)*11+wind*28
    for(let i=0;i<flakes.length;i++){
      const f=flakes[i],angle=f.phase+clock*f.spin
      const sway=Math.sin(f.phase+clock*f.drift+f.y*.003)
      f.x+=dt*(gust+11*sway+4*Math.sin(angle*1.4))*(.45+f.depth)
      f.y+=dt*f.speed*(1+.065*Math.cos(angle*2))
      if(f.y>h+MARGIN){f.y=-MARGIN;f.x=random(-MARGIN,w+MARGIN)}
      if(f.x>w+MARGIN)f.x=-MARGIN
      if(f.x<-MARGIN)f.x=w+MARGIN
      const glass=glassAt(f.x,f.y,panels)
      const blur=f.focus+(1-f.focus)*glass
      const tumble=.86+.14*Math.cos(angle*2)
      const k=4*i
      coords[3*i]=f.x;coords[3*i+1]=h-f.y
      styles[k]=f.size*tumble*(2.1+f.focus*1.65)+glass*(4+f.size*.65)
      styles[k+1]=f.opacity*(1-.58*f.focus)*(1-.74*glass)*tumble
      styles[k+2]=blur
      styles[k+3]=angle
    }
    display.render(flakes.length)
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  function resume(){
    cancelAnimationFrame(frame)
    if(!document.hidden&&!motion.matches){invalidate();frame=requestAnimationFrame(draw)}
  }
  document.addEventListener('visibilitychange',resume)
  motion.addEventListener('change',resume)
  resume()
  return true
}
