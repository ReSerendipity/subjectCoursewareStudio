/* 银镜反应的材质/贴图/零件工厂：实验室题材的所有"可辨识实物"都在这里造，
   scene.js 只负责摆放与动画。贴图全部程序生成（canvas），保持单文件离线。 */
window.createSilverKit = function (T) {
  const cv = (w, h) => { const c = typeof document !== 'undefined' ? document.createElement('canvas') : { width: w, height: h }; c.width = w; c.height = h; return c; };
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };
  let seed = 20261105;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);

  /* 墙面瓷砖：缝线 + 每块砖的局部明度差与麻点。密度是拿这片大墙"买单"的地方。
     加密第二轮：砖缝加深刻痕、下半墙的水痕与试剂流挂、零星几块脏砖——
     同一块墙在 repeat 从 5×3 提到 9×4 之后，这些细节才会真的落在画面里。 */
  function tileTex() {
    const c = cv(512, 512), x = c.getContext('2d');
    x.fillStyle = '#dfe2dd'; x.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const dirty = rnd() < .12;
      const v = dirty ? 186 + Math.floor(rnd() * 22) : 224 + Math.floor(rnd() * 18);
      x.fillStyle = 'rgb(' + v + ',' + (v + 2) + ',' + (v - 4) + ')';
      x.fillRect(i * 128 + 3, j * 128 + 3, 122, 122);
      x.strokeStyle = 'rgba(96,103,98,.72)'; x.lineWidth = 3;
      x.strokeRect(i * 128 + 3, j * 128 + 3, 122, 122);
      for (let k = 0; k < 150; k++) { x.fillStyle = 'rgba(140,146,140,' + (0.05 + rnd() * 0.16) + ')'; x.fillRect(i * 128 + rnd() * 122 + 3, j * 128 + rnd() * 122 + 3, 1.8, 1.8); }
      x.fillStyle = 'rgba(255,255,255,.26)'; x.fillRect(i * 128 + 6, j * 128 + 6, 112, 3);
      if (dirty) { x.fillStyle = 'rgba(126,112,86,.2)'; x.beginPath(); x.ellipse(i * 128 + 20 + rnd() * 80, j * 128 + 30 + rnd() * 60, 10 + rnd() * 16, 6 + rnd() * 10, rnd() * 3, 0, 6.3); x.fill(); }
    }
    x.strokeStyle = 'rgba(74,80,76,.5)'; x.lineWidth = 7;
    x.beginPath(); x.moveTo(0, 128); x.lineTo(512, 128); x.moveTo(0, 256); x.lineTo(512, 256); x.moveTo(0, 384); x.lineTo(512, 384);
    x.moveTo(128, 0); x.lineTo(128, 512); x.moveTo(256, 0); x.lineTo(256, 512); x.moveTo(384, 0); x.lineTo(384, 512); x.stroke();
    for (let k = 0; k < 16; k++) { const sx = rnd() * 512; x.strokeStyle = 'rgba(150,156,150,' + (0.1 + rnd() * .18) + ')'; x.lineWidth = 1.5 + rnd() * 3; x.beginPath(); x.moveTo(sx, 300 + rnd() * 120); x.lineTo(sx + (rnd() - .5) * 20, 512); x.stroke(); }
    return c;
  }
  /* 台面：理化板的碎点 + 使用痕（划痕、烧杯底圈、硝酸银溅到的褐斑） */
  function benchTex() {
    const c = cv(512, 512), x = c.getContext('2d');
    x.fillStyle = '#3d4448'; x.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 9000; k++) { const v = rnd(); x.fillStyle = 'rgba(' + (52 + v * 52 | 0) + ',' + (60 + v * 52 | 0) + ',' + (64 + v * 52 | 0) + ',.55)'; x.fillRect(rnd() * 512, rnd() * 512, 2, 2); }
    for (let k = 0; k < 130; k++) { x.strokeStyle = 'rgba(214,220,220,' + (0.06 + rnd() * 0.14) + ')'; x.lineWidth = 0.8 + rnd(); x.beginPath(); const sx = rnd() * 512, sy = rnd() * 512; x.moveTo(sx, sy); x.lineTo(sx + (rnd() - .5) * 110, sy + (rnd() - .5) * 30); x.stroke(); }
    for (let k = 0; k < 20; k++) { x.strokeStyle = 'rgba(24,20,16,.45)'; x.lineWidth = 3 + rnd() * 2.5; x.beginPath(); x.arc(rnd() * 512, rnd() * 512, 14 + rnd() * 26, 0, 6.3); x.stroke(); }
    for (let k = 0; k < 16; k++) { x.fillStyle = 'rgba(96,64,32,.32)'; x.beginPath(); x.ellipse(rnd() * 512, rnd() * 512, 3 + rnd() * 9, 2 + rnd() * 6, rnd() * 3, 0, 6.3); x.fill(); }
    for (let k = 0; k < 5; k++) { x.fillStyle = 'rgba(206,212,208,.1)'; x.fillRect(0, rnd() * 512, 512, 2 + rnd() * 5); }
    return c;
  }
  function floorTex() {
    const c = cv(256, 256), x = c.getContext('2d');
    x.fillStyle = '#8d9a8b'; x.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 3400; k++) { const v = rnd(); x.fillStyle = 'rgba(' + (112 + v * 66 | 0) + ',' + (124 + v * 60 | 0) + ',' + (116 + v * 54 | 0) + ',.5)'; x.fillRect(rnd() * 256, rnd() * 256, 2.4, 2.4); }
    x.strokeStyle = 'rgba(58,66,60,.72)'; x.lineWidth = 4;
    x.strokeRect(0, 0, 256, 256);
    x.strokeStyle = 'rgba(60,68,62,.3)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(0, 128); x.lineTo(256, 128); x.moveTo(128, 0); x.lineTo(128, 256); x.stroke();
    for (let k = 0; k < 9; k++) { x.strokeStyle = 'rgba(46,52,48,' + (0.12 + rnd() * .2) + ')'; x.lineWidth = 1 + rnd() * 2; x.beginPath(); x.arc(rnd() * 256, rnd() * 256, 8 + rnd() * 26, rnd() * 6.3, rnd() * 6.3 + 2.2); x.stroke(); }
    for (let k = 0; k < 5; k++) { x.fillStyle = 'rgba(30,34,32,.16)'; x.beginPath(); x.ellipse(rnd() * 256, rnd() * 256, 10 + rnd() * 16, 5 + rnd() * 9, rnd() * 3, 0, 6.3); x.fill(); }
    return c;
  }
  /* 标签纸：手写感的试剂名（画在贴图上，不靠 DOM） */
  function labelTex(title, sub, tint) {
    const c = cv(256, 160), x = c.getContext('2d');
    x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, 256, 160);
    x.strokeStyle = tint || '#2b2b2b'; x.lineWidth = 6; x.strokeRect(7, 7, 242, 146);
    x.fillStyle = '#232323'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center';
    x.fillText(title, 128, 74);
    x.font = '26px sans-serif'; x.fillStyle = '#4a4a4a'; x.fillText(sub || '', 128, 116);
    x.strokeStyle = 'rgba(60,60,60,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(30, 132); x.lineTo(226, 132); x.stroke();
    return c;
  }
  function posterTex() {
    const c = cv(512, 320), x = c.getContext('2d');
    x.fillStyle = '#12331f'; x.fillRect(0, 0, 512, 320);
    x.strokeStyle = '#6b4a2b'; x.lineWidth = 14; x.strokeRect(7, 7, 498, 306);
    x.fillStyle = '#eef3ea'; x.font = 'bold 34px sans-serif'; x.textAlign = 'left';
    x.fillText('银镜反应', 34, 60);
    x.font = '25px sans-serif'; x.fillStyle = '#dbe6d8';
    x.fillText('CH3CHO + 2Ag(NH3)2OH', 34, 112);
    x.fillText(' → CH3COONH4 + 2Ag↓', 34, 148);
    x.fillText('   + 3NH3 + H2O', 34, 184);
    x.strokeStyle = '#f0d68a'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(34, 206); x.lineTo(300, 206); x.stroke();
    x.fillStyle = '#f0d68a'; x.font = '23px sans-serif';
    x.fillText('水浴 60–70 ℃ · 试管要洁净', 34, 240);
    x.fillText('银氨溶液：现配现用', 34, 274);
    for (let k = 0; k < 260; k++) { x.fillStyle = 'rgba(255,255,255,' + (rnd() * 0.05) + ')'; x.fillRect(rnd() * 512, rnd() * 320, 3, 2); }
    return c;
  }
  /* 黑板：粉笔字直接画在贴图里（不靠 DOM），板面有擦痕与积灰——
     它是全景与第 5 段画面上最大的一块平面，空白时整块读作"悬浮的绿色矩形"。 */
  function boardTex() {
    const c = cv(512, 288), x = c.getContext('2d');
    x.fillStyle = '#1e3b2a'; x.fillRect(0, 0, 512, 288);
    for (let k = 0; k < 900; k++) { x.fillStyle = 'rgba(220,230,220,' + (rnd() * .05) + ')'; x.fillRect(rnd() * 512, rnd() * 288, 8 + rnd() * 26, 2); }
    x.strokeStyle = 'rgba(238,246,238,.86)'; x.lineWidth = 3; x.lineCap = 'round';
    const line = (x0, y0, x1, y1) => { x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); };
    x.fillStyle = 'rgba(243,248,243,.94)'; x.font = 'bold 30px sans-serif'; x.textAlign = 'left';
    x.fillText('银镜反应', 26, 46);
    line(26, 58, 150, 58);
    x.font = '22px sans-serif'; x.fillStyle = 'rgba(236,244,236,.88)';
    x.fillText('CH₃CHO + 2Ag(NH₃)₂OH', 26, 104);
    x.fillText('→ CH₃COONH₄ + 2Ag↓ + 3NH₃ + H₂O', 26, 134);
    x.fillStyle = 'rgba(255,236,170,.9)';
    x.fillText('① 试管洁净（热 NaOH 洗）', 26, 182);
    x.fillText('② 水浴 60–70 ℃，禁直火', 26, 212);
    x.fillText('③ 银氨溶液现配现用', 26, 242);
    x.strokeStyle = 'rgba(236,244,236,.5)'; x.lineWidth = 2; line(300, 96, 470, 96);
    x.beginPath(); x.arc(360, 170, 42, 0, 6.3); x.stroke();
    x.beginPath(); x.arc(440, 170, 42, 0, 6.3); x.stroke();
    x.fillStyle = 'rgba(236,244,236,.7)'; x.font = '18px sans-serif';
    x.fillText('镜面', 344, 176); x.fillText('黑沉', 424, 176);
    return c;
  }
  /* 吊顶：矿棉板格 + 暗缝，抬头那片不再是一块均匀的白 */
  function ceilTex() {
    const c = cv(256, 256), x = c.getContext('2d');
    x.fillStyle = '#e9ece9'; x.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 3000; k++) { const v = 200 + rnd() * 45 | 0; x.fillStyle = 'rgba(' + v + ',' + v + ',' + (v - 4) + ',.5)'; x.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
    x.strokeStyle = 'rgba(120,126,124,.75)'; x.lineWidth = 4;
    x.strokeRect(2, 2, 252, 252);
    x.strokeStyle = 'rgba(150,156,152,.4)'; x.lineWidth = 1.5;
    for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 256); x.moveTo(0, i * 64); x.lineTo(256, i * 64); x.stroke(); }
    return c;
  }
  function steelTex() {
    const c = cv(256, 256), x = c.getContext('2d');
    x.fillStyle = '#b7bcc0'; x.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 700; k++) { const v = 150 + rnd() * 90 | 0; x.strokeStyle = 'rgba(' + v + ',' + v + ',' + (v + 6) + ',.35)'; x.lineWidth = 1; x.beginPath(); const y = rnd() * 256; x.moveTo(0, y); x.lineTo(256, y + (rnd() - .5) * 3); x.stroke(); }
    return c;
  }
  function sootTex() {
    const c = cv(256, 256), x = c.getContext('2d');
    x.fillStyle = '#1b1a1a'; x.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 3000; k++) { const v = rnd(); x.fillStyle = 'rgba(' + (24 + v * 46 | 0) + ',' + (22 + v * 40 | 0) + ',' + (26 + v * 34 | 0) + ',.6)'; x.beginPath(); x.arc(rnd() * 256, rnd() * 256, 1.4 + rnd() * 3.4, 0, 6.3); x.fill(); }
    return c;
  }
  const TEX = { tile: tex(tileTex(), 9, 4), bench: tex(benchTex(), 9, 4), floor: tex(floorTex(), 26, 20), steel: tex(steelTex(), 2, 2), soot: tex(sootTex(), 3, 3), board: tex(boardTex()), ceil: tex(ceilTex(), 12, 8) };
  const L = {
    ag: tex(labelTex('AgNO3', '2 %'), 1, 1),
    nh3: tex(labelTex('氨水', '稀 · 2 %'), 1, 1),
    naoh: tex(labelTex('NaOH', '热 · 洗壁'), 1, 1),
    ald: tex(labelTex('乙醛', 'CH3CHO'), 1, 1),
    waste: tex(labelTex('含银废液', '分类回收'), 1, 1),
    bath: tex(labelTex('水浴锅', '60–70 ℃'), 1, 1),
    danger: tex(labelTex('严禁', '直火加热', '#8c2a20'), 1, 1)
  };
  const M = {
    wall: new T.MeshStandardMaterial({ map: TEX.tile, roughness: .82, metalness: .02, color: 0xf2f4f0 }),
    dado: new T.MeshStandardMaterial({ map: TEX.tile, roughness: .68, metalness: .04, color: 0x93a2a4 }),
    wallTrim: new T.MeshStandardMaterial({ color: 0x5d6a6c, roughness: .55, metalness: .25 }),
    bench: new T.MeshStandardMaterial({ map: TEX.bench, roughness: .72, metalness: .06, color: 0x6f787c }),
    benchEdge: new T.MeshStandardMaterial({ color: 0x2f3438, roughness: .6, metalness: .18 }),
    floor: new T.MeshStandardMaterial({ map: TEX.floor, roughness: .95, color: 0xa8b2a4 }),
    steel: new T.MeshStandardMaterial({ map: TEX.steel, roughness: .38, metalness: .82, color: 0xd8dde0 }),
    brass: new T.MeshStandardMaterial({ color: 0xc9a05a, roughness: .34, metalness: .86 }),
    glass: new T.MeshPhysicalMaterial({ color: 0xeaf3f6, roughness: .06, metalness: 0, transparent: true, opacity: .3, side: T.DoubleSide, clearcoat: .6 }),
    /* 主角与两支对照管用的玻璃：同一套 M.glass 在近景里前后两个面各叠 30%，
       叠出来是"白塑管"，把管壁上的银膜与黑沉全糊住了。降到 16% 后管内的形貌才看得见。 */
    tubeGlass: new T.MeshPhysicalMaterial({ color: 0xeef6f8, roughness: .04, metalness: 0, transparent: true, opacity: .16, side: T.DoubleSide, clearcoat: .8 }),
    amber: new T.MeshPhysicalMaterial({ color: 0x6d4520, roughness: .12, metalness: .05, transparent: true, opacity: .78 }),
    water: new T.MeshPhysicalMaterial({ color: 0xbfe0ea, roughness: .08, transparent: true, opacity: .55, clearcoat: .8 }),
    liquor: new T.MeshPhysicalMaterial({ color: 0xdfe9a8, roughness: .1, transparent: true, opacity: .72, clearcoat: .5 }),
    agno3: new T.MeshPhysicalMaterial({ color: 0xe9f0f2, roughness: .08, transparent: true, opacity: .6 }),
    film: new T.MeshStandardMaterial({ color: 0xf2f4f7, roughness: .1, metalness: 1, side: T.DoubleSide }),
    granule: new T.MeshStandardMaterial({ color: 0x1b1b1e, roughness: .55, metalness: .65, map: TEX.soot }),
    plastic: new T.MeshStandardMaterial({ color: 0x2c4f63, roughness: .48, metalness: .05 }),
    rubber: new T.MeshStandardMaterial({ color: 0x24282a, roughness: .92 }),
    ceramic: new T.MeshStandardMaterial({ color: 0xf0ece2, roughness: .34, metalness: .02 }),
    wood: new T.MeshStandardMaterial({ color: 0x7a5a3a, roughness: .68 }),
    paper: new T.MeshStandardMaterial({ color: 0xf4f1e6, roughness: .9 }),
    led: new T.MeshStandardMaterial({ color: 0x78ff9c, emissive: 0x2ed66a, emissiveIntensity: 1.4, roughness: .3 }),
    ledOff: new T.MeshStandardMaterial({ color: 0x2a3a2e, roughness: .5 }),
    heater: new T.MeshStandardMaterial({ color: 0xd2603a, emissive: 0xa83418, emissiveIntensity: .9, roughness: .5, metalness: .3 }),
    poster: new T.MeshStandardMaterial({ map: tex(posterTex()), roughness: .88 }),
    board: new T.MeshStandardMaterial({ map: TEX.board, roughness: .92, metalness: 0 }),
    ceil: new T.MeshStandardMaterial({ map: TEX.ceil, roughness: .95, side: T.DoubleSide }),
    card: new T.MeshStandardMaterial({ color: 0xb08a54, roughness: .88 }),
    cabinetGlass: new T.MeshPhysicalMaterial({ color: 0xdceaf0, roughness: .08, metalness: 0, transparent: true, opacity: .22, side: T.DoubleSide }),
    exit: new T.MeshStandardMaterial({ color: 0x2fa96a, emissive: 0x1c7d4c, emissiveIntensity: 1.1, roughness: .5 }),
    chalk: new T.MeshStandardMaterial({ color: 0xf6f7f2, roughness: .95 }),
    steam: new T.MeshBasicMaterial({ color: 0xf2f6f8, transparent: true, opacity: .16, depthWrite: false }),
    shadowOnly: new T.MeshBasicMaterial({ color: 0x0a0d0c, transparent: true, opacity: .3, depthWrite: false })
  };
  for (const k of ['ag', 'nh3', 'naoh', 'ald', 'waste', 'bath', 'danger']) M['lab' + k[0].toUpperCase() + k.slice(1)] = new T.MeshStandardMaterial({ map: L[k], roughness: .88 });
  const group = (n, p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.name = n; g.position.set(x, y, z); if (p) p.add(g); return g; };
  const box = (p, w, h, d, m, x, y, z, name) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (name) o.name = name; p.add(o); return o; };
  const cyl = (p, rt, rb, h, m, x, y, z, seg = 22, name) => { const o = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (name) o.name = name; p.add(o); return o; };
  const sph = (p, r, m, x, y, z, seg = 18, name) => { const o = new T.Mesh(new T.SphereGeometry(r, seg, Math.max(8, seg >> 1)), m); o.position.set(x, y, z); o.castShadow = true; if (name) o.name = name; p.add(o); return o; };
  const torus = (p, r, t, m, x, y, z, name) => { const o = new T.Mesh(new T.TorusGeometry(r, t, 12, 34), m); o.position.set(x, y, z); o.castShadow = true; if (name) o.name = name; p.add(o); return o; };
  const tube = (p, pts, r, m, name, seg = 40) => { const c = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(q[0], q[1], q[2]))); const o = new T.Mesh(new T.TubeGeometry(c, seg, r, 10, false), m); o.castShadow = true; if (name) o.name = name; p.add(o); return o; };
  const plate = (p, w, h, m, x, y, z, rx = 0, name) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.x = rx; if (name) o.name = name; p.add(o); return o; };
  const bolt = (p, r, h, m, x, y, z) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 6), m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  /* 器件级零件：scene.js 只负责摆位与动画，密度来自这些真实可辨的实物 */
  const bottle = (p, m, lab, x, y, z, h = 1.5, r = .38) => {
    const g = group('bottle', p, x, y, z);
    cyl(g, r, r, h, m, 0, h / 2, 0, 20);
    sph(g, r * .96, m, 0, h + r * .3, 0, 16);
    cyl(g, r * .34, r * .42, .26, M.plastic, 0, h + r * 1.1, 0, 14);
    cyl(g, r * .3, r * .3, .1, M.rubber, 0, h + r * 1.28, 0, 12);
    const w = r * 1.62;
    const l = box(g, w, h * .44, .02, M['lab' + lab[0].toUpperCase() + lab.slice(1)], 0, h * .58, r * .99);
    l.castShadow = false;
    return g;
  };
  const beaker = (p, x, y, z, r = .55, h = .9, m = M.glass) => {
    const g = group('beaker', p, x, y, z);
    const wall = new T.Mesh(new T.CylinderGeometry(r, r, h, 26, 1, true), m);
    wall.position.y = h / 2; wall.castShadow = true; g.add(wall);
    cyl(g, r * .98, r * .98, .04, m, 0, .02, 0, 26);
    torus(g, r, .026, m, 0, h, 0);
    for (let k = 1; k <= 4; k++) { const t = torus(g, r * 1.005, .012, M.glass, 0, h * (k / 5.4), 0); t.castShadow = false; }
    return g;
  };
  const testTube = (p, name, x, y, z, h = 2.5, r = .26, m = M.glass) => {
    const g = group(name, p, x, y, z);
    const shell = new T.Mesh(new T.CylinderGeometry(r, r, h, 24, 1, true), m);
    shell.position.y = h / 2; shell.castShadow = true; g.add(shell);
    const bottom = new T.Mesh(new T.SphereGeometry(r, 20, 10, 0, 6.3, Math.PI / 2, Math.PI / 2), m);
    bottom.position.y = 0; g.add(bottom);
    torus(g, r, .022, m, 0, h, 0);
    return { group: g, shell, bottom, r, h };
  };
  const liquid = (parent, r, h, m, y = 0) => {
    const o = new T.Mesh(new T.CylinderGeometry(r * .93, r * .93, h, 22), m);
    o.position.y = y + h / 2; parent.add(o); return o;
  };
  const rack = (p, x, y, z, n = 6) => {
    const g = group('tube-rack', p, x, y, z);
    box(g, n * .52 + .5, .12, .9, M.wood, 0, .06, 0);
    box(g, n * .52 + .5, .12, .9, M.wood, 0, .95, 0);
    box(g, .12, .95, .9, M.wood, -(n * .52 + .5) / 2 + .06, .5, 0);
    box(g, .12, .95, .9, M.wood, (n * .52 + .5) / 2 - .06, .5, 0);
    for (let i = 0; i < n; i++) {
      const cx = -((n - 1) * .52) / 2 + i * .52;
      torus(g, .3, .028, M.wood, cx, .95, 0);
      box(g, .06, .9, .06, M.wood, cx - .24, .5, -.32);
      box(g, .06, .9, .06, M.wood, cx + .24, .5, .32);
    }
    return g;
  };
  const bath = (p, x, y, z) => {
    const g = group('water-bath', p, x, y, z);
    box(g, 3.4, 1.15, 2.4, M.steel, 0, .575, 0, 'bath-body');
    box(g, 3.1, .12, 2.1, M.steel, 0, 1.2, 0, 'bath-rim');
    const well = cyl(g, .95, .95, .8, M.ceramic, 0, .82, 0, 26, 'bath-well');
    well.castShadow = false;
    const w = liquid(g, .9, .62, M.water, .45); w.name = 'bath-water';
    box(g, 1.5, .72, .1, M.plastic, 0, 1.0, 1.26, 'bath-panel');
    const knob = cyl(g, .13, .13, .12, M.brass, .45, 1.05, 1.33, 16, 'bath-knob');
    knob.rotation.x = Math.PI / 2;
    box(g, .52, .2, .03, M.labBath ? M.labBath : M.paper, -.35, 1.12, 1.32, 'bath-label');
    box(g, .3, .12, .04, M.led, -.34, .88, 1.32, 'bath-led');
    for (let i = 0; i < 6; i++) bolt(g, .045, .06, M.steel, -1.5 + i * .6, 1.16, -1.05);
    const coil = torus(g, .62, .055, M.heater, 0, .5, 0, 'heater-coil');
    coil.rotation.x = Math.PI / 2;
    const stir = box(g, .46, .07, .12, M.rubber, 0, .5, 0, 'stir-bar');
    return { group: g, water: w, stir, knob, coil, led: g.getObjectByName('bath-led') };
  };
  const burner = (p, x, y, z) => {
    const g = group('alcohol-lamp', p, x, y, z);
    cyl(g, .34, .4, .58, M.glass, 0, .29, 0, 20, 'lamp-body');
    cyl(g, .12, .16, .3, M.brass, 0, .72, 0, 14, 'lamp-neck');
    cyl(g, .05, .07, .22, M.ceramic, 0, .95, 0, 12, 'lamp-wick');
    torus(g, .16, .022, M.brass, 0, .6, 0);
    return g;
  };
  const extinguisher = (p, x, y, z) => {
    const g = group('extinguisher', p, x, y, z);
    cyl(g, .26, .28, 1.1, M.heater, 0, .55, 0, 20, 'ext-body');
    cyl(g, .1, .1, .26, M.rubber, 0, 1.22, 0, 14);
    tube(g, [[0, 1.2, .1], [.24, 1.32, .1], [.46, 1.06, .1]], .045, M.steel, 'ext-hose');
    box(g, .34, .2, .05, M.paper, 0, .62, .28, 'ext-label');
    return g;
  };
  const sink = (p, x, y, z) => {
    const g = group('sink', p, x, y, z);
    box(g, 2.6, .18, 1.5, M.ceramic, 0, .9, 0, 'sink-top');
    box(g, 2.1, .7, 1.1, M.ceramic, 0, .55, 0, 'sink-basin');
    tube(g, [[.7, 1.0, -.4], [.7, 1.7, -.4], [.2, 1.75, -.36]], .07, M.steel, 'sink-faucet');
    cyl(g, .07, .07, .28, M.brass, .2, 1.62, -.2, 12, 'sink-spout');
    cyl(g, .3, .3, .05, M.steel, 0, .92, 0, 16, 'sink-drain');
    return g;
  };
  const shelf = (p, x, y, z, w = 5) => {
    const g = group('shelf', p, x, y, z);
    for (let i = 0; i < 3; i++) {
      box(g, w, .1, 1.0, M.wood, 0, i * 1.25, 0, 'shelf-board-' + i);
      box(g, w, .12, .08, M.benchEdge, 0, i * 1.25 + .1, .5);
    }
    box(g, .12, 3.7, 1.0, M.steel, -w / 2 + .06, 1.85, 0);
    box(g, .12, 3.7, 1.0, M.steel, w / 2 - .06, 1.85, 0);
    return g;
  };
  const crate = (p, x, y, z, w = .9, h = .6, d = .6, m = M.paper) => {
    const g = group('crate', p, x, y, z);
    box(g, w, h, d, m, 0, h / 2, 0);
    box(g, w * 1.02, .05, d * 1.02, M.benchEdge, 0, h, 0);
    for (let i = 0; i < 3; i++) box(g, w * .8, .03, .03, M.wood, 0, .16 + i * .18, d / 2 + .01);
    return g;
  };
  const clamp = (p, x, y, z) => {
    const g = group('clamp', p, x, y, z);
    cyl(g, .09, .09, 2.2, M.steel, 0, 1.1, 0, 14, 'clamp-rod');
    cyl(g, .3, .34, .1, M.steel, 0, .05, 0, 18);
    box(g, .5, .1, .16, M.brass, .26, 2.0, 0, 'clamp-jaw');
    box(g, .12, .3, .12, M.brass, .48, 1.86, 0);
    torus(g, .1, .024, M.brass, .48, 2.12, 0);
    return g;
  };
  const dropper = (p, x, y, z, m = M.plastic) => {
    const g = group('dropper', p, x, y, z);
    cyl(g, .06, .06, 1.0, M.glass, 0, .5, 0, 12);
    sph(g, .14, m, 0, 1.06, 0, 12);
    cyl(g, .05, .05, .14, m, 0, .04, 0, 10);
    return g;
  };
  const thermometer = (p, x, y, z) => {
    const g = group('thermometer', p, x, y, z);
    cyl(g, .05, .05, 1.7, M.glass, 0, .85, 0, 12);
    const mer = cyl(g, .026, .026, 1.0, new T.MeshStandardMaterial({ color: 0xc23b2e, roughness: .35 }), 0, .55, 0, 10, 'mercury');
    sph(g, .07, M.glass, 0, .05, 0, 12);
    for (let i = 0; i < 11; i++) box(g, .07, .012, .012, M.paper, .055, .18 + i * .14, 0);
    return { group: g, mer };
  };
  const grille = (p, x, y, z, w = 1.2, h = .8) => {
    const g = group('grille', p, x, y, z);
    box(g, w, h, .06, M.benchEdge, 0, 0, 0);
    for (let i = 0; i < 7; i++) box(g, w * .88, .045, .07, M.steel, 0, -h / 2 + .1 + i * (h - .2) / 6, .02);
    return g;
  };
  const socket = (p, x, y, z) => {
    const g = group('socket', p, x, y, z);
    box(g, .34, .44, .07, M.plastic, 0, 0, 0);
    for (const dx of [-.07, .07]) for (const dy of [-.1, .1]) cyl(g, .028, .028, .04, M.rubber, dx, dy, .05, 8);
    return g;
  };
  /* ---------- 加密第一轮补的实物 ----------
     背壁与台面原本各是一整块几乎均匀的平面，画面读起来是"器材摆在白纸上"。
     下面这些不是装饰：柜门里的瓶罐、量筒刻度、记录本线条都是让中景有可辨识实体的东西。 */
  const cabinet = (p, x, y, z, w = 3.4, h = 2.4, d = .8) => {
    const g = group('wall-cabinet', p, x, y, z);
    box(g, w, h, d, M.steel, 0, 0, -.04);
    box(g, w * .94, h * .88, .05, M.cabinetGlass, 0, 0, d / 2);
    box(g, w * .03, h, .06, M.steel, 0, 0, d / 2 + .02);
    for (const s of [-1, 1]) box(g, .1, h, .07, M.steel, s * (w / 2 - .06), 0, d / 2 + .02);
    for (let i = 0; i < 3; i++) {
      const sy = -h / 2 + h * (i + 1) / 3.4;
      box(g, w * .9, .06, d * .78, M.steel, 0, sy, 0);
      for (let k = 0; k < 4; k++) {
        const r = .12 + ((i * 4 + k) % 3) * .035;
        cyl(g, r, r, .34 + ((i + k) % 3) * .12, (i + k) % 2 ? M.amber : M.glass, -w * .33 + k * (w * .22), sy + .24, -.06, 12);
      }
    }
    for (const s of [-1, 1]) cyl(g, .028, .028, .3, M.brass, s * .2, -.2, d / 2 + .09, 8).rotation.x = Math.PI / 2;
    return g;
  };
  const gradCylinder = (p, x, y, z, h = 1.1, r = .16) => {
    const g = group('graduated-cylinder', p, x, y, z);
    cyl(g, r, r * 1.05, h, M.glass, 0, h / 2, 0, 16);
    cyl(g, r * 1.3, r * 1.3, .05, M.glass, 0, .025, 0, 16);
    liquid(g, r * .88, h * .52, M.agno3, .06);
    for (let i = 1; i <= 6; i++) box(g, r * (i % 2 ? .9 : .6), .014, .014, M.paper, 0, h * i / 7.2, r * .95);
    torus(g, r, .018, M.glass, 0, h, 0);
    return g;
  };
  const spotPlate = (p, x, y, z) => {
    const g = group('spot-plate', p, x, y, z);
    box(g, .92, .1, .52, M.ceramic, 0, .05, 0);
    for (let i = 0; i < 6; i++) cyl(g, .075, .07, .07, M.granule, -.32 + (i % 3) * .32, .1, i < 3 ? -.12 : .12, 12);
    return g;
  };
  const filterBox = (p, x, y, z) => {
    const g = group('filter-box', p, x, y, z);
    box(g, .82, .28, .82, M.card, 0, .14, 0);
    box(g, .76, .05, .76, M.paper, 0, .31, 0);
    cyl(g, .3, .3, .03, M.paper, 0, .35, 0, 18);
    box(g, .5, .16, .02, M.labBath, 0, .18, .42);
    return g;
  };
  const notebook = (p, x, y, z, ry = 0) => {
    const g = group('notebook', p, x, y, z);
    g.rotation.y = ry;
    box(g, .82, .05, .62, M.plastic, 0, .025, 0);
    box(g, .8, .04, .6, M.paper, 0, .07, 0);
    for (let i = 0; i < 5; i++) box(g, .62, .008, .008, M.granule, -.02, .092, -.19 + i * .095);
    cyl(g, .028, .028, .5, M.brass, .12, .13, .12, 8).rotation.z = Math.PI / 2.4;
    return g;
  };
  const tubeBrush = (p, x, y, z, ry = 0) => {
    const g = group('tube-brush', p, x, y, z);
    g.rotation.y = ry;
    cyl(g, .018, .018, 1.1, M.steel, 0, .55, 0, 8);
    cyl(g, .09, .07, .34, M.paper, 0, 1.2, 0, 10);
    for (let i = 0; i < 10; i++) { const a = i * .63; box(g, .012, .3, .012, M.paper, Math.cos(a) * .08, 1.2, Math.sin(a) * .08, 'bristle'); }
    return g;
  };
  const pipetteRack = (p, x, y, z) => {
    const g = group('pipette-rack', p, x, y, z);
    box(g, 1.15, .08, .5, M.plastic, 0, .04, 0);
    for (let i = 0; i < 4; i++) {
      const px = -.42 + i * .28;
      box(g, .1, .06, .5, M.plastic, px, .5, 0);
      cyl(g, .035, .05, 1.15, M.glass, px, .62, 0, 10);
      sph(g, .09, M.rubber, px, 1.3, 0, 10);
    }
    return g;
  };
  const balance = (p, x, y, z) => {
    const g = group('electronic-balance', p, x, y, z);
    box(g, 1.32, .34, 1.0, M.steel, 0, .17, 0);
    box(g, 1.06, .56, .8, M.cabinetGlass, .02, .62, 0);
    box(g, 1.1, .07, .86, M.steel, .02, .92, 0);
    cyl(g, .22, .22, .04, M.granule, .02, .38, .1, 18);
    box(g, .5, .18, .05, M.ledOff, -.34, .3, .51, 'balance-display');
    for (let i = 0; i < 3; i++) cyl(g, .045, .045, .04, M.plastic, .18 + i * .16, .3, .51, 10);
    return g;
  };
  const trolley = (p, x, y, z, ry = 0) => {
    const g = group('trolley', p, x, y, z);
    g.rotation.y = ry;
    for (const yy of [.5, 1.25]) box(g, 1.7, .08, .9, M.steel, 0, yy, 0);
    for (const sx of [-.78, .78]) box(g, .07, 1.5, .07, M.steel, sx, .82, 0);
    for (const sx of [-.7, .7]) for (const sz of [-.32, .32]) sph(g, .09, M.rubber, sx, .12, sz, 8);
    crate(g, -.42, 1.33, 0, .7, .42, .5, M.card);
    box(g, .52, .32, .42, M.plastic, .42, 1.45, 0);
    bottle(g, M.amber, 'ag', .06, 1.33, .12, .8, .2);
    return g;
  };
  const wallPoster = (p, x, y, z, ry, m = M.labWaste, w = 2.1, h = 1.45) => {
    const g = group('wall-poster', p, x, y, z);
    g.rotation.y = ry;
    box(g, w, h, .05, M.paper, 0, 0, 0);
    box(g, w * .9, h * .16, .02, m, 0, h * .34, .04);
    for (let i = 0; i < 5; i++) box(g, w * .78, .04, .02, M.granule, -.03, h * .12 - i * h * .15, .04);
    box(g, w * .3, h * .34, .02, m, w * .3, -h * .24, .04);
    return g;
  };
  return {
    build: null, T, M, TEX, L, rnd, group, box, cyl, sph, torus, tube, plate, bolt,
    bottle, beaker, testTube, liquid, rack, bath, burner, extinguisher, sink, shelf, crate, clamp, dropper, thermometer, grille, socket,
    cabinet, gradCylinder, spotPlate, filterBox, notebook, tubeBrush, pipetteRack, balance, trolley, wallPoster
  };
};

