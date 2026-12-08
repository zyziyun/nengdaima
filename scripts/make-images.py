"""Draws the app icons, favicon and Open Graph card with Pillow, in the Radix colors used by the site.
Run: python3 scripts/make-images.py   (outputs go to public/)"""
import json, subprocess
from PIL import Image, ImageDraw, ImageFont

C = json.loads(subprocess.check_output(['node', '-e', "const c=require('@radix-ui/colors');console.log(JSON.stringify({blue:c.blue,slate:c.slate,green:c.green,amber:c.amber,red:c.red}))"]))
hexrgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
BRAND, CANVAS, SURFACE = hexrgb(C['blue']['blue11']), hexrgb(C['blue']['blue2']), hexrgb(C['slate']['slate1'])
INK, INK2 = hexrgb(C['slate']['slate12']), hexrgb(C['slate']['slate11'])
FONT = '/System/Library/Fonts/STHeiti Medium.ttc'

def mark(size):
    im = Image.new('RGB', (size, size), BRAND)
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(FONT, int(size * 0.62))
    w = d.textlength('能', font=f)
    d.text(((size - w) / 2, size * 0.15), '能', font=f, fill=SURFACE)
    return im

for size in (192, 512):
    mark(size).save(f'public/icon-{size}.png', optimize=True)

with open('public/favicon.svg', 'w') as fh:
    fh.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="{C["blue"]["blue11"]}"/>'
             f'<text x="32" y="45" text-anchor="middle" font-size="38" font-weight="700" font-family="PingFang SC, Noto Sans SC, Microsoft YaHei, sans-serif" fill="{C["slate"]["slate1"]}">能</text></svg>\n')

W, H = 1200, 630
im = Image.new('RGB', (W, H), CANVAS)
d = ImageDraw.Draw(im)
d.rounded_rectangle([40, 40, W - 40, H - 40], radius=32, fill=SURFACE)
im.paste(mark(132), (88, 92))
big, mid, small = (ImageFont.truetype(FONT, s) for s in (84, 40, 30))
d.text((250, 92), '能带吗', font=big, fill=INK)
d.text((254, 190), 'Customs Snack Check', font=mid, fill=INK2)
d.text((88, 270), '从中国带吃的进美国，逐项查 USDA、CBP 官方原文', font=mid, fill=INK)
d.text((88, 322), 'Food from China to the US, checked against official rules', font=small, fill=INK2)
chips = [('申报后通常放行', 'green'), ('看成分或包装，申报后由官员决定', 'amber'), ('禁止携带', 'red'), ('没查到官方规定', 'slate')]
x, y = 88, 390
for text, scale in chips:
    w = d.textlength(text, font=small) + 40
    if x + w > W - 88:
        x, y = 88, y + 70
    d.rounded_rectangle([x, y, x + w, y + 54], radius=12, fill=hexrgb(C[scale][f'{scale}3']))
    d.text((x + 20, y + 9), text, font=small, fill=hexrgb(C[scale][f'{scale}12']))
    x += w + 14
d.text((88, 530), '所有食品都必须申报 · 中文 English Français Español', font=small, fill=BRAND)
im.save('public/og.png', optimize=True)
print('ok')
