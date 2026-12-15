
'use strict'
const STEPS = [
 {id:'intro', ch:'Start', t:'Lab day'},
 {id:'reaction', ch:'Start', t:'The reaction', q:'What turns the solution brown?', o:['Peroxidase uses H₂O₂ to oxidize clear guaiacol into brown tetraguaiacol','The enzyme releases oxygen bubbles','The turnip extract itself is brown'], a:0, why:'The brown product absorbs 470 nm light, so the colorimeter can track how fast it forms.'},
 {id:'kit', ch:'Set up', t:'Your station', q:'Which solutions are NOT at your station when you start?', o:['BLANK and pH 7 premix','½× and 2× enzyme','Inhibitors and H₂O₂'], a:2, why:'Your teacher adds the inhibitors in Investigation 4, and H₂O₂ comes from the shared chemicals table.'},
 {id:'app', ch:'Set up', t:'Software', q:'Which browser runs Graphical Analysis?', o:['Safari','Google Chrome','Any browser'], a:1, why:'Use Chrome for our classroom setup.'},
 {id:'cal-fill', ch:'Calibrate', t:'BLANK', q:'How much BLANK goes into the cuvette?', o:['0.5 mL','2.5 mL','3.0 mL'], a:2, why:'3.0 mL of BLANK fills the cuvette to the same height as a full reaction.'},
 {id:'cal-insert', ch:'Calibrate', t:'Into the slot', q:'Which way does the cuvette go in?', o:['Ridged side facing the arrow','Clear side facing the arrow','Either way works'], a:1, why:'The 470 nm light passes straight through the clear sides. The ridges are only for your fingers.'},
 {id:'cal-zero', ch:'Calibrate', t:'Press Cal', q:'When do you press Cal?', o:['Before every trial','Once, with the BLANK in the slot','Whenever the reading looks off'], a:1, why:'Cal sets the BLANK as zero. Press it again and every run after it is measured from the wrong zero.'},
 {id:'i1-premix', ch:'1 · Enzyme', t:'Premix', p:'Predict: how will the ½× and 2× enzyme curves compare with 1×?', q:'How much pH 7 premix goes into the cuvette?', o:['2.5 mL','3.0 mL','0.5 mL'], a:0, why:'2.5 mL of premix plus 0.5 mL of enzyme makes the 3.0 mL reaction.'},
 {id:'i1-insert', ch:'1 · Enzyme', t:'Cuvette in', q:'Is the cover open or closed when the enzyme goes in?', o:['Open: add the enzyme, then slide it shut','Closed the whole time','It does not matter'], a:0, why:'The enzyme goes in while the cuvette sits in the slot, then the cover slides shut right before you collect.'},
 {id:'i1-enzyme', ch:'1 · Enzyme', t:'Enzyme', q:'How do you add the enzyme?', o:['2.5 mL with a syringe','500 µL with the micropipette and a fresh tip','A few drops straight from the tube'], a:1, why:'A fresh tip every time keeps one enzyme from carrying into the next.'},
 {id:'i1-collect', ch:'1 · Enzyme', t:'Collect', q:'Why click Collect right after the enzyme goes in?', o:['The reaction starts the moment enzyme meets the premix','The colorimeter turns off after a minute','The enzyme sinks to the bottom'], a:0, why:'The premix already holds H₂O₂ and guaiacol, so the first seconds are the fastest part of the run.'},
 {id:'i1-repeat', ch:'1 · Enzyme', t:'Repeat', q:'What do you do between trials?', o:['Press Cal again','Save, rename the data set, rinse and dry the cuvette','Pour the next trial on top'], a:1, why:'Each run gets saved and named so you can find it, and a clean cuvette keeps runs from mixing.'},
 {id:'inv2', ch:'2 · pH', t:'pH', p:'Predict: which pH will give the fastest reaction, and why?', q:'Do you run pH 7 again for Investigation 2?', o:['Yes, run all three','No, reuse Investigation 1, Trial 1','Only if there is time'], a:1, why:'Trial 1 of Investigation 1 already is pH 7 with 1× enzyme at room temperature.'},
 {id:'i3-prep', ch:'3 · Temperature', t:'Two tubes', q:'Where do the premix and the enzyme go before the bath?', o:['Both into the cuvette','Premix in the small test tube, enzyme in the microtube','Both into the small test tube'], a:1, why:'Kept apart, they can each reach the bath temperature before the reaction starts.'},
 {id:'i3-bath', ch:'3 · Temperature', t:'The bath', q:'Why do both tubes sit in the bath for 3 minutes first?', o:['To sterilize them','So both are at your temperature before they mix','To dissolve the enzyme'], a:1, why:'The reaction has to run at your assigned temperature from its very first second.'},
 {id:'i3-pour', ch:'3 · Temperature', t:'Pour'},
 {id:'i3-enzyme', ch:'3 · Temperature', t:'Enzyme in', q:'After your Inv 3 run, where does your data go?', o:['Nowhere, keep it to yourself','The class Google Sheet, by the end of the day','Only in your lab notebook'], a:1, why:'Each group runs one temperature, so the whole class pools results to see the full pattern.'},
 {id:'i4-enzyme', ch:'4 · Inhibitors', t:'Two cuvettes', p:'Predict: how will each inhibitor change the curve?'},
 {id:'i4-inhib', ch:'4 · Inhibitors', t:'Inhibitors', q:'Who adds the inhibitor solutions?', o:['You, with your syringe','Your teacher, when you are ready','Nobody, they are already in the premix'], a:1, why:'Dr. Borish adds 2.0 mL of the matching solution to each cuvette.'},
 {id:'i4-wait', ch:'4 · Inhibitors', t:'Wait', q:'How long do the cuvettes sit before H₂O₂ goes in?', o:['30 seconds','2 minutes','10 minutes'], a:1, why:'They incubate on the bench for 2 minutes, with no H₂O₂ yet.'},
 {id:'i4-h2o2', ch:'4 · Inhibitors', t:'H₂O₂', q:'In Investigation 4, what goes into the cuvette last?', o:['Inhibitor','Enzyme','H₂O₂'], a:2, why:'H₂O₂ is the substrate. Adding it starts the reaction, so click Collect right away.'},
 {id:'wrap', ch:'Done', t:'Ready for lab day', end:true},
];
STEPS[3].q='Which browser will we use to connect wirelessly in class?'
STEPS[3].why='Use Google Chrome for our wireless setup. Match the sensor ID before connecting.'
STEPS[6].why='Use the blank to set the reference at 470 nm. Calibrating with a reaction mixture would change that reference.'
STEPS[10].why='The premix contains H₂O₂ and guaiacol. A delay loses the first points needed to estimate the initial rate.'
const $=id=>document.getElementById(id), c=$('overlay').getContext('2d')
const ink='#101835',green='#1539D4',white='#fff',gold='#bc321e',pi=Math.PI
const clamp=x=>Math.max(0,Math.min(1,x))
let i=0,t=0,phase='ready',sound=true
function progress(a,b){return clamp((t-a)/(b-a))}
function ease(a,b){let u=progress(a,b);return u*u*(3-2*u)}
function group(x,y,s,fn,angle=0){c.save();c.translate(x,y);c.scale(s,s);c.rotate(angle);fn();c.restore()}
function grad(x,y,w,h,...colors){
 let g=c.createLinearGradient(x,y,x+w,y+h)
 colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v));return g
}
function paint(fill,stroke,width=2){
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function rect(x,y,w,h,r,f,b,d){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,b,d)}
function oval(x,y,w,h,f,b,d){c.beginPath();c.ellipse(x,y,w,h,0,0,pi*2);paint(f,b,d)}
function path(p,f,b,d){c.beginPath();for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);paint(f,b,d)}
function label(x,y,str,size=30,color=ink,weight=650,align='center'){
 c.font=weight+' '+(size<34?Math.min(34,size*1.16):size)+'px Plex';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
}
function shadow(x,y,w,h){
 group(x,y,1,()=>{c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#17344a52');g.addColorStop(1,'#17344a00');oval(0,0,1,1,g)})
}
function tag(x,y,str,col=ink){
 c.font='bold 35px Plex';let w=Math.min(1080,c.measureText(str).width+42);x=Math.min(1090-w/2,Math.max(10+w/2,x))
 rect(x-w/2,y-31,w,62,0,col);label(x,y+1,str,35,white)
}
function pulse(x,y,r){
 oval(x,y,r+6*Math.sin(t*34),r+6*Math.sin(t*34),null,'#ffbd39',6)
}
function brown(u){return 'rgb('+[222-111*u,242-194*u,241-228*u].map(Math.round).join(',')+')'}
const glass=(x,w)=>grad(x,0,w,0,'#628896a3','#ffffffbd','#d4fcff38','#c3e3ed50','#ffffffa3','#577885aa')
function cell(x,y,s,ml,u=0){
 group(x,y,s,()=>{
 // Front ridges, clear right face, and recessed base
 path([-68,-352,-28,-383,68,-383,68,-32,28,0,-68,0,-68,-352],'#daeff37a','#496f80',3)
 const h=ml*82
 if(h){
 path([-62,-12,-62,-h-12,-26,-h-42,62,-h-42,62,-42,25,-12],grad(0,-h-42,0,h+30,brown(u),u?brown(u*.76):'#a2d6e0'))
 path([-62,-h-12,26,-h-12,62,-h-42,-26,-h-42,-62,-h-12],'#ffffff42','#477786',2)
 }
 c.globalAlpha=u?.46:1;rect(-68,-352,96,352,3,glass(-68,96),'#476e7c',2)
 for(let j=-61;j<26;j+=5)path([j,-345,j,-10],null,'#466b7a65',1.7)
 path([28,0,68,-32,68,-383,28,-352,28,0],glass(28,40),'#517886')
 c.globalAlpha=1;path([-68,-352,28,-352,68,-383,-28,-383,-68,-352],null,white,6)
 c.globalAlpha=1;path([-68,-352,28,-352,68,-383,-28,-383,-68,-352],null,'#547680',2)
 })
}
function tool(x,y,s,f,pip=true){
 group(x,y,s,()=>{
 let metal=grad(-38,0,76,0,'#688390','#f9ffff','#dee7ed','#8da1b2')
 path([-19,pip?-135:-35,-4,0,4,0,19,pip?-135:-35],glass(-19,38),'#51798c')
 if(pip){
 rect(-12,-373+f*27,24,110,5,metal);rect(-31,-380+f*27,62,23,10,green)
 rect(-42,-301,84,140,18,metal,ink)
 rect(-41,-281,82,17,3,green)
 rect(-31,-247,62,44,5,ink);label(0,-224,'500',29,white)
 rect(-21,-171,42,49,6,metal,ink)
 }else{
 rect(-13,-409+f*180,26,203,3,metal,ink)
 rect(-58,-416+f*180,116,13,5,metal,ink)
 rect(-34,-227+f*180,68,20,4,ink)
 rect(-34,-207+f*180,68,180*(1-f),0,'#aedce7')
 rect(-36,-248,72,222,6,glass(-36,72),ink)
 rect(-56,-254,112,10,4,metal,ink)
 for(let j=0;j<=18;j++)path([-35,-27-j*10,j%6?-21:0,-27-j*10],null,ink,2)
 }
 })
}
// Project the housing, label and slider onto a shared plane.
// The well centre is (560, 372) in the scene, including the shear.
function meter(open,lift=-1,focus='',on=true,flash=false){
 shadow(547,655,480,45)
 function plane(z,fn){c.save();c.transform(1,0,.24,.7,160,225+z);fn();c.restore()}
 function shell(x,w,z,h,top,side,front){
 plane(z+h,()=>rect(x,0,w,420,31,side))
 path([160+x,247+z,160+x,247+z+h,261+x,501+z+h,261+x,501+z],side)
 rect(253+x,465+z,w+7,54+h,28,front)
 plane(z,()=>rect(x,0,w,420,31,top,'#ffffff85',2))
 }
 let body=grad(260,0,530,0,'#495259','#757e86','#60676e','#41474e')
 shell(0,530,0,145,grad(0,0,530,420,'#969fa6','#626971','#434b53'),'#343c44',body)
 path([263,601,790,601],null,'#252c32',4)
 path([265,604,788,604],null,'#ffffff55',2)
 plane(0,()=>{
 rect(17,16,264,388,19,grad(12,0,284,400,'#008d8a','#006d70','#005458'),'#23373e',3)
 rect(18,302,262,101,17,'#212a31')
 for(let j=0;j<36;j++)rect(32+j*3,31,j%3?1:2,26,0,white)
 label(205,46,'ID: 104829',20,white)
 function led(x,y,color){
 oval(x,y,10,10,'#17242b','#abb7b8',1.6)
 if(color){c.save();c.shadowColor=color;c.shadowBlur=25;oval(x,y,8,8,color);c.restore()}
 }
 rect(30,98,24,16,2,null,white);rect(55,103,4,6,0,white)
 led(76,106,false);led(218,106,on?(i===3&&t<.32?'#ff6456':'#70ff93'):false)
 path([238,96,254,113,245,122,245,89,254,98,238,115],null,white,3)
 oval(147,106,32,32,white)
 c.beginPath();c.arc(147,107,17,-.9,pi+.9);paint(null,green,5)
 path([147,82,147,107],null,green,5)
 label(147,171,'vernier',41,white,750)
 label(147,207,'Colorimeter',29,white)
 ;[430,470,565,635].forEach((n,j)=>{
 let x=48+j*66
 label(x,246,n,24,white);label(x,269,'nm',19,white);led(x,290,j===1&&on?'#ff5034':false)
 })
 ;['‹','Cal','›'].forEach((v,j)=>{
 let x=62+86*j,y=351+(j===1&&focus==='cal'?5:0)
 oval(x,y+5,34,34,'#0e1316')
 oval(x,y,33,33,grad(x,y-30,0,60,'#5e6971','#272e34'),'#77848a',2)
 label(x,y,v,j===1?26:46,white)
 })
 oval(148,394,5,5,flash?'#ff4935':'#080e14')
 rect(308,167,84,86,8,'#919aa1','#353f46',3)
 rect(316,175,68,70,3,'#0b131b','#c2c8cc',3)
 path([388,210,417,190,417,230],white)
 if(focus==='arrow')pulse(405,210,28)
 if(focus==='cal')pulse(148,351,42)
 if(focus==='power')pulse(147,106,43)
 if(focus==='470')pulse(114,265,38)
 })
 if(lift>=0&&open>.65){
 c.save();c.beginPath();c.rect(480,0,160,390);c.clip()
 cell(560,565-lift*245,.54,i===8||i===9?2.5:3)
 c.restore()
 }
 let x=293+open*204
 shell(x,239,-19,22,grad(x,0,240,0,'#545d65','#353e46','#222a31'),'#202831','#353c42')
 plane(-19,()=>{
 for(let j=0;j<22;j++){
 let a=x+16+j*9.8
 rect(a,31,7,355,3,grad(a,0,7,0,'#79828a','#494f54','#1a2026'))
 }
 })
}
function tube(x,y,s,cap,name,micro=false,level=1,tilt=0){
 group(x,y,s,()=>{
 let h=micro?172:308
 c.save();c.beginPath()
 if(micro){c.moveTo(-52,-h);c.lineTo(-52,-95);c.lineTo(-12,0);c.lineTo(12,0);c.lineTo(52,-95);c.lineTo(52,-h);c.closePath()}
 else c.roundRect(-52,-h,104,h,[5,5,50,50])
 paint('#eaf8fa8a','#577789',4);c.clip()
 if(level>0){
 // Keep the free surface level as the tube tips.
 c.save();c.translate(0,-h);c.rotate(-tilt)
 const top=Math.max(52*Math.sin(tilt),h*.38*Math.cos(tilt))
 rect(-440,tilt?top:h*(1-.62*level),880,700,0,micro?'#eed79d':'#a0d1dc')
 c.restore()
 }
 rect(-52,-h,104,h,0,glass(-52,104))
 for(let j=0;j<6;j++)rect(-49,-h+25+j*19,j%2?12:24,2,0,ink)
 c.restore()
 if(cap){
 rect(-64,-h-34,128,46,8,cap,ink)
 for(let j=-59;j<61;j+=6)rect(j,-h-31,2,39,1,'#ffffff55')
 }
 else oval(0,-h,52,9,'#d7eceb','#54778a',3)
 if(name){rect(-52,-h*.76,104,62,3,white);label(0,-h*.76+32,name,28)}
 })
}
function clock(sec){
 oval(550,127,97,97,white,'#bed5d6',10)
 c.beginPath();c.arc(550,127,97,-pi/2,pi*2*progress(.12,.87)-pi/2);paint(null,green,10)
 let n=Math.ceil(sec*(1-progress(.12,.87)))
 label(550,130,Math.floor(n/60)+':'+String(n%60).padStart(2,'0'),52)
}
function stream(x,y,h,f){
 if(f>0&&f<1)path([x,y,x+1,y+h],null,'#64b5c9',6)
}
function graph(multi){
 rect(94,55,906,585,28,'#ffffffee','#a6c1c4')
 label(143,113,'Absorbance at 470 nm',35,ink,700,'left')
 label(951,113,'Illustrative data',27,green,600,'right')
 for(let j=0;j<=4;j++){
 let y=524-j*82
 path([206,y,880,y],null,'#c9d8de')
 label(160,y,(j/4).toFixed(2),24)
 }
 for(let j=0;j<=5;j++)label(206+j*134,560,j*30,26)
 label(542,604,'Time (s)',28)
 ;(multi?[1,.5,2]:[1]).forEach((k,j)=>{
 let f=multi?progress(.03+j*.27,.32+j*.27):progress(.26,.96),clr=[gold,green,'#61248f'][j]
 if(!f)return
 let x,y;c.beginPath()
 for(let n=0;n<=75*f;n++){
 x=206+n*670/75;y=524-320*(1-Math.exp(-k*n/54));c.lineTo(x,y)
 }
 paint(null,clr,7);oval(x,y,9,9,clr)
 if(multi&&f===1)label(930,y,['1×','½×','2×'][j],33,clr)
 })
}
function pour(x,y,micro,f){
 let a=1.32*ease(.03,.35)+.67*f-1.99*ease(.68,.96);y-=540*(1-ease(0,.32)+ease(.68,.96))
 let s=micro?.82:.84,h=s*(micro?172:308)
 let dx=52*s*Math.cos(a),dy=52*s*Math.sin(a)
 group(x-dx,y-dy,1,()=>tube(0,h,s,null,'',micro,1-f,a),a)
 stream(x,y,micro?121:365-176*f,f)
}
function fallback(){
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,1100,700)
 c.lineCap='round'
 let f=ease(.31,.74),lift=1-ease(.45,.9),lid=ease(.04,.34)
 switch(i){
 case 0:case 1:{
 let a=i===0?.08+.9*ease(.1,.92):ease(.38,.94)
 shadow(564,607,320,40)
 cell(545,603,1.18,2.5+.5*f,a)
 if(i===1){
 let y=12+169*(ease(0,.27)-ease(.57,.78))
 if(t<.78){tool(545,y,.88,f);stream(545,y,389-y-(2.5+.5*f)*97+205,ease(.31,.57))}
 }
 let y=465
 path([119,y,470,y],null,'#347cff',14)
 path([626,y,956,y],null,'rgba(43,106,244,'+(1-.9*a)+')',14)
 label(277,410,'470 nm',34,'#1754ad')
 label(816,410,a>.4?'Less passes':'More passes',31)
 tag(545,654,a>.4?'Tetraguaiacol':'Guaiacol',a>.4?gold:green)
 break}
 case 2:
 shadow(540,538,530,48)
 ;['pH 7','pH 3','pH 11','BLANK'].forEach((v,j)=>tube(100+113*j,513-45*Math.sin(pi*ease(.03+j*.08,.3+j*.08)),.88,j===3?'#919da5':'#2066b1',v))
 rect(38,437,461,41,7,'#839ba7')
 ;['1×','½×','2×'].forEach((v,j)=>tube(572+j*102,481,.83,'#dc9c23',v,true))
 rect(516,408,315,116,19,'#b6dcedbd','#5f94a6')
 for(let j=0;j<6;j++)group(543+j*51,424,1,()=>rect(-19,-19,45,42,8,'#ffffffa3','#93bbcd'),j*.7)
 label(672,492,'ICE',32)
 for(let j=0;j<4;j++)tool(845+j*51,262,.44,0,false)
 group(989,544,.64,()=>tool(0,0,1,0),-.24)
 for(let j=0;j<5;j++)path([856+j*22,486,862+j*22,537,870+j*22,486],white,ink)
 label(266,587,'Premixes + blank',30);label(670,587,'Enzyme',30);label(947,587,'Tools',30)
 break
 case 3:case 6:{
 let cal=i===6
 meter(cal?1-ease(.04,.21)+ease(.81,.89):0,cal?2.45*ease(.9,1):-1,cal?(t<.33?'470':t<.49?'cal':''):t<.3?'power':t>.66?'470':'',cal||t>.14,cal&&t>.47&&t<.72&&Math.floor(t*25)%2)
 if(cal&&t>.88){tag(230,81,'Remove blank',green)}
 else{
 if(cal&&t>.31&&t<.79){
 // Enlarged view of the small status light below the Cal button.
 path([405,503,111,503,111,207],null,green,3)
 oval(111,122,92,92,'#1e2c34',white,7)
 oval(111,107,53,53,'#43505c','#81929b',3)
 label(111,107,'Cal',40,white)
 let blink=t>.47&&t<.72&&Math.floor(t*25)%2
 oval(111,181,11,11,blink?'#ff3f32':'#090f13','#83959b')
 }
 label(532,58,cal?'Graphical Analysis   /   Absorbance':'graphicalanalysis.app',34)
 tag(532,135,cal?(t<.33?'470 nm':t<.48?'Hold Cal':t<.72?'Release Cal  •  Wait':'≈ 0.000'):(t<.32?'Wireless  •  ID 104829':t<.65?'0.5 samples/s   •   150 s':'470 nm   •   Warm up for 5 min'),green)
 }
 break}
 case 4:case 7:{
 let m=i===4?3:2.5
 shadow(537,625,213,30);cell(525,622,.91,m*f)
 let y=-10+268*(ease(0,.3)-ease(.75,1))
 tool(525,y,.7,f,false);stream(525,y,596-y-m*f*75,f)
 let h=610-m*82*.91
 path([566,h,706,h],null,green,3)
 tag(800,h,m.toFixed(1)+' mL',green);label(800,h+65,i===4?'BLANK':'pH 7 premix',31)
 break}
 case 5:case 8:
 meter(lid,t<.22?-1:lift+1.45*(1-ease(.22,.41)),t>.26&&t<.85?'arrow':'')
 if(t>.41&&t<.8){path([598,190+245*(1-lift),762,148],null,green,3);tag(856,114,'Clear face',green)}
 else tag(294,92,t<.41?'Slide open →':i===5?'Blank seated':'Keep open',green)
 break
 case 9:case 10:case 16:case 20:{
 if(i===10&&t>.23){graph(false);break}
 let close=i===10?ease(0,.17):i===9?0:ease(.72,.86)
 meter(1-close,0)
 if(i===16){if(t<.72)pour(560,247,true,ease(.35,.65))}
 else if(i!==10&&t<.76){
 let y=-10+389*(ease(.01,.28)-ease(.53,.75))
 tool(560+(i===9?5*Math.sin(t*46)*Math.sin(pi*progress(.35,.53)):0),y,.95,ease(.3,.49))
 }
 if(i===10||t>.75&&i!==9){
 let k=i===10?progress(.11,.205):progress(.83,.95)
 tag(540,108,k===1?'Recording…':'Collect',green)
 let x=688-111*k,y=192-72*k
 path([x,y,x+8,y+38,x+17,y+28,x+30,y+46,x+37,y+41,x+24,y+24,x+38,y+22,x,y],ink,white,3)
 }
 else tag(229,112,i===16?'All enzyme':i===20?'500 µL H₂O₂':'500 µL enzyme',green)
 break}
 case 11:graph(true);break
 case 12:
 ;['3','7','11'].forEach((v,j)=>{
 let y=539-(j===1?62*ease(.36,.64):0)
 shadow(228+313*j,548,158,26);tube(228+313*j,y,1.14,'#2264a4','pH '+v)
 tag(228+313*j,615,j===1&&t>.45?'Reuse Trial 1':j===1?'Reference':'New run',j===1?green:ink)
 });break
 case 13:case 14:{
 let bath=i===14,y=bath?485+99*ease(0,.12):523
 shadow(546,589,394,32)
 tube(411,y,1,'#3174bb','',false,bath?1:ease(.05,.43))
 tube(679,y-55,1,'#e5a727','',true,bath?1:ease(.48,.87))
 if(bath){
 rect(219,411,655,206,20,'#5bb3d580','#477b90',4)
 oval(546,411,328,12,'#c1ffff55','#477b90')
 label(546,571,'Water bath',34);clock(180)
 }else{
 tag(365,121,'2.5 mL',green);tag(739,121,'500 µL',green)
 label(411,607,'Premix',34);label(679,607,'Enzyme',34)
 }break}
 case 15:
 shadow(572,637,221,26);cell(570,634,.86,2.5*ease(.35,.65));pour(570,246,false,ease(.35,.65));tag(830,439,'2.5 mL',green);break
 case 17:case 18:case 19:
 for(let j=0;j<2;j++){
 let x=364+j*369,start=.02+j*.49,q=ease(start+.13,start+.33)
 shadow(x,586,161,24)
 cell(x,582,.8,i===17?.5*q:i===18?.5+2*q:2.5)
 tag(x,644,'Cuvette '+(j+1))
 if(i!==19&&t>=start&&t<start+.46){
 let y=290*(ease(start,start+.12)-ease(start+.33,start+.46))
 tool(x,y,.68,q,i===17);stream(x,y,565-y-66*(i===17?.5*q:.5+2*q),q)
 }
 }
 if(i===19)clock(120)
 break
 case 21:meter(0);tag(500,109,'470 nm   /   150 s   /   0.5 samples per second',green)
 }
}
// Play the instrumental under the apparatus, then leave silence for discussion.
let ac,master,noise,previous=-1,sceneId=-1
const cues={
 1:[[.32,'press'],[.37,'drop']],3:[[.13,'press']],
 4:[[.33,'pour']],5:[[.06,'slide'],[.86,'seat']],
 6:[[.05,'slide'],[.41,'press'],[.83,'slide']],
 7:[[.33,'pour']],8:[[.06,'slide'],[.86,'seat']],9:[[.32,'press'],[.4,'drop']],
 10:[[.01,'slide'],[.2,'press']],14:[[.13,'seat']],
 15:[[.33,'pour']],16:[[.33,'pour'],[.7,'slide'],[.94,'press']],
 17:[[.15,'press'],[.24,'drop'],[.64,'press'],[.72,'drop']],
 18:[[.16,'pour'],[.65,'pour']],19:[[.87,'pair']],20:[[.34,'press'],[.42,'drop'],[.7,'slide'],[.94,'press']]
}
function audio(){
 if(!sound||!window.AudioContext)return
 if(!ac){
 ac=new AudioContext();master=ac.createGain();master.gain.value=0;master.connect(ac.destination)
 
 
 noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
 let arr=noise.getChannelData(0)
 for(let k=0;k<arr.length;k++)arr[k]=Math.random()*2-1
 }
 if(ac.state==='suspended')ac.resume().catch(()=>{})
}
function effect(kind){
 let start=ac.currentTime
 function hit(delay,len,from,to,gain,air=false){
 let source=air?ac.createBufferSource():ac.createOscillator(),env=ac.createGain(),f=source
 if(air){source.buffer=noise;f=ac.createBiquadFilter();f.type='bandpass';source.connect(f)}
 let now=start+delay
 f.frequency.setValueAtTime(from,now);f.frequency.exponentialRampToValueAtTime(to,now+len)
 env.gain.setValueAtTime(.0001,now);env.gain.exponentialRampToValueAtTime(gain,now+.004)
 env.gain.exponentialRampToValueAtTime(.0001,now+len)
 f.connect(env);env.connect(master);source.start(now);source.stop(now+len)
 }
 function click(delay){hit(delay,.05,3900,860,.42,true);hit(delay,.052,670,275,.16)}
 if(kind==='slide'){hit(0,.65,780,2900,.22,true);click(.38)}
 if(kind==='seat'){click(0);hit(.008,.12,1280,1220,.074);click(.05)}
 if(kind==='press'){click(0);click(.089)}
 if(kind==='drop'||kind==='pour'){
 let count=kind==='drop'?3:24
 for(let j=0;j<count;j++){
 let offset=j*.047+Math.random()*.015
 hit(offset,.11,1200+Math.random()*2400,650,.039,true)
 hit(offset,.05,430+Math.random()*320,1100,.013)
 }
 }
}
function score(){
 const speed=(i===16||i===20) ? .49 : 1
 if(sceneId!==i||previous>t)previous=-1
 if(ac&&sound)for(let [at,kind] of cues[i]||[])if(previous<at*speed&&t>=at*speed)effect(kind)
 previous=t;sceneId=i
}
const symbols={
 menu:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
 back:'M5 5v14M19 5L8 12l11 7Z',
 next:'M19 5v14M5 5l11 7-11 7Z',
 replay:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q6 6 0 12',
 mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
 full:'M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5',
 exit:'M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6',
 play:'M6 4l13 8-13 8Z', pause:'M8 5v14M16 5v14',
 discuss:'M3 4h18v13H11l-6 4v-4H3Z M8 10h.1m4 0h.1m4 0h.1'
}
function control(id,title,k){
 const el=$(id)
 el.title=title;el.setAttribute('aria-label',title)
 el.classList.toggle('word',!k)
 if(!k){el.textContent=title;return}
 el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="'+(k==='play'?'currentColor':'none')+'" stroke-width="'+(k==='pause'?4:2)+'"><path d="'+symbols[k]+'"/></svg>'
}
control('menu','Choose scene','menu')
control('back','Previous scene (Left arrow)','back')
control('replay','Replay scene','replay')
control('full','Full screen','full')
function volume(){
 const live=sound&&phase==='play'
 if(ac)master.gain.setTargetAtTime(live?.72:0,ac.currentTime,.018)
 control('music',sound?'Mute lab sounds':'Enable lab sounds',sound?'sound':'mute')
 $('music').setAttribute('aria-pressed',sound)
}
// Order is independent of the apparatus identifiers. Each beat gets its own dwell time.
const investigations=[
 ['Enzyme concentration','½×, 1× and 2×','Enzyme','What do you predict will happen to the rate if you double the amount of enzyme in the same volume?','Start with 1×. Compare it with ½× and 2× at pH 7 and 22°C.','#1238ce'],
 ['pH','pH 3, 7 and 11','pH','Now keep the enzyme concentration constant. Which pH do you predict will give the steepest initial slope?','Compare pH 3, 7 and 11 using 1× enzyme at 22°C.','#00665e'],
 ['Temperature','Six temperatures from 0°C to 100°C','Temperature','Return to pH 7. How will warming or cooling the solutions affect the rate?','Use 1× enzyme. Each group contributes one temperature to the class comparison.','#9f361a'],
 ['Inhibition','No L-cysteine, 5 µL and 10 µL','Inhibition','Back at 22°C, how will the rate change if the enzyme sits with L-cysteine before the reaction starts?','Compare 0, 5 and 10 µL of L-cysteine solution. Keep the enzyme at 1× and the pH at 7.','#61369e']
]
// The two players use the same explanatory diagrams and narration.
// A conceptual active site, not a molecular structure. The same protein
// stays on screen as the substrate binds and the enzyme cycles again.
function mechanism(g,t,font,assay){
 const blue='#1238ce',ink='#101835',teal='#00665e',brown='#803812'
 const smooth=(a,b)=>{let v=Math.min(1,Math.max(0,(t-a)/(b-a)));return v*v*(3-2*v)}
 function txt(x,y,str,px,color=ink){
  g.font='700 '+px+'px '+font+', sans-serif';g.fillStyle=color
  g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y)
 }
 function ball(x,y,r,light,shade){
  let h=g.createRadialGradient(x-r*.34,y-r*.42,0,x,y,r)
  h.addColorStop(0,light);h.addColorStop(1,shade)
  g.fillStyle=h;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
 }
 function molecule(x,y,water){
  g.save();g.translate(x,y)
  const O=(a,b)=>ball(a,b,26,'#ff9480','#bf241d')
  const H=(a,b)=>ball(a,b,17,'#fff','#9aa9c5')
  if(water){O(0,0);H(-27,-20);H(27,-20)}
  else{O(-21,0);O(21,0);H(-46,-24);H(46,24)}
  g.restore()
 }
 function protein(x,y,scale){
  g.save();g.translate(x,y);g.scale(scale,scale)
  const body=new Path2D('M-65 -82 C-91 -145 -183 -118 -183 -60 C-246 -45 -236 45 -186 58 C-198 123 -118 164 -66 132 C-19 192 63 168 78 140 C128 163 199 125 187 77 C251 52 233 -41 189 -50 C202 -123 104 -145 78 -77 C59 -41 73 9 18 18 C-36 29 -55 -22 -65 -82Z')
  const grad=g.createLinearGradient(-144,-131,47,170)
  grad.addColorStop(0,'#638dfb');grad.addColorStop(.55,'#2049d7');grad.addColorStop(1,'#081e80')
  g.fillStyle=grad;g.fill(body);g.clip(body)
  for(let j=0;j<13;j++){
   let a=j*2.4,r=82+(j%3)*50
   let x=Math.sin(a)*r,y=Math.cos(a)*r*.69
   let gl=g.createRadialGradient(x,y,1,x,y,82)
   gl.addColorStop(0,'#96c5ff65');gl.addColorStop(1,'#1438d500')
   g.fillStyle=gl;g.fillRect(x-82,y-82,164,164)
  }
  g.lineWidth=5;g.strokeStyle='#0e31ab';g.stroke(body)
  g.lineWidth=12;g.strokeStyle='#112371'
  g.stroke(new Path2D('M-66 -86 C-55 -22 -36 29 18 18 C73 9 59 -41 78 -77'))
  g.restore()
 }
 g.save();g.clearRect(0,0,1100,700)
 if(!assay){
  const bind=smooth(.15,.42),exit=smooth(.64,.87)
  const x=206+344*bind,y=248+111*bind
  txt(550,64,t<.33?'Enzyme + substrate':t<.66?'Enzyme–substrate complex':'The enzyme can work again',49)
  protein(550,410,1.14)
  txt(550,651,'Peroxidase',43,blue)
  if(t<.64){
   molecule(x,y,false);txt(x,y-87,'H₂O₂',41,'#a3241d')
   if(t<.27)txt(206,332,'Substrate',32)
  }else{
   g.globalAlpha=1-exit;molecule(x,y,false);g.globalAlpha=1
   molecule(166+384*smooth(.86,1),236,false)
   txt(166+384*smooth(.86,1),151,'H₂O₂',40,'#a3241d')
   txt(883,237,'Products',38,teal)
   txt(883,286,'released',34,teal)
   g.strokeStyle=teal;g.lineWidth=6;g.stroke(new Path2D('M628 301 Q680 234 765 241 M742 224 L765 241 742 257'))
  }
  if(t<.33){
   txt(839,206,'Active site',35,blue)
   g.lineWidth=3;g.strokeStyle=blue;g.stroke(new Path2D('M752 228 L551 372'))
   ball(551,372,8,blue,blue)
  }
 }else{
  txt(550,62,'What happens in the cuvette?',48)
  const show=smooth(.29,.48)
  txt(207,164,'Reactants',38,blue);txt(895,164,'Products',38,teal)
  molecule(207,252,false);txt(207,327,'H₂O₂',40)
  protein(550,316,.54)
  txt(550,455,'Peroxidase',35,blue)
  g.strokeStyle=ink;g.lineWidth=6;g.stroke(new Path2D('M347 501 H753 M729 481 L753 501 729 521'))
  function sample(x,col){
   g.lineWidth=4;g.strokeStyle='#53708b';g.fillStyle=col
   g.fillRect(x-43,442,86,103);g.strokeRect(x-46,400,92,148)
   g.fillStyle='#ffffff90';g.fillRect(x-36,408,8,129)
  }
  sample(207,'#deedf5');txt(207,603,'Guaiacol',38)
  txt(207,650,'Colorless',31)
  g.globalAlpha=show
  molecule(895,252,true);txt(895,327,'H₂O',40)
  sample(895,brown);txt(895,603,'Tetraguaiacol',38,brown)
  txt(895,650,'Brown',31,brown)
 }
 g.restore()
}

