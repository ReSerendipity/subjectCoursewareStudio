from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,hashlib
root=Path(__file__).resolve().parents[2]
evidence=root/'output/chemistry-rebuild/evidence'
font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',24)
pairs=[('参考视频 · 全景',root/'output/reference-analysis/ammonia-04.jpg','重做样板 · 全景（待审阅）',evidence/'mat3-overview.png'),('参考视频 · 合成塔近景',root/'output/reference-analysis/ammonia-09.jpg','重做样板 · 合成塔近景（待审阅）',evidence/'mat3-stage-6.png')]
canvas=Image.new('RGB',(1920,1540),'#172a36')
draw=ImageDraw.Draw(canvas)
for row,pair in enumerate(pairs):
    for col,(label,file) in enumerate([(pair[0],pair[1]),(pair[2],pair[3])]):
        image=Image.open(file).convert('RGB').resize((960,720),Image.Resampling.LANCZOS)
        x,y=col*960,row*770
        draw.text((x+16,y+10),label,font=font,fill='#eaf4fa')
        canvas.paste(image,(x,y+50))
canvas.save(evidence/'参考与样板对照.png')
file=root/'化学样板/高中化学.html'
html=file.read_bytes()
manifest={
 'status':'sample-awaiting-user-review',
 'file':str(file),
 'sha256':hashlib.sha256(html).hexdigest(),
 'size':len(html),
 'comparison':str(evidence/'参考与样板对照.png'),
 'materialPass':{
  'request':'优化金属与玻璃的材质质感（结构、布局、交互不变）',
  'metalComparison':str(evidence/'材质对照-金属.png'),
  'glassDetail':str(evidence/'材质细节-玻璃.png'),
  'detail1to1':str(evidence/'材质细节-1比1.png'),
  'beforeReconstructionCheck':str(evidence/'材质重建校验.png'),
  'beforeNote':'改前画面由旧材质常量与旧 64px 环境贴图在同镜头下重建；已在三个机位与 13:31 实拍对照校验。',
  'performance':str(evidence/'performance-materials.json'),
  'changedFiles':['output/chemistry-rebuild/industrial.js','output/chemistry-rebuild/plant.js（修复红色漆被曲轴动画改色）','output/chemistry-rebuild/build.cjs（仅新增取证构建分支）'],
  'untouched':['设备结构、站位布局、镜头、交互、UI 样式']
 },
 'scope':'合成氨工厂化学样板；不修改原九科交付',
 'functionalEvidence':'functional-verification.json',
 'remainingVisualDifferences':['设备比例、厂区布局及材质光照仍非原视频资产的逐像素复现。','样板等待用户视觉认可，功能验证不代表视觉验收通过。']
}
(evidence/'review-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'comparison':str(evidence/'参考与样板对照.png'),'sha256':manifest['sha256'],'size':manifest['size']},ensure_ascii=True))
