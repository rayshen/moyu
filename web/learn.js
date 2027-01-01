'use strict'
// Names match the drawing primitives in pages.js, including mirrored copies.
// "|" separates disconnected marks (for example, a smile and a water spout).
const lessonParts={
 小猫:'圆脸 左耳朵 右耳朵 左眼睛 胡须 右眼睛 胡须 鼻子 小嘴',
 小兔:'长耳朵和脸 左耳根 左眼睛 右耳根 右眼睛 鼻子 小嘴',
 小熊:'左耳朵 右耳朵 圆脸 左眼睛 右眼睛 小嘴巴 鼻子 微笑',
 小鲸鱼:'身体和尾巴 肚皮 眼睛 微笑|喷水|喷水',
 蝴蝶:'左翅膀 花纹|触角 圆点 右翅膀 花纹|触角 圆点 身体',
 小鱼:'尾巴 身体 鱼鳃 眼睛 鱼鳍',
 向日葵:'花茎 左叶子 右叶子 花瓣 花心 左眼睛 右眼睛 微笑',
 大树:'树干 树冠',
 郁金香:'花茎 左叶子 右叶子 花朵',
 小叶子:'叶片 叶脉',
 仙人掌:'小手和身体 左眼睛 右眼睛 微笑 花盆',
 小蘑菇:'蘑菇柄 蘑菇伞 小圆点 大圆点 左眼睛 右眼睛 微笑',
 苹果:'叶子 苹果梗 苹果 左眼睛 右眼睛 微笑',
 西瓜:'西瓜皮 西瓜瓤 瓜子 瓜子 瓜子',
 草莓:'草莓 绿叶子 小籽 小籽 小籽',
 梨子:'梨梗 叶子 梨子 左眼睛 右眼睛 微笑',
 樱桃:'两根果梗 叶子 左樱桃 右樱桃 亮光',
 橙子:'叶子 果梗 圆橙子 左眼睛 右眼睛 微笑 亮光',
 小汽车:'车顶 车窗 车身 左车轮 右车轮',
 公交车:'车身 左车窗 中间车窗 右车窗 左车轮 右车轮',
 小帆船:'船身 左船帆 右船帆 圆窗',
 小飞机:'上机翼 机身 下机翼 眼睛 微笑',
 小火车:'驾驶室 车窗 车顶 烟囱 车头 小车轮 大车轮',
 火箭:'左尾翼 右尾翼 火焰 火箭身 火箭头 圆窗',
 长颈龙:'长脖子和身体 眼睛 微笑 花纹',
 剑龙:'背上的刺 身体 眼睛 微笑 花纹',
 三角龙:'头盾 圆脸 左角 左眼睛 右角 右眼睛 鼻子上的角 微笑',
 霸王龙:'身体和尾巴 大脑袋 眼睛 嘴巴|鼻孔|小手 大脚',
 恐龙宝宝:'脑袋 小刺 左眼睛 右眼睛 微笑 蛋壳',
 甲龙:'身体和腿 尾巴 盔甲 花纹 眼睛 微笑',
 小房子:'墙壁 三角屋顶 小门 窗户',
 气球:'绳子 气球结 圆气球 亮光 左眼睛 右眼睛 微笑',
 雨伞:'弯伞柄 伞面 花纹',
 冰淇淋:'蛋筒 冰淇淋球 左眼睛 右眼睛 微笑',
 礼物:'左蝴蝶结 右蝴蝶结 礼物盒 盖子 彩带',
 小蛋糕:'蛋糕 奶油 夹心 樱桃 果梗'
}
const partOrder={
 小熊:[2,0,1,3,4,5,6,7],小鱼:[1,0,2,3,4],
 向日葵:[3,4,0,1,2,5,6,7],大树:[1,0],郁金香:[3,0,1,2],
 小蘑菇:[1,2,3,0,4,5,6],苹果:[2,1,0,3,4,5],梨子:[2,0,1,3,4,5],
 樱桃:[2,3,0,1,4],橙子:[2,1,0,3,4,5,6],小汽车:[2,0,1,3,4],
 火箭:[3,4,5,0,1,2],剑龙:[1,0,2,3,4],气球:[2,1,0,3,4,5,6],雨伞:[1,2,0]
}