const concepts = {
 '-1':['How enzymes work',19,'Enzymes speed up specific reactions. A molecule an enzyme acts on is called a substrate. Here, hydrogen peroxide (H₂O₂) is a substrate.',
 'Hydrogen peroxide binds at the active site of peroxidase. This temporary pairing is the enzyme–substrate complex.',
 'After the reaction, products leave. Peroxidase is available to catalyze another reaction. It isn’t used up.'],
 '-7':['From peroxide to a brown product',18,'We use turnip extract as our source of peroxidase. In this experiment, the enzyme acts on hydrogen peroxide and guaiacol.',
 'Hydrogen peroxide is converted to water. Colorless guaiacol is oxidized to a brown product called tetraguaiacol.',
 'As brown product accumulates, the solution darkens. How could we compare the speed of this change between samples?'],
 '-2':['What could change the rate?',15,'Compare equal volumes of turnip extract. A more concentrated sample has more peroxidase molecules and more active sites.',
 'Next, keep the enzyme concentration the same. How will changing pH, temperature or the amount of an inhibitor affect the rate?'],
 '-3':['Why use a buffer?',17,'Changing pH can alter the charges at an enzyme’s active site. That can affect how well it works.',
 'A buffer resists changes in pH. It can take up or release hydrogen ions, helping keep the chosen pH steady during a run.',
 'We use a different buffer for each target pH. For the other investigations, we keep the pH at 7.'],
 '-4':['Making the reaction visible',17,'How do we set up the same reaction in every cuvette? Start with a buffer to keep the pH steady.',
 'The buffer is already mixed with hydrogen peroxide and guaiacol. Guaiacol lets us see the reaction.',
 'That mixture is the premix. Keep the enzyme separate until you’re ready to start.'],
 '-5':['Inside the colorimeter',17,'A colorimeter sends blue light at 470 nm through the clear sides of the cuvette. A detector measures how much light gets through.',
 'As more brown product forms, it absorbs more blue light. Less light reaches the detector, so the absorbance reading rises.',
 'The blank sets the zero for absorbance. To estimate the reaction rate, compare how much absorbance increases each second.'],
 '-6':['Comparing rates',11,'Which sample forms brown product faster at the start? Compare the slopes over the same early time interval.',
 'Sample A has the steeper initial slope. The final color alone would miss the difference.']
}
function conceptFrame(context,id,t,font){
 const g=context,ink='#101835',blue='#1539ce',teal='#00665e',rust='#933609',light='#d9e4ff'
 const ramp=(a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)))
 const title=(txt)=>text(550,65,txt,48,ink)
 function text(x,y,txt,size,color=ink){
  g.fillStyle=color;g.textBaseline='middle';g.textAlign='center';g.font='700 '+size+'px '+font+', sans-serif';g.fillText(txt,x,y)
 }
 function rect(x,y,w,h,r,fill,stroke){
  g.beginPath();g.roundRect(x,y,w,h,r)
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.lineWidth=4;g.strokeStyle=stroke;g.stroke()}
 }
 function line(x,y,X,Y,color,w=5){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=w;g.stroke()
 }
 function enzyme(x,y,k=1){
  g.save();g.translate(x,y);g.scale(k,k);g.fillStyle=blue
  g.fill(new Path2D('M-38 -42 C-93 -68 -111 -12 -78 17 C-94 71 -17 84 1 61 C43 83 100 42 74 5 C102 -41 51 -67 30 -45 Q-2 15 -38 -42Z'))
  g.restore()
 }
 function vessel(x,y,w,h,fill){
  rect(x,y,w,h,9,'#ffffffa8','#657b97')
  rect(x+7,y+h*.23,w-14,h*.77-8,4,fill)
  line(x+15,y+8,x+15,y+h-10,'#ffffffad',6)
 }
 g.save();g.clearRect(0,0,1100,700)
 if(id===-1||id===-7){
  mechanism(g,t,font,id===-7)
 }else if(id===-2){
  let env=t>=.5
  title(env?'Same enzyme, different conditions':'Same volume, different amounts of enzyme')
  ;[2,4,8].forEach((count,j)=>{
   const x=224+326*j
   vessel(x-115,157,230,346,env?['#e4f4ec','#e4f4ec','#e4f4ec'][j]:light)
   for(let k=0;k<(env?4:count);k++){
    let y=462-60*Math.floor(k/2)+5*Math.sin(12*t+k)
    enzyme(x+(k%2?45:-45),y,.38)
   }
   text(x,565,(env?['pH 3','pH 7','pH 11']:['½×','1×','2×'])[j],46,env?teal:blue)
  })
  text(550,645,env?'1× peroxidase in every sample':'pH 7 and 22°C in every sample',34)
 }else if(id===-3){
  title('How does a buffer help?')
  const pick=t<.67?1:Math.min(2,Math.floor((t-.67)*9))
  ;[3,7,11].forEach((v,j)=>{
   let x=220+330*j
   rect(x-130,159,260,112,10,pick===j?teal:'#d6e9e4')
   text(x,217,'pH '+v,49,pick===j?'white':teal)
  })
  text(550,368,'Buffer',41)
  let f=(1-Math.cos(4*Math.PI*t))/2
  rect(395,432,310,115,57,'#b4dfd0',teal)
  for(let side of [-1,1]){
   let x=550+side*(326-202*f)
   rect(x-44,445,88,88,44,blue);text(x,490,'H⁺',38,'white')
  }
  text(550,630,'A buffer can accept or release H⁺.',38,teal)
 }else if(id===-4){
  title('What goes into the reaction?')
  const names=['Buffer','Hydrogen peroxide','Guaiacol','Turnip extract']
  const roles=['Maintains the chosen pH','Reacts to form water','Forms a brown product','Supplies peroxidase']
  for(let j=0;j<4;j++){
   let y=184+j*107
   if(j===3)rect(58,y-48,984,96,12,light)
   text(302,y,names[j],36,j===3?blue:ink)
   text(750,y,roles[j],34,j===3?blue:ink)
   if(j<2)line(85,y+53,1015,y+53,'#abbad1',2)
  }
  text(550,633,t<.66?'What will we be able to see?':'Premix = buffer + H₂O₂ + guaiacol',36,blue)
 }else if(id===-5){
  title('How does a colorimeter work?')
  let f=ramp(.24,.8)
  rect(41,179,1018,344,44,'#dce3ec')
  vessel(454,139,192,342,'rgb('+[220-100*f,235-183*f,243-224*f].join(',')+')')
  for(let k=-2;k<=2;k++){
   let y=363+k*18
   line(202,y,455,y,'#2155fc',7)
   line(455,y,645,y,'rgba(34,83,252,'+(1-.5*f)+')',7)
   line(645,y,900,y,'rgba(34,83,252,'+(1-.88*f)+')',7)
  }
  rect(113,290,91,146,18,ink);rect(185,306,27,114,8,'#3361ff')
  rect(888,278,85,170,10,ink);rect(878,301,22,124,4,teal)
  text(171,239,'470 nm LED',34);text(925,239,'Detector',34)
  text(548,558,'Cuvette',34)
  text(550,641,f<.4?'More light through → Lower absorbance':'Less light through → Higher absorbance',38,blue)
 }else{
  title('Same final color. Same initial rate?')
  line(157,550,985,550,ink);line(157,550,157,142,ink)
  text(568,625,'Time (s)',38)
  g.save();g.translate(83,346);g.rotate(-Math.PI/2);text(0,0,'Absorbance',36);g.restore()
  ;[5,1].forEach((k,j)=>{
   let x=157,y=550
   for(let n=1;n<=200*ramp(0,.49);n++){
    let X=157+4*n,Y=550-362*(1-Math.exp(-k*n/200))/(1-Math.exp(-k))
    line(x,y,X,Y,j?rust:blue,8);x=X;y=Y
   }
   text(402,j?486:205,j?'B':'A',46,j?rust:blue)
  })
  text(158,584,'0',27);text(957,584,'150',27);text(850,126,'Example data',27)
 }
 g.restore()
}

