/* 真机变体生成器：从仓库产物复制一份，在 </body> 前追加一段注入脚本，写到 variant-root。
   产物本身不动；注入只做「隐藏一类网格」这种可判定的开关，并用 document.title 回写命中数，
   这样 verify-variants.cjs 能在桌面先证明注入真的生效，再上真机计时。 */
const fs = require('node:fs'), path = require('node:path');

const REPO_COURSEWARE = process.argv[2] || '.';
const OUT_DIR = process.argv[3] || path.join(__dirname, 'variant-root', 'courseware');

/* 每个变体：一句谓词（在页面里对 material 求值）+ 一句中文标签。只改这一处，别的都照抄产物。 */
const VARIANTS = {
  dpr1: { kind: 'replace', from: 'renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35))', to: 'renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.0))' },
  notransp: { kind: 'hide', scope: 'mesh', pred: 'x.transparent', label: '隐藏透明' },
  alltransp: { kind: 'hide', scope: 'all', pred: 'x.transparent', label: '隐藏全部透明层' },
  faint: { kind: 'hide', scope: 'all', pred: '(x.transparent&&x.opacity<=0.07)', label: '隐藏α≤0.07' },
  heavy: { kind: 'hide', scope: 'all', pred: '(x.transparent&&x.opacity>0.07)', label: '隐藏α>0.07' },
  noshadow: {
    kind: 'inject',
    /* 关阴影采样必须同时置 needsUpdate，否则着色器仍按带阴影的版本编译，变体等于没改。 */
    body: "<script>setTimeout(()=>{const r=window.lessonApp&&window.lessonApp.renderer;if(!r)return setTimeout(arguments.callee,300);r.shadowMap.enabled=false;r.shadowMap.autoUpdate=false;let n=0;window.lessonApp.scene.traverse(o=>{if(o.isMesh&&o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{m.needsUpdate=true;n++;});});document.title='阴影关闭 '+n+' 材质';},4000);</script>",
  },
  /* 下面三条把「隐藏透明层」这一笔账拆开：隐藏同时去掉混合、去掉着色器、也去掉绘制。
     blend 只关混合（东西照画，只是变成不透明），noclear 只关 clearcoat/iridescence，noenv 只关环境反射。
     三者都不给交付用，只用来判定该改哪一笔。 */
  blend: {
    kind: 'inject',
    body: "<script>setTimeout(()=>{const s=window.lessonApp&&window.lessonApp.scene;if(!s)return setTimeout(arguments.callee,300);let n=0;s.traverse(o=>{if(o.isMesh||o.isSprite||o.isPoints)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m&&m.transparent){m.transparent=false;m.needsUpdate=true;n++;}});});document.title='混合关闭 '+n+' 材质';},4000);</script>",
  },
  noclear: {
    kind: 'inject',
    body: "<script>setTimeout(()=>{const s=window.lessonApp&&window.lessonApp.scene;if(!s)return setTimeout(arguments.callee,300);let n=0;s.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m&&(m.clearcoat||m.iridescence||m.sheen||m.transmission)){m.clearcoat=0;m.iridescence=0;m.sheen=0;m.transmission=0;m.needsUpdate=true;n++;}});});document.title='物理附加项关闭 '+n+' 材质';},4000);</script>",
  },
  noenv: {
    kind: 'inject',
    body: "<script>setTimeout(()=>{const a=window.lessonApp;if(!a||!a.scene)return setTimeout(arguments.callee,300);a.scene.environment=null;let n=0;a.scene.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m){m.envMap=null;m.needsUpdate=true;n++;}});});document.title='环境反射关闭 '+n+' 材质';},4000);</script>",
  },
  /* 诊断臂（不给交付用）：把每帧 CPU 成本里的「世界矩阵更新 + 场景遍历」拆掉。
     真机页内探针实测各科 GPU 收尾都是 0，帧时间全在主线程；这个臂冻住矩阵更新，
     动画中的物体会因此定住——画面会变，所以只用来读成本，不用来出片。 */
  staticmat: {
    kind: 'inject',
    body: "<script>setTimeout(()=>{const a=window.lessonApp;if(!a||!a.scene)return setTimeout(arguments.callee,300);let n=0;a.scene.traverse(o=>{if(o.isMesh||o.isSprite||o.isPoints){o.matrixAutoUpdate=false;o.updateMatrix();n++;}});document.title='静态矩阵 '+n+' 对象';},3500);</script>",
  },
  /* 诊断臂：阴影贴图只烘一次（静态场景的标准做法）。移动件的影子会留在原位，所以画面会变，
     这里先只读成本，能不能采用要回到画面判定。 */
  shadowonce: { kind: 'inject', body: "<script>setTimeout(()=>{const r=window.lessonApp&&window.lessonApp.renderer;if(!r)return setTimeout(arguments.callee,300);r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;document.title='阴影只烘一次';},4000);</script>" },
  /* 诊断臂：全部不投影（把阴影 pass 整个去掉，读它的上限） */
  nocasters: { kind: 'inject', body: "<script>setTimeout(()=>{const a=window.lessonApp;if(!a||!a.scene)return setTimeout(arguments.callee,300);let n=0;a.scene.traverse(o=>{if(o.isMesh&&o.castShadow){o.castShadow=false;n++;}});document.title='投影者清零 '+n+' 个';},3500);</script>" },

  /* 诊断臂（不给交付用）：关掉渲染器的逐帧透明排序，验「排序本身」的成本。
     排序关掉会改变透明体的叠画顺序，画面会变，只用来读成本。 */
  nosort: { kind: 'inject', body: "<script>setTimeout(()=>{const r=window.lessonApp&&window.lessonApp.renderer;if(!r)return setTimeout(arguments.callee,300);r.sortObjects=false;document.title='排序已关';},3500);</script>" },

  /* 诊断臂（不给交付用）：每 4 个网格只留 1 个，用来测「成本是否随对象数线性走」。
     政治 3885 个网格、探针里 37ms 全在主线程，先排除了混合/阴影/DPR/矩阵更新，
     这一臂如果时间按对象数比例掉，就是逐对象绘制提交在吃帧时间。 */
  fewobj: { kind: 'inject', body: "<script>setTimeout(()=>{const a=window.lessonApp;if(!a||!a.scene)return setTimeout(arguments.callee,300);let i=0,n=0;a.scene.traverse(o=>{if(o.isMesh){if((i++%4)!==0){o.visible=false;n++;}}});document.title='留四分之一 隐藏 '+n+' 网格';},3500);</script>" },

};

