const {createHmac,timingSafeEqual}=require('node:crypto')
const origins=new Set(['https://nedovrach.devs.surf','https://nedovrach.vercel.app','https://mag1ster343.github.io'])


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

module.exports=handler=>async (req,res)=>{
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
 if(!token)return fail(503)
 let body
 try{body=req.body}catch{return fail(400)}
 const user=verifiedUser(body?.initData,token)
 if(!user)return fail(401)
 return handler({res,fail,body,token,admin,user})
}
