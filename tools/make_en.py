"""AZ səhifələrdən /en/ ingilis versiyalarını yaradır və AZ səhifələrdə dil keçidlərini yeniləyir."""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from bs4 import BeautifulSoup, NavigableString, Comment
from i18n_en import T

import pathlib
ROOT = str(pathlib.Path(__file__).resolve().parent.parent / 'site')
BASE = 'https://taxnotes.az/'
PAGES = ['index.html', 'xidmetler.html', 'checkup.html', 'paketler.html', 'haqqimizda.html',
         'suallar.html', 'elaqe.html', 'vergi-teqvimi.html', 'lugat.html', 'kecidler.html']
EXTRA = {"Ana səhifə": "Home", "TaxNotes.az MMC": "TaxNotes.az LLC",
         "Mühasibat və vergi uçotu, bəyannamələr, vergi mübahisələri, Vergi Check-Up və hüquqi xidmətlər.":
         "Bookkeeping and tax accounting, tax returns, tax disputes, Tax Check-Up and legal services.",
         "5-ci məhəllə, ev 19/10, Azərbaycan prospekti, m.2": "Azerbaijan Avenue, block 5, building 19/10, apt. 2",
         "Sumqayıt": "Sumgayit"}
TT = dict(T); TT.update(EXTRA)
AZCH = re.compile('[əğıüöşçƏĞİÜÖŞÇ]')
missing = set()


def az_url(p):  return BASE if p == 'index.html' else BASE + p
def en_url(p):  return BASE + 'en/' if p == 'index.html' else BASE + 'en/' + p


def tr(s):
    st = s.strip()
    if not st:
        return s
    if st in TT:
        out = TT[st]
        lead = '' if out[:1] in '.,;:' else s[:len(s) - len(s.lstrip())]
        return lead + out + s[len(s.rstrip()):]
    if AZCH.search(st):
        missing.add(st)
    return s


def tr_json(o, page):
    if isinstance(o, dict):
        return {k: tr_json(v, page) for k, v in o.items()}
    if isinstance(o, list):
        return [tr_json(v, page) for v in o]
    if isinstance(o, str):
        if o.startswith(BASE):
            rest = o[len(BASE):]
            if rest == '' : return BASE + 'en/'
            if rest in PAGES: return BASE + 'en/' + rest
            return o
        return TT.get(o, o) if o not in ('AZ',) else o
    return o


def lang_switch(soup, page, en):
    for box in soup.select('.lang'):
        box['aria-label'] = 'Language' if en else 'Dil seçimi'
        a_az, a_en = box.find_all('a')[:2]
        if en:
            a_az['href'] = '../' if page == 'index.html' else '../' + page
            a_en['href'] = page if page != 'index.html' else './'
            a_az.attrs.pop('aria-current', None); a_az['hreflang'] = 'az'
            a_en['aria-current'] = 'true'; a_en.attrs.pop('hreflang', None)
        else:
            a_en['href'] = 'en/' if page in ('index.html', 'kalkulyator.html') else 'en/' + page
            a_az['href'] = page
            a_az['aria-current'] = 'true'; a_en['hreflang'] = 'en'


def set_alternates(soup, page, en):
    head = soup.head
    for l in head.find_all('link', rel='alternate'):
        l.decompose()
    canon = head.find('link', rel='canonical')
    for hl, href in (('az', az_url(page)), ('en', en_url(page)), ('x-default', az_url(page))):
        tag = soup.new_tag('link', rel='alternate', hreflang=hl, href=href)
        canon.insert_before(tag); canon.insert_before('\n')
    canon['href'] = en_url(page) if en else az_url(page)
    og = head.find('meta', property='og:url')
    if og: og['content'] = canon['href']


def build_en(page):
    html = open(os.path.join(ROOT, page), encoding='utf-8').read()
    soup = BeautifulSoup(html, 'html.parser')
    soup.html['lang'] = 'en'
    for a in soup.find_all('a', href='xeberler/'):
        a.decompose()  # xəbərlər bölməsi yalnız azərbaycanca
    # mətn düyünləri
    for node in list(soup.find_all(string=True)):
        if isinstance(node, Comment) or node.parent.name in ('script', 'style'):
            continue
        new = tr(str(node))
        if new != str(node):
            node.replace_with(NavigableString(new))
    # atributlar
    for el in soup.find_all(True):
        for at in ('alt', 'aria-label', 'placeholder', 'title', 'data-tip'):
            if el.has_attr(at): el[at] = tr(el[at])
        if el.name == 'meta' and el.has_attr('content') and (el.get('name') == 'description' or str(el.get('property', '')).startswith('og:')):
            el['content'] = tr(el['content'])
        if el.name == 'option' and el.has_attr('value'):
            el['value'] = tr(el['value'])
    og = soup.find('meta', property='og:locale')
    if og: og['content'] = 'en_US'
    # yollar
    for el in soup.find_all(['a', 'link', 'img', 'script', 'source']):
        for at in ('href', 'src'):
            v = el.get(at)
            if not v or re.match(r'^(https?:|mailto:|tel:|#|data:|//)', v): continue
            if v.startswith('assets/'): el[at] = '../' + v
            elif v.split('#')[0] == 'kalkulyator.html': el[at] = '../' + v
            elif v.split('#')[0] == 'en.html': el[at] = 'index.html'
    # kalkulyator linkinə qeyd: yalnız AZ
    for a in soup.find_all('a', href=re.compile(r'^\.\./kalkulyator')):
        a['hreflang'] = 'az'
    # JSON-LD
    for s in soup.find_all('script', type='application/ld+json'):
        data = json.loads(s.string)
        s.string = '\n' + json.dumps(tr_json(data, page), ensure_ascii=False, indent=2) + '\n'
    set_alternates(soup, page, True)
    lang_switch(soup, page, True)
    os.makedirs(os.path.join(ROOT, 'en'), exist_ok=True)
    out = str(soup)
    if not out.lower().startswith('<!doctype'): out = '<!doctype html>\n' + out
    open(os.path.join(ROOT, 'en', page), 'w', encoding='utf-8').write(out)


def fix_az(page):
    p = os.path.join(ROOT, page)
    soup = BeautifulSoup(open(p, encoding='utf-8').read(), 'html.parser')
    if page != 'kalkulyator.html':
        set_alternates(soup, page, False)
    else:
        for l in soup.head.find_all('link', rel='alternate'): l.decompose()
    lang_switch(soup, page, False)
    for a in soup.find_all('a', href='en.html'):
        a['href'] = 'en/'
    out = str(soup)
    if not out.lower().startswith('<!doctype'): out = '<!doctype html>\n' + out
    open(p, 'w', encoding='utf-8').write(out)


for pg in PAGES:
    build_en(pg)
for pg in PAGES + ['kalkulyator.html']:
    fix_az(pg)
print('missing:', len(missing))
for m in sorted(missing): print(' -', m[:160])