// Sample the original curves in the 250-unit viewBox. Exclude lines covered
// by later shapes, so the child never traces through a wheel or an eye.
function lessonStrokes(name,svg){
 const parts=lessonParts[name].split(' ')
 const nodes=[...svg.querySelectorAll('path,rect,ellipse')]
 const flip=nodes.map(node=>!!node.closest('g'))
 const steps=[]
 for(const index of partOrder[name]||nodes.keys()){
  const node=nodes[index],labels=parts[index].split('|')
  const dot=node.getAttribute('fill')===inkColor
  if(dot){
   const x=+node.getAttribute('cx'),y=+node.getAttribute('cy')
   steps.push({title:labels[0],dot:true,points:[[flip[index]?250-x:x,y]]})
   continue
  }
  const length=node.getTotalLength(),count=Math.ceil(length/2),runs=[]
  let points=[],section=0,last
  function split(){
   if(points.length)runs.push({points,title:labels[section]||labels[0]})
   points=[]
  }
  for(let k=0;k<=count;k++){
   const p=node.getPointAtLength(length*k/count),x=flip[index]?250-p.x:p.x,y=p.y
   if(last&&Math.hypot(last.x-x,last.y-y)>5){split();section++}
   last={x,y}
   const hidden=nodes.some((other,j)=>{
    if(j<=index||other.getAttribute('fill')==='none')return false
    const point=new DOMPoint(flip[j]?250-x:x,y)
    return other.isPointInFill(point)||other.isPointInStroke(point)
   })
   if(hidden)split()
   else points.push([x,y])
  }
  split()
  // A closed contour can run across the start/end of the SVG path.
  if(runs.length>1){
   const first=runs[0].points,tail=runs[runs.length-1].points
   const [a,b]=first[0],[x,y]=tail[tail.length-1]
   if(Math.hypot(x-a,y-b)<2){
    runs[0].points=tail.concat(first.slice(1))
    runs.pop()
   }
  }
  for(const run of runs){
   const n=run.points.length-1
   if(n<4&&count>=4)continue
   const chunks=Math.max(1,Math.ceil(n/106))
   for(let i=0;i<chunks;i++){
    const part=run.points.slice(Math.round(n*i/chunks),Math.round(n*(i+1)/chunks)+1)
    steps.push({title:run.title,points:part,dot:n<6})
   }
  }
 }
 return steps
}

// Label enclosed regions once. A breadth-first pass from their borders finds
// the widest place to tap, even for crescents and hollow rings.
function lessonRegions(plain,sample){
 const side=750,total=side*side,ctx=layer(side,side)
 ctx.fillStyle='white';ctx.fillRect(0,0,side,side)
 ctx.drawImage(plain,0,0,side,side)
 const src=ctx.getImageData(0,0,side,side).data
 ctx.drawImage(sample,0,0,side,side)
 const tint=ctx.getImageData(0,0,side,side).data
 const ids=new Int16Array(total),queue=new Int32Array(total),regions=[]
 const offsets=[-1,1,-side,side]
 for(let i=0;i<total;i++)if(src[i*4]<172)ids[i]=-1
 for(let i=0;i<total;i++){
  if(ids[i])continue
  let tail=1
  const id=regions.length+1
  ids[i]=id;queue[0]=i
  for(let head=0;head<tail;head++){
   for(const off of offsets){
    const j=queue[head]+off
    if(ids[j]===0){ids[j]=id;queue[tail++]=j}
   }
  }
  if(!i||tail<1000){
   for(let k=0;k<tail;k++)ids[queue[k]]=-1
   continue
  }
  const pixels=queue.slice(0,tail)
  tail=0
  for(const k of pixels)if(offsets.some(off=>ids[k+off]===-1)){
   queue[tail++]=k;ids[k]=-id-1
  }
  for(let h=0;h<tail;h++)for(const off of offsets){
   const j=queue[h]+off
   if(ids[j]===id){ids[j]=-id-1;queue[tail++]=j}
  }
  for(const k of pixels)ids[k]=id
  const center=queue[tail-1]
  const rgb=tint.slice(4*center,4*center+3)
  const suggested='#'+Array.from(rgb,v=>v.toString(16).padStart(2,'0')).join('')
  regions.push({id,pixels,x:center%side/3,y:Math.floor(center/side)/3,suggested})
 }
 regions.sort((a,b)=>b.pixels.length-a.pixels.length)
 return {side,ids,regions}
}

