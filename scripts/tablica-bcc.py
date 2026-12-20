"""Generate the daily reader from published BCC chapters. Run from repository root."""
import json, re, html
from pathlib import Path

root = Path('biblia-christian-culture')
slugs = dict(zip(
    'GEN PSA ISA MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT HEB JAS 1PE 2PE 1JN JUD REV'.split(),
    '1-mojzeszowa psalmy ksiega-izajasza mateusza marka lukasza jana dzieje-apostolskie rzymian 1-koryntian 2-koryntian galatow efezjan filipian kolosan 1-tesaloniczan 2-tesaloniczan 1-tymoteusza 2-tymoteusza tytusa hebrajczykow jakuba 1-piotra 2-piotra 1-jana judy objawienie'.split(),strict=True))

def passage(book, chapter, numbers):
    if book not in slugs:
        return
    folder = root / slugs[book] / str(chapter)
    src = folder / 'tekst/index.html'
    if not src.exists():
        return
    page = src.read_text()
    name = re.search(r'<title>(.*?) (?:—|\|)', page)[1]
    verses = dict(re.findall(r'<span id="w(\d+)"><sup>\d+</sup>\s*(.*?)</span>',page,re.S))
    if not all(str(n) in verses for n in numbers):
        return
    text = ' '.join(html.unescape(re.sub('<[^>]+>', '', verses[str(n)])).strip() for n in numbers)
    assert text, src
    ref = f'{name} {chapter}:{numbers[0]}'
    if len(numbers)>1:
        if numbers!=list(range(numbers[0],numbers[-1]+1)): return
        ref += f'–{numbers[-1]}'
    assert f'id="w{numbers[0]}"' in (folder/'index.html').read_text()
    return dict(pending='Status recenzji: pending' in page,reference=ref,text=text,url=f'/{folder}/#w{numbers[0]}')

# Use only the reading calendar's addresses. All wording comes from BCC.
plan=json.loads(Path('data/werset_dnia_365_ubg.json').read_text())['verses']
days=[]
for row in plan:
    key=row['bookCode'],row['chapter'],row['verses']
    item=passage(*key)
    if not item and key==('HAB',2,[4]):
        item=passage('ROM',1,[17])
    days.append(item)
pool=list({v['url']:v for v in days if v and 55<=len(v['text'])<=240 and v['text'][-1] in '.!?”'}.values())
print('Alternate readings:', days.count(None))
for i,v in enumerate(days):
    if not v:
        nearby=days[max(0,i-24):i+25]+(days[:24] if i>340 else [])
        days[i]=next(pool[(i+j)%len(pool)] for j in range(len(pool)) if pool[(i+j)%len(pool)] not in nearby)
assert len(days)==365 and all(days)
Path('data/werset_dnia_365_bcc.json').write_text(json.dumps(dict(edition='Biblia Christian Culture',verses=days),ensure_ascii=False,indent=2)+'\n')
