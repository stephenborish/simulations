import { DurableObject } from 'cloudflare:workers'
import {service} from './core.mjs'
const origin='https://stephenborish.github.io'
const headers={'Cache-Control':'no-store','Access-Control-Allow-Origin':origin,
 'Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS'}
export class Journal extends DurableObject{
 handle(route,body){
  return this.ctx.storage.transactionSync(()=>service(this.ctx.storage.sql,route,body))
 }
}
export default {
 async fetch(req,env){
  const {pathname}=new URL(req.url)
  if(req.method==='OPTIONS'&&pathname==='/step')return new Response(null,{headers})
  if(req.method!=='POST'||!env.ADMIN_KEY||env.ADMIN_KEY.length<32)return new Response(null,{status:403})
  if(pathname==='/step'){
   if(req.headers.get('Origin')!==origin)return new Response(null,{status:403})
  }else if(req.headers.get('Authorization')!=='Bearer '+env.ADMIN_KEY)return new Response(null,{status:403})
  if(+(req.headers.get('Content-Length')||Infinity)>(pathname==='/step'?1024:64000))return new Response(null,{status:413,headers})
  try{
   const result=await env.JOURNAL.getByName('school').handle(pathname,await req.json())
   return Response.json(result,{headers})
  }catch{return Response.json({error:'request'},{status:400,headers})}
 }
}