const order=[0,-1,-7,-2,25,-3,-4,1,-5,22,2,3,4,5,6,26,7,8,9,10,24,11,23,27,12,28,13,14,15,16,29,17,18,19,20,21]
function part(id){
 if(id===21)return -1
 return order.slice(0,order.indexOf(id)+1).filter(v=>v>=26).length-1
}
function chapterView(){
 const section=part(i),data=investigations[section],divider=$('divider')
 const visible=i<25&&data&&!(active?.[2]&&['ask','answer'].includes(phase))
 $('chapter').hidden=!visible
 $('scene').classList.toggle('investigation',!!data&&i<25)
 $('scene').style.setProperty('--accent',data?.[5]||'#1238ce')
 if(visible)$('chapter').innerHTML='<b>0'+(section+1)+'</b><span>'+data[2]+'</span>'
 divider.hidden=i<25
 if(divider.hidden)return
 divider.classList.toggle('overview',i===25);divider.classList.toggle('ph',i===27)
 if(i===25){
 divider.innerHTML='<article><h2>What changes enzyme activity?</h2><p>First vary the amount of peroxidase. Then change one factor in its environment at a time.</p><p>Use a colorimeter to track browning. Compare the initial slopes to see which conditions make the reaction faster.</p></article><ol>'+investigations.map(([name,values,,,,color],j)=>'<li style="--mark:'+color+'"><b>0'+(j+1)+'</b><div>'+name+'<span>'+values+'</span></div></li>').join('')+'</ol>'
 }else{
 divider.innerHTML='<div class="number"><span>Investigation</span><b>0'+(section+1)+'</b></div><article><h2>'+data[0]+'</h2><p>'+data[3]+'</p><p class="conditions">'+data[4]+'</p></article>'
 }
}
const story={
...Object.fromEntries(Object.entries(concepts).map(([id,[name,seconds,...beats]])=>[id,[name,seconds,'Introduction',...beats]])),
25:['What changes enzyme activity?',17,'Overview','Four investigations'],
...Object.fromEntries(investigations.map(([name],j)=>[26+j,['Investigation '+(j+1)+' · '+name,1,name,name]])),
0:['Turnip peroxidase',12,'AP Biology &nbsp; / &nbsp; Enzyme assay','Turnip<br>peroxidase','Why do plant cells need to control hydrogen peroxide?','Cells make hydrogen peroxide during metabolism. Too much can damage DNA. Turnip cells use an enzyme called peroxidase to help remove it.'],
1:['Why the color changes',14,'The reaction','The cuvette holds the premix. Watch what happens when we add <strong>turnip extract</strong>.','When you add turnip extract, peroxidase uses H₂O₂ to oxidize guaiacol. A brown product forms.','As the solution darkens, less blue light passes through it. The colorimeter records <strong>higher absorbance</strong>.'],
22:['Two samples, one final color',11,'Measuring rate','Imagine two samples that end up the same shade of brown after 150 seconds.','Watch the first 30 seconds. Which sample is forming brown product faster?'],
2:['What to find at your bench',13,'At your bench','Every group starts with the <strong>pH 7 premix</strong> and the <strong>1× enzyme</strong>.','Keep all three enzyme concentrations on ice. Find the blank, the other premixes, four syringes, a micropipette and tips.','Choose who adds the enzyme and who clicks Collect. Start both at the same time.'],
3:['Connect and save the file',18,'Graphical Analysis','Power on the colorimeter. In Chrome, open <strong>graphicalanalysis.app</strong> and connect to the ID printed on your sensor.','Set the rate to <strong>0.5 samples/s</strong> and stop after <strong>150 s</strong>. That gives you a reading every two seconds.','Choose <strong>Save As</strong> once to name the file on your desktop. Select 470 nm and let the instrument warm up for about five minutes.'],
4:['What the blank removes',10,'Calibration','Even a clean cuvette and a clear solution affect how much light reaches the sensor. How can we account for that?','Use a syringe to put <strong>3.0 mL of BLANK</strong> into a clean cuvette. This will be our reference.'],
5:['Follow the light path',9,'Calibration','Grip the two ridged faces. Wipe the clear faces so that fingerprints won’t block the beam.','Slide the cover open. Lower the cuvette with a <strong>clear face toward the arrow</strong> and the ridges facing front and back.'],
6:['Zero the instrument',15,'Calibration','Close the cover. After warm-up, confirm the red light is at <strong>470 nm</strong>.','Hold <strong>Cal</strong> until the red light flashes, then release. Wait for the flashing to stop. Look for a reading near zero.','Empty the blank into waste. Rinse with distilled water, drain, and dry the outside with a Kimwipe. Keep this calibration for every run.'],
7:['Build the reference trial',10,'01  /  Enzyme concentration','Your first run will be the comparison for all four investigations. Start at <strong>pH 7 and 22°C</strong>.','Measure <strong>2.5 mL of pH 7 premix</strong> into the cuvette. It contains the buffer, guaiacol and peroxide. What’s missing?'],
8:['Get ready to record',7,'01  /  Enzyme concentration','Seat the cuvette with the clear face aligned. Leave the cover open.','Before anyone adds enzyme, the person at the computer should be ready to click <strong>Collect</strong>.'],
9:['Start the reaction',5,'01  /  Enzyme concentration','With a fresh tip, add <strong>500 µL of 1× enzyme</strong> directly into the cuvette. Mix gently. Keep the well dry.'],
10:['Capture the first seconds',11,'01  /  Enzyme concentration','Close the lid and click <strong>Collect</strong> immediately.','Mixing starts the reaction. Clicking Collect starts the clock.','After 150 seconds, click <strong>Save</strong>. Switch to one graph and turn on the data table.'],
24:['Read the slope',14,'Reading your data','Under the three dots beside Data Set 1, rename the run <strong>1× · pH 7 · 22°C · no inhibitor</strong>.','Choose a straight portion near the start of the curve. In this example, absorbance rises from 0.05 to 0.25 in 20 seconds.','The slope is <strong>0.20 ÷ 20 s = 0.010 absorbance/s</strong>. Use the linear portion of each of your own runs.'],
11:['Compare enzyme amounts',16,'01  /  Enzyme concentration','Empty into waste. Rinse, drain and dry the outside. Repeat with <strong>½× and then 2× enzyme</strong>, using fresh tips.','Keep the enzyme volume at 500 µL, the premix at 2.5 mL and the temperature at 22°C. Save and name each run.','Overlay all three traces for your video. Compare their slopes. If a curve levels off, how could you test what ran out?'],
23:['One run, four comparisons',13,'Your reference trial','You’ve changed how much enzyme is present. Now keep that amount constant and change its surroundings.','Look at the name of the first data set. It already contains the middle pH, room temperature and the no-inhibitor condition.','Keep that run. You’ll use it again in every comparison that follows.'],
12:['Change the pH',15,'02  /  pH','Keep <strong>1× enzyme at 22°C</strong>. Run pH 3 and pH 11 separately, using 2.5 mL of each premix and 500 µL of enzyme.','Use the first run for pH 7. Save each new run and clean the cuvette between trials.','Plot rate against pH. Which of the three conditions gave the highest rate? Next we’ll put pH back at 7.'],
13:['Prepare for the water bath',13,'03  /  Temperature','Use Trial 1 for 22°C. For an assigned bath, mark both tubes with your group number.','Put <strong>2.5 mL of pH 7 premix</strong> in the test tube and <strong>500 µL of 1× enzyme</strong> in the microtube. Why keep them apart?'],
14:['Bring both tubes to temperature',11,'03  /  Temperature','Use tongs or a test tube holder for the 60°C and 100°C baths. Leave both tubes in your assigned bath for <strong>3 minutes</strong>.','Both solutions need to reach the bath temperature before mixing. The timer is sped up.'],
15:['Move quickly',6,'03  /  Temperature','Transfer all the premix into a clean cuvette and seat it in the colorimeter. Work quickly to limit temperature change.'],
16:['Combine the class results',14,'03  /  Temperature','Add all the enzyme from the microtube. Close the lid and click <strong>Collect</strong> immediately.','Save the run. Have one person add your temperature data to <strong>tinyurl.com/borishenzyme</strong> today.','Use the class results to compare six temperatures. Could a low rate by itself prove that the enzyme denatured?'],
17:['Change the order of addition',12,'04  /  L-cysteine','Until now the enzyme went in last. This time the enzyme needs time with L-cysteine <strong>before</strong> the reaction starts.','Divide a paper towel into sides 1 and 2. Put a new cuvette on each side. Add <strong>500 µL of 1× enzyme</strong> to each.'],
18:['Two doses of L-cysteine',12,'04  /  L-cysteine','Raise your hand. Dr. Borish will add <strong>2.0 mL</strong> of the matching inhibitor solution to each cuvette.','Both contain pH 7 buffer and guaiacol. The L-cysteine volumes are 5 µL in 1 and 10 µL in 2.'],
19:['Wait before adding peroxide',10,'04  /  L-cysteine','Leave each cuvette on the bench for <strong>2 minutes</strong>. The clock here is sped up.','Get H₂O₂ from the shared table. Keep it separate until you’re ready to record each run.'],
20:['Run one cuvette at a time',16,'04  /  L-cysteine','Seat cuvette 1. With a fresh tip add <strong>500 µL of H₂O₂</strong>, mix gently, close the lid and click Collect.','Save the first run. Repeat the entire sequence for cuvette 2 with a new tip. Empty both into waste and rinse.','Compare both slopes with your original 1× run. That run had no L-cysteine.'],
21:['Back to the question',10,'At your bench','What counts<br>as faster?','Use the slope of absorbance versus time to defend your answer. Show the traces together so we can see the evidence.','Choose who will pipette and who will click Collect. Start by matching the sensor ID in Chrome.']
}
const prompts={
22:['Both finish at the same absorbance. Which reaction was faster at the start?','A has the steeper initial slope. The final reading alone hides that difference.'],
6:['A group calibrates correctly, then presses Cal again with a brown sample inside. What changes?','The brown sample becomes the new zero. Later readings will use a different reference. Calibrate once with the blank.'],
24:['Which part of a curve should you compare to test your prediction about enzyme concentration?','Compare the slopes of the early, linear portions. Use the same time interval when it is linear for all three trials.'],
23:['Why can the first run serve as a comparison in all three remaining investigations?','It gives you a rate at pH 7, at 22°C and without L-cysteine. Each later investigation changes just one of those conditions.'],
14:['What would happen if you mixed the two solutions before putting them in the bath?','The reaction would run during the three-minute wait, while the temperature was still changing. You would miss the initial rate.'],
19:['Why do we wait before adding the peroxide?','The two minutes give the enzyme time in contact with L-cysteine before the reaction begins.']
}


