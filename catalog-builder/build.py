"""Build the Al Aslak Al Fidiyah catalog PDFs (English, and English + Arabic) from the site's gallery data.

The designs come from public/legacy.js (const DATA) and their photos from public/img/<ID>.jpg, so a design
added to the website gallery appears in the next catalog automatically. Layout copies the November 2026 catalog.

Usage:
  python build.py <out dir> [--web] [--img 1100] [--q 82]
    --web  website copy (760 px photos, quality 70, no drop shadows); default is the print copy.
    --img  longest photo edge in px placed in the PDF (smaller = lighter file); --q JPEG quality.
Writes <out dir>/Al-Aslak-Al-Fidiyah-Catalog-English.pdf and ...-English-Arabic.pdf.
Needs Google Chrome (or Edge), Python with Pillow and PyMuPDF, and an internet connection for the Google Fonts.
"""
import argparse, html, json, os, re, shutil, subprocess, sys, tempfile, urllib.parse
from pathlib import Path
from PIL import Image
import pymupdf

HERE = Path(__file__).resolve().parent
PUBLIC = HERE.parent / 'public'
ASSETS = HERE / 'assets'

PHONE, PHONE2, SITE = '050 788 6019', '055 584 6573', 'alaslakcarpentry.com'
URL_SITE = 'https://alaslakcarpentry.com/'
URL_TEL, URL_TEL2 = 'tel:+971507886019', 'tel:+971555846573'
EMAIL = 'alaslak.carpentry@gmail.com'
URL_MAIL = 'mailto:' + EMAIL
URL_MAP = ('https://www.google.com/maps/search/?api=1&query=AL%20ASLAK%20AL%20FIDIYAH%20SANITARY%20%26%20ELECTRICAL'
           '%20FITTINGS%2C%20Al%20Twar%201%2C%20Dubai&query_place_id=ChIJdU2KOgBdXz4RBCBJU0M1Wr0')
WA = 'https://wa.me/971507886019?text='
WA_HI_CATALOG = 'नमस्ते, मैंने आपका कैटलॉग देखा। मुझे कोटेशन चाहिए।'
URL_WA = WA + urllib.parse.quote('Hello, I saw your catalog and would like a quotation.\n\n' + WA_HI_CATALOG, safe='')
AR_COMPANY = 'الاسلاك الفضية للتمديدات الصحية والكهربائية'

# Short names for the "How to order" tiles.
SHORT = {'WR': ('Wardrobes', 'خزائن الملابس'), 'TV': ('TV Units', 'وحدات التلفزيون'), 'KT': ('Kitchens', 'المطابخ'),
         'VD': ('Vanities & Dressing', 'المغاسل والتسريحات'), 'WP': ('Wall Paneling', 'تكسيات الجدران'),
         'CF': ('Custom Furniture', 'أثاث حسب الطلب'), 'DR': ('Doors', 'الأبواب'),
         'RG': ('Railings & Gates', 'الدرابزين والبوابات'), 'DS': ('Design Ideas', 'أفكار تصميم')}

SERVICES = [  # "What we do" on the About page
    ('Wardrobes & Walk-in Closets', 'خزائن الملابس وغرف الملابس', 'Fitted, sliding and glass-door wardrobes with LED lighting'),
    ('Kitchen Cabinets', 'خزائن المطابخ', 'Complete kitchens with tall units and glass uppers'),
    ('TV Units & Feature Walls', 'وحدات التلفزيون والجدران الديكورية', 'Fluted panels, marble-look backdrops, floating consoles'),
    ('Wall Paneling & Under-Stair Storage', 'تكسيات الجدران وخزائن تحت الدرج', 'Wood-finish cladding and hidden storage'),
    ('Vanities, Dressing & Study Units', 'المغاسل والتسريحات ومكاتب الدراسة', 'Vanity counters, dressing tables and study desks'),
    ('Custom Furniture', 'أثاث حسب الطلب', 'Dining sets, sideboards, bookshelves and more'),
    ('Wood Flooring', 'الأرضيات الخشبية', 'Supply and installation of wooden and laminate flooring'),
    ('Sanitary & Electrical Fittings', 'التمديدات الصحية والكهربائية', 'Fittings and installation alongside our carpentry'),
    ('Doors', 'الأبواب', 'Main entrance, pivot and interior doors'),
    ('Railings, Gates & Screens', 'الدرابزين والبوابات والسواتر', 'Stair railings, glass balustrades and laser-cut gates'),
]
QRS = [('website', 'Website', 'الموقع الإلكتروني', SITE, URL_SITE),
       ('location', 'Location', 'الموقع على الخريطة', 'Open in Google Maps', URL_MAP),
       ('whatsapp', 'WhatsApp', 'واتساب', 'Chat for a quote', URL_WA),
       ('call', 'Call Us', 'اتصل بنا', PHONE, URL_TEL),
       ('contact', 'Save Contact', 'حفظ جهة الاتصال', 'Add to your phone', None)]

