from PIL import Image, ImageDraw, ImageFont
import os

EV = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'evidence')
CELL_W = 620
PAD, HEAD = 18, 96
rows = [
    ('全景 · 叶绿体整体', 'before-overview.png', 'final-overview.png'),
    ('光反应 · 水的光解', 'before-stage-2.png', 'final-stage-2.png'),
    ('碳反应 · CO2 固定', 'before-stage-5.png', 'final-stage-5.png'),
    ('移动端 390x844', 'before-mobile.png', 'final-mobile.png'),
]

def font(size):
    for path in (r'C:\Windows\Fonts\msyhbd.ttc', r'C:\Windows\Fonts\msyh.ttc', r'C:\Windows\Fonts\simhei.ttf'):
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()

def fit(img, w):
    return img.resize((w, max(1, round(img.height * w / img.width))), Image.LANCZOS)

cells = [[fit(Image.open(os.path.join(EV, a)).convert('RGB'), CELL_W),
          fit(Image.open(os.path.join(EV, b)).convert('RGB'), CELL_W)] for _, a, b in rows]
row_h = [max(c[0].height, c[1].height) for c in cells]
W = CELL_W * 2 + PAD * 3
H = HEAD + sum(r + PAD for r in row_h) + PAD
sheet = Image.new('RGB', (W, H), (12, 22, 20))
d = ImageDraw.Draw(sheet)
d.rectangle([0, 0, W, HEAD - 10], fill=(16, 34, 30))
d.text((PAD, 14), '高中生物 · 光合作用 · 叶绿体里的工厂 —— 改造前后对照', font=font(30), fill=(232, 246, 238))
d.text((PAD, 56), '左：交付/高中生物.html（原稿）    右：生物样板/高中生物.html（重做版）', font=font(19), fill=(150, 200, 178))
y = HEAD
for (label, _a, _b), pair, h in zip(rows, cells, row_h):
    d.text((PAD, y - 4), label, font=font(19), fill=(190, 226, 205))
    yy = y + 26
    for i, img in enumerate(pair):
        sheet.paste(img, (PAD + i * (CELL_W + PAD), yy))
    y = yy + h + PAD
out = os.path.join(EV, '改造前后对照.png')
sheet.save(out)
print(out, sheet.size)
