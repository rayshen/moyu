from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 for w,h in [(1440,900),(1280,720),(820,1050),(390,844),(840,380),(720,710)]:
  page=b.new_page(viewport=dict(width=w,height=h))
  page.on('pageerror',lambda e: print(e))
  page.on('console',lambda m: print(m.text[:150]))
  page.route('http://localhost/**',lambda route:route.fulfill(path='web/'+route.request.url.split('/')[-1]))
  page.goto('http://localhost/index.html')
  page.wait_for_timeout(450)
  page.screenshot(path='../forest-%s.png'%w)
  if w==1440:
   page.locator('#artist').screenshot(path='../forest-icon.png')
  page.close()
 b.close()
