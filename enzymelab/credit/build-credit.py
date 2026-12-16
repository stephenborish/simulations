from pathlib import Path
import json
base=Path(__file__).resolve().parent
lab=base.parent if (base.parent/'class/player.js').exists() else None
def read(file):return (base/file).read_text()
html=(lab/'student/index.html').read_text() if lab else read('student.html')
js=(lab/'class/player.js').read_text() if lab else read('player.js')
def change(old,new):
 global js
 assert js.count(old)==1,old
 js=js.replace(old,new)
js=js[:js.index('function save(){')]+"""function save(){
 try{localStorage.setItem('notes:'+deviceKey,JSON.stringify(notes))}catch{}
}
"""+js[js.index('// Shuffle display'):]
change("   picks.push(index);save()", "   record('pick',index,()=>{\n   picks.push(index);save()")
change("  }\n  box.append(b)","   })\n  }\n  box.append(b)")
js=js[:js.index(" $('reset').onclick")]+""" $('reset').remove()
}
function studentNext(){
 if(!['chapter','answer','ended'].includes(phase)||!correct(STEPS[i]))return
 if(n()<passed)return load(order[n()+1])
 if(complete)return set('success')
 record('next',null,state=>{
  if(state.done){complete=true;set('success');return}
  passed=state.step
  load(order[passed])
 })
}
"""+js[js.index('function studentFinish()'):]
change('You answered all ', 'Credit recorded. You answered all ')
change('if(student)restore()\nupdate();',read('bridge.js')+'\n')
assert '</script' not in js
html=html.replace('<script src="../class/player.js"></script>','<script>'+js+'</script>').replace('../class/','https://stephenborish.github.io/simulations/enzymelab/class/')
server=read('server.gs').replace('MANIFEST',read('manifest.json')).replace('PLAYER_HTML',json.dumps(html,ensure_ascii=False))
(base/'Lab-Credit.txt').write_text(server)
(base/'preview.html').write_text(html)
