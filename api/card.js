const {createDecipheriv,createHmac}=require('node:crypto')
const telegram=require('./_telegram')

// The menu belongs to the signed-in Telegram account, even on a plain launch URL.
async function currentMenu(token,id){
 const response=await fetch('https://api.telegram.org/bot'+token+'/getChatMenuButton',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(4500),
   headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:id})
 })
 const reply=await response.json()
 if(!response.ok||!reply.ok)throw Error()
 const url=reply.result?.web_app?.url
 return url?new URL(url).searchParams:null
}

module.exports=telegram(async ({user,token,res,fail})=>{
 let menu
 try{menu=await currentMenu(token,user.id)}catch{return fail(502)}
 const card=menu?.get('card')
 if(!card||card.length>1200||menu.get('mode')!=='inline')return fail(404)
 try{
   const packed=Buffer.from(card,'base64url')
   const key=createHmac('sha256',token).update('nedovrach/card/v1').digest()
   const cipher=createDecipheriv('aes-256-gcm',key,packed.subarray(0,12))
   cipher.setAAD(Buffer.from(String(user.id)))
   cipher.setAuthTag(packed.subarray(-16))
   const [name,registered]=JSON.parse(Buffer.concat([cipher.update(packed.subarray(12,-16)),cipher.final()]).toString())
   return res.status(200).json({name,registered,group:menu.get('group'),role:menu.get('role'),
     gen:Number(menu.get('gen'))||0,rev:Number(menu.get('rev'))||0})
 }catch{return fail(403)}
})
