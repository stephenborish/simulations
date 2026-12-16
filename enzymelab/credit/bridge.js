const gate=document.createElement('dialog')
gate.id='creditGate'
gate.style.cssText='width:min(440px,90vw);height:auto;padding:28px;color:#102a38;background:white;font:20px/1.4 sans-serif'
document.body.append(gate)
gate.oncancel=e=>e.preventDefault()
document.addEventListener('keydown',e=>{if(gate.open)e.stopImmediatePropagation()},true)
let linkToken,deviceKey,revision,working=false
function message(line,button,callback){
 gate.replaceChildren(document.createTextNode(line))
 if(button){
  const b=document.createElement('button')
  b.textContent=button
  b.style.cssText='display:block;margin-top:18px;padding:10px 16px;color:white;background:#124d42;border:none;font:inherit;cursor:pointer'
  b.onclick=callback
  gate.append(b)
 }
 if(!gate.open)gate.showModal()
}
function record(action,value,accept){
 if(working)return
 working=true
 message(action==='open'?'Opening your lab…':'Saving…')
 const recover=()=>{
  working=false
  message('Couldn’t confirm your progress. Reconnect and check the last saved step.','Check progress',openLab)
 }
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),15000)
 fetch('https://'+creditHost+'/step',{
  method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',
  body:JSON.stringify({token:linkToken,device:deviceKey,rev:revision,action,value}),
  signal:controller.signal
 }).then(r=>{if(!r.ok)throw Error();return r.json()}).then(snapshot=>{
  working=false
  if(snapshot.error==='link')return message('Open the private lab link your teacher gave you.')
  if(snapshot.error==='device')return message('This link was started in another browser. Use that browser or ask your teacher for a replacement link.')
  if(snapshot.error==='wait')return message('Your scene is still finishing.','Try again',()=>record(action,value,accept))
  if(snapshot.error)return recover()
  revision=snapshot.rev
  gate.close()
  accept(snapshot)
 }).catch(recover).finally(()=>clearTimeout(timeout))
}
function openLab(){
 record('open',null,state=>{
  attempts={}
  for(const s of questions)attempts[s.id]=state.picks[STEPS.indexOf(s)]||[]
  notes=readLocal('notes:'+deviceKey)
  passed=Math.min(order.length-1,state.step)
  complete=state.done
  i=order[passed];watched=t=0;active=null
  $('all').parentElement.hidden=true
  set(complete?'success':i>=26?'chapter':'ready')
 })
}
message('Checking your link…')
const [creditHost,creditToken]=location.hash.slice(1).split('/')
function enterLab(){
 if(!/^[a-z0-9-]+[.][a-z0-9-]+[.]workers[.]dev$/.test(creditHost))return message('Open the complete link from your assignment email.')
 linkToken=creditToken
 if(!/^[a-f0-9]{64}$/.test(linkToken))return message('Open the private lab link your teacher gave you.')
 try{
  const key='lab:'+linkToken
  deviceKey=localStorage.getItem(key)
  if(!deviceKey){
   deviceKey=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('')
   localStorage.setItem(key,deviceKey)
   message('Use this browser to finish the lab. Your progress will be saved.','Begin lab',openLab)
  }else openLab()
 }catch{message('This browser blocks local storage. Open your link in a regular browser window that allows site storage.')}
}
enterLab()
