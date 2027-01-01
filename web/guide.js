// The practice pad owns its pixels and gestures, leaving the real sheet alone.
$('#artist').onclick=()=>{
 if(!ready||gesture)return
 const tips=['选一支蜡笔','画一条彩虹','点星星，填颜色','画好啦！']
 dialog('跟小浣熊画画',`
 <div class="guide">
  <div class="host"><img src="${$('#artist img').src}" alt="小浣熊"><strong aria-live="polite"></strong></div>
  <div id="practice"></div>
  <div class="steps" aria-hidden="true"><i></i><i></i><i></i></div>
 </div>`)
 modal.classList.add('lesson')
 const stage=$('#practice')
 function show(n){
  $('.host strong').textContent=tips[n]
  all('.steps i').forEach((el,i)=>el.classList.toggle('done',i<=n))
  stage.dataset.step=n
 }
 show(0)
 stage.innerHTML=[0,2,4,6,7].map(i=>`<button aria-label="${colorNames[i]}" data-color="${i}">${crayon(swatches[i],i)}</button>`).join('')
 stage.querySelectorAll('button').forEach(el=>el.onclick=()=>drawArc(swatches[el.dataset.color]))
 function drawArc(tint){
  show(1)
  stage.innerHTML=`<svg viewBox="0 0 480 220" preserveAspectRatio="none" aria-hidden="true">
   <g fill="none" stroke-width="21" stroke-linecap="round">
    <path d="M72 182C80 0 400 0 408 182" stroke="#ffd148"/>
    <path d="M92 184C100 28 380 28 388 184" stroke="#7edb9b"/>
    <path d="M112 185C120 56 360 56 368 185" stroke="#90dcff"/>
    <path d="M52 180C60 -28 420 -28 428 180" stroke="${tint}" stroke-dasharray="1 29" opacity=".55" stroke-width="13"/>
   </g>
   <g fill="white" stroke="#a8ddef" stroke-width="4">
    <path d="M30 206C-4 204 0 158 32 161C36 121 98 121 100 159C152 131 168 206 126 206Z"/>
    <path transform="translate(480 0) scale(-1 1)" d="M30 206C-4 204 0 158 32 161C36 121 98 121 100 159C152 131 168 206 126 206Z"/>
   </g></svg>
   <canvas width="960" height="440" aria-label="彩虹练习纸"></canvas>
   <div class="hint">${icon('pencil')}</div>`
  const pad=stage.querySelector('canvas'),ctx=pad.getContext('2d')
  let id=null,prev
  ctx.lineCap='round';ctx.lineWidth=43;ctx.strokeStyle=tint
  function draw(e){
   if(e.pointerId!==id)return
   const r=pad.getBoundingClientRect()
   const x=960*(e.clientX-r.left)/r.width,y=440*(e.clientY-r.top)/r.height
   ctx.beginPath();ctx.moveTo(...(prev||[x,y]))
   ctx.lineTo(x+.1,y);ctx.stroke();prev=[x,y]
  }
  pad.onpointerdown=e=>{
   if(id!==null)return
   id=e.pointerId;pad.setPointerCapture(id)
   stage.querySelector('.hint').hidden=true
   draw(e)
  }
  pad.onpointermove=draw
  pad.onpointerup=pad.onpointercancel=e=>{
   if(e.pointerId!==id)return
   id=null;prev=null
   show(2)
   if(stage.querySelector('button'))return
   const star=document.createElement('button')
   star.className='star';star.ariaLabel='给星星填色'
   star.innerHTML=`<svg viewBox="-53 -53 106 106"><path d="${shapes[3]}" stroke="#8c5a2c" stroke-width="4" stroke-linejoin="round" fill="white"/>
    <path d="M-10 0v5M10 0v5M-5 10q5 6 10 0" fill="none" stroke="#623d2a" stroke-width="4" stroke-linecap="round"/></svg>`
   stage.append(star)
   star.onclick=()=>{
    star.querySelector('path').setAttribute('fill',tint)
    star.disabled=true;show(3)
    $('.steps').innerHTML='<button class="primary" id="finishGuide">回到画板</button>'
    $('#finishGuide').onclick=closeModal
   }
  }
 }
}
