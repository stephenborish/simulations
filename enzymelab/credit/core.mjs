import plan from './manifest.json' with {type:'json'}
const catalog = {
  peroxidase: {title:'Turnip peroxidase', path:'enzymelab/assigned/', plan}
}
const base='https://stephenborish.github.io/simulations/'
const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
const valid=x=>typeof x==='string' && /^[0-9a-f]{64}$/.test(x)
export function service(sql, route, body, now=Date.now()){
 const query=(...args)=>Array.from(sql.exec(...args))
 query('CREATE TABLE IF NOT EXISTS jobs (id TEXT PRIMARY KEY, sim TEXT NOT NULL, token TEXT UNIQUE, state TEXT NOT NULL)')
 if(route==='/catalog')return Object.entries(catalog).map(([id,c])=>({id,title:c.title,url:base+c.path}))
 if(route==='/issue'||route==='/status'||route==='/replace'){
  const {sim,ids}=body
  if(!Object.hasOwn(catalog,sim)||!Array.isArray(ids)||!ids.length||ids.length>500||!ids.every(valid))throw Error('bad request')
  const {plan,path}=catalog[sim]
  if(route==='/replace' && ids.length!==1)throw Error('select one')
  return ids.map(id=>{
   let row=query('SELECT * FROM jobs WHERE id=?',id)[0]
   if(!row&&route==='/issue'){
    row={id,sim,token:hex(),state:JSON.stringify({step:0,rev:0,start:0,end:0,picks:{}})}
    query('INSERT INTO jobs VALUES(?,?,?,?)',id,sim,row.token,row.state)
   }
   if(!row||row.sim!==sim)throw Error('assignment mismatch')
   const s=JSON.parse(row.state)
   if(route==='/replace'&&!s.end&&row.token===body.previous){
    row.token=hex()
    delete s.device
    s.rev++
    query('UPDATE jobs SET token=?,state=? WHERE id=?',row.token,JSON.stringify(s),id)
   }
   const checks=plan.filter(x=>x[2]>=0)
   return {id,token:row.token,url:base+path,start:s.start,end:s.end,step:s.step,total:plan.length,
    first:checks.filter(([k,_,a])=>s.picks[k]?.[0]===a).length,
    correct:checks.filter(([k,_,a])=>s.picks[k]?.includes(a)).length,questions:checks.length}
  })
 }
 if(route!=='/step')throw Error('bad request')
 const {token,device,action,value,rev}=body
 if(!valid(token)||!valid(device))return {error:'link'}
 const row=query('SELECT * FROM jobs WHERE token=?',token)[0]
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
 if(state!==row.state)query('UPDATE jobs SET state=? WHERE id=?',state,row.id)
 return {rev:s.rev,step:s.step,picks:s.picks,done:!!s.end}
}
