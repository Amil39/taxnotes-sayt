"""İqtisadi xəbərlər bölməsini xeberler/xeberler.json faylından yaradır.
İstifadə: python3 xeber_gen.py <sayt_qovluğu>
"""
import json, os, re, sys, html
from bs4 import BeautifulSoup

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site')
BASE = 'https://taxnotes.az/'
AYLAR = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr']
KAT = {'az': 'Azərbaycan iqtisadiyyatı', 'vergi': 'Vergi yenilikləri', 'dunya': 'Dünya iqtisadiyyatı', 'dunya-vergi': 'Dünyada vergi'}
E = html.escape


def tarix(t):
    y, m, d = t.split('-')
    return f'{int(d)} {AYLAR[int(m) - 1]} {y}'


def chrome():
    """Ana səhifədən başlıq və footer götürür, yolları bir səviyyə yuxarı çevirir."""
    soup = BeautifulSoup(open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read(), 'html.parser')
    head_bits = []
    for el in soup.head.find_all(['script', 'link']):
        if el.name == 'script' and el.get('type') == 'application/ld+json':
            continue
        if el.name == 'link' and (el.get('rel') in (['canonical'], ['alternate'])):
            continue
        head_bits.append(el)
    parts = [soup.find('a', class_='skip'), soup.header, soup.footer]
    for p in parts + head_bits:
        for el in [p] + p.find_all(True):
            for at in ('href', 'src'):
                v = el.get(at)
                if v and not re.match(r'^(https?:|mailto:|tel:|#|data:|//)', v):
                    el[at] = '../' if v == 'index.html' else '../' + v
    # dil düyməsi: EN → ingilis ana səhifəsi, AZ → bu bölmə
    for a in soup.header.select('.lang a'):
        if a.get('lang') == 'az': a['href'] = './'
        else: a['href'] = '../' + a.get('lang', 'en') + '/'
    for a in soup.header.find_all('a', href='../xeberler/'):
        a['aria-current'] = 'page'
    return ''.join(str(x) + '\n' for x in head_bits), str(parts[0]), str(parts[1]), str(parts[2])


def page(title, desc, canon, og_img, ld, body, extra_head=''):
    head, skip, header, footer = CH
    return f'''<!doctype html>
<html lang="az">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}"/>
<meta name="theme-color" content="#1F4A38"/>
<meta property="og:type" content="{'article' if og_img else 'website'}"/>
<meta property="og:locale" content="az_AZ"/>
<meta property="og:title" content="{E(title)}"/>
<meta property="og:description" content="{E(desc)}"/>
<meta property="og:image" content="{og_img or BASE + 'assets/og-image.png'}"/>
<meta property="og:url" content="{canon}"/>
<link rel="canonical" href="{canon}"/>
<link rel="alternate" type="application/rss+xml" title="TaxNotes.az — İqtisadi xəbərlər" href="{BASE}xeberler/rss.xml"/>
{head}{extra_head}<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=1)}
</script>
</head>
<body>
{skip}
{header}
<main id="esas">
{body}
</main>
{footer}
<script src="../assets/main.js"></script>
<script src="../assets/xeber.js"></script>
</body>
</html>
'''


def img_src(n):
    """Foto varsa onun ünvanı, yoxdursa kateqoriya illüstrasiyası."""
    sk = n['sekil']
    return sk['url'] if sk.get('url') else '../assets/xeber/' + sk.get('fayl', n['kateqoriya'] + '.svg')


def img_fallback(n):
    return f"this.onerror=null;this.src='../assets/xeber/{n['kateqoriya']}.svg'"


def img_caption(n):
    sk = n['sekil']
    if sk.get('url'):
        who = E(sk.get('muellif', ''))
        lic = E(sk.get('lisenziya', ''))
        page = sk.get('sehife')
        txt = f'Foto: {who}' + (f' ({lic})' if lic else '')
        return f'<a href="{E(page)}" target="_blank" rel="noopener nofollow">{txt}</a>' if page else txt
    return 'Şəkil: ' + E(sk.get('muellif', 'TaxNotes.az illüstrasiyası'))