PAGE_W, PAGE_H, M = 595.28, 841.89, 40      # A4 in pt, side margin
GAP = 16


def esc(s):
    return html.escape(s, quote=True)


def ar(s, cls='ar'):
    return f'<span class="{cls}" lang="ar" dir="rtl">{s}</span>'


def load_data():
    js = (PUBLIC / 'legacy.js').read_text(encoding='utf-8')
    return json.loads(re.search(r'const DATA=(\{.*?\});\n', js).group(1))


def wa_design(code, bi):
    en = f'Hello, I am interested in Design No. {code} from your catalog. Please share a quotation.'
    hi = f'नमस्ते, मुझे डिज़ाइन नंबर {code} पसंद आया। कृपया कोटेशन भेजें।'
    text = (f'مرحباً، أنا مهتم بالتصميم رقم {code} من الكتالوج. أرجو تزويدي بعرض سعر.\n\n' if bi else '') + en + '\n\n' + hi
    return WA + urllib.parse.quote(text, safe='')


def portrait(it):
    return it['w'] / it['h'] < 0.95


def layout(items, top, bottom):
    """Place 1-2 photos (or 4 portraits as two rows of pairs) in the content box. Returns [(item, x, y, w, h)]."""
    if len(items) == 4:
        mid = (top + bottom) / 2
        return layout(items[:2], top, mid - GAP / 2) + layout(items[2:], mid + GAP / 2, bottom)
    W, H = PAGE_W - 2 * M, bottom - top
    ar_ = [i['w'] / i['h'] for i in items]
    if len(items) == 1:
        w = min(W, H * ar_[0]); h = w / ar_[0]
        return [(items[0], M + (W - w) / 2, top, w, h)]
    if all(portrait(i) for i in items):       # two portraits side by side
        h = min(H, (W - GAP) / sum(ar_))
        ws = [a * h for a in ar_]; x = M + (W - sum(ws) - GAP) / 2
        return [(items[0], x, top, ws[0], h), (items[1], x + ws[0] + GAP, top, ws[1], h)]
    rh = (H - GAP) / 2                          # otherwise stacked
    out, y = [], top
    for it, a in zip(items, ar_):
        w = min(W, rh * a); h = w / a
        out.append((it, M + (W - w) / 2, y, w, h)); y += h + GAP
    return out


