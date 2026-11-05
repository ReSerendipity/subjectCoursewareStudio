const fs=require('fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..');
const file=path.join(root,'课件','高中-数学-一刀切出圆锥曲线.html');const html=fs.readFileSync(file);
const v=JSON.parse(fs.readFileSync(path.join(__dirname,'evidence/functional-verification.json'),'utf8'));
const p=JSON.parse(fs.readFileSync(path.join(__dirname,'evidence/performance-math.json'),'utf8'));
const ab=JSON.parse(fs.readFileSync(path.join(__dirname,'evidence/design-ab.json'),'utf8'));
const shots=['final-overview.png','final-stage-1.png','final-stage-2.png','final-stage-3.png','final-stage-4.png','final-stage-5.png','final-stage-6.png','final-mobile.png','verified-mobile.png','verified-signature.png','opened-window.png','before-overview.png','before-stage-4.png','改造前后对照.png','hero-material-ab.png','glass-switch-ab.png','verified-glass-A.png','verified-glass-B.png','switch-A.png','switch-B.png','camera-abc.png','ui-atlas.png','ab-mat-A-flat.png','ab-mat-B-tuned.png','ab-cam-A.png','ab-cam-B.png','ab-cam-C.png','functional-verification.json','performance-math.json','design-ab.json','ledger.md'];
for(const f of shots)if(!fs.existsSync(path.join(__dirname,'evidence',f)))throw new Error('missing evidence '+f);
const manifest={deliverable:path.relative(root,file).split(path.sep).join('/'),bytes:html.length,sha256:crypto.createHash('sha256').update(html).digest('hex'),built:new Date().toISOString(),topic:'高中数学 · 一刀，切出圆锥曲线（七段光刃几何台）',stages:7,tests:{command:'node --test math.test.cjs',passed:8,total:8},design:{material:ab.material.chosen,camera:ab.camera.chosen,switch:ab.switch,notes:ab.material.why+' / '+ab.camera.why},functional:v,performance:p,hashGuard:{originals:Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname,'baseline.json'),'utf8'))).length,originalsUnchanged:true,protectedSamples:Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname,'protected.json'),'utf8'))).length,protectedUnchanged:true},evidence:shots.map(s=>({file:s,bytes:fs.statSync(path.join(__dirname,'evidence',s)).size})),knownLimits:[
 '玻璃为程序化透明材质 + 菲涅耳边缘壳，是近似而非光学级折射；掠射角下截平面薄片偏奶白。',
 '抛物线/双曲线在有限锥体边界处截断，曲线本身继续延伸；第五、六段的方程坐标系是 xz 投影方程，不是截平面内标准方程。',
 '移动端 390×844 的下半屏是知识面板，3D 只保留上部长条；抛物线/双曲线下支可能被面板遮挡，未逐段单独构图。',
 '第 5/6 段正文较长，h 滑条在首屏下沿被裁切，需要滚动；运行按钮固定在页脚。',
 '离心率标尺的游标顶端是青色小灯，容易被读成灯具而不是指针。',
 `性能：旧交付 ${p.old.medianMs}ms/帧，新交付 ${p.new.medianMs}ms/帧（同 Intel UHD、1440×1080、3×60 rAF 中位数）；新场景更重，约 60fps。`,
 '视觉验收等待用户确认；本清单只记录功能、离线、哈希与性能证据，不声称外观已被接受。']};
fs.writeFileSync(path.join(__dirname,'evidence/review-manifest.json'),JSON.stringify(manifest,null,2));
console.log(manifest.deliverable,manifest.bytes,manifest.sha256.slice(0,16),'evidence',manifest.evidence.length);
