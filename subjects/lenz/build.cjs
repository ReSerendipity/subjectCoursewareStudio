/* 仓内原生单文件构建：明确注入 window.LESSON，避免把对象字面量当脚本块执行。 */
const fs = require('node:fs');
const path = require('node:path');
const { patchApp, assemble } = require('../../toolkit/base/subject-build.cjs');
let esbuild;
for (const p of ['esbuild', '../../toolkit/base/node_modules/esbuild']) {
  try { esbuild = require(p); break; } catch { }
}
if (!esbuild) throw new Error('找不到 esbuild：请在 toolkit/base 执行 npm ci');
const dir = __dirname;
const base = path.resolve(dir, '../../toolkit/base');
const SPEC = JSON.parse(fs.readFileSync(path.join(dir, 'subject-spec.json'), 'utf8'));
const read = (f, d = dir) => fs.readFileSync(path.join(d, f), 'utf8');
const literal = v => typeof v === 'function' ? '(' + (/^function/.test(v.toString()) ? v.toString() : 'function ' + v.toString()) + ')'
  : Array.isArray(v) ? '[' + v.map(literal).join(',') + ']'
    : v && typeof v === 'object' ? '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ':' + literal(x)).join(',') + '}'
      : JSON.stringify(v);
const EXTRA = [
  ['l.stage<0||state.stage===0||l.stage===state.stage', "l.stage<0||(state.stage===0?l.variant!=='detail':l.stage===state.stage)"]
];
(async () => {
  const bundle = await esbuild.build({
    entryPoints: [path.join(dir, 'render-entry.js')], bundle: true, minify: true,
    format: 'iife', write: false, target: ['es2020'], legalComments: 'inline'
  });
  const lesson = require(path.join(dir, 'lesson-data.cjs'));
  const app = patchApp(read('app.js', base), SPEC.app, EXTRA);
  const pass = Math.max(0, Math.min(2, Number(process.env.LENZ_PASS || SPEC.enrichmentPass || 2)));
  let template = read('template.html', base);
  const metricsAnchor = '<div id="metrics" class="metrics" aria-live="polite"></div>';
  if (!template.includes(metricsAnchor)) throw new Error('模板缺少 metrics 锚点，无法补 state-tag');
  template = template.replace(metricsAnchor, '<span id="state-tag" hidden></span>' + metricsAnchor);
  const parts = {
    TITLE: '高中物理 · 楞次定律 · 阻碍的变化',
    CSS: read('app.css', base) + '\n' + read('lenz.css'),
    THREE: 'window.__POST=' + JSON.stringify(SPEC.post) + ';' + bundle.outputFiles[0].text,
    DATA: 'window.LESSON=' + literal(lesson) + ';',
    KIT: read('lenz-kit.js'),
    SCENE: 'window.__LENZ_PASS__=' + pass + ';\n' + read('scene.js'),
    APP: app
  };
  const out = process.env.COURSEWARE_OUT || path.resolve(dir, '../..', SPEC.deliverable);
  const result = assemble({ template, parts, out, dir, lesson });
  const buildManifestPath = path.join(dir, 'evidence', 'manifest.json');
  const buildManifest = JSON.parse(fs.readFileSync(buildManifestPath, 'utf8'));
  buildManifest.file = SPEC.deliverable;
  fs.writeFileSync(buildManifestPath, JSON.stringify(buildManifest, null, 2) + '\n');
  console.log(JSON.stringify({ pass, file: path.relative(path.resolve(dir, '../..'), out), sha256: result.sha256, bytes: result.bytes }));
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
