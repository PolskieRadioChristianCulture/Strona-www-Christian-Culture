"""Public and isolated smoke tests. Run from repository root with Python Playwright."""
from pathlib import Path
from urllib.parse import urlparse
import sys
from playwright.sync_api import sync_playwright

live = '--live' in sys.argv
assets = {'/images/tablica/live-2026-12-20-pozioma.svg','/images/tablica/live-2026-12-20-pionowa.svg','/js/cc-radio-catalog.js','/data/cc-channels.json','/data/wizytowki-katalog.json','/data/tablica-katalog.json','/Tablica','/data/tablica-feed.json','/js/cc-ramowka.js','/api/milion/count',
          '/data/werset_dnia_365_bcc.json','/fundacja/data/zbiorka.json','/data/tablica-ranking.json',
          '/data/shorts/shorts_feed.json','/css/cc-mobile-edge.css','/js/tablica-full-features.js'}
def route(r):
    url = urlparse(r.request.url)
    path = url.path
    if url.hostname != 'polskieradio.cc' or (path not in assets and not path.startswith(('/css/tablica-','/js/tablica-'))):
        return r.abort()
    if live:
        return r.continue_()
    if path == '/api/milion/count':
        return r.fulfill(json={'success':True,'source':'d1','count':549})
    file = Path('Tablica.html' if path=='/Tablica' else path[1:])
    if not file.is_file():
        return r.abort()
    r.fulfill(path=file)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=browser.new_page(viewport={'width':1440,'height':940},ignore_https_errors=True)
    p.route('**/*',route)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto('https://polskieradio.cc/Tablica',wait_until='networkidle')
    p.set_default_timeout(6000)
    print('Errors',errors,flush=True)
    assert p.locator('.hub-menu>details').count()==7
    assert p.locator('.hub-card').count()==14
    assert p.locator('.rail>.hub-card').count()==6
    assert p.locator('.hub-verse blockquote').inner_text()
    assert 'Biblia Christian Culture' in p.locator('.hub-verse small').inner_text()
    url = p.locator('.hub-verse a').get_attribute('href')
    assert url.startswith('/biblia-christian-culture/') and '#w' in url
    assert p.locator('.hub-menu a[data-bcc-daily]').get_attribute('href') == url
    p.evaluate("navigator.share = payload => { window.sharedVerse = payload }")
    p.locator('.hub-verse button').click()
    shared = p.evaluate('window.sharedVerse')
    assert shared['url'].endswith(url) and 'Biblia Christian Culture' in shared['text']
    assert p.locator('.hub-verse blockquote').inner_text() in shared['text']
    assert p.locator('.hub-tv .hub-time').inner_text()
    assert p.locator('.hub-fund progress').count()==1
    print(p.locator('.hub-verse h3').inner_text(),p.locator('.hub-total').text_content(),p.locator('.hub-tv p').first.inner_text())
    p.locator('.hub-more>summary').click()
    assert p.locator('.hub-rest .hub-card:visible').count()==8
    for theme in ['light','dark']:
        p.evaluate("t=>document.documentElement.dataset.theme=t",theme)
        for width in [1440,1181,1024,901,768,390,320]:
            p.set_viewport_size(dict(width=width,height=820))
            p.wait_for_timeout(140)
            assert p.evaluate('document.documentElement.scrollWidth')<=width,(theme,width)
            if width<=900:
                assert p.locator('.bottomnav>*').count()==5
                assert p.locator('.bottomnav').is_visible()
                assert p.locator('#feed>.hub-help').is_visible()
                assert p.evaluate('miniplayer.getBoundingClientRect().bottom<=document.querySelector(".bottomnav").getBoundingClientRect().top')
                p.locator('.bottomnav button').last.click()
            elif width<=1180:
                p.locator('.hub-open').click()
            assert p.locator('.hub-menu').is_visible()
            # Measure text itself, since a flex item can contain multiple lines.
            broken = p.evaluate("""() => {
                const labels = [...document.querySelectorAll('.hub-menu summary span, .hub-actions > *')];
                if (labels.length !== 9) throw Error('Missing panel labels');
                return labels.filter(el => {
                    const range = document.createRange();
                    range.selectNodeContents(el);
                    return range.getClientRects().length !== 1 || el.scrollWidth > el.clientWidth + 1
                        || el.parentElement.scrollWidth > el.parentElement.clientWidth + 1;
                }).map(el => el.textContent);
            }""")
            assert not broken, (theme, width, broken)
            if width<=1180:
                assert p.locator('.hub-drawer a[href="/profil"]').count()==1
                p.keyboard.press('Escape')
            print(theme,width,'OK',flush=True)
    p.locator('.hub-help summary').click()
    assert 'redakcji' in p.locator('.hub-help details').inner_text()
    p.locator('.bottomnav button').last.click()
    p.locator('.hub-quick button').click()
    assert not p.locator('dialog.hub-drawer').is_visible()
    assert p.evaluate("window.dataLayer.some(x=>x[1]==='cc_hub_click')")
    assert not p.evaluate("JSON.stringify(window.dataLayer).includes('kontakt@')")
    markup = p.evaluate("""() => postCopy({
        body:['Witaj!', 'Dobra wiadomość', '* Pierwszy', '* Drugi', '👉 Link: https://example.org/cel', '<img src=x>'].join(String.fromCharCode(10)),
        postTitle:'Dobra wiadomość'
    }, true)""")
    p.evaluate("""html => {
        const fixture = document.createElement('div');
        fixture.id = 'post-format-test';
        fixture.innerHTML = html;
        document.body.append(fixture);
    }""", markup)
    fixture = p.locator('#post-format-test')
    assert fixture.locator('li').count()==2
    assert fixture.locator('.post-lead').inner_text()=='Dobra wiadomość'
    assert fixture.locator('a').get_attribute('href')=='https://example.org/cel'
    assert fixture.locator('img').count()==0
    for width in [320,390,1440]:
        p.set_viewport_size(dict(width=width,height=820))
        for index in range(4):
            p.locator('.ds-tabs button').nth(index).click()
            assert p.locator('.ds-rail .ds-item').count()>0
            p.locator('.ds-all').click()
            assert p.locator('.cc-index[open]').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
            size=p.locator('.ds-list .ds-item').count()
            assert size>=[8,37,26,138][index], (index,size)
            if index==2:
                p.locator('.ds-tools input').fill('osobowosc')
                assert p.locator('.ds-list [href="/lumina.osobowoscplus"]').count()==1
            if index==3:
                p.locator('.ds-tools input').fill('hip hop')
                assert p.locator('.ds-list a[href*="youtube.com"]').count()>0
            p.locator('.cc-index[open] .ds-top button').click()
        p.locator('.ds-tabs button').first.click()
        p.locator('.ds-rail a').nth(1).click()
        assert 'station=global&' in p.locator('.ds-viewer iframe').get_attribute('src')
        p.locator('.ds-viewer button').click()
        p.wait_for_selector('.ds-viewer iframe',state='detached')
    print('Katalog OK')
    # A portrait slide must not stretch a landscape broadcast.
    p.evaluate("""() => {
        const sample = {id:'ratio-live',cat:'live',sourceCategory:'live',badgeVariant:'live',
            media:{img:'/images/tablica/live-2026-12-20-pozioma.svg',
                   gallery:[{img:'/images/tablica/live-2026-12-20-pionowa.svg'}]}};
        document.querySelector('#posts').insertAdjacentHTML('afterbegin',postHTML(sample,0));
    }""")
    sample=p.locator('#ratio-live .media')
    sample.scroll_into_view_if_needed()
    sample.evaluate('el=>Promise.all([...el.querySelectorAll("img")].map(img=>{img.loading="eager";return img.decode()}))')
    for w in [320,390,768,1440,1920]:
        p.set_viewport_size(dict(width=w,height=940))
        dims=sample.evaluate("""el=>[el,...el.querySelectorAll('.media-gallery,img')].map(e=>[e.clientWidth,e.clientHeight])""")
        assert len(dims)==4 and all(x>0 and abs(x*9/16-y)<=1 for x,y in dims), (w,dims)
    print('LIVE 16:9 OK')
    assert not errors,errors
    browser.close()
