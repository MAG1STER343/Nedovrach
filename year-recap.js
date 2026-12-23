import {mountStory} from "./year-story.js?v=5";
const root=new URL("./year-recap.css?v=7",import.meta.url);
const el=(type,cl,txt)=>{const n=document.createElement(type);if(cl)n.className=cl;if(txt!==undefined)n.textContent=txt;return n};
const makeButton=(label,cl,fn)=>{const b=el("button",cl,label);b.type="button";b.onclick=fn;return b};
function attachStyle(){let link=document.querySelector("link[data-nyr]");if(!link){link=el("link");link.rel="stylesheet";link.dataset.nyr="";document.head.append(link)}if(link.href!==root.href)link.href=root.href}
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
 if(active?.open)return;attachStyle();const d=el("dialog","nyr");active=d;d.setAttribute("aria-label","Итоги года группы 30");
 const head=el("div","nyr-head");head.append(el("span","","NVR  /  YEARBOOK"));const close=makeButton("×","nyr-close",()=>d.close());close.setAttribute("aria-label","Закрыть итоги года");head.append(close);
 const content=el("div","nyr-content");d.append(head,content);document.body.append(d);const old=document.body.style.overflow;document.body.style.overflow="hidden";d.showModal();close.focus();
 let c,dismissed=false,unmount;
 const pagehide=()=>{if(d.open)d.close()};window.addEventListener("pagehide",pagehide);
 d.addEventListener("close",()=>{dismissed=true;c?.abort();unmount?.();window.removeEventListener("pagehide",pagehide);document.body.style.overflow=old;d.remove();if(active===d)active=null;if(returnFocus.isConnected&&!entry.hidden)returnFocus.focus({preventScroll:true})},{once:true});
 async function load(){
  c?.abort();const i=new AbortController();c=i;const timer=setTimeout(()=>i.abort(),14000);
  const pane=el("div","nyr-state");pane.setAttribute("role","status");pane.append(el("h2","","Открываем выпуск"),el("p","","Загружаем итоги из закрытого раздела."));content.replaceChildren(pane);
  try{
   const data=await req(initData,false,i.signal);if(dismissed||c!==i)return;
   if(data?.schema!==1||!Number.isInteger(data.year)||data.year<2000||data.year>2099||!Number.isSafeInteger(data.totals?.messages)||data.totals.messages<0||!/^\d{4}-\d{2}-\d{2}$/.test(data.period?.from)||!/^\d{4}-\d{2}-\d{2}$/.test(data.period?.to))throw Error("report");
   unmount=mountStory(d,content,data,()=>d.close());
  }catch(e){if(dismissed||c!==i)return;
   const denied=e.status===401||e.status===403,wait=e.status===503,msg=el("div","nyr-state");msg.setAttribute("role","status");msg.append(el("h2","",denied?"Нет доступа":wait?"Выпуск ещё готовится":"Не удалось открыть итоги"),el("p","",denied?"Войдите через личный чат администратора в Telegram.":wait?"Отчёт недоступен. Попробуйте позже.":"Проверьте соединение и повторите попытку."));
   if(denied){entry.hidden=true;entry.replaceChildren()}else msg.append(makeButton("Повторить","nyr-retry",load));content.replaceChildren(msg)
  }finally{clearTimeout(timer)}
 }load();
}