const lessonCache=new Map()
const lessonKey=name=>'moyu-forest:lesson:1:'+name
function hasLesson(name){
 if(lessonCache.has(name))return true
 try{return !!localStorage.getItem(lessonKey(name))}catch{return false}
}
async function teach(name){
 if(!ready)return
 const picker=$('.drawings')
 const load=sample=>loadImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(outline(name,sample)))
 let plain,sample
 try{[plain,sample]=await Promise.all([load(false),load(true)])}
 catch{if(picker?.isConnected)$('h2').textContent='再点一次试试';return}
 if(!picker?.isConnected||!modal.open||!picker.querySelector('[data-page="'+name+'"]'))return
 dialog(name,`
  <div class="classroom">
   <div class="practice-sheet">
    <div id="traceArea">
     <canvas width="1000" height="1000" aria-label="跟画纸"></canvas>
     <div class="beacon" aria-hidden="true"></div>
     <div class="leader" aria-hidden="true">${icon('pencil')}</div>
    </div>
   </div>
   <div class="coach">
    <div id="model">${outline(name,true)}</div>
    <div class="speech">
     <img src="plush.webp" alt="小浣熊">
     <div aria-live="polite"><strong id="task"></strong><small id="tip"></small></div>
    </div>
    <div class="meter"><span></span><div><i></i></div><b></b></div>
   </div>
   <div class="lesson-tools">
    <div id="paints" hidden></div>
    <div class="lesson-actions">
     <button id="previous">${icon('undo')}上一步</button>
     <button id="assist" class="primary">${icon('wand')}帮我画</button>
     <button id="graduate" class="primary" hidden>${icon('check')}画好啦</button>
    </div>
   </div>
  </div>`)
 modal.classList.add('tutor')
 const heading=$('h2')
 heading.innerHTML=`<button id="pickLesson">${icon('book')}换一张</button><span>${name}</span>`
 $('#pickLesson').onclick=()=>choosePage(true,name)
 const strokes=lessonStrokes(name,$('#model svg'))
 const {side,ids,regions}=lessonRegions(plain,sample)
 const area=$('#traceArea'),pad=area.querySelector('canvas'),ctx=pad.getContext('2d')
 const beacon=$('.beacon'),leader=$('.leader'),paints=$('#paints')
 const assist=$('#assist'),graduate=$('#graduate'),back=$('#previous')
 if(!CSS.supports('width','1cqw')){
  const observer=new ResizeObserver(([item])=>{
   const {width,height}=item.contentRect
   area.style.width=area.style.height=.96*Math.min(width,height)+'px'
  })
  observer.observe(area.parentElement)
  modal.addEventListener('close',()=>observer.disconnect(),{once:true})
 }
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const storageKey=lessonKey(name)
 let index=0,marks=[],fills=[],pointer=null,helping=false,animation,choice
 let stored=lessonCache.get(name)
 try{stored??=JSON.parse(localStorage.getItem(storageKey))}catch{}
 if(stored&&Number.isInteger(stored.index)&&stored.index>=0&&stored.index<=strokes.length){
  index=stored.index
  if(strokes[index]&&Array.isArray(stored.marks))marks=stored.marks.slice(0,strokes[index].points.length)
  if(index===strokes.length&&Array.isArray(stored.fills))fills=stored.fills.filter(f=>
    f&&regions.some(r=>r.id===f.id)&&/^#[0-9a-f]{6}$/.test(f.color))
 }
 function remember(){
  const record={index,marks,fills}
  lessonCache.set(name,record)
  try{localStorage.setItem(storageKey,JSON.stringify(record))}catch{}
 }
 const paintLayer=layer(side,side)
 function paint(){
  const bitmap=paintLayer.createImageData(side,side)
  for(const r of regions){
   const entry=fills.slice().reverse().find(f=>f.id===r.id)
   if(!entry)continue
   const rgb=parseInt(entry.color.slice(1),16),p=bitmap.data
   for(const k of r.pixels){
    p[k*4]=rgb>>16;p[k*4+1]=(rgb>>8)&255;p[k*4+2]=rgb&255;p[k*4+3]=255
   }
  }
  paintLayer.putImageData(bitmap,0,0)
  ctx.drawImage(plain,0,0,250,250)
  ctx.drawImage(paintLayer.canvas,0,0,250,250)
 }
 ctx.scale(4,4);ctx.lineJoin=ctx.lineCap='round'
 function stroke(step,tint,partial=false){
  ctx.strokeStyle=ctx.fillStyle=tint
  if(step.dot){
   const [x,y]=step.points[0]
   ctx.beginPath();ctx.ellipse(x,y,6.7,8,0,0,2*Math.PI);ctx.fill();return
  }
  ctx.beginPath()
  step.points.forEach(([x,y],i)=>{
   if(partial&&!marks[i])return
   if(!i||partial&&!marks[i-1])ctx.moveTo(x,y)
   ctx.lineTo(x,y)
  })
  ctx.stroke()
 }
 function renderTrace(){
  ctx.clearRect(0,0,250,250)
  if(index===strokes.length){paint();return}
  ctx.globalAlpha=.13;ctx.drawImage(plain,0,0,250,250);ctx.globalAlpha=1
  ctx.lineWidth=6.5
  for(let i=0;i<index;i++)stroke(strokes[i],inkColor)
  const step=strokes[index]
  ctx.lineWidth=11;stroke(step,'#ffedc0')
  ctx.lineWidth=5.5;ctx.setLineDash([4,7]);stroke(step,'#f29033');ctx.setLineDash([])
  ctx.lineWidth=6.5
  if(!step.dot||marks[0])stroke(step,inkColor,true)
 }
 function pointAt(x,y){
  beacon.style.left=x/2.5+'%';beacon.style.top=y/2.5+'%'
 }
 function demonstrate(){
  animation?.cancel()
  const step=strokes[index]
  const first=step.points.findIndex((_,i)=>!marks[i])
  pointAt(...step.points[Math.max(first,0)])
  leader.hidden=reduced||step.dot||!leader.animate
  if(!leader.hidden){
   const frames=step.points.slice(Math.max(first,0)).map(([x,y])=>({left:x/2.5+'%',top:y/2.5+'%'}))
   animation=leader.animate(frames,{duration:Math.max(1300,frames.length*32),iterations:Infinity,easing:'ease-in-out'})
  }
 }
 function palette(suggested){
  choice=suggested
  paints.innerHTML=''
  const colors=[suggested,...swatches.slice(0,12).filter(c=>c!==suggested)]
  colors.forEach((tint,i)=>{
   const button=document.createElement('button')
   button.style.setProperty('--paint',tint)
   button.ariaLabel=i?colorNames[swatches.indexOf(tint)]:'示范色'
   button.ariaPressed=i===0?'true':'false'
   button.onclick=()=>{
    choice=tint
    for(const b of paints.children)b.ariaPressed=b===button?'true':'false'
   }
   paints.append(button)
  })
 }
 function show(){
  const step=strokes[index]
  const target=regions.find(r=>!fills.some(f=>f.id===r.id))
  const done=!step&&!target
  const count=step?index+1:new Set(fills.map(f=>f.id)).size+(done?0:1)
  const total=step?strokes.length:regions.length
  $('.meter span').textContent=step?'描线':'填色'
  $('.meter i').style.width=count/total*100+'%'
  $('.meter b').textContent=count+' / '+total
  $('#task').textContent=step?(step.dot?'点一点':'画一画')+' · '+step.title:done?'好棒！画完啦':'给'+name+'涂颜色'
  $('#tip').textContent=step?(step.dot?'点点绿圆圈':'从绿点出发，沿虚线画'):done?'可以换颜色，也可以保存':'选个颜色，点点圆圈'
  beacon.hidden=done;leader.hidden=true;animation?.cancel()
  back.disabled=!index&&!marks.some(Boolean)
  assist.hidden=!step;graduate.hidden=!!step;paints.hidden=!!step
  graduate.disabled=!fills.length
  area.classList.toggle('coloring',!step)
  area.classList.toggle('finished',done)
  if(step)demonstrate()
  else{
   const suggested=target?.suggested||choice||swatches[0]
   palette(suggested)
   if(target)pointAt(target.x,target.y)
  }
  renderTrace()
 }
 function next(){
  index++;marks=[];remember();show()
 }
 function trace(x,y){
  const step=strokes[index]
  const radius=Math.min(22,Math.max(12,6000/area.clientWidth))
  step.points.forEach(([a,b],i)=>{
   if(Math.hypot(x-a,y-b)<radius)marks[i]=true
  })
  renderTrace()
 }
 function coords(e){
  const box=pad.getBoundingClientRect()
  return [(e.clientX-box.left)*250/box.width,(e.clientY-box.top)*250/box.height]
 }
 function fillAt(x,y){
  const target=regions.find(r=>!fills.some(f=>f.id===r.id))
  const id=target&&Math.hypot(x-target.x,y-target.y)<10?target.id:ids[Math.floor(y*3)*side+Math.floor(x*3)]
  if(!id||id<0)return
  fills.push({id,color:choice})
  if(fills.length>80)fills=fills.filter((v,i)=>i>=40||!fills.slice(i+1,40).some(f=>f.id===v.id))
  remember();show()
 }
 pad.onpointerdown=e=>{
  if(helping||pointer!==null||e.button!==0)return
  e.preventDefault()
  if(!strokes[index]){fillAt(...coords(e));return}
  pointer=e.pointerId;pad.setPointerCapture(pointer)
  leader.hidden=beacon.hidden=true
  trace(...coords(e))
 }
 pad.onpointermove=e=>{if(e.pointerId===pointer)trace(...coords(e))}
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
  if(e.pointerId!==pointer)return
  pointer=null
  const step=strokes[index]
  const hits=marks.filter(Boolean).length
  if(hits>=step.points.length*.7||step.dot&&hits)next()
  else{
   remember();show()
   if(hits)$('#tip').textContent='接着绿点，继续画'
  }
 }
 back.onclick=()=>{
  if(helping||pointer!==null)return
  if(fills.length)fills.pop()
  else if(!marks.some(Boolean))index=Math.max(0,index-1)
  marks=[];remember();show()
 }
 assist.onclick=()=>{
  if(helping||pointer!==null)return
  helping=true
  const start=performance.now(),points=strokes[index].points
  leader.hidden=beacon.hidden=true
  function drawFrame(now){
   if(!area.isConnected||!modal.open)return
   const fraction=reduced?1:Math.min(1,(now-start)/Math.max(360,points.length*13))
   for(let i=0;i<points.length*fraction;i++)marks[i]=true
   renderTrace()
   if(fraction<1)requestAnimationFrame(drawFrame)
   else{helping=false;next()}
  }
  requestAnimationFrame(drawFrame)
 }
 graduate.onclick=async()=>{
  if(!ready||!fills.length)return
  const result=layer(900,900)
  result.drawImage(paintLayer.canvas,75,75)
  const work={mode:3,page:name,magic:0,ratio:side/900,image:result.canvas.toDataURL()}
  await loadSheet(3,name,work)
  if(mode!==3||page!==name)return
  lessonCache.delete(name)
  try{localStorage.removeItem(storageKey)}catch{}
  saveDialog()
 }
 show()
}
