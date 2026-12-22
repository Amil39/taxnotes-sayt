"""AZ səhifələrdən /en/ və /ru/ versiyalarını yaradır və AZ səhifələrdə dil keçidlərini yeniləyir.
İstifadə: python3 tools/make_lang.py"""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from bs4 import BeautifulSoup, NavigableString, Comment
from i18n_en import T as T_EN
from i18n_ru import T as T_RU

import pathlib
ROOT = str(pathlib.Path(__file__).resolve().parent.parent / 'site')
BASE = 'https://taxnotes.az/'
# Yalnız AZ olan səhifələr (dil düyməsi EN/RU Check-Up səhifəsinə aparır)
# səhifə -> EN/RU dil düyməsinin apardığı səhifə
AZ_ONLY_MAP = {'risk-testi.html': 'checkup.html', 'shv-tehlili.html': 'xidmetler.html'}
AZ_ONLY_CU = tuple(AZ_ONLY_MAP)
PAGES = ['index.html', 'xidmetler.html', 'checkup.html', 'paketler.html', 'haqqimizda.html',
         'suallar.html', 'elaqe.html', 'vergi-teqvimi.html', 'lugat.html', 'kecidler.html', 'mexfilik.html']
LANGS = ['en', 'ru']
NAMES = {'en': 'EN', 'ru': 'RU'}
LOCALE = {'en': 'en_US', 'ru': 'ru_RU'}
LABEL = {'az': 'Dil seçimi', 'en': 'Language', 'ru': 'Язык'}
EXTRA = {"Ana səhifə": "Home", "TaxNotes.az MMC": "TaxNotes.az LLC",
         "Mühasibat və vergi uçotu, bəyannamələr, vergi mübahisələri, Vergi Check-Up və hüquqi xidmətlər.":
         "Bookkeeping and tax accounting, tax returns, tax disputes, Tax Check-Up and legal services.",
         "5-ci məhəllə, ev 19/10, Azərbaycan prospekti, m.2": "Azerbaijan Avenue, block 5, building 19/10, apt. 2",
         "Sumqayıt": "Sumgayit"}
EXTRA_RU = {"Ana səhifə": "Главная", "TaxNotes.az MMC": "ООО TaxNotes.az",
         "Mühasibat və vergi uçotu, bəyannamələr, vergi mübahisələri, Vergi Check-Up və hüquqi xidmətlər.":
         "Бухгалтерский и налоговый учёт, декларации, налоговые споры, Tax Check-Up и юридические услуги.",
         "5-ci məhəllə, ev 19/10, Azərbaycan prospekti, m.2": "проспект Азербайджан, 5-й квартал, д. 19/10, кв. 2",
         "Sumqayıt": "Сумгайыт"}
DICTS = {'en': dict(T_EN, **EXTRA), 'ru': dict(T_RU, **EXTRA_RU)}
TT = DICTS['en']
AZCH = re.compile('[əğıüöşçƏĞİÜÖŞÇ]')
missing = set()


def az_url(p):  return BASE if p == 'index.html' else BASE + p
def l_url(p, L):  return BASE + L + '/' if p == 'index.html' else BASE + L + '/' + p


def tr(s):
    st = s.strip()
    if not st:
        return s
    if st in TT:
        out = TT[st]
        lead = '' if out[:1] in '.,;:' else s[:len(s) - len(s.lstrip())]
        return lead + out + s[len(s.rstrip()):]
    if AZCH.search(st):
        missing.add((CUR, st))
    return s


def tr_json(o, page):
    if isinstance(o, dict):
        return {k: tr_json(v, page) for k, v in o.items()}
    if isinstance(o, list):
        return [tr_json(v, page) for v in o]
    if isinstance(o, str):
        if o.startswith(BASE):
            rest = o[len(BASE):]
            if rest == '' : return BASE + CUR + '/'
            if rest in PAGES: return BASE + CUR + '/' + rest
            return o
        return TT.get(o, o) if o not in ('AZ',) else o
    return o


def lang_switch(soup, page, cur):
    """cur = 'az' | 'en' | 'ru'. Hər səhifədə AZ | EN | RU düymələri."""
    for box in soup.select('.lang'):
        box['aria-label'] = LABEL[cur]
        box.clear()
        for L in ['az'] + LANGS:
            if cur == 'az':
                href = page if L == 'az' else (L + '/' if page in ('index.html', 'kalkulyator.html') else (L + '/' + AZ_ONLY_MAP[page] if page in AZ_ONLY_CU else L + '/' + page))
            else:
                up = '../' if page == 'index.html' else '../' + page
                href = up if L == 'az' else (('./' if page == 'index.html' else page) if L == cur else ('../' + L + '/' + ('' if page == 'index.html' else page)))
            a = soup.new_tag('a', href=href, lang=L)
            a.string = L.upper()
            if L == cur: a['aria-current'] = 'true'
            else: a['hreflang'] = L
            box.append(a)


