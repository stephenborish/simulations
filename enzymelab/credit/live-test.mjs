import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const source=readFileSync('live.js','utf8').replace('REPLACE_WITH_PUBLIC_DIGEST',createHash('sha256').update('test').digest('hex'))
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
const db=new DatabaseSync(':memory:')
const env={JOURNAL:{prepare(q){
 const stmt=db.prepare(q)
 return {args:[],bind(...args){this.args=args;return this},async run(){return {meta:stmt.run(...this.args)}},async first(){return stmt.get(...this.args)},async all(){return {results:stmt.all(...this.args)}}}
}}}
const post=async(path,body,secret='test')=>{
 const r=await worker.fetch(new Request('https://example.org/'+path,{method:'POST',body:JSON.stringify(body),headers:{Origin:'https://stephenborish.github.io',Authorization:'Bearer '+secret}}),env)
 if(r.status===403)return 403
 assert.equal(r.status,200)
 return r.json()
}
assert.equal(await post('catalog',{},'wrong'),403)
const sim=(await post('catalog',{}))[0].id
const ids=Array.from({length:500},(_,i)=>i.toString(16).padStart(64,'0'))
const info={sim,ids}
const group=await post('issue',info)
assert.equal(new Set(group.map(s=>s.token)).size,500)
assert.deepEqual(await post('issue',info),group)
const [one]=group
const open={token:one.token,device:ids[4],action:'open'}
const pair=await Promise.all([post('step',open),post('step',{...open,device:ids[3]})])
assert.equal(pair.filter(r=>!r.error).length,1)
const [newRow]=await post('replace',{sim,ids:[ids[0]],previous:one.token})
assert.notEqual(newRow.token,one.token)
assert.equal((await post('step',open)).error,'link')
open.token=newRow.token
let now=Date.now()
Date.now=()=>now
let state=await post('step',open)
const events=JSON.parse(readFileSync('manifest.json'))
for(const [id,seconds,answer] of events){
 now+=seconds*1000
 if(answer!==-1)state=await post('step',{...open,action:'pick',value:answer,rev:state.rev})
 const replies=await Promise.all([0,1].map(()=>post('step',{...open,action:'next',rev:state.rev})))
 assert.equal(replies.filter(r=>r.error==='reload').length,1)
 state=replies.find(r=>!r.error)
}
assert.ok(state.done)
assert.equal((await post('status',info))[0].correct,18)
console.log('PASS · Worker with local SQLite, 500 invitations, racing claims, duplicate advancement across 36 scenes, 18 correct')
