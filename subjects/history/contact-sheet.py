"""Compose the before/after contact sheet for the history deliverable."""
from PIL import Image, ImageDraw, ImageFont
import os

EV = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'evidence')
TILE_W, TILE_H = 520, 390
LABEL_H = 34
ROWS = [
    ('全景 · 一条山谷的九十年', 'before-overview.png', 'final-stage-1.png'),
    ('1 能源 · 煤炭与矿井排水', 'before-stage-2.png', 'final-stage-2.png'),
    ('2 动力 · 瓦特改良蒸汽机', 'before-stage-3.png', 'final-stage-3.png'),
    ('3 生产 · 机器纺织进工厂', 'before-stage-4.png', 'final-stage-4.png'),
    ('4 交通 · 1825 铁路', 'before-stage-5.png', 'final-stage-5.png'),
    ('5 交通 · 1807 汽船', 'before-stage-6.png', 'final-stage-6.png'),
    ('6 社会 · 工业城镇', 'before-stage-7.png', 'final-stage-7.png'),
    ('7 社会 · 成就与代价', 'before-stage-8.png', 'final-stage-8.png'),
]
HEAD = '高中历史 · 工业革命 —— 改造前（交付版）/ 改造后（本样板）对照'

def font(size):
    for p in (r'C:\Windows\Fonts\msyhbd.ttc', r'C:\Windows\Fonts\msyh.ttc', r'C:\Windows\Fonts\simhei.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def tile(name):
    src = os.path.join(EV, name)
    if not os.path.exists(src):
        img = Image.new('RGB', (TILE_W, TILE_H), (226, 226, 226))
        d = ImageDraw.Draw(img)
        d.text((18, TILE_H // 2), 'missing: ' + name, fill=(120, 40, 30), font=font(18))
        return img
    img = Image.open(src).convert('RGB')
    img.thumbnail((TILE_W, TILE_H))
    canvas = Image.new('RGB', (TILE_W, TILE_H), (250, 248, 243))
    canvas.paste(img, ((TILE_W - img.width) // 2, (TILE_H - img.height) // 2))
    return canvas

body_w = TILE_W * 2 + 30
sheet = Image.new('RGB', (body_w, LABEL_H * 2 + (TILE_H + LABEL_H) * len(ROWS) + 20), (250, 248, 243))
d = ImageDraw.Draw(sheet)
d.text((16, 8), HEAD, fill=(40, 34, 26), font=font(24))
y = LABEL_H * 2
d.text((TILE_W + 22, y - 26), '改造后 · 历史样板', fill=(90, 70, 40), font=font(19))
d.text((4, y - 26), '改造前 · 交付版', fill=(120, 60, 45), font=font(19))
for title, before, after in ROWS:
    d.text((4, y + 4), title, fill=(60, 52, 40), font=font(17))
    sheet.paste(tile(before), (0, y + LABEL_H))
    sheet.paste(tile(after), (TILE_W + 30, y + LABEL_H))
    d.line([(TILE_W + 12, y), (TILE_W + 12, y + TILE_H + LABEL_H)], fill=(206, 192, 164), width=2)
    y += TILE_H + LABEL_H
out = os.path.join(EV, '改造前后对照.png')
sheet.save(out)
print(out, sheet.size)
