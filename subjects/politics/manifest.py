from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, hashlib, re

root = Path(__file__).resolve().parents[2]
ev = root / 'output/politics-rebuild/evidence'
deliverable = root / '政治样板/高中政治.html'
font = ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 26)
small = ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 20)

rows = [
    ('全景 · 一座城的环轨', ev / 'before-overview.png', ev / 'final-overview.png'),
    ('生产 · 车间与出厂货箱', ev / 'before-stage-1.png', ev / 'final-stage-1.png'),
    ('交换 · 集市货架与数据牌', ev / 'before-stage-3.png', ev / 'final-stage-3.png'),
]
CW, CH, HEAD = 960, 690, 96
canvas = Image.new('RGB', (CW * 2, HEAD + CH * len(rows)), '#efe6d6')
draw = ImageDraw.Draw(canvas)
draw.text((16, 30), '改造前（交付/高中政治.html）', font=font, fill='#5b4227')
draw.text((CW + 16, 30), '改造后（政治样板/高中政治.html · 待视觉验收）', font=font, fill='#1d4f4a')
for i, (label, before, after) in enumerate(rows):
    for col, file in enumerate([before, after]):
        image = Image.open(file).convert('RGB').resize((CW, CH), Image.Resampling.LANCZOS)
        canvas.paste(image, (col * CW, HEAD + i * CH))
    draw.rectangle((0, HEAD + i * CH, CW * 2, HEAD + i * CH + 32), fill='#2b4a46')
    draw.text((16, HEAD + i * CH + 5), label, font=small, fill='#f4ead2')
canvas.save(ev / '改造前后对照.png')

tests_text = (ev / 'structural-tests.txt').read_text(encoding='utf-8')
counts = {k: int(re.search(r'ℹ ' + k + r' (\d+)', tests_text).group(1)) for k in ['tests', 'pass', 'fail']}
assert counts['fail'] == 0, 'structural tests must be green before the manifest is written'

html = deliverable.read_bytes()
verify = json.loads((ev / 'functional-verification.json').read_text(encoding='utf-8'))
perf = json.loads((ev / 'performance-materials.json').read_text(encoding='utf-8'))

evidence = sorted(p.name for p in ev.glob('final-*.png')) + sorted(p.name for p in ev.glob('mobile-stage-*.png')) + sorted(p.name for p in ev.glob('对照-*.png')) + [
    'before-overview.png', 'before-stage-1.png', 'before-stage-3.png', 'verified-mobile.png',
    '改造前后对照.png', 'functional-verification.json', 'performance-materials.json', 'structural-tests.txt',
]

