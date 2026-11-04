/* 恒温水箱实验台：程序化建模 kit（无外部资源，全部贴图由 canvas 现生成）。
   教学上必须一眼分得清闭环的五个环节：被控对象（水槽）、执行器（加热棒+固态继电器）、
   检测装置（铂电阻探头）、控制器（温控仪表）、反馈通路（走线与发光回路）。 */
window.createTechKit = function (T) {
  const rndSeed = 20261104;
  let rs = rndSeed;
  const rnd = () => (rs = (rs * 1664525 + 1013904223) >>> 0) / 4294967296;
  const cache = new Map();
  const cached = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
  function tex(size, draw, rx, ry) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const x = c.getContext('2d'); draw(x, size);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx || 1, ry || 1);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  const TEX = {};
  TEX.bench = tex(512, (x, s) => { x.fillStyle = '#98a2ad'; x.fillRect(0, 0, s, s); for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(58,68,78,.35)'; x.fillRect(0, i * 104, s, 4); } for (let i = 0; i < 2600; i++) { x.fillStyle = 'rgba(' + (190 + rnd() * 60 | 0) + ',' + (200 + rnd() * 55 | 0) + ',210,' + (.02 + rnd() * .05) + ')'; x.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 3, 1); } for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(120,140,155,.16)'; x.lineWidth = .6; x.beginPath(); x.moveTo(0, i * 13 + rnd() * 3); x.lineTo(s, i * 13 + rnd() * 3); x.stroke(); } }, 2, 2);
  TEX.steel = tex(512, (x, s) => { x.fillStyle = '#7c8893'; x.fillRect(0, 0, s, s); for (let i = 0; i < 1500; i++) { const y = rnd() * s; x.strokeStyle = 'rgba(' + (215 + rnd() * 40 | 0) + ',' + (225 + rnd() * 30 | 0) + ',240,' + (.05 + rnd() * .1) + ')'; x.lineWidth = .9; x.beginPath(); x.moveTo(0, y); x.lineTo(s, y + (rnd() - .5) * 6); x.stroke(); } x.strokeStyle = '#4b5661'; x.lineWidth = 3; for (let i = 0; i < 26; i++) { const xx = rnd() * s; x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, s); x.stroke(); } x.fillStyle = '#39434d'; for (let i = 0; i < 18; i++) { x.beginPath(); x.arc((i % 6) * 88 + 40, (i / 6 | 0) * 176 + 40, 5, 0, 7); x.fill(); } }, 3, 3);
  TEX.dark = tex(512, (x, s) => { x.fillStyle = '#39434c'; x.fillRect(0, 0, s, s); for (let i = 0; i < 1800; i++) { x.fillStyle = 'rgba(' + (90 + rnd() * 70 | 0) + ',' + (100 + rnd() * 70 | 0) + ',' + (115 + rnd() * 70 | 0) + ',' + (.03 + rnd() * .06) + ')'; x.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 4, 1 + rnd() * 2); } }, 3, 3);
  TEX.wall = tex(512, (x, s) => { x.fillStyle = '#8895a0'; x.fillRect(0, 0, s, s); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#7e8b96' : '#8d9aa5'; x.fillRect(0, i * 128, s, 128); } x.strokeStyle = '#414d57'; x.lineWidth = 5; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(0, i * 128); x.lineTo(s, i * 128); x.stroke(); } for (let i = 0; i < 4; i++) { const yy = i * 128 + 64; x.beginPath(); x.moveTo(i % 2 ? 0 : s / 2, yy - 64); x.lineTo(i % 2 ? 0 : s / 2, yy + 64); x.stroke(); } x.fillStyle = '#3f4a54'; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { x.beginPath(); x.arc(64 + j * 384, i * 128 + 22, 5, 0, 7); x.fill(); } for (let i = 0; i < 2200; i++) { x.fillStyle = 'rgba(215,228,238,' + (.03 + rnd() * .06) + ')'; x.fillRect(rnd() * s, rnd() * s, 2, 1); } for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(46,54,60,' + (.05 + rnd() * .09) + ')'; x.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 3, 20 + rnd() * 60); } }, 3, 2);
  TEX.water = tex(512, (x, s) => { const g = x.createLinearGradient(0, 0, 0, s); g.addColorStop(0, '#9fd4e8'); g.addColorStop(1, '#2b6d86'); x.fillStyle = g; x.fillRect(0, 0, s, s); for (let i = 0; i < 90; i++) { x.strokeStyle = 'rgba(230,250,255,' + (.05 + rnd() * .12) + ')'; x.lineWidth = .6 + rnd() * 1.6; x.beginPath(); const y = rnd() * s; x.moveTo(0, y); for (let px = 0; px <= s; px += 16) x.lineTo(px, y + Math.sin(px * .05 + i) * 4); x.stroke(); } }, 1, 1);
  TEX.panel = tex(512, (x, s) => { x.fillStyle = '#1d2630'; x.fillRect(0, 0, s, s); x.fillStyle = '#0a1014'; x.fillRect(28, 34, s - 56, 150); x.strokeStyle = '#5d7488'; x.lineWidth = 4; x.strokeRect(28, 34, s - 56, 150); x.fillStyle = '#7ef0c8'; x.font = 'bold 92px monospace'; x.fillText(' 60.0', 46, 140); x.fillStyle = '#c8d6e2'; x.font = 'bold 34px sans-serif'; x.fillText('PV / SV  ℃', 46, 178); for (let i = 0; i < 4; i++) { x.fillStyle = i === 0 ? '#e8a13c' : '#33414f'; x.beginPath(); x.arc(90 + i * 92, 250, 26, 0, 7); x.fill(); } x.fillStyle = '#8fa6ba'; x.font = '22px sans-serif'; ['SET', '▲', '▼', 'RUN'].forEach((t, i) => x.fillText(t, 68 + i * 92, 300)); x.strokeStyle = '#46566a'; x.lineWidth = 3; x.strokeRect(14, 14, s - 28, s - 28); }, 1, 1);
  TEX.scale = tex(512, (x, s) => { x.fillStyle = '#eef4f8'; x.fillRect(0, 0, s, s); x.strokeStyle = '#2b4256'; x.fillStyle = '#2b4256'; x.font = 'bold 26px sans-serif'; for (let i = 0; i <= 10; i++) { const y = 24 + i * (s - 48) / 10; const long = i % 2 === 0; x.lineWidth = long ? 4 : 2; x.beginPath(); x.moveTo(long ? 60 : 92, y); x.lineTo(s - 40, y); x.stroke(); if (long) x.fillText(String(100 - i * 10), 8, y + 9); } x.lineWidth = 5; x.strokeRect(6, 6, s - 12, s - 12); }, 1, 1);
  TEX.dial = tex(256, (x, s) => { x.fillStyle = '#f4f7f9'; x.fillRect(0, 0, s, s); x.strokeStyle = '#28404f'; x.lineWidth = 3; x.beginPath(); x.arc(s / 2, s / 2, s / 2 - 14, 0, 7); x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.lineWidth = i % 3 === 0 ? 5 : 2; x.beginPath(); x.moveTo(s / 2 + Math.cos(a) * (s / 2 - 20), s / 2 + Math.sin(a) * (s / 2 - 20)); x.lineTo(s / 2 + Math.cos(a) * (s / 2 - 34), s / 2 + Math.sin(a) * (s / 2 - 34)); x.stroke(); } x.fillStyle = '#c2564f'; x.beginPath(); x.moveTo(s / 2 - 6, s / 2 + 8); x.lineTo(s / 2 + 6, s / 2 + 8); x.lineTo(s / 2, 34); x.fill(); }, 1, 1);
  TEX.hazard = tex(256, (x, s) => { x.fillStyle = '#f5d049'; x.fillRect(0, 0, s, s); x.fillStyle = '#1b1b1b'; x.beginPath(); x.moveTo(s / 2, 40); x.lineTo(s - 44, s - 56); x.lineTo(44, s - 56); x.closePath(); x.fill(); x.fillStyle = '#f5d049'; x.font = 'bold 96px sans-serif'; x.fillText('!', s / 2 - 17, s - 78); x.strokeStyle = '#2b2b2b'; x.lineWidth = 8; x.strokeRect(6, 6, s - 12, s - 12); }, 1, 1);
  TEX.grain = tex(256, (x, s) => { x.fillStyle = '#525d67'; x.fillRect(0, 0, s, s); for (let i = 0; i < 2600; i++) { x.fillStyle = 'rgba(' + (120 + rnd() * 70 | 0) + ',' + (130 + rnd() * 70 | 0) + ',' + (140 + rnd() * 70 | 0) + ',' + (.03 + rnd() * .05) + ')'; x.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 2, 1 + rnd() * 2); } x.strokeStyle = 'rgba(24,30,36,.72)'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, s / 2); x.lineTo(s, s / 2); x.moveTo(s / 2, 0); x.lineTo(s / 2, s); x.stroke(); }, 6, 6);
  TEX.label = tex(512, (x, s) => { x.fillStyle = '#f7fbfd'; x.fillRect(0, 0, s, s); x.strokeStyle = '#2b4256'; x.lineWidth = 6; x.strokeRect(10, 10, s - 20, s - 20); x.fillStyle = '#12242f'; x.font = 'bold 44px sans-serif'; x.fillText('闭环控制', 60, 120); x.font = '30px sans-serif'; x.fillText('给定 → 比较 → 执行', 46, 190); x.fillText('→ 被控对象 → 检测', 46, 240); x.fillText('→ 反馈', 46, 290); x.fillStyle = '#c2564f'; x.fillRect(46, 330, s - 92, 8); }, 1, 1);

  const M = {
    bench: new T.MeshStandardMaterial({ map: TEX.bench, color: 0xcfd6dd, roughness: .68, metalness: .12 }),
    steel: new T.MeshStandardMaterial({ map: TEX.steel, color: 0xa8b8c4, roughness: .78, metalness: .15 }),
    dark: new T.MeshStandardMaterial({ map: TEX.dark, color: 0x6c7883, roughness: .74, metalness: .3 }),
    wall: new T.MeshStandardMaterial({ map: TEX.wall, color: 0xb4c2cd, roughness: .82, metalness: .08 }),
    glass: new T.MeshPhysicalMaterial({ color: 0xdff0f6, roughness: .06, metalness: 0, transmission: .92, thickness: .35, transparent: true, opacity: .38, side: T.DoubleSide, ior: 1.5 }),
    water: new T.MeshPhysicalMaterial({ map: TEX.water, color: 0x9fd8e8, roughness: .18, metalness: 0, transparent: true, opacity: .78, transmission: .5, thickness: 1.2 }),
    copper: new T.MeshStandardMaterial({ map: TEX.dark, color: 0xc2793f, roughness: .38, metalness: .82 }),
    brass: new T.MeshStandardMaterial({ color: 0xc9a227, roughness: .34, metalness: .78 }),
    panel: new T.MeshStandardMaterial({ map: TEX.panel, color: 0xffffff, roughness: .42, metalness: .18, emissive: 0x0e2430, emissiveIntensity: .22 }),
    scale: new T.MeshStandardMaterial({ map: TEX.scale, color: 0xffffff, roughness: .8, metalness: 0 }),
    dial: new T.MeshStandardMaterial({ map: TEX.dial, color: 0xffffff, roughness: .55, metalness: .05 }),
    hazard: new T.MeshStandardMaterial({ map: TEX.hazard, color: 0xffffff, roughness: .7, metalness: .05 }),
    label: new T.MeshStandardMaterial({ map: TEX.label, color: 0xffffff, roughness: .82, metalness: 0 }),
    grain: new T.MeshStandardMaterial({ map: TEX.grain, color: 0x9aa4ae, roughness: .9, metalness: .22 }),
    rubber: new T.MeshStandardMaterial({ color: 0x1d2328, roughness: .95, metalness: 0 }),
    plastic: new T.MeshStandardMaterial({ color: 0x2c3a46, roughness: .58, metalness: .05 }),
    heat: new T.MeshStandardMaterial({ color: 0xff7a3c, roughness: .42, metalness: .2, emissive: 0xff5a1e, emissiveIntensity: 0 }),
    led: new T.MeshStandardMaterial({ color: 0x25f39a, roughness: .3, metalness: 0, emissive: 0x1fd07f, emissiveIntensity: .8 }),
    ledOff: new T.MeshStandardMaterial({ color: 0x3a4753, roughness: .5, metalness: .1 }),
    loop: new T.MeshBasicMaterial({ color: 0x3f7d63, transparent: true, opacity: .82, fog: false }),
    loopHot: new T.MeshBasicMaterial({ color: 0xe8a13c, transparent: true, opacity: .9, fog: false }),
    stir: new T.MeshStandardMaterial({ color: 0xf4f8fb, roughness: .3, metalness: .05, transparent: true, opacity: .8 })
  };
  const group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); (p || null) && (p || rootRef).add(g); return g; };
  let rootRef = null;
  const mesh = (p, geo, mat, pos, rot) => { const m = new T.Mesh(geo, mat); if (pos) m.position.set(pos[0], pos[1], pos[2]); if (rot) m.rotation.set(rot[0], rot[1], rot[2]); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const box = (p, x, y, z, w, h, d, mat, ry) => { const m = mesh(p, cached('box', () => new T.BoxGeometry(1, 1, 1)), mat, [x, y, z]); m.scale.set(w, h, d); if (ry) m.rotation.y = ry; return m; };
  const cyl = (p, x, y, z, rt, rb, h, mat, seg = 18, rx = Math.PI / 2) => { const m = mesh(p, cached('cyl|' + seg, () => new T.CylinderGeometry(1, 1, 1, Math.max(seg, 24), 4, false)), mat, [x, y, z]); m.scale.set(rt, h, rb); if (rx) m.rotation.x = rx; return m; };
  const sph = (p, x, y, z, r, mat, sx = 1, sy = 1, sz = 1) => { const m = mesh(p, cached('sph', () => new T.SphereGeometry(1, 32, 24)), mat, [x, y, z]); m.scale.set(r * sx, r * sy, r * sz); return m; };
  const torus = (p, x, y, z, r, t, mat, arc = 6.283) => { const m = mesh(p, cached('tor|' + arc.toFixed(2), () => new T.TorusGeometry(1, .1, 16, 44, arc)), mat, [x, y, z]); m.scale.set(r, r, t * 10); return m; };
  const tube = (p, pts, r, mat, seg = 40) => { const c = new T.CatmullRomCurve3(pts.map(v => new T.Vector3(...v))); const m = mesh(p, new T.TubeGeometry(c, seg, r, 12, false), mat); return m; };
  const plane = (p, w, h, mat, pos, rot) => mesh(p, cached('pl', () => new T.PlaneGeometry(1, 1)), mat, pos, rot) || null;
  const plate = (p, w, h, mat, pos, rot) => { const m = mesh(p, cached('pl', () => new T.PlaneGeometry(1, 1)), mat, pos, rot); m.scale.set(w, h, 1); m.castShadow = false; return m };
  const bolt = (p, x, y, z, r = .06) => { const m = cyl(p, x, y, z, r, r, r * 2.4, M.brass, 6, 0); return m; };
  const strut = (p, a, b, r = .04, mat = M.dark) => { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = d.length(); const m = mesh(p, cached('cyl|10', () => new T.CylinderGeometry(1, 1, 1, 10)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); m.scale.set(r, len, r); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m; };

  /* 器材铭牌：真实实验台每样器件都挂牌，教学上它顺带解决"这是谁"的问题，
     像素上它给暗色金属面提供高频边缘——这是本轮密度补上去的主力之一 */
  const plateCache = new Map();
  function nameplate(p, text, sub, x, y, z, ry = 0) {
    const key = text + '|' + (sub || '');
    if (!plateCache.has(key)) {
      plateCache.set(key, tex(256, (x2, s) => {
        x2.fillStyle = '#dfe7ec'; x2.fillRect(0, 0, s, s);
        x2.strokeStyle = '#37505f'; x2.lineWidth = 6; x2.strokeRect(8, 8, s - 16, s - 16);
        x2.fillStyle = '#12242f'; x2.font = 'bold 40px sans-serif'; x2.fillText(text, 22, 66);
        if (sub) { x2.font = '26px sans-serif'; x2.fillStyle = '#3d5566'; x2.fillText(sub, 22, 112); }
        x2.fillStyle = '#8a9aa6'; for (let i = 0; i < 4; i++) { x2.beginPath(); x2.arc(20 + (i % 2) * (s - 40), 20 + (i > 1 ? s - 40 : 0), 5, 0, 7); x2.fill(); }
        x2.fillStyle = '#5c6d78'; x2.fillRect(22, s - 52, s - 44, 6);
      }, 1, 1));
    }
    const mat = new T.MeshStandardMaterial({ map: plateCache.get(key), color: 0xffffff, roughness: .72, metalness: .1 });
    const m = plate(p, .5, .34, mat, [x, y, z], [0, ry, 0]);
    m.castShadow = false; return m;
  }
  function pipeRun(p, y, z, from, to, r, mat) {
    const g = group(p, 0, 0, 0);
    tube(g, [[from, y, z], [(from + to) / 2, y + .12, z], [to, y, z]], r, mat, 28);
    for (let x = from + 1; x < to; x += 1.6) {
      box(g, x, y - .02, z, .1, .3, .34, M.dark);
      bolt(g, x, y + .13, z + .18, .028);
    }
    return g;
  }
  function build(root) {
    rootRef = root;
    const g = new T.Group(); g.name = 'tech-apparatus'; root.add(g);
    /* 场地：墙面 + 实验台 + 地面格栅，给画面提供可读的背景层次（不再靠纯黑） */
    const back = plate(g, 40, 15, M.wall, [0, 7.5, -8.6], [0, 0, 0]); back.receiveShadow = true;
    const sideL = plate(g, 18, 15, M.wall, [-13.5, 7.5, -1], [0, Math.PI / 2, 0]);
    const sideR = plate(g, 18, 15, M.wall, [13.5, 7.5, -1], [0, -Math.PI / 2, 0]);
    const floor = mesh(g, new T.PlaneGeometry(40, 26), M.grain, [0, 0, -1], [-Math.PI / 2, 0, 0]); floor.castShadow = false;
    /* 实验台：型材框架 + 台面 + 背板导轨 */
    const bench = group(g, 0, 0, 0); bench.name = 'bench';
    const top = box(bench, 0, 3.05, -1, 11.6, .22, 4.4, M.bench);
    for (const x of [-5.6, -1.9, 1.9, 5.6]) for (const z of [-3.05, 1.05]) box(bench, x, 1.45, z, .22, 2.9, .22, M.dark);
    for (const z of [-3.05, 1.05]) box(bench, 0, .28, z, 11.4, .18, .18, M.dark);
    for (let i = -5; i <= 5; i++) box(bench, i * 1.05, 2.72, -3.16, .9, .12, .1, M.steel);
    /* 被控对象：保温水槽（玻璃内胆 + 保温外壳 + 水 + 盖） */
    const tank = group(g, -1.6, 3.16, -1); tank.name = 'water-bath';
    /* 保温外壳做成"剖切"：后/左/右/底四块 + 前侧透明玻璃，
       被控对象（水）必须看得见，否则这一段的教具意义就没了 */
    box(tank, 0, .95, -1.16, 3.5, 1.9, .22, M.steel);
    box(tank, -1.64, .95, 0, .22, 1.9, 2.4, M.steel);
    box(tank, 1.64, .95, 0, .22, 1.9, 2.4, M.steel);
    box(tank, 0, .06, 0, 3.5, .22, 2.4, M.dark);
    box(tank, 0, 1.02, 0, 3.05, 1.78, 2.0, M.glass);
    const water = box(tank, 0, .92, 0, 2.95, 1.5, 1.9, M.water); water.name = 'water';
    plate(tank, 2.9, 1.86, M.water, [0, 1.66, 0], [-Math.PI / 2, 0, 0]).name = 'water-surface';
    for (const x of [-1.3, 1.3]) box(tank, x, .95, 1.16, .16, 1.9, .16, M.steel);
    box(tank, 0, 1.88, 1.16, 2.8, .12, .14, M.steel);
    box(tank, 0, .14, 1.16, 2.8, .12, .14, M.steel);
    const lid = box(tank, 0, 1.94, -.55, 3.1, .1, .9, M.dark);
    for (let i = 0; i < 3; i++) box(tank, -.9 + i * .9, 1.94, .55, .8, .1, .85, M.dark);
    for (const x of [-1.75, 1.75]) for (const z of [-1.2, 1.2]) box(tank, x, .12, z, .3, .24, .3, M.rubber);
    for (let i = 0; i < 4; i++) bolt(tank, -1.5 + i, 1.9, -1.21, .05);
    const gauge = plate(tank, .9, 1.5, M.scale, [1.78, 1.0, 0], [0, Math.PI / 2, 0]);
    /* 执行器：浸入式加热棒 + 接线端子 + 固态继电器（带散热片） */
    const heater = group(g, -.4, 3.16, -1); heater.name = 'heater';
    const rod = cyl(heater, 1.2, .9, .35, .11, .11, 1.5, M.heat, 16, 0); rod.name = 'heater-rod';
    for (let i = 0; i < 6; i++) torus(heater, 1.2, .35 + i * .22, .35, .16, .035, M.heat, 6.283).rotation.y = Math.PI / 2;
    cyl(heater, 1.2, 1.82, .35, .17, .17, .28, M.brass, 14, 0);
    box(heater, 1.2, 2.12, .35, .5, .3, .34, M.plastic);
    for (let i = 0; i < 3; i++) bolt(heater, 1.06 + i * .14, 2.28, .35, .04);
    const ssr = box(g, 3.0, 3.62, -2.5, .5, .78, .34, M.plastic); ssr.name = 'ssr';
    const fin = group(g, 3.0, 3.62, -2.72);
    for (let i = 0; i < 9; i++) box(fin, -.18 + i * .045, 0, -.09, .03, .72, .2, M.steel);
    box(g, 3.0, 4.06, -2.5, .46, .08, .3, M.dark);
    /* 检测装置：铂电阻探头 + 护套管 + 走线 */
    const probe = group(g, -2.6, 3.16, -1); probe.name = 'sensor';
    cyl(probe, 0, 1.1, .5, .055, .055, 1.6, M.steel, 12, 0);
    sph(probe, 0, .28, .5, .085, M.copper);
    cyl(probe, 0, 1.98, .5, .09, .09, .2, M.brass, 12, 0);
    tube(probe, [[0, 2.06, .5], [.1, 2.5, .9], [.6, 2.9, 1.4], [1.6, 3.1, 1.2], [2.4, 3.3, .2]], .045, M.rubber, 64);
    /* 控制器：温控仪表（显示 PV/SV）+ 仪表外壳 + 按键 */
    const ctrl = group(g, 3.0, 3.16, -.4); ctrl.name = 'controller';
    box(ctrl, 0, 1.35, 0, 1.5, 1.05, .8, M.dark);
    plate(ctrl, 1.28, .86, M.panel, [0, 1.36, .41], [0, 0, 0]);
    for (let i = 0; i < 4; i++) cyl(ctrl, -.48 + i * .32, .82, .4, .07, .07, .05, i === 0 ? M.led : M.ledOff, 12);
    box(ctrl, 0, .55, 0, 1.3, .16, .7, M.plastic);
    const led = sph(ctrl, .55, 1.86, .3, .06, M.led); led.name = 'ctrl-led';
    /* 搅拌：磁力搅拌器 + 转子 + 水流痕迹（让水温均匀，是"检测代表性"的物理前提） */
    const stir = group(g, -1.6, 3.16, -1); stir.name = 'stirrer';
    box(stir, 0, .12, 0, 3.0, .22, 1.9, M.plastic);
    const rotor = cyl(stir, .3, .55, .1, .28, .28, .12, M.stir, 14, 0); rotor.name = 'rotor';
    /* 干扰通路：冷水补给管 + 阀门 + 排水口 */
    const inlet = group(g, -3.6, 3.16, -1.6); inlet.name = 'cold-inlet';
    tube(inlet, [[0, 2.6, -1.2], [0, 2.2, -.4], [.3, 1.6, .3], [1.0, 1.2, .6]], .11, M.copper, 56);
    cyl(inlet, .3, 1.62, .3, .13, .13, .3, M.brass, 12, 0);
    const wheel = torus(inlet, .3, 1.9, .3, .22, .05, M.hazard, 6.283); wheel.name = 'valve-wheel'; wheel.rotation.x = Math.PI / 2;
    for (let i = 0; i < 4; i++) strut(inlet, [.3, 1.9, .3], [.3 + Math.cos(i * 1.57) * .22, 1.9, .3 + Math.sin(i * 1.57) * .22], .02, M.dark);
    box(inlet, 1.0, .35, .6, .3, .5, .3, M.steel);
    /* 安全件：超温断电开关 + 警示牌 + 铭牌 */
    box(g, 4.6, 3.72, -1.6, .34, .5, .3, M.hazard).name = 'safety';
    plate(g, .9, .9, M.label, [4.9, 4.6, -2.2], [0, -.35, 0]);
    plate(g, .7, .7, M.hazard, [-4.6, 4.3, -1.2], [0, .3, 0]);
    /* 反馈通路：检测→控制器→执行器的发光回路（闭环的"环"必须看得见） */
    const loop = group(g, 0, 0, 0); loop.name = 'feedback-loop';
    const l1 = tube(loop, [[-2.6, 5.3, -.5], [-1.2, 6.1, -.2], [.6, 6.0, -.3], [2.2, 5.4, -.4], [3.0, 4.6, -.4]], .05, M.loop, 64);
    const l2 = tube(loop, [[3.0, 4.2, -.4], [2.6, 3.9, -.9], [1.9, 3.8, -1.6], [1.0, 3.7, -1.4], [.4, 3.9, -.9]], .05, M.loopHot, 64);
    const pulse = sph(loop, -2.6, 5.3, -.5, .11, M.loopHot); pulse.name = 'pulse-a';
    const pulse2 = sph(loop, 3.0, 4.2, -.4, .11, M.loop); pulse2.name = 'pulse-b';
    for (const p of [l1, l2]) p.castShadow = false;
    /* 细节件：都是真实实验台上会存在、且能支撑讲解的东西（端子排/扎带/记录仪/电流表/管夹/调平脚） */
    box(g, 3.0, 3.16, -2.5, 2.6, .12, .18, M.steel).name = 'din-rail';
    for (let i = 0; i < 6; i++) box(g, 2.0 + i * .3, 3.34, -2.5, .22, .34, .26, i === 3 ? M.plastic : M.dark);
    for (let i = 0; i < 6; i++) bolt(g, 2.0 + i * .3, 3.52, -2.5, .035);
    for (let i = 0; i < 7; i++) box(g, -2.4 + i * .34, 5.06, .1, .1, .06, .1, M.rubber);
    tube(g, [[-2.6, 5.1, .1], [-1.2, 5.3, .3], [.4, 5.2, .2], [1.8, 5.0, -.1], [2.9, 4.7, -.4]], .03, M.rubber, 72);
    const meter = group(g, 4.35, 3.16, .6); meter.name = 'ammeter';
    box(meter, 0, .62, 0, .74, .62, .34, M.dark);
    plate(meter, .58, .46, M.dial, [0, .66, .18], [0, 0, 0]);
    cyl(meter, 0, .3, .18, .05, .05, .04, M.brass, 10);
    const rec = group(g, -4.9, 3.16, .4); rec.name = 'chart-recorder';
    box(rec, 0, .5, 0, 1.5, 1.0, .5, M.plastic);
    plate(rec, 1.2, .74, M.scale, [0, .58, .26], [0, 0, 0]);
    box(rec, .5, 1.06, .1, .3, .12, .3, M.steel);
    for (let i = 0; i < 4; i++) cyl(rec, -.45 + i * .3, 1.06, .1, .05, .05, .1, M.brass, 10);
    const psu = group(g, 1.6, 3.16, 1.0); psu.name = 'power-supply';
    box(psu, 0, .46, 0, 1.2, .9, .7, M.steel);
    for (let i = 0; i < 3; i++) cyl(psu, -.35 + i * .35, .95, .1, .11, .11, .14, i === 1 ? M.brass : M.plastic, 14, 0);
    plate(psu, .8, .34, M.panel, [0, .5, .36], [0, 0, 0]);
    for (const x of [-5.2, -2.0, 2.0, 5.2]) cyl(g, x, .09, -1, .13, .16, .18, M.rubber, 12, 0);
    for (const z of [-2.9, .9]) { box(g, -3.2, 2.9, z, .16, .12, .16, M.dark); box(g, 3.2, 2.9, z, .16, .12, .16, M.dark); }
    for (let i = 0; i < 5; i++) torus(g, -3.6 + i * .02, 4.4 - i * .02, -1.0 + i * .3, .14, .03, M.steel, 6.283).rotation.y = Math.PI / 2;
    box(g, -1.6, 5.06, -2.2, 2.2, .08, .16, M.dark);
    for (let i = 0; i < 8; i++) box(g, -2.6 + i * .28, 5.16, -2.2, .05, .12, .05, M.steel);
    /* 加热棒的螺旋段、搁架孔板、量筒与实验室温度计：都是这类实验台上的真实部件 */
    const helix = [];
    for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 6, y = .35 + i / 120 * 1.15; helix.push([1.2 + Math.cos(a) * .2, y, .35 + Math.sin(a) * .2]); }
    tube(heater, helix, .032, M.heat, 96, 10);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) box(g, -3.0 + i * .5, 2.86, -2.4 + j * .5, .34, .05, .34, M.steel);
    for (let i = 0; i < 3; i++) {
      const c = group(g, 4.5 + i * .42, 3.16, 1.3);
      cyl(c, 0, .42, 0, .12, .12, .84, M.glass, 24);
      cyl(c, 0, .12, 0, .1, .1, .24, M.water, 24);
      box(c, 0, .88, 0, .26, .04, .26, M.rubber);
    }
    const th = group(g, -3.05, 3.16, -2.05);
    cyl(th, 0, .5, 0, .045, .045, 1.0, M.glass, 24);
    sph(th, 0, .04, 0, .09, M.copper);
    cyl(th, 0, .5, 0, .014, .014, .9, M.hazard, 12);
    box(th, 0, 1.06, 0, .3, .1, .06, M.dark);
    /* 中景密度：墙上的管线排与桥架、每台器件一块铭牌、备件架与落地支架。
       上一版第 3/6 段的近景基本落在平整灰墙与灰盒上，就是缺这一层。 */
    pipeRun(g, 6.6, -8.4, -6.4, 5.4, .1, M.copper);
    pipeRun(g, 7.2, -8.4, -6.4, 5.4, .08, M.steel);
    pipeRun(g, 7.8, -8.4, -6.4, 5.4, .12, M.rubber);
    const tray = group(g, 0, 5.9, -7.9);
    box(tray, 0, 0, 0, 11.2, .1, .5, M.dark);
    box(tray, 0, .18, -.24, 11.2, .28, .06, M.steel);
    box(tray, 0, .18, .24, 11.2, .28, .06, M.steel);
    for (let i = -5; i <= 5; i++) { box(tray, i * 1.02, .06, 0, .08, .06, .42, M.rubber); }
    tube(tray, [[-5.2, .1, 0], [-2.4, .1, .06], [.6, .1, -.05], [3.4, .1, .04], [5.4, .1, 0]], .05, M.rubber, 48);
    tube(tray, [[-5.2, .2, .1], [-1.8, .2, -.04], [1.4, .2, .08], [5.2, .2, -.02]], .04, M.plastic, 48);
    nameplate(g, '被控对象', '恒温水槽 2 L · PT100', -1.6, 4.62, 1.3, 0);
    nameplate(g, '执行器', '加热棒 1200 W', .4, 5.02, 1.24, 0);
    nameplate(g, '检测装置', '铂电阻三线制', -2.62, 4.9, 1.28, 0);
    nameplate(g, '控制器', 'PID 仪表 · 回差可调', 3.0, 4.42, .06, 0);
    nameplate(g, '固态继电器', 'SSR 40 A · 带散热片', 3.0, 4.1, -2.32, 0);
    nameplate(g, '干扰入口', '冷水补给 · 阀门开度', -3.62, 4.62, -1.44, .3);
    const shelf = group(g, -5.6, 3.16, -2.2); shelf.name = 'spare-shelf';
    for (let i = 0; i < 3; i++) box(shelf, 0, .3 + i * .62, 0, 1.7, .07, 1.0, M.steel);
    for (const x of [-.78, .78]) for (let i = 0; i < 4; i++) box(shelf, x, .3 + i * .62 - .3, 0, .07, 2.1, .07, M.dark);
    for (let i = 0; i < 4; i++) cyl(shelf, -.5 + i * .34, .52, .1, .09, .09, .3, M.glass, 20);
    for (let i = 0; i < 3; i++) box(shelf, -.45 + i * .45, 1.14, -.1, .3, .14, .3, M.plastic);
    sph(shelf, .5, 1.2, .2, .1, M.copper);
    box(shelf, -.3, 1.76, 0, .8, .12, .5, M.brass);
    const stand = group(g, 5.4, 0, 1.2); stand.name = 'floor-stand';
    cyl(stand, 0, .05, 0, .5, .6, .1, M.dark, 24, 0);
    cyl(stand, 0, 1.5, 0, .07, .07, 2.9, M.steel, 16, 0);
    box(stand, 0, 3.0, 0, .9, .08, .6, M.dark);
    cyl(stand, 0, 3.2, 0, .22, .22, .3, M.glass, 22, 0);
    cyl(stand, 0, 3.06, 0, .18, .18, .06, M.water, 22, 0);
    for (let i = 0; i < 3; i++) strut(stand, [0, .3, 0], [Math.cos(i * 2.09) * .45, .1, Math.sin(i * 2.09) * .45], .03);
    const board = group(g, 0, 6.9, -8.45); board.name = 'wall-board';
    plate(board, 4.6, 2.2, M.label, [0, 0, .02], [0, 0, 0]).castShadow = false;
    box(board, 0, 0, -.04, 4.8, 2.4, .08, M.dark);
    for (let i = 0; i < 4; i++) bolt(board, -2.2 + i * 1.47, 1.05, .02, .04);
    /* 第二层中景：上一轮加了铭牌与管排，密度只从 32% 到 37%——因为画面里最大的三块
       平面（水槽侧板、背墙、台面）仍是整片纯色。这一轮专门打这三块。 */
    const shell = group(g, -1.6, 3.16, -1); shell.name = 'tank-detail';
    for (let i = 0; i < 5; i++) box(shell, -1.66, .5 + i * .3, -.6 + i * .3, .06, .22, 2.2, M.steel);
    for (let i = 0; i < 6; i++) bolt(shell, -1.66, .2 + i * .32, -1.1 + i * .02, .035);
    for (const x of [-.9, 0, .9]) box(shell, x, 1.9, .0, .5, .06, 2.2, M.dark);
    cyl(shell, 1.4, .3, 1.1, .07, .07, .5, M.brass, 12);
    box(shell, 1.4, .58, 1.28, .3, .06, .06, M.hazard);
    tube(shell, [[1.4, .3, 1.34], [1.9, .3, 1.6], [2.4, .18, 1.8]], .06, M.copper, 24);
    const wall = group(g, 0, 0, -8.5); wall.name = 'wall-detail';
    for (const x of [-4.2, 4.2]) box(wall, x, 5.2, .12, .3, 6.4, .12, M.dark);
    box(wall, 0, 2.0, .1, 11.6, .16, .14, M.steel);
    for (let i = -5; i <= 5; i++) box(wall, i * 1.05, 2.0, .18, .06, .2, .06, M.brass);
    for (const x of [-2.6, 2.6]) {
      box(wall, x, 3.4, .14, .5, .62, .16, M.plastic);
      plate(wall, .34, .44, M.scale, [x, 3.4, .24], [0, 0, 0]).castShadow = false;
      for (let i = 0; i < 2; i++) cyl(wall, x - .1 + i * .2, 3.28, .26, .035, .035, .06, M.brass, 10);
    }
    box(wall, -5.0, 3.0, .2, .28, .9, .22, M.hazard);
    cyl(wall, -5.0, 3.6, .3, .09, .09, .5, M.dark, 12);
    strut(wall, [-5.0, 3.9, .3], [-5.0, 4.3, .12], .03, M.steel);
    const top2 = group(g, 0, 3.16, -1); top2.name = 'bench-top';
    plate(top2, 5.4, 2.2, M.grain, [-2.9, .02, .9], [-Math.PI / 2, 0, 0]).castShadow = false;
    for (let i = 0; i < 9; i++) box(top2, -4.6 + i * .34, .04, 1.5, .26, .02, .26, M.steel);
    tube(top2, [[3.4, .12, 1.3], [3.9, .16, 1.1], [4.4, .12, .9]], .05, M.steel, 20);
    box(top2, 4.0, .1, .4, .5, .06, .34, M.plastic);
    for (let i = 0; i < 3; i++) box(top2, 3.86 + i * .14, .16, .4, .1, .06, .28, M.brass);
    cyl(top2, 4.9, .26, -1.6, .18, .14, .44, M.glass, 22);
    cyl(top2, 4.9, .12, -1.6, .16, .16, .16, M.water, 22);
    box(top2, -4.9, .09, 1.2, .9, .05, .64, M.plastic);
    for (let i = 0; i < 5; i++) box(top2, -5.2 + i * .16, .14, 1.2, .12, .02, .5, M.steel);
    return { group: g, M, TEX, tank, water, heater, rod, ssr, probe, ctrl, led, stir, rotor, inlet, wheel, loop, pulse, pulse2, back, sideL, sideR, floor, top };
  }
  return { build, T, M, TEX, rnd, group, box, cyl, sph, torus, tube, plate, bolt, strut };
};
