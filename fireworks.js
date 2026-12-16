export function startFireworks(){
 if(document.getElementById('fireworks'))return
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 if(!ctx)return
 canvas.id='fireworks'
 canvas.setAttribute('aria-hidden','true')
 document.body.prepend(canvas)
 let width,height,raf,last=0,next=0,side=1
 const shells=[]
 function size(){
   const scale=Math.min(1.4,devicePixelRatio)
   width=innerWidth;height=innerHeight
   canvas.width=width*scale;canvas.height=height*scale
   ctx.setTransform(scale,0,0,scale,0,0)
   ctx.globalCompositeOperation='lighter'
 }
 function launch(now){
   const colors=['#ffbd62','#ffd7a2','#ffa0ac','#88c9ff']
   const color=colors[Math.floor(Math.random()*colors.length)]
   const x=width*(side>0 ? .04 : .96),y=height*(.12+Math.random()*.55)
   const radius=Math.min(205,width*.34)
   const rays=Array.from({length:78},()=>{
     const angle=Math.random()*Math.PI*2,distance=radius*Math.sqrt(Math.random())
     return {dx:Math.cos(angle)*distance,dy:Math.sin(angle)*distance,life:1.15+Math.random()*1.3}
   })
   shells.push({x,y,rays,color,start:now})
   side=-side
 }
 function draw(now){
   raf=requestAnimationFrame(draw)
   if(now-last<32)return
   last=now
   ctx.clearRect(0,0,width,height)
   if(now>=next){launch(now);next=now+1600+Math.random()*1000}
   for(const {x,y,color,start,rays} of shells){
     const t=(now-start)/1000-.62
     ctx.strokeStyle=ctx.fillStyle=color
     if(t<0){
       const top=y+t*t*height
       ctx.globalAlpha=.85
       ctx.fillRect(x,top,2,4)
       ctx.globalAlpha=.34
       ctx.fillRect(x,top+4,1,32)
       continue
     }
     const spread=1-Math.exp(-t*2.75)
     const tail=Math.exp(-t*2.75)*.35
     for(const ray of rays){
       if(t>ray.life)continue
       const u=x+ray.dx*spread,v=y+ray.dy*spread+26*t*t
       ctx.globalAlpha=(1-t/ray.life)*.8
       ctx.beginPath()
       ctx.moveTo(u,v)
       ctx.lineTo(u-ray.dx*tail,v-ray.dy*tail-6*t)
       ctx.stroke()
       ctx.fillRect(u,v,2,2)
     }
   }
   if(shells.length&&now-shells[0].start>3200)shells.shift()
 }
 function resume(){
   cancelAnimationFrame(raf)
   if(!document.hidden)raf=requestAnimationFrame(draw)
 }
 size()
 resume()
 window.addEventListener('resize',size)
 document.addEventListener('visibilitychange',resume)
 document.addEventListener('stop-fireworks',()=>{
   cancelAnimationFrame(raf)
   canvas.remove()
   window.removeEventListener('resize',size)
   document.removeEventListener('visibilitychange',resume)
 },{once:true})
}
