"""One-off: copy the logo, QR codes and backdrop photos out of the November 2026 catalog PDF
into catalog-builder/assets, so build.py can lay out new editions in the same design.
Usage: python extract_assets.py <old English catalog pdf>"""
import os, sys
import pymupdf
from PIL import Image

src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets')
os.makedirs(out, exist_ok=True)
doc = pymupdf.open(src)


def save(xref, name):
    d = doc.extract_image(xref)
    pix = pymupdf.Pixmap(doc, xref)
    if d.get('smask'):
        pix = pymupdf.Pixmap(pix, pymupdf.Pixmap(doc, d['smask']))
    if pix.colorspace and pix.colorspace.n > 3:
        pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
    path = os.path.join(out, name)
    pix.save(path)
    im = Image.open(path)
    if im.mode == 'RGBA':                      # trim transparent padding
        im.crop(im.getchannel('A').getbbox()).save(path)
    elif path.endswith('.png') and name.startswith(('cover', 'back', 'about')):
        im.convert('RGB').save(path[:-4] + '.jpg', quality=90); os.remove(path); path = path[:-4] + '.jpg'
    print(name, Image.open(path).size)


def xrefs(page):
    return [i['xref'] for i in doc[page - 1].get_image_info(xrefs=True) if i['xref']]


p1, p2, p3, p34 = xrefs(1), xrefs(2), xrefs(3), xrefs(34)
save(p1[0], 'cover.png')
save(p1[1], 'logo-on-dark.png')
for k, x in enumerate(p2[:3]):
    save(x, f'about-{k + 1}.png')
save(p2[3], 'logo-on-light.png')
for x, name in zip(p3, ['website', 'location', 'whatsapp', 'call', 'contact']):
    save(x, f'qr-{name}.png')
save(p34[0], 'back.png')
