// NVR yearbook. Content comes exclusively from the same-origin admin-gated API.
const root = new URL("./year-recap.css?v=1", import.meta.url);
const kindNames={text:"Из переписки",voice:"Из голосовых",video:"Из видео",photo:"Из фотографий",file:"Из материалов"};
const mediaNames={photos:"Фотографии",videos:"Видео",voiceNotes:"Голосовые",roundVideos:"Видеосообщения",files:"Другие вложения"};
const monthsRu="январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь".split(" ");
const monthShort="янв фев мар апр май июн июл авг сен окт ноя дек".split(" ");
const number=new Intl.NumberFormat("ru-RU");
const dateFormat=new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"short",timeZone:"UTC"});
const validCount=n=>Number.isSafeInteger(n)&&n>=0;
const dateOk=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(+new Date(s+"T12:00Z"))&&new Date(s+"T12:00Z").toISOString().slice(0,10)===s;
const fmtDate=s=>dateOk(s)?dateFormat.format(new Date(s+"T12:00Z")):"";
const words=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"";
const cases=(n,v)=>v[n%100>=11&&n%100<=14?2:n%10===1?0:n%10>=2&&n%10<=4?1:2];
const counted=(n,forms)=>number.format(n)+" "+cases(n,forms);
const el=(type,cl,txt)=>{const n=document.createElement(type);if(cl)n.className=cl;if(txt!==undefined)n.textContent=txt;return n};
const makeButton=(txt,cl,onClick)=>{const b=el("button",cl,txt);b.type="button";b.addEventListener("click",onClick);return b};
const svgNS="http://www.w3.org/2000/svg";
const svgNode=(name,attrs)=>{const n=document.createElementNS(svgNS,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
function mark(){
 const picture=svgNode("svg",{viewBox:"0 0 460 420",class:"nyr-glyph","aria-hidden":"true","focusable":"false"});
 const rings=svgNode("g",{fill:"none"});
 for(let i=0;i<36;i++){
  const k=.18+i*.023;let points=[];
  for(let j=0;j<=240;j++){
   const a=2*Math.PI*j/240;const curve=1+.16*Math.cos(3*a-.65+.65*k)+.11*Math.sin(2*a+.9)+.05*Math.sin(5*a+k*.7);
   const x=Math.cos(a)*curve*200*k, y=Math.sin(a)*curve*137*k;
   const t=-.5;points.push((j?"L":"M")+(230+x*Math.cos(t)-y*Math.sin(t)).toFixed(1)+" "+(212+x*Math.sin(t)+y*Math.cos(t)).toFixed(1));
  }
  rings.append(svgNode("path",{d:points.join("")+"Z",stroke:i%7===0?"#c5efdb":i%3===0?"#87c9aa":"#6ca993","stroke-width":i%7===0?"1.6":".85",opacity:i%7===0?".94":".7"}));
 }
 picture.append(rings);return picture;
}
function attachStyle(){if(!document.querySelector("link[data-nyr]")){const link=el("link");link.rel="stylesheet";link.href=root.href;link.dataset.nyr="";document.head.append(link)}}
async function req(initData,probe,signal){
 const r=await fetch("https://nedovrach.devs.surf/api/year-recap",{method:"POST",credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",redirect:"error",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(probe?{initData,checkOnly:true}:{initData}),signal});
 if(!r.ok)throw Object.assign(new Error("recap-unavailable"),{status:r.status});
 return r.json();
}
const trustedPage=()=>location.origin==="https://nedovrach.devs.surf"||location.origin==="https://nedovrach.vercel.app"||(location.origin==="https://mag1ster343.github.io"&&/^\/Nedovrach(?:\/|$)/.test(location.pathname));
export async function wireYearRecap(entry,initData,adminHint=false){
 if(!entry||!initData||!trustedPage())return;
 // The client role is not an access decision. Never render the entry before server confirmation.
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10000);
 try{
  const capability=await req(initData,true,controller.signal);
  if(capability?.allowed!==true||!entry.isConnected)return;
  const b=makeButton("","row action",()=>openYearRecap(initData,b,entry));
  b.append(el("span","","Итоги года"),el("span","","↗"));b.setAttribute("aria-haspopup","dialog");
  entry.replaceChildren(b);entry.hidden=false;
 }catch(e){
  // A cached UI hint can only expose a retry control; it never creates report access.
  if(!entry.isConnected||e.status===403||!adminHint)return;
  if(e.status===401){const msg=el("p","","Сеанс Telegram больше не подтверждён. Закройте приложение и откройте его через /app.");entry.replaceChildren(msg);entry.hidden=false;return}
  const msg=el("p","","Не удалось проверить доступ к закрытому разделу.");
  const retry=makeButton("Повторить проверку","row action",()=>{entry.hidden=true;entry.replaceChildren();wireYearRecap(entry,initData,true)});
  entry.replaceChildren(msg,retry);entry.hidden=false;
 }
 finally{clearTimeout(timer)}
}
let active;
export function closeYearRecap(){if(!active?.open)return false;active.close();return true}
function openYearRecap(initData,returnFocus,entry){
 if(active?.open)return;
 attachStyle();const d=el("dialog","nyr");active=d;d.setAttribute("aria-label","Итоги года группы");
 const area=el("div","nyr-scroll");
 const top=el("div","nyr-nav");const brand=el("span","nyr-brand");
 brand.append(el("span","nyr-cross","✳"),el("b","","НЕДОВРАЧ"),el("span","nyr-navrule"),el("span","nyr-caption","Издание группы"));
 const close=makeButton("×","nyr-close",()=>d.close());close.setAttribute("aria-label","Закрыть итоги года");top.append(brand,close);
 const content=el("div","nyr-content");area.append(content);d.append(top,area);document.body.append(d);
 const prevOverflow=document.body.style.overflow;document.body.style.overflow="hidden";
 d.showModal();close.focus({preventScroll:true});
 let current, dismissed=false;
 function pageHide(){if(d.open)d.close()}
 window.addEventListener("pagehide",pageHide);
 d.addEventListener("click",e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}});
 d.addEventListener("close",()=>{dismissed=true;current?.abort();window.removeEventListener("pagehide",pageHide);document.body.style.overflow=prevOverflow;d.replaceChildren();d.remove();if(active===d)active=null;if(returnFocus.isConnected&&entry.hidden!==true)returnFocus.focus({preventScroll:true})},{once:true});
 async function load(){
  current?.abort();const c=new AbortController();current=c;const timer=setTimeout(()=>c.abort(),14000);
  const panel=el("div","nyr-state");panel.setAttribute("role","status");panel.append(el("div","nyr-loader"),el("h2","","Открываем выпуск"),el("p","","Загружаем итоги из закрытого раздела."));content.replaceChildren(panel);
  try{
   const data=await req(initData,false,c.signal);
   if(dismissed||current!==c)return;
   if(data?.schema!==1||!Number.isInteger(data.year)||data.year<2000||data.year>2200||!validCount(data.totals?.messages)||!dateOk(data.period?.from)||!dateOk(data.period?.to)||data.period.from>data.period.to)throw Error("report");
   content.replaceChildren(...render(data));
   area.scrollTop=0;
  }catch(e){
   if(dismissed||current!==c)return;
   const denied=e.status===401||e.status===403;const waiting=e.status===503;
   const info=el("div","nyr-state");info.setAttribute("role","status");
   info.append(el("small","nyr-kicker","НЕДОВРАЧ  /  АЛЬМАНАХ"),el("h2","",denied?"Нет доступа":waiting?"Выпуск ещё готовится":"Не удалось загрузить итоги"),el("p","",denied?"Откройте профиль администратора в Telegram.":waiting?"Отчёт пока не готов. Вернитесь сюда позже.":"Проверьте соединение и попробуйте ещё раз."));
   if(!denied)info.append(makeButton("Повторить","nyr-retry",load));else {entry.hidden=true;entry.replaceChildren()}
   content.replaceChildren(info);
  }finally{clearTimeout(timer)}
 }
 load();
}
function sectionNum(n,label){const n1=el("div","nyr-eyebrow");n1.append(el("span","nyr-no",n),el("span","",label));return n1}
function render(data){
 const {year,period,totals}=data;const out=[];
 const hero=el("section","nyr-hero");const reading=el("div","nyr-hero-text");
 const cap=el("div","nyr-coverline");cap.append(el("span","nyr-dot"),el("span","","ГРУППА 30  /  СГМУ"));
 reading.append(cap);
 const h=el("h1","");h.append(el("span","","Итоги"),el("em","","года."));
 reading.append(h,el("p","nyr-range",fmtDate(period.from)+" — "+fmtDate(period.to)+" "+year));
 const glyph=el("div","nyr-art");glyph.setAttribute("aria-hidden","true");glyph.append(mark(),el("span","nyr-edition","NVR  /  "+year));
 hero.append(reading,glyph);out.push(hero);
 if(data.partial===true){const draft=el("p","nyr-provisional","Промежуточный выпуск: экспорт архива ещё не завершён.");out.push(draft)}
 const key=el("div","nyr-numbers");
 for(const [k,label] of [["messages","Сообщения"],["activeDays","Дни общения"]]){
  if(!validCount(totals[k]))continue;
  const it=el("div","nyr-number");it.append(el("strong","",number.format(totals[k])),el("span","",label));key.append(it)
 }
 const available=Object.keys(mediaNames).filter(k=>validCount(totals[k]));
 if(available.length===Object.keys(mediaNames).length){const mediaTotal=available.reduce((a,k)=>a+totals[k],0);const it=el("div","nyr-number");it.append(el("strong","",number.format(mediaTotal)),el("span","","Вложения"));key.append(it)}
 out.push(key);
 const usable=(Array.isArray(data.months)?data.months:[]).filter(m=>m&&typeof m.month==="string"&&m.month.startsWith(String(year)+"-")&&/^\d{4}-(0[1-9]|1[0-2])$/.test(m.month)&&validCount(m.messages));
 if(usable.length){
 const section=el("section","nyr-block");section.append(sectionNum("02","ХРОНИКА"),el("h2","","Ритм переписки"));
 const note=el("p","nyr-help","Нажмите на месяц, чтобы увидеть число сообщений.");section.append(note);
 const chart=el("div","nyr-chart");chart.setAttribute("role","group");chart.setAttribute("aria-label","Число сообщений по месяцам");
 const value=el("div","nyr-choice");value.setAttribute("aria-live","polite");const buttons=[];
 const by=new Map(usable.map(m=>[m.month,m.messages]));
 const peak=Math.max(1,...by.values());const first=period.from.slice(0,7),last=period.to.slice(0,7);
 let sel=-1,max=-1;
 for(let i=0;i<12;i++){
  const stamp=String(year)+"-"+String(i+1).padStart(2,"0"), n=by.get(stamp);const inPeriod=stamp>=first&&stamp<=last;
  const ok=inPeriod&&validCount(n);const btn=makeButton("","nyr-bar",()=>selectMonth(i));btn.disabled=!ok;
  const rail=el("span","nyr-rail"), fill=el("i","nyr-fill");fill.style.height=(ok?(n?Math.max(3,100*n/peak):1):0)+"%";rail.append(fill);
  const lbl=el("small","",monthShort[i]);btn.append(rail,lbl);btn.setAttribute("aria-label",monthsRu[i]+": "+(ok?counted(n,["сообщение","сообщения","сообщений"]):"нет данных"));if(ok)btn.setAttribute("aria-pressed","false");
  buttons.push({btn,n});chart.append(btn);if(ok&&n>max){sel=i;max=n}
 }
 function selectMonth(i){for(const [j,v] of buttons.entries())if(!v.btn.disabled)v.btn.setAttribute("aria-pressed",String(i===j));if(i>=0)value.replaceChildren(el("strong","",monthsRu[i].slice(0,1).toUpperCase()+monthsRu[i].slice(1)),el("span","",counted(buttons[i].n,["сообщение","сообщения","сообщений"])))}
 if(sel>=0)selectMonth(sel);
 section.append(chart,value);
 const themes=(Array.isArray(data.themes)?data.themes:[]).filter(t=>words(t?.label,75)&&validCount(t.messages)&&t.messages>0).sort((a,b)=>b.messages-a.messages).slice(0,5);
 if(themes.length){const chips=el("div","nyr-tags");for(const t of themes){const tag=el("span","nyr-tag");tag.append(el("b","",words(t.label,75)),el("small","",number.format(t.messages)));chips.append(tag)}section.append(el("h3","nyr-subhead","Темы переписки"),chips,el("p","nyr-method","Числа показывают, в скольких сообщениях встречалась тема. Темы могут пересекаться."))}
 out.push(section)
 }
 const hs=(Array.isArray(data.highlights)?data.highlights:[]).filter(x=>words(x?.title,160)&&words(x?.body,1100)).slice(0,90);
 if(hs.length){const story=el("section","nyr-block");story.append(sectionNum("01","ИЗ АРХИВА"),el("h2","","Что запомнилось"));
 const list=el("ol","nyr-stories");for(const entry of hs){const item=el("li","nyr-story"),q=el("div","nyr-storymeta");q.append(el("span","",Object.hasOwn(kindNames,entry.kind)?kindNames[entry.kind]:"Хроника"));if(dateOk(entry.date))q.append(el("time","",fmtDate(entry.date)));
 item.append(q,el("h3","",words(entry.title,160)),el("p","",words(entry.body,1100)));list.append(item)}story.append(list);const before=out.findIndex(n=>n.classList.contains("nyr-block"));if(before<0)out.push(story);else out.splice(before,0,story)}
 if(available.length){const sec=el("section","nyr-block nyr-media");sec.append(sectionNum("03","МЕДИАТЕКА"),el("h2","","Кроме слов"),el("p","nyr-help","Вверху каждой карточки — число вложений в переписке. Ниже — охват локального автоматического разбора файлов. Один и тот же файл мог встречаться несколько раз."));
 const grid=el("div","nyr-mediagrid");for(const k of available){const item=el("div","nyr-mediacell");
 item.append(el("span","",mediaNames[k]),el("b","",number.format(totals[k])));
 const r=data.review?.[k];if(validCount(r?.reviewed)&&validCount(r?.total)&&r.reviewed<=r.total){const v="Разобрано вложений";item.append(el("small","",v+": "+number.format(r.reviewed)+" из "+number.format(r.total)))}
 grid.append(item)}sec.append(grid);
 const reviewMethod=words(data.coverage?.reviewMethod,450);if(reviewMethod)sec.append(el("p","nyr-method",reviewMethod));
 const missing=data.coverage?.missingMedia;
 if(missing&&typeof missing==="object"){const notFound=Object.keys(mediaNames).reduce((n,k)=>n+(validCount(missing[k])?missing[k]:0),0);
 if(notFound>0){const gap=el("p","nyr-gap");const details=data.coverage?.missingKinds;
 const labels={documents:"документы",stickers:"стикеры",animations:"GIF",other:"прочие"};const kinds=details&&Object.entries(labels).filter(([k])=>validCount(details[k])&&details[k]>0).map(([k,t])=>t+": "+number.format(details[k]));
 gap.append(el("b","","За пределами архива"),el("span","","В переписке есть упоминания вложений без самих файлов: "+number.format(notFound)+(kinds?.length?" ("+kinds.join(", ")+")":"")+". Их содержимое в итоги не вошло."));sec.append(gap)}}
 out.push(sec)}
 const parts=out.filter(n=>n.classList.contains("nyr-block"));
 if(parts.length>1){const jump=el("div","nyr-jumps");jump.setAttribute("role","group");jump.setAttribute("aria-label","Главы выпуска");
 for(const sec of parts){const title=sec.querySelector("h2")?.textContent;if(!title)continue;const btn=makeButton(title,"",()=>{sec.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"});sec.tabIndex=-1;sec.focus({preventScroll:true})});jump.append(btn)}
 out.splice(out.indexOf(key)+1,0,jump)}
 const foot=el("div","nyr-foot");foot.append(el("span","","НЕДОВРАЧ   /   ГРУППА 30"),el("span","","Доступ: администратор"));out.push(foot);return out
}