def card(n):
    return (f'<a class="xb-card" href="{n["slug"]}.html" data-kat="{n["kateqoriya"]}">'
            f'<img src="{E(img_src(n))}" alt="" width="600" height="315" loading="lazy" onerror="{img_fallback(n)}"/>'
            f'<span class="xb-meta"><span class="xb-kat">{KAT[n["kateqoriya"]]}</span><time datetime="{n["tarix"]}">{tarix(n["tarix"])}</time></span>'
            f'<h2>{E(n["basliq"])}</h2><p>{E(n["qisa"])}</p></a>')


def serhler_html(n):
    if not n.get('serhler'):
        return '<p class="xb-empty">Hələ şərh yoxdur. İlk şərhi siz yazın.</p>'
    out = ''
    for c in n['serhler']:
        out += f'<li><p class="xb-c-head"><strong>{E(c["ad"])}</strong> · <time datetime="{c["tarix"]}">{tarix(c["tarix"])}</time></p><p>{E(c["metn"])}</p>'
        if c.get('cavab'):
            out += f'<div class="xb-reply"><strong>TaxNotes.az:</strong> {E(c["cavab"])}</div>'
        out += '</li>'
    return f'<ol class="xb-comments">{out}</ol>'


def article(n, rel):
    url = f'{BASE}xeberler/{n["slug"]}.html'
    img_png = n['sekil']['url'] if n['sekil'].get('url') else f'{BASE}assets/xeber/{n["sekil"].get("fayl", n["kateqoriya"] + ".svg").rsplit(".", 1)[0]}.png'
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "NewsArticle", "headline": n['basliq'], "datePublished": n['tarix'], "inLanguage": "az",
         "image": img_png, "description": n['qisa'], "mainEntityOfPage": url,
         "author": {"@type": "Organization", "name": "TaxNotes.az"},
         "publisher": {"@type": "Organization", "name": "TaxNotes.az MMC", "logo": {"@type": "ImageObject", "url": BASE + "assets/logo.png"}},
         "isBasedOn": n['menbe']['url']},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Ana səhifə", "item": BASE},
            {"@type": "ListItem", "position": 2, "name": "İqtisadi xəbərlər", "item": BASE + "xeberler/"},
            {"@type": "ListItem", "position": 3, "name": n['basliq'], "item": url}]}]}
    paras = ''.join(f'<p>{E(p)}</p>' for p in n['metn'])
    rel_html = ''.join(card(r) for r in rel)
    body = f'''<article class="sec xb-article">
<div class="wrap xb-wrap">
<nav class="xb-crumbs" aria-label="Naviqasiya"><a href="./">İqtisadi xəbərlər</a> › <span>{KAT[n["kateqoriya"]]}</span></nav>
<p class="xb-meta"><span class="xb-kat">{KAT[n["kateqoriya"]]}</span><time datetime="{n["tarix"]}">{tarix(n["tarix"])}</time></p>
<h1>{E(n["basliq"])}</h1>
<p class="xb-lead">{E(n["qisa"])}</p>
<figure class="xb-fig"><img src="{E(img_src(n))}" alt="{E(n["sekil"].get("alt") or KAT[n["kateqoriya"]] + " — illüstrasiya")}" width="1200" height="630" onerror="{img_fallback(n)}"/><figcaption>{img_caption(n)}</figcaption></figure>
<div class="xb-body">{paras}</div>
<aside class="xb-take" aria-label="TaxNotes.az şərhi"><p class="xb-take-h">TaxNotes.az şərhi</p><p>{E(n["serh"])}</p><a class="btn btn-primary" href="../elaqe.html">Sualınız var? Bizə yazın</a></aside>
<p class="xb-source">Mənbə: <a href="{E(n["menbe"]["url"])}" target="_blank" rel="noopener nofollow">{E(n["menbe"]["ad"])} ↗</a></p>
<section class="xb-discuss" aria-labelledby="sh-{n["slug"][:20]}">
<h2 id="sh-{n["slug"][:20]}">Şərhlər</h2>
{serhler_html(n)}
<form class="xb-form" name="xeber-serh" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="./tesekkur.html">
<input type="hidden" name="form-name" value="xeber-serh"/>
<input type="hidden" name="xeber" value="{n["slug"]}"/>
<p class="hp" hidden><label>Bunu doldurmayın: <input name="bot-field"/></label></p>
<label class="fld">Adınız <input name="ad" required maxlength="60" autocomplete="name"/></label>
<label class="fld">Şərhiniz <textarea name="serh" required maxlength="1000" rows="4"></textarea></label>
<p class="xb-note">Şərhlər moderasiyadan sonra dərc olunur. Telefon nömrəsi və ya şəxsi məlumat yazmayın. <a href="../mexfilik.html">Məxfilik siyasəti</a></p>
<button class="btn btn-primary" type="submit">Şərhi göndərin</button>
<p class="xb-status" role="status" hidden></p>
</form>
</section>
</div>
</article>
<section class="sec sand xb-more"><div class="wrap"><h2>Digər xəbərlər</h2><div class="xb-grid">{rel_html}</div><p><a href="./">Bütün xəbərlər →</a></p></div></section>'''
    return page(f'{n["basliq"]} | TaxNotes.az', n['qisa'], url, img_png, ld, body)


