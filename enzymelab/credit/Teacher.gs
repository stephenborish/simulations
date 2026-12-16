/** @OnlyCurrentDoc */
// Bound exclusively to a private teacher workbook. No web deployment.
const app=PropertiesService.getScriptProperties()
const columns=['Assignment','Section','School email','Student','Status','Steps','Correct','First try','Elapsed','Completed','Invitation','Reminder','Last action','Simulation','Record']
function onOpen(){
 if(!app.getProperty("salt")&&tab_("Delivery")&&tab_("Delivery").getLastRow()===1)app.setProperty("salt",Utilities.getUuid()+Utilities.getUuid())
 SpreadsheetApp.getUi().createMenu('Simulations')
 .addItem('Assign or remind','showPanel').addItem('Refresh progress','refresh')
 .addSeparator().addItem('Resend selected link','resend').addItem('Replace selected link','replaceLink')
 .addItem('Set up workbook','initialize').addToUi()
}
function book_(){return SpreadsheetApp.getActiveSpreadsheet()}
function tab_(name){return book_().getSheetByName(name)}
function initialize(){
 const specs={Roster:['School email','Student name','Section'],Delivery:columns,Progress:['Student','Section','School email']}
 for(const [name,labels] of Object.entries(specs)){
  if(tab_(name))continue
  const sh=book_().insertSheet(name)
  sh.getRange(1,1,1,labels.length).setValues([labels]).setBackground('#133f44').setFontColor('white').setFontWeight('bold')
  sh.setFrozenRows(1).setRowHeight(1,38).setHiddenGridlines(true)
  sh.setColumnWidths(1,labels.length,160)
  labels.forEach((v,i)=>{if(v==='School email'||v==='Assignment')sh.setColumnWidth(i+1,265)})
  if(name==='Delivery'){
   sh.hideColumns(14,2)
   sh.getRange('A1:O').createFilter()
  }
 }
 if(!app.getProperty('salt'))app.setProperty('salt',Utilities.getUuid()+Utilities.getUuid())
 book_().setActiveSheet(tab_('Roster'))
}
function settings_(){
 const host=app.getProperty('HOST'),key=app.getProperty('ADMIN_KEY')
 if(!/^[a-z0-9-]+[.][a-z0-9-]+[.]workers[.]dev$/.test(host)||!key||key.length<32||!app.getProperty('salt'))throw Error('Finish teacher setup before assigning.')
 return {host,key}
}
function api_(path,data){
 const {host,key}=settings_()
 const r=UrlFetchApp.fetch('https://'+host+'/'+path,{method:'post',followRedirects:false,muteHttpExceptions:true,
  headers:{Authorization:'Bearer '+key},contentType:'application/json',payload:JSON.stringify(data)})
 if(r.getResponseCode()!==200)throw Error('Could not verify progress. Check the service connection and try again.')
 return JSON.parse(r.getContentText())
}
function rows_(name,n){
 const sh=tab_(name)
 if(!sh)throw Error('Choose Simulations → Set up workbook first.')
 return sh.getLastRow()<2?[]:sh.getRange(2,1,sh.getLastRow()-1,n).getDisplayValues()
}
function clean_(v){
 const text=String(v).trim().replace(/\s+/g,' ')
 if(!text||text.length>100||/^[=+@-]/.test(text))throw Error('Use a short plain text title, name or section.')
 return text
}
function roster_(){
 const seen=new Set()
 return rows_('Roster',3).filter(r=>r.some(Boolean)).map(([mail,name,section])=>{
  mail=mail.toLowerCase().trim()
  if(!/^[a-z0-9][a-z0-9._+-]*@malvernprep\.org$/.test(mail)||seen.has(mail))throw Error('Check invalid or duplicate roster email '+mail)
  seen.add(mail)
  return [mail,clean_(name||mail.split('@')[0]),clean_(section)]
 })
}
function digest_(v){
 return Utilities.computeHmacSha256Signature(JSON.stringify(v),app.getProperty('salt')).map(b=>(b&255).toString(16).padStart(2,'0')).join('')
}
function key_(name,email){return digest_([name.toLowerCase(),email])}
function existing_(){
 const records=rows_('Delivery',columns.length),seen=new Set()
 records.forEach(r=>{
  if(!r[0]||r[14]!==key_(r[0],r[2])||seen.has(r[14]))throw Error('Delivery rows changed. Undo edits before sending.')
  seen.add(r[14])
 })
 return records
}
function locked_(fn){
 const lock=LockService.getScriptLock()
 if(!lock.tryLock(2000))throw Error('Another action is running. Wait for the report, then retry.')
 try{return fn()}finally{SpreadsheetApp.flush();lock.releaseLock()}
}
function stamp_(when,format='yyyy-MM-dd HH:mm'){
 return Utilities.formatDate(new Date(when),book_().getSpreadsheetTimeZone(),format)
}
function update_(r,s){
 if(s.id!==r[14])throw Error('Unexpected assignment record.')
 const secs=Math.floor((s.end-s.start)/1000)
 r.splice(4,6,s.end?'Complete':s.start?'In progress':'Not started',
  s.step+' of '+s.total,s.correct+' of '+s.questions,s.first+' of '+s.questions,
  s.end?Math.floor(secs/60)+'m '+secs%60+'s':'',s.end?stamp_(s.end):'')
}
function store_(records){
 if(!records.length)return
 const sh=tab_('Delivery')
 if(sh.getMaxRows()<records.length+1)sh.insertRowsAfter(sh.getMaxRows(),records.length+1-sh.getMaxRows())
 sh.getRange(2,1,records.length,columns.length).setNumberFormat('@').setValues(records)
 SpreadsheetApp.flush()
}
function report_(records){
 const titles=[...new Set(records.map(r=>r[0]))]
 const statuses=new Map(records.map(r=>[r[14],r[4]]))
 const data=roster_().map(([email,name,section])=>[name,section,email,...titles.map(t=>statuses.get(key_(t,email))||'—')])
 const sh=tab_('Progress'),w=titles.length+3
 if(w>sh.getMaxColumns())sh.insertColumnsAfter(sh.getMaxColumns(),w-sh.getMaxColumns())
 if(data.length>=sh.getMaxRows())sh.insertRowsAfter(sh.getMaxRows(),data.length+1-sh.getMaxRows())
 sh.clearContents()
 sh.getRange(1,1,1,w).setValues([['Student','Section','School email',...titles]]).setBackground('#133f44').setFontColor('white').setFontWeight('bold')
 if(data.length)sh.getRange(2,1,data.length,w).setValues(data).setBackgrounds(data.map(row=>row.map(v=>({'Complete':'#cdf2da','In progress':'#ffecb6','Not started':'#e9eff2'})[v]||'#ffffff')))
 if(titles.length)sh.setColumnWidths(4,titles.length,230)
 sh.setFrozenColumns(1)
}
function sync_(records){
 for(const sim of new Set(records.map(r=>r[13]))){
  const group=records.filter(r=>r[13]===sim)
  for(let i=0;i<group.length;i+=250){
   const batch=group.slice(i,i+250)
   api_('status',{sim,ids:batch.map(r=>r[14])}).forEach((s,k)=>update_(batch[k],s))
  }
 }
 store_(records);report_(records)
}
function refresh(){locked_(()=>{sync_(existing_());book_().setActiveSheet(tab_('Progress'))})}
function choices(){
 const sections=[...new Set(roster_().map(x=>x[2]))]
 if(!sections.length)throw Error('Paste your roster into the Roster tab first.')
 const assignments=Object.fromEntries(existing_().map(r=>[r[0],r[13]]))
 return {sections,assignments,catalog:api_('catalog',{})}
}
function candidates_(spec,records){
 const name=clean_(spec.name),sim=spec.sim
 const same=records.find(r=>r[0].toLowerCase()===name.toLowerCase())
 if(same&&(same[13]!==sim||same[0]!==name))throw Error('Choose the existing assignment or use a different name.')
 const byId=new Map(records.map(r=>[r[14],r]))
 const selected=roster_().filter(x=>spec.sections.includes(x[2]))
 if(!selected.length||selected.length>500)throw Error('Select between 1 and 500 students.')
 const today=stamp_(Date.now(),'yyyy-MM-dd')
 const candidates=[]
 let review=0
 for(const [mail,student,section] of selected){
  const id=key_(name,mail)
  const old=byId.get(id)
  if(old&&old[4]==='Complete')continue
  if(old&&[old[10],old[11]].some(x=>x.startsWith('Review'))){review++;continue}
  if(spec.remind){
   if(!old||!old[10].startsWith('Sent')||old[11].includes(today)||old[10].includes(today))continue
  }else if(old&&old[10].startsWith('Sent'))continue
  const row=old||[name,section,mail,student,'Not started','','','','','','','','',sim,id]
  candidates.push(row)
 }
 return {candidates,review,total:selected.length,proof:digest_([spec,candidates.map(r=>r[14])])}
}
function preview(spec){
 return locked_(()=>{
  const records=existing_()
  if(records.length)sync_(records)
  const {candidates,review,total,proof}=candidates_(spec,records)
  return {recipients:candidates.map(r=>r[2]),proof,total,review,quota:MailApp.getRemainingDailyQuota()}
 })
}
function sendOne_(row,no,s,col,remind){
 update_(row,s)
 if(s.end)return 'complete'
 const link=s.url+'#'+settings_().host+'/'+s.token
 if(!/^https:\/\/stephenborish\.github\.io\/simulations\/[a-z0-9_\/-]+\/#/.test(link)||!/^[0-9a-f]{64}$/.test(s.token))throw Error('Invalid assignment link.')
 const time=stamp_(Date.now())
 const cells=tab_('Delivery').getRange(no,11,1,3)
 row[col]='Review '+time
 row[12]='Check before resending'
 cells.setValues([row.slice(10,13)])
 SpreadsheetApp.flush()
 try{
  MailApp.sendEmail({to:row[2],name:'Dr. Borish',subject:(remind?'Reminder — ':'')+row[0],
   body:'Open your simulation here.\n\n'+link+'\n\nUse the same browser to continue. Keep this link private. Finish every step and answer each question correctly to receive credit.\n\nDr. Borish'})
 }catch(e){return 'review'}
 row[col]='Sent '+time
 row[12]=remind?'Reminder sent':'Link sent'
 cells.setValues([row.slice(10,13)])
 SpreadsheetApp.flush()
 return 'sent'
}
function deliver(spec,proof){
 return locked_(()=>{
  const start=Date.now(),records=existing_()
  const {candidates,proof:expected}=candidates_(spec,records)
  if(proof!==expected)throw Error('The list changed. Preview again before sending.')
  if(!candidates.length)return 'No messages needed.'
  const catalog=api_('catalog',{}),selected=catalog.find(s=>s.id===spec.sim)
  if(!selected)throw Error('Choose a registered simulation.')
  const page=UrlFetchApp.fetch(selected.url,{muteHttpExceptions:true,followRedirects:false})
  if(page.getResponseCode()!==200||!page.getContentText().includes('creditGate'))throw Error('The student page is not ready. No messages sent.')
  const states=api_('issue',{sim:spec.sim,ids:candidates.map(r=>r[14])})
  if(states.length!==candidates.length)throw Error('Could not verify every link.')
  candidates.forEach((r,i)=>{update_(r,states[i]);if(!records.includes(r))records.push(r)})
  store_(records)
  let quota=MailApp.getRemainingDailyQuota(),sent=0,review=0,done=0
  for(const [i,row] of candidates.entries()){
   if(quota<=0||Date.now()-start>230000)break
   const result=sendOne_(row,records.indexOf(row)+2,states[i],spec.remind?11:10,spec.remind)
   if(result==='complete'){done++;continue}
   quota--
   if(result==='review'){review++;break}
   sent++
  }
  report_(records)
  const left=candidates.length-sent-review-done
  return sent+' sent · '+done+' already complete · '+review+' to review · '+left+' pending.'+(left?' Preview again to resume.':'')+(review?' Check the Delivery tab before resending.':'')
 })
}
function resend(){single_(false)}
function replaceLink(){single_(true)}
function single_(replace){
 const ui=SpreadsheetApp.getUi(),sel=book_().getActiveRange(),n=sel.getRow()
 if(sel.getSheet().getName()!=='Delivery'||n<2||sel.getNumRows()!==1)throw Error('Select one row on Delivery.')
 const row=existing_()[n-2]
 if(!row)throw Error('Select a student with an assignment.')
 const label=(replace?'Revoke the old link and send a replacement':'Resend the same link')+' to '+row[2]+' for '+row[0]+'?'
 if(ui.alert(label,ui.ButtonSet.YES_NO)!==ui.Button.YES)return
 const result=locked_(()=>{
  const records=existing_(),r=records[n-2]
  if(JSON.stringify(r)!==JSON.stringify(row))throw Error('Selection changed. Try again.')
  if(MailApp.getRemainingDailyQuota()<1)throw Error('Daily email limit reached.')
  const data={sim:r[13],ids:[r[14]]}
  let [s]=api_('status',data)
  if(s.end)return 'Already complete.'
  if(replace)[s]=api_('replace',{...data,previous:s.token})
  if(r[11].startsWith('Review'))r[11]='Resolved by resend '+stamp_(Date.now())
  return sendOne_(r,n,s,10,false)
 })
 ui.alert(result)
}
function showPanel(){
 SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(`
<!doctype html>
<meta charset="utf-8">
<style>
*{box-sizing:border-box}body{margin:0 20px;font:15px/1.45 Arial;color:#12373b}
input,select,button{font:inherit;padding:9px;border:1px solid #9fb4b5;border-radius:5px}
select,input[type=text]{width:100%}label{display:block;margin:12px 0 4px;font-weight:bold}
#sections label{display:inline-block;margin:0 12px 6px 0;font-weight:normal}
button{background:#124a44;color:white;cursor:pointer;padding:10px 19px;border:0}
button:disabled{opacity:.5}#recipients{max-height:125px;overflow:auto;font-size:14px;color:#304949}
#status{white-space:pre-line}#actions{display:flex;gap:8px;margin:14px 0}
</style>
<form hidden>
<label for="task">Assignment</label><select id="task"><option value="">New assignment</option></select>
<label for="sim">Simulation</label><select id="sim"></select>
<label for="title">Email subject and assignment name</label>
<input id="title" type="text" maxlength="100" required>
<label>Sections</label><div id="sections"></div>
<label for="mode">Action</label><select id="mode"><option value="invite">Send missing invitations</option><option value="remind">Remind incomplete students</option></select>
<div id="actions"><button>Preview recipients</button><button type="button" id="send" hidden>Send</button></div>
</form>
<p role="status" id="status">Checking your roster…</p><div id="recipients"></div>
<script>
const el=id=>document.getElementById(id), form=document.querySelector('form')
let proof,spec
function clear(){
 el('send').hidden=true
 el('recipients').textContent=''
 el('status').textContent=''
 proof=null
}
function busy(value){for(const c of form.elements)c.disabled=value||(['sim','title'].includes(c.id)&&!!el('task').value)}
function fail(e){busy(false);clear();el('status').textContent=e.message+' Check Delivery before retrying.'}
form.oninput=clear
google.script.run.withFailureHandler(fail).withSuccessHandler(data=>{
 for(const sim of data.catalog)el('sim').add(new Option(sim.title,sim.id))
 for(const name of Object.keys(data.assignments))el('task').add(new Option(name,name))
 for(const section of data.sections){
  const label=document.createElement('label'),input=document.createElement('input')
  input.type='checkbox';input.value=section;label.append(input,section);el('sections').append(label)
 }
 el('task').onchange=()=>{
  const title=el('task').value
  el('title').value=title||el('sim').selectedOptions[0].text
  if(title)el('sim').value=data.assignments[title]
  el('mode').value='invite';busy(false)
 }
 el('sim').onchange=()=>el('title').value=el('sim').selectedOptions[0].text
 el('task').onchange()
 form.hidden=false;clear()
}).choices()
form.onsubmit=e=>{
 e.preventDefault();clear()
 spec={sim:el('sim').value,name:el('title').value.trim(),sections:[...document.querySelectorAll(':checked')].filter(c=>c.type==='checkbox').map(c=>c.value),remind:el('mode').value==='remind'}
 busy(true);el('status').textContent='Checking completion and previous messages…'
 google.script.run.withFailureHandler(fail).withSuccessHandler(r=>{
  busy(false);proof=r.proof
  const n=r.recipients.length,count=Math.min(r.quota,n)
  el('status').textContent=n+' eligible out of '+r.total+'. '+r.review+' need review.'+(n>count?' Daily quota allows '+count+' now.':'')+(spec.remind?' Students contacted today are excluded.':'')
  el('send').textContent=(spec.remind?'Send reminders':'Send invitations')+' ('+count+')'
  el('send').hidden=!count
  for(const email of r.recipients){const line=document.createElement('div');line.textContent=email;el('recipients').append(line)}
 }).preview(spec)
}
el('send').onclick=()=>{
 busy(true);el('status').textContent='Sending individual emails…'
 google.script.run.withFailureHandler(fail).withSuccessHandler(message=>{
  busy(false);clear();el('status').textContent=message
 }).deliver(spec,proof)
}
</script>
`).setWidth(525).setHeight(620),'Assign or remind')
}

function connectService(){
 if(!app.getProperty('ADMIN_KEY'))app.setProperty('ADMIN_KEY',Utilities.getUuid()+Utilities.getUuid()+Utilities.getUuid())
 app.setProperty('HOST','simulation-credit.stephenborish.workers.dev')
 const hash=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,app.getProperty('ADMIN_KEY'))
 console.log('Public fingerprint '+hash.map(b=>(b&255).toString(16).padStart(2,'0')).join(''))
}
function checkService(){
 const sim=api_('catalog',{})[0]
 const id=digest_(['service test',Utilities.getUuid()])
 const info={ids:[id],sim:sim.id}
 const [first]=api_('issue',info)
 const [repeat]=api_('issue',info)
 if(first.token!==repeat.token||first.total!==36||first.questions!==18)throw Error('Invitation test failed')
 const [replacement]=api_('replace',{...info,previous:first.token})
 if(first.token===replacement.token)throw Error('Replacement test failed')
 const [saved]=api_('status',info)
 if(saved.token!==replacement.token||saved.step!==0)throw Error('Storage check failed')
 console.log('Verified catalog, issue, duplicate prevention, replacement and status.')
}
