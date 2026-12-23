import {makeMediaBank} from "./year-media.js?v=3";
const N=n=>Number.isSafeInteger(n)&&n>=0,nf=new Intl.NumberFormat("ru-RU"),num=n=>N(n)?nf.format(n):"—",cmp=(a,b)=>b.messages-a.messages;
const E=(tag,cl,txt)=>{const n=document.createElement(tag);if(cl)n.className=cl;if(txt!==undefined)n.textContent=txt;return n},txt=(v,len=240)=>typeof v==="string"?v.trim().slice(0,len):"";
const B=(name,cl,act)=>{const n=E("button",cl,name);n.type="button";n.onclick=act;return n};
const date=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))?new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(s+"T12:00:00Z")):"";
const months="Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь".split(" "),week=["Пн","Вт","Ср","Чт","Пт","Сб","Вс"],fullWeek=["Понедельник","Вторник","Среда","Четверг","Пятница","Суббота","Воскресенье"];
const goodArr=(x,max=36)=>Array.isArray(x)?x.filter(v=>v&&typeof v==="object").slice(0,max):[];
const names={text:"Переписка",voice:"Голос",video:"Видео",photo:"Фото",file:"Материалы"};
const ACC=new Set(["teal","iris","coral","amber","blue","rose"]);
const S=(tag,attrs)=>{const n=document.createElementNS("http://www.w3.org/2000/svg",tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));return n};
function art(type){
 const svg=S("svg",{viewBox:"0 0 600 500","aria-hidden":"true",focusable:"false",class:"ws-art-svg"}),g=S("g",{"fill":"none",stroke:"currentColor"});
 if(type==="shell"){
 const vinyl=S("g",{transform:"translate(305 245) rotate(-17) scale(1 .87)"});vinyl.append(S("circle",{cx:0,cy:0,r:190,fill:"var(--record)",stroke:"var(--accent)","stroke-width":2}));for(let r=63;r<186;r+=6)vinyl.append(S("circle",{cx:0,cy:0,r,stroke:"var(--groove)","stroke-width":r%3?1.4:1,opacity:.45}));for(const [rot,size] of [[20,2.8],[198,1.4]]){for(let r=74;r<181;r+=8)vinyl.append(S("path",{d:"M"+r+" 0 a"+r+" "+r+" 0 0 1 "+(-r*.5)+" "+(r*.866),transform:"rotate("+rot+")",stroke:"var(--glint)","stroke-width":size,fill:"none",opacity:.66}))}vinyl.append(S("circle",{r:64,fill:"var(--label)",stroke:"var(--record)","stroke-width":3}),S("circle",{r:16,fill:"var(--record)",stroke:"var(--glint)","stroke-width":2}));g.append(vinyl)
 }else if(type==="disc"){
  for(let t=0;t<24;t++){const k=.22+t*.031,pts=[];for(let j=0;j<=145;j++){
   const a=2*Math.PI*j/145,r=type==="shell"?1+.17*Math.cos(3*a+k*1.9)+.08*Math.sin(5*a):1+.025*Math.cos(6*a);
   const x=Math.cos(a)*245*k*r,y=Math.sin(a)*166*k*r,rot=type==="shell"?-.45:-.25;pts.push((j?"L":"M")+(302+x*Math.cos(rot)-y*Math.sin(rot)).toFixed(1)+" "+(250+x*Math.sin(rot)+y*Math.cos(rot)).toFixed(1));}
   g.append(S("path",{d:pts.join("")+"Z","stroke-width":t%5===0?3:1.35,opacity:.4+t*.018}))}
 }else if(type==="wave"){
  for(let t=0;t<43;t++){const x=33+t*12.8,h=28+167*Math.abs(Math.sin(t*.51)*Math.cos(t*.079-.7))*(.55+.45*Math.sin(t*.115+.2)**2);g.append(S("path",{d:"M"+x+" "+(245-h)+"v"+(2*h),"stroke-width":6+(t%4), "stroke-linecap":"round",opacity:.4+.6*Math.abs(Math.cos(t*.09))}))}
 }else if(type==="tiles"){
  for(let y=0;y<8;y++)for(let x=0;x<10;x++)if((x*7+y*11)%5!==0)g.append(S("rect",{x:30+x*55+(y%2)*14,y:28+y*57,width:30+(x+y)%3*6,height:30+(x+y)%3*6,rx:(x+y)%4===0?18:3,transform:"rotate(-9 300 250)","stroke-width":2,opacity:.17+.68*((x*3+y*13)%9)/8,fill:(x+y)%5===0?"currentColor":"none"}));
 }else if(type==="stars"){
  const pts=[[74,271],[150,112],[276,150],[361,69],[484,146],[529,296],[392,392],[252,361],[123,405],[320,272],[215,244]];
  for(const [i,j] of [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,0],[2,9],[9,5],[10,0],[7,9],[10,2]])g.append(S("path",{d:"M"+pts[i].join(" ")+"L"+pts[j].join(" "),"stroke-width":1.3,opacity:.67}));
  pts.forEach(([x,y],i)=>{g.append(S("circle",{cx:x,cy:y,r:10+i%4*3,"stroke-width":1.5,opacity:.45}),S("circle",{cx:x,cy:y,r:3+i%4,fill:"currentColor"}))})
 }else{
  for(let i=0;i<17;i++){const x=65+i*11,y=88+i*6;g.append(S("path",{d:"M"+x+" "+y+" Q"+(x+105)+" "+(y+165)+" "+(x+258)+" "+(y+49)+" Q"+(x+310)+" "+(y+220)+" "+(x+92)+" "+(y+237)+" Q"+(x+14)+" "+(y+190)+" "+x+" "+y+"Z","stroke-width":i%4===0?3:1.3,opacity:.33+i*.034}))}
 }
 svg.append(g);return svg
}
function giant(parent,n,label){
 if(!N(n))return;const x=E("div","ws-figure"),b=E("strong","ws-metric",num(n));b.dataset.count=n;x.append(b,E("span","ws-unit",label));parent.append(x)
}
function pairs(parent,entries){const box=E("div","ws-pairs");for(const [k,v] of entries){if(!N(v))continue;const row=E("div","");row.append(E("b","",num(v)),E("span","",k));box.append(row)}if(box.children.length)parent.append(box)}
function note(p,s){if(s)p.append(E("p","ws-note",s))}
function mountChart(parent,rows,colors=false){
 const graph=E("div","ws-chart");graph.dataset.ui="";if(!rows.length)return;const top=Math.max(1,...rows.map(x=>x.n)),detail=E("p","ws-chart-read");
 detail.setAttribute("aria-live","polite");const buttons=[];
 const select=i=>{buttons.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));detail.textContent=rows[i].name+" · "+num(rows[i].n)+" сообщ."};
 rows.forEach((r,i)=>{const b=B("","ws-chart-col",()=>select(i)),rail=E("span","ws-chart-rail"),fill=E("i","ws-chart-fill");b.setAttribute("aria-label",r.name+": "+num(r.n));fill.style.height=(r.n?Math.max(3,100*r.n/top):1)+"%";rail.append(fill);b.append(rail,E("small","",r.short));buttons.push(b);graph.append(b)});
 select(rows.findIndex(r=>r.n===Math.max(...rows.map(i=>i.n))));parent.append(graph,detail);
}
function bars(p,ar){
 const list=E("ol","ws-bars"),max=Math.max(1,...ar.map(v=>v.messages));for(const item of ar){const row=E("li",""),line=E("div","ws-bar-caption");line.append(E("span","",txt(item.label,90)),E("b","",num(item.messages)));const bg=E("div","ws-bar-track"),fill=E("i","");fill.style.width=Math.max(.8,100*item.messages/max)+"%";bg.append(fill);row.append(line,bg);list.append(row)}p.append(list);
}
function safeRosterLabel(person,i){
 const v=typeof person?.displayName==="string"?person.displayName:"";if(/^@[A-Za-z][A-Za-z0-9_]{3,31}$/.test(v))return v;
 if(/^Участник №(?:0[1-9]|[1-5][0-9]|6[0-4])$/.test(v))return v;return "Участник №"+String(i+1).padStart(2,"0")
}
function avatars(p,people){
 const wall=E("div","ws-people"),ctrl=E("div","ws-card-controls");ctrl.dataset.ui="";let page=0;const step=8,total=Math.ceil(people.length/step),mode=E("span","ws-card-index");
 const prev=B("←","ws-square",()=>{page--;draw()}),next=B("→","ws-square",()=>{page++;draw()});prev.setAttribute("aria-label","Предыдущие авторы");next.setAttribute("aria-label","Следующие авторы");
 const icons=["✳","◕","✦","⊹","♢","◎","◐","✺"];
 function draw(){wall.replaceChildren();for(const [i,u] of people.slice(page*step,(page+1)*step).entries()){const j=page*step+i,cell=E("div","ws-person"),dot=E("span","ws-avatar a-"+(ACC.has(u.accent)?u.accent:"teal"),icons[j%icons.length]);dot.setAttribute("aria-hidden","true");cell.append(dot,E("span","ws-name",safeRosterLabel(u,j)));wall.append(cell)}
 mode.textContent=(page+1)+" / "+total;prev.disabled=page===0;next.disabled=page===total-1}draw();p.append(wall);ctrl.append(prev,mode,next);if(total>1)p.append(ctrl)
}
// A two-second kinetic index: public illustrations, report text stays only in its real card.
function journalReel(box,items,navigate,current){
 const still=matchMedia("(prefers-reduced-motion: reduce)");let tray=null,animation=null,settled=false,down=null;
 const finish=()=>{settled=true;animation?.cancel();animation=null;tray?.remove();tray=null;box.dataset.spinning="false"};
 box.dataset.ui="";box.dataset.spinning="false";box.setAttribute("aria-label","Записки: листай влево или вправо");box.tabIndex=0;
 const stop=()=>{if(!settled)finish()};
 const choose=(dir)=>{stop();const i=(current()+dir+items.length)%items.length;navigate(i)};
 box.addEventListener("pointerdown",e=>{stop();if(e.isPrimary&&e.button===0&&!e.target?.closest?.("button,summary,details,a,input"))down=[e.pointerId,e.clientX,e.clientY]});
 box.addEventListener("pointerup",e=>{if(!down||e.pointerId!==down[0])return;const dx=e.clientX-down[1],dy=e.clientY-down[2];down=null;if(Math.abs(dx)>33&&Math.abs(dx)>Math.abs(dy)*1.3){e.stopPropagation();choose(dx<0?1:-1)}});
 box.addEventListener("pointercancel",()=>{down=null});box.addEventListener("wheel",e=>{if(!settled)stop()},{passive:true});
 box.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();e.stopPropagation();choose(e.key==="ArrowRight"?1:-1)}});
 box.addEventListener("click",stop);if(items.length<2||still.matches||document.hidden){finish();return}
 tray=E("div","ws-journal-viewport");tray.setAttribute("aria-hidden","true");const rotor=E("div","ws-journal-rotor"),count=Math.min(8,Math.max(4,items.length));
 for(let k=0;k<count;k++){const data=items[k%items.length],frame=E("div","ws-journal-frame"),im=E("img","");im.alt="";im.draggable=false;im.src=data.src;frame.append(im,E("small","","КАДР "+String(k%items.length+1).padStart(2,"0")));frame.style.setProperty("--a",(k/count*360)+"deg");rotor.append(frame)}
 tray.append(rotor);box.append(tray);box.dataset.spinning="true";
 if(typeof rotor.animate!=="function"){finish();return}
 animation=rotor.animate([{transform:"rotateX(-8deg) rotateY(-620deg)"},{transform:"rotateX(-4deg) rotateY(-138deg)",offset:.48},{transform:"rotateX(0deg) rotateY(0deg)"}],{duration:2000,easing:"cubic-bezier(.15,.55,.16,1)",fill:"both"});
 animation.onfinish=finish;animation.oncancel=()=>{if(!settled)finish()};const watch=()=>{if(still.matches)finish()};still.addEventListener?.("change",watch);return ()=>{still.removeEventListener?.("change",watch);finish()};
}


