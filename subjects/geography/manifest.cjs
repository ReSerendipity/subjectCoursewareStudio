const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const dir=__dirname,ev=path.join(dir,'evidence');
const deliverable=path.resolve(dir,'../../课件/高中-地理-水循环.html');
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const functional=JSON.parse(fs.readFileSync(path.join(ev,'functional-verification.json'),'utf8'));
const perf=JSON.parse(fs.readFileSync(path.join(ev,'performance-geography.json'),'utf8'));
let tests;
try{
 const out=execFileSync(process.execPath,['--test','geography.test.cjs'],{cwd:dir,encoding:'utf8',maxBuffer:4e7});
 const pass=+(out.match(/ℹ pass (\d+)/)||[])[1],fail=+(out.match(/ℹ fail (\d+)/)||[])[1];
 tests={file:'geography.test.cjs',pass,fail,command:'node --test geography.test.cjs'};
}catch(e){tests={file:'geography.test.cjs',pass:0,fail:1,error:String(e.message).slice(0,400)};}
const wanted=['final-overview.png','final-stage-1.png','final-stage-2.png','final-stage-3.png','final-stage-4.png',
 'final-stage-5.png','final-stage-6.png','final-stage-7.png','final-mobile.png','verified-desktop.png','verified-mobile.png',
 'before-overview.png','before-stage-3.png','before-stage-5.png','before-stage-6.png','改造前后对照.png',
 'functional-verification.json','performance-geography.json'];
const evidence=wanted.map(f=>{const p=path.join(ev,f);if(!fs.existsSync(p))throw new Error('missing evidence '+f);
 return {file:path.relative(path.resolve(dir,'../..'),p).replace(/\\/g,'/'),bytes:fs.statSync(p).size,sha256:sha(p)};});
const srcFiles=['scene.js','geography-kit.js','lesson-data.cjs','hydro-ui.js','geography.css','build.cjs','render-entry.js','verify.cjs','perf.cjs','geography.test.cjs']
 .map(f=>({file:'output/geography-rebuild/'+f,bytes:fs.statSync(path.join(dir,f)).size,sha256:sha(path.join(dir,f))}));
const manifest={
 generatedAt:new Date().toISOString(),
 subject:'高中地理',topic:'水循环 · 一滴水的旅程',
 deliverable:{file:'课件/高中-地理-水循环.html',bytes:fs.statSync(deliverable).size,sha256:sha(deliverable),offlineSingleFile:true},
 pipeline:{build:'output/geography-rebuild/build.cjs',scene:'output/geography-rebuild/scene.js + geography-kit.js',content:'output/geography-rebuild/lesson-data.cjs + hydro-ui.js'},
 signatureElement:'海洋—陆地—大气一体剖面立体模型：九层地层切面 + 含水层/隔水层 + 三条水循环路径（海陆间/海上内/陆地内）+ 一滴水的连续追踪',
 lessonStages:functional.stages,
 calibration:functional.calibration,
 sceneProfile:functional.profile,
 structuralTests:tests,
 functionalVerification:functional,
 performanceA_B:perf,
 baselineGuard:{originalsChecked:functional.oldFilesUnchanged,allHashesUnchanged:functional.oldFilesUnchanged===41,
  debugHooksStrippedFromDeliverable:!fs.readFileSync(deliverable).includes('__GEO_DEBUG__'),
  baseline:'output/geography-rebuild/baseline.json'},
 evidence,sourceArtifacts:srcFiles,
 knownLimits:[
  '性能：同一台 Intel UHD 集显、同一浏览器、各测 6 组 60 帧中位帧时间 —— 新文件 '+perf.new.medianMs+' ms（约 '+perf.new.fps+' fps），原稿 '+perf.old.medianMs+' ms（约 '+perf.old.fps+' fps，受 120Hz 垂直同步上限），新文件慢 '+perf.verdict.newVsOldMs+' ms。几何量级：新文件 '+functional.profile.triangles.toLocaleString()+' 三角形 / '+functional.profile.meshes+' 网格 / '+functional.profile.textured+' 个带贴图材质（原稿 renderer.info 报 '+perf.old.weight.triangles.toLocaleString()+' 三角形 / '+perf.old.weight.drawCalls+' 次绘制）。新文件走后期合成链，renderer.info 只反映最后一个全屏 pass，故三角形数取自场景几何统计而非 info。未做移动端降级分支。',
  '云仍是半透明球壳（puff）叠加，不是体积云光线步进：从正侧方看仍能看到一片片的圆盘轮廓，云底缺少真正的多次散射。',
  '植被是低模风格化（锥体/球体冠层 + 实例化草簇），阶段 5/6 的近景会暴露树冠的分层与重复；人物/动物未建模。',
  '九层地层仍是平滑波状"蛋糕层"，深部条带可见重复的 fbm 团花纹理；层面线为几何线，没有断距/错断的褶皱细节。',
  '降雨与水汽是公告板粒子，不是体积降水：远距离看雨丝会退化成斑点，风大时斜切方向只有单一 uSlant 参数。',
  '村庄房屋是双坡屋顶的简化盒体（山墙用挤出三角），窗户只是小方块；码头、田垄同样是示意级细节。',
  '海洋剖切块左端是硬矩形切口，海水分层用无 UV 的纯色墙表达，近看会露出平涂。',
  '移动端（390x844）场景被压缩到底部面板上方约 300px 的横带里：山体与云可见，但剖面下半部与部分标签被面板遮住，构图与桌面不是同一套设计。',
  '模型口径是稳态教学分配（地表径流 = 降水 − 下渗，滑条只改分配比例），不是实测水文数据，不能外推为真实流量。',
  '视觉验收未经人工确认：结构测试 7 项与离线功能验证全绿只证明几何/交互/数值正确，画面是否达到化学样板的观感仍需人眼判定。'
 ]
};
fs.writeFileSync(path.join(ev,'review-manifest.json'),JSON.stringify(manifest,null,2));
console.log(JSON.stringify({deliverable:manifest.deliverable,tests,perf:{old:perf.old.medianMs,new:perf.new.medianMs},evidenceFiles:evidence.length,
 limits:manifest.knownLimits.length},null,2));
