/* 变体注入自证：在桌面浏览器里加载每个变体，读它写进 document.title 的命中数。
   数到 0 或标题没变 = 注入是死代码，真机矩阵就会把「无效变体」误判成「不相关」。
   桌面 DPR 为 1，dpr1 这里只证明文件可加载，不代表真机增益。 */
const { chromium } = require('../build/node_modules/playwright');

const SUBS = (process.argv[2] || '生物,历史').split(',');
const VARIANTS = (process.argv[3] || 'notransp,noshadow').split(',').filter(Boolean);

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    for (const cn of SUBS) {
      for (const v of ['', ...VARIANTS]) {
        const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
        const url = v === ''
          ? `http://127.0.0.1:8778/${encodeURIComponent('高中' + cn + '.html')}`
          : `http://127.0.0.1:8779/${encodeURIComponent('高中' + cn + '-' + v + '.html')}`;
        const tag = v === '' ? `${cn}-基线` : `${cn}-${v}`;
        try {
          await page.goto(url, { waitUntil: 'load', timeout: 60000 });
          await page.waitForFunction(() => !!window.lessonApp, null, { timeout: 40000 });
          await page.waitForTimeout(6000);
          const out = await page.evaluate(() => {
            const s = window.lessonApp.scene, r = window.lessonApp.renderer;
            let mesh = 0, hidden = 0, casters = 0, transp = 0, clear = 0;
            const seen = new Set();
            s.traverse(o => {
              if (o.isMesh) { mesh++; if (!o.visible) hidden++; if (o.castShadow) casters++; }
              (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
                if (!m || seen.has(m.uuid)) return; seen.add(m.uuid);
                if (m.transparent) transp++;
                if (m.clearcoat || m.iridescence || m.sheen || m.transmission) clear++;
              });
            });
            return { title: document.title, mesh, hiddenMeshes: hidden, castersStillOn: casters, shadowEnabled: r.shadowMap.enabled, transpMats: transp, clearMats: clear, hasEnv: !!s.environment };
          });
          console.log(`${tag}\n   title=「${out.title}」\n   网格 ${out.mesh}｜隐藏 ${out.hiddenMeshes}｜仍 castShadow ${out.castersStillOn}｜shadowMap=${out.shadowEnabled}｜透明材质 ${out.transpMats}｜带物理附加项 ${out.clearMats}｜scene.environment=${out.hasEnv ? '有' : '无'}`);
        } catch (e) {
          console.log(`${tag}  FAIL ${e.message.split('\n')[0]}`);
        } finally {
          await page.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
})();
