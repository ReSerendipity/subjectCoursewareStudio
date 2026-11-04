/* 透明过绘普查：按「材质 + 父级路径」分组，统计网格数、屏幕覆盖面积（单位=个整屏）、不透明度。
   目的：找出面积极大而不透明度≈0 的壳层——它们付着色混合与全屏过绘的代价，画面却几乎看不出。
   面积取包围盒 8 角投影后的外接矩形（倾斜体偏高估，只用于排序）。不依赖 window.THREE，构造器从活对象取。 */
const { chromium } = require('./build/node_modules/playwright');

const url = process.argv[2] || 'http://127.0.0.1:8778/' + encodeURIComponent('高中生物.html');
const W = +(process.argv[3] || 1264), H = +(process.argv[4] || 2780);

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    await page.goto(url, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => !!window.lessonApp, null, { timeout: 60000 });
    await page.waitForTimeout(9000);
    const data = await page.evaluate(([w, h]) => {
      const s = window.lessonApp.scene, cam = window.lessonApp.camera;
      const V = cam.position.constructor;
      s.updateMatrixWorld(true); cam.updateMatrixWorld(true);
      const groups = new Map();
      const CORNERS = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
      function localBox(o) {
        if (o.isSprite) {
          const sx = (o.scale.x || 1) / 2, sy = (o.scale.y || 1) / 2;
          return { min: { x: -sx, y: -sy, z: 0 }, max: { x: sx, y: sy, z: 0 } };
        }
        if (!o.geometry) return null;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        return o.geometry.boundingBox || null;
      }
      /* Points 逐点算投影面积：整团点云的外接矩形与「混合了多少像素」无关，
         改小 material.size 时外接矩形一动不动，用包围盒口径会把这一刀测成 0 收益（本轮实测就是这样误判的）。
         但只有 PointsMaterial 才有数值 size；ShaderMaterial 的点（语文星空、历史烟尘）尺寸写在 uniform 里，
         这里读不到就当成 1 世界单位，会凭空造出 8 屏的假覆盖——读不到就明说「未计量」，不许猜。 */
      const halfFov = Math.tan((cam.fov * Math.PI / 180) / 2);
      function pointScreens(o) {
        const g = o.geometry; if (!g || !g.attributes.position) return null;
        const sz = o.material.size;
        if (typeof sz !== 'number' || !(sz > 0)) return { unknown: true, n: g.attributes.position.count };
        const n = g.attributes.position.count, att = o.material.sizeAttenuation !== false;
        let acc = 0, hit = 0;
        for (let i = 0; i < n; i++) {
          const p = new V(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i));
          p.applyMatrix4(o.matrixWorld);
          const view = p.clone().applyMatrix4(cam.matrixWorldInverse);
          const d = Math.abs(view.z); if (!(d > 0.01) || d > (cam.far || 1000)) continue;
          const px = att ? sz * (h / (2 * halfFov * d)) : sz;
          acc += Math.min(px, w) * Math.min(px, h); hit++;
        }
        return { screens: acc / (w * h), hit };
      }
      let unmeasured = 0;
      s.traverse(o => {
        if (!(o.isMesh || o.isSprite || o.isPoints) || !o.visible) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        const m = mats[0];
        if (!m || !m.transparent) return;
        if (o.isPoints) {
          const ps = pointScreens(o);
          if (!ps) return;
          if (ps.unknown) { unmeasured += ps.n; return; }
          if (ps.screens < 0.002) return;
          const nm = []; let q = o; while (q && q !== s) { if (q.name) nm.unshift(q.name); q = q.parent; }
          const key = (m.type || '?') + ' #' + (m.color ? m.color.getHexString() : '-') + ' α' + (+m.opacity).toFixed(3)
            + (m.blending && m.blending !== 1 ? ' add' : '') + ' ← ' + (nm.slice(0, 3).join('/') || o.type) + '（逐点×' + ps.hit + '）';
          const g = groups.get(key) || { key, n: 0, area: 0, opacity: m.opacity, depthWrite: m.depthWrite, side: m.side, shapes: new Set() };
          g.n += ps.hit; g.area += ps.screens * w * h; g.shapes.add('Points');
          groups.set(key, g);
          return;
        }
        const lb = localBox(o);
        if (!lb) return;
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, seen = false;
        for (const [a, b, c] of CORNERS) {
          const p = new V(a ? lb.max.x : lb.min.x, b ? lb.max.y : lb.min.y, c ? lb.max.z : lb.min.z);
          p.applyMatrix4(o.matrixWorld).project(cam);
          if (!isFinite(p.x) || !isFinite(p.y) || p.z > 1 || p.z < -1) continue;
          const px = (p.x + 1) / 2 * w, py = (1 - p.y) / 2 * h;
          minX = Math.min(minX, px); maxX = Math.max(maxX, px);
          minY = Math.min(minY, py); maxY = Math.max(maxY, py);
          seen = true;
        }
        if (!seen) return;
        const area = Math.max(0, Math.min(maxX, w) - Math.max(minX, 0)) * Math.max(0, Math.min(maxY, h) - Math.max(minY, 0));
        if (area < w * h * 0.001) return;
        const names = []; let p = o; while (p && p !== s) { if (p.name) names.unshift(p.name); p = p.parent; }
        const key = (m.type || '?') + ' #' + (m.color ? m.color.getHexString() : '-') + ' α' + (+m.opacity).toFixed(3)
          + (m.blending && m.blending !== 1 ? ' add' : '') + ' ← ' + (names.slice(0, 3).join('/') || o.type);
        const g = groups.get(key) || { key, n: 0, area: 0, opacity: m.opacity, depthWrite: m.depthWrite, side: m.side, shapes: new Set() };
        g.n++; g.area += area; g.shapes.add(o.geometry ? o.geometry.type : o.type);
        groups.set(key, g);
      });
      let totalT = 0, totalAll = 0;
      s.traverse(o => { if (o.isMesh) { totalAll++; const mm = Array.isArray(o.material) ? o.material[0] : o.material; if (mm && mm.transparent) totalT++; } });
      const rows = [...groups.values()].map(g => ({
        key: g.key, n: g.n, screens: +(g.area / (w * h)).toFixed(2),
        per: +(g.area / (w * h) / g.n).toFixed(3), opacity: +g.opacity.toFixed(3), depthWrite: !!g.depthWrite, shapes: [...g.shapes].join(',').slice(0, 34)
      })).sort((a, b) => b.screens - a.screens);
      return { 透明网格: totalT, 全部网格: totalAll, 点未计量: unmeasured, 合计覆盖: +rows.reduce((a, r) => a + r.screens, 0).toFixed(2), rows };
    }, [W, H]);
    console.log(`透明网格 ${data.透明网格}/${data.全部网格}｜视口 ${W}x${H}｜透明层总覆盖 ${data.合计覆盖} 个整屏（≈平均过绘深度）｜ShaderMaterial 点未计量 ${data.点未计量} 个`);
    for (const r of data.rows.slice(0, 24)) {
      console.log(`${String(r.screens).padStart(6)}屏 ${String(r.n).padStart(4)}个 单件${String(r.per).padStart(6)}屏 α=${String(r.opacity).padEnd(6)} 写深度=${r.depthWrite ? '是' : '否'} ${r.key} [${r.shapes}]`);
    }
  } finally {
    await browser.close();
  }
})();
