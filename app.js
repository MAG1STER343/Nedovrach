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
const botName='OCELLLLLLLLLLBot'
let section='',originPage='',originScroll=0,keyboard=false,role='',ownGroup='',telegram=false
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
function profile(){
 const name=[user?.first_name,user?.last_name].filter(Boolean).join(' ')
 return `<div class="identity">${avatar()}<div><h2>${esc(name||'Профиль')}</h2>
 ${user?.username?'<p>@'+esc(user.username)+'</p>':''}</div></div>
 ${!telegram?'<p>Для входа откройте /app в Telegram.</p>':''}
 <dl><dt>Статус</dt><dd>${roleNames[role]||(telegram?'Откройте /app':'Гость')}</dd>
 ${ownGroup?'<dt>Группа в боте</dt><dd>'+ownGroup+'</dd>':''}</dl>
 <dl>${user?.id?'<dt>Telegram ID</dt><dd>'+esc(user.id)+'</dd>':''}
 <dt>Университет</dt><dd>СГМУ</dd><dt>Специальность</dt><dd>Лечебное дело</dd>
 <dt>Курс и поток</dt><dd>1 курс · 4 поток</dd><dt>Расписание</dt><dd>${groupName()}</dd></dl>
 ${telegram?action('profile','Профиль в боте')+action('app','Обновить роль через бота'):''}
 ${['admin','headman'].includes(role)?action('headman','Панель старосты'):''}
 ${role==='admin'?action('admin','Админ-панель'):''}
 <footer>Выбор группы здесь меняет только расписание. Для изменения группы в боте откройте /profile.</footer>`
}
function top(){
 $('header').innerHTML=`<div class="wrap"><button class="brand" data-page="home"><img src="logo.svg" alt="">Недоврач</button>
 <nav>${Object.entries(tabs).map(([key,[pic,name]])=>`<button class="${page===key?'active':''} ${key}" data-page="${key}">${icon(pic)}${name}</button>`).join('')}</nav>
 <label class="group">${groupName()} ${icon('ChevronDown')}<select aria-label="Группа"><option value="">Без группы</option>${['29','30'].map(n=>`<option ${group===n?'selected':''} value="${n}">${n} группа</option>`).join('')}</select></label>
 <button class="avatar" aria-label="Профиль" data-page="profile">${avatar()}</button></div>`
 $('select').onchange=e=>{group=e.target.value;save(storeKey+'.group',group);render()}
}
function hero(){
 const now=today(),list=items(now),name=user?.first_name
 return `<section class="hero" data-day="${now}"><div>
 <small>${icon('Snowflake')}<span>${fmt(now,{weekday:'long'})}, ${label(now)}</span></small>
 <h1>${name?'Привет, '+esc(name)+'!':'Привет, студент!'}</h1>
 <p>${!group?'Выберите группу для расписания':list.length?'Сегодня <b>'+count(list.length)+'</b> · Начало в <b>'+list[0][0].split('-')[0]+'</b>':'На сегодня занятий в расписании нет'}</p>
 <button class="primary" data-page="schedule">${group?'Моё расписание':'Выбрать группу'} ${icon('ArrowRight')}</button></div></section>`
}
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
 if(page==='books')return `${subject?'<button class="back" data-back>← '+(section?'К разделам':originPage?'Назад к расписанию':'Все дисциплины')+'</button>':''}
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
function back(){
 if(page!=='books'||!subject){go('home');return}
 query=''
 if(section){section='';render();window.scrollTo(0,0);return}
 subject=''
 if(originPage){page=originPage;originPage=''}
 render();window.scrollTo(0,originScroll)
}
function render(){
 top()
 main.innerHTML=(page==='home'?hero():'')+`<div class="grid">${['home','schedule'].includes(page)?schedule():'<section class="panel">'+panel()+'</section>'}${quick()}</div>`
 if($('[type=date]'))$('[type=date]').onchange=e=>{if(e.target.value){selected=e.target.value;render()}}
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
function go(key){page=key;query=subject=section=originPage='';if(page==='home'||page==='schedule')selected=today();render();window.scrollTo(0,0)}
document.onclick=e=>{
 const b=e.target.closest('button');if(!b||!data)return
 const d=b.dataset
 if(d.action)return send(d.action)
 if(d.back!==undefined)return back()
 if(d.page)return go(d.page)
 if(d.group){group=d.group;save(storeKey+'.group',group);render();return}
 if(d.toggle!==undefined){tasks[d.toggle].done=!tasks[d.toggle].done;return persist()}
 if(d.delete!==undefined){tasks.splice(+d.delete,1);return persist()}
 if(d.day)selected=d.day
 else if(d.step)selected=add(selected,+d.step)
 else if(d.subject&&data.books[d.subject]){
   originScroll=window.scrollY
   originPage=page==='books'?'':page
   page='books';subject=d.subject;query=section='';window.scrollTo(0,0)
 }
 else if(d.section){section=d.section;query='';window.scrollTo(0,0)}
 else return
 render()
}
function showLogin(){
 document.body.classList.add('first-login')
 main.innerHTML=`<section class="welcome" aria-labelledby="login-title">
  <img src="logo.svg" width="72" height="90" alt="">
  <div class="invitation">
   <h1 id="login-title">Вход в Недоврач</h1>
   <p>Нажмите кнопку ниже, подтвердите вход в боте и откройте приложение ещё раз.</p>
  </div>
  <button class="primary" id="enter">Войти через Telegram ${icon('ArrowRight')}</button>
 </section>`
 $('#enter').onclick=()=>send(location.hostname==='nedovrach.devs.surf'?'login_surf':'login')
}
function connect(){
 const app=tg();if(!app)return false
 app.expand()
 if(app.isVersionAtLeast('6.1'))app.BackButton.onClick(back)
 user=app.initDataUnsafe?.user
 keyboard=params.get('mode')==='keyboard'&&!!app.platform&&app.platform!=='unknown'&&!user
 telegram=!!(user?.id&&app.initData)||keyboard
 if(telegram){
   // Only a display hint. The bot checks registration and permissions on each action.
   const key='nedovrach.entry.'+user?.id
   const hint=params.get('role')
   if((keyboard||params.get('mode')==='inline')&&Object.hasOwn(roleNames,hint)){
     role=hint
     ownGroup=['29','30'].includes(params.get('group'))?params.get('group'):''
     if(!keyboard){
       try{localStorage.setItem(key,JSON.stringify({role,ownGroup}))}catch{}
     }
   }else{
     let cached
     try{cached=JSON.parse(read(key))}catch{}
     if(!cached||!Object.hasOwn(roleNames,cached.role)){
       showLogin()
       app.ready()
       return true
     }
     role=cached.role
     ownGroup=['29','30'].includes(cached.ownGroup)?cached.ownGroup:''
   }
 }
 app.ready()
 return false
}
function loadTasks(){
 storeKey='nedovrach.tasks.'+(user?.id||'local')
 group=telegram&&params.get('mode')!=='login'&&params.has('group')?ownGroup:(read(storeKey+'.group')??ownGroup)
 if(!['29','30'].includes(group))group=''
 try{tasks=JSON.parse(read(storeKey)||'[]')}catch{tasks=[]}
}
// Telegram supplies the current user's display data on launch. Never send it to Pages.
if(!connect()){
 loadTasks()
 try{data=await (await fetch('./data.json?v=3')).json();render()}catch(err){console.error(err);main.textContent='Не удалось загрузить расписание. Обновите страницу.'}
 setInterval(()=>{if(page==='home'&&$('.hero')?.dataset.day!==today()){selected=today();render()}},60000)
}

if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const fallback=()=>document.body.classList.add('soft-snow')
 import('./snow.js?v=4').then(({snow})=>{if(!snow($('#snow')))fallback()}).catch(fallback)
}
