// Offline mock of the Apps Script services used by labEvent.
const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs')
const plan=require('./manifest.json')
let now=100000
const db={}, token='a'.repeat(64), device='b'.repeat(64)
const props={getProperties:()=>({...db}),setProperty:(k,v)=>db[k]=v}
const ctx={PropertiesService:{getScriptProperties:()=>props},Date:{now:()=>now},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})}}
vm.runInNewContext(fs.readFileSync(__dirname+'/Lab-Credit.txt','utf8'),ctx)
ctx.sync_=()=>{}
const reset=()=>db['lab:example']=JSON.stringify({token,step:0,rev:1,start:0,end:0,picks:{}})
const event=(...args)=>ctx.labEvent(token,device,...args)
reset()
assert.equal(ctx.labEvent(device,device,1,'open').error,'link')
assert.equal(event(1,'next').error,'reload')
let state=event(-1,'open')
assert.equal(ctx.labEvent(token,token,1,'open').error,'device')
assert.equal(event(1,'next').error,'wait')
for(const [id,time,answer] of plan){
  now+=time*1000
  if(answer>=0){
    assert.equal(event(state.rev,'next').error,'reload')
    assert.equal(event(state.rev,'pick',-1).error,'reload')
    state=event(state.rev,'pick',(answer+1)%3)
    assert.equal(event(-1,'open').picks[id].length,1)
    assert.equal(event(state.rev,'next').error,'reload')
    state=event(state.rev,'pick',answer)
  }
  const old=state.rev
  state=event(old,'next')
  assert.equal(event(old,'next').error,'reload')
}
assert.equal(state.step,36)
assert.equal(state.done,true)
assert.equal(Object.keys(state.picks).length,18)
const end=db['lab:example']
assert.equal(event(state.rev,'next').error,'reload')
assert.equal(event(-1,'open').done,true)
assert.equal(db['lab:example'],end)
console.log('Server checks passed')
if(process.argv.includes('--bridge')){
 reset()
 require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
  now+=30000
  console.log(JSON.stringify(ctx.labEvent(...JSON.parse(line))))
 })
}
