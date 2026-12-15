// Product stage. World units are shared by the well, lid, cuvettes and pipettes.
function studio(T){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,canvas:$('product')})
 renderer.setSize(1100,700,false);renderer.localClippingEnabled=true
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(27,11/7,.1,90)
 function place(parent,o,x=0,y=0,z=0){parent.add(o);o.position.set(x,y,z);return o}
 const group=(p,...args)=>place(p,new T.Group(),...args)
 function texture(w,h,draw){
 const el=document.createElement('canvas');el.width=w;el.height=h
 const ctx=el.getContext('2d');draw(ctx)
 let tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
 }
 const env=texture(512,256,g=>{
 g.scale(.5,.5);g.fillStyle='#40454a';g.fillRect(0,0,1024,512)
 g.fillStyle='#bcbdbe';g.fillRect(0,265,1024,247)
 g.fillStyle='white';for(let x of [15,40,180,360,670,690,854])g.fillRect(x,85,x%3?13:75,210)
 g.fillRect(100,0,690,90)
 })
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env
 const key=place(scene,new T.DirectionalLight(0xfff4e4,2.05),-5,10,4)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7});key.shadow.normalBias=.018
 place(scene,new T.HemisphereLight(0xf3faff,0xc8b5a1,1.16))
 place(scene,new T.DirectionalLight(0xd7e8ff,1.55),5,3,-6)
 let root,anim,last=-1
 function mat(color,roughness=.42,metalness=.05,opacity=1){
 return new T.MeshStandardMaterial({color,roughness,metalness,opacity,transparent:opacity<1,depthWrite:opacity===1})
 }
 function mesh(p,geo,m,x,y,z){
 const obj=place(p,new T.Mesh(geo,m.isMaterial?m:mat(m)),x,y,z)
 obj.castShadow=!obj.material.transparent;obj.receiveShadow=true;return obj
 }
 const box=(p,x,y,z,w,h,d,m,r=.02)=>mesh(p,r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 const cyl=(p,x,y,z,r,h,m,bottom=r)=>mesh(p,new T.CylinderGeometry(r,bottom,h,48),m,x,y,z)
 const ring=(p,x,y,z,r,b,m)=>{let o=mesh(p,new T.TorusGeometry(r,b,10,64),m,x,y,z);o.rotation.x=-Math.PI/2;return o}
 function plane(p,x,y,z,w,h,tex,flat=true){
 let o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z)
 if(flat)o.rotation.x=-Math.PI/2;o.renderOrder=4;return o
 }
 function print(p,x,y,z,w,h,str,flat=true,bg='',color='#ffffff'){
 return plane(p,x,y,z,w,h,texture(Math.round(128*w/h),128,g=>{
 const tw=g.canvas.width
 if(bg){g.fillStyle=bg;g.fillRect(0,0,512,128)}
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font='bold 96px Arial'
 if(str==='◀'){g.beginPath();g.moveTo(9,64);g.lineTo(tw-9,9);g.lineTo(tw-9,119);g.fill()}
 else if(str==='⏻'){g.strokeStyle=color;g.lineWidth=13;g.beginPath();g.arc(tw/2,68,42,-.94,Math.PI+.94);g.stroke();g.fillRect(tw/2-6,6,12,64)}
 else g.fillText(str,tw/2,68,tw-5)
 }),flat)
 }
 const floor=mesh(scene,new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.16}),0,-.02,0)
 floor.rotation.x=-Math.PI/2;floor.castShadow=false
 function contact(p,x,z,w,d){
 let o=plane(p,x,.008,z,w,d,texture(256,256,g=>{
 let a=g.createRadialGradient(128,128,1,128,128,128);a.addColorStop(0,'#17201fd9');a.addColorStop(.6,'#312d283c');a.addColorStop(1,'#312d2800')
 g.fillStyle=a;g.fillRect(0,0,256,256)
 }));o.renderOrder=-2
 }
 function look(x,y,z,height,angle,up){
 const d=height/0.48, a=angle*Math.PI/180,b=up*Math.PI/180
 cam.position.set(x+d*Math.sin(a)*Math.cos(b),y+d*Math.sin(b),z+d*Math.cos(a)*Math.cos(b))
 cam.lookAt(x,y,z);cam.updateMatrixWorld()
 }
 function point(obj,x=0,y=0,z=0){
 let v=obj.localToWorld(new T.Vector3(x,y,z)).project(cam)
 return [(v.x+1)*550,(1-v.y)*350]
 }
 function callout(obj,title,x,y){
 let [a,b]=point(obj)
 path([a,b,x,y],null,'#fff',6);path([a,b,x,y],null,'#aa3b14',2)
 oval(a,b,9,9,'#ef571c','#fff',3);tag(x,y,title,'#182729')
 }
 function cell(p,x,y,z,ml){
 let obj=group(p,x,y,z),g=mat(0x96b9c9,.09,.37,.19),edge=mat(0x7896a6,.1,.65,.68)
 for(let k of [-1,1]){
 box(obj,k*.386,1.5,0,.03,3,.798,g,.008)
 box(obj,0,1.5,k*.385,.77,3,.03,g,.008)
 for(let q of [-1,1])box(obj,k*.39,1.5,q*.39,.023,3,.023,edge,.005)
 for(let j=-8;j<=8;j++)box(obj,j*.041,1.48,k*.397,.016,2.86,.013,mat(0xc3deea,.13,.6,.21),0)
 for(let h of [.075,2.98]){
 box(obj,0,h,k*.39,.8,.036,.031,edge,.007);box(obj,k*.39,h,0,.031,.036,.8,edge,.007)
 }
 }
 box(obj,0,.078,0,.79,.156,.79,mat(0xb4cbd5,.2,.4,.62))
 let liquid=box(obj,0,0,0,.735,1,.735,new T.MeshBasicMaterial({color:0x99d8ed,transparent:true,opacity:.68}),.02)
 liquid.renderOrder=-1
 function fill(vol,u=0){
 let h=Math.max(.001,vol*.75)
 liquid.visible=vol>.001;liquid.scale.y=h;liquid.position.y=.15+h/2
 liquid.material.color.set(0xb7e0ed).lerp(new T.Color(0xde791a),Math.min(1,u*3)).lerp(new T.Color(0x6f2506),clamp((u-.33)*1.5))
 liquid.material.opacity=.57+.42*u;g.opacity=.19-.15*u
 }
 fill(ml);return {obj,fill}
 }
 function tool(parent,pip=true){
 const o=group(parent),pl=group(o),shell=mat(0xe0e5e7,.24,.18),blue=0x175791
 cyl(o,0,.47,0,.11,.94,mat(0xb6dcf4,.2,.27,.65),.023)
 if(pip){
 cyl(o,0,1.37,0,.138,1,shell,.087)
 cyl(o,0,1.96,0,.26,.33,blue,.14)
 cyl(o,0,2.83,0,.265,1.43,shell,.245)
 cyl(o,0,3.56,0,.287,.17,blue)
 cyl(pl,0,3.87,0,.081,.62,0x657a87);cyl(pl,0,4.19,0,.242,.16,blue)
 box(o,0,2.72,.257,.39,.29,.056,0x182129)
 print(o,0,2.72,.289,.37,.225,'500',false)
 }else{
 cyl(o,0,2.1,0,.29,2.37,mat(0x9cbfd2,.21,.35,.27))
 cyl(o,0,.95,0,.29,.08,shell)
 cyl(o,0,3.29,0,.45,.06,shell)
 for(let n=0;n<=18;n++)box(o,-.05,1.1+.11*n,.29,n%3?.097:.23,.017,.014,0x344147,0)
 cyl(pl,0,3.14,0,.265,.17,0x293238);cyl(pl,0,4.33,0,.12,2.29,shell)
 cyl(pl,0,5.5,0,.442,.077,shell)
 }
 const stream=cyl(o,0,-1,0,.021,1,0x7eb9d4)
 return (x,y,z,f,len)=>{
 o.position.set(x,y,z);pl.position.y=-f*(pip?.26:1.97)
 stream.visible=f>0&&f<1&&len>0;stream.scale.y=Math.max(.01,len);stream.position.y=-len/2
 }
 }
 function meter(){
 const m=group(root),lid=group(m),charcoal=mat(0x303539,.46,.25),dark=0x171d21
 contact(m,0,0,9,6.8)
 box(m,0,.5,0,6.1,.97,4.8,charcoal,.22)
 box(m,0,1,0,6.08,.14,4.78,dark,.06)
 box(m,0,1.74,0,6.1,1.43,4.8,mat(0x484f55,.4,.16),.2)
 box(m,-1.3,2.46,0,3.16,.06,4.41,dark,.03)
 plane(m,-1.3,2.5,0,3.11,4.35,texture(940,1320,g=>{
 let bg=g.createLinearGradient(0,0,940,1290);bg.addColorStop(0,'#098b85');bg.addColorStop(1,'#00565c')
 g.fillStyle=bg;g.beginPath();g.roundRect(0,0,940,1320,52);g.fill();g.clip()
 g.fillStyle='#20262a';g.beginPath();g.moveTo(0,1030);g.lineTo(940,965);g.lineTo(940,1320);g.lineTo(0,1320);g.fill()
 g.fillStyle='white';g.textAlign='center'
 for(let j=0;j<52;j++)g.fillRect(48+j*7,54,j%3?2:6,83)
 g.font='bold 55px Arial';g.fillText('ID: 104829',671,112)
 g.font='bold 133px Arial';g.fillText('vernier',470,529)
 g.font='bold 82px Arial';g.fillText('Colorimeter',470,656)
 g.font='bold 66px Arial';[430,470,565,635].forEach((n,j)=>{g.fillText(n,124+j*231,797);g.fillText('nm',124+j*231,866)})
 g.strokeStyle='white';g.lineWidth=9;g.strokeRect(53,252,78,46);g.fillRect(135,263,13,24)
 g.beginPath();g.moveTo(816,242);g.lineTo(884,298);g.lineTo(847,331);g.lineTo(847,221);g.lineTo(884,250);g.lineTo(816,310);g.stroke()
 }))
 const led=(x,z)=>cyl(m,x,2.522,z,.091,.032,new T.MeshBasicMaterial({color:dark}))
 const red=led(-1.715,.925),status=led(-.42,-1.27),cal=led(-1.3,2.01)
 led(-2.45,.925);led(-.95,.925);led(-.2,.925);led(-2.15,-1.27)
 const btns=['‹','Cal','›','⏻'].map((s,j)=>{
 let o=group(m,j===3?-1.3:-2.28+.98*j,2.5,j===3?-1.27:1.55)
 cyl(o,0,.054,0,.389,.1,dark);cyl(o,0,.111,0,.33,.092,j===3?0xf6f9f8:0x3d454d,.37)
 print(o,0,.16,0,j===1?.52:.51,j===1?.32:.5,s,true,'',j===3?'#007575':'white')
 return o
 })
 box(m,1.13,2.48,0,1.04,.085,1.04,0x818589,.04)
 box(m,1.13,2.526,0,.926,.024,.926,0x070c0d)
 const arrow=print(m,1.86,2.47,0,.43,.44,'◀')
 box(lid,1.71,2.62,0,2.69,.285,4.85,charcoal,.13)
 for(let j=0;j<24;j++)box(lid,.51+j*.104,2.768,0,.06,.073,4.52,0x383d41,.029)
 box(lid,2.99,2.33,0,.17,.57,4.73,charcoal,.08)
 const cuv=cell(m,1.13,0,0,3)
 return ()=>{
 let insert=i===5||i===8,calibrating=i===6,add=[9,16,20].includes(i)
 let slide=insert?ease(.02,.28):calibrating?1-ease(.04,.2)+ease(.82,.91):i===10?1-ease(.01,.16):add?1-(i===9?0:ease(.69,.85)):0
 lid.position.x=2.24*slide
 cuv.obj.visible=insert||calibrating||add||i===10
 let lift=insert?1-ease(.46,.87):calibrating?2.4*ease(.91,1):0
 cuv.obj.position.y=-.42+lift*3.36
 if(insert)cuv.obj.position.y+=3*(1-ease(.21,.41))
 red.material.color.set(i===3&&t<.54?dark:0xff4120)
 status.material.color.set(i===3&&t<.16?dark:0x50ff92)
 cal.material.color.set(calibrating&&t>.45&&t<.72&&Math.floor(t*25)%2?0xff2610:dark)
 btns[1].position.y=2.5-.068*(ease(.36,.41)-ease(.46,.5))
 btns[3].position.y=2.5-(i===3?.065*(ease(.07,.14)-ease(.17,.21)):0)
 if(insert){
 look(1,2.99+.59*lift,0,7.88-2.09*ease(.38,.74)+ease(.82,1),37-27*ease(.42,.94),33+35*ease(.41,.95))
 if(t>.38&&t<.76)callout({localToWorld:()=>cuv.obj.localToWorld(new T.Vector3(.41,1.78,0))},'Clear face',878,113)
 else if(t>.76)callout(arrow,'Align here',853,132)
 else tag(540,84,'Slide open →')
 }else if(calibrating){
 let zoom=ease(.12,.34)-ease(.71,.9)
 look(-1.26*zoom,1.95+.6*zoom,1.25*zoom,7.1-4.03*zoom,-19+19*zoom,43+28*zoom)
 if(t<.33)callout(red,'470 nm',265,94)
 else if(t<.72)callout(cal,t<.46?'Hold Cal':'Release • Wait',786,112)
 else tag(543,89,t>.86?'Remove blank':'Absorbance ≈ 0.000',green)
 }else if(add){
 look(.89,3.1,0,7.3-.77*Math.sin(t*Math.PI),23-38*t,34+15*t)
 tag(211,91,i===16?'All enzyme':i===20?'500 µL H₂O₂':'500 µL enzyme')
 }else{
 look(0,1.58,0,7.2-.8*t,-27+22*t,39+12*t)
 if(i===3)callout(t<.29?btns[3]:t<.58?status:red,t<.29?'Power':t<.58?'ID 104829':'470 nm',748,85)
 if(i===21)tag(530,80,'470 nm   /   150 s   /   0.5 samples per second')
 }
 }
 }
 function tube(p,x,y,z,micro,cap,name){
 const o=group(p,x,y,z),h=micro?1.85:3.5,r=micro?.39:.48
 const plastic=mat(0xa5c9d7,.14,.34,cap?.31:.55)
 cyl(o,0,h*.63,0,r,h*.74,plastic)
 cyl(o,0,h*.13,0,r,h*.26,plastic,micro?.053:.33)
 const sol=group(o)
 cyl(sol,0,h*.413,0,r-.029,h*.31,micro?0xeac37d:0xa1d0dc)
 cyl(sol,0,h*.135,0,r-.029,h*.25,micro?0xeac37d:0xa1d0dc,micro?.045:.31)
 ring(o,0,h,0,r,.035,plastic)
 if(cap){
 cyl(o,0,h+.14,0,r+.061,.32,cap)
 for(let k=0;k<40;k++)cyl(o,Math.cos(k*.157)*(r+.061),h+.14,Math.sin(k*.157)*(r+.061),.014,.29,cap)
 }
 if(name){
 cyl(o,0,h*.644,0,r+.006,.6,0xfbfaf4)
 print(o,0,h*.644,r+.018,.81,.43,name,false,'#fcfcf9','#1a2428')
 }
 return {o,sol,h}
 }
 function pouring(x,y,small){
 let {o,h,sol}=tube(root,0,0,0,small,null,'')
 sol.visible=false
 const liquid=mat(small?0xffb544:0x82bfd2,.16,.19,.86)
 liquid.side=T.DoubleSide
 const surface=new T.Plane(new T.Vector3(0,-1,0),0)
 liquid.clippingPlanes=[surface]
 let r=small?.39:.48
 cyl(o,0,h*.51,0,r-.024,h*.98,liquid)
 let water=cyl(root,x,y,0,.035,1,small?0xffc75e:0x7cc2da)
 return ()=>{
 let f=ease(.32,.63),a=Math.atan(.44*h/r)*ease(.05,.32)+(1.58-Math.atan(.44*h/r))*f+.25*ease(.63,.7)
 o.rotation.z=-a;o.position.set(x-h*Math.sin(a),y-h*Math.cos(a)+5*(1-ease(.02,.3)+ease(.65,.9)),0)
 surface.constant=o.position.y+Math.min(.56*h*Math.cos(a),h*Math.cos(a)-r*Math.sin(a))
 surface.constant-=.03*ease(.57,.65)
 water.position.x=x-r*Math.cos(a)
 water.visible=f>0&&f<1
 let depth=small?1.15:3.8-1.88*f
 water.position.y=y-depth/2-.5*r*Math.sin(a);water.scale.y=depth-r*Math.sin(a)
 return f
 }
 }
 function build(){
 if([3,5,6,8,9,10,16,20,21].includes(i)){
 let run=meter(),pip=[9,20].includes(i)?tool(root):null,pour=i===16?pouring(1.13,3.6,true):null
 return ()=>{
 run()
 if(pip)pip(1.13,5.54-3.05*(ease(.01,.28)-ease(.51,.69)),0,ease(.3,.49),0)
 if(pour)pour()
 if(i===10||[16,20].includes(i)&&t>.82){
 let k=i===10?ease(.11,.21):ease(.83,.94)
 tag(528,115,k===1?'Recording…':'Collect',green)
 let x=688-111*k,y=192-72*k
 path([x,y,x+8,y+38,x+17,y+28,x+30,y+46,x+37,y+41,x+24,y+24,x+38,y+22,x,y],ink,white,3)
 }
 }
 }
 if(i===0){
 // A time series, arranged from the clear starting mixture to the brown product.
 const samples=[0,1,2,3,4].map(j=>{
 let x=(j-2)*1.22
 contact(root,x,0,2.1,1.63)
 return cell(root,x,0,0,3)
 })
 return ()=>{
 look(0,1.51,0,5.36-.45*t,-26+43*t,19-6*t)
 samples.forEach((s,j)=>s.fill(3,j*.237*(.84+.16*ease(0,.95))))
 let left=point(samples[0].obj,0,0,0),right=point(samples[4].obj,0,0,0)
 path([left[0],609,right[0],609],null,'#8f441e',3)
 path([right[0]-17,598,right[0],609,right[0]-17,620],null,'#8f441e',4)
 label(551,652,'Reaction time',30,'#693315')
 }
 }
 if([1,4,7,15,17,18,19].includes(i)){
 let pair=i>=17,glasses=(pair?[-1.26,1.26]:[0]).map(x=>{contact(root,x,0,2,1.56);return cell(root,x,0,0,0)})
 let dispense=[1,4,7,17,18].includes(i)?tool(root,i===1||i===17):null,pour=i===15?pouring(0,4,false):null
 let beam=i<2?[0,1].map(j=>{
 let o=cyl(root,0,1.1,0,.026,3.8,new T.MeshBasicMaterial({color:0x2369fb,transparent:true}));o.rotation.z=Math.PI/2;o.position.x=(j?1:-1)*2.3;return o
 }):null
 return ()=>{
 let a=i===1?ease(.38,.94):0
 let f=ease(.32,.72)
 if(pour)f=pour()
 if(beam){
 beam[1].material.opacity=1-a*.86
 look(0,1.86,0,5.55-.39*t,-42+22*t,17-9*t)
 label(222,333,'470 nm',32,'#134eb3')
 tag(550,653,a>.43?'Tetraguaiacol':'Guaiacol',a>.43?gold:green)
 }else look(0,pair?2.2:2.25,0,5.71-.49*t,pair?-13+21*t:-26+16*t,16-5*t)
 glasses.forEach(({fill,obj},j)=>{
 let start=pair?j*.49+.01:.01
 let q=pair?ease(start+.13,start+.33):i===1?ease(.31,.54):f
 let ml=i===1?2.5+.5*q:i===4?3*q:i===17?.5*q:i===18?.5+2*q:i===19?2.5:2.5*q
 fill(ml,a)
 if(dispense&&(!pair||t>=start&&t<start+.49)){
 let down=pair?ease(start,start+.13)-ease(start+.33,start+.47):ease(.02,.29)-ease(i===1?.55:.74,i===1?.79:.99)
 let y=6.4-down*3.47
 dispense(obj.position.x,y,0,q,y-.15-ml*.75)
 }
 if(pair)tag(point(obj)[0],644,'Cuvette '+(j+1))
 if([4,7,15].includes(i))callout({localToWorld:v=>v.set(.38,.15+ml*.75,0)},i===4?'3.0 mL':'2.5 mL',824,380)
 })
 if(i===19)clock(120)
 }
 }
 if(i===2||i===12){
 let kit=i===2
 const tubes=(kit?['pH 7','pH 3','pH 11','BLANK']:['pH 3','pH 7','pH 11']).map((name,j)=>tube(root,kit?-4.83+j*1.21:-2.18+j*2.18,.12,0,false,j===3?0xf0ede8:0x1e5bac,name))
 if(kit){
 box(root,-3,.17,0,5,.29,1.66,0x62787d)
 box(root,-3,1.22,.6,5,.29,.18,0x62787d)
 ;['1×','½×','2×'].forEach((v,k)=>tube(root,.05+1.1*k,1,0,true,0xffaf16,v))
 box(root,1.1,.8,0,3.36,1.6,1.56,0xc6d5dd,.105)
 print(root,1.1,.85,.791,1.62,.57,'ON ICE',false,'','#122534')
 for(let j=0;j<4;j++){let g=group(root,3.37+j*.45,.17,0);g.scale.setScalar(.64);tool(g,false)(0,0,0,.3,0)}
 tool(root)(5.66,0,0,0,0)
 }
 return ()=>{
 look(0,1.9,0,kit?9:6.32,kit?-9+16*t:0,13)
 tubes.forEach(({o},j)=>o.position.y=.12+(kit?.39*Math.sin(pi*ease(.03+j*.07,.25+j*.07)):j===1?.64*ease(.35,.61):0))
 if(kit){tag(260,580,'Premixes + blank');tag(633,580,'Enzymes');tag(925,580,'Tools')}
 else tubes.forEach(({o},j)=>tag(point(o)[0],606,j===1?'Reuse Trial 1':'New run',j===1?green:ink))
 }
 }
 if(i===13||i===14){
 let bath=i===14,a=tube(root,-1.3,.31,0,false,0x195a99,''),b=tube(root,1.3,1.41,0,true,0xf3ae21,'')
 if(bath){
 box(root,0,1.27,0,5.5,2.54,2.26,mat(0x39b7e8,.18,.21,.34),.095)
 box(root,0,.16,0,5.6,.3,2.36,0x738490)
 }
 return ()=>{
 look(0,2.57,0,6.6,-10+16*t,12)
 a.o.position.y=bath?.31+2*(1-ease(.01,.13)):0;b.o.position.y=bath?a.o.position.y+1.02:0
 if(!bath){a.sol.scale.y=ease(0,.37);b.sol.scale.y=ease(.4,.87)}
 if(bath){c.save();c.translate(0,-12);clock(180);c.restore()}
 else{tag(307,111,'2.5 mL',green);tag(792,111,'500 µL',green);label(319,624,'Premix',38);label(784,624,'Enzyme',38)}
 }
 }
 return ()=>{}
 }
 function clear(){
 if(!root)return
 root.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
 scene.remove(root)
 }
 return ()=>{
 if(last!==i){clear();root=group(scene);anim=build();last=i}
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,1100,700)
 let chart=i===11||i===10&&t>.24
 $('product').hidden=chart
 if(chart){graph(i===11);return}
 anim();renderer.render(scene,cam)
 }
}
