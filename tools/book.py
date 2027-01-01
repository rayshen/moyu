"""Review all 36 outlines together and check for hard-to-tap enclosed regions."""
from playwright.sync_api import sync_playwright
from wait_ui import wait_ui
from base64 import b64decode
import numpy as np
from PIL import Image
from scipy import ndimage
from io import BytesIO

with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium')
    tab=b.new_page(viewport={'width':1200,'height':800})
    tab.on('pageerror',lambda e: print(e))
    tab.route('http://localhost/**',lambda r:r.fulfill(path='web/'+r.request.url.split('/')[-1]))
    tab.goto('http://localhost/index.html')
    wait_ui(tab, 'ready')
    tab.click('[data-mode="1"]')
    tab.screenshot(path='../Moyu-forest-book.png')
    tab.locator('.categories button').nth(4).click()
    tab.click('#sample')
    tab.screenshot(path='../Moyu-forest-dinosaurs.png')
    for w,h in [(360,768),(805,845),(320,568),(720,360),(1024,768)]:
        tab.set_viewport_size(dict(width=w,height=h))
        tab.wait_for_timeout(150)
        if w in (360,720):
            tab.screenshot(path=f'../forest-book{w}.png')
        print(w,h,tab.evaluate('modal.scrollHeight-modal.clientHeight'))
    names=tab.evaluate('categories.flatMap(([_,list])=>list.map(([name])=>name))')
    assert len(set(names))==len(names)==36
    for name in names:
        png=tab.evaluate("""async name=>{
            const img=await loadImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(outline(name)))
            const c=layer(500,500)
            c.fillStyle='#fff';c.fillRect(0,0,500,500);c.drawImage(img,0,0,500,500)
            return c.canvas.toDataURL()
        }""",name)
        arr=np.asarray(Image.open(BytesIO(b64decode(png.split(',')[1]))))
        labels,n=ndimage.label(arr[:,:,0]>172)
        area=np.bincount(labels.ravel())[2:]//4
        print(name,area,[(int(st[1].start/2),int(st[0].start/2)) for st,a in zip(ndimage.find_objects(labels)[1:],area) if a<200])
        assert max(area)>1200 and min(area)>600 and 2<=len(area)<=7,(name,area)
    tab.set_viewport_size(dict(width=1350,height=1410))
    tab.evaluate("""()=>{
        closeModal()
        document.body.style.visibility="hidden"
        const sheet=document.createElement("div")
        sheet.style.cssText="visibility:visible;position:fixed;inset:24px;display:grid;grid-template-columns:155px repeat(6,1fr);grid-template-rows:88px repeat(6,1fr);background:white;padding:12px;border-radius:24px"
        const title='<div style="display:flex;align-items:center;gap:16px;padding:0 24px;grid-column:1/-1;font-size:30px">'+'<img src="plush.webp" width="68">'+'墨羽画板 · 36 张涂色画</div>'
        const cell="display:grid;place-content:center;justify-items:center;gap:5px;border-top:2px solid #fff0d3;font-size:18px"
        sheet.innerHTML=title+categories.map(([label,list])=>
          '<div style="'+cell+';font-size:22px">'+outline(list[0][0],true).replace('<svg ','<svg style="width:80px;height:80px" ')+label+'</div>'+
          list.map(([name])=>'<div style="'+cell+'">'+outline(name).replace('<svg ','<svg style="width:160px;height:160px" ')+name+'</div>').join('')
        ).join('')
        document.body.append(sheet)
    }""")
    tab.screenshot(path='../Moyu-forest-patterns.png')
    b.close()
