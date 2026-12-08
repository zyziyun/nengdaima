"""Draws the app icons and the Open Graph card with Pillow. Run once; outputs go to public/."""
from PIL import Image, ImageDraw, ImageFont
import sys
FONT = '/System/Library/Fonts/STHeiti Medium.ttc'
RED, CREAM, INK = (180, 55, 43), (250, 247, 242), (31, 29, 26)

def bag(d, x, y, s, body, mark):
    d.polygon([(x + 0.22*s, y + 0.34*s), (x + 0.78*s, y + 0.34*s), (x + 0.73*s, y + 0.81*s), (x + 0.27*s, y + 0.81*s)], fill=body)
    d.arc([x + 0.375*s, y + 0.22*s, x + 0.625*s, y + 0.47*s], 180, 360, fill=body, width=max(2, int(0.06*s)))
    d.line([(x + 0.39*s, y + 0.58*s), (x + 0.47*s, y + 0.66*s), (x + 0.61*s, y + 0.5*s)], fill=mark, width=max(2, int(0.06*s)), joint='curve')

for size in (192, 512):
    im = Image.new('RGB', (size, size), RED)
    bag(ImageDraw.Draw(im), 0, 0, size, (255, 255, 255), RED)
    im.save(f'public/icon-{size}.png')

W, H = 1200, 630
im = Image.new('RGB', (W, H), CREAM)
d = ImageDraw.Draw(im)
d.rectangle([0, 0, W, 14], fill=RED)
bag(d, 70, 150, 300, RED, (255, 255, 255))
big = ImageFont.truetype(FONT, 104)
mid = ImageFont.truetype(FONT, 44)
small = ImageFont.truetype(FONT, 32)
d.text((420, 150), '能带吗', font=big, fill=INK)
d.text((424, 290), '从中国带吃的进美国', font=mid, fill=INK)
d.text((424, 352), '逐项查 USDA · CBP 官方原文', font=mid, fill=RED)
chips = [('通常放行', (29, 122, 70), (231, 245, 236)), ('看情况', (138, 90, 0), (255, 243, 214)), ('禁止', (179, 38, 30), (253, 232, 230)), ('没查到', (75, 85, 99), (236, 238, 241))]
x = 424
for text, fg, bg in chips:
    w = d.textlength(text, font=small) + 44
    d.rounded_rectangle([x, 450, x + w, 506], radius=28, fill=bg)
    d.text((x + 22, 459), text, font=small, fill=fg)
    x += w + 14
d.text((424, 540), '所有食品都必须申报 · 以中国大陆出发为准', font=small, fill=(107, 101, 92))
im.save('public/og.png', optimize=True)
print('ok')
