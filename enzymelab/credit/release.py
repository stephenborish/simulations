from pathlib import Path
s=Path('core.mjs').read_text()
head='const plan='+Path('manifest.json').read_text()+'\n'+s[s.index('const catalog'):s.index('export function')]
admin=s[s.index(" if(route==='/catalog')"):s.index('  return ids.map')]
summary=s[s.index('   const checks='):s.index(" if(route!=='/step')")]
grade=s[s.index(' const s=JSON.parse(row.state),'):s.index(' const state=JSON.stringify(s)')]
Path('live.js').write_text(head+"""
const origin='https://stephenborish.github.io'
const headers={'Cache-Control':'no-store','Access-Control-Allow-Origin':origin,
 'Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Max-Age':'3600'}
const digest=async str=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str))),b=>b.toString(16).padStart(2,'0')).join('')

export default {
 async fetch(req,env){
  const route=new URL(req.url).pathname
  if(req.method==='OPTIONS'&&route==='/step')return new Response(null,{headers})
  if(req.method==='GET'&&route==='/')return new Response('Simulation credit service. Open your private assignment link to begin.',{headers})
  if(req.method!=='POST')return new Response(null,{status:405})
  if(route==='/step'){
   if(req.headers.get('Origin')!==origin)return new Response(null,{status:403})
  }else{
   const auth=req.headers.get('Authorization')||''
   if(!auth.startsWith('Bearer ')||await digest(auth.slice(7))!==(env.PUBLIC_FINGERPRINT||"REPLACE_WITH_PUBLIC_DIGEST"))return new Response(null,{status:403})
  }
  const limit=route==='/step'?1024:64000
  if(Number(req.headers.get('Content-Length'))>limit)return new Response(null,{status:413,headers})
  try{
   const text=await req.text()
   if(text.length>limit)return new Response(null,{status:413,headers})
   const result=await execute(env.JOURNAL,route,JSON.parse(text))
   return Response.json(result,{headers})
  }catch{return Response.json({error:'request'},{status:400,headers})}
 }
}
async function execute(db,route,body,now=Date.now()){
 if(route==='/catalog'||route==='/issue')await db.prepare('CREATE TABLE IF NOT EXISTS jobs (id TEXT PRIMARY KEY, sim TEXT NOT NULL, token TEXT UNIQUE, state TEXT NOT NULL)').run()
"""+admin+"""
  if(route==='/issue'){
   const items=JSON.stringify(ids.map(id=>({id,token:hex()})))
   await db.prepare("INSERT OR IGNORE INTO jobs SELECT json_extract(value,'$.id'),?,json_extract(value,'$.token'),? FROM json_each(?)").bind(sim,JSON.stringify({step:0,rev:0,start:0,end:0,picks:{}}),items).run()
  }
  if(route==='/replace'&&valid(body.previous)){
   await db.prepare("UPDATE jobs SET token=?,state=json_set(json_remove(state,'$.device'),'$.rev',json_extract(state,'$.rev')+1) WHERE id=? AND token=? AND sim=? AND json_extract(state,'$.end')=0").bind(hex(),ids[0],body.previous,sim).run()
  }
  const rows=(await db.prepare('SELECT * FROM jobs WHERE id IN (SELECT value FROM json_each(?)) AND sim=?').bind(JSON.stringify(ids),sim).all()).results
  const indexed=new Map(rows.map(r=>[r.id,r]))
  return ids.map(id=>{
   const row=indexed.get(id),s=JSON.parse(row.state)
"""+summary+"""
 if(route!=='/step')throw Error('bad request')
 const {token,device,action,value,rev}=body
 if(!valid(token)||!valid(device))return {error:'link'}
 const row=await db.prepare('SELECT * FROM jobs WHERE token=?').bind(token).first()
 if(!row)return {error:'link'}
"""+grade+"""
 const state=JSON.stringify(s)
 if(state!==row.state){
  const result=await db.prepare('UPDATE jobs SET state=? WHERE token=? AND state=?').bind(state,token,row.state).run()
  if(result.meta.changes!==1)return {error:'reload'}
 }
 return {rev:s.rev,step:s.step,picks:s.picks,done:!!s.end}
}
""")
