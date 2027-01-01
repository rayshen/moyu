// Scene behind the sketchbook. Only the paper canvas is exported.
function forestScene(){
 const spray=(x,y,angle,scale=1,c='#36b58c',light='#72d49d')=>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
  <path d="M0 0Q8 -74 65 -167" stroke="${c}" fill="none" stroke-width="6"/>
  ${[0,1,2].map(i=>`<g transform="translate(${7+i*15} ${-20-i*42}) rotate(${i*4})">
  <path d="M0 0Q-44 -11 -35 -62Q4 -56 0 0" fill="${c}"/>
  <path d="M0 0Q20 -52 73 -40Q57 0 0 0" fill="${light}"/>
  </g>`).join('')}
  <path d="M49 -135Q47 -187 103 -199Q106 -156 49 -135" fill="${light}"/></g>`
 const flower=(x,y,r,c='#fff9e4')=>`<g transform="translate(${x} ${y}) scale(${r})">
 ${Array.from({length:5},(_,i)=>`<ellipse cy="-13" rx="10" ry="14" fill="${c}" transform="rotate(${i*72+12})"/>`).join('')}<circle r="10" fill="#ffbb35"/></g>`
 const side=`<path fill="#83d8af" d="M0 172Q100 202 83 407Q190 264 330 498Q420 822 786 899V900H0Z"/>
  <path fill="#56c6a2" d="M0 360C45 387 47 427 34 469Q89 437 172 560Q204 735 535 900H0Z"/>
  <path fill="#32b596" d="M0 572Q96 527 212 725Q242 853 371 900H0Z"/>
  ${spray(-34,536,0,.96,'#4ebe93','#a4e78d')}
  ${spray(6,826,-16,1.1,'#228e77','#86d878')}
  ${spray(0,880,26,1.1,'#177e6a','#49b679')}
  ${flower(30,655,.74)}${flower(71,752,.68,'#ffdd69')}${flower(14,706,.36,'#ffc85c')}
  ${spray(-22,-30,145,.78,'#38b593','#74cf91')}${spray(0,-38,100,.58,'#66ce97','#a2e387')}
  ${flower(16,45,.44,'#fff8dd')}
  <path d="M10 279q20 -1 27 20q-23 1 -27 -20M35 260q24 5 25 23q-18 1 -25 -23" fill="#b2efb2"/>`
 const cloud=(x,y,k)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M-105 6Q-131 -7 -97 -17Q-88 -53 -47 -42C-41 -111 60 -81 54 -31Q93 -45 96 -12Q128 -7 106 6Z" fill="#fcffed"/>`
 return `<svg viewBox="0 0 1440 900" preserveAspectRatio="none">
 <g opacity=".87">${cloud(72,185,1.6)}${cloud(372,91,.8)}${cloud(1047,52,.45)}${cloud(1400,205,2.05)}${cloud(820,38,.8)}</g>
 <g class="birds" stroke="#459b9e" stroke-width="4" fill="none" stroke-linecap="round"><path d="M323 25q12 0 17 9q6 -11 17 -9M374 53q9 -1 14 6q5 -8 13 -6"/></g>
 ${side}<g transform="translate(1440 0)scale(-1 1)">${side}${spray(-10,642,-1,1.01,'#248f77','#8add89')}${flower(31,591,.55,'#fff9e4')}</g>
 <g fill="#fffbd5">${[[281,58,7],[297,42,4],[1110,56,7],[1064,21,5],[58,218,8],[1401,338,10],[1397,447,7],[42,560,9],[1380,720,7]].map(([x,y,s])=>`<path transform="translate(${x} ${y})scale(${s})" d="M0 -1.5 Q.16 -.18 1.1 0Q.16 .18 0 1.5Q-.16 .18 -1.1 0Q-.16 -.18 0 -1.5"/>`).join('')}</g>
 </svg>`
}
document.querySelector('#grove').innerHTML=forestScene()
document.querySelector('#rings').innerHTML='<i></i>'.repeat(10)