CSS = """
@page { size: 595.28pt 841.89pt; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
html, body { background: #F6F1E9; -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { font-family: Inter, sans-serif; color: #2A1D16 }
a { color: inherit; text-decoration: none }
.page { position: relative; width: 595.28pt; height: 841.89pt; overflow: hidden; background: #F6F1E9; break-after: page }
.ar { font-family: Cairo, sans-serif; unicode-bidi: isolate }
.k { font: 600 7pt/1 Inter; letter-spacing: .32em; text-transform: uppercase; color: #B88959 }
.k .ar { letter-spacing: 0; font-size: 9.5pt; font-weight: 700; margin-left: 8pt }
.foot { position: absolute; left: 40pt; right: 40pt; top: 805pt; display: grid; grid-template-columns: 1fr auto 70pt; align-items: center;
        font: 400 6.6pt/1 Inter; letter-spacing: .2em; text-transform: uppercase; color: #908377 }
.foot .ar { letter-spacing: 0; font-size: 7pt; margin-left: 4pt }
.foot .site { color: #B98B5B; font-weight: 600; letter-spacing: .02em; text-transform: none; font-size: 7pt }
.foot .pg { text-align: right }
/* design pages */
.hd { position: absolute; left: 40pt; right: 40pt; top: 38pt; display: flex; align-items: flex-start; gap: 12pt;
      padding-bottom: 9pt; border-bottom: .8pt solid #D4B99B }
.hd .num { font: 300 30pt/1 Poppins; color: #B88959; margin-top: 2pt }
.hd .t { font: 700 18pt/1.15 Poppins; color: #2A1D16 }
.hd .d { font: 400 8.3pt/1.4 Inter; color: #7F7164; margin-top: 2pt }
.hd .en { flex: 1 }
.hd .arb { flex: 1; text-align: right }
.bi .hd .en .t { font-size: 16pt } .hd .arb .t { font: 700 14.5pt/1.3 Cairo } .hd .arb .d { font: 400 8.8pt/1.6 Cairo }
.ph { position: absolute; border-radius: 6pt; overflow: hidden; background: #E9DFD2; box-shadow: 0 5pt 14pt rgba(42,29,22,.20) }
.ph img { width: 100%; height: 100%; object-fit: cover; display: block }
.tag { position: absolute; left: 0; top: 0; background: #2A1D16; border-left: 3pt solid #B88959; border-bottom-right-radius: 6pt;
       padding: 7pt 13pt 7pt 11pt; color: #fff }
.tag small { display: block; font: 500 5.6pt/1 Inter; letter-spacing: .3em; text-transform: uppercase; color: #C9A27A; margin-bottom: 5pt }
.tag small .ar { letter-spacing: 0; font-size: 6.5pt; margin-left: 3pt }
.tag b { font: 700 14pt/1 Poppins; letter-spacing: .02em }
/* cover */
.cover, .back { background: #1E1510 center / cover no-repeat }
.cover::before, .back::before { content: ""; position: absolute; inset: 0 }
.cover::before { background: linear-gradient(180deg, rgba(24,16,11,.42) 0%, rgba(24,16,11,.12) 28%, rgba(24,16,11,.55) 58%, rgba(24,16,11,.88) 86%) }
.back::before { background: rgba(30,21,15,.84) }
.cover > *, .back > * { position: absolute; z-index: 1 }
.cv-top { left: 40pt; right: 40pt; top: 40pt; display: flex; justify-content: space-between; font: 500 6.8pt/1 Inter; letter-spacing: .3em;
          color: #F3E9DC; text-transform: uppercase }
.cv-top .ar { letter-spacing: 0; font-size: 8pt; margin-inline: 6pt }
.cv-logo { left: 40pt; width: 190pt }
.cv-body { left: 40pt; right: 40pt; color: #fff }
.cv-body .arco { font: 500 13pt/1.4 Cairo; color: #EADBC8; margin-bottom: 10pt; display: block; text-align: left }
.cv-body h1 { font: 700 44pt/1.02 Poppins; letter-spacing: .005em; text-transform: uppercase }
.cv-body .rule { width: 78pt; height: 3pt; background: #B88959; margin: 20pt 0 18pt }
.cv-body .sub { font: 400 17pt/1.3 Poppins; color: #F3E9DC }
.cv-body .sub.ar { display: block; text-align: left; font: 500 15pt/1.5 Cairo; margin-top: 4pt }
.cv-body .list { font: 400 8.6pt/1.6 Inter; color: rgba(243,233,220,.86); margin-top: 12pt }
.cv-body .list.ar { display: block; text-align: left; font: 400 9pt/1.6 Cairo; margin-top: 2pt }
.band { left: 0; right: 0; bottom: 0; height: 86pt; background: #B88959; display: grid; grid-template-columns: repeat(3, 1fr);
        align-items: center; text-align: center; padding: 0 30pt }
.band small { display: block; font: 500 6.3pt/1 Inter; letter-spacing: .22em; color: #523C29; text-transform: uppercase; margin-bottom: 7pt }
.band small .ar { letter-spacing: 0; font-size: 7.2pt; margin-left: 4pt }
.band b { font: 600 12.5pt/1 Poppins; color: #2A1D16 }
/* about */
.ab-k { position: absolute; left: 40pt; top: 40pt }
.ab { position: absolute; left: 40pt; right: 40pt; top: 40pt; bottom: 52pt; display: flex; flex-direction: column }
.ab-intro { padding-right: 104pt; margin-top: 12pt }
.ab-logo { position: absolute; right: 40pt; top: 32pt; width: 86pt }
.ab-h { font: 700 23pt/1.16 Poppins; color: #2A1D16 }
.ab-p { font: 400 10.2pt/1.66 Inter; color: #52473E; margin-top: 10pt }
.ab-two { display: grid; grid-template-columns: 1fr 1fr; gap: 24pt } .ab-two .ab-h { font-size: 18pt }
.ab-two .arc { text-align: right } .ab-two .arc .ab-h { font: 700 17pt/1.45 Cairo } .ab-two .arc .ab-p { font: 400 9.6pt/1.85 Cairo }
.svc { margin-top: 12pt; display: grid; grid-template-columns: 1fr 1fr; column-gap: 22pt }
.svc > div { border-top: .8pt solid #DED0C0; padding: 9pt 0 9pt 32pt; position: relative }
.svc i { position: absolute; left: 0; top: 9pt; font: 600 9.5pt/1.3 Poppins; font-style: normal; color: #B88959 }
.svc b { display: block; font: 600 10pt/1.3 Poppins; color: #2A1D16 }
.svc .ar { display: block; text-align: left; font: 400 9pt/1.5 Cairo; color: #B07C4C; margin-top: 2pt }
.svc p { font: 400 7.8pt/1.5 Inter; color: #847669; margin-top: 3pt }
.ab-ph { position: absolute; left: 40pt; right: 40pt; bottom: 52pt; display: grid; grid-template-rows: 100%; grid-template-columns: repeat(3, 1fr); gap: 8pt }
.ab-ph img { width: 100%; height: 100%; object-fit: cover; border-radius: 6pt; display: block }
/* how to order */
.ho-intro { position: absolute; left: 40pt; right: 40pt; top: 62pt; background: #EFE3D4; border-left: 3pt solid #B88959;
            padding: 18pt 20pt; display: grid; gap: 24pt; font: 400 9.6pt/1.65 Inter; color: #2A1D16 }
.ho-intro .ar { font: 400 10.2pt/1.8 Cairo; text-align: right; display: block }
.tiles { position: absolute; left: 40pt; right: 40pt; display: grid; grid-template-columns: repeat(3, 1fr); gap: 9pt }
.tiles > div { background: #fff; border-left: 3pt solid #B88959; border-radius: 0 6pt 6pt 0; padding: 11pt 12pt; min-height: 40pt }
.tiles b { font: 700 13pt/1 Poppins; color: #2A1D16; margin-right: 5pt } .tiles span { font: 400 8.4pt/1 Inter; color: #2A1D16 }
.tiles .ar { display: block; text-align: left; font: 400 9pt/1.4 Cairo; color: #7F7164; margin-top: 6pt }
.contact { position: absolute; left: 40pt; right: 40pt; background: #2A1D16; border-radius: 7pt; padding: 22pt 22pt 22pt; color: #fff }
.contact .row { display: grid; grid-template-columns: 1.35fr 1fr 1fr; gap: 14pt; margin: 18pt 0 18pt }
.contact small { display: block; font: 600 6.6pt/1 Inter; letter-spacing: .22em; text-transform: uppercase; color: #C9A27A; margin-bottom: 6pt }
.contact small .ar { display: block; text-align: left; letter-spacing: 0; font: 700 9pt/1.5 Cairo; margin-top: 3pt }
.contact .addr { font: 400 9.4pt/1.5 Inter; color: #F3E9DC } .contact .addr .ar { display: block; text-align: right; font: 400 9.4pt/1.7 Cairo; margin-top: 6pt }
.contact .big { font: 700 15pt/1 Poppins } .contact .em { grid-column: 2 / span 2 } .contact .big.mail { font-size: 13pt }
.qrs { display: grid; grid-template-columns: repeat(5, 1fr); gap: 9pt }
.qr { background: #fff; border-radius: 6pt; padding: 8pt 6pt 8pt; text-align: center; color: #2A1D16 }
.back .qr { background: #F6F1E9 }
.qr img { width: 64pt; height: 64pt; display: block; margin: 0 auto 6pt; image-rendering: pixelated }
.qr b { display: block; font: 600 7.6pt/1.25 Poppins } .qr .ar { display: block; font: 400 8pt/1.35 Cairo; margin-top: 1pt }
.qr em { display: block; font: 400 6pt/1.3 Inter; font-style: normal; color: #7F7164; margin-top: 3pt }
/* back */
.bk-logo { left: 40pt; top: 34pt; width: 160pt }
.bk-body { left: 40pt; right: 40pt; color: #fff }
.bk-body .arco { font: 500 13pt/1.4 Cairo; color: #EADBC8; display: block; margin-bottom: 8pt; text-align: left }
.bk-body h2 { font: 700 40pt/1.05 Poppins } .bk-body h2 .ar { display: block; text-align: left; font: 700 27pt/1.5 Cairo; color: #EADBC8 }
.bk-body p { font: 400 10.2pt/1.65 Inter; color: rgba(243,233,220,.9); margin-top: 18pt; max-width: 470pt }
.bk-body p.ar { display: block; font: 400 10.6pt/1.8 Cairo; text-align: left; max-width: none; margin-top: 8pt }
.bk-qrs { left: 40pt; right: 40pt }
.bk-foot { left: 40pt; right: 40pt; top: 718pt; border-top: .8pt solid rgba(201,162,122,.35); padding-top: 18pt;
           display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14pt 12pt; color: #fff }
.bk-foot small { display: block; font: 500 6.3pt/1.3 Inter; letter-spacing: .24em; color: #C9A27A; text-transform: uppercase; margin-bottom: 6pt }
.bk-foot small .ar { display: block; text-align: left; letter-spacing: 0; font-size: 7.6pt; margin: 3pt 0 0 }
.bk-foot b { font: 500 10pt/1.4 Poppins } .bk-foot .ar.v { display: block; text-align: left; font: 400 9pt/1.5 Cairo; color: #EADBC8; margin-top: 3pt }
"""


