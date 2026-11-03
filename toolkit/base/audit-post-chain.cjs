/* 生产闸门：后处理档位一致性审计（行为判定，不读源码正则）。
   缺陷形态：SSAO/Bloom 构造时用满分辨率，缩放只写在 resize() 里；而
   EffectComposer.setSize() 会把每个 pass 的构造分辨率覆写回满尺寸——于是首帧与任何一次
   窗口变化之后不是同一档画面，首帧还白付一倍填充率。九科里五个 agent 各自照抄了同一处。
   判据只看事实：加载后（不触发 resize）测一次各 pass 的宽高，再派发一次 resize 测一次，
   同一 pass 的宽高比发生变化即为不一致。用法：
     node audit-post-chain.cjs                       # 审九科样板
     node audit-post-chain.cjs 政治样板/高中政治.html  # 审单科
   退出码：0=全部一致；1=有不一致；2=跑不起来（页面报错/取不到合成链）。 */
const { chromium } = require('../build/node_modules/playwright');
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '..', '..');
const usedArgs = process.argv.slice(2).length > 0;
const FILES = usedArgs ? process.argv.slice(2) : [
  ['chemistry', '化学'], ['chinese', '语文'], ['math', '数学'], ['english', '英文'], ['physics', '物理'],
  ['biology', '生物'], ['history', '历史'], ['geography', '地理'], ['politics', '政治']
].map(([, cn]) => path.join(ROOT, cn + '样板', '高中' + cn + '.html'));
/* 八科的 createPost 返回对象被 app 闭包拿住，页面上取不到 composer——看不见不等于合格，
   所以先用 getter/setter 劫持 window.createPost，把返回对象里的 composer 抄到 window.__post。 */
const TRAP = () => {
  let real;
  Object.defineProperty(window, 'createPost', {
    configurable: true,
    get() { return real ? (r, s, c) => { const api = real(r, s, c); window.__post = window.__post || api; if (!window.__post.composer && api.render) { const cs = Object.values(api).find(v => v && Array.isArray(v.passes)); if (cs) window.__post = Object.assign({}, api, { composer: cs }); } return api; } : undefined; },
    set(f) { real = f; }
  });
};
const SNAP = () => {
  const find = () => {
    const roots = [window.__post && window.__post.composer, window.lessonApp && window.lessonApp.composer];
    for (const c of roots) if (c && Array.isArray(c.passes)) return c;
    for (const v of Object.values(window)) if (v && Array.isArray(v.passes)) return v;
    return null;
  };
  const composer = find();
  if (!composer) return { error: '取不到合成链（科目未把 composer 暴露到可劫持的位置）' };
  const canvas = [lessonApp.renderer.domElement.width, lessonApp.renderer.domElement.height];
  /* 各 pass 把尺寸存在不同地方：SSAOPass 用 width/height，UnrealBloomPass 只有 mip 链
     （renderTargetsHorizontal[0]），RenderPass/OutputPass 全屏无需尺寸。
     只读 width/height 会让 bloom 变成 undefined——「读不到」曾被误当成「一致」。 */
  const sizeOf = p => {
    if (typeof p.width === 'number' && typeof p.height === 'number') return [p.width, p.height];
    const rt = (p.renderTargetsHorizontal && p.renderTargetsHorizontal[0]) || p.renderTargetBright || p.renderTarget;
    if (rt) {
      const w = rt.width || (rt.texture && rt.texture.image && rt.texture.image.width);
      const h = rt.height || (rt.texture && rt.texture.image && rt.texture.image.height);
      // UnrealBloomPass 的 renderTargetsHorizontal[0] 是 mip1，天生是标称分辨率的一半
      const k = p.renderTargetsHorizontal ? 2 : 1;
      if (w && h) return [w * k, h * k];
    }
    return [null, null];
  };
  const label = p => p.ssaoRenderTarget ? 'SSAO' : p.renderTargetsHorizontal ? 'Bloom' : p.scene !== undefined ? 'Render' : 'Output';
  return {
    canvas,
    passes: composer.passes.map(p => {
      const [w, h] = sizeOf(p);
      const kind = label(p);
      return { kind, ctor: (p.constructor && p.constructor.name) || '?', w, h, ratio: w ? +(w / innerWidth).toFixed(3) : null, sized: kind === 'SSAO' || kind === 'Bloom' };
    })
  };
};
/* 静态一侧：SSAOPass 的构造是不是直接写 innerWidth/innerHeight。
   共享 app 在初始化时就会调一次 resize()，所以「构造写满分辨率 + resize 里乘缩放」的
   代码实际首帧就是缩放档——画面没错，但读源码的人（本轮是我自己）会判成跑满分辨率，
   并据此得出「首帧≠稳态」「降档能提速」这类错误结论。故此处的判据是：说的必须等于跑的。 */
