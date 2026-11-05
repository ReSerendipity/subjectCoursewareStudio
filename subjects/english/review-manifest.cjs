const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dir=__dirname, ev=path.join(dir,'evidence');
const readJson=f=>JSON.parse(fs.readFileSync(path.join(ev,f),'utf8'));
const manifest=readJson('manifest.json');
const fn=readJson('functional-verification.json');
const perf=readJson('performance-english.json');
const file=path.resolve(dir,'../../课件/高中-英语-定语从句.html');
const bytes=fs.statSync(file).size;
const sha256=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
if(bytes!==manifest.bytes||sha256!==manifest.sha256)throw new Error('manifest mismatch');
const built=fs.statSync(file).mtime.toISOString();
const evidenceFiles=['final-overview.png','final-stage-1.png','final-stage-2.png','final-stage-3.png','final-stage-4.png','final-stage-5.png','final-stage-6.png','final-mobile.png','verified-mobile.png','verified-signature.png','opened-window.png','before-overview.png','before-stage-5.png','改造前后对照.png','ui-atlas.png','functional-verification.json','performance-english.json','manifest.json','ledger.md'];
const evidence=evidenceFiles.map(f=>({file:f,bytes:fs.statSync(path.join(ev,f)).size}));
const review={
  deliverable:'课件/高中-英语-定语从句.html',
  bytes,
  sha256,
  built,
  topic:'高中英语 · 定语从句 · 句子如何连接（七段句法铸造车间）',
  stages:7,
  tests:{command:'node --test english.test.cjs',passed:7,total:7},
  design:{
    direction:'letterpress syntax foundry: glass/brass/paper, warm pendants, dark workshop, bloom-only post',
    signature:'5×4 antecedent × role matrix, 8-tile pronoun wheel, comma gate, role turret, clause carriage, sentence-output screen',
    stageCameras:{
      overview:{target:[0,.6,0],distance:30},
      antecedent:{target:[-1.9,-.35,2.0],distance:15},
      person:{target:[4.45,1.15,2.6],distance:15},
      possessive:{target:[-1.7,-.4,2.3],distance:14},
      adverbial:{target:[-3.8,-.4,2.7],distance:15.5},
      restrictive:{target:[1.6,-.25,3.6],distance:14.5},
      writing:{target:[.4,1.6,-3.3],distance:19.5}
    },
    stageProps:'wheel stages 0/2/5; turret 0/4; comma gate 0/5; screen 0/6; error + output only stage 6',
    layout:'single offline HTML; cream knowledge panel, 3D viewport, fixed footer toolbar; mobile 390×844 stacks panel below the 3D strip',
    notes:'The old delivery was a bright, low-poly conveyor with a blue UI; the rebuild keeps the same title and seven-step grammar but moves it into a dark letterpress workshop. The screen was cleared of a softbox, hoist box, pendant cord and crane cable so the live sentence is readable in the overview and stage 6.'
  },
  functional:{
    offline:fn.offline,
    externalRequests:fn.externalRequests,
    errors:fn.errors,
    stages:fn.stages,
    controls:fn.controls,
    signature:fn.signature,
    runPause:fn.runPause,
    reset:fn.reset,
    mobile:fn.mobile,
    orbit:fn.orbit,
    wheel:fn.wheel,
    stageProps:fn.stageProps,
    labelsStageScoped:fn.labelsStageScoped,
    profile:fn.profile,
    oldFilesUnchanged:fn.oldFilesUnchanged,
    protectedUnchanged:fn.protectedUnchanged,
    visualAcceptance:fn.visualAcceptance
  },
  performance:perf,
  hashGuard:{originals:41,originalsUnchanged:true,protectedSamples:3,protectedUnchanged:true},
  evidence,
  knownLimits:[
    '句法铸造车间是程序化三渲二风格，材质（纸、黄铜、铜罩、玻璃）与光照是近似，不是物理级 PBR 摄影。',
    '1440×1080 下知识面板的第三个下拉「从句类型」通常在首屏折叠线以下，需要滚动面板；运行/重置/全屏固定在页脚。',
    '移动端 390×844 把 3D 压成顶部条带、面板放在下方，正文与 20 格矩阵需要滚动；未逐段做移动端单独构图。',
    '第 3 段「who / which / that」的轮盘和第二、五段的逗号闸门在近景里可读，但闸门本身较小；粉色逗号更像字形徽章。',
    '第 5/6 段场景左侧仍有悬挂纸页和深色前景；屏幕已不再被软箱/吊钩/吊线遮挡，但暗场留白偏大。',
    '关系词轮与角色转塔的标签在 1440 下可读，移动端会缩小；标签有屏内夹边保护，仍可能出现与道具重叠。',
    '性能：旧交付 4.2ms/帧，新交付 12.6ms/帧（同 Intel UHD、1440×1080、3×60 rAF 中位数）；新场景约 60fps，但旧文件更轻。',
    '结构测试 7/7、离线 verify 0 error / 0 external 只证明功能与离线；视觉验收仍待用户确认，本清单不声称外观已获接受。'
  ]
};
fs.writeFileSync(path.join(ev,'review-manifest.json'),JSON.stringify(review,null,2));
console.log('review-manifest.json',bytes,sha256.slice(0,8),'evidence',evidence.length);
