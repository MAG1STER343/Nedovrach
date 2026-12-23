// Local playback only. No network/storage APIs and no automatic playback.
const DIR={voice:"voice_messages",roundVideo:"round_video_messages"};
const AUDIO=/\.ogg$/i,VIDEO=/\.mp4$/i;
const validFile=(f,kind)=>{if(!f||f.size<=0||!(kind==="voice"?AUDIO:VIDEO).test(f.name))return false;const mime=String(f.type||"").split(";")[0].toLowerCase().trim();return !mime||mime==="application/octet-stream"||(kind==="voice"?["audio/ogg","audio/opus","application/ogg"]:["video/mp4","application/mp4"]).includes(mime)};
const paths=(kind,key)=>{
 if(typeof key!=="string"||!Object.hasOwn(DIR,kind)||key.length>260||/[:\\?#%\u0000-\u001f]/.test(key))return false;
 const shape=kind==="voice"?/^voice_messages\/audio_[1-9]\d{0,4}@\d{2}-\d{2}-\d{4}_\d{2}-\d{2}-\d{2}\.ogg$/:/^round_video_messages\/video(?: \([1-9]\d{0,4}\))?\.mp4$/;if(!shape.test(key))return false;const pieces=key.split("/");return pieces.length===2&&pieces[0]===DIR[kind]&&pieces[1]!==""&&!pieces[1].startsWith(".")&&!(pieces[1].includes(".."))&&(kind==="voice"?AUDIO:VIDEO).test(pieces[1]);
};
const elem=(tag,cls,txt)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const button=(s,fn)=>{const b=elem("button","ws-pill",s);b.type="button";b.addEventListener("click",fn);return b};
const time=n=>Number.isFinite(n)&&n>=0?Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0"):"0:00";
// Only Files explicitly chosen on this device are passed here. Frames stay in memory.
function stillFrame(file,face,onResult){
 let stopped=false,finished=false,timeoutId=0;const v=elem("video");let u;
 const release=()=>{clearTimeout(timeoutId);v.onloadedmetadata=v.onloadeddata=v.onseeked=v.onerror=null;v.removeAttribute("src");try{v.load()}catch{}if(u){URL.revokeObjectURL(u);u=null}};
 const finish=ok=>{if(stopped||finished)return;finished=true;release();onResult(ok)};
 const draw=()=>{
   if(stopped||finished||!v.videoWidth||!v.videoHeight||v.readyState<2)return false;
   try{const c=elem("canvas","ws-circle-thumb");c.setAttribute("aria-hidden","true");c.width=c.height=224;
    const s=Math.min(v.videoWidth,v.videoHeight);const ctx=c.getContext("2d",{alpha:false});if(!ctx)return false;
    ctx.drawImage(v,(v.videoWidth-s)/2,(v.videoHeight-s)/2,s,s,0,0,c.width,c.height);face.append(c);finish(true);return true;
   }catch{return false}
 };
 let sought=false;
 v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute("muted","");v.setAttribute("playsinline","");v.disablePictureInPicture=true;v.preload="auto";
 v.onloadedmetadata=()=>{if(stopped||finished)return;const t=Number.isFinite(v.duration)?Math.min(.045,v.duration/4):0;
   if(t>0){try{v.currentTime=t;sought=true}catch{}}};
 v.onloadeddata=()=>{if(!sought||!v.seeking)draw()};v.onseeked=draw;v.onerror=()=>finish(false);
 timeoutId=setTimeout(()=>{if(!draw())finish(false)},8000);
 try{u=URL.createObjectURL(file);v.src=u;v.load()}catch{finish(false)}
 return ()=>{stopped=true;if(!finished)release();const c=face.querySelector("canvas.ws-circle-thumb");if(c){c.width=c.height=0;c.remove()}};
}
// Pointer Events for both fingers and mice. The transform belongs to this small
// local canvas only; page zoom and the story's swipe navigation stay unchanged.
function makeCloud(list,intro){
 const wrap=elem("div","ws-cloud-wrap"),view=elem("div","ws-circle-cloud"),mark=elem("span","ws-cloud-brand","NVR / КАДРОТЕКА"),
   tools=elem("div","ws-cloud-toolbar"),help=elem("span","ws-cloud-hint","Потяни · сведи или разведи пальцы"),
   plus=button("+",()=>zoom(1.2)),minus=button("−",()=>zoom(1/1.2)),home=button("Сброс",()=>reset());
 wrap.dataset.ui="";view.dataset.ui="";view.tabIndex=0;view.setAttribute("role","group");
 view.setAttribute("aria-label","Облако кружков. Стрелки двигают, плюс и минус меняют масштаб, Home возвращает к центру.");
 const plane=elem("div","ws-cloud-plane"),axis=elem("div","ws-cloud-axis"),rimBack=elem("span","ws-cloud-rim ws-rim-back"),rimFront=elem("span","ws-cloud-rim ws-rim-front");
 for(const r of [rimBack,rimFront])r.setAttribute("aria-hidden","true");list.classList.add("ws-cloud-drum");axis.append(rimBack,list,rimFront);plane.append(axis);
 mark.setAttribute("aria-hidden","true");
 for(const [b,label] of [[plus,"Приблизить кружки"],[minus,"Отдалить кружки"],[home,"Вернуть кружки в центр"]]){b.setAttribute("aria-label",label);b.classList.add("ws-cloud-tool")}
 tools.setAttribute("role","group");tools.setAttribute("aria-label","Масштаб и положение кружков");tools.append(minus,plus,home);
 const legend=elem("div","ws-cloud-caption");legend.append(help,tools);view.append(mark,plane);wrap.append(view,legend);
 const motion=matchMedia("(prefers-reduced-motion: reduce)");let spin=null,spinTimer=0,spinRaf=0,closed=false;
 view.dataset.intro=intro&&!motion.matches&&typeof axis.animate==="function"?"running":"done";
 const settle=()=>{if(view.dataset.intro!=="running")return;view.dataset.intro="done";if(spinRaf){cancelAnimationFrame(spinRaf);spinRaf=0}
  clearTimeout(spinTimer);if(spin){const a=spin;spin=null;a.onfinish=null;a.cancel()}
  if(!closed)view.dispatchEvent(new CustomEvent("nvr:cloud-settled",{bubbles:true}))};
 const motionChange=()=>{if(motion.matches)settle()};
 motion.addEventListener?.("change",motionChange);wrap.addEventListener("pointerdown",settle,true);wrap.addEventListener("focusin",settle,true);
 wrap.addEventListener("wheel",settle,{capture:true,passive:true});wrap.addEventListener("keydown",settle,true);wrap.addEventListener("click",settle,true);
 if(view.dataset.intro==="running")spinRaf=requestAnimationFrame(()=>{spinRaf=0;if(!view.isConnected||closed)return settle();
   spin=axis.animate([{transform:"rotateX(-8deg) rotateY(-620deg)"},{transform:"rotateX(-8deg) rotateY(0deg)"}],{duration:2000,easing:"cubic-bezier(.15,.69,.19,1)",fill:"none"});
   spin.onfinish=settle;spinTimer=setTimeout(settle,2130)});
 const pts=new Map();let scale=1,x=0,y=0,frame=0,ignoreClick=false,held=false,one=null,two=null;
 const bound=(v,a,b)=>Math.max(a,Math.min(v,b));
 const point=e=>({x:e.clientX,y:e.clientY});
 const mid=(p,q)=>({x:(p.x+q.x)/2,y:(p.y+q.y)/2});const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
 const center=()=>{let b=view.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}};
 const snap=()=>{const p=[...pts.values()];if(p.length>=2){two={c:mid(...p.slice(0,2)),d:Math.max(1,dist(...p.slice(0,2))),s:scale,x,y};one=null}else if(p.length===1){one={p:p[0],x,y};two=null}else{one=two=null}};
 const project=()=>{const cx=(view.clientWidth||300)*.45,cy=(view.clientHeight||145)*.42;x=bound(x,-cx,cx);y=bound(y,-cy,cy);
   plane.style.transform="translate(-50%,-50%) translate("+x.toFixed(2)+"px,"+y.toFixed(2)+"px) scale("+scale.toFixed(3)+")";
   view.dataset.zoom=scale.toFixed(2);minus.disabled=scale<=.752;plus.disabled=scale>=2.398;home.disabled=Math.abs(x)+Math.abs(y)<1&&Math.abs(scale-1)<.01;};
 const refresh=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;project()})};
 function reset(){x=y=0;scale=1;project();snap()}
 function zoom(f,p=center()){const c=center(),z=bound(scale*f,.75,2.4),ratio=z/scale;x=p.x-c.x-(p.x-c.x-x)*ratio;y=p.y-c.y-(p.y-c.y-y)*ratio;scale=z;project();snap()}
 view.addEventListener("pointerdown",e=>{if(e.button!==0||pts.size>=2)return;e.stopPropagation();if(!pts.size){ignoreClick=false;held=false}
   pts.set(e.pointerId,point(e));if(pts.size===2)held=ignoreClick=true;
   // Keeping capture on the tapped button preserves its native keyboard & click semantics.
   const cap=e.target.closest?.(".ws-circle-choice")||view;try{cap.setPointerCapture(e.pointerId)}catch{}snap()});
 view.addEventListener("pointermove",e=>{if(!pts.has(e.pointerId))return;e.stopPropagation();pts.set(e.pointerId,point(e));const a=[...pts.values()];
   if(a.length>=2&&two){const m=mid(a[0],a[1]),c=center(),z=bound(two.s*dist(a[0],a[1])/two.d,.75,2.4);x=m.x-c.x-(two.c.x-c.x-two.x)*z/two.s;y=m.y-c.y-(two.c.y-c.y-two.y)*z/two.s;scale=z;held=ignoreClick=true}
   else if(one&&a[0]){const dx=a[0].x-one.p.x,dy=a[0].y-one.p.y;if(!held&&Math.hypot(dx,dy)<6)return;x=one.x+dx;y=one.y+dy;held=ignoreClick=true}
   view.classList.toggle("is-panning",held);refresh()});
 const end=e=>{if(!pts.has(e.pointerId))return;e.stopPropagation();if(e.type==="pointercancel")ignoreClick=true;pts.delete(e.pointerId);if(frame){cancelAnimationFrame(frame);frame=0;project()}snap();if(!pts.size){view.classList.remove("is-panning");held=false}};
 for(const type of ["pointerup","pointercancel","lostpointercapture"])view.addEventListener(type,end);
 view.addEventListener("click",e=>{if(ignoreClick&&e.detail>0){e.preventDefault();e.stopImmediatePropagation()}},true);
 view.addEventListener("click",e=>e.stopPropagation());
 view.addEventListener("wheel",e=>{e.preventDefault();e.stopPropagation();zoom(Math.exp(-bound(e.deltaY,-150,150)*.0024),point(e))},{passive:false});
 view.addEventListener("keydown",e=>{const key=e.key;if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","=","+","-","_"].includes(key))return;
   e.preventDefault();e.stopPropagation();if(key==="Home")return reset();if(key==="="||key==="+")return zoom(1.2);if(key==="-"||key==="_")return zoom(1/1.2);
   if(key==="ArrowLeft")x-=20;if(key==="ArrowRight")x+=20;if(key==="ArrowUp")y-=16;if(key==="ArrowDown")y+=16;project()});
 project();return {wrap,dispose:()=>{closed=true;settle();motion.removeEventListener?.("change",motionChange);if(frame)cancelAnimationFrame(frame);pts.clear();view.classList.remove("is-panning")}};
}