def set_alternates(soup, page, cur):
    head = soup.head
    for l in head.find_all('link', rel='alternate'):
        if l.get('type') != 'application/rss+xml': l.decompose()
    canon = head.find('link', rel='canonical')
    alts = [('az', az_url(page))] + [(L, l_url(page, L)) for L in LANGS] + [('x-default', az_url(page))]
    for hl, href in alts:
        tag = soup.new_tag('link', rel='alternate', hreflang=hl, href=href)
        canon.insert_before(tag); canon.insert_before('\n')
    canon['href'] = az_url(page) if cur == 'az' else l_url(page, cur)
    og = head.find('meta', property='og:url')
    if og: og['content'] = canon['href']


def build_lang(page, L):
    global TT, CUR
    TT, CUR = DICTS[L], L
    html = open(os.path.join(ROOT, page), encoding='utf-8').read()
    soup = BeautifulSoup(html, 'html.parser')
    soup.html['lang'] = L
    for a in soup.find_all('a', href='xeberler/'):
        a.decompose()  # xəbərlər bölməsi yalnız azərbaycanca
    for c in soup.find_all(string=lambda t: isinstance(t, Comment) and 'XEBER-START' in t):
        sec = c.find_next('section')
        if sec and 'xb-t' in str(sec.get('aria-labelledby', '')): sec.decompose()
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
    if og: og['content'] = LOCALE[L]
    # yollar
    for el in soup.find_all(['a', 'link', 'img', 'script', 'source']):
        for at in ('href', 'src'):
            v = el.get(at)
            if not v or re.match(r'^(https?:|mailto:|tel:|#|data:|//)', v): continue
            if v.startswith('assets/'): el[at] = '../' + v
            elif v.split('#')[0] in ('kalkulyator.html',) + AZ_ONLY_CU: el[at] = '../' + v
            elif v.split('#')[0] == 'en.html': el[at] = 'index.html'
    # kalkulyator linkinə qeyd: yalnız AZ
    for a in soup.find_all('a', href=re.compile(r'^\.\./(kalkulyator|risk-testi|shv-tehlili)')):
        a['hreflang'] = 'az'
    # JSON-LD
    for s in soup.find_all('script', type='application/ld+json'):
        data = json.loads(s.string)
        s.string = '\n' + json.dumps(tr_json(data, page), ensure_ascii=False, indent=2) + '\n'
    set_alternates(soup, page, L)
    lang_switch(soup, page, L)
    os.makedirs(os.path.join(ROOT, L), exist_ok=True)
    out = str(soup)
    if not out.lower().startswith('<!doctype'): out = '<!doctype html>\n' + out
    open(os.path.join(ROOT, L, page), 'w', encoding='utf-8').write(out)


def fix_az(page):
    p = os.path.join(ROOT, page)
    soup = BeautifulSoup(open(p, encoding='utf-8').read(), 'html.parser')
    if page not in ('kalkulyator.html',) + AZ_ONLY_CU:
        set_alternates(soup, page, 'az')
    else:
        for l in soup.head.find_all('link', rel='alternate'): l.decompose()
    lang_switch(soup, page, 'az')
    for a in soup.find_all('a', href='en.html'):
        a['href'] = 'en/'
    out = str(soup)
    if not out.lower().startswith('<!doctype'): out = '<!doctype html>\n' + out
    open(p, 'w', encoding='utf-8').write(out)


CUR = 'en'
for L in LANGS:
    for pg in PAGES:
        build_lang(pg, L)
for pg in PAGES + ['kalkulyator.html'] + list(AZ_ONLY_CU):
    fix_az(pg)
print('missing:', len(missing))
import json as _j
_j.dump(sorted(missing), open('/tmp/missing.json', 'w'), ensure_ascii=False, indent=0)
for m in sorted(missing): print(' -', m[0], m[1][:150])


# Sayt xəritəsi: AZ/EN/RU səhifələr (xəbərləri xeber_gen.py əlavə edir)
def write_sitemap():
    import datetime, subprocess
    today = datetime.date.today().isoformat()
    rows = []
    for pg in PAGES:
        alts = ''.join(f'\n    <xhtml:link rel="alternate" hreflang="{h}" href="{u}"/>'
                       for h, u in [('az', az_url(pg))] + [(L, l_url(pg, L)) for L in LANGS])
        for u in [az_url(pg)] + [l_url(pg, L) for L in LANGS]:
            rows.append(f'  <url><loc>{u}</loc><lastmod>{today}</lastmod>{alts}\n  </url>')
    for pg in ['kalkulyator.html'] + list(AZ_ONLY_CU):
        rows.append(f'  <url><loc>{BASE}{pg}</loc><lastmod>{today}</lastmod></url>')
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
        + '\n'.join(rows) + '\n</urlset>\n')
    subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'xeber_gen.py')], check=True)


write_sitemap()
