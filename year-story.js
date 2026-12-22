import {makeMediaBank} from "./year-media.js?v=1";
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
 if(type==="shell"||type==="disc"){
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
function avatars(p,people){
 const wall=E("div","ws-people"),ctrl=E("div","ws-card-controls");ctrl.dataset.ui="";let page=0;const step=8,total=Math.ceil(people.length/step),mode=E("span","ws-card-index");
 const prev=B("←","ws-square",()=>{page--;draw()}),next=B("→","ws-square",()=>{page++;draw()});prev.setAttribute("aria-label","Предыдущие авторы");next.setAttribute("aria-label","Следующие авторы");
 function draw(){wall.replaceChildren();for(const u of people.slice(page*step,(page+1)*step)){const cell=E("div","ws-person"),dot=E("span","ws-avatar a-"+(ACC.has(u.accent)?u.accent:"teal"),txt(u.initials,8));dot.setAttribute("aria-hidden","true");cell.append(dot,E("span","ws-name",txt(u.displayName,90)));wall.append(cell)}
 mode.textContent=(page+1)+" / "+total;prev.disabled=page===0;next.disabled=page===total-1}draw();p.append(wall);ctrl.append(prev,mode,next);if(total>1)p.append(ctrl);
 note(p,"Авторы в архиве: "+num(people.length)+". Кружки с инициалами — не фотографии профилей.");}
function stories(p,hs){
 let n=0;const box=E("div","ws-anecdote");box.dataset.ui="";const item=E("div","ws-card-body"),ctrl=E("div","ws-card-controls"),prev=B("←","ws-square",()=>{n--;draw()}),next=B("→","ws-square",()=>{n++;draw()}),idx=E("span","ws-card-index");
 prev.setAttribute("aria-label","Предыдущая заметка");next.setAttribute("aria-label","Следующая заметка");
 function draw(){const z=hs[n];item.replaceChildren(E("span","ws-meta",[Object.hasOwn(names,z.kind)?names[z.kind]:"Из хроники",date(z.date)].filter(Boolean).join("  /  ")),E("h3","",txt(z.title,130)),E("p","",txt(z.body,510)));idx.textContent=(n+1)+" / "+hs.length;prev.disabled=n===0;next.disabled=n===hs.length-1}
 ctrl.append(prev,idx,next);box.append(item);if(hs.length>1)box.append(ctrl);p.append(box);draw()
}
function build(data,bank){
 const t=data.totals,y=data.year,m=goodArr(data.months,12).filter(v=>typeof v.month==="string"&&v.month.startsWith(y+"-")&&/^\d{4}-(0[1-9]|1[0-2])$/.test(v.month)&&N(v.messages)).sort((a,b)=>a.month.localeCompare(b.month)),
 w=goodArr(data.dayOfWeek,7).filter(v=>v.weekday>=1&&v.weekday<=7&&N(v.messages)).sort((a,b)=>a.weekday-b.weekday),themes=goodArr(data.themes).filter(v=>txt(v.label)&&N(v.messages)&&v.messages).sort(cmp),
 people=goodArr(data.participants,64).filter(v=>txt(v.displayName)&&txt(v.initials)), hs=goodArr(data.highlights,30).filter(v=>txt(v.title)&&txt(v.body)),c=data.coverage||{},sc=[];
 const put=(palette,art,tag,title,lead,body)=>sc.push({palette,art,tag,title,lead,body});
 put("jade","shell","НЕДОВРАЧ · ГРУППА 30","Это был наш "+y+".","История одного чата в сообщениях, голосах и кадрах.",p=>{const period=[date(data.period.from),date(data.period.to)].filter(Boolean).join(" — ");p.append(E("p","ws-date",period+" "+y));if(data.partial)note(p,"Промежуточный выпуск: архив ещё пополняется.")});
 put("sun","tiles","01 / ОБЪЁМ","Слово за слово.","Столько сообщений отправили в группе за период архива.",p=>{giant(p,t.messages,"сообщений");pairs(p,[["дней общения",t.activeDays]]);if(N(c.serviceMessages))note(p,"Служебные события Telegram ("+num(c.serviceMessages)+") сюда не включены.")});
 if(m.length)put("lilac","fold","02 / КАЛЕНДАРЬ","Переписка по месяцам.","Коснитесь столбца, чтобы сравнить месяцы.",p=>mountChart(p,m.map(v=>{const name=months[Number(v.month.slice(5))-1];return {name,short:name.slice(0,3),n:v.messages}})));
 if(w.length)put("night","stars","03 / СЕМЬ ДНЕЙ","У недели свой ритм.","Вот как сообщения распределились по дням недели.",p=>mountChart(p,w.map(v=>({name:fullWeek[v.weekday-1],short:week[v.weekday-1],n:v.messages}))));
 if(themes.length)put("rose","fold","04 / ПОВЕСТКА","О чём шёл разговор.","Темы по упоминаниям в сообщениях. Одно сообщение могло попасть в несколько тем.",p=>bars(p,themes.slice(0,5)));
 if(people.length)put("sky","stars","05 / ЛЮДИ","Кто писал в чат.","Авторы сообщений в архиве, не нынешний список участников. Без мест и рейтингов.",p=>avatars(p,people));
 if(hs.length)put("paper","shell","06 / ХРОНИКА","Что запомнилось.","Листайте заметки внутри этой главы.",p=>stories(p,hs));
 if(N(t.voiceNotes))put("flame","wave","07 / ЗВУК","Когда проще голосом.","Голосовые сообщения группы.",p=>{giant(p,t.voiceNotes,"голосовых");bank.mount(p,"voice")});
 if(N(t.roundVideos))put("ice","disc","08 / ОБЪЕКТИВ","Из кружка в кружок.","Видеосообщения, отправленные в чат.",p=>{giant(p,t.roundVideos,"кружков");bank.mount(p,"roundVideo")});
 if(N(t.photos)||N(t.videos))put("oxide","tiles","09 / МЕДИАТЕКА","Год в кадрах.","Количество вложений в переписке, включая повторные отправки.",p=>pairs(p,[["фотографий",t.photos],["обычных видео",t.videos],["прочих вложений",t.files]]));
 put("carbon","wave","10 / ОБ АРХИВЕ","Что вошло в выпуск.","Итоги основаны только на доступных материалах.",p=>{const miss=Object.values(c.missingMedia||{}).filter(N).reduce((n,a)=>n+a,0);if(miss)note(p,"Без исходного файла в экспорте: "+num(miss)+" вложений. Их содержание не учитывалось.");const labels={photos:"Фото",videos:"Видео",voiceNotes:"Голосовые",roundVideos:"Кружки",files:"Прочее"};const rev=E("div","ws-reviewed");for(const [key,label] of Object.entries(labels)){const v=data.review?.[key];if(v&&N(v.reviewed)&&N(v.total)&&v.reviewed<=v.total){const line=E("div","");line.append(E("span","",label),E("b","",num(v.reviewed)+" / "+num(v.total)));rev.append(line)}}if(rev.children.length){p.append(E("h3","ws-minititle","Локально разобрано"),rev)}note(p,txt(c.reviewMethod,450))});
 put("jade","shell","NVR / ПОСЛЕСЛОВИЕ","До следующей главы.","Группа 30 · "+y,p=>{pairs(p,[["сообщений",t.messages],["дней вместе в чате",t.activeDays]]);p.append(E("p","ws-endmark","КОНЕЦ ВЫПУСКА   ✳"))});
 return sc;
}
export function mountStory(dialog,content,data,onClose){
 const bank=makeMediaBank(data.mediaMoments),sc=build(data,bank);let at=0,destroyed=false,raf=0,down=null,skipClickUntil=0;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)"),deck=E("div","ws-deck"),head=E("div","ws-head"),progress=E("div","ws-progress");progress.setAttribute("aria-label","Главы выпуска");progress.setAttribute("role","group");
 const brand=E("span","ws-brand","NVR  /  YEARBOOK"),position=E("span","ws-position"),scene=E("div","ws-stage"),foot=E("div","ws-foot"),help=E("span","ws-gesture","Листайте ← →"),close=B("×","ws-close",onClose),prev=B("← Назад","ws-prev",()=>go(at-1)),next=B("Дальше →","ws-next",()=>at<sc.length-1?go(at+1):go(0));
 close.setAttribute("aria-label","Закрыть итоги года");prev.setAttribute("aria-label","Предыдущая глава");next.setAttribute("aria-label","Следующая глава");const nav=E("div","ws-footnav");nav.append(prev,next);head.append(brand,position,close);foot.append(help,nav);deck.append(progress,head,scene,foot);content.replaceChildren(deck);dialog.classList.add("ws-live");
 const dots=sc.map((s,i)=>{const b=B("","ws-seg",()=>go(i));b.setAttribute("aria-label","Глава "+(i+1)+": "+s.title);progress.append(b);return b});
 function go(i){
  if(destroyed||i<0||i>=sc.length)return;cancelAnimationFrame(raf);bank.leave();const prevAt=at;at=i;const s=sc[i];
  deck.dataset.theme=s.palette;deck.dataset.motif=s.art;deck.dataset.direction=i<prevAt?"back":"forward";const bk=E("div","ws-art");bk.setAttribute("aria-hidden","true");bk.append(art(s.art));
  const page=E("section","ws-page");page.tabIndex=-1;page.setAttribute("aria-label","Глава "+(i+1)+". "+s.title);const tag=E("div","ws-eyeline");tag.append(E("span","ws-dot"),E("span","",s.tag));
  const heading=E("h2","ws-title",s.title);const lead=E("p","ws-lead",s.lead),body=E("div","ws-body");
  if(s.body)s.body(body);page.append(tag,heading,lead,body);scene.replaceChildren(bk,page);scene.scrollTop=0;
  dots.forEach((b,j)=>{b.dataset.state=j===i?"here":j<i?"past":"future";if(j===i)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current")});
  position.textContent=String(i+1).padStart(2,"0")+" / "+String(sc.length).padStart(2,"0");prev.disabled=i===0;next.textContent=i===sc.length-1?"Сначала ↺":"Дальше →";next.setAttribute("aria-label",i===sc.length-1?"Сначала":"Следующая глава");
  if(i!==prevAt)page.focus({preventScroll:true});
  const numbers=Array.from(page.querySelectorAll("[data-count]"));if(!reduced.matches&&numbers.length){const start=performance.now();numbers.forEach(n=>{n.setAttribute("aria-label",n.textContent);n.textContent="0"});const paint=now=>{if(destroyed)return;const t=Math.min(1,(now-start)/700),p=1-(1-t)**3;for(const n of numbers)n.textContent=num(Math.round(Number(n.dataset.count)*p));if(t<1)raf=requestAnimationFrame(paint)};raf=requestAnimationFrame(paint)}
 }
 const interactive=t=>t?.closest?.("button,input,select,a,video,audio,textarea,[data-ui]");
 function key(e){if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.target?.matches("input,select,video,audio,textarea"))return;let v=null;if(e.key==="ArrowRight"||e.key==="PageDown")v=at+1;else if(e.key==="ArrowLeft"||e.key==="PageUp")v=at-1;else if(e.key==="Home")v=0;else if(e.key==="End")v=sc.length-1;if(v!==null){e.preventDefault();go(v)}}
 function start(e){if(!e.isPrimary||e.button!==0||interactive(e.target))return;down=[e.pointerId,e.clientX,e.clientY]}
 function end(e){if(!down||down[0]!==e.pointerId)return;const dx=e.clientX-down[1],dy=e.clientY-down[2];down=null;if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.35){skipClickUntil=performance.now()+450;go(at+(dx<0?1:-1))}}
 function tap(e){if(performance.now()<skipClickUntil||e.detail===0||interactive(e.target)||String(window.getSelection()||""))return;const r=scene.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;if(x<.2)go(at-1);else if(x>.8)go(at+1)}
 const reset=()=>{down=null};dialog.addEventListener("keydown",key);scene.addEventListener("pointerdown",start);scene.addEventListener("pointerup",end);scene.addEventListener("pointercancel",reset);scene.addEventListener("click",tap);go(0);close.focus({preventScroll:true});
 return ()=>{destroyed=true;cancelAnimationFrame(raf);bank.destroy();dialog.removeEventListener("keydown",key);scene.removeEventListener("pointerdown",start);scene.removeEventListener("pointerup",end);scene.removeEventListener("pointercancel",reset);scene.removeEventListener("click",tap);content.replaceChildren();dialog.classList.remove("ws-live")};
}
