const {createHmac,timingSafeEqual,createHash}=require('node:crypto')
const origins=new Set(['https://nedovrach.devs.surf','https://nedovrach.vercel.app','https://mag1ster343.github.io'])
const recent=new Map()

function verifiedUser(raw,token){
 if(typeof raw!=='string'||raw.length>16384)return
 const fields=new URLSearchParams(raw)
 const hash=fields.get('hash')
 if(!/^[a-f0-9]{64}$/.test(hash)||new Set(fields.keys()).size!==fields.size)return
 fields.delete('hash')
 fields.sort()
 const data=Array.from(fields,([key,value])=>key+'='+value).join('\n')
 const key=createHmac('sha256','WebAppData').update(token).digest()
 const mac=createHmac('sha256',key).update(data).digest()
 if(!timingSafeEqual(mac,Buffer.from(hash,'hex')))return
 const age=Date.now()/1000-Number(fields.get('auth_date'))
 if(!Number.isFinite(age)||age< -60||age>21600)return
 try{
   const user=JSON.parse(fields.get('user'))
   if(Number.isSafeInteger(user.id)&&user.id>0&&!user.is_bot)return user
 }catch{}
}

function escapeHtml(s){
 return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
}

module.exports=async function support(req,res){
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Vary','Origin')
 const origin=req.headers.origin
 const fail=status=>res.status(status).json({ok:false})
 if(origin&&!origins.has(origin))return fail(403)
 if(origin)res.setHeader('Access-Control-Allow-Origin',origin)
 if(req.method==='OPTIONS'){
   res.setHeader('Access-Control-Allow-Methods','POST')
   res.setHeader('Access-Control-Allow-Headers','Content-Type')
   return res.status(204).end()
 }
 if(req.method!=='POST')return fail(405)
 if(req.headers['content-length']>32768)return fail(413)
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']))return fail(415)
 const token=process.env.NEDOVRACH_BOT_TOKEN?.trim()
 const admin=process.env.NEDOVRACH_ADMIN_ID?.trim()
 if(!token||!/^\d+$/.test(admin))return fail(503)
 let body
 try{body=req.body}catch{return fail(400)}
 const user=verifiedUser(body?.initData,token)
 if(!user)return fail(401)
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
}
