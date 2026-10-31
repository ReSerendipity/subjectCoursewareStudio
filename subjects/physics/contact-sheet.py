from PIL import Image, ImageDraw, ImageFont
import os

base = os.path.dirname(os.path.abspath(__file__))
ev = os.path.join(base, "evidence")
W, H = 1512, 902
canvas = Image.new("RGB", (W, H), "#0b1218")
draw = ImageDraw.Draw(canvas)
title_font = ImageFont.truetype("C:/Windows/Fonts/msyhbd.ttc", 34)
sub_font = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 19)
cap_font = ImageFont.truetype("C:/Windows/Fonts/msyhbd.ttc", 22)
tag_font = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 17)

draw.text((20, 18), "改造前后对照 · 高中物理「交流发电机」", font=title_font, fill="#f2f6f8")
draw.text((20, 60), "上：原交付单文件（7 阶段，简化设备）    下：重建版（程序化设备、双集流环、同步波形与双指针仪表）", font=sub_font, fill="#9db6c0")
draw.text((W - 20, 26), "同一浏览器 · 1440×1080", font=tag_font, fill="#7f97a2", anchor="ra")

cols = ["全景", "磁通量 Φ", "集流环"]
before = ["before-overview.png", "before-stage-3.png", "before-stage-5.png"]
after = ["final-overview.png", "final-stage-3.png", "final-stage-5.png"]
cell_w, cell_h = 480, 360
x0, y0 = 20, 96
gap = 16
for row, (files, tag, color) in enumerate([(before, "改造前 · 交付/高中物理.html", "#c9a56a"), (after, "改造后 · 物理样板/高中物理.html", "#69c8ff")]):
    top = y0 + row * (30 + cell_h + 18)
    draw.text((x0, top - 2), tag, font=tag_font, fill=color)
    for i, f in enumerate(files):
        x = x0 + i * (cell_w + gap)
        y = top + 26
        img = Image.open(os.path.join(ev, f)).convert("RGB").resize((cell_w, cell_h), Image.LANCZOS)
        canvas.paste(img, (x, y))
        draw.rectangle([x, y, x + cell_w - 1, y + cell_h - 1], outline="#26343c", width=2)
        label = cols[i]
        w = draw.textlength(label, font=cap_font)
        draw.rectangle([x + 8, y + 8, x + 8 + w + 18, y + 42], fill="#0b1218")
        draw.text((x + 17, y + 14), label, font=cap_font, fill="#e9f1f4")
out = os.path.join(ev, "改造前后对照.png")
canvas.save(out)
print(out, canvas.size)
