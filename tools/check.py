from pathlib import Path
from playwright.sync_api import sync_playwright
from wait_ui import wait_ui
import sys

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium')
    ui=browser.new_page(viewport={'width':1200,'height':800}, has_touch=True)
    errors=[]
    ui.on('pageerror',lambda e:errors.append(str(e)))
    ui.on('console',lambda m:print(m.text[:200]) if m.type=='error' else None)
    ui.set_default_timeout(5000)
    def route(r):
        path=r.request.url.split('/')[-1]
        if path=='index.html' and len(sys.argv)>1:
            r.fulfill(path=sys.argv[1],content_type='text/html')
        else:r.fulfill(path='web/'+path)
    ui.route('http://localhost/**',route)
    ui.goto('http://localhost/index.html')
    click=lambda s:ui.locator(s).first.tap()
    js=ui.evaluate
    def wait(expr): wait_ui(ui,expr)
    wait('ready && !document.querySelector("#undo:not([disabled])")')
    assert js('art.canvas.width')>1000
    def point(x,y):
        r=ui.locator('#paper').bounding_box()
        return (r['x']+x*r['width'],r['y']+y*r['height'])
    def pixel(x,y):
        return js('Array.from(screen.getImageData('+str(x)+'*paper.width,'+str(y)+'*paper.height,1,1).data).slice(0,3)')
    def tap(x,y):ui.touchscreen.tap(*point(x,y))
    def stroke(a,b,c,d):
        ui.mouse.move(*point(a,b));ui.mouse.down()
        ui.mouse.move(*point(c,d),steps=10)
        ui.mouse.up()
    def clear():
        click('#clear');click('#yes')
    white=[255,255,255]
    red=[255,87,89]
    clear()
    assert pixel(.5,.5)==white
    click('#undo');assert js('historyNext.length')==1
    click('#redo')
    click('#pens button:nth-child(2)')
    stroke(.2,.5,.8,.5);assert pixel(.5,.5)==red
    click('[data-tool="eraser"]')
    ui.mouse.move(*point(.5,.5));assert ui.is_visible('#rubber')
    stroke(.5,.3,.5,.7);assert pixel(.5,.5)==white
    click('#undo');assert pixel(.5,.5)==red
    click('#redo');clear()
    click('[data-tool="shape"]');click('[aria-label="圆形"]')
    tap(.5,.5)
    click('[data-tool="fill"]');click('[aria-label="蓝色"]')
    tap(.5,.5)
    print('fill',pixel(.5,.5),pixel(.35,.5))
    assert pixel(.5,.5)==[71,119,246] and pixel(.35,.5)==white
    click('[data-tool="sticker"]');click('.stickers button');tap(.3,.3)
    assert pixel(.3,.3)!=white
    click('#save');click('#local')
    wait('!modal.open')
    clear()
    click('#gallery');click('.tile button');click('#yes')
    wait('ready && art.getImageData(art.canvas.width/2,art.canvas.height/2,1,1).data[2]>200')
    assert pixel(.5,.5)==[71,119,246]
    click('#save')
    with ui.expect_download() as dl:click('#download')
    assert dl.value.suggested_filename.startswith('墨羽画板')
    assert Path(dl.value.path()).read_bytes()[:4]==b'\x89PNG'
    print('brush eraser undo redo shape fill sticker gallery download OK')
    click('[data-mode="1"]');click('.grid button')
    wait('ready && mode===1')
    click('[aria-label="红色"]');tap(.5,.5)
    print('cat',pixel(.5,.5),pixel(.1,.5))
    ui.screenshot(path='../cat.png')
    assert pixel(.5,.5)==red and pixel(.1,.5)==white
    click('#pens button:nth-child(2)');click('[aria-label="紫色"]')
    stroke(.51,.5,.91,.5)
    assert pixel(.91,.5)==white and pixel(.54,.5)!=red
    groups=js('categories.map(([name,items])=>items.map(([id])=>id))')
    assert len(groups)==6 and all(len(ids)==6 for ids in groups)
    for i,ids in enumerate(groups):
        click('#switcher')
        click('.categories button:nth-child('+str(i+1)+')')
        assert ui.locator('.drawings button').all_text_contents()==ids
        click('#sample')
        assert js("document.querySelector('#sample').ariaPressed")=='true'
        click('.drawings button:last-child')
        wait("ready && page==='"+ids[-1]+"'")
        tap(.5,.5)
        click('#switcher')
        assert js("document.querySelector('.categories .on').textContent")==js("categories["+str(i)+"][0]")
        click('#close')
    click('#switcher');click('.categories button');click('.drawings button')
    wait("ready && page==='小猫'")
    assert pixel(.5,.5)==red and pixel(.54,.5)!=red
    print('category navigation, color samples and separate drafts OK')
    click('[data-mode="2"]');click('.grid button')
    wait('ready && mode===2')
    stroke(.12,.45,.28,.45)
    assert pixel(.18,.45)==pixel(.82,.45)!=white
    assert pixel(.18,.45)!=pixel(.26,.45)
    click('#switcher');click('.grid button:nth-child(2)')
    wait('ready && magic===1')
    tap(.25,.41)
    assert pixel(.75,.59)!=white
    click('#switcher');click('.grid button:nth-child(3)')
    wait('ready && magic===2')
    stroke(.25,.42,.75,.42);assert pixel(.25,.42)!=white
    click('[data-mode="0"]')
    wait('ready && mode===0')
    print('coloring pages, clipping, magic modes OK')
    for w,h in [(360,780),(804,859),(780,360),(768,1024),(1024,768),(1366,1024),(320,568),(901,650),(1000,701),(1200,800)]:
        ui.set_viewport_size(dict(width=w,height=h))
        ui.wait_for_timeout(150)
        assert pixel(.5,.5)==[71,119,246]
        assert js("""[...document.querySelectorAll('header button,aside button,footer button')].every(b=>{
            const r=b.getBoundingClientRect()
            return r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight &&
            b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
        })"""), (w,h)
    click('#zoom');click('#zoom')
    ui.wait_for_timeout(900);ui.reload();wait('ready')
    assert pixel(.5,.5)==[71,119,246]
    print('fold, resize, focus mode and draft restoration OK')
    clear()
    click('[data-tool="eraser"]')
    client=ui.context.new_cdp_session(ui)
    def touch(kind,x=0,y=0):
        xx,yy=point(x,y)
        client.send("Input.dispatchTouchEvent",{"type":"touch"+kind,"touchPoints":[] if kind=="End" else [{"x":xx,"y":yy}]})
    touch("Start",.3,.5);touch("Move",.5,.5)
    assert ui.is_visible('#rubber')
    touch("End")
    assert not ui.is_visible('#rubber')
    click('#pens button:nth-child(2)')
    click('[aria-label="彩虹色"]')
    # A single instantaneous jump triggers Chromium's fling suppression
    # and can swallow the next toolbar click. End a real sequence at rest.
    touch('Start',.2,.4)
    for i in range(1,9):touch('Move',.2+.075*i,.4)
    ui.wait_for_timeout(180)
    touch('End')
    assert pixel(.3,.4)!=white and pixel(.3,.4)!=pixel(.5,.4)
    print("touch drag eraser and rainbow OK")
    def selected(index):
        assert js("all('#sizes button').findIndex(b=>b.ariaPressed==='true')")==index
        assert js("all('#sizes button.on').length")==int(index>=0)
    def choose_size(index):
        ui.locator('#sizes button').nth(index).tap()
        selected(index)
    def pen(index):
        ui.locator('#pens button').nth(index).tap()
    def tool_button(name):
        click('[data-tool="'+name+'"]')
        if name in ('sticker','shape'):click('.grid button')

    clear()
    click('[aria-label="红色"]')
    for i,n in enumerate([2,0,3,1]):
        pen(i);selected(1);choose_size(n)
    pen(1);selected(0)
    stroke(.2,.5,.8,.5)
    assert pixel(.5,.5)==red and pixel(.5,.51)==white
    tool_button('eraser');selected(1);choose_size(3)
    ui.mouse.move(*point(.5,.5))
    assert abs(ui.locator('#rubber').bounding_box()['width']-88)<1
    tap(.5,.5)
    assert pixel(.53,.5)==white and pixel(.57,.5)==red
    click('[aria-label="彩虹色"]');selected(0)
    tool_button('sticker');selected(1);choose_size(2)
    tool_button('shape');selected(1);choose_size(0)
    tool_button('fill');selected(-1)
    assert ui.locator('#sizes button:disabled').count()==4
    ui.reload();wait('ready')
    for i,n in enumerate([2,0,3,1]):
        pen(i);selected(n)
    for name,n in [('eraser',3),('shape',0),('sticker',2)]:
        tool_button(name);selected(n)
    click('[data-mode="1"]');click('.drawings button');wait('ready && mode===1')
    pen(0);selected(1);choose_size(3)
    click('#switcher');click('.drawings button:nth-child(2)');wait('ready')
    pen(0);selected(3)
    click('[data-mode="2"]');click('.grid button');wait('ready && mode===2')
    selected(1);choose_size(0)
    click('#switcher');click('.grid button:last-child');wait('ready && magic===2')
    selected(1)
    click('[data-mode="0"]');wait('ready && mode===0');selected(2)
    ui.set_viewport_size(dict(width=390,height=844))
    tool_button('eraser');selected(3)
    ui.set_viewport_size(dict(width=804,height=859))
    tool_button('brush');selected(2)
    js("localStorage.setItem(sizeKey(),'99')")
    ui.reload();wait('ready');selected(1)
    ui.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})")
    ui.reload();wait('ready');selected(1);choose_size(0)
    tool_button('eraser');selected(1);choose_size(3)
    tool_button('brush');selected(0)
    print('independent sizes, persistence, fallback and true eraser width OK')
    print(errors)
    assert not errors
    browser.close()