// Crayons use a light paper sleeve, two stripes and a wax point. Each face
// responds to selection, so the active hue remains clear without reading.
function crayon(c,i){
 const rainbow=c==='rainbow'
 const shade=rainbow?'url(#waxRainbow)':c
 const grad=rainbow?`<defs><linearGradient id="waxRainbow" x1="0%" x2="70%" y1="10%" y2="80%">
  ${['#ff6665','#ff9f24','#ffe837','#6fc954','#2dcfbe','#469fff','#b884ff','#ff76b8'].map((h,j)=>`<stop offset="${j/7}" stop-color="${h}"/>`).join('')}</linearGradient></defs>`:''
 const pale=i===11
 return `<svg class="stick" viewBox="0 0 50 114" fill="${shade}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
 ${grad}
 <g stroke="${pale?'#b7ada5':'#512712'}" stroke-width="1.4" stroke-opacity="${pale?1:.35}">
 <path d="M8 50V30L19 7Q25 -1 31 7L42 30V50Z"/>
 <path d="M8 30Q25 26 42 30V43H8Z" fill="#361901" opacity=".11" stroke="none"/>
 <path d="M12 29L22 9L25 8L18 28Z" fill="#fff" opacity=".32" stroke="none"/>
 <rect x="4" y="36" width="42" height="90" rx="6"/>
 </g>
 <rect x="5" y="37" width="40" height="80" rx="5" fill="white" opacity="${i===10?.31:.29}"/>
 <path d="M5 43H45V49H5ZM5 86H45V92H5Z" fill="${pale?'#c5c6c9':shade}"/>
 <path d="M12 42V110" stroke="#fff" stroke-width="5" opacity=".21"/>
 <path d="M40 40V111" stroke="#6a3116" stroke-width="7" opacity=".08"/>
 <g stroke="${i===10?'#fff8dc':'#59392e'}" fill="none" stroke-width="2.9">
 <path class="eyes" d="M17 64v3m16 -3v3"/>
 <path class="joy" d="M13 66q4 -7 8 0m8 0q4 -7 8 0"/>
 <path d="M21 70q4 6 8 0" stroke-width="2.4"/></g>
 <path d="M12 71h2m22 0h2" stroke="#ff837d" stroke-width="4" opacity=".77"/>
 </svg>`
}
function penIcon(i){
 const tint=['#fa805f','#4bb8f3','#a480ef','#edb260'][i]
 const tip=[
 '<path d="M9 36V26L18 8Q22 3 26 8L35 26V36Z"/><path d="M15 25L21 12" stroke="#ffbe94" stroke-width="4"/>',
 '<path d="M13 30V17A9 9 0 0 1 31 17V30Z"/><path d="M9 39V26H35V39" fill="#e7faff"/>',
 '<path d="M13 26V16L31 7V26Z"/><path d="M7 38L10 24H34L37 38" fill="#e6dfff"/>',
 '<path d="M22 42C0 34 14 18 20 5Q46 30 25 42Z" fill="#57c397"/><path d="M16 30Q14 25 20 20" stroke="#b7ffee" stroke-width="3"/><path d="M10 38H34L30 56H14Z" fill="#d9e9f0"/>'
 ][i]
 const y=i===3?56:35
 return `<svg viewBox="0 0 44 112" aria-hidden="true" fill="${tint}" stroke="#594331" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${tip}<rect x="${i===3?14:6}" y="${y}" width="${i===3?16:32}" height="83" rx="4"/><path d="M${i===3?20:13} ${y+5}v42" stroke="white" opacity=".39" stroke-width="4"/>${i===0?'<path d="M7 44H37M7 50H37" stroke="#bb533b"/>':i===3?'<path d="M12 45H32M14 50H30"/>':'<path d="M7 44H37" stroke="white" stroke-width="5"/>'}</svg>`
}
