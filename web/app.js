'use strict'
const modal=$('#modal'), content=$('#content')
let noticeTimer, draftTimer, db, draftCache=new Map()
const swatches=['#ff5759','#ff9636','#ffcf2c','#83d448','#2dc7aa','#43b8ff','#4777f6','#a575ed','#ff83b3','#a56a47','#353137','#ffffff','rainbow']
const colorNames=['红色','橙色','黄色','绿色','薄荷绿','天蓝色','蓝色','紫色','粉色','棕色','黑色','白色','彩虹色']
const penNames=['蜡笔','水彩笔','荧光笔','毛笔']
const starters=[['小浣熊','grove.webp','acorn.webp'],['小兔子','meadow.webp','square.webp']]
function sheetImage(item){
 return loadImage(item[paper.width<paper.height*1.37?2:1])
}
function placeImage(ctx,img){
 const w=paper.width,h=paper.height,r=img.width/img.height,s=Math.min(w*(r<1.5?1:.92)/r,h*.89)
 ctx.drawImage(img,(w-r*s)/2,(h-s)/2,r*s,s)
}
$('#turn').onclick=()=>{
 if(!ready||gesture)return
 dialog('换画纸',`<div class="grid choose-paper"><button><i></i>空白纸</button>${starters.map(([label,,pic])=>`<button><img src="${pic}" alt="">${label}</button>`).join('')}</div>`)
 all('.choose-paper button').forEach((button,i)=>button.onclick=async()=>{
  if(!ready)return
  ready=false
  try{
   const img=i?await sheetImage(starters[i-1]):null
   if(!modal.open||!button.isConnected)return
   closeModal()
   const ctx=layer()
   if(img)placeImage(ctx,img)
   commit(ctx)
   notice('点左上角的弯箭头可以换回来')
  }catch{notice('画纸打开失败，请再试一次')}
  finally{ready=true}
 })
}
function notice(text){
 clearTimeout(noticeTimer);$('#toast').textContent=text;$('#toast').className='show'
 noticeTimer=setTimeout(()=>$('#toast').className='',2200)
}
function dialog(title,html){
 modal.classList.remove('book','lesson','tutor')
 $('h2').textContent=title;content.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
// No network requests on startup. Only a user following a link leaves the page.
$('#artist').onclick=()=>{
 if(gesture||!ready)return
 const android=window.MoyuAndroid || location.hostname==='appassets.androidplatform.net'
 const info=android
  ? '<p class="about-note">画作保存在这台设备上。卸载应用前，记得把喜欢的画保存到相册。</p>'
  : `<p class="about-note">画作留在当前浏览器里。换到安卓应用前，记得把喜欢的画保存为图片。</p>
     <a class="get-apk" href="https://github.com/rayshen/moyu/releases/latest/download/Moyu.apk" target="_blank" rel="noopener noreferrer">${icon('save')} 下载安卓版</a>
     <p class="about-meta">Android 10 及以上 · APK 由 GitHub 提供</p>
     <a class="source-link" href="https://github.com/rayshen/moyu" target="_blank" rel="noopener noreferrer">查看开源项目 ↗</a>`
 dialog('关于墨羽画板',`
  <div class="about-card">
   <img src="icon.png" alt="" width="76" height="76">
   <div><strong>墨羽画板</strong><small>森林画室 · 1.3.2</small></div>
  </div>
  ${info}`)
}
function closeModal(){modal.close();content.replaceChildren()}
$('#close').onclick=closeModal
modal.onclick=e=>{if(e.target===modal&&e.target.getBoundingClientRect().top>e.clientY)closeModal()}
function confirmAction(title,action,label='确定'){
 dialog(title,`<div class="row"><button id="cancel">取消</button><button class="primary" id="yes">${label}</button></div>`)
 $('#cancel').onclick=closeModal
 $('#yes').onclick=()=>{closeModal();action()}
}
function activate(query,test){
 all(query).forEach((el,i)=>{
  const on=!!test(el,i);el.classList.toggle('on',on);el.setAttribute('aria-pressed',on)
 })
}
// All coloring pages share a toolbox. Each magic effect has its own.
const sizeCache=new Map()
function sizeKey(){
 const workspace=mode===2?'magic-'+magic:mode===1?'book':mode===3?'learn':'free'
 const item=tool==='brush'?'pen-'+brush:tool
 return 'moyu-forest:size:'+workspace+':'+item
}
function sizeForTool(){
 const key=sizeKey()
 if(!sizeCache.has(key)){
  let saved
  try{saved=localStorage.getItem(key)}catch{} // Storage can be blocked in private browsing.
  sizeCache.set(key,/^[0-3]$/.test(saved)?Number(saved):1)
 }
 return sizeCache.get(key)
}
function controls(){
 activate('[data-tool]',el=>el.dataset.tool===tool)
 activate('[data-mode]',el=>+el.dataset.mode===mode)
 activate('#pens button',(_,i)=>tool==='brush'&&i===brush)
 const canSize=tool!=='fill'
 if(canSize)size=sizeForTool()
 activate('#sizes button',(el,i)=>{
  el.disabled=!canSize
  return canSize&&size===i
 })
 activate('#colors button',(el,i)=>i===13?!swatches.includes(color):swatches[i]===color)
 const custom=!swatches.includes(color)
 $('#colors .more').style.setProperty('--custom',custom?color:'transparent')
 $('#sizes').style.setProperty('--dot',color==='rainbow'?'#7e69cb':color==='#ffffff'?'#677e86':color)
 $('#pens').classList.toggle('active',tool==='brush')
 paper.classList.toggle('rub',tool==='eraser');rubber.hidden=true
 $('#turn').hidden=mode!==0
 $('#switcher').hidden=mode===0
 $('#switcher').innerHTML=mode===2?magics[magic]+' ⌄':'换一张'
}
function setTool(t){tool=t;controls()}
function chooseColor(c){
 color=c
 if(tool==='eraser'||tool==='sticker')tool='brush'
 controls()
}
function moreColors(){
 let colors=[]
 for(let l of [88,76,63,49,32])for(let h of [0,32,54,120,192,246,309])colors.push('hsl('+h+' 86% '+l+'%)')
 dialog('更多颜色','<div class="color-grid">'+colors.map((c,i)=>`<button aria-label="颜色 ${i+1}"><i style="--color:${c}"></i></button>`).join('')+'</div>')
 all('.color-grid button').forEach((el,i)=>el.onclick=()=>{chooseColor(colors[i]);closeModal()})
}
function chooseSticker(){
 dialog('选个贴纸','<div class="grid stickers">'+stickers.map(item=>`<button>${item}️</button>`).join('')+'</div>')
 all('.stickers button').forEach((el,i)=>el.onclick=()=>{stamp=i;setTool('sticker');closeModal();notice('点一下贴上，拖动变大')})
}
function chooseShape(){
 const draw=()=> {
 dialog('选个形状',`<div class="row"><button class="${!solid?'on':''}">空心</button><button class="${solid?'on':''}">实心</button></div><br><div class="grid">${shapes.map((d,i)=>`<button aria-label="${['三角形','正方形','圆形','星星','爱心','菱形'][i]}"><svg viewBox="-56 -56 112 112"><path d="${d}" stroke-width="7" stroke-linejoin="round" stroke="${swatches[i]}" fill="${solid?swatches[i]:'none'}"/></svg></button>`).join('')}</div>`)
 all('.row button').forEach((el,i)=>el.onclick=()=>{solid=!!i;draw()})
 all('.grid button').forEach((el,i)=>el.onclick=()=>{shape=i;setTool('shape');closeModal();notice('点一下画形状，拖动变大')})
 }
 draw()
}
function choosePage(learn=false,currentPage=page){
 let selected=categories.findIndex(([name])=>name===pages.get(currentPage)?.category)
 if(selected<0)selected=0
 let sample=learn
 dialog(learn?'跟着学':'填色本',`
   <div class="book-tools">
    ${learn?'<span class="learn-note">先描线，再涂色</span>':''}<button id="sample" ${learn?'hidden':''} aria-pressed="false"><i class="rainbow-sample"></i><span>看配色</span></button>
   </div>
   <div class="categories" role="group" aria-label="图案分类">
    ${categories.map(([name,items])=>`<button>${outline(items[0][0],true)}${name}</button>`).join('')}
   </div>
   <div class="grid drawings" aria-label="选择图案"></div>
   <div class="legacy"></div>`)
 modal.classList.add('book')
 const grid=$('.drawings'),legacy=$('.legacy')
 function showDrawings(){
  activate('.categories button',(_,i)=>i===selected)
  grid.innerHTML=categories[selected][1].map(([id])=>
   `<button data-page="${id}">${outline(id,sample)}${id}${learn&&hasLesson(id)?'<small>继续</small>':''}</button>`).join('')
  activate('.drawings button',el=>mode===(learn?3:1)&&page===el.dataset.page)
  all('.drawings button').forEach(el=>el.onclick=()=>{
   if(learn)teach(el.dataset.page)
   else if(mode===1&&page===el.dataset.page)closeModal()
   else loadSheet(1,el.dataset.page)
  })
 }
 all('.categories button').forEach((btn,i)=>btn.onclick=()=>{selected=i;showDrawings()})
 $('#sample').onclick=e=>{
  sample=!sample
  e.currentTarget.setAttribute('aria-pressed',sample)
  $('#sample span').textContent=sample?'看线稿':'看配色'
  showDrawings()
 }
 showDrawings()
 // Only show the previous edition's drafts to families who have them.
 if(!learn&&db)request('getAllKeys').then(keys=>{
  if(!legacy.isConnected)return
  oldPages.forEach(([name],i)=>{
   if(!keys.includes(key(1,i))&&!(mode===1&&page===i))return
   const btn=document.createElement('button')
   btn.textContent='旧版 · '+name
   btn.onclick=()=>loadSheet(1,i)
   legacy.append(btn)
  })
 }).catch(()=>{})
}
function chooseMagic(){
 const marks=[
 '<path d="M60 10V110" stroke="#d5b5ea" stroke-width="3" stroke-dasharray="5 6"/><path d="M53 57C-5 -22 -1 68 29 65C-2 85 46 116 53 66M67 57C125 -22 121 68 91 65C122 85 74 116 67 66" fill="#cc98ff" stroke="#9360ed" stroke-width="4"/>',
 Array.from({length:8},(_,i)=>`<ellipse cx="60" cy="33" rx="12" ry="26" fill="${swatches[i]}" opacity=".76" transform="rotate(${i*45} 60 60)"/>`).join(''),
 [[44,49,.72,2],[84,80,.48,8],[91,25,.32,5],[29,94,.28,4]].map(([x,y,s,i])=>`<path transform="translate(${x} ${y}) scale(${s})" d="${shapes[3]}" fill="${swatches[i]}"/>`).join('')
 ]
 dialog('选一种魔法','<div class="grid">'+magics.map((name,i)=>`<button><svg viewBox="0 0 120 120">${marks[i]}</svg>${name}</button>`).join('')+'</div>')
 all('.grid button').forEach((el,i)=>el.onclick=()=>loadSheet(2,i))
}
all('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
all('[data-mode]').forEach((el,i)=>el.onclick=()=>{
 if(!ready||gesture)return
 if(i===1)choosePage()
 else if(i===2)chooseMagic()
 else if(i===3)choosePage(true)
 else if(mode!==0)loadSheet(0,0)
 else setTool('brush')
})
$('#switcher').onclick=()=>mode===2?chooseMagic():choosePage(mode===3)
all('[data-tool]').forEach(el=>el.onclick=()=>{
 if(!ready||gesture)return
 let t=el.dataset.tool
 if(t==='sticker')chooseSticker()
 else if(t==='shape')chooseShape()
 else setTool(t)
})
$('#pens').innerHTML=penNames.map((n,i)=>`<button title="${n}" aria-label="${n}">${penIcon(i)}</button>`).join('')
all('#pens button').forEach((el,i)=>el.onclick=()=>{brush=i;setTool('brush');notice(penNames[i])})
$('#sizes').innerHTML=[16,29,44,63].map((s,i)=>`<button aria-label="${['细','中','粗','很粗'][i]}"><i style="--s:${s}%"></i></button>`).join('')
all('#sizes button').forEach((el,i)=>el.onclick=()=>{
 if(gesture||tool==='fill')return
 const key=sizeKey()
 sizeCache.set(key,i)
 try{localStorage.setItem(key,String(i))}catch{notice('大小只在本次打开时记住')}
 controls()
})
$('#colors').innerHTML=swatches.map((c,i)=>
 `<button class="wax" aria-label="${colorNames[i]}" title="${colorNames[i]}">${crayon(c,i)}</button>`
).join('')+`<button class="more" aria-label="更多颜色" title="更多颜色"><i>${icon('plus')}</i></button>`
all('#colors button').forEach((el,i)=>el.onclick=()=>i===13?moreColors():chooseColor(swatches[i]))
$('#clear').onclick=()=>{
 if(ready&&!gesture)confirmAction('要清空画纸吗？',()=>commit(layer()),'清空')
}
$('#zoom').onclick=()=>{
 if(gesture)return
 const focus=document.body.classList.toggle('focus')
 $('#zoom').innerHTML=icon(focus?'shrink':'expand')
 $('#zoom').setAttribute('aria-label',focus?'显示画具':'专心画画')
}
window.backAction=()=>{
 if(modal.open){closeModal();return true}
 if(document.body.classList.contains('focus')){$('#zoom').click();return true}
 return false
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open)window.backAction()
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!modal.open){e.preventDefault();$(e.shiftKey?'#redo':'#undo').click()}
})
// A separate working draft per template and magic effect.
function storage(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('moyu-forest',1)
  req.onupgradeneeded=()=>{req.result.createObjectStore('sheets')}
  req.onsuccess=()=>{db=req.result;resolve()};req.onerror=reject
 })
}
function request(method,...args){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('sheets',method==='get'||method==='getAllKeys'?'readonly':'readwrite')
  const op=tx.objectStore('sheets')[method](...args)
  tx.oncomplete=()=>resolve(op.result);tx.onabort=tx.onerror=reject
 })
}
function key(m=mode,i=m===2?magic:m===0?0:page){return 'draft-'+m+'-'+i}
function record(){
 return {mode,page,magic,ratio:base.ratio,image:base.image.toDataURL('image/png')}
}
let dirty=false
function scheduleDraft(){
 dirty=true;clearTimeout(draftTimer);draftTimer=setTimeout(flush,650)
}
function flush(){
 if(!ready||!dirty)return
 dirty=false
 const id=key(),item=record()
 draftCache.set(id,item)
 if(db)request('put',item,id).then(()=>{if(draftCache.get(id)===item)draftCache.delete(id)}).catch(()=>notice('草稿未保存，请导出图片'))
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){finish();flush()}})
window.addEventListener('pagehide',flush)
async function loadSheet(m,i,work=null){
 if(!ready||gesture)return
 closeModal();flush();ready=false
 try{
  let saved=work||draftCache.get(key(m,i))||(db&&await request('get',key(m,i)))
  const img=saved?await loadImage(saved.image):m===0?await sheetImage(starters[0]):null
  const outlineImage=hasOutline(m)?await loadImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(outline(i))):null
  mode=m;template=outlineImage
  if(hasOutline(m))page=i
  if(m===2)magic=i
  resetHistory()
  if(saved){
   const original=layer(img.naturalWidth,img.naturalHeight);original.drawImage(img,0,0)
   base={image:original.canvas,ratio:saved.ratio}
   restore(base)
  }else{
   art=layer()
   templateRatio=0
   if(hasOutline(m)){
    const w=paper.clientWidth,h=paper.clientHeight
    const topEdge=$('.left').offsetTop+$('#undo').offsetHeight
    const freeHeight=$('#sheet').classList.contains('wide-paper')?h:(h-2*topEdge)/.9
    templateRatio=Math.min(.96, .84*h/Math.min(w,h), Math.max(.66,freeHeight/Math.min(w,h)))
   }
   if(img)placeImage(art,img)
   base=snapshot();drawLines();render()
  }
  if(m===2)color='rainbow'
  else if(color==='rainbow')color=swatches[0]
  setTool(hasOutline(m)?'fill':'brush')
  if(db)request('put',[m,i],'last').catch(()=>{})
  if(work)scheduleDraft()
 }catch(err){console.error(err);notice('画纸打开失败，请再试一次')}
 finally{ready=true}
}
function exportImage(){
 const result=layer();render(result,false)
 return result.canvas.toDataURL('image/png')
}
function saveDialog(){
 if(!ready||gesture)return
 dialog('保存画作',`<div class="option"><img src="${exportImage()}" alt="作品预览"></div>
 <button class="option" id="local">${icon('gallery')}存到我的作品</button>
 <button class="option" id="album">${icon('save')}保存到相册</button>
 <button class="option" id="download">保存到本地文件</button>
 ${window.MoyuAndroid?'':'<p class="local-note">画作只保存在当前浏览器。清除网站数据会删除作品，喜欢的画请另存到本地。</p>'}`)
 $('#local').onclick=async()=>{
  try{
   const thumb=layer(300,Math.round(300*paper.height/paper.width))
   const result=layer();render(result,false)
   thumb.drawImage(result.canvas,0,0,thumb.canvas.width,thumb.canvas.height)
   const id='work-'+Date.now()
   await request('put',record(),id)
   await request('put',thumb.canvas.toDataURL('image/webp',.8),'thumb-'+id)
   closeModal();notice('已存到我的作品')
  }catch{dialog('作品集空间不足','请返回保存菜单，把画作保存到本地文件。')}
 }
 $('#album').onclick=()=>saveDevice(true)
 $('#download').onclick=()=>saveDevice(false)
}
function saveDevice(album){
 const url=$('#content img').src
 const filename='墨羽画板-'+Date.now()+'.png'
 if(window.MoyuAndroid){
  closeModal();notice('正在保存…')
  window.MoyuAndroid.save(url.slice(url.indexOf(',')+1),album)
 }else if(album){
  dialog('保存到相册',`<div class="option"><img src="${url}" alt="长按保存"></div><p>长按图片，选择“保存图片”或“添加到照片”。</p><button class="option primary" id="file">下载图片</button>`)
  $('#file').onclick=()=>saveDevice(false)
 }else{
  const a=document.createElement('a')
  a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();closeModal()
 }
}
window.saveResult=code=>notice(['没有保存成功，请检查剩余空间','已存到系统相册','已存到下载文件夹'][code])
async function gallery(){
 if(!ready||gesture)return
 dialog('我的作品','<div class="row" id="works"></div>')
 try{
  const keys=(await request('getAllKeys')).filter(k=>k.startsWith('work-')).reverse()
  const works=$('#works')
  if(!works)return
  if(!keys.length){works.outerHTML='<p>画好后点「保存」，作品就会出现在这里。</p>';return}
  for(const id of keys){
   const tile=document.createElement('div');tile.className='tile'
   tile.innerHTML=`<button><img alt="画作">${new Date(+id.slice(5)).toLocaleDateString('zh-CN')}</button><button class="remove" aria-label="删除作品">${icon('trash')}</button>`
   tile.querySelector('img').src=await request('get','thumb-'+id)|| (await request('get',id)).image
   tile.firstChild.onclick=()=>confirmAction('用这幅作品替换当前草稿？',async()=>{
    const obj=await request('get',id)
    loadSheet(obj.mode,hasOutline(obj.mode)?obj.page:obj.mode===2?obj.magic:0,obj)
   },'打开')
   tile.lastChild.onclick=()=>confirmAction('删除这幅作品？',async()=>{
    await request('delete',id);await request('delete','thumb-'+id);gallery()
   },'删除')
   works.append(tile)
  }
 }catch{dialog('无法打开作品集','请允许浏览器使用本地存储。')}
}
$('#save').onclick=saveDialog;$('#gallery').onclick=gallery
async function init(){
 resize();new ResizeObserver(resize).observe(paper)
 let last
 try{await storage();last=await request('get','last')}catch{notice('本地存储不可用，请用下载保存画作')}
 ready=true;await loadSheet(...(last||[0,0]))
}
init()
