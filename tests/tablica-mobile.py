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
    elif path == '/data/shorts/shorts_feed.json':
        request.fulfill(json=[
            dict(id='live',videoType='live_iframe',videoSrc='live'),
            dict(id='short_test',title='Test',videoType='youtube',videoSrc='R4tEkn8EdVY'),
            dict(id='short_mp4',title='Film',videoType='mp4',videoSrc='film.mp4',poster='cover.jpg')
        ])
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
        assert p.locator('#storiesTrack a[href^="/rolki#"]').count() == 2
        assert p.locator('#storiesTrack a').first.get_attribute('href') == '/rolki#short_test'
        assert p.locator('#storiesTrack [data-story-idx]').count() == 0
        assert p.locator('#storyCreateBtn').is_visible()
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
    page_html = html
    p.set_viewport_size({'width':1440,'height':900})
    p.goto('https://polskieradio.cc/Tablica',wait_until='networkidle')
    p.evaluate("document.documentElement.dataset.theme='light'")
    for selector in ['.rail-card:last-child .sub','.rail-card:last-child b','.rail-link','.tags button','.side a','.composer-note a']:
        color = p.locator(selector).first.evaluate('el=>getComputedStyle(el).color')
        rgb = [int(x)/255 for x in color[4:-1].split(',')]
        luminance = sum(w*(x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4) for w,x in zip([0.2126,0.7152,0.0722],rgb))
        assert 1.05/(luminance+0.05) >= 4.5, (selector,color)
    paths = ['/Tablica','/rolki','/player','/biblia-christian-culture/psalmy/','/akademia','/swiadectwa/','/rozrywka/','/kartki/','/fundacja/','/lumina']
    for i,link in enumerate(p.locator('.side nav a').all()):
        assert urlparse(link.evaluate('el=>el.href')).path == paths[i]
        link.click(trial=True)
    assert p.locator('.side nav a').count() == len(paths)
    print('Light theme and navigation OK')
    page_html = html.replace('data-reels="on"','data-reels="off"')
    p.goto('https://polskieradio.cc/Tablica',wait_until='networkidle')
    assert p.locator('#storiesTrack [data-story-idx]').count() > 0
    assert not p.locator('#storiesTrack a').count()
    print('Reels rollback OK')
    browser.close()
