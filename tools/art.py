from playwright.sync_api import sync_playwright
from pathlib import Path
from base64 import b64decode
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium')
    page=b.new_page()
    page.add_script_tag(path='tools/scene.js')
    url=page.evaluate("scene().toDataURL('image/webp',0.94)")
    Path('web/meadow.webp').write_bytes(b64decode(url.split(',')[1]))
    url=page.evaluate("scene(true).toDataURL('image/webp',0.92)")
    Path('web/square.webp').write_bytes(b64decode(url.split(',')[1]))
    for tall,name in [('false','grove'),('true','acorn')]:
        url=page.evaluate("scene("+tall+",true).toDataURL('image/webp',0.93)")
        Path('web/'+name+'.webp').write_bytes(b64decode(url.split(',')[1]))
    b.close()
