"""Verify that the forest and original releases have isolated sketchbooks."""
from zipfile import ZipFile
from pathlib import Path
from mimetypes import guess_type
from playwright.sync_api import sync_playwright
from wait_ui import wait_ui
import sys

with sync_playwright() as p, ZipFile(sys.argv[1]) as old:
    b=p.chromium.launch(executable_path='/usr/bin/chromium')
    tab=b.new_page(viewport=dict(width=980,height=700))
    tab.set_default_timeout(6000)
    previous=True
    def route(r):
        path=r.request.url.split('/')[-1]
        data=old.read('assets/'+path) if previous else Path('web',path).read_bytes()
        r.fulfill(body=data,content_type=guess_type(path)[0])
    tab.route('http://localhost/**',route)
    tab.goto('http://localhost/index.html')
    wait_ui(tab, 'ready')
    tab.click('[data-mode="1"]')
    tab.locator('.grid button').first.click()
    wait_ui(tab, 'ready && mode===1')
    box=tab.locator('#paper').bounding_box()
    tab.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
    original=tab.evaluate('exportImage()')
    tab.click('#save')
    tab.click('#local')
    wait_ui(tab, '!modal.open')
    tab.evaluate('flush()')
    wait_ui(tab, '!draftCache.size')
    previous=False
    tab.reload()
    wait_ui(tab, 'ready && mode===0')
    assert tab.evaluate('exportImage()')!=original
    assert not tab.evaluate("request('getAllKeys').then(keys=>keys.some(k=>k.startsWith('work-')))")
    tab.click('#clear')
    tab.click('#yes')
    tab.evaluate('flush()')
    wait_ui(tab, '!draftCache.size')
    previous=True
    tab.reload()
    wait_ui(tab, 'ready && mode===1')
    assert tab.evaluate('exportImage()')==original
    tab.click('#gallery')
    tab.click('.tile button')
    tab.click('#yes')
    wait_ui(tab, 'ready && mode===1')
    assert tab.evaluate('exportImage()')==original
    print('Original draft and gallery unchanged by the separate forest edition')
    b.close()
