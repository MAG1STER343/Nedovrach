const {createHash}=require('node:crypto')
const telegram=require('./_telegram')
const recent=new Map()

function escapeHtml(s){
 return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
}

module.exports=telegram(async ({res,fail,body,token,admin,user})=>{
 if(!/^\d+$/.test(admin))return fail(503)
 const text=typeof body.text==='string'?body.text.trim():''
 if(text.length<5||text.length>950)return fail(400)

 // Best-effort suppression of double taps and retries on this instance.
 const now=Date.now()
 for(const [id,entry] of recent)if(entry.until<=now)recent.delete(id)
 const digest=createHash('sha256').update(text).digest('hex')
 const last=recent.get(user.id)
 if(last?.sent&&last.digest===digest)return res.status(200).json({ok:true})
 if(last&&now-last.at<12000)return fail(429)
 const entry={digest,at:now,until:now+60000,sent:false}
 recent.set(user.id,entry)
 const name=[user.first_name,user.last_name].filter(Boolean).join(' ').replace(/\s+/g,' ').slice(0,160)||'Пользователь'
 const handle=user.username?' @'+escapeHtml(user.username):''
 const message='<b>Вопрос из Mini App</b>\n<a href="tg://user?id='+user.id+'">'+escapeHtml(name)+'</a>'+handle+
   '\nID <code>'+user.id+'</code>\n\n'+escapeHtml(text)
 try{
   const result=await fetch('https://api.telegram.org/bot'+token+'/sendMessage',{
     method:'POST',redirect:'error',signal:AbortSignal.timeout(9000),
     headers:{'Content-Type':'application/json'},
     body:JSON.stringify({chat_id:admin,text:message,parse_mode:'HTML',link_preview_options:{is_disabled:true}})
   })
   const reply=await result.json()
   if(result.ok&&reply.ok===true&&reply.result?.message_id){
     entry.sent=true
     return res.status(200).json({ok:true})
   }
   return fail(result.status===429?429:502)
 }catch{return fail(502)}
})