/* scope=mesh 只关网格，scope=all 连 sprite/points 一起关。生成的 notransp/noshadow 与首轮真机证据逐字节一致，
   这样同一套工具既能复现旧结论，又能长出新变体（faint/heavy/alltransp）。 */
const hideScript = (scope, pred, label) =>
  `<script>setTimeout(()=>{const s=window.lessonApp&&window.lessonApp.scene;if(!s)return setTimeout(arguments.callee,300);let n=0;` +
  `s.traverse(o=>{if(${scope === 'all' ? 'o.isMesh||o.isSprite||o.isPoints' : 'o.isMesh'}){const m=Array.isArray(o.material)?o.material:[o.material];` +
  `if(m.some(x=>x&&${pred})){o.visible=false;n++;}}});document.title='${label} '+n+' 个';},4000);</script>`;

function build(cn, names) {
  const src = path.join(REPO_COURSEWARE, `高中${cn}.html`);
  if (!fs.existsSync(src)) throw new Error('找不到基线产物 ' + src);
  const base = fs.readFileSync(src, 'utf8');
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const out = [];
  for (const v of names) {
    const def = VARIANTS[v];
    if (!def) throw new Error('未定义变体 ' + v);
    let text;
    if (def.kind === 'replace') {
      if (!base.includes(def.from)) throw new Error(`${cn}-${v}：基线里找不到要替换的原文（产物改过？），拒绝生成空变体`);
      text = base.replace(def.from, def.to);
    } else if (def.kind === 'hide') {
      text = base.replace('</body>', hideScript(def.scope, def.pred, def.label) + '</body>');
    } else {
      text = base.replace('</body>', def.body + '</body>');
    }
    if (text === base) throw new Error(`${cn}-${v}：注入未生效（没有 </body>？），拒绝写出相同文件`);
    const dest = path.join(OUT_DIR, `高中${cn}-${v}.html`);
    fs.writeFileSync(dest, text);
    out.push(`${path.basename(dest)} (${Buffer.byteLength(text)}B)`);
  }
  return out;
}

if (require.main === module) {
  const subs = (process.argv[4] || '生物,历史').split(',');
  const names = (process.argv[5] || Object.keys(VARIANTS).join(',')).split(',').filter(Boolean);
  for (const cn of subs) console.log(build(cn, names).join('\n'));
  console.log('已生成 ' + subs.length + ' 科 × ' + names.length + ' 变体 → ' + OUT_DIR);
}
module.exports = { VARIANTS, build, hideScript };
