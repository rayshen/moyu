"""Check the web-only download and generate the public screenshots."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from wait_ui import wait_ui

images = Path("docs/screenshots")
images.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium")
    page = browser.new_page(viewport={"width":1200,"height":800}, has_touch=True,
                            reduced_motion="reduce")
    page.set_default_timeout(5000)
    errors,external = [],[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    def route(r):
        if r.request.url.startswith("http://localhost/"):
            r.fulfill(path="web/"+r.request.url.split("/")[-1])
        else:
            external.append(r.request.url)
            r.abort()
    page.context.route("**/*",route)
    page.goto("http://localhost/index.html")
    def wait(expr):
        wait_ui(page,expr)
    def shot(name):
        page.screenshot(path=images/(name+".png"))
    wait("ready")
    shot("studio")
    before=page.evaluate("exportImage()")
    for width,height in [(1200,800),(320,568),(390,844),(720,360),(804,850),(1024,768),(375,812),(568,320),(1131,760)]:
        page.set_viewport_size({"width":width,"height":height})
        page.wait_for_timeout(150)
        assert page.evaluate('''()=>{
            const box=s=>document.querySelector(s).getBoundingClientRect()
            const guide=box('#guide'), gallery=box('#gallery'), save=box('#save')
            return box('h1').right < guide.left && guide.right < gallery.left &&
                gallery.right < save.left && save.right <= innerWidth &&
                box('#save svg').height >= 18 && box('#guide svg').width >= 18 &&
                [...document.querySelectorAll('header button')].every(b=>{
                    const r=b.getBoundingClientRect()
                    return b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
                })
        }'''),(width,height)
        page.tap('#guide')
        assert page.is_visible('#practice')
        page.tap('#close')
        page.tap('#artist')
        assert page.locator('.get-apk').get_attribute("href") == "https://github.com/rayshen/moyu/releases/latest/download/Moyu.apk"
        assert page.locator('.source-link').get_attribute("href") == "https://github.com/rayshen/moyu"
        assert page.evaluate("modal.scrollHeight<=modal.clientHeight+1"),(width,height)
        if width==390:page.screenshot(path="../Moyu-about.png")
        page.tap('#close')
        page.tap('#zoom')
        assert not page.is_visible('#artist') and not page.is_visible('#guide')
        page.tap('#zoom')
    page.set_viewport_size({"width":1200,"height":800})
    page.wait_for_timeout(200)
    assert page.evaluate("exportImage()")==before
    page.tap('[data-mode="1"]')
    page.tap('.categories button:nth-child(5)')
    page.tap('#sample')
    shot('book')
    page.tap('#close')
    page.tap('[data-mode="3"]')
    page.tap('[data-page="小猫"]')
    wait("!!$('#traceArea')")
    shot('trace')
    page.evaluate("""async()=>{
      while(!$('#assist').hidden){
        $('#assist').click()
        await new Promise(requestAnimationFrame)
      }
    }""")
    page.tap('#paints [aria-label="蓝色"]')
    r=page.locator('.beacon').bounding_box()
    page.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
    shot('paint')
    page.tap('#close')
    page.tap('[data-mode="2"]')
    page.tap('.grid button:nth-child(2)')
    wait("ready && mode===2")
    page.tap('#pens button:nth-child(2)')
    page.tap('#sizes button:nth-child(2)')
    box=page.locator('#paper').bounding_box()
    import math
    for j in range(3):
        for i in range(61):
            angle=math.pi*i/30
            x=(.15+.10*j)+.088*math.cos(angle)
            y=.065*math.sin(angle)+.06*j
            page.mouse.move(box['x']+box['width']/2+box['height']*x,box['y']+box['height']*(.5+y))
            if i==0:page.mouse.down()
        page.mouse.up()
    shot("magic")
    page.add_init_script("window.MoyuAndroid={}")
    page.reload()
    wait("ready")
    page.tap('#artist')
    assert page.is_visible('.about-card') and not page.locator('#content a').count()
    page.tap('#close')
    page.tap('#guide')
    assert page.is_visible('#practice')
    assert not external and not errors,(external,errors)
    print("Web about, Android visibility, nine sizes, drawing preservation and network isolation OK")
    browser.close()