def listing(news):
    chips = '<button type="button" class="tq-chip" data-k="" aria-pressed="true">Hamısı</button>' + ''.join(
        f'<button type="button" class="tq-chip" data-k="{k}" aria-pressed="false">{v}</button>' for k, v in KAT.items())
    cards = ''.join(card(n) for n in news)
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": "İqtisadi xəbərlər", "url": BASE + "xeberler/",
          "inLanguage": "az", "publisher": {"@type": "Organization", "name": "TaxNotes.az MMC"}}
    body = f'''<section class="dark hero page-hero"><div class="wrap"><div class="hero-text">
<p class="kick">TaxNotes.az</p><h1>İqtisadi xəbərlər</h1>
<p class="desc">Azərbaycan və dünya iqtisadiyyatı, vergi yenilikləri. Hər xəbərin sonunda mütəxəssislərimizin qısa şərhi var.</p>
</div></div></section>
<section class="sec"><div class="wrap">
<div class="tq-chips xb-chips" role="group" aria-label="Kateqoriya">{chips}</div>
<div class="xb-grid" id="xb-list">{cards}</div>
<p class="xb-empty" id="xb-none" hidden>Bu kateqoriyada hələ xəbər yoxdur.</p>
<p class="fine">Xəbərlər rəsmi qurumların və xəbər agentliklərinin məlumatları əsasında hazırlanır; hər xəbərdə mənbə göstərilir. Şərhlər ümumi xarakterlidir və hüquqi məsləhət sayılmır.</p>
</div></section>'''
    return page('İqtisadi xəbərlər — Azərbaycan və dünya, vergi yenilikləri | TaxNotes.az',
                'Azərbaycan və dünya iqtisadiyyatından, vergi qanunvericiliyindəki dəyişikliklərdən ən vacib xəbərlər və TaxNotes.az mütəxəssislərinin qısa şərhləri.',
                BASE + 'xeberler/', None, ld, body)


def thanks():
    body = '''<section class="sec"><div class="wrap xb-wrap"><h1>Təşəkkür edirik!</h1>
<p>Şərhiniz qəbul olundu və moderasiyadan sonra dərc olunacaq.</p><p><a class="btn btn-primary" href="./">Xəbərlərə qayıt</a></p></div></section>'''
    s = page('Şərhiniz qəbul olundu | TaxNotes.az', 'Şərhiniz moderasiyadan sonra dərc olunacaq.', BASE + 'xeberler/tesekkur.html', None,
             {"@context": "https://schema.org", "@type": "WebPage"}, body)
    return s.replace('<meta charset="utf-8"/>', '<meta charset="utf-8"/>\n<meta name="robots" content="noindex"/>', 1)


def rfc(t):
    from email.utils import format_datetime
    from datetime import datetime, timezone, timedelta
    return format_datetime(datetime.fromisoformat(t + 'T09:00:00').replace(tzinfo=timezone(timedelta(hours=4))))