def foot(pg, bi, design=False):
    left = 'Al Aslak Al Fidiyah' + (' · Call / WhatsApp ' + PHONE if design else '')
    if bi:
        left = esc(left) + ' · ' + ar('اتصال / واتساب' if design else 'الاسلاك الفضية')
    else:
        left = esc(left)
    return (f'<div class="foot"><span>{left}</span><a class="site" href="{URL_SITE}">{SITE}</a>'
            f'<span class="pg">{pg:02d}</span></div>')


def qr_cards(bi):
    out = []
    for key, en, a, sub, url in QRS:
        body = (f'<img src="{(ASSETS / f"qr-{key}.png").as_uri()}" alt=""><b>{en}</b>' + (ar(a) if bi else '') +
                f'<em>{esc(sub)}</em>')
        out.append(f'<a class="qr" href="{url}">{body}</a>' if url else f'<div class="qr">{body}</div>')
    return '<div class="qrs">' + ''.join(out) + '</div>'


def cover(bi):
    top = ('<div class="cv-top"><span>Portfolio · 2026' + (' | ' + ar('كتالوج أعمالنا') if bi else '') + '</span>'
           '<span>' + (ar('الطوار · دبي') + ' | ' if bi else '') + 'Al Twar · Dubai · UAE</span></div>')
    logo_top = 214 if bi else 318
    body_top = 410 if bi else 512
    band = ''.join(f'<div><small>{en}' + (' · ' + ar(a) if bi else '') + f'</small><a href="{u}"><b>{v}</b></a></div>'
                   for en, a, v, u in [('Call / WhatsApp', 'اتصال / واتساب', PHONE, URL_TEL),
                                       ('Secondary', 'رقم إضافي', PHONE2, URL_TEL2), ('Website', 'الموقع', SITE, URL_SITE)])
    return (f'<section class="page cover" style="background-image:url(\'{(ASSETS / "cover.jpg").as_uri()}\')">{top}'
            f'<img class="cv-logo" style="top:{logo_top}pt" src="{(ASSETS / "logo-on-dark.png").as_uri()}" alt="Al Aslak Al Fidiyah logo">'
            f'<div class="cv-body" style="top:{body_top}pt">' + (ar(AR_COMPANY, 'ar arco') if bi else '') +
            '<h1>Al Aslak<br>Al Fidiyah</h1><div class="rule"></div><div class="sub">Carpentry &amp; Wood Flooring Works</div>' +
            (ar('أعمال النجارة والأرضيات الخشبية', 'ar sub') if bi else '') +
            '<div class="list">Custom wardrobes · Kitchens · TV units · Doors · Railings · Bespoke furniture</div>' +
            (ar('خزائن ملابس · مطابخ · وحدات تلفزيون · أبواب · درابزين · أثاث حسب الطلب', 'ar list') if bi else '') +
            f'</div><div class="band">{band}</div></section>')