const dialog=document.querySelector('dialog')
let stage3D,then=0,caption='',active=null
function plot(){
 let slope=i===24
 label(550,52,'Illustrative data  /  Absorbance at 470 nm',32,ink)
 for(let j=0;j<=4;j++){
 let y=562-j*108
 path([135,y,965,y],null,'#a4aec5',2)
 label(76,y,(j*.2).toFixed(1),27)
 }
 for(let j=0;j<=5;j++)label(135+166*j,603,j*(slope?10:30),27)
 label(550,659,'Time (s)',30)
 function trace(k,col,name){
 let f=progress(.04,slope?.36:.87),x=135,y=562
 c.beginPath()
 for(let j=0;j<=f*200;j++){
 let v=j/200
 x=135+830*v
 let A=slope?.05+.5*v:.72*(1-Math.exp(-v*k))/(1-Math.exp(-k))
 y=562-540*A;c.lineTo(x,y)
 }
 paint(null,col,8);oval(x,y,8,8,col)
 if(!slope&&f>.42)tag(437,k===5?144:470,name,col)
 }
 trace(5,green,'A')
 if(!slope)trace(1,gold,'B')
 if(slope&&t>.34){
 c.setLineDash([9,9]);path([135,535,467,535,467,427],null,gold,4);c.setLineDash([])
 label(293,500,'20 s',28,gold);label(544,478,'+0.20',29,gold)
 ;[[135,535],[467,427]].forEach(([x,y])=>oval(x,y,10,10,white,green,5))
 if(t>.66)tag(580,184,'0.010 absorbance/s',green)
 }
}
function reference(){
 label(550,96,'Investigation 1   /   Trial 1',32,green)
 label(550,190,'1×    ·    pH 7    ·    22°C    ·    No inhibitor',46,ink)
 for(let j=0;j<3;j++){
 let y=325+j*128
 c.save();c.globalAlpha=ease(.12+j*.15,.26+j*.15)
 path([85,y-63,1015,y-63],null,'#98a6bf',2)
 label(90,y,['pH','Temperature','L-cysteine'][j],33,ink,700,'left')
 label(535,y,['pH 7','22°C','None'][j],34,green)
 label(880,y,['3 and 11','Class data','Two doses'][j],33)
 label(694,y,'vs.',26,'#424e69');c.restore()
 }
}
// Use the largest caption size that fits, including after fullscreen changes.
function fitText(el){
 if(!el||el.parentElement.hidden)return
 const box=el.parentElement
 el.style.fontSize=''
 let size=parseFloat(getComputedStyle(el).fontSize)
 while(size>14&&(el.offsetHeight>box.clientHeight-10||el.scrollWidth>box.clientWidth)){
  el.style.fontSize=(--size)+'px'
 }
}
function fitCurrent(){
 fitText($('subtitle').firstElementChild)
 if($('check').classList.contains('over'))fitText($('check').firstElementChild)
}
window.addEventListener('resize',fitCurrent)
document.fonts.ready.then(fitCurrent)
function current(){return story[i]}
function n(){return order.indexOf(i)}
function render(){
 if(i>=25){$('seek').value=t*1000;return}
 const elapsed=t
 if(i===16||i===20)t=Math.min(1,t/.49)
 const d=current(),beats=d.length-3
 let b=Math.min(beats-1,Math.floor(elapsed*beats))
 if(i===10)b=t<.24?0:t<.65?1:2
 if(i===16||i===20)b=elapsed<.52?0:elapsed<.77?1:2
 if(i===0||i===21){
 let key=i+'-'+(t<.5?0:1)
 if(caption!==key){$('cover').innerHTML='<h1>'+d[3]+'</h1><p>'+d[t<.5?4:5]+'</p>';caption=key}
 }else{
 if(caption!==d[3+b]){caption=d[3+b];$('subtitle').innerHTML='<p>'+caption+'</p>';fitText($('subtitle').firstElementChild)}
 if(i<0){
 $('product').hidden=true
 c.setTransform(2,0,0,2,0,0)
 conceptFrame(c,i,t,'Plex')
 }else if((i===16||i===20)&&elapsed>.52){
 $('product').hidden=true;c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,1100,700)
 label(550,141,i===16?'Class temperatures':'L-cysteine comparison',41,ink)
 label(550,325,i===16?'0°   10°   22°   37°   60°   100°C':'None      5 µL      10 µL',55,green)
 path([123,416,977,416],null,'#98a6bf')
 label(550,510,i===16?'tinyurl.com/borishenzyme':'1× enzyme    /    pH 7    /    22°C',41,ink)
 }else if(i===3&&t>.34&&t<.71){
 $('product').hidden=true;c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,1100,700)
 label(550,92,'Graphical Analysis',42,ink)
 label(550,176,'Time-based collection',31,green)
 ;[['Rate','0.5 samples/s'],['End collection','After 150 s'],['File  →  Save As','Desktop']].forEach(([name,value],k)=>{
 let y=284+k*118
 path([135,y-57,965,y-57],null,'#98a6bf')
 label(145,y,name,37,ink,500,'left');label(950,y,value,38,green,700,'right')
 })
 }else if(i>=22){
 $('product').hidden=true;c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,1100,700)
 if(i===23)reference();else plot()
 }else{
 if(stage3D===undefined){try{stage3D=studio(Lab3D)}catch(e){stage3D=null}}
 if(stage3D){try{stage3D()}catch(e){stage3D=null}}
 if(!stage3D){$('product').hidden=true;fallback()}
 }
 }
 t=elapsed
 $('seek').value=Math.round(1000*t)

}
const student=document.body.dataset.mode==='student'
const progressKey='perox-walk:film-v3'
const questions=STEPS.filter(s=>s.q)
const predictionKeys=['i1-premix','inv2','i3-prep','i4-enzyme']
function readLocal(key){
 try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}
}
let attempts={},notes={},passed=0,watched=0,complete=false
function correct(s){return !s?.q||attempts[s.id]?.includes(s.a)}
function allCorrect(){return questions.every(correct)}
function save(){
 if(!student)return
 try{localStorage.setItem(progressKey,JSON.stringify({attempts,notes,passed,complete}))}catch{}
}
function restore(){
 const state=readLocal(progressKey)
 const legacy=readLocal('perox-walk:ans')
 notes=state.notes||readLocal('perox-walk:pred')
 for(const s of questions){
  const picks=state.attempts?state.attempts[s.id]:legacy[s.id]?.picks
  attempts[s.id]=Array.isArray(picks)?picks.filter(p=>Number.isInteger(p)&&s.o[p]!==undefined):[]
 }
 let resume=state.passed
 if(!Number.isInteger(resume)){
  // Retain progress from the original step-based player.
  const old=readLocal('perox-walk:student-progress')
  const prior=new Set(Array.isArray(old.passed)?old.passed:[])
  const pending=STEPS.findIndex(s=>!prior.has(s.id))
  resume=pending<=0?0:pending===1?1:order.indexOf(pending)
  state.complete=old.finished&&pending===21
 }
 while(passed<resume&&passed<order.length-1&&correct(STEPS[order[passed]]))passed++
 complete=!!state.complete&&passed===order.length-1&&allCorrect()
 i=order[passed]
 phase=complete?'success':i>=26?'chapter':'ready'
 $('all').parentElement.hidden=true
}
// Shuffle display positions only. Attempts and grading use the original option indices.
const layoutKey=progressKey+':choice-order'
let layouts={}
function shuffleChoices(){
 const previous=readLocal(layoutKey)
 const nextLayouts={}
 for(const s of questions){
  const indices=s.o.map((_,index)=>index)
  for(let j=indices.length-1;j>0;j--){
   const k=Math.floor(Math.random()*(j+1))
   ;[indices[j],indices[k]]=[indices[k],indices[j]]
  }
  // Avoid a repeat on refresh, even when a fresh shuffle happens to match.
  const last=layouts[s.id]||previous[s.id]
  if(indices.length>1&&last&&indices.every((value,j)=>last[j]===value)){
   const k=1+Math.floor(Math.random()*(indices.length-1))
   ;[indices[0],indices[k]]=[indices[k],indices[0]]
  }
  nextLayouts[s.id]=indices
 }
 layouts=nextLayouts
 try{localStorage.setItem(layoutKey,JSON.stringify(layouts))}catch{}
}
if(student)shuffleChoices()
function studentQuestion(){
 const s=STEPS[i],picks=attempts[s.id],done=correct(s)
 const box=$('check')
 box.classList.remove('over')
 box.innerHTML='<h2></h2>'
 box.firstChild.textContent=s.q
 for(const [position,index] of layouts[s.id].entries()){
  const option=s.o[index]
  let b=document.createElement('button')
  b.type='button'
  b.className='choice'+(done&&index===s.a?' correct':picks.includes(index)?' tried':'')
  b.disabled=done||picks.includes(index)
  b.innerHTML='<b>'+('ABC'[position])+'</b><span></span>'
  b.lastChild.textContent=option
  b.onclick=()=>{
   if(phase!=='ask'||STEPS[i]!==s||picks.includes(index)||correct(s))return
   picks.push(index);save()
   if(correct(s))set('answer')
   else{
    studentQuestion()
    box.querySelector('button:not(:disabled)')?.focus({preventScroll:true})
   }
  }
  box.append(b)
 }
 let feedback=document.createElement('p')
 feedback.className='feedback';feedback.setAttribute('role','status')
 feedback.textContent=done?'Correct. '+s.why:picks.length?'Try again. Choose a different answer.':''
 box.append(feedback)
}
function studentControls(){
 const success=phase==='success',checking=phase==='ask'||phase==='answer'
 $('skip').hidden=true
 $('seek').disabled=checking||i>=26||success||phase==='ended'
 $('go').disabled=phase==='ask'
 $('replay').hidden=success
 $('back').hidden=success
 $('music').hidden=success
 $('go').hidden=success
 $('seek').hidden=success
 $('menu').title='Review scenes'
 $('menu').setAttribute('aria-label','Review scenes')
 if(phase==='ask')control('go','Answer to continue')
 if(phase==='ended'||phase==='answer')control('go',i===21?'Finish':'Next')
 if(phase==='ready'&&n())control('go','Resume')
 if(i>=26&&phase==='chapter'){
  const key=predictionKeys[i-26],el=document.createElement('textarea')
  el.placeholder='My prediction…';el.rows=2;el.setAttribute('aria-label','Your prediction')
  el.value=notes[key]||''
  el.oninput=()=>{notes[key]=el.value;save()}
  $('divider').querySelector('article').append(el)
 }
 $('result').hidden=!success
 if(success)showResult()
}
function showResult(){
 const first=questions.filter(s=>attempts[s.id][0]===s.a).length
 const el=$('result')
 el.innerHTML='<div class="finish"><svg viewBox="0 0 80 80" fill="none" stroke="white" stroke-width="6" aria-hidden="true"><circle cx="40" cy="40" r="36"/><path d="M19 41l14 14 28-31"/></svg><h2>Simulation<br>complete</h2><p>You answered all '+questions.length+' questions correctly.</p></div><div class="review"><h3>'+first+' of '+questions.length+' correct on the first try</h3><div id="predictions"></div><button id="copy">Copy predictions</button><button id="reset">Start over</button></div>'
 let lines=[]
 for(let j=0;j<4;j++){
  let entry=document.createElement('details')
  entry.innerHTML='<summary></summary><p></p>'
  entry.firstChild.textContent=(j+1)+' · '+investigations[j][0]
  const note=notes[predictionKeys[j]]?.trim()||'No prediction entered.'
  entry.lastChild.textContent=note
  lines.push(entry.firstChild.textContent+'\n'+note)
  $('predictions').append(entry)
 }
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(lines.join('\n\n'));$('copy').textContent='Copied'}
  catch{el.querySelectorAll('details').forEach(d=>d.open=true);$('copy').textContent='Select the text above to copy'}
 }
 $('reset').onclick=()=>{
  if(!confirm('Start over and clear this attempt? Your predictions will be kept.'))return
  for(const s of questions)attempts[s.id]=[]
  complete=false;passed=0;watched=0;shuffleChoices();save();load(0,false);set('ready')
 }
}
function studentNext(){
 if(!['chapter','answer','ended'].includes(phase)||!correct(STEPS[i]))return
 if(i===21){
  if(passed===order.length-1&&allCorrect()){complete=true;save();set('success')}
  return
 }
 if(n()===passed){passed++;save()}
 load(order[n()+1])
}
function studentFinish(){
 if(i>=26||watched<1)return
 t=1
 const s=STEPS[i]
 if(s?.q){active=[s.q,s.why,s];set(correct(s)?'answer':'ask')}
 else set('ended')
}

