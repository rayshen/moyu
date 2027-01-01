'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const paper=$('#paper'), screen=paper.getContext('2d',{alpha:false}),rubber=$('#rubber')
function layer(w=paper.width,h=paper.height){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 return el.getContext('2d',{willReadFrequently:true})
}
function loadImage(src){
 return new Promise((res,rej)=>{let img=new Image();img.onload=()=>res(img);img.onerror=rej;img.src=src})
}
let art,ink,lines,preview,base,gesture=null,mode=0,page=0,magic=0,stamp=0,shape=2,solid=false
let tool='brush',brush=0,size=1,color='#ff5759',hue=0,ready=false,template=null,templateRatio=0
const historyBack=[],historyNext=[]
function snapshot(){return {image:art.canvas,ratio:templateRatio}}
function historyUI(){
 $('#undo').disabled=!historyBack.length
 $('#redo').disabled=!historyNext.length
}
function restore(state){
 let w=paper.width,h=paper.height,img=state.image,scale=Math.min(w/img.width,h/img.height)
 let a=img.width*scale,b=img.height*scale
 art=layer()
 art.imageSmoothingQuality='high'
 art.drawImage(img,(w-a)/2,(h-b)/2,a,b)
 templateRatio=(state.ratio||0)*Math.min(a,b)/Math.min(w,h)
 drawLines()
 render()
}
let lastRegion=null
function hasOutline(m){return m===1||m===3}
function drawLines(){
 lastRegion=null
 lines=layer()
 if(!hasOutline(mode)||!template)return
 let w=paper.width,h=paper.height,s=Math.round(Math.min(w,h)*templateRatio)
 lines.drawImage(template,Math.round((w-s)/2),Math.round((h-s)/2),s,s)
 // Convert the white-filled SVG into a transparent ink layer.
 const pixels=lines.getImageData(0,0,w,h),p=pixels.data
 for(let i=0;i<p.length;i+=4){
  p[i+3]*=(255-p[i+2])/214
  p[i]=81;p[i+1]=55;p[i+2]=41
 }
 lines.putImageData(pixels,0,0)
}
function render(ctx=screen,guide=true){
 const {width:w,height:h}=paper
 ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)
 if(gesture&&tool==='eraser'){
  preview.clearRect(0,0,w,h)
  preview.drawImage(art.canvas,0,0)
  preview.globalCompositeOperation='destination-out';preview.drawImage(ink.canvas,0,0)
  preview.globalCompositeOperation='source-over'
  ctx.drawImage(preview.canvas,0,0)
 }else{
  ctx.drawImage(art.canvas,0,0)
  if(gesture){
   if(tool==='brush'&&!(mode===2&&magic===2))ctx.globalAlpha=[.86,1,.55,.8][brush]
   ctx.drawImage(ink.canvas,0,0)
   ctx.globalAlpha=1
  }
 }
 if(hasOutline(mode)) ctx.drawImage(lines.canvas,0,0)
 if(guide&&mode===2&&magic<2){
  ctx.save();ctx.translate(w/2,h/2)
  ctx.strokeStyle='#cba7eb9c';ctx.lineWidth=2;ctx.setLineDash([10,14])
  for(let i=0;i<(magic===0?1:4);i++){
   ctx.beginPath();ctx.moveTo(0,-w-h);ctx.lineTo(0,w+h);ctx.stroke();ctx.rotate(Math.PI/4)
  }
  ctx.restore()
 }
}
function resize(){
 const {width,height}=paper.getBoundingClientRect()
 // On short screens the center button could cover the tip of a tall outline.
 $('#sheet').classList.toggle('wide-paper',width>height*1.55 && width>550 && height<580)
 if(!width||!height)return
 if(gesture)finish()
 const scale=Math.min(2048/Math.max(width,height),Math.sqrt(1920000/(width*height)),Math.max(1.6,devicePixelRatio,1120/Math.max(width,height)))
 const w=Math.round(width*scale),h=Math.round(height*scale)
 if(w===paper.width&&h===paper.height&&art)return
 paper.width=w;paper.height=h;ink=layer();preview=layer()
 if(base)restore(base)
 else {art=layer();lines=layer();render()}
}
function commit(ctx){
 historyBack.push(snapshot())
 // Bound full-resolution history by pixel count.
 while(historyBack.length>12||historyBack.reduce((n,s)=>n+s.image.width*s.image.height,0)>15000000)historyBack.shift()
 historyNext.length=0
 art=ctx;base=snapshot()
 historyUI();render();scheduleDraft()
}
function step(from,to){
 if(!ready||gesture||!from.length)return
 to.push(snapshot());base=from.pop();restore(base)
 historyUI();scheduleDraft()
}
$('#undo').onclick=()=>step(historyBack,historyNext)
$('#redo').onclick=()=>step(historyNext,historyBack)
function resetHistory(){
 historyBack.length=historyNext.length=0;historyUI()
}
// Four-connected flood, visiting each pixel at most once. Optionally use only
// the template as the boundary so a brush can recolor a whole region.
function region(ax,ay,outlineOnly){
 const w=paper.width,h=paper.height,n=w*h
 const start=Math.floor(ay)*w+Math.floor(ax),j=start*4
 if(outlineOnly&&lastRegion?.alpha[j+3])return lastRegion.canvas
 if(outlineOnly){preview.clearRect(0,0,w,h);preview.drawImage(lines.canvas,0,0)}
 else render(preview,false)
 const data=preview.getImageData(0,0,w,h).data
 let r=data[j],g=data[j+1],b=data[j+2]
 const visited=new Uint8Array(n), queue=new Int32Array(n)
 let count=0
 function visit(i){
  if(visited[i])return
  visited[i]=1
  const k=i*4
  if(outlineOnly?data[k+3]<100:Math.max(Math.abs(data[k]-r),Math.abs(data[k+1]-g),Math.abs(data[k+2]-b))<48)queue[count++]=i
 }
 visit(start)
 for(let p=0;p<count;p++){
  const i=queue[p]
  if(i%w)visit(i-1)
  if(i%w!==w-1)visit(i+1)
  if(i>=w)visit(i-w)
  if(i<n-w)visit(i+w)
 }
 let mask=layer(),bitmap=mask.createImageData(w,h)
 for(let p=0;p<count;p++)bitmap.data[queue[p]*4+3]=255
 mask.putImageData(bitmap,0,0)
 if(outlineOnly){
  lastRegion={alpha:bitmap.data,canvas:mask.canvas}
  return mask.canvas
 }
 mask.globalCompositeOperation='source-in'
 let top=h,bottom=0
 if(color==='rainbow'){
  for(let p=0;p<count;p++){
   const row=Math.floor(queue[p]/w)
   if(row<top)top=row
   if(row>bottom)bottom=row
  }
 }
 mask.fillStyle=paintColor(mask,top,bottom+1);mask.fillRect(0,0,w,h)
 let next=layer();next.drawImage(art.canvas,0,0);next.drawImage(mask.canvas,0,0)
 commit(next)
}
function paintColor(ctx,top,bottom){
 if(color!=='rainbow')return color
 if(top==null)return 'hsl('+hue+' 92% 62%)'
 const gradient=ctx.createLinearGradient(0,top,0,bottom)
 for(let i=0;i<7;i++)gradient.addColorStop(i/6,'hsl('+46*i+' 95% 65%)')
 return gradient
}
function texture(){
 const c=layer(160,160),d=c.createImageData(160,160)
 for(let i=3;i<d.data.length;i+=4)d.data[i]=Math.random()<.1?Math.random()*145:180+Math.random()*75
 c.putImageData(d,0,0)
 return c.canvas
}
const grain=texture()
function thickness(){
 const unit=paper.width/paper.getBoundingClientRect().width
 return (tool==='eraser'?[18,34,56,88]:[4,10,20,34])[size]*unit
}
function point(e){
 const box=paper.getBoundingClientRect()
 return [(e.clientX-box.left)*paper.width/box.width,(e.clientY-box.top)*paper.height/box.height]
}
function eraserPointer(e){
 if(tool!=='eraser')return
 const box=paper.getBoundingClientRect()
 rubber.hidden=false
 rubber.style.left=e.clientX-box.left+'px';rubber.style.top=e.clientY-box.top+'px'
 rubber.style.width=rubber.style.height=thickness()*box.width/paper.width+'px'
}
function symmetry(draw){
 const w=paper.width,h=paper.height
 for(let i=0;i<(mode!==2||magic===2?1:magic===0?2:8);i++){
  ink.save();ink.translate(w/2,h/2);ink.rotate(Math.floor(i/2)*Math.PI/2)
  if(i%2)ink.scale(-1,1)
  ink.translate(-w/2,-h/2);draw();ink.restore()
 }
}
function putShape(x,y,diameter,which,filled){
 ink.save();ink.translate(x,y);ink.scale(diameter/100,diameter/100)
 const item=new Path2D(shapes[which])
 if(filled)ink.fill(item)
 else{ink.lineWidth=Math.min(19,gesture.width*100/diameter);ink.stroke(item)}
 ink.restore()
}
function segment(x,y){
 const [a,b]=gesture.last
 // Preserve a smooth spectrum even when a device coalesces fast movements.
 if(color==='rainbow'&&tool==='brush'&&!(mode===2&&magic===2)){
  const steps=Math.ceil(Math.hypot(x-a,y-b)*paper.clientWidth/(6*paper.width))
  for(let i=1;i<steps;i++)drawTo(a+(x-a)*i/steps,b+(y-b)*i/steps)
 }
 drawTo(x,y)
}
function drawTo(x,y){
 const {last:[a,b],start:[sx,sy],width:d}=gesture
 const dist=Math.hypot(x-a,y-b),unit=paper.width/paper.clientWidth
 const placing=tool==='sticker'||tool==='shape'
 if(placing)ink.clearRect(0,0,paper.width,paper.height)
 const stars=mode===2&&magic===2&&tool==='brush'
 ink.lineJoin=ink.lineCap='round'
 ink.strokeStyle=ink.fillStyle=tool==='eraser'?'black':paintColor(ink)
 symmetry(()=>{
  if(placing){
   let radius=Math.hypot(x-sx,y-sy)
   let diameter=radius>10*unit?Math.max(radius*2,30*unit):[56,90,132,180][size]*unit
   if(tool==='shape'){
    ink.strokeStyle=ink.fillStyle=paintColor(ink,sy-diameter/2,sy+diameter/2)
    putShape(sx,sy,diameter,shape,solid)
   }
   else{
    ink.font=Math.round(diameter*.85)+'px sans-serif';ink.textAlign='center';ink.textBaseline='middle'
    ink.fillText(stickers[stamp]+'\ufe0f',sx,sy+diameter*.05)
   }
  }else if(stars){
   let step=Math.max(14*unit,d*2.1)
   for(let p=gesture.distance;p<=dist;p+=step)putShape(a+(x-a)*p/(dist||1),b+(y-b)*p/(dist||1),step*1.1,3,true)
  }else{
   ink.lineWidth=d
   if(tool==='brush'&&brush===2){ink.lineCap='square';ink.lineWidth=d*1.65}
   if(tool==='brush'&&brush===3)ink.lineWidth=d*(.65+1.25/(1+dist/(unit*8)))
   ink.beginPath();ink.moveTo(a,b);ink.lineTo(x+(dist?0:.01),y);ink.stroke()
  }
 })
 if(stars){
  const step=Math.max(14*unit,d*2.1)
  gesture.distance-=dist
  while(gesture.distance<=0)gesture.distance+=step
 }
 hue=(hue+(stars?dist/unit*2:placing?0:dist/unit*.94))%360
 gesture.last=[x,y]
}
function cover(){
 if(!gesture.mask)return
 ink.globalCompositeOperation='destination-in';ink.drawImage(gesture.mask,0,0)
 ink.globalCompositeOperation='source-over'
}
function start(e){
 if(!ready||gesture||e.button!==0||document.querySelector('dialog[open]'))return
 e.preventDefault()
 const [x,y]=point(e)
 if(x<0||x>=paper.width||y<0||y>=paper.height)return
 if(tool==='fill'){region(x,y,false);return}
 paper.setPointerCapture(e.pointerId)
 eraserPointer(e)
 ink.clearRect(0,0,paper.width,paper.height)
 gesture={id:e.pointerId,start:[x,y],last:[x,y],width:thickness(),distance:0}
 if(hasOutline(mode)&&tool==='brush')gesture.mask=region(x,y,true)
 segment(x,y);cover();render()
}
function move(e){
 if(gesture&&gesture.id!==e.pointerId)return
 eraserPointer(e)
 if(!gesture)return
 let events=e.getCoalescedEvents?.()
 for(let event of events?.length?events:[e])segment(...point(event))
 cover();render()
}
function finish(e){
 if(!gesture||e&&gesture.id!==e.pointerId)return
 if(e&&e.type==='pointerup'){
  const end=point(e)
  if(Math.hypot(end[0]-gesture.last[0],end[1]-gesture.last[1])>.1)segment(...end)
  cover()
 }
 const next=layer()
 next.drawImage(art.canvas,0,0)
 if(tool==='eraser')next.globalCompositeOperation='destination-out'
 if(tool==='brush'&&!(mode===2&&magic===2)){
  if(brush===0){
   ink.globalCompositeOperation='destination-in';ink.fillStyle=ink.createPattern(grain,'repeat')
   ink.fillRect(0,0,paper.width,paper.height);ink.globalCompositeOperation='source-over'
  }
  next.globalAlpha=[1,1,.55,.8][brush]
 }
 next.drawImage(ink.canvas,0,0)
 next.globalAlpha=1;next.globalCompositeOperation='source-over'
 gesture=null;commit(next)
 if(e?.pointerType!=='mouse')rubber.hidden=true
}
document.addEventListener('click',e=>{
 if(gesture){e.stopImmediatePropagation();e.preventDefault()}
},true)
paper.onpointerdown=start;paper.onpointermove=move;paper.onpointerup=paper.onpointercancel=paper.onlostpointercapture=finish
paper.onpointerleave=()=>rubber.hidden=true
document.oncontextmenu=e=>{if(e.target.tagName!=='IMG')e.preventDefault()}
