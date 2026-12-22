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
export function makeMediaBank(source){
 const arr=(Array.isArray(source)?source:[]).filter(m=>m&&paths(m.kind,m.fileKey)&&typeof m.caption==="string").slice(0,12),authorized=new Set(arr.map(m=>m.fileKey)),matches=new Map();
 let clean=()=>{};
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
  clean();if(!Object.hasOwn(DIR,kind))return;const circles=kind==="roundVideo",picks=arr.filter(x=>x.kind===kind).slice(0,circles?2:12),manual=!picks.length,slots=manual&&circles?[null,null]:picks,chosen=new Map(),thumbs=new Map();
  const label=kind==="voice"?"голосовое":"кружок";const box=elem("div","ws-media");box.dataset.ui="";
  let active=0,player=null,url=null,ended=false;
  const list=elem("div",circles?"ws-picks ws-circle-picks":"ws-picks");
  const note=elem("p","ws-caption");const instruction=elem("p","ws-muted",manual?"Выберите запись на устройстве. Ничего не загружается.":"Подключите папку экспорта один раз или выберите файл. Всё остаётся у вас.");
  const status=elem("p","ws-local-state");status.setAttribute("role","status");const stage=elem("div","ws-media-stage");
  const actions=elem("div","ws-buttons"),folder=elem("input"),single=elem("input");
  folder.type="file";folder.multiple=true;folder.setAttribute("webkitdirectory","");folder.hidden=true;single.type="file";single.multiple=!manual;single.hidden=true;single.accept=kind==="voice"?".ogg,audio/ogg,application/ogg":".mp4,video/mp4";const folderBtn=button("Подключить папку",()=>folder.click()),singleBtn=button(manual?(kind==="voice"?"Выбрать голосовое (.ogg)":"Выбрать кружок (.mp4)"):"Выбрать файл",()=>single.click());
  if(!manual&&"webkitdirectory" in folder)actions.append(folderBtn);actions.append(singleBtn);
  const releaseThumb=(i)=>{const old=thumbs.get(i);if(!old)return;old.el.removeAttribute("src");old.el.load();old.el.remove();URL.revokeObjectURL(old.url);thumbs.delete(i)};
  const slotFile=i=>manual?chosen.get(i):matches.get(picks[i]?.fileKey);
  function paintCircle(i){const btn=list.children[i];if(!btn)return;const face=btn.querySelector(".ws-circle-face"),blurb=btn.querySelector(".ws-circle-availability"),f=slotFile(i);if(!face||!blurb)return;blurb.textContent=f?"Готов к просмотру":manual?"Выберите свой файл":"Из архива";if(thumbs.get(i)?.file===f)return;releaseThumb(i);if(!f)return;
   const clip=elem("video","ws-circle-thumb");clip.muted=true;clip.defaultMuted=true;clip.setAttribute("muted","");clip.setAttribute("playsinline","");clip.playsInline=true;clip.preload="metadata";clip.disablePictureInPicture=true;clip.tabIndex=-1;clip.setAttribute("aria-hidden","true");const thumbURL=URL.createObjectURL(f);thumbs.set(i,{file:f,url:thumbURL,el:clip});clip.addEventListener("loadedmetadata",()=>{if(thumbs.get(i)?.el===clip&&Number.isFinite(clip.duration)&&clip.duration>.04)try{clip.currentTime=Math.min(.07,clip.duration/3)}catch{}});clip.src=thumbURL;face.append(clip);
  }
  const clear=()=>{if(player){player.pause();player.removeAttribute("src");player.load();player=null}if(url){URL.revokeObjectURL(url);url=null}stage.replaceChildren()};
  function selected(){
   if(ended)return;clear();const m=picks[active];note.textContent=manual?(circles?"Выбери один из двух кружков.":"Тут можно включить своё голосовое.") :m.caption.slice(0,160);status.textContent="";
   for(const [i,b] of [...list.children].entries()){b.setAttribute("aria-pressed",String(i===active));if(circles)paintCircle(i)}
   const f=slotFile(active);if(!f){if(manual&&circles)return;if(manual){const cover=elem("div","ws-manual-cover"),icon=elem("span","ws-manual-icon"),h=elem("b","",kind==="voice"?"Голос из архива":"Кружок из архива");cover.dataset.kind=kind;icon.setAttribute("aria-hidden","true");if(kind==="voice"){for(const height of [15,35,61,43,89,55,76,37,58,26,47,19]){const bar=elem("i");bar.style.height=height+"%";icon.append(bar)}}cover.append(icon,h);stage.append(cover)}else{const tip=elem("p","ws-file","Файл: "+m.fileKey.split("/").pop());tip.dir="auto";stage.append(tip)}return}
   const media=elem(kind==="voice"?"audio":"video","ws-local-player");
   media.preload="none";if(kind==="roundVideo"){media.muted=true;media.defaultMuted=true;media.setAttribute("muted","");media.playsInline=true;media.controls=false;media.disablePictureInPicture=true;media.setAttribute("playsinline","")}
   player=media;url=URL.createObjectURL(f);media.src=url;const stamp=elem("span","ws-time","0:00");
   const play=button("Слушать "+label,async()=>{try{if(!media.paused){media.pause();return}await media.play()}catch{status.textContent="Не удалось воспроизвести. Проверьте, поддерживает ли браузер формат файла."}});
   if(kind==="roundVideo")play.textContent="Смотреть кружок";
   const track=elem("input","ws-seek");track.type="range";track.min=0;track.max=1000;track.value=0;track.disabled=true;track.setAttribute("aria-label","Положение записи");
   track.addEventListener("input",()=>{if(Number.isFinite(media.duration)&&media.duration>0)media.currentTime=Number(track.value)/1000*media.duration});
   media.addEventListener("loadedmetadata",()=>{if(Number.isFinite(media.duration)&&media.duration>0){track.disabled=false;stamp.textContent="0:00 / "+time(media.duration)}});
   media.addEventListener("timeupdate",()=>{if(ended||media!==player)return;const max=media.duration;stamp.textContent=time(media.currentTime)+(Number.isFinite(max)?" / "+time(max):"");if(Number.isFinite(max)&&max>0){track.value=String(Math.round(1000*media.currentTime/max));track.disabled=false}});
   media.addEventListener("play",()=>{play.textContent="Пауза";box.dataset.playing="true"});
   media.addEventListener("pause",()=>{play.textContent=kind==="voice"?"Слушать голосовое":"Смотреть кружок";box.dataset.playing="false"});
   media.addEventListener("ended",()=>{play.textContent="Ещё раз";box.dataset.playing="false"});
   media.addEventListener("error",()=>{if(media===player&&!ended&&media.hasAttribute("src"))status.textContent="Не удалось проиграть выбранный файл в этом браузере."});
   const ctrls=elem("div","ws-player-buttons");ctrls.append(play);if(circles){const sound=button("Включить звук",()=>{media.muted=!media.muted;sound.textContent=media.muted?"Включить звук":"Выключить звук";sound.setAttribute("aria-pressed",String(!media.muted))});sound.classList.add("ws-sound");sound.setAttribute("aria-pressed","false");ctrls.append(sound)}ctrls.append(stamp,track);stage.append(media,ctrls);
  }
  const process=(input,bulk)=>{if(manual){if(bulk||input.files.length!==1)return;const f=input.files[0];input.value="";if(!validFile(f,kind)){status.textContent=kind==="voice"?"Нужен звуковой файл .ogg.":"Нужен видеофайл .mp4.";return}chosen.set(active,f);selected();status.textContent="Готово к просмотру.";return}const names=Array.from(input.files,x=>x.name);const c=ingest(input.files,bulk);if(!bulk&&c&&names.length===1){let idx=picks.findIndex(x=>x.fileKey.split("/")[1]===names[0]);if(idx>=0)active=idx}input.value="";selected();status.textContent=c?"Найдено подходящих файлов: "+c+".":"Нужного файла не найдено. Выберите папку нужного экспорта или конкретную запись."};
  folder.addEventListener("change",()=>process(folder,true));single.addEventListener("change",()=>process(single,false));
  for(const [i,m] of slots.entries()){if(circles){const n=String(i+1).padStart(2,"0"),b=button("",()=>{if(i!==active){active=i;selected()}});b.className="ws-circle-choice";b.setAttribute("aria-label","Выбрать кружок "+(i+1));const face=elem("span","ws-circle-face"),index=elem("span","ws-circle-no",n);face.append(index);const cap=elem("span","ws-circle-title",m?.date&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(m.date)?m.date.slice(8)+"."+m.date.slice(5,7):"Кружок "+n);b.append(face,cap,elem("small","ws-circle-availability",""));list.append(b)}else{const b=button((i+1)+" · "+(m?.date||label),()=>{active=i;selected()});list.append(b)}}
  if(slots.length>1)box.append(list);
  box.append(note,stage,instruction,actions,status);if(!manual)box.append(folder);box.append(single);parent.append(box);selected();
  clean=()=>{ended=true;clear();for(const i of [...thumbs.keys()])releaseThumb(i);chosen.clear();box.remove();clean=()=>{}};
 }
 return {mount,leave:()=>clean(),destroy:()=>{clean();matches.clear()},has:kind=>arr.some(x=>x.kind===kind)};
}
