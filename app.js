import icons from './icons.js'
const $=s=>document.querySelector(s), main=$('main')
const icon=n=>`<svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[n]}</svg>`
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const params=new URLSearchParams(location.search)
const tg=()=>window.Telegram?.WebApp
let user,storeKey,tasks=[],group,data,stop,page='home',subject='',query=''
function read(k){try{return localStorage.getItem(k)}catch{return null}}
function save(k,v){try{localStorage.setItem(k,v)}catch{alert('Хранилище недоступно. Изменения сохранятся только до закрытия приложения.')}}
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Saratov'}).format(new Date())
const date=d=>new Date(d+'T12:00:00Z')
const add=(d,n)=>new Date(+date(d)+86400000*n).toISOString().slice(0,10)
const fmt=(d,options)=>date(d).toLocaleDateString('ru-RU',{...options,timeZone:'UTC'})
const label=d=>fmt(d,{day:'numeric',month:'long'})
let selected=today()
const tabs={home:['House','Главная'],schedule:['CalendarDays','Расписание'],books:['LibraryBig','Материалы'],tasks:['NotebookPen','Задания'],profile:['UserRound','Профиль']}
const courses={'ист.мед.':'История медицины','ист.россии':'История России','мед.био':'Медицинская биология','медиц.биология':'Медицинская биология','ин.яз':'Иностранный язык','проф.':'Профессиональная коммуникация','проф.коммуникация':'Профессиональная коммуникация','основы российской':'Основы российской государственности','физра':'Физическая культура','физра фок':'Физическая культура · ФОК'}
function course(raw){
 const lecture=/^Л( |био)/.test(raw)
 const text=lecture?raw.slice(1).trim():raw
 return [courses[text.toLowerCase()]||text[0].toUpperCase()+text.slice(1),lecture]
}
const items=d=>(data[group][d]||[]).filter(([time])=>/\d+:\d+/.test(time))
const count=n=>n+' '+(n===1?'пара':n>1&&n<5?'пары':'пар')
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
 ${!user?'<p>Откройте приложение через /app в Telegram, чтобы увидеть свой профиль.</p>':''}
 <dl>${user?.id?'<dt>Telegram ID</dt><dd>'+esc(user.id)+'</dd>':''}
 <dt>Университет</dt><dd>СГМУ</dd><dt>Специальность</dt><dd>Лечебное дело</dd>
 <dt>Курс и поток</dt><dd>1 курс · 4 поток</dd><dt>Расписание</dt><dd>${group} группа</dd></dl>
 <footer>Выбор группы здесь меняет только расписание. Для изменения группы в боте откройте /profile.</footer>`
}
function top(){
 $('header').innerHTML=`<div class="wrap"><button class="brand" data-page="home"><img src="logo.svg" alt="">Недоврач</button>
 <nav>${Object.entries(tabs).map(([key,[pic,name]])=>`<button class="${page===key?'active':''} ${key}" data-page="${key}">${icon(pic)}${name}</button>`).join('')}</nav>
 <label class="group">${group} группа ${icon('ChevronDown')}<select aria-label="Группа">${['29','30'].map(n=>`<option ${group===n?'selected':''} value="${n}">${n} группа</option>`).join('')}</select></label>
 <button class="avatar" aria-label="Профиль" data-page="profile">${avatar()}</button></div>`
 $('select').onchange=e=>{group=e.target.value;save('group',group);render()}
}
function hero(){
 const now=today(),list=items(now),name=user?.first_name
 return `<section class="hero" data-day="${now}" data-group="${group}" data-name="${esc(user?.first_name||'')}" ><canvas aria-hidden="true"></canvas><div>
 <small>${icon('Snowflake')}<span>${fmt(now,{weekday:'long'})}, ${label(now)}</span></small>
 <h1>${name?'Привет, '+esc(name)+'!':'Привет, студент!'}</h1>
 <p>${list.length?'Сегодня <b>'+count(list.length)+'</b> · Начало в <b>'+list[0][0].split('-')[0]+'</b>':'На сегодня занятий в расписании нет'}</p>
 <button class="primary" data-page="schedule">Моё расписание ${icon('ArrowRight')}</button></div></section>`
}
function schedule(){
 const monday=add(selected,-((date(selected).getUTCDay()+6)%7))
 const list=items(selected)
 const weekend=data[group][selected]?.find(([,name])=>/🎉|🎄/.test(name))
 return `<section class="panel"><div class="title"><h2>Расписание</h2><div class="controls">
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
 return `<div class="lesson c${i%4}"><time>${start}${end?'<em>'+end+'</em>':''}</time><i>${icon(pic)}</i><div><b>${esc(name)}</b><em>${i+1} пара${lecture?' · Лекция':''}</em></div></div>`}).join('')||`<p>${weekend?esc(weekend[1]):selected<'2026-10-01'||selected>'2026-12-31'?'Загружены только октябрь — декабрь 2026.':'Занятий в расписании нет.'}</p>`}
 <footer>Базовое расписание · Замены смотрите в боте</footer></section>`
}
function quick(){
 const left=tasks.filter(t=>!t.done).length
 return `<aside class="panel"><h2>Быстрый доступ</h2>${[['books','Учебные материалы','18 дисциплин'],['tasks','Мои задания',left?'Осталось выполнить · '+left:'Личный список'],['profile','Профиль','СГМУ · '+group+' группа']].map(([key,title,hint],i)=>`<button class="row c${[1,2,0][i]}" data-page="${key}"><i>${icon(tabs[key][0])}</i><div><b>${title}</b><em>${hint}</em></div>${icon('ChevronRight')}</button>`).join('')}</aside>`
}
function results(){
 const q=query.toLowerCase().trim()
 return Object.entries(data.books).map(([key,books],i)=>{
 if(subject&&key!==subject)return ''
 if(!q&&!subject)return `<button class="row c${i%4}" data-subject="${esc(key)}"><i>${icon('BookOpen')}</i><div>${esc(key)}<em>Файлов · ${books.length}</em></div>${icon('ChevronRight')}</button>`
 return books.filter(([name])=>(key+' '+name).toLowerCase().includes(q)).map(([name,url])=>`<a class="row" href="${esc(url)}" target="_blank" rel="noopener noreferrer"><div>${esc(name)}<em>${esc(key)}</em></div>${icon('ExternalLink')}</a>`).join('')
 }).join('')||'<p>Ничего не найдено. Попробуйте другое название.</p>'
}
function panel(){
 if(page==='books')return `${subject?'<button class="back" data-page="books">← Все дисциплины</button>':''}<h2>${esc(subject||'Учебные материалы')}</h2><input type="search" value="${esc(query)}" placeholder="Поиск по предметам и файлам" aria-label="Поиск"><div id="results">${results()}</div>`
 if(page==='profile')return profile()
 const bot=params.get('bot')
 return `<h2>Мои задания</h2><p>Личный список на этом устройстве</p><form><input required maxlength="240" aria-label="Новое задание" placeholder="Добавить задание"><button class="primary" aria-label="Добавить">${icon('Plus')}</button></form>
 ${tasks.map((t,i)=>`<div class="row"><button class="task" data-toggle="${i}" aria-pressed="${t.done}"><i>${t.done?icon('Check'):''}</i>${esc(t.name)}</button><button data-delete="${i}" aria-label="Удалить">${icon('Trash2')}</button></div>`).join('')}
 ${/^[a-z0-9_]{4,32}bot$/i.test(bot||'')?`<a class="row" href="https://t.me/${bot}?start=homework">Задания старосты в Telegram ${icon('ExternalLink')}</a>`:'<footer>Задания старосты доступны в боте через /profile → Д/З.</footer>'}`
}
function render(){
 const previous=$('.hero')
 const keep=previous&&page==='home'&&previous.dataset.day===today()&&previous.dataset.group===group&&previous.dataset.name===(user?.first_name||'')
 if(!keep){stop?.();stop=null}
 top()
 main.innerHTML=(page==='home'?hero():'')+`<div class="grid">${['home','schedule'].includes(page)?schedule():'<section class="panel">'+panel()+'</section>'}${quick()}</div>`
 const h=$('.hero')
 if(keep)h.replaceWith(previous);else if(h&&!matchMedia('(prefers-reduced-motion: reduce)').matches) import('./snow.js').then(({snow})=>{if(h.isConnected)stop=snow(h)}).catch(()=>{})
 if($('[type=date]'))$('[type=date]').onchange=e=>{if(e.target.value){selected=e.target.value;render()}}
 if($('[type=search]'))$('[type=search]').oninput=e=>{query=e.target.value;$('#results').innerHTML=results()}
 if($('form'))$('form').onsubmit=e=>{e.preventDefault();const name=$('form input').value.trim();if(name){tasks.push({name,done:false});persist()}}
 const back=tg()?.BackButton
 if(back&&tg().isVersionAtLeast('6.1'))page==='home'?back.hide():back.show()
}
function persist(){save(storeKey,JSON.stringify(tasks));render()}
function go(key){page=key;query=subject='';if(page==='home'||page==='schedule')selected=today();render();window.scrollTo(0,0)}
document.onclick=e=>{
 const b=e.target.closest('button');if(!b||!data)return
 const d=b.dataset
 if(d.page)return go(d.page)
 if(d.toggle!==undefined){tasks[d.toggle].done=!tasks[d.toggle].done;return persist()}
 if(d.delete!==undefined){tasks.splice(+d.delete,1);return persist()}
 if(d.day)selected=d.day
 else if(d.step)selected=add(selected,+d.step)
 else if(d.subject){subject=d.subject;query='';window.scrollTo(0,0)}
 else return
 render()
}
function connect(){
 const app=tg();if(!app)return
 app.ready();app.expand()
 if(app.isVersionAtLeast('6.1'))app.BackButton.onClick(()=>go('home'))
 user=app.initDataUnsafe?.user
 if(data){loadTasks();render()}
}
function loadTasks(){
 storeKey='nedovrach.tasks.'+(user?.id||'local')
 try{tasks=JSON.parse(read(storeKey)||'[]')}catch{tasks=[]}
}
// Telegram supplies the current user's display data on launch. Never send it to Pages.
if(tg())connect();else $('script[async]').addEventListener('load',connect)
group=[params.get('group'),read('group')].find(n=>['29','30'].includes(n))||'30'
loadTasks()
try{data=await (await fetch('./data.json')).json();render()}catch(err){console.error(err);main.textContent='Не удалось загрузить расписание. Обновите страницу.'}
setInterval(()=>{if(page==='home'&&$('.hero')?.dataset.day!==today()){selected=today();render()}},60000)

