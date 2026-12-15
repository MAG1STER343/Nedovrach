const {createDecipheriv,createHmac}=require('node:crypto')
const telegram=require('./_telegram')

module.exports=telegram(({body,user,token,res,fail})=>{
 if(typeof body.card!=='string'||body.card.length>1200)return fail(400)
 try{
   const packed=Buffer.from(body.card,'base64url')
   const key=createHmac('sha256',token).update('nedovrach/card/v1').digest()
   const cipher=createDecipheriv('aes-256-gcm',key,packed.subarray(0,12))
   cipher.setAAD(Buffer.from(String(user.id)))
   cipher.setAuthTag(packed.subarray(-16))
   const [name,registered]=JSON.parse(Buffer.concat([cipher.update(packed.subarray(12,-16)),cipher.final()]).toString())
   return res.status(200).json({name,registered})
 }catch{return fail(403)}
})