function stories(p,hs){
 let n=0;const box=E("div","ws-anecdote");box.dataset.ui="";const item=E("div","ws-card-body"),ctrl=E("div","ws-card-controls"),prev=B("←","ws-square",()=>{n--;draw()}),next=B("→","ws-square",()=>{n++;draw()}),idx=E("span","ws-card-index");
 prev.setAttribute("aria-label","Предыдущая заметка");next.setAttribute("aria-label","Следующая заметка");
 const images=["september-desk","science-lab","november-prep","winter-campus"];
 function illustrated(z,i){const title=txt(z.title,130).toLowerCase(),m=String(z.date||"").slice(5,7);if(/зач[её]т|экзамен|модул|подготов|контрольн/.test(title))return 2;if(/учебник|сентябр|старт|расписан/.test(title))return 0;if(/зим|декабр|снег|каникул/.test(title))return 3;if(/лаборат|хими|анатом|физик|биолог|микроскоп|реактив/.test(title))return 1;if(z.kind==="photo")return 1;if(z.kind==="voice"&&m==="12")return 3;if(m==="12")return 3;if(m==="11")return 2;if(m==="10")return 1;if(m==="08"||m==="09")return 0;return [0,1,2,3][i%4]}

 function draw(){const z=hs[n],paint=E("figure","ws-episode-art"),img=E("img",""),print=E("span","ws-print-no","КАДР "+String(n+1).padStart(2,"0")),copy=E("div","ws-episode-copy");img.alt="";img.width=360;img.height=360;img.decoding="async";img.src=new URL("./wrapped-art/"+images[illustrated(z,n)]+".webp",import.meta.url).href;img.addEventListener("error",()=>{img.hidden=true});paint.append(img,print);
 const description=txt(z.body,510),match=description.match(/^(.{20,150}?[.!?])(?:\s+|$)/u),excerpt=match?match[1]:description;
 copy.append(E("span","ws-meta",[Object.hasOwn(names,z.kind)?names[z.kind]:"Записка",date(z.date)].filter(Boolean).join("  /  ")),E("h3","",txt(z.title,130)),E("p","",excerpt));
 if(excerpt.length<description.length){const more=E("details","ws-episode-more");more.dataset.ui="";more.append(E("summary","","Ещё немного"),E("p","",description.slice(excerpt.length).trim()));copy.append(more)}
 item.replaceChildren(paint,copy);idx.textContent=(n+1)+" / "+hs.length;prev.disabled=n===0;next.disabled=n===hs.length-1}

 ctrl.append(prev,idx,next);box.append(item);if(hs.length>1)box.append(ctrl);p.append(box);draw();
 return journalReel(box,hs.map((z,i)=>({src:new URL("./wrapped-art/"+images[illustrated(z,i)]+".webp",import.meta.url).href})),i=>{n=i;draw()},()=>n)
}
function build(data,bank){
 const t=data.totals,y=data.year,m=goodArr(data.months,12).filter(v=>typeof v.month==="string"&&v.month.startsWith(y+"-")&&/^\d{4}-(0[1-9]|1[0-2])$/.test(v.month)&&N(v.messages)).sort((a,b)=>a.month.localeCompare(b.month)),
 w=goodArr(data.dayOfWeek,7).filter(v=>v.weekday>=1&&v.weekday<=7&&N(v.messages)).sort((a,b)=>a.weekday-b.weekday),themes=goodArr(data.themes).filter(v=>txt(v.label)&&N(v.messages)&&v.messages).sort(cmp),
 people=goodArr(data.participants,64).map(v=>data.presentationVersion===2?v:{accent:v.accent}), hs=goodArr(data.highlights,30).filter(v=>txt(v.title)&&txt(v.body)),c=data.coverage||{},sc=[];
 const put=(palette,art,tag,title,lead,body)=>sc.push({palette,art,tag,title,lead,body});
 const when=[date(data.period.from),date(data.period.to)].filter(Boolean).join(" — ");
 const span=(Date.parse(data.period.to)-Date.parse(data.period.from))/864e5+1,quiet=N(span)&&N(t.activeDays)&&t.activeDays<=span?span-t.activeDays:null;
 put("jade","shell","30-я группа","Наш чат. Наш "+y+".","Листай, тут все свои.",p=>{p.append(E("p","ws-date",when+" "+y));if(data.partial)note(p,"Пока не весь архив.")});
 put("sun","tiles","01 / ПЕРЕПИСКА","Слово за слово.","Вот это мы наговорили.",p=>{giant(p,t.messages,"сообщений");pairs(p,[["дней на связи",t.activeDays]])});
 if(m.length)put("lilac","fold","02 / МЕСЯЦЫ","Когда чат разогнался?","Ткни в месяц и сравни.",p=>mountChart(p,m.map(v=>{const name=months[Number(v.month.slice(5))-1];return {name,short:name.slice(0,3),n:v.messages}})));
 if(w.length)put("night","stars","03 / НЕДЕЛЯ","Какой день был громче?","",p=>mountChart(p,w.map(v=>({name:fullWeek[v.weekday-1],short:week[v.weekday-1],n:v.messages}))));
 if(themes.length)put("rose","fold","04 / РАЗГОВОРЫ","А говорили мы вот о чём.","Знакомые темы, да?",p=>bars(p,themes.slice(0,5)));
 if(people.length)put("sky","stars","05 / СВОИ","А вот и мы.","Кто писал в чат: "+num(people.length)+". Без ника? Тогда просто номер.",p=>avatars(p,people));
 if(hs.length)put("paper","shell","06 / МОМЕНТЫ","Помнишь это?","Листай записки.",p=>stories(p,hs));
 if(N(t.voiceNotes))put("flame","wave","07 / В ЭФИРЕ","Я быстро, голосом.","",p=>{giant(p,t.voiceNotes,"голосовых");bank.mount(p,"voice")});
 if(N(t.roundVideos))put("ice","disc","08 / КИНО","Лови кружок.","",p=>{giant(p,t.roundVideos,"кружков в чате");bank.mount(p,"roundVideo")});
 if(N(t.photos)||N(t.videos))put("oxide","tiles","09 / ПЛЁНКА","Что у нас в галерее?","",p=>pairs(p,[["фотографий",t.photos],["видео",t.videos],["других вложений",t.files]]));
 if(N(quiet))put("carbon","wave","10 / ТИХИЙ РЕЖИМ",quiet?"Чат тоже отдыхал.":"Без выходных.","",p=>{giant(p,quiet,"дней без сообщений");note(p,when)});
 put("jade","shell","30-я группа","Всё, до завтра!","Наш "+y+" в чате.",p=>{const miss=Object.values(c.missingMedia||{}).filter(N).reduce((n,a)=>n+a,0);p.append(E("p","ws-endmark","ЕЩЁ ОДИН ГОД ВМЕСТЕ  ✳"));note(p,"Смотрели переписку за "+when+(miss?". В архив не попало файлов: "+num(miss)+".":"."))});
 return sc;
}
export function mountStory(dialog,content,data,onClose){
 const bank=makeMediaBank(data.mediaMoments),sc=build(data,bank);let leaveBody=null,introWait=0,celebrated=false,at=0,destroyed=false,raf=0,down=null,skipClickUntil=0;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)"),deck=E("div","ws-deck"),head=E("div","ws-head"),progress=E("div","ws-progress");progress.setAttribute("aria-label","Главы выпуска");progress.setAttribute("role","group");
 const brand=E("span","ws-brand","NVR  /  ЧАТ НА ПОВТОРЕ"),position=E("span","ws-position"),scene=E("div","ws-stage"),foot=E("div","ws-foot"),help=E("span","ws-gesture","Свайп или касание по краю"),close=B("×","ws-close",onClose),toggle=B("","ws-clock",clockToggle);toggle.append(E("i",""));toggle.firstChild.setAttribute("aria-hidden","true");
 // The decorative layer never receives a copy of the report, media or currently rendered DOM.
 const field=E("div","ws-glass-field"),light=E("i","ws-glass-light"),lens=E("div","ws-glass-lens"),emblem=E("img","ws-glass-emblem"),ribbon=E("i","ws-glass-ribbon"),sweep=E("div","ws-glass-sweep"),mark=E("img","ws-brand-mark");
 const logoURL=new URL("./logo.svg",import.meta.url).href;emblem.src=logoURL;emblem.alt="";mark.alt="";mark.src=logoURL;mark.decoding="async";emblem.decoding="async";emblem.draggable=false;mark.draggable=false;brand.prepend(mark);
 field.setAttribute("aria-hidden","true");sweep.setAttribute("aria-hidden","true");const coin=E("div","ws-metal"),facet=E("span","ws-metal-face"),reflection=E("i","ws-metal-glint");facet.append(reflection);coin.append(emblem,facet);lens.append(ribbon,coin);field.append(light,lens);
 // CSS backgrounds move independently: no copying of participant data, text, frame pixels or clips.
 const orbitA=E("i","ws-float-ball b1"),orbitB=E("i","ws-float-ball b2"),orbitC=E("i","ws-float-ball b3");
 field.append(orbitA,orbitB,orbitC);
 let morph=null,echo=null;
 const stopMorph=()=>{morph?.cancel();morph=null;echo?.remove();echo=null};
 function reveal(sheet,previous,corner){
  stopMorph();if(reduced.matches||document.hidden||typeof sheet.animate!=="function")return;
  const tl=corner==="tl",sign=tl?-1:1,origin=tl?"7% 8%":"93% 92%";
  // Keep the actual outgoing content single-instance. Its decorative empty outline lingers
  // for a beat, never non-selected photos, videos or focusable/inert copies of a chapter.
  if(previous){const box=scene.getBoundingClientRect();const ghost=E("i","ws-echo");ghost.setAttribute("aria-hidden","true");ghost.style.cssText="left:"+(previous.x-box.x)+"px;top:"+(previous.y-box.y+scene.scrollTop)+"px;width:"+previous.width+"px;height:"+previous.height+"px;border-radius:"+previous.radius+";background:"+previous.tint+";transform-origin:"+(tl?"93% 92%":"7% 8%");scene.prepend(ghost);echo=ghost;const fading=ghost.animate([{opacity:.42,transform:"scale(1)"},{opacity:0,transform:"translate3d("+(-sign*12)+"px,"+(-sign*7)+"px,0) scale(.93)"}],{duration:340,easing:"cubic-bezier(.36,.03,.35,1)"});fading.onfinish=()=>{ghost.remove();if(echo===ghost)echo=null}}
  sheet.style.transformOrigin=origin;
  // Only the entering card is blurred, only for the first ~230 ms; the background and
  // media stage do not use fullscreen blur, and the layer is released after settling.
  const amt=innerWidth<600?4:6;
  morph=sheet.animate([{opacity:.06,transform:"translate3d("+(sign*46)+"px,"+(sign*35)+"px,0) scale(.79,.81)",filter:"blur("+amt+"px)",offset:0},{opacity:.84,transform:"translate3d("+(sign*7)+"px,"+(sign*5)+"px,0) scale(.965,.97)",filter:"blur(1px)",offset:.45},{opacity:1,transform:"translate3d(0,0,0) scale(1.002)",filter:"blur(0px)",offset:.82},{opacity:1,transform:"none",filter:"none",offset:1}],{duration:previous?720:780,easing:"cubic-bezier(.19,.67,.24,1)",fill:"none"});
  morph.onfinish=()=>{morph=null};
 }
 // Logical five-second clock. Visibility, playback, native pickers, a held pointer and
 // an open text detail suspend actual elapsed time (not only the visual fill).
 const dwell=5000,pauses=new Set(),heldPointers=new Set();let userPaused=reduced.matches,elapsed=0,since=null,timeout=0,fillMotion=null,activeFill=null,hasScene=false,focusTimer=0,scrollTimer=0,lastKeys=false;
 function freeze(){if(since!==null){elapsed=Math.min(dwell,elapsed+performance.now()-since);since=null}clearTimeout(timeout);timeout=0;if(fillMotion){fillMotion.pause();fillMotion.currentTime=elapsed}}
 function runClock(){
  freeze();if(!hasScene||destroyed)return;
  const last=at===sc.length-1,locked=userPaused||pauses.size>0||document.hidden||last;
  deck.dataset.clock=last?"end":locked?"paused":"playing";toggle.hidden=last;
  if(toggle.hidden&&document.activeElement===toggle)close.focus({preventScroll:true});
  toggle.setAttribute("aria-pressed",String(userPaused||pauses.has("inspecting")));toggle.setAttribute("aria-label",userPaused||pauses.has("inspecting")?"Продолжить автолистание":"Приостановить автолистание");toggle.title=toggle.getAttribute("aria-label");
  if(activeFill&&!fillMotion)activeFill.style.transform="scaleX("+(last||reduced.matches?1:elapsed/dwell)+")";
  if(last){if(fillMotion){fillMotion.currentTime=dwell;fillMotion.pause()}return}
  if(!locked){since=performance.now();if(fillMotion)fillMotion.play();const current=at;timeout=setTimeout(()=>{if(!destroyed&&at===current)go(at+1,"auto")},Math.max(1,dwell-elapsed))}
 }
 function hold(k,yes){const has=pauses.has(k);if(has===yes)return;if(yes)pauses.add(k);else pauses.delete(k);runClock()}
 function resetClock(fill){freeze();elapsed=0;fillMotion?.cancel();fillMotion=null;if(activeFill)activeFill.style.removeProperty("transform");activeFill=fill;hasScene=true;
  if(typeof fill?.animate==="function"&&!reduced.matches){fillMotion=fill.animate([{transform:"scaleX(0)"},{transform:"scaleX(1)"}],{duration:dwell,easing:"linear",fill:"both"});fillMotion.pause();fillMotion.currentTime=0}
  if(fill&&reduced.matches)fill.style.transform="scaleX(1)";runClock();if(reduced.matches&&fill)fill.style.transform="scaleX(1)"
 }
 function clockToggle(){if(pauses.delete("inspecting")){freeze();elapsed=0;userPaused=false}else userPaused=!userPaused;runClock()}
 function onPreferences(){if(reduced.matches){userPaused=true;stopMorph();fillMotion?.cancel();fillMotion=null;if(activeFill)activeFill.style.transform="scaleX(1)"}if(hasScene)runClock();quiet()}
 function quiet(){const player=dialog.querySelector(".ws-local-player");const playing=Boolean(player&&!player.paused&&!player.ended);deck.dataset.rest=document.hidden?"true":"false";deck.dataset.playing=String(playing);hold("playing",playing);runClock();if(document.hidden)stopMorph()}
 function pointerOn(e){heldPointers.add(e.pointerId);hold("touch",true);lastKeys=false}
 function pointerOff(e){heldPointers.delete(e.pointerId);hold("touch",heldPointers.size>0)}
 function detailsState(){hold("details",Boolean(scene.querySelector("details[open]")))}
 const interact=e=>{if(e.target?.closest?.(".ws-cloud-wrap,.ws-anecdote")){hold("intro",false);hold("inspecting",true)}};
 const finishIntro=()=>hold("intro",false);
 const pickerOn=e=>{if(e.target?.matches?.("input[type=file]"))hold("picker",true)},pickerOff=e=>{if(e.target?.matches?.("input[type=file]"))hold("picker",false)};
 const refocus=()=>{clearTimeout(focusTimer);focusTimer=setTimeout(()=>{if(!document.hidden){hold("picker",false);quiet()}},420)};
 const visibility=()=>{if(document.hidden){heldPointers.clear();hold("touch",false)}quiet()};
 const kbState=e=>{if(e.key==="Tab")lastKeys=true},focusState=()=>queueMicrotask(()=>{if(!destroyed)hold("focus",lastKeys&&!!document.activeElement?.closest?.(".ws-stage [data-ui]"))});
 const scrollEnd=()=>{if(!heldPointers.size)return;hold("scroll",true);clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>hold("scroll",false),360)};
 const mediaQuiet=()=>queueMicrotask(()=>{if(!destroyed)quiet()});const events=[
  [document,"visibilitychange",visibility],[window,"focus",refocus],[dialog,"nvr:cloud-settled",finishIntro],[dialog,"pointerdown",interact,true],[dialog,"wheel",interact,true],[dialog,"pointerdown",pointerOn,true],[window,"pointerup",pointerOff,true],[window,"pointercancel",pointerOff,true],[dialog,"click",pickerOn,true],[dialog,"change",pickerOff,true],[dialog,"cancel",pickerOff,true],[dialog,"toggle",detailsState,true],[dialog,"keydown",kbState,true],[dialog,"focusin",focusState],[dialog,"focusout",focusState],[scene,"scroll",scrollEnd]];
 for(const ev of ["play","pause","ended","emptied"])events.push([dialog,ev,mediaQuiet,true]);
 for(const [el,ev,fn,cap] of events)el.addEventListener(ev,fn,cap);reduced.addEventListener?.("change",onPreferences);


 close.setAttribute("aria-label","Закрыть итоги года");head.append(brand,position,toggle,close);foot.append(help);deck.append(field,progress,head,scene,foot);content.replaceChildren(deck);dialog.classList.add("ws-live");
 const dots=sc.map((s,i)=>{const b=B("","ws-seg",()=>go(i));b.setAttribute("aria-label","Глава "+(i+1)+": "+s.title);const fill=E("i","ws-fill");fill.setAttribute("aria-hidden","true");b.append(fill);progress.append(b);return b});
 function go(i,via="manual"){
  if(destroyed||i<0||i>=sc.length)return;cancelAnimationFrame(raf);const oldSheet=scene.querySelector(".ws-glass-sheet"),rect=oldSheet?.getBoundingClientRect(),previous=rect?{x:rect.x,y:rect.y,width:rect.width,height:rect.height,radius:getComputedStyle(oldSheet).borderRadius,tint:getComputedStyle(deck).getPropertyValue("--bg").trim()}:null;freeze();hasScene=false;if(typeof leaveBody==="function")leaveBody();leaveBody=null;clearTimeout(introWait);for(const k of ["intro","inspecting","playing","details","picker","focus","scroll"])pauses.delete(k);bank.leave();deck.dataset.playing="false";deck.dataset.rest=document.hidden?"true":"false";const prevAt=at;at=i;const s=sc[i];
  deck.dataset.corner=(i%2===0)!==(i<prevAt)?"tl":"br";deck.dataset.lastNav=via;deck.dataset.theme=s.palette;deck.dataset.motif=s.art;deck.dataset.direction=i<prevAt?"back":"forward";const bk=E("div","ws-art");bk.setAttribute("aria-hidden","true");bk.append(art(s.art));
  const page=E("section","ws-page");page.tabIndex=-1;page.setAttribute("aria-label","Глава "+(i+1)+". "+s.title);const tag=E("div","ws-eyeline");tag.append(E("span","ws-dot"),E("span","",s.tag));
  const heading=E("h2","ws-title",s.title);const special=s.tag.startsWith("01 /");
  if(special){heading.replaceChildren(E("span","ws-word-one","Слово"),document.createTextNode(" "),E("span","ws-word-two","за слово."));heading.setAttribute("aria-label",s.title)}const lead=E("p","ws-lead",s.lead),body=E("div","ws-body");
  if(s.body)leaveBody=s.body(body);let beatsUI=[],stops=[];
  if(special&&N(data.totals.messages)){const count=data.totals.messages;stops=[0,...[500,1200,2500].filter(n=>n<count),count];
    const cues=E("div","ws-cues");cues.setAttribute("aria-hidden","true");beatsUI=stops.slice(1).map((mark,j)=>{const tick=E("span","ws-cue");tick.append(E("i",""),E("b","",num(mark)));if(reduced.matches)tick.dataset.on="yes";cues.append(tick);return tick});
    if(String(count).length>5)page.classList.add("ws-counter-wide");body.append(cues)}
  const sheet=E("div","ws-glass-sheet");sheet.append(tag,heading);if(s.lead)sheet.append(lead);sheet.append(body);page.append(sheet);scene.replaceChildren(bk,page);scene.scrollTop=0;
  deck.dataset.frame=i===0||i===sc.length-1?"bookend":s.palette==="ice"||s.palette==="flame"?"player":"story";reveal(sheet,previous,deck.dataset.corner);
  dots.forEach((b,j)=>{b.dataset.state=j===i?"here":j<i?"past":"future";if(j===i)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current")});
  position.textContent=String(i+1).padStart(2,"0")+" / "+String(sc.length).padStart(2,"0");const movingIntro=page.querySelector(".ws-circle-cloud[data-intro=running],.ws-anecdote[data-spinning=true]");if(movingIntro){pauses.add("intro");introWait=setTimeout(()=>hold("intro",false),2050)}resetClock(dots[i].querySelector(".ws-fill"));
  if(i!==prevAt)page.focus({preventScroll:true});
  const numbers=Array.from(page.querySelectorAll("[data-count]"));if(special)page.classList.add("ws-counter-show");
  if(!reduced.matches&&numbers.length){const start=performance.now();numbers.forEach(n=>{n.setAttribute("aria-label",n.textContent);n.textContent="0"});
   const max=Number(numbers[0].dataset.count),segments=[];let beat=0,paintedBeat=-1;
   const figure=page.querySelector(".ws-figure"),wordOne=heading.querySelector(".ws-word-one"),wordTwo=heading.querySelector(".ws-word-two");
   for(let j=1;j<stops.length;j++){const roll=485+78*j;segments.push({a:stops[j-1],b:stops[j],from:beat,to:beat+roll});beat+=roll;if(j<stops.length-1){segments.push({a:stops[j],b:stops[j],from:beat,to:beat+405});beat+=405}}
   function pose(t,j,hold,final=false){
    if(!special)return;
    const finish=final||reduced.matches,idx=finish?beatsUI.length-1:Math.floor(j/2),step=Math.max(0,idx)+(hold||finish?1:t),stride=Math.min(1,step/Math.max(1,beatsUI.length));
    const wave=hold||finish?0:Math.sin(Math.PI*t)**2,sign=idx%2===0?-1:1;
    if(finish){for(const node of [wordOne,wordTwo,figure])if(node)node.style.removeProperty("transform");page.dataset.flying="false"}
    else{
      page.dataset.flying="true";
      // At rest every landing is closer than the last. Small inter-beat overshoot stays inside the page.
      const place=(node,z,y,tilt,twist)=>{if(node)node.style.transform="perspective(660px) translate3d(0,"+y.toFixed(2)+"px,"+z.toFixed(2)+"px) rotateY("+tilt.toFixed(2)+"deg) rotateZ("+twist.toFixed(2)+"deg)"};
      const off=1-stride;place(wordOne,-118*off+22*wave,8*off-2*wave,-12*off+sign*2.15*wave,1.3*off+sign*.95*wave);
      place(wordTwo,-157*off+30*wave,12*off-2.5*wave,10*off-sign*2.8*wave,-2.15*off-sign*.7*wave);
      place(figure,-188*off+42*wave,13*off-2*wave,-10*off+sign*1.5*wave,.9*off+sign*1.1*wave);
    }
    const landed=finish?beatsUI.length:(hold?idx+1:idx);
    if(landed!==paintedBeat){beatsUI.forEach((v,k)=>v.dataset.on=k<landed?"yes":"no");paintedBeat=landed}
   }
   function burst(){if(celebrated||!max)return;celebrated=true;const fx=E("div","ws-confetti");fx.setAttribute("aria-hidden","true");for(let j=0;j<16;j++){const chip=E("i","");const ang=(195+j*9)*Math.PI/180;chip.style.setProperty("--dx",Math.round(Math.cos(ang)*(46+(j*23)%84))+"px");chip.style.setProperty("--dy",Math.round(Math.sin(ang)*(54+(j*29)%72))+"px");chip.style.setProperty("--rot",(j*47%290-145)+"deg");chip.style.setProperty("--delay",(j%4)*26+"ms");fx.append(chip)}page.querySelector(".ws-figure")?.append(fx);fx.lastChild?.addEventListener("animationend",()=>fx.remove(),{once:true})}
   const paint=now=>{if(destroyed||!page.isConnected)return;const elapsed=now-start;if(reduced.matches){for(const n of numbers)n.textContent=num(Number(n.dataset.count));if(special)pose(0,0,true,true);return}
    if(!special){const t=Math.min(1,elapsed/700);for(const n of numbers)n.textContent=num(Math.round(Number(n.dataset.count)*(1-(1-t)**3)));if(t<1)raf=requestAnimationFrame(paint);return}
    if(elapsed>=beat){numbers[0].textContent=num(max);pose(0,0,true,true);burst();return}const j=segments.findIndex(q=>elapsed<q.to),seg=segments[j];const t=Math.min(1,Math.max(0,(elapsed-seg.from)/(seg.to-seg.from))),ease=t*t*(3-2*t);const value=seg.a===seg.b?seg.b:Math.round(seg.a+(seg.b-seg.a)*ease);if(numbers[0].textContent!==num(value))numbers[0].textContent=num(value);pose(t,j,seg.a===seg.b);raf=requestAnimationFrame(paint)
   };raf=requestAnimationFrame(paint)}

 }
 const interactive=t=>t?.closest?.("button,input,select,a,video,audio,textarea,[data-ui],.ws-circle-cloud");
 function key(e){if(e.defaultPrevented||e.target?.closest?.(".ws-circle-cloud,.ws-anecdote"))return;if((e.key===" "||e.code==="Space")&&!interactive(e.target)){e.preventDefault();if(!toggle.hidden)clockToggle();return}if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.target?.matches("input,select,video,audio,textarea"))return;let v=null;if(e.key==="ArrowRight"||e.key==="PageDown")v=at+1;else if(e.key==="ArrowLeft"||e.key==="PageUp")v=at-1;else if(e.key==="Home")v=0;else if(e.key==="End")v=sc.length-1;if(v!==null){e.preventDefault();go(v)}}
 function start(e){if(!e.isPrimary||e.button!==0||interactive(e.target))return;down=[e.pointerId,e.clientX,e.clientY]}
 function end(e){if(!down||down[0]!==e.pointerId)return;const dx=e.clientX-down[1],dy=e.clientY-down[2];down=null;if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.35){skipClickUntil=performance.now()+450;go(at+(dx<0?1:-1))}}
 function tap(e){if(performance.now()<skipClickUntil||e.detail===0||interactive(e.target)||String(window.getSelection()||""))return;const r=scene.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;if(x<.2)go(at-1);else if(x>.8)go(at+1)}
 const reset=()=>{down=null};dialog.addEventListener("keydown",key);scene.addEventListener("pointerdown",start);scene.addEventListener("pointerup",end);scene.addEventListener("pointercancel",reset);scene.addEventListener("click",tap);go(0);close.focus({preventScroll:true});
 return ()=>{destroyed=true;if(typeof leaveBody==="function")leaveBody();clearTimeout(introWait);stopMorph();freeze();fillMotion?.cancel();clearTimeout(focusTimer);clearTimeout(scrollTimer);for(const [el,ev,fn,cap] of events)el.removeEventListener(ev,fn,cap);reduced.removeEventListener?.("change",onPreferences);cancelAnimationFrame(raf);bank.destroy();dialog.removeEventListener("keydown",key);scene.removeEventListener("pointerdown",start);scene.removeEventListener("pointerup",end);scene.removeEventListener("pointercancel",reset);scene.removeEventListener("click",tap);content.replaceChildren();dialog.classList.remove("ws-live")};
}
