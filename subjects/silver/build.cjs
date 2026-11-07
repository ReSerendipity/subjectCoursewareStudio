/* 用共享补丁层装配单文件产物；科目私有补丁写在 EXTRA 里。 */
const fs = require('node:fs'), path = require('node:path');
const { patchApp, assemble } = (function(){for(const p of ['../build/subject-build.cjs','../../toolkit/base/subject-build.cjs']){try{return require(p)}catch{}}throw new Error('subject-build.cjs not found in ../build or ../../toolkit/base')})();
let esbuild; for (const p of ['esbuild','../build/node_modules/esbuild','../../toolkit/base/node_modules/esbuild','../chemistry-rebuild/node_modules/esbuild']) { try { esbuild = require(p); break; } catch {} }
if (!esbuild) throw new Error('找不到 esbuild：请在 toolkit/base 运行 npm install，或显式提供可用依赖路径');
const __baseCandidates = [path.resolve(__dirname,'../build'), path.resolve(__dirname,'../../toolkit/base')].filter(p=>fs.existsSync(path.join(p,'app.js')));
const base = __baseCandidates[0] || path.resolve(__dirname,'../../toolkit/base'), dir = __dirname;
const SPEC = JSON.parse(fs.readFileSync(path.join(dir, 'subject-spec.json'), 'utf8'));
const read = (f, d = dir) => fs.readFileSync(path.join(d, f), 'utf8');
const literal = v => (typeof v === 'function' ? '(' + (/^function/.test(v.toString()) ? v.toString() : 'function ' + v.toString()) + ')'
  : Array.isArray(v) ? '[' + v.map(literal).join(',') + ']'
    : v && typeof v === 'object' ? '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ':' + literal(x)).join(',') + '}'
      : JSON.stringify(v));
const EXTRA = [
  // ['共享 app 里的原文', '替换后的原文'],  ← 科目专属补丁写在这里，缺失一样会抛错
  ['l.stage<0||state.stage===0||l.stage===state.stage', "l.stage<0||(state.stage===0?l.variant!=='detail':l.stage===state.stage)"], // 默认带上：共享 app 在全景段放出所有标签，段一多就撞破「每段 1–10 个」上限
  /* 提示音响度这件事改在共享 app.js 里做（45ms/正弦/.045 → 90ms/三角/.12），全库一次改；
     科目层不再挂这三条补丁——挂着的后果是共享层一改就「原文找不到」直接抛错，那正是 patchApp 该有的行为。 */
];
(async () => {
  const bundle = await esbuild.build({ entryPoints: [path.join(dir, 'render-entry.js')], bundle: true, minify: true, format: 'iife', write: false, target: ['es2020'], legalComments: 'inline' });
  const lesson = require(path.join(dir, 'lesson-data.cjs'));
  const app = patchApp(read('app.js', base), SPEC.app, EXTRA);
  const template = read('template.html', base);
  const parts = { TITLE: '高中' + SPEC.cn + ' · ' + SPEC.title, CSS: read('app.css', base) + '\n' + read(SPEC.id + '.css'), THREE: 'window.__POST=' + JSON.stringify(SPEC.post) + ';' + bundle.outputFiles[0].text, DATA: literal(lesson), KIT: fs.existsSync(path.join(dir, SPEC.id + '-kit.js')) ? read(SPEC.id + '-kit.js') : '', SCENE: read('scene.js'), APP: app };
  const r = assemble({ template, parts, out: process.env.COURSEWARE_OUT || path.resolve(__dirname, '..', '..', SPEC.deliverable), dir, lesson });
  console.log(r.sha256.slice(0, 16) + ' ' + (r.bytes / 1048576).toFixed(2) + ' MiB');
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });
