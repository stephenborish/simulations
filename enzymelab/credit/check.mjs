import {service} from './core.mjs'
import plan from './manifest.json' with {type:'json'}
import {DatabaseSync} from 'node:sqlite'
import {createHmac} from 'node:crypto'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const db=new DatabaseSync(':memory:')
const sql={exec:(q,...p)=>db.prepare(q).all(...p)}
const api=(route,data,now)=>service(sql,'/'+route,data,now)
let clock=10000
const id='a'.repeat(64),device='b'.repeat(64)
const data={sim:'peroxidase',ids:[id]}
const [{token}]=api('issue',data)
assert.equal(token,api('issue',data)[0].token)
let player={token,device}
const step=(action,value,rev)=>api('step',{...player,action,value,rev},clock)
assert.equal(step('next',null,0).error,'reload')
let st=step('open')
assert.equal(step('next',null,0).error,'wait')
assert.equal(api('step',{token,device:id,action:'open'}).error,'device')
for(const [k,sec,ans] of plan){
 clock+=sec*1000
 if(ans>=0){
  assert.equal(step('next',null,st.rev).error,'reload')
  if(k===1){
   st=step('pick',(ans+1)%3,st.rev)
   assert.equal(step('next',null,st.rev).error,'reload')
   const fresh=api('replace',{...data,previous:token})[0].token
   assert.notEqual(fresh,token)
   assert.equal(api('replace',{...data,previous:token})[0].token,fresh)
   assert.equal(step('open').error,'link')
   player={token:fresh,device:id}
   st=step('open')
   assert.equal(st.picks[k].length,1)
   clock+=sec*1000
  }
  st=step('pick',ans,st.rev)
 }
 const old=st.rev
 st=step('next',null,old)
 assert.equal(step('next',null,old).error,'reload')
}
assert.equal(st.done,true)
const [complete]=api('status',data)
assert.deepEqual([complete.correct,complete.step,complete.first],[18,36,17])
assert.equal(api('replace',{...data,previous:complete.token})[0].token,complete.token)
assert.equal(step('next',null,st.rev).error,'reload')
console.log('PASS · 36 scenes, 18 checks, retry, stale request, browser lock, replacement and final credit')
if(process.argv.includes('--bridge')){
 const row=api('issue',{sim:'peroxidase',ids:['d'.repeat(64)]})[0]
 console.log(row.token)
 const lines=await import('node:readline')
 lines.createInterface({input:process.stdin}).on('line',line=>console.log(JSON.stringify(api('step',JSON.parse(line),clock+=30000))))
}else{
 const roster=Array.from({length:50},(_,i)=>['mock'+i+'@malvernprep.org','Person '+i,i<25?'A':'B'])
 const sent=[],rows=[]
 let quota=10,interrupted=false,day='2026-12-01'
 const teacher={
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>({salt:'sample',HOST:'test.mock.workers.dev',ADMIN_KEY:'q'.repeat(32)})[k]})},
  Utilities:{computeHmacSha256Signature:(v,k)=>[...createHmac('sha256',k).update(v).digest()],formatDate:(d,z,fmt)=>fmt==='yyyy-MM-dd'?day:day+' 09:00'},
  MailApp:{getRemainingDailyQuota:()=>quota,sendEmail:m=>{if(interrupted)throw Error('lost response');sent.push(m);quota--}},
  SpreadsheetApp:{flush(){}},
  UrlFetchApp:{fetch:()=>({getResponseCode:()=>200,getContentText:()=>'creditGate'})}
 }
 vm.runInNewContext(readFileSync(new URL('./Teacher.gs',import.meta.url),'utf8'),teacher)
 Object.assign(teacher,{book_:()=>({getSpreadsheetTimeZone:()=>''}),locked_:f=>f(),api_:api,rows_:name=>name==='Roster'?roster:rows.map(r=>[...r]),
  store_:records=>rows.splice(0,rows.length,...records.map(r=>[...r])),report_:()=>{},
  tab_:()=>({getRange:n=>({setValues:([v])=>rows[n-2].splice(10,3,...v)})})})
 const spec={name:'Enzyme lab',sim:'peroxidase',sections:['A','B'],remind:false}
 const draft=teacher.preview(spec)
 assert.equal(draft.recipients.length,50)
 assert.equal(sent.length,0)
 assert.match(teacher.deliver(spec,draft.proof),/40 pending/)
 assert.throws(()=>teacher.deliver(spec,draft.proof),/list changed/)
 quota=100;interrupted=true
 assert.match(teacher.deliver(spec,teacher.preview(spec).proof),/1 to review/)
 interrupted=false
 assert.equal(teacher.preview(spec).review,1)
 teacher.deliver(spec,teacher.preview(spec).proof)
 assert.equal(new Set(sent.map(x=>x.body)).size,49)
 assert.equal(sent.length,49)
 assert.equal(teacher.preview(spec).recipients.length,0)
 spec.remind=true
 assert.equal(teacher.preview(spec).recipients.length,0)
 day='2026-12-02'
 const finished=rows[0][14]
 db.prepare('UPDATE jobs SET state=(SELECT state FROM jobs WHERE id=?) WHERE id=?').run(id,finished)
 assert.equal(teacher.preview(spec).recipients.length,48)
 teacher.deliver(spec,teacher.preview(spec).proof)
 assert.equal(teacher.preview(spec).recipients.length,0)
 assert.equal(sent.length,97)
 assert.ok(!sent.slice(49).some(m=>m.to===rows[0][2]))
 spec.remind=false;spec.name='Second lab';spec.sections=['A']
 assert.equal(teacher.preview(spec).recipients.length,25)
 roster.push(roster[0])
 assert.throws(()=>teacher.preview(spec),/duplicate/)
 console.log('PASS · 50 mock students, 10-message limit, duplicate send, interrupted delivery, targeted reminders, new assignment, duplicate address')
}
