"""Exercise the mascot walkthrough, swap sheets and check the narrow layout."""
from playwright.sync_api import sync_playwright
from wait_ui import wait_ui
import sys
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium')
    tab=browser.new_page(has_touch=True)
    errors=[]
    tab.on('pageerror',lambda e:errors.append(str(e)))
    tab.set_default_timeout(4500)
    tab.route('http://localhost/**',lambda r:r.fulfill(path=sys.argv[1],content_type='text/html') if r.request.url.endswith('index.html') else r.abort())
    tab.goto('http://localhost/index.html')
    wait_ui(tab, 'ready')
    tap=lambda sel:tab.locator(sel).first.tap()
    for width,height in [(1280,800),(390,844),(320,568),(840,380),(745,807),(810,850)]:
        tab.set_viewport_size(dict(width=width,height=height))
        tab.wait_for_timeout(180)
        before=tab.evaluate('exportImage()')
        tap('#artist')
        assert tab.evaluate('document.querySelector(".host img").naturalWidth>0')
        assert tab.evaluate("modal.scrollHeight<=modal.clientHeight+1"),(width,height)
        if width==1280:tab.screenshot(path='../forest-guide.png')
        tap('#practice button')
        pad=tab.locator('#practice canvas').bounding_box()
        tab.mouse.move(pad['x']+.1*pad['width'],pad['y']+.8*pad['height'])
        tab.mouse.down()
        for i in range(1,11):
            tab.mouse.move(pad['x']+(.1+.08*i)*pad['width'],pad['y']+(.1+.7*((i-5)/5)**2)*pad['height'])
        tab.mouse.up()
        tap('#practice .star')
        if width==390:tab.screenshot(path='../forest-practice.png')
        tap('#finishGuide')
        assert tab.evaluate('exportImage()')==before
        assert tab.evaluate("""[...document.querySelectorAll('header button,aside button,footer button,#turn')].every(b=>{
            const r=b.getBoundingClientRect()
            return b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
        })"""),(width,height)
        print(width,height,'OK')
    tap('#turn');tap('.choose-paper button')
    wait_ui(tab, 'ready && !modal.open')
    assert tab.evaluate('art.getImageData(0,0,paper.width,paper.height).data.every(x=>x===0)')
    tap('#undo')
    assert tab.evaluate('exportImage()')==before
    tap('#turn');tap('.choose-paper button:last-child')
    wait_ui(tab, 'ready && !modal.open')
    assert tab.evaluate('exportImage()')!=before
    tap('#undo')
    assert tab.evaluate('exportImage()')==before
    assert not errors,errors
    print('swapping and undo OK')
    browser.close()