ABOUT_EN = ('We design, build and install custom woodwork for homes, villas and offices across Dubai. From fitted wardrobes '
            'and walk-in closets to complete kitchens, TV feature walls and one-off furniture pieces, every job is measured on '
            'site, made in our workshop in Al Twar and installed by our own team.')
ABOUT_AR = ('نقوم بتصميم وتصنيع وتركيب الأعمال الخشبية حسب الطلب للمنازل والفلل والمكاتب في جميع أنحاء دبي، من خزائن الملابس '
            'وغرف الملابس إلى المطابخ المتكاملة وجدران التلفزيون وقطع الأثاث المميزة. نأخذ المقاسات في الموقع، ونصنع كل قطعة '
            'في ورشتنا في الطوار، ويقوم فريقنا بتركيبها.')


def about(bi, pg):
    k = '<div class="k">About us' + (ar('من نحن') if bi else '') + '</div>'
    if bi:
        intro = ('<div class="ab-intro ab-two"><div><div class="ab-h">Made to measure.<br>Built in our own workshop.</div>'
                 f'<p class="ab-p">{ABOUT_EN}</p></div><div class="arc" lang="ar" dir="rtl"><div class="ab-h">تصميم حسب المقاس<br>'
                 f'وتصنيع في ورشتنا الخاصة</div><p class="ab-p">{ABOUT_AR}</p></div></div>')
        ph_h = 104
    else:
        intro = ('<div class="ab-intro"><div class="ab-h">Made to measure.<br>Built in our own workshop.</div>'
                 f'<p class="ab-p">{ABOUT_EN}</p></div>')
        ph_h = 170
    svc = ''.join(f'<div><i>{n:02d}</i><b>{esc(en)}</b>' + (ar(a) if bi else '') + f'<p>{esc(d)}</p></div>'
                  for n, (en, a, d) in enumerate(SERVICES, 1))
    photos = ''.join(f'<img src="{(ASSETS / f"about-{i}.jpg").as_uri()}" alt="">' for i in (1, 2, 3))
    return (f'<section class="page"><img class="ab-logo" src="{(ASSETS / "logo-on-light.png").as_uri()}" alt="">'
            f'<div class="ab">{k}{intro}<div class="k" style="margin-top:22pt">What we do' + (ar('خدماتنا') if bi else '') + '</div>'
            f'<div class="svc">{svc}</div></div><div class="ab-ph" style="height:{ph_h}pt">{photos}</div>'
            f'{foot(pg, bi)}</section>')


