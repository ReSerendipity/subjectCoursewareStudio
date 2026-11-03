/* 共享 app 的补丁层（由 output/app-patch-census.cjs 对九科 build.cjs 的普查得出）。
   事实：九科里只有 3 处补丁是完全一致的；其余同名锚点的替换值各科都不同（灯光、曝光、雾、
   阴影、env 构造器名、buildScene 传参、标签缓存写法各成一派）——那正是复制粘贴生产线的漂移。
   因此本模块：把 3 处真通用件固定下来，把易漂移项收成一组必填参数并统一成九科里最完整的写法，
   科目私有补丁通过 extra 传入。每个锚点缺失都直接抛错，绝不静默少打一个补丁。 */
const UNIVERSAL = [
  ['renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6))', 'renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35))'],
  ['const desired={target:', 'const post=window.createPost(renderer,scene,camera);\nconst desired={target:'],
  ["l.el.style.transform='translate('+Math.round(x-width/2)+'px,'+Math.round(y-height/2)+'px)'",
   "l.el.style.transform='translate('+Math.round(Math.max(5,Math.min(w-width-5,x-width/2)))+'px,'+Math.round(y-height/2)+'px)'"]
];
const hex = n => (typeof n === 'string' ? n : '0x' + Number(n).toString(16));
function plan(cfg) {
  const p = [...UNIVERSAL];
  p.push(['renderer.toneMappingExposure=1.18', `renderer.toneMappingExposure=${cfg.exposure}`]);
  p.push(['new T.PerspectiveCamera(43,innerWidth/innerHeight,0.1,350)',
    `new T.PerspectiveCamera(${cfg.fov || 43},innerWidth/innerHeight,${cfg.near ?? 0.1},${cfg.far ?? 350})`]);
  p.push(['new T.HemisphereLight(0xeaf6ff,0x5c6460,2.0)',
    `new T.HemisphereLight(${hex(cfg.hemi[0])},${hex(cfg.hemi[1])},${cfg.hemi[2]})`]);
  p.push(['new T.DirectionalLight(0xfff0d5,3.2)', `new T.DirectionalLight(${hex(cfg.sun[0])},${cfg.sun[1]})`]);
  p.push(['sun.position.set(-20,35,18)', `sun.position.set(${cfg.sunPos.join(',')})`]);
  p.push(['sun.shadow.mapSize.set(2048,2048)', cfg.shadowStatic
    ? `sun.shadow.mapSize.set(${cfg.shadow},${cfg.shadow});renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true`
    : `sun.shadow.mapSize.set(${cfg.shadow},${cfg.shadow})`]);
  p.push(['new T.DirectionalLight(0xc0dbff,0.7)', `new T.DirectionalLight(${hex(cfg.fill[0])},${cfg.fill[1]})`]);
  if (cfg.envBuilder) p.push(['const envImages=[];', `const envTarget=${cfg.envBuilder}(T,renderer);const envImages=[];`]);
  p.push(['renderer.setSize(w,h,false);camera.aspect=w/h', 'renderer.setSize(w,h,false);post.resize(w,h);camera.aspect=w/h']);
  p.push(['scene.fog=new T.Fog(config.sky,85,190);', `scene.fog=new T.Fog(${cfg.fogColor === 'sky' ? 'config.sky' : hex(cfg.fogColor)},${cfg.fog[0]},${cfg.fog[1]});`]);
  /* 统一成九科里最完整的三个写法：buildScene 拿到渲染上下文、标签带 stage/全文、标签尺寸按内容缓存 */
  p.push(['model=window.buildScene({THREE:T,root,label:addLabel,scenario:key});',
    'model=window.buildScene({THREE:T,root,label:addLabel,scenario:key,scene,sun,hemi,renderer});']);
  p.push(['labels.push({anchor,el,stage,variant})',
    "labels.push({anchor,el,stage,variant,fullText:text});el.dataset.stage=String(stage);"]);
  p.push(['const width=l.el.offsetWidth||80,height=l.el.offsetHeight||24;',
    "if(l.lastText!==l.el.textContent||l.viewport!==w){l.el.style.display='';l.width=l.el.offsetWidth||80;l.height=l.el.offsetHeight||24;l.lastText=l.el.textContent;l.viewport=w;}const width=l.width,height=l.height;"]);
  p.push(['let show=visible&&vector.z<1', "let show=visible&&l.el.textContent.trim().length>0&&!l.el.hidden&&vector.z<1"]);
  return p;
}
function patchApp(app, cfg, extra = []) {
  const missing = [];
  for (const [from, to] of [...plan(cfg), ...extra]) {
    if (!app.includes(from)) { missing.push(from.slice(0, 70)); continue; }
    app = app.replace(from, to);
  }
  if (app.includes('renderer.render(scene,camera)')) app = app.replaceAll('renderer.render(scene,camera)', 'post.render()');
  else missing.push('renderer.render(scene,camera) → post.render()（后处理链没接到渲染路径）');
  if (missing.length) throw new Error('共享 app 锚点缺失，补丁没打全：\n  ' + missing.join('\n  '));
  return app;
}
/* 模板注入 + 产物落盘 + 证据清单：九科各自手抄的部分，这里一次性做掉。 */
function assemble({ template, parts, out, dir, lesson }) {
  const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
  const REQUIRED = ['TITLE', 'CSS', 'THREE', 'DATA', 'SCENE', 'APP'];
  const missing = REQUIRED.filter(k => !parts[k] || !template.includes('__' + k + '__'));
  if (missing.length) throw new Error('模板缺这些必需占位符（或没给值）：' + missing.join(','));
  const optional = Object.keys(parts).filter(k => !REQUIRED.includes(k) && !template.includes('__' + k + '__'));
  if (optional.length) console.log('占位符不存在，已忽略：' + optional.join(','));
  /* 残留检查必须扫模板，不能扫产物：three 自带 __THREE__/__THREE_DEVTOOLS__ 这类 token，
     扫产物会把自己的库认成未替换占位符。 */
  const declared = [...new Set((template.match(/__([A-Z][A-Z0-9_]*)__/g) || []).map(s => s.replace(/__/g, '')))];
  const unbound = declared.filter(k => parts[k] === undefined);
  if (unbound.length) throw new Error('模板有占位符但没有对应内容：' + unbound.join(','));
  const html = template.replace(/__(TITLE|CSS|THREE|DATA|KIT|SCENE|APP|EXTRA)__/g, (_, k) => parts[k] ?? '');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  if (dir) {
    fs.writeFileSync(path.join(dir, 'app.built.js'), parts.APP);
    fs.mkdirSync(path.join(dir, 'evidence'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'evidence/manifest.json'), JSON.stringify({
      file: out, bytes: Buffer.byteLength(html), sha256: crypto.createHash('sha256').update(html).digest('hex'),
      stages: (lesson && lesson.stages || []).length, post: parts.__POST_CONFIG || null
    }, null, 2));
  }
  return { html, bytes: Buffer.byteLength(html), sha256: crypto.createHash('sha256').update(html).digest('hex') };
}
module.exports = { patchApp, assemble, plan, UNIVERSAL };
