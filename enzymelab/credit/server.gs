const plan_ = MANIFEST;
const props_ = PropertiesService.getScriptProperties();
function onOpen(){
  SpreadsheetApp.getUi().createMenu('Lab credit')
    .addItem('Create missing links','issue_')
    .addItem('Refresh progress','sync_')
    .addItem('Replace selected link','replace_').addToUi();
}
function locked_(fn){
  const lock=LockService.getScriptLock();
  lock.waitLock(20000);
  try{return fn()}finally{lock.releaseLock()}
}
function issue_(){prepare_(0)}
function replace_(){
  const selection=SpreadsheetApp.getActiveRange();
  if(selection.getSheet().getName()!=='Students'||selection.getNumRows()!==1||selection.getRow()<2)throw Error('Select one student row.');
  prepare_(selection.getRow());
}
function prepare_(replace){
  const url=ScriptApp.getService().getUrl();
  if(!url||!url.endsWith('/exec'))throw Error('Deploy as a web app first.');
  const book=SpreadsheetApp.getActiveSpreadsheet(),sheet=book.getSheetByName('Students');
  if(sheet.getLastRow()<2)throw Error('Add school emails in column A first.');
  locked_(()=>{
    props_.setProperty('book',book.getId());
    const range=sheet.getRange(2,1,sheet.getLastRow()-1,9),rows=range.getValues();
    const seen=new Set(), changes={};
    rows.forEach((r,k)=>{
      const email=String(r[0]).trim().toLowerCase();
      if(!email&&!r[8])return;
      if(!/^[a-z0-9._+-]+@malvernprep\.org$/.test(email)||seen.has(email))throw Error('Check missing, invalid or duplicate address on row '+(k+2));
      seen.add(email);
      const key='lab:'+email;
      const old=props_.getProperty(key);
      const s=old?JSON.parse(old):{step:0,picks:{},start:0,end:0,rev:0};
      if(r[8]&&String(r[8]).split('#')[1]!==s.token)throw Error('Link and email mismatch on row '+(k+2)+'. Check the full row before continuing.');
      if(!s.token||replace===k+2){
        if(s.end&&replace)throw Error('Credit already recorded.');
        s.token=random_();s.device='';s.rev++;
        changes[key]=JSON.stringify(s);
      }
      r[8]=url+'#'+s.token;
    });
    if(Object.keys(changes).length)props_.setProperties(changes,false);
    sheet.getRange(2,9,rows.length,1).setValues(rows.map(r=>[r[8]]));
    SpreadsheetApp.flush();
  });
  sync_();
}
function random_(){return (Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,'')}
function sync_(){
  // Serialize sheet snapshots. No browser receives the roster or the report.
  locked_(()=>{
    const sheet=SpreadsheetApp.openById(props_.getProperty('book')).getSheetByName('Students');
    const rows=sheet.getRange(2,1,sheet.getLastRow()-1,9).getValues();
    const all=props_.getProperties();
    const values=rows.map(row=>{
      const raw=all['lab:'+String(row[0]).trim().toLowerCase()];
      if(!raw)return ['','','','','',''];
      const s=JSON.parse(raw);
      if(String(row[8]).split('#')[1]!==s.token)return ['Check link','','','','',''];
      const score=plan_.filter(([id,sec,a])=>a>=0&&s.picks[id]&&s.picks[id][0]===a).length;
      const correct=plan_.filter(([id,sec,a])=>a>=0&&s.picks[id]&&s.picks[id].includes(a)).length;
      return [s.end?'Complete':s.start?'In progress':'Not started',s.step,correct,score,
        s.end?(s.end-s.start)/86400000:'',s.end?new Date(s.end):''];
    });
    sheet.getRange(2,3,rows.length,6).setValues(values);
    SpreadsheetApp.flush();
  });
}
function doGet(){
  return HtmlService.createHtmlOutput(PLAYER_HTML).setTitle('Turnip peroxidase').addMetaTag('viewport','width=device-width, initial-scale=1');
}
function labEvent(token,device,rev,action,value){
  if(![token,device].every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)))return {error:'link'};
  const result=locked_(()=>{
    const all=props_.getProperties();
    const key=Object.keys(all).find(k=>k.startsWith('lab:')&&JSON.parse(all[k]).token===token);
    if(!key)return {error:'link'};
    const s=JSON.parse(all[key]);
    if(s.device&&s.device!==device)return {error:'device'};
    const now=Date.now();
    if(action==='open'){
      if(!s.device){
        s.device=device;s.start=s.start||now;s.since=now;
        props_.setProperty(key,JSON.stringify(s));
      }
    }else if(!s.device||rev!==s.rev||s.end){
      return {error:'reload'};
    }else{
      const [id,seconds,answer]=plan_[s.step];
      if(now-s.since<seconds*1000-250)return {error:'wait'};
      if(action==='pick'){
        const picks=s.picks[id]||[];
        if(answer<0||!Number.isInteger(value)||value<0||value>2||picks.includes(value)||picks.includes(answer))return {error:'reload'};
        picks.push(value);s.picks[id]=picks;
      }else if(action==='next'){
        if(answer>=0&&!(s.picks[id]||[]).includes(answer))return {error:'reload'};
        s.step++;s.since=now;
        if(s.step===plan_.length)s.end=now;
      }else return {error:'reload'};
      s.rev++;
      props_.setProperty(key,JSON.stringify(s));
    }
    return {rev:s.rev,step:s.step,picks:s.picks,done:!!s.end};
  });
  if(!result.error&&(action==='open'||result.done))sync_();
  return result;
}