def how_to_order(cats, bi, pg):
    intro_en = ('Every design in this catalog has a <b>Design No.</b> (for example <b>WR-01</b>). Send us the number on '
                'WhatsApp and we will know exactly which piece you like.')
    intro_ar = ('لكل تصميم في هذا الكتالوج <b>رقم تصميم</b> خاص (مثال: <b dir="ltr">WR-01</b>). أرسل لنا الرقم على واتساب '
                'وسنعرف القطعة التي أعجبتك بالضبط.')
    intro = (f'<div class="ho-intro" style="grid-template-columns:{"1fr 1fr" if bi else "1fr"}"><div>{intro_en}</div>' +
             (ar(intro_ar) if bi else '') + '</div>')
    tiles_top = 186 if bi else 150
    tiles = ''.join(f'<div><b>{c["code"]}</b><span>{esc(SHORT[c["code"]][0])}</span>' + (ar(SHORT[c['code']][1]) if bi else '') +
                    '</div>' for c in cats)
    rows = (len(cats) + 2) // 3
    contact_top = tiles_top + rows * (58 if bi else 49) + 18
    addr = ('6, 15A Street, Al Twar First (Al Twar 1), Dubai, UAE' +
            (ar('6، شارع 15أ، الطوار الأولى، دبي، الإمارات العربية المتحدة') if bi else ''))
    contact = (f'<div class="contact" style="top:{contact_top}pt"><div class="k">Visit &amp; contact' + (ar('العنوان والتواصل') if bi else '') +
               '</div><div class="row">'
               f'<div><small>Address{ar("العنوان") if bi else ""}</small><div class="addr">{addr}</div></div>'
               f'<div><small>Call / WhatsApp{ar("اتصال / واتساب") if bi else ""}</small><a class="big" href="{URL_TEL}">{PHONE}</a></div>'
               f'<div><small>Secondary{ar("رقم إضافي") if bi else ""}</small><a class="big" href="{URL_TEL2}">{PHONE2}</a></div>'
               f'<div class="em"><small>Email{ar("البريد الإلكتروني") if bi else ""}</small><a class="big mail" href="{URL_MAIL}">{EMAIL}</a></div>'
               f'</div>{qr_cards(bi)}</div>')
    return (f'<section class="page"><div class="k ab-k">How to order' + (ar('كيف تطلب') if bi else '') + f'</div>{intro}'
            f'<div class="tiles" style="top:{tiles_top}pt">{tiles}</div>{contact}{foot(pg, bi)}</section>')


