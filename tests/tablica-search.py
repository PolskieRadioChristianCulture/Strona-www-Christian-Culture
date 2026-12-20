from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':375,'height':750},ignore_https_errors=True)
 p.set_default_timeout(5000)
 p.on('pageerror',lambda e: print('ERR',str(e)[:100]))
 def route(r):
  path=urlparse(r.request.url).path
  if path=='/Tablica' and not sys.argv[1:]:
   return r.fulfill(body=Path('Tablica.html').read_text().replace('</body>','<script defer src="/components/cc-omni-search.js"></script></body>'),content_type='text/html')
  if path in ['/Tablica','/data/tablica-feed.json','/data/shorts/shorts_feed.json','/components/cc-omni-search.js','/szukaj/catalog.json','/css/tablica-start.css','/js/tablica-start.js','/js/tablica-dates.js','/css/tablica-search.css','/js/tablica-search.js','/js/tablica-full-features.js','/css/cc-mobile-edge.css']:
   if sys.argv[1:]:return r.continue_()
   return r.fulfill(path=path[1:])
  r.abort()
 p.route('**/*',route)
 p.goto('https://polskieradio.cc/Tablica',wait_until='networkidle')
 p.locator('#searchBtn').click()
 field=p.locator('#searchInput')
 panel=p.locator('#boardResults')
 def search(q,scope):
  field.fill(q)
  p.wait_for_timeout(450)
  panel.get_by_role('button',name=scope,exact=True).click()
  assert panel.locator(':scope > button,:scope > a:not(.more)').count(), (q,scope,panel.inner_text())
  print(q,scope,'OK')
 search('nadzieja','Wszystko')
 assert p.evaluate('document.body.scrollWidth')<=375
 search('J 3,16','Biblia')
 assert 'book=JHN&chapter=3&verse=16' in panel.locator('a').first.get_attribute('href')
 search('swiadectwo','Rolki')
 assert '/rolki#' in panel.locator('a').first.get_attribute('href')
 search('Cezary','Ludzie')
 search('radio','Muzyka')
 search('kino','Filmy')
 search('swiadectwo','Tablica')
 panel.locator(':scope > button').first.click()
 assert not panel.is_visible()
 assert p.locator('#post-swiadectwo').is_visible()
 field.click()
 panel.get_by_text('Wyczyść historię').click()
 assert p.evaluate('CCOmniSearch.getRecentSearches().length')==0
 p.set_viewport_size(dict(width=1440,height=900))
 p.evaluate("document.documentElement.dataset.theme='light'")
 search('nadzieja','Wszystko')
 field.press('Enter')
 p.wait_for_selector('#ccOmniOverlay.cc-open')
 assert p.locator('#ccOmniInput').input_value()=='nadzieja'
 print('Central search OK')
 if not sys.argv[1:]:
  p.route('**/components/cc-omni-search.js*',lambda r:r.abort())
  p.reload(wait_until='networkidle')
  p.locator('#searchBtn').click()
  search('swiadectwo','Tablica')
  assert 'niedostępny' in panel.inner_text()
  p.route('**/Tablica',lambda r:r.fulfill(body=Path('Tablica.html').read_text().replace('data-enabled="on"','data-enabled="off"'),content_type='text/html'))
  p.reload(wait_until='networkidle')
  p.locator('#searchBtn').click()
  field.fill('xyz_no_match')
  assert not panel.count() and not p.locator('#posts article:visible').count()
  print('Fallback and rollback OK')
 b.close()
