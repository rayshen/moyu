"""Render the application icon from the same mascot as the header."""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium')
    page=browser.new_page(viewport=dict(width=512,height=512))
    page.route('http://localhost/icon.html',lambda r:r.fulfill(path='tools/icon.html'))
    page.route('http://localhost/plush.webp',lambda r:r.fulfill(path='web/plush.webp'))
    page.goto('http://localhost/icon.html')
    page.wait_for_function('document.images[0].naturalWidth>0')
    page.screenshot(path='android/res/drawable/mascot.png',omit_background=True)
    browser.close()