def design_page(cat, items, img_uri, bi, pg):
    hd = (f'<div class="hd"><div class="num">{cat["num"]}</div><div class="en"><div class="t">{esc(cat["en"])}</div>'
          f'<div class="d">{esc(cat["den"])}</div></div>' +
          (f'<div class="arb" lang="ar" dir="rtl"><div class="t">{cat["ar"]}</div><div class="d">{cat["dar"]}</div></div>' if bi else '') +
          '</div>')
    top = 132 if bi else 110
    tags = 'Design No.' + (' · ' + ar('رقم التصميم') if bi else '')
    phs = ''.join(f'<a class="ph" href="{wa_design(it["id"], bi)}" style="left:{x:.1f}pt;top:{y:.1f}pt;width:{w:.1f}pt;height:{h:.1f}pt">'
                  f'<img src="{img_uri(it["id"])}" alt="{esc(cat["en"])} design {it["id"]}">'
                  f'<span class="tag"><small>{tags}</small><b>{it["id"]}</b></span></a>'
                  for it, x, y, w, h in layout(items, top, 786))
    return f'<section class="page">{hd}{phs}{foot(pg, bi, design=True)}</section>'


def back(bi):
    top = 214 if bi else 236
    body = ((ar(AR_COMPANY, 'ar arco') if bi else '') + "<h2>Let's build<br>your space." + (ar('لنصمم مساحتك معاً') if bi else '') +
            '</h2><p>Send us the Design No. from this catalog, a photo or a sketch. We will visit, measure and give you a quotation.</p>' +
            (ar('أرسل لنا رقم التصميم من هذا الكتالوج أو صورة أو رسماً، وسنزورك لأخذ المقاسات وتقديم عرض السعر.', 'ar') .replace('<span', '<p').replace('</span>', '</p>') if bi else ''))
    cols = [('Website', 'الموقع', f'<a href="{URL_SITE}"><b>{SITE}</b></a>', ''),
            ('Email', 'البريد الإلكتروني', f'<a href="{URL_MAIL}"><b>{EMAIL}</b></a>', ''),
            ('Address', 'العنوان', '<b>6, 15A Street, Al Twar First, Dubai</b>', 'الطوار الأولى، دبي'),
            ('Call / WhatsApp', 'اتصال / واتساب', f'<a href="{URL_TEL}"><b>{PHONE}</b></a>', ''),
            ('Secondary', 'رقم إضافي', f'<a href="{URL_TEL2}"><b>{PHONE2}</b></a>', '')]
    foot_ = ''.join(f'<div><small>{en}' + (ar(a) if bi else '') + f'</small>{v}' + (ar(av, 'ar v') if bi and av else '') + '</div>'
                    for en, a, v, av in cols)
    return (f'<section class="page back" style="background-image:url(\'{(ASSETS / "back.jpg").as_uri()}\')">'
            f'<img class="bk-logo" src="{(ASSETS / "logo-on-dark.png").as_uri()}" alt="Al Aslak Al Fidiyah logo">'
            f'<div class="bk-body" style="top:{top}pt">{body}</div>'
            f'<div class="bk-qrs" style="top:{545 if bi else 520}pt">{qr_cards(bi)}</div><div class="bk-foot" style="top:{680 if bi else 690}pt">{foot_}</div></section>')


