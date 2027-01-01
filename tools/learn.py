"""Trace all 36 lessons, fill their regions and check drawing isolation."""
from playwright.sync_api import sync_playwright
from wait_ui import wait_ui
import sys

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium')
    t=browser.new_page(has_touch=True,viewport=dict(width=1200,height=800),reduced_motion='reduce')
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    def serve(route):
        name=route.request.url.split('/')[-1]
        if len(sys.argv)>1:
            assert name=='index.html'
            route.fulfill(path=sys.argv[1],content_type='text/html')
        else:route.fulfill(path='web/'+name)
    t.route('http://localhost/**',serve)
    t.set_default_timeout(5000)
    t.goto('http://localhost/index.html')
    js=t.evaluate
    def wait(expr):wait_ui(t,expr)
    wait('ready')
    before=js('exportImage()')
    def open_cat():
        t.tap('[data-mode="3"]')
        t.tap('[data-page="小猫"]')
        wait("!!document.querySelector('#traceArea')")
    open_cat()
    t.screenshot(path='../Moyu-learn.png')
    t.tap('#assist')
    wait("$('.meter b').textContent.startsWith('2 /')")
    t.tap('#previous')
    path=js("lessonStrokes('小猫',$('#model svg'))[0].points")
    rect=t.locator('#traceArea').bounding_box()
    def xy(x,y):return rect['x']+x*rect['width']/250,rect['y']+y*rect['height']/250
    t.touchscreen.tap(*xy(125,125))
    assert js("$('.meter b').textContent.startsWith('1 /')")
    t.mouse.move(*xy(*path[0]));t.mouse.down()
    for point in path[::4]:t.mouse.move(*xy(*point))
    t.mouse.up()
    wait("$('.meter b').textContent.startsWith('2 /')")
    t.tap('#close')
    assert js('exportImage()')==before
    t.reload();wait('ready')
    open_cat()
    assert js("$('.meter b').textContent.startsWith('2 /')")
    t.tap('#pickLesson')
    t.tap('[data-page="小猫"]')
    wait("!!document.querySelector('#traceArea')")
    layouts=[(390,844),(320,568),(804,850),(720,360),(1200,800)]
    def verify_layout():
        for w,h in layouts:
            t.set_viewport_size(dict(width=w,height=h))
            t.wait_for_timeout(120)
            assert js("""modal.scrollHeight<=modal.clientHeight+1 &&
              $('#traceArea').clientWidth>170 && all('.tutor button').filter(b=>b.offsetWidth).every(b=>{
              const r=b.getBoundingClientRect()
              return b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
            })"""),(w,h)
    verify_layout()
    js("""async()=>{
      while(!$('#assist').hidden){
       $('#assist').click()
       await new Promise(requestAnimationFrame)
      }
    }""")
    assert js("$('.meter b').textContent")== '1 / 3'
    verify_layout()
    def fill():
        r=t.locator('.beacon').bounding_box()
        t.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
    t.tap('#paints [aria-label="蓝色"]');fill()
    t.tap('#previous')
    assert js("$('#graduate').disabled")
    t.tap('#paints [aria-label="蓝色"]');fill()
    t.screenshot(path='../Moyu-learn-paint.png')
    fill();fill()
    assert js("$('#traceArea').classList.contains('finished')")
    t.tap('#graduate');wait("ready && mode===3 && !!$('#local')")
    assert js("Array.from(art.getImageData(paper.width/2,paper.height/2,1,1).data).slice(0,3)")==[71,119,246]
    t.tap('#local');wait('!modal.open')
    t.tap('[data-mode="0"]');wait('ready&&mode===0')
    assert js('exportImage()')==before
    t.tap('#gallery');t.tap('.tile button:first-child');t.tap('#yes')
    wait('ready&&mode===3')
    t.tap('[data-mode="1"]');t.tap('[data-page="小猫"]')
    wait('ready&&mode===1')
    assert js('art.getImageData(paper.width/2,paper.height/2,1,1).data[3]')==0
    print('real input, resume, undo, layouts, save, gallery, isolation OK')
    names=js("categories.flatMap(([_,items])=>items.map(([name])=>name))")
    assert len(names)==36
    t.mouse.move(1,1)
    for name in names:
        result=js("""async name=>{
          choosePage(true,name)
          await teach(name)
          const steps=lessonStrokes(name,$('#model svg'))
          const canvas=$('#traceArea canvas'),rect=canvas.getBoundingClientRect()
          const send=(type,[x,y])=>canvas.dispatchEvent(new PointerEvent('pointer'+type,{
             pointerId:1,clientX:rect.left+x*rect.width/250,clientY:rect.top+y*rect.height/250
          }))
          for(const step of steps){
            send('down',step.points[0])
            step.points.forEach((p,i)=>{if(i%6===5)send('move',p)})
            send('up',step.points[step.points.length-1])
          }
          if($('#paints').hidden)throw Error(name+' stopped at '+$('.meter b').textContent)
          const n=Number($('.meter b').textContent.split('/')[1])
          for(let i=0;i<n;i++){
            const spot=$('.beacon')
            send('down',[parseFloat(spot.style.left)*2.5,parseFloat(spot.style.top)*2.5])
          }
          if(!$('.beacon').hidden||$('#graduate').disabled)throw Error(name+' incomplete')
          closeModal()
          return [steps.length,n]
        }""",name)
        print(name,*result)
        assert result[0]>=3 and 2<=result[1]<=7
        assert not errors,errors[:3]
    browser.close()