function getQuestion(){
 let s=STEPS[i]
 if(($('all').checked||[1,5,7,10,12,14,18,20].includes(i))&&s?.q)return [s.q,s.why,s]
 return prompts[i]
}
function update(){
 const asking=phase==='ask',revealed=phase==='answer',checking=asking||revealed
 $('scene').classList.toggle('hero',i===0||i===21)

 chapterView()
 $('check').hidden=!checking
 $('back').disabled=n()===0
 control('go',({chapter:'Continue',ready:'Start',play:'Pause (Space)',pause:'Resume (Space)',ask:'Reveal answer',answer:'Continue',end:'Start over'})[phase],phase==='play'?'pause':phase==='pause'?'play':null)
 $('skip').hidden=checking||phase==='end'||i>=26
 control('skip',getQuestion()?'Show question':i===21?'Finish':'Next scene',getQuestion()?'discuss':'next')
 $('seek').disabled=checking||i>=26
 if(student)studentControls()
 if(student&&checking)studentQuestion()
 else if(checking){
 let [q,why,s]=active
 $('check').classList.toggle('over',!s)
 if(!s){
 render()
 $('check').innerHTML=revealed?'<p>'+why+'</p>':'<h2>'+q+'</h2>';fitCurrent()
 }else $('check').innerHTML='<h2>'+q+'</h2>'+(s?s.o.map((o,j)=>'<div class="choice '+(revealed?(s.a===j?'correct':'dim'):'')+'"><b>'+('ABC'[j])+'</b>'+o+(revealed&&j===s.a?' ✓':'')+'</div>').join(''):'')+(revealed?'<p>'+why+'</p>':'')
 }
 volume()
 if(!checking)render()
 then=performance.now()
}
function set(p){phase=p;sceneId=i;previous=t;update()}
function load(id,play=true){
 if(student&&(!order.includes(id)||order.indexOf(id)>passed))return
 watched=0
 i=id;t=0;caption='';active=null
 if(play)audio()
 set(id>=26?'chapter':play?'play':'pause')
}
function next(){load(order[(n()+1)%order.length])}
function finish(){
 if(student)return studentFinish()
 t=1;active=getQuestion()
 if(active)set('ask')
 else if(i===21)set('end')
 else next()
}
function advance(){
 if(student&&['ask','success'].includes(phase))return
 audio()
 if(student&&['chapter','answer','ended'].includes(phase))return studentNext()
 if(phase==='ask')set('answer')
 else if(phase==='answer'||phase==='end'||phase==='chapter')next()
 else if(phase==='play')set('pause')
 else if(t>=1)finish()
 else set('play')
}
function tick(now){
 if(phase==='play'){
 t=clamp(t+Math.min(.18,Math.max(0,now-then)/1000)/current()[1]);then=now
 if(student)watched=Math.max(watched,t)
 if(t===1)finish()
 else{render();score()}
 }
 requestAnimationFrame(tick)
}
$('go').onclick=advance
$('skip').onclick=()=>{audio();finish()}
$('back').onclick=()=>load(order[n()-1])
$('replay').onclick=()=>load(i)
$('seek').oninput=e=>{
 if(student&&$('seek').disabled)return
 t=Math.min(student&&n()===passed&&!complete?watched:1,e.target.value/1000)
 if(student&&t===1)watched=1
 set('pause')
}
$('music').onclick=()=>{sound=!sound;audio();volume()}
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{$('full').hidden=true}
}
document.onfullscreenchange=()=>control('full',document.fullscreenElement?'Exit full screen':'Full screen',document.fullscreenElement?'exit':'full')
if(!document.fullscreenEnabled)$('full').hidden=true
order.forEach((id,k)=>{
 let btn=document.createElement('button');btn.textContent=(k+1)+'  '+story[id][0];btn.title=story[id][2]
 if(id>=26){btn.className='break';btn.style.setProperty('--mark',investigations[id-26][5]);btn.textContent=story[id][0]}
 btn.onclick=()=>{dialog.close();load(id)}
 $('chapters').append(btn)
})
$('all').onchange=update
$('menu').onclick=()=>{
 if(phase==='play')set('pause')
 Array.from($('chapters').children).forEach((b,j)=>{b.classList.toggle('current',j===n());b.disabled=student&&j>passed})
 dialog.showModal();$('chapters').children[n()].focus()
}
$('close').onclick=()=>dialog.close()
document.onkeydown=e=>{
 if(student&&e.target.closest('textarea,input,button.choice,#result'))return
 if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.target===$('seek')&&e.key.startsWith('Arrow'))return
 if([' ','ArrowRight','ArrowLeft'].includes(e.key)){
 e.preventDefault();if(e.repeat)return
 if(e.key==='ArrowLeft'){if(n())load(order[n()-1])}
 else if(!student&&e.key==='ArrowRight'&&!['answer','ask','end'].includes(phase)){audio();finish()}
 else advance()
 }
}
document.onvisibilitychange=()=>{if(document.hidden&&phase==='play')set('pause')}
if(student)restore()
update();document.fonts.ready.then(()=>{if(phase==="pause")render()});requestAnimationFrame(tick)