def build_html(data, bi, img_uri):
    cats = data['cats']
    pages = [cover(bi), about(bi, 2), how_to_order(cats, bi, 3)]
    pg = 4
    for c in cats:
        items = [i for i in data['items'] if i['c'] == c['code']]
        k = 0
        while k < len(items):
            n = 4 if len(items) - k >= 4 and all(portrait(i) for i in items[k:k + 4]) else 2
            pages.append(design_page(c, items[k:k + n], img_uri, bi, pg)); pg += 1; k += n
    pages.append(back(bi))
    title = 'Al Aslak Al Fidiyah Catalog' + (' (English + Arabic)' if bi else ' (English)')
    fonts = ('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&family=Inter:wght@400;500;600'
             '&family=Cairo:wght@400;500;600;700&display=block')
    return (f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{title}</title>'
            f'<link rel="stylesheet" href="{fonts}"><style>{CSS}</style></head><body>' + ''.join(pages) + '</body></html>'), pg


def find_browser():
    for p in [r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
              os.path.expandvars(r'%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe'), '/usr/bin/google-chrome', '/usr/bin/chromium']:
        if os.path.exists(p):
            return p
    sys.exit('Chrome or Edge not found')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out'); ap.add_argument('--img', type=int); ap.add_argument('--q', type=int)
    ap.add_argument('--web', action='store_true', help='smaller file for the website: lighter photos, no drop shadows')
    a = ap.parse_args()
    a.img = a.img or (760 if a.web else 1100); a.q = a.q or (70 if a.web else 82)
    global CSS
    if a.web:  # Chrome stores each box-shadow as its own image (~20 KB per photo)
        CSS += '.ph { box-shadow: none; outline: .6pt solid #E2D5C5 }'
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    data = load_data()
    work = Path(tempfile.mkdtemp(prefix='catalog-'))
    global ASSETS                                  # use resized copies: the extracted logos are 1 MB each
    src, ASSETS = ASSETS, work / 'assets'; ASSETS.mkdir()
    for f in src.iterdir():
        if f.name.startswith('qr-'):
            shutil.copy(f, ASSETS / f.name); continue
        im = Image.open(f)
        cap = 600 if f.name.startswith('logo') else 1500 if f.stem in ('cover', 'back') else a.img  # full-page photos stay sharp
        im.thumbnail((cap, cap), Image.LANCZOS)
        im.save(ASSETS / f.name, **({'quality': a.q, 'optimize': True} if f.suffix == '.jpg' else {'optimize': True}))
    imgdir = work / 'img'; imgdir.mkdir()
    for it in data['items']:                       # resize once per edition size
        im = Image.open(PUBLIC / 'img' / f'{it["id"]}.jpg').convert('RGB')
        im.thumbnail((a.img, a.img), Image.LANCZOS)
        im.save(imgdir / f'{it["id"]}.jpg', quality=a.q, optimize=True, progressive=False)
    browser = find_browser()
    for bi, name in [(False, 'Al-Aslak-Al-Fidiyah-Catalog-English.pdf'), (True, 'Al-Aslak-Al-Fidiyah-Catalog-English-Arabic.pdf')]:
        doc_html, last = build_html(data, bi, lambda i: (imgdir / f'{i}.jpg').as_uri())
        page = work / ('catalog-bi.html' if bi else 'catalog-en.html')
        page.write_text(doc_html, encoding='utf-8')
        pdf = out / name
        subprocess.run([browser, '--headless=new', '--disable-gpu', '--no-first-run', '--no-pdf-header-footer',
                        f'--user-data-dir={work / "profile"}', '--virtual-time-budget=30000', '--allow-file-access-from-files',
                        f'--print-to-pdf={pdf}', page.as_uri()], check=True, capture_output=True, timeout=300)
        d = pymupdf.open(pdf)
        d.set_metadata({'title': 'Al Aslak Al Fidiyah – Catalog' + (' (English + Arabic)' if bi else ''),
                        'author': 'Al Aslak Al Fidiyah', 'subject': f'{len(data["items"])} numbered designs',
                        'creator': 'catalog-builder/build.py'})
        tmp = pdf.with_suffix('.tmp.pdf'); d.save(tmp, garbage=4, deflate=True); d.close(); os.replace(tmp, pdf)
        n = pymupdf.open(pdf).page_count
        assert n == last, f'{name}: expected {last} pages, Chrome made {n} (a page overflowed?)'
        print(f'{name}: {n} pages, {pdf.stat().st_size / 1e6:.1f} MB')
    if os.environ.get('KEEP_HTML'):
        print('html kept in', work)
    else:
        shutil.rmtree(work, ignore_errors=True)


if __name__ == '__main__':
    main()
