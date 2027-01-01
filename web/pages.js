// Keep the original six outlines at their saved IDs for v1.0 artwork.
const oldPages=[
 ['小猫',`<path d="M41 99L35 28Q35 12 50 22L98 54Q125 46 152 54L200 22Q215 12 215 28L209 99C260 252 -10 252 41 99Z"/>
 <path d="M56 76L53 46L79 63ZM194 76L197 46L171 63Z"/><path d="M110 51Q125 108 140 51"/>
 <g fill="#513729"><ellipse cx="87" cy="118" rx="6" ry="9"/><ellipse cx="163" cy="118" rx="6" ry="9"/><path d="M117 133Q125 129 133 133L125 141Z"/></g>
 <path d="M104 147Q117 161 125 141Q133 161 146 147M51 139L15 134M51 153L18 161M199 139L235 134M199 153L232 161"/>
 <path d="M62 189Q93 209 125 199Q157 209 188 189L178 210Q125 229 72 210Z"/><circle cx="125" cy="221" r="15"/>`],
 ['向日葵',`<path d="M119 127H132V234H119Z"/><path d="M119 218Q68 232 43 169Q100 161 119 218ZM132 207Q190 216 208 158Q157 146 132 207Z"/>
 ${Array.from({length:10},(_,i)=>`<ellipse cx="125" cy="50" rx="19" ry="36" transform="rotate(${i*36} 125 95)"/>`).join('')}
 <circle cx="125" cy="95" r="45"/><path d="M108 86V92M142 86V92M114 107Q125 121 136 107" fill="none"/>`],
 ['小鲸鱼',`<path d="M182 132Q206 120 201 97Q165 99 161 61Q192 56 206 76Q212 49 241 48Q247 91 219 99Q235 212 112 212C-24 212 -6 65 81 66Q145 60 164 132Z"/>
 <path d="M16 150Q64 191 146 168Q197 157 220 134Q216 213 112 212Q31 210 16 150Z"/><path d="M53 169L50 196M84 174L82 208M114 174L114 212M146 168L149 209M176 158L185 193"/>
 <path d="M111 146C109 210 182 188 151 159Q140 146 127 142"/>
 <circle cx="62" cy="127" r="7" fill="#513729"/><path d="M46 149Q59 162 72 148M89 66Q51 38 67 29Q76 21 89 66Q95 13 112 20Q132 29 89 66"/>
 <circle cx="31" cy="54" r="10"/><circle cx="138" cy="45" r="8"/>`],
 ['蝴蝶',`<path d="M125 120C-18 -102 -23 157 70 138C-46 204 102 287 125 140C148 287 296 204 180 138C273 157 268 -102 125 120Z"/>
 <ellipse cx="62" cy="86" rx="24" ry="39" transform="rotate(-38 62 86)"/><ellipse cx="188" cy="86" rx="24" ry="39" transform="rotate(38 188 86)"/>
 <circle cx="77" cy="182" r="20"/><circle cx="173" cy="182" r="20"/><path d="M125 92Q118 45 95 40M125 92Q132 45 155 40"/>
 <circle cx="95" cy="40" r="6"/><circle cx="155" cy="40" r="6"/><ellipse cx="125" cy="155" rx="17" ry="59"/><path d="M109 143H141M109 169H141" fill="none"/><circle cx="125" cy="105" r="24"/><path d="M116 102V105M134 102V105M120 114Q125 119 130 114"/>`],
 ['大苹果',`<path d="M120 85Q126 53 105 30L118 21Q145 55 131 85Z"/><path d="M130 61Q136 12 199 19Q192 73 130 61Z"/>
 <path d="M125 78C10 16 -2 205 79 229Q104 235 125 225Q146 235 171 229C252 205 240 16 125 78Z"/><path d="M54 132Q53 99 83 95Q96 97 84 111Q71 114 69 133Q59 145 54 132Z"/><path d="M95 87Q125 105 155 87" fill="none"/>
 <circle cx="92" cy="150" r="5" fill="#513729"/><circle cx="158" cy="150" r="5" fill="#513729"/><path d="M111 165Q125 186 139 165" fill="none"/>`],
 ['小房子',`<path d="M47 109H203V222H47Z"/><path d="M163 86V33H191V98Z"/><path d="M15 113L125 21L235 113L214 132L125 56L36 132Z"/><path d="M48 122L125 56L202 122V222H48Z"/><circle cx="125" cy="100" r="16"/><path d="M73 222V160A24 24 0 0 1 121 160V222Z"/>
 <circle cx="107" cy="184" r="4"/><rect x="141" y="142" width="41" height="43" rx="3"/><path d="M162 142V185M141 163H182" fill="none"/>`]
]
const magics=['左右对称','万花筒','星星笔']
const shapes=['M0 -45L44 38H-44Z','M-39 -39H39V39H-39Z','M-42 0A42 42 0 1 0 42 0A42 42 0 1 0 -42 0Z','M0 -46L14 -15L46 -13L22 9L29 42L0 25L-29 42L-22 9L-46 -13L-14 -15Z','M0 40C-92 -17 -24 -66 0 -26C24 -66 92 -17 0 40Z','M0 -44L42 0L0 44L-42 0Z']
const stickers=Array.from('🦝🐰🐱🐶🐼🐥🦋🐳🐸🦖🌈🌞🌙⭐☁🌻🌷🍄🍓🍉🎈🚀🚗👑💖')

