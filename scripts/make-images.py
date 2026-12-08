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
# One OG image per locale. Text comes from the message files so it never drifts from the site.
M = json.loads(subprocess.check_output(['node', '--experimental-strip-types', '--no-warnings', '-e',
    "Promise.all(['zh','en','fr','es'].map(l=>import('./src/core/i18n/'+l+'.ts').then(m=>[l,m[l]]))).then(a=>console.log(JSON.stringify(Object.fromEntries(a.map(([l,m])=>[l,{h1:m.home.h1,always:m.always,origin:m.origin,labels:m.labels}])))))"]))
big, mid, small = (ImageFont.truetype(FONT, s) for s in (84, 40, 30))

def wrap(d, text, font, width):
    lines, cur = [], ''
    tokens = text.split(' ') if ' ' in text else list(text)
    sep = ' ' if ' ' in text else ''
    for t in tokens:
        trial = (cur + sep + t) if cur else t
        if d.textlength(trial, font=font) <= width:
            cur = trial
        else:
            lines.append(cur); cur = t
    return lines + [cur]

for loc, m in M.items():
    im = Image.new('RGB', (W, H), CANVAS)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([40, 40, W - 40, H - 40], radius=32, fill=SURFACE)
    im.paste(mark(132), (88, 92))
    d.text((250, 92), '能带吗', font=big, fill=INK)
    d.text((254, 190), 'Customs Snack Check', font=mid, fill=INK2)
    y = 262
    for line in wrap(d, m['h1'], mid, W - 176)[:2]:
        d.text((88, y), line, font=mid, fill=INK); y += 52
    keys = [('ok', 'green'), ('depends', 'amber'), ('banned', 'red'), ('unknown', 'slate')]
    x, y = 88, y + 22
    for key, scale in keys:
        text = m['labels'][key]['full' if loc == 'zh' and key != 'unknown' else 'short']
        w = d.textlength(text, font=small) + 40
        if x + w > W - 88:
            x, y = 88, y + 70
        d.rounded_rectangle([x, y, x + w, y + 54], radius=12, fill=hexrgb(C[scale][f'{scale}3']))
        d.text((x + 20, y + 9), text, font=small, fill=hexrgb(C[scale][f'{scale}12']))
        x += w + 14
    d.text((88, 530), f"{m['always'].strip()} · {m['origin'].strip()}", font=small, fill=BRAND)
    im.save(f'public/og-{loc}.png', optimize=True)
    if loc == 'zh':
        im.save('public/og.png', optimize=True)
print('ok')