manifest = {
    'subject': '高中政治 · 必修2 经济与社会',
    'topic': '社会再生产 · 经济如何循环',
    'status': 'awaiting-user-visual-acceptance',
    'deliverable': str(deliverable),
    'bytes': len(html),
    'sha256': hashlib.sha256(html).hexdigest(),
    'signatureElement': '一座城的物资流：城西生产厂 → 物资分配中心 → 城东集市 → 梧桐里社区，常亮环轨 + 消费指回生产的反馈箭头（未复用化学科的故障/微步骤/剖切装置）',
    'stages': ['全景', '生产', '分配', '交换', '消费', '反馈', '循环'],
    'controls': ['供给数量', '意愿需求数量', '居民收入指数', '储蓄比例'],
    'structuralTests': {'counts': counts, 'asserts': [
        '7 段 = 7 机位，机位数值全部有限且相机在地面以上',
        '全部矩阵与顶点有限（实测 3885 网格 / 315990 三角形）',
        '供给→库存、需求→未满足、收入与储蓄→消费能力，四个控件各自驱动自己的读数',
        '库存与未满足需求互斥（含供=需双零）',
        '消费能力 = 收入 × (1 − 储蓄/100)，四组数值逐一断言',
        '改储蓄不改变生产读数；四站点与环轨在七段全程可见；反馈箭头只在 0/5/6 出现',
        '货箱实例、分拣线随仿真时间运动，时钟停则停',
        '每条场景标签都挂在真实坐标与真实段上，且为中文教学文本',
    ]},
    'functionalVerification': {
        'offline': verify['offline'],
        'externalRequests': verify['externalRequests'],
        'consoleErrors': verify['errors'],
        'stages': verify['stages'],
        'labelsPerStage': verify['labelCountsPerStage'],
        'surplus': verify['surplus'],
        'shortage': verify['shortage'],
        'balanced': verify['balanced'],
        'capacityFormula': verify['capacityFormula'],
        'savingLeavesProductionUnchanged': verify['savingLeavesProductionUnchanged'],
        'loopStage': verify['loopStage'],
        'orbit': verify['orbit'], 'wheel': verify['wheel'], 'reset': verify['reset'],
        'mobile': {'noSideScroll': verify['mobile']['noSideScroll'],
                   'readingsUncovered': all(m['insideViewport'] and not m['covered'] for m in verify['mobile']['metrics']),
                   'controlsReachable': all(c['reachable'] for c in verify['mobile']['controls']),
                   'sceneHeightPx': verify['mobile']['sceneHeight']},
        'oldFilesUnchanged': verify['oldFilesUnchanged'],
        'profile': verify['profile'],
    },
    'performance': {
        'method': perf['method'],
        'old': perf['old'], 'new': perf['new'], 'comparison': perf['comparison'],
        'referenceAcceptedChemistrySample': {'medianMs': 54.2, 'fps': 18.5, 'meshes': 733, 'triangles': 676858, 'texturedMaterials': 367},
        'noiseNote': '同一文件在本机重复测量的中位数在 45.8–129.2ms 之间抖动（Intel UHD 集显功耗限制），因此只把中位数的量级当结论，不当精确值。',
    },
    'factRedlines': {
        'bidirectionalRelation': '生产决定消费、消费反作用于生产：场景同时保留常亮环轨与消费→生产的反馈箭头，面板与文案均按双向表述，未画成单向箭头。',
        'distributionExchangeNotMerged': '分配与交换各有独立站点、独立招牌与独立数据牌（分配调度 / 交换供需），未被省略或合并。',
        'noPriceSimulation': '全篇不出现价格数值与价格预测；交换牌、反馈牌与 notes 均标注“课堂情境 / 不模拟实际价格”。',
        'willingDemandNotPurchasingPower': '意愿需求与消费能力指数分列两个指标，面板 callout 明示“意愿需求不等于购买力”。',
        'mutualExclusion': '库存与未满足需求按 max(0, 差) 计算，功能验证覆盖供>需、需>供、供=需三种状态。',
    },
    'knownLimits': [
        '集显帧率：新文件在本机 Intel UHD 上两轮中位为 50.0ms（≈20fps）与 62.5ms（≈16fps），已通过的化学样板同法测得 54.2ms（≈18.5fps），旧版空壳场景 16.6–20.8ms（≈48–60fps）。同文件重复测量抖动可达 ±30%，所以只报量级。要再快需要合并静态网格或降低 SSAO/像素比，会牵动画质，未擅自执行。',
        '远景楼群重复：28 圈远景楼 + 19 座塔楼共用 3 套立面贴图，近看窗户图案有循环感。',
        '数据牌小字：牌面大数字（80 / 60 / 56.0）在默认机位可读，标题与脚注行在 1440×1080 下约 8–10px，需要滚轮放大才完全清晰。',
        '集市内部货架被摊位雨棚遮挡，商品主要在“当季果蔬”前沿摊位与货筐上可读。',
        '人物为风格化低模（无五官、袖筒简化），只按中景取景，特写会暴露模型。',
        '反馈箭头在近景 1–4 段隐藏以免压住主体，因此“生产/分配/交换”单段画面里看不到反馈关系，只有全景/反馈/循环三段可见。',
        '移动端 3D 视口只有约 390×400px，七段各自重调了轨道半径与方位（近景段缩短、部分段改从广场一侧取景），但远景楼群仍偏密、环节标签较挤。',
    ],
    'evidence': evidence,
}
(ev / 'review-manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({'bytes': manifest['bytes'], 'sha256_16': manifest['sha256'][:16], 'tests': counts,
                  'evidenceCount': len(evidence), 'sheet': str(ev / '改造前后对照.png')}, ensure_ascii=False, indent=1))
