const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),ev=path.join(__dirname,'evidence');
const file=path.join(root,'课件','高中-历史-工业革命.html');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const read=(f)=>{try{return JSON.parse(fs.readFileSync(path.join(ev,f),'utf8'));}catch{return null;}};
const functional=read('functional-verification.json'),perf=read('performance-AB.json');
const tests=spawnSync(process.execPath,['--test','history.test.cjs'],{cwd:__dirname,encoding:'utf8'});
const summary=(tests.stdout||'').split('\n').filter(l=>/^ℹ (tests|pass|fail)/.test(l)).map(l=>l.trim());
const evidence=fs.readdirSync(ev).filter(f=>/\.(png|json)$/.test(f)&&!/^(probe-|sky-test|v3-|v4-|v5-|v6-|v7|v8|v9|diag)/.test(f)).sort();
const manifest={
 status:'awaiting-visual-acceptance',
 builtAt:new Date().toISOString(),
 deliverable:{path:file,relative:'课件/高中-历史-工业革命.html',bytes:fs.statSync(file).size,sha256:sha(file),singleFile:true,offlineVerified:true},
 subject:'高中历史 · 中外历史纲要（下）· 工业革命',
 teachingViews:8,
 signature:'年份时间轴 + 来源卡片 + 因果轨（技术 → 生产组织 → 社会）+ 成就/代价标签',
 structuralTests:{command:'node --test history.test.cjs',exitCode:tests.status,summary},
 functional:functional,
 performance:perf,
 performanceNote:(()=>{const v=perf&&perf.verdict;if(!v)return null;
  return `同一块显卡、1440×1080、总览视角、三轮交错取样：本文件 ${v.newMedianMs}ms/帧，被否决的平面原版 ${v.oldMedianMs}ms/帧，已验收的化学样板 ${v.chemistryMedianMs}ms/帧。`
   +(v.vsChemistry?'本文件不慢于化学样板。':'本文件慢于化学样板。')
   +(v.vsOld?'':'相对被否决的原版，画质提升确实换掉了帧时间。')
   +'注意：headless rAF 在这块中核显卡上会贴到 vsync 档位（约 8 / 16.7 / 33.4ms），数字按档位读，不当精确帧时间用。';})(),
 originalsUnchanged:functional?functional.oldFilesUnchanged:null,
 evidence,
 knownLimits:[
  '整体仍是低多边形程序化建模：砖石/木纹靠画布贴图，近景（纺织车间、汽船）能看出平面化与重复纹理。',
  '天空为着色器渐变加程序云，阴天质感偏灰，云量与远山的层次仍不如化学样板的环境光照丰富。',
  '人物仍是无面部细节的示意小人，只在中小景别成立；近景（纺织车间）会暴露简化的四肢。',
  '田野与树篱用实例化色块表现，俯视近看呈团块状；田块边界在地形上有轻微穿插。',
  '总览标签在镜头未稳定时可能少于 6 个（面板避让规则会临时隐藏压到面板/标题卡的标签）。',
  '视觉验收未通过用户确认：本轮只证明功能、离线与结构指标，画质仍需人工判定。'
 ]
};
fs.writeFileSync(path.join(ev,'review-manifest.json'),JSON.stringify(manifest,null,2));
console.log(JSON.stringify({deliverable:manifest.deliverable,structuralTests:manifest.structuralTests,evidenceCount:evidence.length,perf:perf&&perf.verdict},null,2));
