"""Make assets/qr-contact.png (the catalog's "Save Contact" QR) from public/contact.vcf, so the QR and the website's
Save contact button always hold the same details. Run it after editing contact.vcf, then run build.py.
Style matches the other catalog QR codes: dark walnut modules on white, 12 px per module, 1-module border."""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
vcard = (HERE.parent / 'public' / 'contact.vcf').read_text(encoding='utf-8').replace('\r\n', '\n').strip() + '\n'

p = cv2.QRCodeEncoder.Params(); p.correction_level = cv2.QRCodeEncoder_CORRECT_LEVEL_M
q = cv2.QRCodeEncoder.create(p).encode(vcard)               # 1 px per module, with a white border
ys, xs = np.where(q < 128)
mods = q[ys.min():ys.max() + 1, xs.min():xs.max() + 1] < 128  # crop to the symbol (finder patterns sit in its corners)
M = 12
img = np.full(((mods.shape[0] + 2) * M, (mods.shape[1] + 2) * M, 3), 255, np.uint8)
img[M:-M, M:-M][np.kron(mods, np.ones((M, M), bool))] = (43, 30, 22)
out = HERE / 'assets' / 'qr-contact.png'
Image.fromarray(img).save(out, optimize=True)

check = cv2.QRCodeDetector().detectAndDecode(cv2.copyMakeBorder(img[:, :, ::-1], 48, 48, 48, 48, cv2.BORDER_CONSTANT, value=(255, 255, 255)))[0]
assert check.strip() == vcard.strip(), 'QR does not read back as the vCard'
print(out.name, img.shape[1], 'px,', mods.shape[0], 'modules; reads back OK')
