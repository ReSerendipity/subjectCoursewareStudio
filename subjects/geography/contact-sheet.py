from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[2]
ev = root / 'output/geography-rebuild/evidence'
font = ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 26)
small = ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 20)

cols = [
    ('全景', 'before-overview.png', 'final-overview.png'),
    ('降水', 'before-stage-3.png', 'final-stage-3.png'),
    ('下渗剖面', 'before-stage-5.png', 'final-stage-5.png'),
    ('地下径流', 'before-stage-6.png', 'final-stage-6.png'),
]
CW, CH, HEAD, ROWS = 660, 495, 62, 2
canvas = Image.new('RGB', (CW * len(cols), HEAD * ROWS + CH * ROWS + 54), '#14252e')
draw = ImageDraw.Draw(canvas)
for row, (label, before, after) in enumerate(cols):
    x = row * CW
    draw.text((x + 14, 12), '列 ' + str(row + 1) + ' · ' + label, font=font, fill='#eaf4fa')
    for r, (tag, f) in enumerate([('原稿（被退回）', before), ('重做（待人工验收）', after)]):
        img = Image.open(ev / f).convert('RGB')
        img = img.resize((CW, CH), Image.Resampling.LANCZOS)
        y = HEAD + r * (CH + HEAD)
        canvas.paste(img, (x, y))
        draw.rectangle([x, y, x + CW, y + 26], fill='#0b171d')
        draw.text((x + 10, y + 3), tag, font=small, fill='#9fd3e6')
draw.text((14, canvas.height - 40), '高中地理 · 水循环 · 剖面立体模型：改造前后对照（同一 1440x1080 视口，同一台 Intel UHD 集显机器）',
          font=small, fill='#cfe4ec')
canvas.save(ev / '改造前后对照.png')
print('wrote', canvas.size, str(ev / '改造前后对照.png'))
