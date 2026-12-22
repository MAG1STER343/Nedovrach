import {wireYearRecap,closeYearRecap} from './year-recap.js?v=4'
import icons from './icons.js'
const $=s=>document.querySelector(s), main=$('main')
const icon=n=>`<svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[n]}</svg>`
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const params=new URLSearchParams(location.search)
const tg=()=>window.Telegram?.WebApp
let user,storeKey,tasks=[],group,data,page='home',subject='',query=''
function read(k){try{return localStorage.getItem(k)}catch{return null}}
function save(k,v){try{localStorage.setItem(k,v)}catch{alert('Хранилище недоступно. Изменения сохранятся только до закрытия приложения.')}}
const roleNames={student:'Студент',assistant:'П. старосты',headman:'Староста',admin:'Администратор'}
let greetingName=''
const botName='NEDOVRACHBOT'
let section='',originPage='',originScroll=0,sectionScroll=0,keyboard=false,role='',ownGroup='',telegram=false
const canEdit=()=>['admin','headman','assistant'].includes(role)
const groupName=()=>group?group+' группа':'Без группы'
const action=(key,title)=>`<button class="row action" data-action="${key}">${title} ${icon('ArrowRight')}</button>`
function send(key,params={}){
 if(!telegram)return
 const app=tg()
 if(keyboard){
   const text=JSON.stringify({action:key,...params})
   if(new TextEncoder().encode(text).length>4096){alert('Сократите текст задания до 4096 байт вместе с названием предмета.');return}
   app.sendData(text)
 }else{
   app.openTelegramLink('https://t.me/'+botName+'?start='+key)
   app.close()
 }
}
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Saratov'}).format(new Date())
const date=d=>new Date(d+'T12:00:00Z')
const add=(d,n)=>new Date(+date(d)+86400000*n).toISOString().slice(0,10)
const fmt=(d,options)=>date(d).toLocaleDateString('ru-RU',{...options,timeZone:'UTC'})
const label=d=>fmt(d,{day:'numeric',month:'long'})
let selected=today()
const tabs={home:['House','Главная'],schedule:['CalendarDays','Расписание'],books:['LibraryBig','Материалы'],tasks:['NotebookPen','Задания'],profile:['UserRound','Профиль']}
const courses={'история россии':'История России','латынь':'Латинский язык','биология':'Медицинская биология','основы государственности':'Основы российской государственности','ист.мед.':'История медицины','ист.россии':'История России','мед.био':'Медицинская биология','медиц.биология':'Медицинская биология','ин.яз':'Иностранный язык','проф.':'Профессиональная коммуникация','проф.коммуникация':'Профессиональная коммуникация','основы российской':'Основы российской государственности','физра':'Физическая культура','физра фок':'Физическая культура · ФОК'}
function course(raw){
 const lecture=/^Л( |био)/.test(raw)
 const text=lecture?raw.slice(1).trim():raw
 return [courses[text.toLowerCase()]||text[0].toUpperCase()+text.slice(1),lecture]
}
const items=d=>(data[group]?.[d]||[]).filter(([time])=>/\d+:\d+/.test(time))
const count=n=>n+' '+(n===1?'пара':n>1&&n<5?'пары':'пар')
function subjectKey(name){
 if(name.startsWith('Физическая культура'))return 'sport'
 if(name==='Иностранный язык')return 'foreign_lang'
 return Object.keys(data.books).find(key=>data.books[key].name.toLowerCase()===name.toLowerCase())
}
function avatar(){
 const initials=[user?.first_name,user?.last_name].filter(Boolean)
   .map(part=>Array.from(part)[0]).join('').toUpperCase()
 let photo=''
 if(user?.photo_url){
   try{
     const url=new URL(user.photo_url)
     if(url.protocol==='https:'&&/(^|\.)(t\.me|telegram\.org|telesco\.pe)$/.test(url.hostname)){
       photo='<img alt="" referrerpolicy="no-referrer" src="'+esc(url.href)+'">'
     }
   }catch{}
 }
 return '<span class="portrait">'+(initials?esc(initials):icon('UserRound'))+photo+'</span>'
}
document.addEventListener('error',event=>{
 if(event.target.matches?.('.portrait img'))event.target.remove()
},true)
let cardData,cardPending=false,cardStatus=0
const approvedOrigin=()=>location.origin==='https://nedovrach.devs.surf'||location.origin==='https://nedovrach.vercel.app'||(location.origin==='https://mag1ster343.github.io'&&/^\/Nedovrach(?:\/|$)/.test(location.pathname))
const botProfileLink=()=>`<a href="https://t.me/${botName}" target="_blank" rel="noopener noreferrer" class="row action">Открыть бота в Telegram ${icon('ExternalLink')}</a>`
function profileMessage(){
 if(!telegram||keyboard)return '<p>Для личной карточки отправьте <b>/app</b> в личном чате с ботом и нажмите «Открыть Недоврач». Обычная ссылка и режим /quick показывают расписание без личной карточки.</p>'+botProfileLink()
 if(!cardStatus)return ''
 if(cardStatus===401)return '<p role="status">Сеанс Telegram истёк или не подтверждён. Закройте приложение и откройте его заново через /app.</p>'+botProfileLink()
 if(cardStatus===404)return '<p role="status">В Telegram не нашлась персональная карточка. Подтвердите вход в личном чате с ботом: при запросе нажмите «Запустить», затем новую кнопку «NVR» под сообщением «Перезайдите в NEDOVRACH».</p>'+action('login_surf','Подтвердить вход в Telegram')
 if(cardStatus===403)return '<p role="status">Подтвердить доступ к карточке не удалось. Откройте новую кнопку из /app.</p>'+botProfileLink()
 return '<p role="status">Не удалось загрузить персональную карточку.</p><button type="button" class="row action" data-card-retry>Повторить загрузку</button>'
}
function compactCardHint(){
 if(cardStatus===401)return 'Откройте новый сеанс через /app'
 if(cardStatus===404)return 'Откройте свежую кнопку /app'
 if(cardStatus===403)return 'Не подтверждено'
 if(cardStatus)return 'Нет связи с карточкой'
 return ''
}
function cardDetails(){
 const registered=cardData?.registered
 const dateValue=registered?new Date(registered.replace(' ','T')+'Z'):null
 const registration=dateValue&&Number.isFinite(+dateValue)
   ?dateValue.toLocaleDateString('ru-RU',{timeZone:'Europe/Saratov'}):'—'
 const hint=cardPending?'Загрузка…':compactCardHint()?compactCardHint():keyboard?'Откройте через /app':
   !telegram?'Только в Telegram':cardData?'Не указано':'Нет данных'
 const item=(label,value,wide='')=>`<span class="${wide}"><small>${label}</small><strong>${esc(value)}</strong></span>`
 return item('ФИО',cardData?.name||hint,'full')+
   item('Группа',ownGroup||(!telegram&&group)||'—')+item('Курс','1')+item('Поток','4')+
   item('Вуз','СГМУ')+item('Дата регистрации',cardData?registration:hint,'double')
}
async function readCard(){
 if(!telegram||keyboard||cardData||cardPending||!approvedOrigin()||!tg()?.initData)return
 cardPending=true
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),9000)
 try{
   const response=await fetch('https://nedovrach.devs.surf/api/card',{
     method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',
     referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:controller.signal,
     body:JSON.stringify({initData:tg().initData})
   })
   if(!response.ok)throw Object.assign(new Error('unavailable'),{status:response.status})
   const profile=await response.json()
   if(typeof profile.name!=='string'||typeof profile.registered!=='string')throw Error()
   cardData=profile
   cardStatus=0
 }catch(e){cardStatus=Number.isInteger(e?.status)?e.status:502}
 finally{
   clearTimeout(timer)
   cardPending=false
   const target=$('.card-info')
   if(target)target.innerHTML=cardDetails()
   const note=$('#nvr-profile-note');if(note)note.innerHTML=profileMessage()
 }
}
function studentCard(){
 return `<button type="button" class="student-card" data-flip aria-pressed="false" aria-label="Перевернуть карточку профиля">
   <span class="card-rotor">
    <span class="card-front">${avatar()}<img class="seal" src="seal.svg?v=2" alt="Печать Недоврач · O𝓒𝓛я40k">
     <span class="flip-mark">${icon('ArrowRight')}</span></span>
    <span class="card-back" aria-hidden="true"><span class="card-info" id="card-content" aria-live="polite">${cardDetails()}</span>
     <span class="flip-mark">${icon('ArrowRight')}</span></span>
   </span></button>`
}
function profile(){
 const name=[user?.first_name,user?.last_name].filter(Boolean).join(' ')
 return `${studentCard()}<div class="identity"><div><h2>${esc(name||'Профиль')}</h2>
 ${user?.username?'<p>@'+esc(user.username)+'</p>':''}</div></div>
 <div id="nvr-profile-note">${profileMessage()}</div>
 <dl><dt>Статус</dt><dd>${roleNames[role]||(telegram?'Откройте /app':'Гость')}</dd>
 ${ownGroup?'<dt>Группа в боте</dt><dd>'+ownGroup+'</dd>':''}</dl>
 <dl>${user?.id?'<dt>Telegram ID</dt><dd>'+esc(user.id)+'</dd>':''}
 <dt>Университет</dt><dd>СГМУ</dd><dt>Специальность</dt><dd>Лечебное дело</dd>
 <dt>Курс и поток</dt><dd>1 курс · 4 поток</dd><dt>Расписание</dt><dd>${groupName()}</dd></dl>
 <button class="row action" data-help="faq">FAQ · Вопросы и ответы ${icon('ChevronRight')}</button>
 ${telegram?action('profile','Профиль в боте')+action('app','Обновить роль через бота'):''}
 ${['admin','headman'].includes(role)?action('headman','Панель старосты'):''}
 ${role==='admin'?action('admin','Админ-панель'):''}
 <div id="nvr-yearbook-entry" hidden></div>
 <footer>Выбор группы здесь меняет только расписание. Для изменения группы в боте откройте /profile.</footer>`
}
const motion=matchMedia('(prefers-reduced-motion: no-preference)')
function top(){
 const oldTab=$('nav .active')?.getBoundingClientRect()
 $('header').innerHTML=`<div class="wrap"><button class="brand" data-page="home"><img src="logo.svg" alt="">Недоврач</button>
 <nav>${Object.entries(tabs).map(([key,[pic,name]])=>`<button class="${page===key?'active':''} ${key}" data-page="${key}">${icon(pic)}${name}</button>`).join('')}</nav>
 <label class="group">${groupName()} ${icon('ChevronDown')}<select aria-label="Группа"><option value="">Без группы</option>${['29','30'].map(n=>`<option ${group===n?'selected':''} value="${n}">${n} группа</option>`).join('')}</select></label>
 <button class="avatar" aria-label="Профиль" data-page="profile">${avatar()}</button></div>`
 const current=$('nav .active')
 current.setAttribute('aria-current','page')
 const rect=current.getBoundingClientRect()
 if(oldTab?.width&&rect.width&&motion.matches&&oldTab.left!==rect.left){
   current.style.setProperty('--offset',(oldTab.left-rect.left)+'px')
   current.style.setProperty('--stretch',oldTab.width/rect.width)
   current.classList.add('sliding')
 }
 $('select').onchange=e=>{group=e.target.value;save(storeKey+'.group',group);navigate()}
}
function holidayActive(){
 const day=today()
 return day>='2026-12-31'&&day<='2027-01-15'
}
let holiday=holidayActive(),heroIndex=0,heroTimer
function applySeason(){
 document.body.classList.toggle('holiday',holiday)
 if(holiday&&motion.matches){
   import('./fireworks.js?v=1').then(({startFireworks})=>{
     if(holiday&&motion.matches)startFireworks()
   }).catch(()=>{})
 }else document.dispatchEvent(new Event('stop-fireworks'))
}
applySeason()
motion.addEventListener?.('change',applySeason)
function updateIce(){
 const day=today()
 const stage=day<'2026-12-22'||day>'2027-01-15'?0:Math.min(9,Math.max(1,Math.round((date(day)-date('2026-12-22'))/86400000)+1))
 document.body.dataset.ice=String(stage)
 document.body.style.setProperty('--ice-level',String(stage/9))
}
updateIce()
function refreshSeason(){
 updateIce()
 if(holiday!==holidayActive()){
   holiday=!holiday
   heroIndex=0
   applySeason()
   if(data&&page==='home')render()
 }
}
document.addEventListener('visibilitychange',refreshSeason)
setInterval(refreshSeason,60000)
function hero(){
 const now=today(),list=items(now),name=user?.first_name||greetingName
 return `<section class="hero" data-day="${now}" aria-label="Главное" aria-roledescription="Карусель">
 ${holiday?`<div class="hero-slide celebration">
 <h2>С Новым <strong>2027</strong> годом!</h2>
 <picture>
 <source media="(prefers-reduced-motion: reduce)" srcset="sky-logo.webp">
 <img src="sky-logo.gif" draggable="false" width="704" height="396" alt="Салют в форме логотипа Недоврача в ночном небе над Волгой">
 </picture>
 </div>`:''}
 <div class="hero-slide greeting"><div class="hero-copy">
 <small>${icon('Snowflake')}<span>${fmt(now,{weekday:'long'})}, ${label(now)}</span></small>
 <h1>${name?'Привет, '+esc(name)+'!':'Привет, студент!'}</h1>
 <p>${!group?'Выберите группу для расписания':list.length?'Сегодня <b>'+count(list.length)+'</b> · Начало в <b>'+list[0][0].split('-')[0]+'</b>':'На сегодня занятий нет'}</p>
 <button class="primary" data-help="ask">Задать вопрос ${icon('MessageCircle')}</button></div></div>
 <div class="hero-slide candy"><div class="hero-copy">
 <h2>Для добавления своей группы в бота обратитесь администратору</h2>
 <button class="primary" data-help="write">Написать ${icon('MessageCircle')}</button></div></div>
 <div class="hero-controls">
 ${[...(holiday?['С Новым 2027 годом!']:[]),'Приветствие','Добавление группы'].map((title,i)=>`<button aria-label="${title}" data-slide="${i}"></button>`).join('')}
 </div></section>`
}
function scheduleSlide(){
 clearTimeout(heroTimer)
 const root=$('.hero')
 if(!root||document.hidden||help.open||!motion.matches||root.querySelector(':focus-visible'))return
 heroTimer=setTimeout(()=>showSlide(heroIndex+1),10000)
}
function showSlide(index){
 const root=$('.hero')
 if(!root)return
 const slides=root.querySelectorAll('.hero-slide')
 index=(index+slides.length)%slides.length
 heroIndex=index
 slides.forEach((slide,i)=>{
   slide.inert=i!==index
   slide.setAttribute('aria-hidden',String(i!==index))
 })
 root.querySelectorAll('[data-slide]').forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===index)))
 scheduleSlide()
}
function bindHero(){
 clearTimeout(heroTimer)
 const root=$('.hero')
 if(!root)return
 showSlide(heroIndex)
 let start,blockClick=false,lastWheel=0
 root.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   blockClick=false
   start={x:e.clientX,y:e.clientY}
   clearTimeout(heroTimer)
   e.target.setPointerCapture(e.pointerId)
 }
 root.onpointercancel=()=>{start=null;scheduleSlide()}
 root.onpointerup=e=>{
   if(!start||!e.isPrimary)return
   const dx=e.clientX-start.x,dy=e.clientY-start.y
   start=null
   if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.3){
     blockClick=true
     showSlide(heroIndex+(dx<0?1:-1))
   }else scheduleSlide()
 }
 root.onclick=e=>{
   if(blockClick&&e.detail){blockClick=false;e.stopPropagation();return}
   const dot=e.target.closest('[data-slide]')
   if(dot)showSlide(Number(dot.dataset.slide))
 }
 root.onwheel=e=>{
   if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)||Math.abs(e.deltaX)<3)return
   if(e.timeStamp-lastWheel>450||!lastWheel)showSlide(heroIndex+Math.sign(e.deltaX))
   lastWheel=e.timeStamp
 }
 root.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   showSlide(heroIndex+(e.key==='ArrowRight'?1:-1))
   root.querySelectorAll('[data-slide]')[heroIndex].focus({preventScroll:true})
 }
 root.onfocusin=scheduleSlide
 root.onfocusout=()=>queueMicrotask(scheduleSlide)
}
document.addEventListener('visibilitychange',scheduleSlide)
motion.addEventListener?.('change',scheduleSlide)
function schedule(){
 if(!group)return `<section class="panel timetable"><h2>Расписание</h2><p>Выберите учебную группу</p>
 <div class="pick">${['29','30'].map(n=>`<button data-group="${n}">${n} группа ${icon('ArrowRight')}</button>`).join('')}</div></section>`
 const monday=add(selected,-((date(selected).getUTCDay()+6)%7))
 const list=items(selected)
 const weekend=data[group][selected]?.find(([,name])=>/🎉|🎄/.test(name))
 return `<section class="panel timetable"><div class="title"><h2>Расписание</h2><div class="controls">
 <button data-step="-7" aria-label="Предыдущая неделя">${icon('ChevronLeft')}</button>
 <label class="month">${fmt(selected,{month:'long'})} ${date(selected).getUTCFullYear()}${icon('ChevronDown')}<input type="date" aria-label="Выбрать дату" value="${selected}"></label>
 <button data-step="7" aria-label="Следующая неделя">${icon('ChevronRight')}</button></div></div>
 <div class="week">${Array.from({length:7},(_,i)=>{
 const d=add(monday,i)
 return `<button data-day="${d}" aria-pressed="${selected===d}" class="${d===today()?'now':''}">${fmt(d,{weekday:'short'})}<b>${date(d).getUTCDate()}</b></button>`}).join('')}</div>
 <div class="line"><b>${selected===today()?'Сегодня':fmt(selected,{weekday:'long'})}, ${label(selected)}</b>${selected===today()?`<span>${count(list.length)}</span>`:'<button data-day="'+today()+'">Сегодня</button>'}</div>
 ${list.map(([time,raw],i)=>{
 const [name,lecture]=course(raw),[start,end]=time.split(/[-–]/)
 const pic=/хим/i.test(name)?'FlaskConical':/био/i.test(name)?'Dna':/истор|государ/i.test(name)?'Landmark':/язык/i.test(name)?'Languages':/псих/i.test(name)?'Brain':/анатом|помощ/i.test(name)?'HeartPulse':'BookOpen'
 return `<button class="lesson c${i%4}" data-subject="${subjectKey(name)}"><time>${start}${end?'<em>'+end+'</em>':''}</time><i>${icon(pic)}</i><div><b>${esc(name)}</b><em>${i+1} пара${lecture?' · Лекция':''}</em></div>${icon('ChevronRight')}</button>`}).join('')||`<p>${weekend?esc(weekend[1]):selected<'2026-10-01'||selected>'2026-12-31'?'Загружены только октябрь — декабрь 2026.':'Занятий в расписании нет.'}</p>`}
 ${canEdit()&&(group===ownGroup||role==='admin')?action('edit','Изменить расписание в боте'):''}
 <footer>Базовое расписание · Замены смотрите в боте</footer></section>`
}
function quick(){
 return `<aside class="panel"><h2>Быстрый доступ</h2>${[['books','Учебные материалы','18 дисциплин'],['tasks','Домашние задания',telegram?(ownGroup?ownGroup+' группа':'В Telegram'):'Вход через Telegram'],['profile','Профиль',roleNames[role]||groupName()]].map(([key,title,hint],i)=>`<button class="row c${[1,2,0][i]}" data-page="${key}"><i>${icon(tabs[key][0])}</i><div><b>${title}</b><em>${hint}</em></div>${icon('ChevronRight')}</button>`).join('')}</aside>`
}
function results(){
 const q=query.toLowerCase().trim()
 if(subject&&!section&&!q){
  const files=data.books[subject].files
  return Object.entries(data.sections).map(([key,title],i)=>{
   const n=key==='all'?files.length:files.filter(f=>f.section===key).length
   return !n?'':`<button class="row c${i%4}" data-section="${key}"><i>${icon('LibraryBig')}</i><div>${esc(title)}<em>Файлов · ${n}</em></div>${icon('ChevronRight')}</button>`
  }).join('')
 }
 return Object.entries(data.books).map(([key,{name,files}],i)=>{
  if(subject&&key!==subject)return ''
  if(!q&&!subject)return `<button class="row c${i%4}" data-subject="${key}"><i>${icon('BookOpen')}</i><div>${esc(name)}<em>Файлов · ${files.length}</em></div>${icon('ChevronRight')}</button>`
  return files.filter(f=>(!section||section==='all'||section===f.section)&&(name+' '+f.title).toLowerCase().includes(q)).map(f=>{
    const inner=`<div>${esc(f.title)}<em>${esc(name)} · ${f.size} МБ</em></div>${icon(telegram?'MessageCircle':'ExternalLink')}`
    return telegram?`<button class="row" data-action="file_${f.id}">${inner}</button>`:`<a class="row" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
  }).join('')
 }).join('')||'<p>Ничего не найдено. Попробуйте другое название.</p>'
}
function homework(){
 if(!telegram)return '<h2>Домашние задания</h2><p>Для доступа к ДЗ группы откройте /app в Telegram.</p>'
 const options=data.subjects.map(name=>`<option>${esc(name)}</option>`).join('')
 const create=keyboard?`<details><summary>Добавить ДЗ · группа ${ownGroup}</summary>
 <form id="homework"><select aria-label="Предмет">${options}</select>
 <textarea required maxlength="3500" placeholder="Задание к следующей паре" aria-label="Текст задания"></textarea>
 <button class="primary">Сохранить ДЗ</button></form></details>`:action('addhw','Добавить ДЗ в боте')
 return `<h2>Домашние задания</h2>
 ${ownGroup?action('homework','ДЗ и напоминания · '+ownGroup+' группа'):action('app','Открыть с группой из бота')}
 ${canEdit()&&ownGroup?create:''}
 ${canEdit()&&!keyboard&&ownGroup?action('quick','Открыть форму ДЗ в Mini App'):''}`
}
function panel(){
 if(page==='books')return `${subject?'<button class="back" data-back>'+icon('ChevronLeft')+'Назад <span>'+(section?'к разделам':originPage?'к расписанию':'к дисциплинам')+'</span></button>':''}
  <h2>${esc(section?data.sections[section]:data.books[subject]?.name||'Учебные материалы')}</h2>
 ${section?'<p>'+esc(data.books[subject].name)+'</p>':''}
 <input type="search" value="${esc(query)}" placeholder="Поиск по предметам и файлам" aria-label="Поиск">
 <em>${telegram?'Выберите файл, чтобы получить его в чате с ботом.':'Файлы откроются на портале СГМУ.'}</em>
 <div id="results">${results()}</div>`
 if(page==='profile')return profile()
 if(!telegram||keyboard)return homework()
 return `${homework()}<h2 class="personal">Личные задачи</h2><p>На этом устройстве</p><form id="personal"><input required maxlength="240" aria-label="Новая задача" placeholder="Добавить задачу"><button class="primary" aria-label="Добавить">${icon('Plus')}</button></form>
 ${tasks.map((t,i)=>`<div class="row"><button class="task" data-toggle="${i}" aria-pressed="${t.done}"><i>${t.done?icon('Check'):''}</i>${esc(t.name)}</button><button data-delete="${i}" aria-label="Удалить">${icon('Trash2')}</button></div>`).join('')}`
}
const help=document.createElement('dialog')
help.className='help'
help.setAttribute('aria-labelledby','help-title')
document.body.append(help)
const answers=[
 ['Как посмотреть расписание?', 'Откройте главное меню для расписания на сегодня или выберите «Расписание» в профиле бота. В приложении нажмите на пару, чтобы открыть материалы.'],
 ['Где найти домашнее задание?', 'В боте откройте «Профиль» → «ДЗ» → «Загруженные ДЗ».'],
 ['Как добавить дисциплину в профиль?', 'В боте откройте «Дисциплины», затем каталог материалов. Выберите предмет и нажмите «Добавить дисциплину».'],
 ['Почему нет расписания на нужную дату?', 'В боте доступны только опубликованные и загруженные месяцы.'],
 ['Откуда берутся учебные материалы?', 'Каталог собран с официального образовательного портала el.sgmu.ru и включает материалы по дисциплинам первого курса лечебного факультета. Бот хранит файлы в исходном виде.'],
 ['Это бесплатно?', 'Да, доступ к каталогу бесплатный.'],
 ['Не вижу свою группу', 'Напишите разработчику @OCELLLLLLLLLLLLLLL, чтобы запросить добавление группы.'],
 ['Что делать, если бот не работает?', 'Возможно, идут технические работы. Попробуйте открыть бота позже. Если проблема остаётся, напишите в поддержку.']
]
let helpPath=[],draft=''
function draftKey(){
 return user?.id?'nedovrach.support.'+user.id:null
}
function rememberQuestion(text){
 draft=text
 const key=draftKey()
 if(!key)return
 try{
   if(text)localStorage.setItem(key,JSON.stringify({text,until:Date.now()+86400000}))
   else localStorage.removeItem(key)
 }catch{}
}
function restoreQuestion(){
 if(draft||!draftKey())return
 try{
   const saved=JSON.parse(read(draftKey()))
   if(saved?.until>Date.now()&&typeof saved.text==='string')draft=saved.text
   else localStorage.removeItem(draftKey())
 }catch{}
}
let sendingQuestion=false
async function submitQuestion(text){
 if(sendingQuestion)return
 const form=$('#question'),status=$('#support-status')
 const field=form.querySelector('textarea'),button=form.querySelector('[type=submit]')
 if(!telegram){status.textContent='Откройте приложение в Telegram.';return}
 if(keyboard){
   try{
     status.textContent='Дождитесь номера обращения в чате с ботом.'
     send('support',{text})
   }catch{status.textContent='Не удалось отправить вопрос. Попробуйте ещё раз.'}
   return
 }
 sendingQuestion=true
 form.setAttribute('aria-busy','true')
 field.readOnly=true
 button.disabled=$('#clear-question').disabled=true
 button.textContent='Отправляем…'
 status.textContent='Ждём подтверждения Telegram…'
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),15000)
 try{
   const response=await fetch('https://nedovrach.devs.surf/api/support',{
     method:'POST',headers:{'Content-Type':'application/json'},
     credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
     signal:controller.signal,body:JSON.stringify({text,initData:tg().initData})
   })
   if(response.status===401){
     status.textContent='Откройте Mini App заново в Telegram и повторите отправку.'
   }else if(response.status===429){
     status.textContent='Подождите немного перед следующей отправкой.'
   }else if(response.ok&&(await response.json()).ok===true){
     rememberQuestion('')
     field.value=''
     status.textContent='Вопрос отправлен администратору.'
   }else throw Error()
 }catch{
   status.textContent='Не удалось подтвердить отправку. Текст сохранён. Попробуйте позже.'
 }finally{
   clearTimeout(timeout)
   sendingQuestion=false
   form.removeAttribute('aria-busy')
   field.readOnly=false
   button.disabled=$('#clear-question').disabled=false
   button.textContent='Отправить'
 }
}
function closeHelp(){
 if(sendingQuestion)return
 help.close()
 scheduleSlide()
 helpPath=[]
 if(page==='home'&&tg()?.isVersionAtLeast('6.1'))tg().BackButton.hide()
}
function backHelp(){
 if(sendingQuestion)return
 helpPath.pop()
 if(!helpPath.length){closeHelp();return}
 drawHelp()
}
help.oncancel=e=>{e.preventDefault();backHelp()}
function drawHelp(){
 const step=helpPath.at(-1)
 const title={ask:'Вопрос связан с ботом?',faq:'Частые вопросы',write:'Вопрос администратору'}[step]
 const backButton='<button type="button" class="secondary" data-return>Назад</button>'
 let body
 if(step==='ask')body=`<div class="choices"><button class="primary" data-help="faq">Да</button>
  <button class="secondary" data-help="write">Нет</button></div>`
 if(step==='faq')body=`<div class="faq-list">${answers.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}
 <p class="privacy">Бот учитывает посещения разделов и основные действия для общей статистики. Тексты сообщений в неё не включаются.</p>
 <div class="choices"><button class="primary" data-help="write">Техпомощь</button>${backButton}</div></div>`
 if(step==='write')restoreQuestion()
 if(step==='write')body=`<form id="question">
  <textarea aria-label="Текст вопроса" placeholder="Напишите свой вопрос…" maxlength="950" required minlength="5">${esc(draft)}</textarea>
  <p id="support-status" role="status">${!telegram?'Для отправки откройте Mini App в Telegram.':keyboard?'Бот пришлёт номер обращения в чат.':'Вопрос и ваш профиль Telegram получит администратор.'}</p>
  <div class="choices"><button class="primary" type="submit" ${telegram?'':'disabled'}>Отправить</button>${backButton}</div>
  <div class="support-tools">
  <button type="button" id="clear-question">Очистить</button></div></form>`
 help.innerHTML=`<button class="close-help" aria-label="Закрыть" data-close>×</button>
  <div class="help-content"><div class="invitation"><i class="c0">${icon(step==='faq'?'CircleHelp':'MessageCircle')}</i>
  <h2 id="help-title" tabindex="-1">${title}</h2></div>${body}</div>`
 if(!help.open)help.showModal()
 clearTimeout(heroTimer)
 help.scrollTop=0
 $('#help-title').focus({preventScroll:true})
 if(tg()?.isVersionAtLeast('6.1'))tg().BackButton.show()
 if(step!=='write')return
 const field=$('#question textarea')
 const status=$('#support-status'),hint=status.textContent
 field.oninput=()=>{
   rememberQuestion(field.value)
   field.setCustomValidity('')
   status.textContent=hint
 }
 $('#clear-question').onclick=()=>{field.value='';field.oninput();field.focus()}
 $('#question').onsubmit=e=>{
   e.preventDefault()
   const text=field.value.trim()
   if(text.length<5){
     field.setCustomValidity('Напишите хотя бы 5 символов.')
     field.reportValidity()
     return
   }
   rememberQuestion(field.value)
   submitQuestion(text)
 }
}
// Keep the bottom bar in place and animate only the visible viewport, even on long lists.
let transition
function navigate(direction=1,scroll=window.scrollY){
 const update=()=>{
   render()
   window.scrollTo(0,scroll)
 }
 if(!motion.matches)return update()
 document.documentElement.style.setProperty('--slide',direction*14+'px')
 if(!document.startViewTransition){
   update()
   main.animate?.([{opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:340,easing:'ease-out'})
   return
 }
 transition?.skipTransition()
 transition=document.startViewTransition(update)
 // Rapid taps can supersede a transition before the browser captures its first frame.
 transition.ready.catch(error=>{if(error.name!=='AbortError')console.warn(error.name)})
}
function back(){
 if(closeYearRecap())return
 if(help.open){backHelp();return}
 if(page!=='books'||!subject){go('home');return}
 query=''
 if(section){section='';navigate(-1,sectionScroll);return}
 subject=''
 if(originPage){page=originPage;originPage=''}
 navigate(-1,originScroll)
}
function render(){
 top()
 main.innerHTML=(page==='home'?hero():'')+`<div class="grid">${['home','schedule'].includes(page)?schedule():'<section class="panel">'+panel()+'</section>'}${quick()}</div>`
 bindHero()
 if(page==='profile')wireYearRecap(document.getElementById('nvr-yearbook-entry'),tg()?.initData,role==='admin')
 if($('[type=date]'))$('[type=date]').onchange=e=>{if(e.target.value){selected=e.target.value;navigate()}}
 if($('[type=search]'))$('[type=search]').oninput=e=>{query=e.target.value;$('#results').innerHTML=results()}
 if($('#homework'))$('#homework').onsubmit=e=>{
   e.preventDefault()
   const text=$('textarea').value.trim()
   if(text)send('savehw',{group:ownGroup,subject:$('#homework select').value,text})
 }
 if($('#personal'))$('#personal').onsubmit=e=>{e.preventDefault();const name=$('form input').value.trim();if(name){tasks.push({name,done:false});persist()}}
 const back=tg()?.BackButton
 if(back&&tg().isVersionAtLeast('6.1'))page==='home'?back.hide():back.show()
}
function persist(){save(storeKey,JSON.stringify(tasks));render()}
function go(key){
 const keys=Object.keys(tabs)
 const dir=keys.indexOf(key)<keys.indexOf(page)?-1:1
 page=key
 query=subject=section=originPage=''
 if(page==='home'||page==='schedule')selected=today()
 navigate(dir,0)
}
document.onclick=e=>{
 const b=e.target.closest('button');if(!b||!data)return
 const d=b.dataset
 if(d.cardRetry!==undefined){readCard();return}
 if(d.flip!==undefined){
   const flipped=b.getAttribute('aria-pressed')!=='true'
   b.setAttribute('aria-pressed',String(flipped))
   if(flipped)b.setAttribute('aria-describedby','card-content')
   else b.removeAttribute('aria-describedby')
   b.querySelector('.card-front').setAttribute('aria-hidden',String(flipped))
   b.querySelector('.card-back').setAttribute('aria-hidden',String(!flipped))
   if(flipped){
     readCard()
     b.querySelector('.card-info').innerHTML=cardDetails()
   }
   return
 }
 if(d.help){helpPath.push(d.help);return drawHelp()}
 if(d.return!==undefined)return backHelp()
 if(d.close!==undefined)return closeHelp()
 if(d.action)return send(d.action)
 if(d.back!==undefined)return back()
 if(d.page)return go(d.page)
 if(d.group){group=d.group;save(storeKey+'.group',group);navigate();return}
 if(d.toggle!==undefined){tasks[d.toggle].done=!tasks[d.toggle].done;return persist()}
 if(d.delete!==undefined){tasks.splice(+d.delete,1);return persist()}
 const previousDay=selected
 if(d.day)selected=d.day
 else if(d.step)selected=add(selected,+d.step)
 else if(d.subject&&data.books[d.subject]){
   originScroll=window.scrollY
   originPage=page==='books'?'':page
   page='books';subject=d.subject;query=section='';return navigate(1,0)
 }
 else if(d.section){sectionScroll=window.scrollY;section=d.section;query='';return navigate(1,0)}
 else return
 navigate(selected<previousDay?-1:1)
}
function showLogin(changed=false){
 document.body.classList.add('first-login')
 main.innerHTML=`<section class="welcome" aria-labelledby="login-title">
  <img src="logo.svg" width="72" height="90" alt="">
  <div class="invitation">
   <h1 id="login-title">Вход в Недоврач</h1>
   <p>${changed?'Имя пользователя или группа изменились. Подтвердите вход в боте ещё раз.':'Нажмите кнопку ниже, подтвердите вход в боте и откройте приложение ещё раз.'}</p>
  </div>
  <button class="primary" id="enter">Войти через Telegram ${icon('ArrowRight')}</button>
 </section>`
 $('#enter').onclick=()=>send(location.hostname==='nedovrach.devs.surf'?'login_surf':'login')
}
function decodeEntry(value){
 try{
   const entry=JSON.parse(value)
   if(entry?.reset&&entry.id&&Number.isSafeInteger(entry.gen))return entry
   if(entry&&Object.hasOwn(roleNames,entry.role)&&['','29','30'].includes(entry.ownGroup))return entry
 }catch{}
 return null
}
function readCloud(cloud){
 if(!cloud)return null
 return new Promise(resolve=>{
   const timeout=setTimeout(()=>resolve(null),1500)
   try{
     cloud.getItem('nedovrach_entry_v2',(err,value)=>{
       clearTimeout(timeout)
       resolve(err?null:decodeEntry(value))
     })
   }catch{clearTimeout(timeout);resolve(null)}
 })
}
function rememberEntry(key,entry,cloud){
 const encoded=JSON.stringify({...entry,saved:Date.now()})
 try{localStorage.setItem(key,encoded)}catch{}
 if(cloud){try{cloud.setItem('nedovrach_entry_v2',encoded)}catch{}}
}
// Wait for the official Telegram bridge on Mini App launches. Never interpret a URL role,
 // fragment or cached profile as authorization. Ordinary web visitors remain guests.
async function telegramBridge(){
 const launched=/(?:^|[&#?])tgWebApp(?:Data|Platform|Version)=/.test(location.hash)
 const keyboardMode=params.get('mode')==='keyboard'
 const ready=()=>{const a=tg();return a&&typeof a.ready==='function'&&typeof a.isVersionAtLeast==='function'&&(!!(a.initData&&a.initDataUnsafe?.user?.id)||(keyboardMode&&a.platform&&a.platform!=='unknown'))}
 if(ready())return tg()
 if(!launched&&!keyboardMode&&tg())return tg()
 const deadline=performance.now()+(launched||keyboardMode?3500:180)
 while(performance.now()<deadline){await new Promise(resolve=>setTimeout(resolve,45));if(ready())return tg();if(!launched&&!keyboardMode&&tg())break}
 return tg()
}
async function connect(){
 const app=await telegramBridge();if(!app||typeof app.ready!=='function'||typeof app.isVersionAtLeast!=='function')return false
 app.expand()
 if(app.isVersionAtLeast('6.1'))app.BackButton.onClick(back)
 user=app.initDataUnsafe?.user
 keyboard=params.get('mode')==='keyboard'&&!!app.platform&&app.platform!=='unknown'&&!user
 telegram=!!(user?.id&&app.initData)||keyboard
 if(!telegram){app.ready();return false}
 // Account-scoped display preferences only. Privileged actions are checked by the bot.
 const cloud=app.isVersionAtLeast('6.9')?app.CloudStorage:null
 const loadingCard=readCard()
 const remote=await readCloud(cloud)
 let hint=params.get('role')
 let fromBot=(keyboard||params.get('mode')==='inline')&&Object.hasOwn(roleNames,hint)
 let nextGroup=['29','30'].includes(params.get('group'))?params.get('group'):''
 if(keyboard){
   role=fromBot?hint:''
   ownGroup=nextGroup
   greetingName=remote?.name||''
   app.ready()
   return false
 }
 const id=String(user.id), key='nedovrach.entry.'+id
 const local=decodeEntry(read(key))
 let generation=Number(params.get('gen'))||0
 const explicitReset=params.get('reset')==='1'
 function clearPrivateData(){
   try{
     for(const k of [key,'nedovrach.tasks.'+id,'nedovrach.tasks.'+id+'.group',draftKey()])localStorage.removeItem(k)
   }catch{}
   draft=''
 }
 let cached=[local,remote].filter(c=>c&&(!c.id||c.id===id))
   .sort((a,b)=>(b.gen||0)-(a.gen||0)||(b.rev||0)-(a.rev||0)||(b.saved||0)-(a.saved||0))[0]
 let rev=Number(params.get('rev'))||0
 // With no saved entry or personal launch link, restore the verified menu first.
 if(!cached&&!fromBot&&!explicitReset&&!params.has('mode')){
   await loadingCard
   if(cardData&&Object.hasOwn(roleNames,cardData.role)){
     hint=cardData.role
     nextGroup=['29','30'].includes(cardData.group)?cardData.group:''
     generation=cardData.gen||0
     rev=cardData.rev||0
     fromBot=true
   }
 }
 const previousGen=cached?.gen||0
 if((explicitReset&&generation>=previousGen)||(cached?.reset&&(!fromBot||generation<=previousGen))){
   clearPrivateData()
   rememberEntry(key,{id,reset:true,gen:Math.max(generation,previousGen)},cloud)
   showLogin()
   app.ready()
   return true
 }
 if(fromBot&&generation>previousGen){
   clearPrivateData()
   cached=null
 }else if(local&&(local.gen||0)<previousGen){
   clearPrivateData()
 }
 const username=user.username||''
 const older=!!cached&&(generation<previousGen||rev<(cached.rev||0))
 const fresh=fromBot&&!older
 const confirmed=fresh&&params.get('confirmed')==='1'&&(!cached||rev>(cached.rev||0))
 const changed=cached?.pending||(!older&&params.get('changed')==='1')||
   (cached&&((cached.username!==undefined&&cached.username!==username)||
   (fresh&&cached.ownGroup!==nextGroup)))
 if((!cached&&!fresh)||(changed&&!confirmed)){
   if(cached&&changed&&!cached.pending){
     rememberEntry(key,{...cached,id,pending:true},cloud)
   }
   showLogin(!!changed)
   app.ready()
   return true
 }
 role=fresh?hint:cached.role
 ownGroup=fresh?nextGroup:cached.ownGroup
 const entry={id,username,role,ownGroup,gen:fresh?generation:previousGen,name:user.first_name||'',rev:fresh?rev:cached.rev||0}
 const same=remote&&!remote.pending&&Object.keys(entry).every(k=>entry[k]===remote[k])
 rememberEntry(key,entry,same?null:cloud)
 app.ready()
 return false
}
function loadTasks(){
 storeKey='nedovrach.tasks.'+(user?.id||'local')
 group=telegram?ownGroup:read(storeKey+'.group')
 if(!['29','30'].includes(group))group=''
 try{tasks=JSON.parse(read(storeKey)||'[]')}catch{tasks=[]}
}
// Telegram supplies the current user's display data on launch. Never send it to Pages.
if(!await connect()){
 loadTasks()
 try{data=await (await fetch('./data.json?v=3')).json();render()}catch(err){console.error(err);main.textContent='Не удалось загрузить расписание. Обновите страницу.'}
 setInterval(()=>{if(page==='home'&&$('.hero')?.dataset.day!==today()){selected=today();render()}},60000)
}

if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const fallback=()=>document.body.classList.add('soft-snow')
 import('./snow.js?v=7').then(({snow})=>{if(!snow($('#snow')))fallback()}).catch(fallback)
}
