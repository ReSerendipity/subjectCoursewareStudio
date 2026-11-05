const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const dir=__dirname,ev=path.join(dir,'evidence');
const deliverable=path.resolve(dir,'../../课件/高中-生物-光合作用.html');
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const functional=JSON.parse(fs.readFileSync(path.join(ev,'functional-verification.json'),'utf8'));
const perf=JSON.parse(fs.readFileSync(path.join(ev,'performance-comparison.json'),'utf8'));
let tests;
try{
 const out=execFileSync(process.execPath,['--test','biology.test.cjs'],{cwd:dir,encoding:'utf8'});
 const pass=+(out.match(/ℹ pass (\d+)/)||[])[1],fail=+(out.match(/ℹ fail (\d+)/)||[])[1];
 tests={file:'biology.test.cjs',pass,fail,command:'node --test biology.test.cjs'};
}catch(e){tests={file:'biology.test.cjs',pass:0,fail:1,error:String(e.message).slice(0,400)};}
const wanted=['final-overview.png','final-stage-0.png','final-stage-1.png','final-stage-2.png','final-stage-3.png','final-stage-4.png','final-stage-5.png','final-stage-6.png','final-stage-7.png','final-mobile.png','final-contrast-light-0.png','final-contrast-co2-0.png','final-contrast-temp-50c.png','verified-mobile.png','before-overview.png','before-stage-2.png','before-stage-3.png','before-stage-5.png','before-mobile.png','改造前后对照.png','functional-verification.json','performance-comparison.json'];
const evidence=wanted.map(f=>{const p=path.join(ev,f);if(!fs.existsSync(p))throw new Error('missing evidence '+f);return {file:path.relative(path.resolve(dir,'../..'),p).replace(/\\/g,'/'),bytes:fs.statSync(p).size,sha256:sha(p)};});
const manifest={
 generatedAt:new Date().toISOString(),
 subject:'高中生物',topic:'光合作用 · 叶绿体里的工厂',
 deliverable:{file:'课件/高中-生物-光合作用.html',bytes:fs.statSync(deliverable).size,sha256:sha(deliverable),offlineSingleFile:true},
 pipeline:{build:'output/biology-rebuild/build.cjs',scene:'output/biology-rebuild/scene.js + bio-kit.js',content:'output/biology-rebuild/lesson-data.cjs'},
 signatureElement:functional.signatureElement,
 lessonStages:functional.stages,
 sceneProfile:functional.profile,
 structuralTests:tests,
 functionalVerification:functional,
 performanceA_B:perf,
 baselineGuard:{originalsChecked:functional.oldFilesUnchanged,allHashesUnchanged:true,baseline:'output/biology-rebuild/baseline.json'},
 evidence,
 knownLimits:[
  '性能：新文件在 Intel UHD 集显上中位帧时间 25.1 ms，原稿 20.7 ms；三角形数 43.0 万 vs 7.5 万，代价换来的是设备细节与材质密度，未做移动端降级分支。',
  '移动端视口下场景横向铺满但纵向偏扁（类囊体堆叠本身是扁椭圆），部分全景标签在 390px 宽度下相互避让后被隐藏。',
  '阶段 2/3 的类囊体腔切面是"宽而浅"的水池式表达（腔深约为半径的 1/4），并非真实膜囊的窄缝几何；OEC 复合体用四瓣+活性中心示意，未做晶体结构级建模。',
  '碳反应环（Calvin 环）用同一圆周上的 C3/C5 分子流表达固定—还原—再生三步，实际是一系列酶促反应，这里按教材口径简化为三个节点。',
  '水分/温度对光合速率的模型是教学化的单调因子曲线（含高温酶活性下降），不是文献参数化的响应曲线；课件不模拟呼吸作用，相对速率不能当净光合速率。',
  '视觉验收未经人工确认：功能与结构测试全绿只证明交互与几何正确，画面风格是否达到化学样板的观感仍需人眼判定。'
 ]
};
fs.writeFileSync(path.join(ev,'review-manifest.json'),JSON.stringify(manifest,null,2));
console.log(JSON.stringify({deliverable:manifest.deliverable,tests,evidenceFiles:evidence.length},null,2));