def rss(news):
    items = ''.join(f'<item><title>{E(n["basliq"])}</title><link>{BASE}xeberler/{n["slug"]}.html</link>'
                    f'<guid>{BASE}xeberler/{n["slug"]}.html</guid><pubDate>{rfc(n["tarix"])}</pubDate><description>{E(n["qisa"])}</description></item>'
                    for n in news[:30])
    return (f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>TaxNotes.az — İqtisadi xəbərlər</title>'
            f'<link>{BASE}xeberler/</link><description>İqtisadi xəbərlər və vergi yenilikləri</description><language>az</language>{items}</channel></rss>\n')


def sitemap(news):
    p = os.path.join(ROOT, 'sitemap.xml')
    s = open(p, encoding='utf-8').read()
    s = re.sub(r'\s*<url><loc>https://taxnotes\.az/xeberler/[^<]*</loc>.*?</url>', '', s, flags=re.S)
    add = f'\n  <url><loc>{BASE}xeberler/</loc><lastmod>{news[0]["tarix"]}</lastmod></url>' + ''.join(
        f'\n  <url><loc>{BASE}xeberler/{n["slug"]}.html</loc><lastmod>{n["tarix"]}</lastmod></url>' for n in news)
    s = s.replace('\n</urlset>', add + '\n</urlset>')
    open(p, 'w', encoding='utf-8').write(s)


def home_block(news, n=3):
    """Ana səhifə üçün son xəbərlər bloku (index.html-də XEBER markerləri arasına)."""
    cards = ''
    for x in news[:n]:
        src = img_src(x)
        if src.startswith('../'):
            src = src[3:]
        fb = f"this.onerror=null;this.src='assets/xeber/{x['kateqoriya']}.svg'"
        cards += (f'<a class="xb-card" href="xeberler/{x["slug"]}.html">'
                  f'<img src="{E(src)}" alt="" width="600" height="315" loading="lazy" onerror="{fb}"/>'
                  f'<span class="xb-meta"><span class="xb-kat">{KAT[x["kateqoriya"]]}</span><time datetime="{x["tarix"]}">{tarix(x["tarix"])}</time></span>'
                  f'<h3>{E(x["basliq"])}</h3><p>{E(x["qisa"])}</p></a>')
    return ('<!--XEBER-START-->\n<section aria-labelledby="xb-t" class="sec">\n<div class="wrap">\n'
            '<div class="tq-bar"><div class="head"><p class="kick">İqtisadi xəbərlər</p><h2 class="h2" id="xb-t">Son xəbərlər</h2></div>'
            '<a class="btn btn-outline" href="xeberler/">Bütün xəbərlər</a></div>\n'
            f'<div class="xb-grid xb-home">{cards}</div>\n</div>\n</section>\n<!--XEBER-END-->')


def update_home(news):
    p = os.path.join(ROOT, 'index.html')
    s = open(p, encoding='utf-8').read()
    if '<!--XEBER-START-->' in s:
        a = s.index('<!--XEBER-START-->'); b = s.index('<!--XEBER-END-->') + len('<!--XEBER-END-->')
        s = s[:a] + home_block(news) + s[b:]
        open(p, 'w', encoding='utf-8').write(s)


if __name__ == '__main__':
    CH = chrome()
    d = os.path.join(ROOT, 'xeberler')
    news = sorted(json.load(open(os.path.join(d, 'xeberler.json'), encoding='utf-8')), key=lambda n: n['tarix'], reverse=True)
    slugs = {n['slug'] for n in news}
    for f in os.listdir(d):
        if f.endswith('.html') and f[:-5] not in slugs and f not in ('index.html', 'tesekkur.html'):
            os.remove(os.path.join(d, f))
    for i, n in enumerate(news):
        rel = [r for r in news if r is not n and r['kateqoriya'] == n['kateqoriya']][:3]
        rel += [r for r in news if r is not n and r not in rel][:3 - len(rel)]
        open(os.path.join(d, n['slug'] + '.html'), 'w', encoding='utf-8').write(article(n, rel))
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(listing(news))
    open(os.path.join(d, 'tesekkur.html'), 'w', encoding='utf-8').write(thanks())
    open(os.path.join(d, 'rss.xml'), 'w', encoding='utf-8').write(rss(news))
    sitemap(news)
    update_home(news)
    print('xəbərlər:', len(news))
