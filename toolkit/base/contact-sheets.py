import pathlib
from PIL import Image, ImageDraw, ImageFont

root = pathlib.Path(__file__).resolve().parents[1] / 'verification'
subjects = [('chinese', '01 语文'), ('math', '02 数学'), ('english', '03 英文'), ('physics', '04 物理'), ('chemistry', '05 化学'), ('biology', '06 生物'), ('history', '07 历史'), ('geography', '08 地理'), ('politics', '09 政治')]
font_path = pathlib.Path('C:/Windows/Fonts/msyh.ttc')
font = ImageFont.truetype(str(font_path), 19) if font_path.exists() else ImageFont.load_default()
for mode, width, height in [('desktop', 520, 390), ('mobile', 260, 563)]:
    sheet = Image.new('RGB', (width * 3, (height + 32) * 3), '#dce6ec')
    draw = ImageDraw.Draw(sheet)
    for i, (key, label) in enumerate(subjects):
        file = root / (key + '-' + mode + '.png')
        if not file.exists():
            raise FileNotFoundError(file)
        image = Image.open(file).convert('RGB')
        image.thumbnail((width, height), Image.Resampling.LANCZOS)
        x, y = (i % 3) * width, (i // 3) * (height + 32)
        draw.text((x + 10, y + 4), label, font=font, fill='#14374d')
        sheet.paste(image, (x, y + 32))
    sheet.save(root / ('nine-' + mode + '-contact.png'))
    print(root / ('nine-' + mode + '-contact.png'))
