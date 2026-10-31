from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageChops
import json
root = Path(__file__).resolve().parents[2]
ev = root / 'output/chemistry-rebuild/evidence'
font = ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 26)
small = ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 20)

def pair_image(title, before, after, out, cell=(900, 675)):
    w, h = cell
    canvas = Image.new('RGB', (w * 2, h + 58), '#13222c')
    d = ImageDraw.Draw(canvas)
    d.text((14, 8), title, font=font, fill='#eaf4fa')
    for j, (label, f) in enumerate([('改前 · 旧材质（同镜头重建）', before), ('改后 · 金属粗糙度与环境反射', after)]):
        img = Image.open(f).convert('RGB').resize((w, h), Image.Resampling.LANCZOS)
        x, y = j * w, 50
        canvas.paste(img, (x, y))
        d.rectangle([x + 8, y + 8, x + 8 + d.textlength(label, font=small) + 18, y + 40], fill='#0c1820')
        d.text((x + 17, y + 12), label, font=small, fill='#ffd9a0' if j == 0 else '#a8f0c6')
    canvas.save(out)
    return out

def stack(rows, out, pad=12):
    w = max(a.width + b.width + 30 for _, a, b in rows)
    h = sum(max(a.height, b.height) + 52 for _, a, b in rows) + pad
    canvas = Image.new('RGB', (w, h), '#13222c')
    d = ImageDraw.Draw(canvas)
    y = 6
    for title, a, b in rows:
        d.text((14, y), title, font=font, fill='#eaf4fa')
        y += 38
        canvas.paste(a, (0, y))
        canvas.paste(b, (a.width + 30, y))
        y += max(a.height, b.height) + 14
    canvas.save(out)
    return out

def crop(tag, box):
    return Image.open(ev / f'{tag}.png').convert('RGB').crop(box)

# metal: three teaching views, before reconstructed with the previous material constants + previous 64px env
metal_rows = []
for title, tag in [('金属 / 全景', 'overview'), ('金属 / 压缩机', 'stage-5'), ('金属 / 合成塔', 'stage-6')]:
    before = Image.open(ev / f'before-recon-{tag}.png').convert('RGB').resize((900, 675), Image.Resampling.LANCZOS)
    after = Image.open(ev / f'mat3-{tag}.png').convert('RGB').resize((900, 675), Image.Resampling.LANCZOS)
    metal_rows.append((title, before, after))
metal = stack([(t, a, b) for t, a, b in metal_rows], ev / '材质对照-金属.png')

glass_detail = stack([
    ('玻璃 / 变换塔玻璃管（1:1 像素）', crop('before-recon-stage-3', (330, 240, 720, 820)), crop('mat3-stage-3', (330, 240, 720, 820))),
], ev / '材质细节-玻璃.png')

detail_rows = [
    ('1:1 细节 · 压缩机红色机壳', crop('before-recon-stage-5', (170, 600, 760, 980)), crop('mat3-stage-5', (170, 600, 760, 980))),
    ('1:1 细节 · 合成塔铜色塔体', crop('before-recon-stage-6', (120, 220, 560, 1060)), crop('mat3-stage-6', (120, 220, 560, 1060))),
    ('1:1 细节 · 变换塔玻璃管', crop('before-recon-stage-3', (330, 240, 720, 820)), crop('mat3-stage-3', (330, 240, 720, 820))),
]
detail = stack(detail_rows, ev / '材质细节-1比1.png')

# fidelity check: genuine pre-change capture vs reconstruction, same camera
fidelity = {}
canvas = Image.new('RGB', (1800, 3 * (675 + 46) + 10), '#13222c')
d = ImageDraw.Draw(canvas)
for i, tag in enumerate(['overview', 'stage-5', 'stage-6']):
    a = Image.open(ev / f'handoff-{tag}.png').convert('RGB').resize((900, 675), Image.Resampling.LANCZOS)
    b = Image.open(ev / f'before-recon-{tag}.png').convert('RGB').resize((900, 675), Image.Resampling.LANCZOS)
    y = i * (675 + 46) + 40
    d.text((14, y - 34), f'改前实拍 13:31 vs 旧参数重建 · {tag}', font=font, fill='#eaf4fa')
    canvas.paste(a, (0, y))
    canvas.paste(b, (900, y))
canvas.save(ev / '材质重建校验.png')

print(json.dumps({'metal': str(metal), 'glass': str(glass_detail), 'detail': str(detail)}, ensure_ascii=True))
