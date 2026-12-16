const plan=[[0, 12, -1], [-1, 19, -1], [-7, 18, -1], [-2, 15, -1], [25, 17, -1], [-3, 17, -1], [-4, 17, -1], [1, 14, 0], [-5, 17, -1], [22, 11, -1], [2, 13, 2], [3, 18, 1], [4, 10, 2], [5, 9, 1], [6, 15, 1], [26, 0, -1], [7, 10, 0], [8, 7, 0], [9, 5, 1], [10, 11, 0], [24, 14, -1], [11, 16, 1], [23, 13, -1], [27, 0, -1], [12, 15, 1], [28, 0, -1], [13, 13, 1], [14, 11, 1], [15, 6, -1], [16, 14, 1], [29, 0, -1], [17, 12, -1], [18, 12, 1], [19, 10, 1], [20, 16, 2], [21, 10, -1]]
const catalog = {
  peroxidase: {title:'Turnip peroxidase', path:'enzymelab/assigned/', plan}
}
const base='https://stephenborish.github.io/simulations/'
const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
const valid=x=>typeof x==='string' && /^[0-9a-f]{64}$/.test(x)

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
 if(route==='/catalog')return Object.entries(catalog).map(([id,c])=>({id,title:c.title,url:base+c.path}))
 if(route==='/issue'||route==='/status'||route==='/replace'){
  const {sim,ids}=body
  if(!Object.hasOwn(catalog,sim)||!Array.isArray(ids)||!ids.length||ids.length>500||!ids.every(valid))throw Error('bad request')
  const {plan,path}=catalog[sim]
  if(route==='/replace' && ids.length!==1)throw Error('select one')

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
   const checks=plan.filter(x=>x[2]>=0)
   return {id,token:row.token,url:base+path,start:s.start,end:s.end,step:s.step,total:plan.length,
    first:checks.filter(([k,_,a])=>s.picks[k]?.[0]===a).length,
    correct:checks.filter(([k,_,a])=>s.picks[k]?.includes(a)).length,questions:checks.length}
  })
 }

 if(route!=='/step')throw Error('bad request')
 const {token,device,action,value,rev}=body
 if(!valid(token)||!valid(device))return {error:'link'}
 const row=await db.prepare('SELECT * FROM jobs WHERE token=?').bind(token).first()
 if(!row)return {error:'link'}
 const s=JSON.parse(row.state), {plan}=catalog[row.sim]
 if(s.device&&s.device!==device)return {error:'device'}
 if(action==='open'){
  if(!s.device){
   s.device=device;s.start=s.start||now;s.since=now
  }
 }else{
  if(!s.device||s.rev!==rev||s.end)return {error:'reload'}
  const [id,seconds,answer]=plan[s.step]
  if(now-s.since<seconds*1000-250)return {error:'wait'}
  const picks=s.picks[id]||[]
  if(action==='pick'){
   if(answer<0||!Number.isInteger(value)||value<0||value>2||picks.includes(value)||picks.includes(answer))return {error:'reload'}
   s.picks[id]=[...picks,value]
  }else if(action==='next'){
   if(answer>=0&&!picks.includes(answer))return {error:'reload'}
   s.step++;s.since=now
   if(s.step===plan.length)s.end=now
  }else return {error:'reload'}
  s.rev++
 }

 const state=JSON.stringify(s)
 if(state!==row.state){
  const result=await db.prepare('UPDATE jobs SET state=? WHERE token=? AND state=?').bind(state,token,row.state).run()
  if(result.meta.changes!==1)return {error:'reload'}
 }
 return {rev:s.rev,step:s.step,picks:s.picks,done:!!s.end}
}
