// Draw the editable first sheet at print resolution, then add a wax and paper grain.
function scene(tall=false,forest=false){
const c=document.createElement('canvas'),w=c.width=2200,h=c.height=tall?2100:1100,x=c.getContext('2d')
x.scale(2,2);x.lineCap=x.lineJoin="round"
let seed=41
function rnd(){return (seed=seed*16807%2147483647)/2147483647}
const cocoa='#70432e',red='#ff5d66',yellow='#ffcf26',green='#75bf48',blue='#5fc6fa',pink='#ff879f',white='#fff'
function path(d,f,s,t=6){
 let p=typeof d==='string'?new Path2D(d):d
 if(f){x.fillStyle=f;x.fill(p)}
 if(s){x.strokeStyle=s;x.lineWidth=t;x.stroke(p)}
}
function line(d,s,t){path(d,null,s,t)}
function oval(a,b,r,v,f,s,t,angle=0){let p=new Path2D;p.ellipse(a,b,r,v,angle,0,Math.PI*2);path(p,f,s,t)}
function at(a,b,k,ang,fn){x.save();x.translate(a,b);x.rotate(ang);x.scale(k,k);fn();x.restore()}
function face(a,b,k){
 at(a,b,k,0,()=>{
 for(let i of [-1,1]){
  oval(i*34,10,12,7,'#ff9381')
  oval(i*22,-3,4.8,7,cocoa)
 }
 line('M-9 7Q-1 20 10 7',cocoa,4.5)
 })
}
function heart(a,b,k,ang,f){
 at(a,b,k,ang,()=>path('M0 20 C-55 -5 -14 -35 0 -12 C18 -36 49 -6 0 20',f,f,2))
}
function star(a,b,k,ang=0,f=yellow){at(a,b,k,ang,()=>path('M0 -21 Q4 -3 16 0 Q3 4 0 20 Q-3 5 -16 1 Q-3 -3 0 -21',f,f,4))}
function cloud(a,b,k,smile){
 at(a,b,k,0,()=>{
 path('M-61 30C-108 23 -95 -32 -58 -23C-53 -64 8 -79 23 -36C45 -51 70 -31 66 -12C109 -13 106 38 62 34Q-13 39 -61 30Z',white,'#74ccf9',6)
 line('M-75 13Q-65 28 -40 23L-50 26Q22 33 67 25', '#cbf0ff',7)
 if(smile)face(0,-3,.8)
 })
}
function flower(a,b,k,ang,f,center=yellow){
 at(a,b,k,ang,()=>{
 line('M0 0Q5 -30 0 -59',green,6)
 oval(-11,-17,17,7,green,null,0,.65);oval(14,-26,16,7,'#96d64c',null,0,-.68)
 for(let i=0;i<6;i++) at(0,-61,1,i*1.047,()=>oval(0,-14,11,14,f))
 oval(0,-61,11,11,center)
 })
}
// rainbow
x.save();if(tall){x.translate(-30,57);x.scale(1.22,1.22)}
;['#ff6065','#ff9e39','#ffda33','#84d659','#4abef3','#ad82eb'].forEach((color,i)=>{
 let r=219-21*i
 let p=new Path2D;p.ellipse(381,302,r,r*1.045,-.044,Math.PI-.07,Math.PI*2+.03);line(p,color,23)
 for(let j=0;j<9;j++){
 let v=r+rnd()*22-11;p=new Path2D;p.ellipse(381,302,v,v*1.045,-.044,Math.PI+rnd()*.25,Math.PI*2-rnd()*.25);x.globalAlpha=.27;line(p,white,rnd()*1.6);x.globalAlpha=1
 }
})
cloud(211,304,1.07,true)
cloud(557,302,.94,false)
x.restore();if(!tall)
cloud(682,85,.59,false)
// sun
at(895,tall?170:126,tall?1.2:1,.13,()=>{
 for(let i=0;i<12;i++)at(0,0,1,i*Math.PI/6,()=>line('M1 -76L-1 -'+(93+16*rnd()),'#ffb923',10))
 oval(0,0,61,60,'#ffdc32','#ffbc22',6)
 face(0,0,1.12)
})
// grass scribbles
x.save();if(tall)x.translate(0,470)
for(let i=0;i<30;i++){
 let y=449+i*2.1,rx=465*Math.sqrt(Math.max(.05,1-((i-15)/16)**2))
 let a=555-rx+rnd()*45,b=555+rx-rnd()*45
 line('M'+a+' '+y+' Q'+(510+rnd()*60)+' '+(y-28+rnd()*35)+' '+b+' '+(y-5+rnd()*15),['#cbef89','#d8f894','#bdeb78','#c4f18b'][i%4],6+rnd()*6)
}
for(let i=0;i<100;i++){
 let a=140+rnd()*810,y=450+rnd()*51
 line('M'+a+' '+y+'l'+(15+rnd()*65)+' -'+(rnd()*8),i%3?'#a9e46e':'#def9a0',rnd()*3+1)
}
for(let [a,b,k] of [[101,466,1],[264,491,.77],[332,433,.8],[474,471,1],[546,426,.65],[845,473,.93],[957,436,.79],[1010,488,.8],[746,511,.55],[394,501,.5],[179,507,.52]])at(a,b,k,0,()=>line('M-14 -15L-5 -2M1 -25L3 -5M19 -18L10 -3',green,6))
if(!forest||!tall)flower(195,468,1.18,-.27,'#ff777e')
flower(275,454,.75,.18,yellow,'#ff9645')
if(!tall&&!forest)flower(395,467,1.07,.18,'#ffb632','#ff764a')
if(!forest)flower(921,482,1.25,.22,'#ff7da7')
if(!forest||!tall)flower(989,470,.7,.3,'#b489f6')
if(!tall)flower(540,498,.59,.1,white)
if(!forest||!tall)flower(807,499,.54,.17,white)
// a rabbit holding a flower
x.restore()
if(forest){
function mushroom(a,b,k){
 at(a,b,k,-.13,()=>{
  path('M-12 -51Q-34 5 -7 4Q30 6 14 -49Z','#fff9df','#b97b45',5)
  path('M-42 -35C-62 -42 -20 -107 12 -90Q49 -70 46 -43Q41 -28 -42 -35Z','#ff5e52','#f65441',5)
  oval(-20,-56,9,9,white);oval(9,-73,10,8,white);oval(25,-50,7,6,white)
 })
}
if(tall)flower(145,939,1.5,-.21,pink)
mushroom(tall?851:355,tall?916:462,tall?1.35:1.02)
mushroom(tall?950:436,tall?938:468,.69)
// A plush, with the orange pile, white bib, little bead eyes and dark paws
// of the child's favorite toy. Edges get the same grain as the rest of the page.
const charcoal='#65331d', fur='#e38738', dark='#653b2b', cream='#fffaf1'
at(tall?575:690,tall?691:313,tall?1.50:1.04,.035,()=>{
 const outline=(d,f=fur)=>path(d,f,charcoal,6)
 oval(19,158,129,11,'#9fd759')
 outline('M51 87C116 100 101 38 140 45C206 52 154 166 57 138Z')
 path('M122 49Q161 32 165 90Q144 73 102 83Z',cream)
 oval(-43,126,31,35,fur,charcoal,6,.3)
 oval(43,126,31,35,fur,charcoal,6,-.3)
 oval(-43,145,24,14,dark,null,0,.18)
 oval(43,145,24,14,dark,null,0,-.18)
 outline('M-45 23Q-84 95 -54 118Q-6 141 56 118Q81 93 45 23Z',fur)
 path('M-33 20Q-75 122 2 114Q75 125 36 21Z',cream)
 outline('M49 34C94 36 115 107 78 95Q62 88 55 71',fur)
 oval(84,86,16,15,dark)
 outline('M-51 37Q-84 86 -120 47Q-143 29 -109 14Q-76 30 -60 5',fur)
 at(-120,34,1,-.38,()=>{
  path('M-8 34L-12 -58H11L6 34Q0 48 -8 34Z','#ffbf32',cocoa,5)
  path('M-13 -82H14L11 -55H-11Z','#cee8eb',cocoa,5)
  line('M-10 -66H11','#809aa6',4)
  path('M-13 -81Q-39 -94 -7 -138Q-2 -117 10 -116Q32 -106 13 -81Z','#33c5aa','#189f86',5)
  line('M-13 -98L-12 -105','#92f6bf',5)
 })
 oval(-114,37,19,19,dark,charcoal,5,.35)
 at(0,-36,1,-.1,()=>{
  for(let i of [-1,1]){
   x.save();x.scale(i,1)
   outline('M36 -66Q76 -148 99 -87Q112 -55 85 -23Z',dark)
   path('M52 -61Q84 -125 89 -44Z',cream)
   x.restore()
  }
  outline('M-104 4C-111 -113 101 -123 106 -1C110 108 -96 113 -104 4Z')
  path('M-79 43Q-76 14 -38 19Q0 -11 38 19Q80 16 80 43C57 88 -53 91 -79 43Z',cream)
  for(let i of [-1,1]){
   oval(i*45,1,8,10,'#38241b')
   oval(i*45-2,-2,2.6,3,white)
   oval(i*67,16,12,7,'#ff9766')
  }
  path('M-11 20Q0 16 11 20Q11 29 0 31Q-11 29 -11 20Z',charcoal,charcoal,3)
  line('M0 31V38Q-9 48 -17 39M0 38Q11 49 18 39',charcoal,5)
 })
})
}else at(tall?574:689,tall?724:327,tall?1.68:1.07,-.078,()=>{
 const bunny=(d)=>path(d,'#fffefa',cocoa,7)
 oval(0,131,93,10,'#99d961')
 oval(61,72,23,21,white,cocoa,6)
 oval(-37,104,20,29,white,cocoa,7,.24)
 oval(36,104,20,29,white,cocoa,7,-.25)
 bunny('M-38 14 C-61 24 -86 -17 -99 8 C-109 30 -75 62 -42 57Z')
 bunny('M37 16 C83 20 99 61 80 68 Q67 75 44 54Z')
 path('M-32 15Q-58 46 -68 88Q-4 113 68 88Q58 42 33 14Z','#ff859d',cocoa,7)
 for(let [a,b] of [[-32,58],[32,55],[-8,78],[45,81],[-48,82],[7,52]])oval(a,b,5,5,white)
 bunny('M-58 -82 C-117 -180 -45 -218 -22 -96 Q-4 -100 10 -97 C31 -224 105 -195 50 -86 C119 -54 115 37 3 37 C-122 40 -122 -49 -58 -82Z')
 oval(-49,-123,10,31,'#ffa6ac',null,0,-.35)
 oval(39,-124,10,32,'#ffa6ac',null,0,.33)
 for(let i of [-1,1]){
 oval(57*i,-11,17,10,'#ff9d9e')
 oval(i*37,-29,6.2,9,cocoa)
 oval(i*37-1,-33,1.9,2,white)
 }
 path('M-7 -22Q0 -26 7 -22L0 -14Z',cocoa,cocoa,2)
 line('M-14 -10Q-7 -3 0 -15 Q6 -3 14 -10',cocoa,4.6)
 flower(-95,34,1.15,-.3,'#ffcc25','#fc9130')
 oval(-93,13,12,14,white,cocoa,5,-.5)
})
// butterfly and little doodles
x.save();if(tall)x.translate(-187,303)
at(408,304,.8,.28,()=>{
 path('M-3 1C-65 -83 -82 14 -36 9C-70 38 -17 61 -3 7 M3 1C65 -83 82 14 36 9C70 38 17 61 3 7','#9bdffa','#4db6f0',6)
 oval(-31,-9,8,8,white);oval(31,-9,8,8,white);oval(0,4,6,20,cocoa)
 line('M-1 -7Q-3 -24 -13 -27M1 -7Q3 -24 13 -27',cocoa,4)
})
if(!tall)line('M361 320C339 337 351 361 309 360M285 356q-29 -11 -47 14','#78cafa',3)
x.restore()
if(tall){
 heart(forest?873:833,656,1.3,.16,red);heart(108,221,1,-.23,pink);heart(212,760,.82,-.25,pink)
 star(942,444,1.45,.23);star(374,385,.8);star(95,524,1.1);star(298,108,1.15);star(737,84,.75);star(802,803,.84)
 cloud(827,389,.68,false)
 for(let [a,b] of [[135,317],[680,300],[330,737],[949,730],[981,560],[75,706],[304,516]]) oval(a,b,7,7,blue)
}else{
heart(forest?858:830,296,.98,.22,red);heart(120,152,.74,-.32,pink);heart(493,377,.55,-.25,red)
star(239,90,.87,.1);star(527,49,.6,-.13);star(83,254,.64,.13);star(984,295,.88,.18);star(869,376,.53,-.09,'#ffad3a');star(363,225,.58,-.1)
for(let [a,b,r,f] of [[136,216,6,blue],[570,108,5,pink],[915,303,6,blue],[967,344,5,red],[784,182,5,yellow],[1040,380,5,yellow],[141,381,5,pink],[461,239,5,pink]]) if(!(forest&&a===784))oval(a,b,r,r,f)
}
// Wax, streaks and grain
let img=x.getImageData(0,0,w,h),dst=img.data,src=dst.slice(),noise=Float32Array.from({length:65536},()=>rnd()-.5)
function n(a,b){
 let i=Math.floor(a),j=Math.floor(b),k=(i+256*j)&65535,u=a-i,v=b-j
 return (noise[k]*(1-u)+noise[k+1&65535]*u)*(1-v)+(noise[k+256&65535]*(1-u)+noise[k+257&65535]*u)*v
}
for(let j=10;j<h-10;j++)for(let i=10;i<w-10;i++){
 let z=(i+j*w)*4
 let u=Math.round(5*n(i/47,j/47)+3*n(i/9,j/9)+3*n(i/3,j/3)+2*rnd()-1),
 v=Math.round(5*n(i/47+41,j/47)+3*n(i/9+81,j/9)+3*n(i/3+151,j/3)+2*rnd()-1)
 let q=z+(u+v*w)*4
 let t=n(i/3,j/3)*.5+.6*rnd()+n(i/13,j/2+i/6)*.26
 let opacity=1-Math.min(.98,Math.max(0,t-.42)*.61+Math.max(0,t-.58)*2)
 for(let l=0;l<3;l++)dst[z+l]=src[q+l]+(rnd()-.5)*9
 dst[z+3]=src[q+3]*opacity
}
x.putImageData(img,0,0)
return c
}