// Each closed shape has an optional sample color. The drawing surface gets
// only the line art, so children can always choose their own palette.
const inkColor='#513729'
const paintbox={
 cream:'#fff0b3',yellow:'#ffcf43',orange:'#ffa451',red:'#ff7471',pink:'#ffabc8',
 grass:'#a4dd68',green:'#60c995',teal:'#68dcd6',blue:'#7bc8ff',sky:'#c4efff',
 purple:'#bb9bf9',brown:'#d79461',white:'#fff',dark:inkColor
}
const path=(d,c='white')=>`<path d="${d}" fill="${paintbox[c]}"/>`
const line=d=>`<path d="${d}" fill="none"/>`
const oval=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${paintbox[c]}"/>`
const circle=(x,y,r,c)=>oval(x,y,r,r,c)
const box=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${paintbox[c]}"/>`
const eye=(x,y)=>oval(x,y,3.5,5,'dark')
const face=(x,y,gap=29)=>eye(x-gap,y)+eye(x+gap,y)+line(`M${x-10} ${y+12}q10 13 20 0`)
const nose=(x,y)=>oval(x,y,6,4,'dark')+line(`M${x} ${y}v9q-6 10 -15 3m15 -3q6 10 15 3`)
const mirror=svg=>svg+`<g transform="translate(250 0) scale(-1 1)">${svg}</g>`
const leaf=path('M126 68Q128 11 210 22Q199 80 126 68Z','green')
const wheels=mirror(circle(66,180,27,'purple'))
const categories=[
 ['动物',[
  ['小猫',path('M28 113L25 40Q24 22 42 32L90 60Q125 51 160 60L208 32Q226 22 225 40L222 113C254 254 -4 254 28 113Z','orange')+
    mirror(path('M27 93L25 40Q24 22 42 32L90 60Q52 67 27 93Z','pink'))+
    mirror(eye(83,125)+line('M53 149L12 144M53 166L17 177'))+nose(125,145)],
  ['小兔',path('M62 108C-22 -5 105 -19 106 97Q125 94 144 97C145 -19 272 -5 188 108C272 263 -22 263 62 108Z','cream')+
    mirror(line('M62 108Q80 99 106 97')+eye(90,143))+nose(125,159)],
  ['小熊',mirror(circle(54,70,38,'orange'))+oval(125,137,98,87,'brown')+
    mirror(eye(87,115))+oval(125,165,49,37,'cream')+nose(125,156)],
  ['小鲸鱼',path('M175 137Q201 136 199 111Q164 111 158 70Q190 64 207 86Q212 55 238 51Q246 97 220 110L220 139C202 226 41 246 16 150C-3 73 116 19 175 137Z','blue')+
    path('M16 150Q92 197 161 152Q173 182 220 139C202 226 41 246 16 150Z','sky')+
    eye(60,121)+line('M35 132Q40 145 53 141M84 48Q80 28 59 25M96 48Q102 27 120 29')],
  ['蝴蝶',mirror(path('M121 124C-3 -84 -17 159 68 137C-42 213 107 283 121 148Z','pink')+
    line('M68 137L112 131M122 89Q117 55 91 44')+circle(61,83,24,'yellow'))+
    oval(125,143,22,73,'purple')],
  ['小鱼',path('M164 125L222 74Q236 65 236 85V165Q236 185 222 176Z','orange')+
    oval(104,125,90,73,'yellow')+line('M85 54Q45 125 85 196')+eye(45,108)+
    path('M97 125Q129 81 157 125Q129 169 97 125Z','orange')]
 ]],
 ['植物',[
  ['向日葵',line('M125 120V233')+path('M125 224Q60 235 44 170Q112 166 125 224Z','grass')+
    path('M125 228Q192 235 214 176Q150 170 125 228Z','green')+
    path('M88 49C86 4 164 4 162 49C210 22 243 96 190 105C226 156 162 183 125 141C84 186 19 151 60 105C7 96 40 22 88 49Z','yellow')+
    circle(125,87,41,'orange')+face(125,82,19)],
  ['大树',path('M97 131H153L169 227H81Z','brown')+
    path('M72 162C-6 165 1 74 48 72C50 10 123 8 144 37C185 8 224 56 205 91C264 143 188 190 158 161Q114 195 72 162Z','grass')],
  ['郁金香',line('M125 134V232')+
    path('M125 231Q48 232 36 147Q109 150 125 231Z','green')+
    path('M125 231Q202 232 214 147Q141 150 125 231Z','grass')+
    path('M52 38Q51 22 67 34L96 59L116 25Q125 10 134 25L154 59L183 34Q199 22 198 38C206 189 44 189 52 38Z','pink')],
  ['小叶子',path('M49 201Q-6 40 221 23Q238 231 49 201Z','grass')+
    line('M24 228Q118 130 221 23')],
  ['仙人掌',path('M92 176V146Q22 152 22 85C22 52 62 52 62 85Q62 106 92 106V51C92 5 156 5 156 51V115Q188 115 188 80C188 46 228 46 228 80Q228 161 156 155V176Z','green')+
    face(124,75,18)+path('M63 172H187L173 226H77Z','orange')],
  ['小蘑菇',path('M90 102Q63 184 76 211C91 242 159 242 174 211Q187 184 160 102Z','cream')+
    path('M40 145C-15 144 37 24 125 24C213 24 265 144 210 145Z','red')+
    circle(79,97,23,'white')+circle(166,84,25,'yellow')+face(125,180,22)]
 ]],
 ['水果',[
  ['苹果',path('M121 50Q152 4 217 25Q176 78 121 50Z','green')+line('M125 91Q131 48 101 26')+
    path('M125 82C13 18 -18 201 79 229Q103 236 125 226Q147 236 171 229C268 201 237 18 125 82Z','red')+
    face(125,144,37)],
  ['西瓜',path('M14 74H236C230 263 20 263 14 74Z','green')+
    path('M46 74H204C195 209 55 209 46 74Z','red')+
    eye(91,109)+eye(159,109)+eye(125,134)],
  ['草莓',path('M125 62C-43 15 41 216 125 232C209 216 293 15 125 62Z','red')+
    path('M125 41Q168 11 195 32L164 66Q187 73 195 106Q150 108 125 84Q100 108 55 106Q63 73 86 66L55 32Q82 11 125 41Z','grass')+
    eye(88,137)+eye(162,137)+eye(125,175)],
  ['梨子',line('M125 78Q128 46 105 25')+leaf+
    path('M76 98C82 41 168 41 174 98C178 121 214 130 214 177C214 255 36 255 36 177C36 130 72 121 76 98Z','yellow')+
    face(125,155,34)],
  ['樱桃',line('M65 160Q118 113 118 34Q171 67 183 163')+
    path('M118 34Q188 6 224 71Q143 86 118 34Z','green')+
    circle(69,168,54,'red')+circle(182,176,50,'pink')+
    line('M43 163Q43 148 59 144M158 167Q162 155 175 153')],
  ['橙子',leaf+line('M125 80Q121 48 94 26')+circle(125,148,86,'orange')+
    face(125,146,34)+line('M64 125Q68 107 85 100')]
 ]],
 ['交通工具',[
  ['小汽车',path('M42 124L75 70Q85 54 107 54H144Q166 54 176 70L209 124Z','sky')+
    line('M125 54V124')+box(15,114,220,67,22,'red')+wheels],
  ['公交车',box(16,44,218,138,26,'yellow')+
    [33,99,165].map(x=>box(x,65,52,56,10,'sky')).join('')+wheels],
  ['小帆船',path('M13 156H237L192 218H58Z','blue')+
    path('M116 23V156H31Z','yellow')+path('M116 56V156H216Z','red')+circle(125,186,19,'cream')],
  ['小飞机',path('M111 111L69 34H111L179 111Z','blue')+
    path('M53 101H186C221 101 259 156 207 156H48Q20 156 20 124V59H46L70 101Z','yellow')+
    path('M110 138L68 219H111L175 138Z','blue')+eye(191,122)+line('M208 135Q216 144 231 135')],
  ['小火车',box(134,52,82,121,10,'orange')+box(152,70,46,46,8,'sky')+
    box(119,26,112,35,12,'red')+box(45,58,43,67,10,'red')+
    box(17,105,121,71,18,'blue')+circle(64,189,28,'purple')+circle(177,181,40,'purple')],
  ['火箭',mirror(path('M103 119Q40 127 44 209L102 170Z','red'))+
    path('M96 165Q83 205 125 235Q167 205 154 165Z','yellow')+
    path('M125 15Q58 64 87 177H163Q192 64 125 15Z','sky')+
    line('M85 74H165')+circle(125,121,25,'blue')]
 ]],
 ['恐龙',[
  ['长颈龙',path('M37 82C-12 75 18 9 69 25Q110 32 109 87V121Q159 100 193 155Q206 168 237 146Q234 192 185 196V222H145V198H96V222H55V81Z','grass')+
    eye(66,48)+line('M23 65Q36 72 45 63')+circle(138,154,20,'yellow')],
  ['剑龙',path('M61 127Q26 4 97 65Q123 -35 155 63Q238 -4 195 130Z','orange')+
    path('M64 186C-16 209 6 113 50 126C85 55 173 55 200 131Q216 152 238 141Q236 186 185 188V217H148V192H101V217H64Z','green')+
    eye(42,149)+line('M16 167Q26 173 35 164')+line('M88 124Q124 152 160 124')],
  ['三角龙',path('M70 156Q-12 144 26 84Q9 33 79 37Q125 -6 171 37Q241 33 224 84Q262 144 180 156Z','teal')+
    oval(125,150,81,75,'blue')+mirror(path('M58 107L63 42L103 91Q86 119 58 107Z','cream')+eye(84,142))+
    path('M104 171L125 123L146 171Q125 185 104 171Z','cream')+line('M105 193Q125 206 145 193')],
  ['霸王龙',path('M130 104Q112 144 155 159Q202 172 229 134Q235 191 164 202L150 223H97Q91 201 115 192Q82 166 86 114Z','grass')+
    path('M133 100Q143 143 78 136Q17 136 18 84Q18 26 100 26Q164 26 164 102Z','green')+
    eye(110,63)+line('M19 94Q60 110 99 88M47 66V68M90 152L65 162L69 173')+
    path('M115 192Q141 131 174 192L175 223H120Q115 200 140 200','yellow')],
  ['恐龙宝宝',path('M60 151V100C60 15 179 10 186 103V149Z','grass')+
    path('M70 87Q29 65 63 49Q65 17 98 43Z','orange')+
    face(125,93,33)+path('M32 124L77 153L109 124L144 155L184 126L216 145C222 265 28 261 32 124Z','cream')],
  ['甲龙',path('M64 182C-18 194 10 111 56 127Q89 66 162 102L211 93L217 144L181 179V212H142V185H104V212H64Z','yellow')+
    circle(209,105,29,'orange')+path('M55 127C60 24 182 21 190 135Q121 173 55 127Z','purple')+
    line('M80 139Q120 44 167 145')+eye(42,146)+line('M23 159Q29 168 36 160')]
 ]],
 ['生活',[
  ['小房子',box(46,102,158,119,6,'cream')+
    path('M15 116L125 25L235 116Z','red')+
    path('M72 221V163Q72 139 97 139Q122 139 122 163V221Z','brown')+
    box(143,138,42,42,6,'sky')],
  ['气球',line('M125 193C90 223 148 213 125 235')+
    path('M125 141L91 201H159Z','purple')+oval(125,95,76,81,'pink')+
    line('M76 78Q80 54 101 48')+face(125,103,29)],
  ['雨伞',line('M125 26V191C125 234 68 234 68 194')+
    path('M15 148C25 3 225 3 235 148Q200 126 164 148Q125 126 86 148Q50 126 15 148Z','blue')+
    path('M86 148Q81 78 125 39Q169 78 164 148Q125 126 86 148Z','yellow')],
  ['冰淇淋',path('M57 112H193L137 222Q125 244 113 222Z','orange')+
    path('M44 101C43 -9 207 -9 206 101C243 140 187 172 161 141Q125 172 89 141C63 172 7 140 44 101Z','pink')+
    face(125,85,32)],
  ['礼物',mirror(path('M125 83C-20 103 82 -41 125 83Z','pink'))+
    box(36,92,178,129,10,'blue')+box(22,82,206,44,9,'teal')+
    box(101,82,48,139,3,'yellow')],
  ['小蛋糕',box(20,104,210,112,23,'cream')+
    path('M20 145Q36 170 62 145T104 145T146 145T188 145Q218 170 230 145V125Q230 104 209 104H41Q20 104 20 125Z','pink')+
    line('M20 183H230')+circle(125,80,26,'red')+line('M125 56Q123 36 150 22')]
 ]]
]

// IDs are stable across app updates, regardless of the selected category.
const pages=new Map(oldPages.map(([name,svg],i)=>[i,{name,svg,legacy:true}]))
categories.forEach(([category,items])=>{
 for(const [name,svg] of items)pages.set(name,{name,svg,category})
})
function outline(id,sample=false){
 const {svg,legacy}=pages.get(id)
 const drawing=sample||legacy?svg:svg.replace(/fill="#[a-f0-9]+"/g,attr=>attr.includes(inkColor)?attr:'fill="white"')
 return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="1200" height="1200" viewBox="0 0 250 250" stroke="${inkColor}" stroke-width="${legacy?5:sample?9:6.5}" stroke-linecap="round" stroke-linejoin="round" fill="white">${drawing}</svg>`
}
