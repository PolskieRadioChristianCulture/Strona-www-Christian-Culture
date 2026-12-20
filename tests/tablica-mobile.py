"""Run from the repository root with Python Playwright and Chromium."""
from itertools import product
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

html = Path('Tablica.html').read_text()
flags = ['shortcuts', 'guest-note', 'support-order', 'article-dates']

def route(request):
    path = urlparse(request.request.url).path
    if path == '/Tablica':
        request.fulfill(body=page_html, content_type='text/html')
    elif path in ['/css/tablica-start.css', '/js/tablica-start.js', '/js/tablica-dates.js',
                  '/js/tablica-full-features.js', '/data/tablica-feed.json', '/css/cc-mobile-edge.css']:
        request.fulfill(path=path[1:])
    else:
        request.abort()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    p = browser.new_page(viewport={'width':320,'height':750})
    p.route('**/*',route)
    p.set_default_timeout(3000)
    for combination in product([True,False], repeat=4):
        shortcuts, guest, order, dates = combination
        page_html = html
        for flag, enabled in zip(flags, combination):
            if not enabled:
                page_html = page_html.replace(f'data-{flag}="on"',f'data-{flag}="off"')
        p.goto('https://polskieradio.cc/Tablica')
        p.wait_for_load_state('networkidle')
        assert p.evaluate('document.body.scrollWidth') <= 320
        assert p.locator('.daily-links').is_visible() == shortcuts
        assert p.locator('.daily-note').is_visible() == guest
        assert p.locator('#posts article').nth(int(order)).get_attribute('id') == 'post-podziekowania'
        p.evaluate("composerLoginLink.dataset.loggedIn='1'")
        assert not p.locator('.daily-note').is_visible()
        if shortcuts:
            p.locator('#dailyNews').click()
            assert p.locator('#notifPop').is_visible()
            p.keyboard.press('Escape')
            assert p.evaluate("""()=>{let clicks=0;radioPlay.addEventListener('click',()=>clicks++);
              document.querySelector('.daily-links button').click();return clicks}""") == 1
        label = p.evaluate("""()=>{
          const item={...POSTS[1],sourceUrl:'/news/nie-jestes-mniej-wartosciowy-godnosc-czlowieka-wedlug-jezusa',
            publishedAt:'2026-12-19T13:00:00Z',badge:'NOWOŚĆ'};
          return postHTML(item,1);
        }""")
        assert ('Polecamy ponownie' in label) == dates
        assert ('Artykuł z 3 grudnia 2026' in label) == dates
        if dates:
            assert 'NOWOŚĆ' not in label
        p.set_viewport_size({'width':1280,'height':850})
        p.wait_for_selector('#posts article:first-child#post-podziekowania',state='attached')
        assert not p.locator('.daily-links').is_visible()
        p.set_viewport_size({'width':320,'height':750})
        print(combination, 'OK')
    browser.close()