const ctorIntent = file => {
  const t = fs.readFileSync(file, 'utf8');
  const m = t.match(/new\s+[\w$]+\(\s*[\w$]+\s*,\s*[\w$]+\s*,\s*([^,)]+)\s*,\s*([^,)]+)\s*,\s*\d+\s*\)/);
  if (!m) return { found: false };
  const full = /^\s*(innerWidth|innerHeight)\s*$/.test(m[1]) && /^\s*(innerWidth|innerHeight)\s*$/.test(m[2]);
  return { found: true, full, args: m[1].trim() + ', ' + m[2].trim() };
};
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const rows = [];
  for (const raw of FILES) {
    /* 命令行给的路径按当前工作目录解析（符合直觉）；无参跑九科时才用 ROOT 拼路径 */
    const file = path.isAbsolute(raw) ? raw : (usedArgs ? path.resolve(raw) : path.join(ROOT, raw));
    if (!fs.existsSync(file)) { rows.push({ file: path.basename(file), skip: '文件不存在', opaque: true, inconsistent: [], pageErrors: 0, initPasses: [], afterPasses: [] }); continue; }
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
    const errs = []; page.on('pageerror', e => errs.push('' + e));
    await page.addInitScript(TRAP);
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
    await page.waitForTimeout(1500);
    const init = await page.evaluate(SNAP);
    /* 触发一次「同尺寸」resize：composer.setSize(w,h) 会重调每个 pass 的 setSize，
       科目自己的缩放代码也在这条路径上跑，所以同尺寸 resize 就足以暴露首帧与稳态的差别。 */
    await page.evaluate(() => { window.dispatchEvent(new Event('resize')); });
    await page.waitForTimeout(900);
    const after = await page.evaluate(SNAP);
    await page.close();
    const opaque = !!(init.error || after.error);
    const bad = [];
    const ci = ctorIntent(file);
    if (!opaque) {
      for (const p of init.passes) if (p.sized && p.ratio === null) bad.push(`${p.kind} 档位读不出来（审计看不见，不能算通过）`);
      init.passes.forEach((p, i) => {
        const q = after.passes[i];
        if (!q || p.kind !== q.kind || p.ratio === null || q.ratio === null) return;
        if (Math.abs(p.ratio - q.ratio) > 0.002) bad.push(`${p.kind} 首帧比例 ${p.ratio} → 同尺寸 resize 后 ${q.ratio}`);
      });
      const ao = init.passes.find(p => p.kind === 'SSAO');
      if (ci.found && ao && ao.ratio !== null && ci.full && ao.ratio < .99)
        bad.push(`构造写的是 ${ci.args}（说满分辨率），实测首帧比例只有 ${ao.ratio}——源码与实际不符，读代码必然误判`);
    }
    rows.push({
      file: path.basename(file), canvas: init.canvas || null, opaque, ctor: ci,
      unverifiableReason: opaque ? (init.error || after.error) : '',
      initPasses: (init.passes || []).map(p => `${p.kind} ${p.w}×${p.h} 比例${p.ratio ?? '—'}`),
      afterPasses: (after.passes || []).map(p => `${p.kind} ${p.w}×${p.h} 比例${p.ratio ?? '—'}`),
      inconsistent: bad, pageErrors: errs.length
    });
    console.log(`${path.basename(file)}  ${opaque ? '看不见档位（判不合格）：' + (init.error || after.error) : bad.length ? '不一致：' + bad.join('；') : '一致'}`);
  }
  await browser.close();
  const out = path.join(ROOT, 'output', 'post-chain-audit.json');
  const opaqueRows = rows.filter(r => r.opaque), badRows = rows.filter(r => (r.inconsistent || []).length);
  fs.writeFileSync(out, JSON.stringify({ method: '加载后与派发同尺寸 resize 后各取一次 composer.passes[].width/height；同一 pass 宽高发生变化即判不一致；取不到合成链判为看不见档位，不算通过', viewport: [1440, 1080], rows, unverifiable: opaqueRows.map(r => r.file), inconsistent: badRows.map(r => r.file) }, null, 2));
  console.log('\n汇总：审计 ' + rows.length + ' 件 · 不一致 ' + badRows.length + ' 件 · 看不见档位 ' + opaqueRows.length + ' 件 → ' + out);
  for (const r of badRows) console.log('  FAIL ' + r.file + '：' + r.inconsistent.join('；'));
  for (const r of opaqueRows) console.log('  FAIL ' + r.file + '：取不到合成链，无法证明首帧档位（新产物必须在 createPost 返回值里带 composer，或在 render-entry 里暴露 window.__post）');
  if (rows.some(r => r.pageErrors)) console.log('  注意：有科目加载即报错，见 rows.pageErrors');
  process.exitCode = badRows.length || opaqueRows.length ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 2; });