export function makeMediaBank(source){
 const arr=(Array.isArray(source)?source:[]).filter(m=>m&&paths(m.kind,m.fileKey)&&typeof m.caption==="string").slice(0,12),authorized=new Set(arr.map(m=>m.fileKey)),matches=new Map();
 const manualFiles={voice:new Map(),roundVideo:new Map()};let cloudSeen=false,clean=()=>{};
 function ingest(files,bulk){
  const fresh=new Map(),ambiguous=new Set();
  for(const f of files||[]){
   if(!f||f.size<=0)continue;
   let key=null;const rel=f.webkitRelativePath||"";
   if(bulk){const segs=rel.split("/");if(segs.length!==3||segs.some(x=>!x||x==="."||x===".."))continue;key=segs.slice(-2).join("/")}
   else {const candidates=Array.from(authorized).filter(k=>k.split("/")[1]===f.name);if(candidates.length===1)key=candidates[0]}
   if(!key||!authorized.has(key))continue;const m=arr.find(v=>v.fileKey===key);if(!validFile(f,m.kind))continue;
   if(fresh.has(key))ambiguous.add(key);else fresh.set(key,f);
  }
  for(const k of ambiguous){fresh.delete(k);matches.delete(k)}
  for(const [k,f] of fresh)matches.set(k,f);
  return fresh.size;
 }
 function mount(parent,kind){
  clean();if(!Object.hasOwn(DIR,kind))return;const circles=kind==="roundVideo",picks=arr.filter(x=>x.kind===kind).slice(0,circles?2:12),manual=!picks.length,slots=manual&&circles?[null,null]:picks,chosen=manualFiles[kind],thumbs=new Map();
  const label=kind==="voice"?"голосовое":"кружок";const box=elem("div","ws-media");box.dataset.ui="";
  let active=0,player=null,url=null,ended=false;
  const list=elem("div",circles?"ws-picks ws-circle-picks":"ws-picks");
  const cloud=circles?makeCloud(list,!cloudSeen):null;if(circles)cloudSeen=true;let togglePlay=()=>{};
  const note=elem("p","ws-caption");const instruction=elem("p","ws-muted",manual?"Файл останется на устройстве.":"Выбери папку экспорта или файл. Всё останется на устройстве.");
  const status=elem("p","ws-local-state");status.setAttribute("role","status");const stage=elem("div","ws-media-stage");
  const actions=elem("div","ws-buttons"),folder=elem("input"),single=elem("input");
  folder.type="file";folder.multiple=true;folder.setAttribute("webkitdirectory","");folder.hidden=true;single.type="file";single.multiple=!manual;single.hidden=true;single.accept=kind==="voice"?".ogg,audio/ogg,application/ogg":".mp4,video/mp4";const folderBtn=button("Подключить папку",()=>folder.click()),singleBtn=button(manual?(kind==="voice"?"Выбрать голосовое (.ogg)":"Выбрать кружок (.mp4)"):"Выбрать файл",()=>single.click());
  if(!manual&&"webkitdirectory" in folder)actions.append(folderBtn);actions.append(singleBtn);
  const releaseThumb=i=>{const old=thumbs.get(i);if(old){old.stop();thumbs.delete(i)}};
  const slotFile=i=>manual?chosen.get(i):matches.get(picks[i]?.fileKey);
  function paintCircle(i){
    const btn=list.children[i];if(!btn)return;const face=btn.querySelector(".ws-circle-face"),blurb=btn.querySelector(".ws-circle-availability"),f=slotFile(i);
    const old=thumbs.get(i);if(old?.file===f&&f)return;releaseThumb(i);face.dataset.frame="empty";
    blurb.textContent=f?"Первый кадр…":manual?"Выбери файл":"Нужен файл";
    if(!f)return;
    const record={file:f,stop:()=>{}};thumbs.set(i,record);
    record.stop=stillFrame(f,face,ok=>{if(ended||thumbs.get(i)!==record)return;face.dataset.frame=ok?"ready":"unsupported";blurb.textContent=ok?"Смотреть":"Без превью"});
  }
  const clear=()=>{togglePlay=()=>{};box.dataset.playing="false";if(player){const old=player;player=null;old.pause();old.removeAttribute("src");old.load();old.remove()}if(url){URL.revokeObjectURL(url);url=null}stage.replaceChildren()};
  function selected(){
   if(ended)return;clear();const m=picks[active];note.textContent=manual?(circles?"Коснись кружка, чтобы выбрать свою запись.":"Тут можно включить своё голосовое.") :m.caption.slice(0,160);status.textContent="";
   for(const [i,b] of [...list.children].entries()){b.setAttribute("aria-pressed",String(i===active));if(circles)paintCircle(i)}
   const f=slotFile(active);if(!f){if(circles)return;if(manual){const cover=elem("div","ws-manual-cover"),icon=elem("span","ws-manual-icon"),h=elem("b","",kind==="voice"?"Голос из архива":"Кружок из архива");cover.dataset.kind=kind;icon.setAttribute("aria-hidden","true");if(kind==="voice"){for(const height of [15,35,61,43,89,55,76,37,58,26,47,19]){const bar=elem("i");bar.style.height=height+"%";icon.append(bar)}}cover.append(icon,h);stage.append(cover)}else{const tip=elem("p","ws-file","Файл: "+m.fileKey.split("/").pop());tip.dir="auto";stage.append(tip)}return}
   const media=elem(kind==="voice"?"audio":"video","ws-local-player");
   media.preload="none";if(kind==="roundVideo"){media.muted=true;media.defaultMuted=true;media.setAttribute("muted","");media.playsInline=true;media.controls=false;media.disablePictureInPicture=true;media.setAttribute("playsinline","")}
   player=media;url=URL.createObjectURL(f);media.src=url;const stamp=elem("span","ws-time","0:00");
   const play=button("Слушать "+label,async()=>{try{if(!media.paused){media.pause();return}await media.play()}catch{status.textContent="Не удалось воспроизвести. Проверьте, поддерживает ли браузер формат файла."}});
   if(circles){play.textContent="Смотреть кружок";togglePlay=()=>play.click();media.tabIndex=-1;media.setAttribute("aria-hidden","true");media.classList.add("ws-circle-live")}
   const track=elem("input","ws-seek");track.type="range";track.min=0;track.max=1000;track.value=0;track.disabled=true;track.setAttribute("aria-label","Положение записи");
   track.addEventListener("input",()=>{if(Number.isFinite(media.duration)&&media.duration>0)media.currentTime=Number(track.value)/1000*media.duration});
   media.addEventListener("loadedmetadata",()=>{if(Number.isFinite(media.duration)&&media.duration>0){track.disabled=false;stamp.textContent="0:00 / "+time(media.duration)}});
   media.addEventListener("timeupdate",()=>{if(ended||media!==player)return;const max=media.duration;stamp.textContent=time(media.currentTime)+(Number.isFinite(max)?" / "+time(max):"");if(Number.isFinite(max)&&max>0){track.value=String(Math.round(1000*media.currentTime/max));track.disabled=false}});
   media.addEventListener("play",()=>{if(player!==media||ended)return;play.textContent="Пауза";box.dataset.playing="true"});
   media.addEventListener("pause",()=>{if(player!==media||ended)return;play.textContent=kind==="voice"?"Слушать голосовое":"Смотреть кружок";box.dataset.playing="false"});
   media.addEventListener("ended",()=>{if(player!==media||ended)return;play.textContent="Ещё раз";box.dataset.playing="false"});
   media.addEventListener("error",()=>{if(media===player&&!ended&&media.hasAttribute("src"))status.textContent="Не удалось проиграть выбранный файл в этом браузере."});
   const ctrls=elem("div","ws-player-buttons");ctrls.append(play);if(circles){const sound=button("Включить звук",()=>{media.muted=!media.muted;sound.textContent=media.muted?"Включить звук":"Выключить звук";sound.setAttribute("aria-pressed",String(!media.muted))});sound.classList.add("ws-sound");sound.setAttribute("aria-pressed","false");ctrls.append(sound)}ctrls.append(stamp,track);if(circles){list.children[active]?.querySelector(".ws-circle-face")?.append(media);stage.append(ctrls)}else stage.append(media,ctrls);
  }
  const process=(input,bulk)=>{if(manual){if(bulk||input.files.length!==1)return;const f=input.files[0];input.value="";if(!validFile(f,kind)){status.textContent=kind==="voice"?"Нужен звуковой файл .ogg.":"Нужен видеофайл .mp4.";return}chosen.set(active,f);selected();status.textContent="Готово к просмотру.";return}const names=Array.from(input.files,x=>x.name);const c=ingest(input.files,bulk);if(!bulk&&c&&names.length===1){let idx=picks.findIndex(x=>x.fileKey.split("/")[1]===names[0]);if(idx>=0)active=idx}input.value="";selected();status.textContent=c?"Найдено подходящих файлов: "+c+".":"Нужного файла не найдено. Выберите папку нужного экспорта или конкретную запись."};
  folder.addEventListener("change",()=>process(folder,true));single.addEventListener("change",()=>process(single,false));
  for(const [i,m] of slots.entries()){if(circles){const n=String(i+1).padStart(2,"0"),b=button("",()=>{if(i!==active){active=i;selected()}if(slotFile(i))togglePlay();else single.click()});b.className="ws-circle-choice";b.setAttribute("aria-label","Выбрать кружок "+(i+1));const face=elem("span","ws-circle-face"),index=elem("span","ws-circle-no",n);face.append(index);const cap=elem("span","ws-circle-title",m?.date&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(m.date)?m.date.slice(8)+"."+m.date.slice(5,7):"Кружок "+n);b.append(face,cap,elem("small","ws-circle-availability",""));list.append(b)}else{const b=button((i+1)+" · "+(m?.date||label),()=>{active=i;selected()});list.append(b)}}
  if(circles)box.append(cloud.wrap);else if(slots.length>1)box.append(list);
  box.append(note,stage,instruction,actions,status);if(!manual)box.append(folder);box.append(single);parent.append(box);selected();
  clean=()=>{ended=true;clear();for(const i of [...thumbs.keys()])releaseThumb(i);cloud?.dispose();box.remove();clean=()=>{}};
 }
 return {mount,leave:()=>clean(),destroy:()=>{clean();matches.clear();manualFiles.voice.clear();manualFiles.roundVideo.clear()},has:kind=>arr.some(x=>x.kind===kind)};
}
