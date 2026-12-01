/* 楞次定律实验台的程序化材质与零件工厂；所有贴图在页面内生成。 */
window.createLenzKit = function (T) {
  const cv = (w, h) => { const c = typeof document !== 'undefined' ? document.createElement('canvas') : { width: w, height: h }; c.width = w; c.height = h; return c; };
  const tex = (c, rx = 1, ry = 1) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; t.colorSpace = T.SRGBColorSpace; return t; };
  let seed = 20261129;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const noise = (x, n, color) => { for (let i = 0; i < n; i++) { x.fillStyle = color(rnd()); x.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 1 + rnd() * 3); } };
  function wallTex() {
    const c = cv(512, 512), x = c.getContext('2d');
    x.fillStyle = '#d8e1df'; x.fillRect(0, 0, 512, 512);
    noise(x, 5200, v => 'rgba(120,142,140,' + (.025 + v * .08) + ')');
    x.strokeStyle = 'rgba(92,116,114,.32)'; x.lineWidth = 2;
    for (let i = 0; i <= 512; i += 128) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 512); x.moveTo(0, i); x.lineTo(512, i); x.stroke(); }
    for (let i = 0; i < 22; i++) { x.strokeStyle = 'rgba(112,126,118,.13)'; x.lineWidth = 1 + rnd() * 3; x.beginPath(); const px = rnd() * 512; x.moveTo(px, 280 + rnd() * 160); x.lineTo(px + (rnd() - .5) * 22, 512); x.stroke(); }
    return c;
  }
  function benchTex() {
    const c = cv(512, 512), x = c.getContext('2d');
    x.fillStyle = '#36464b'; x.fillRect(0, 0, 512, 512);
    noise(x, 9000, v => 'rgba(' + (48 + v * 58 | 0) + ',' + (66 + v * 58 | 0) + ',' + (70 + v * 58 | 0) + ',.5)');
    for (let i = 0; i < 150; i++) { x.strokeStyle = 'rgba(205,220,218,' + (.04 + rnd() * .14) + ')'; x.lineWidth = .6 + rnd(); x.beginPath(); const px = rnd() * 512, py = rnd() * 512; x.moveTo(px, py); x.lineTo(px + (rnd() - .5) * 120, py + (rnd() - .5) * 24); x.stroke(); }
    for (let i = 0; i < 18; i++) { x.strokeStyle = 'rgba(15,25,28,.42)'; x.lineWidth = 3; x.beginPath(); x.arc(rnd() * 512, rnd() * 512, 12 + rnd() * 30, 0, 6.3); x.stroke(); }
    return c;
  }
  function floorTex() {
    const c = cv(256, 256), x = c.getContext('2d');
    x.fillStyle = '#87968e'; x.fillRect(0, 0, 256, 256);
    noise(x, 3600, v => 'rgba(' + (96 + v * 70 | 0) + ',' + (112 + v * 64 | 0) + ',' + (104 + v * 62 | 0) + ',.45)');
    x.strokeStyle = 'rgba(49,67,61,.65)'; x.lineWidth = 4; x.strokeRect(0, 0, 256, 256);
    x.strokeStyle = 'rgba(58,74,69,.25)'; x.lineWidth = 2; x.beginPath(); x.moveTo(128, 0); x.lineTo(128, 256); x.moveTo(0, 128); x.lineTo(256, 128); x.stroke();
    return c;
  }
  function steelTex() {
    const c = cv(256, 256), x = c.getContext('2d');
    x.fillStyle = '#b9c3c7'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 760; i++) { const v = 145 + rnd() * 95 | 0; x.strokeStyle = 'rgba(' + v + ',' + (v + 5) + ',' + (v + 8) + ',.32)'; x.lineWidth = .6 + rnd(); x.beginPath(); const y = rnd() * 256; x.moveTo(0, y); x.lineTo(256, y + (rnd() - .5) * 4); x.stroke(); }
    return c;
  }
  function copperTex() {
    const c = cv(256, 256), x = c.getContext('2d');
    x.fillStyle = '#b66c32'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) { const v = 120 + rnd() * 100 | 0; x.strokeStyle = 'rgba(' + v + ',' + (v * .55 | 0) + ',' + (v * .25 | 0) + ',.35)'; x.lineWidth = .8; x.beginPath(); const y = rnd() * 256; x.moveTo(0, y); x.lineTo(256, y + (rnd() - .5) * 6); x.stroke(); }
    return c;
  }
  function woodTex() {
    const c = cv(256, 256), x = c.getContext('2d');
    x.fillStyle = '#8a6947'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 190; i++) { x.strokeStyle = 'rgba(62,40,24,' + (.06 + rnd() * .2) + ')'; x.lineWidth = .5 + rnd() * 2; x.beginPath(); const y = rnd() * 256; x.moveTo(0, y); x.bezierCurveTo(70, y + rnd() * 8, 170, y - rnd() * 8, 256, y + (rnd() - .5) * 6); x.stroke(); }
    return c;
  }
  function paperTex() {
    const c = cv(256, 256), x = c.getContext('2d');
    x.fillStyle = '#f1eee3'; x.fillRect(0, 0, 256, 256);
    noise(x, 2400, v => 'rgba(115,105,82,' + (.02 + v * .07) + ')');
    x.strokeStyle = 'rgba(78,116,142,.34)'; x.lineWidth = 1;
    for (let y = 42; y < 240; y += 26) { x.beginPath(); x.moveTo(22, y); x.lineTo(234, y); x.stroke(); }
    return c;
  }
  function posterTex() {
    const c = cv(512, 320), x = c.getContext('2d');
    x.fillStyle = '#163f4b'; x.fillRect(0, 0, 512, 320);
    x.strokeStyle = '#d6b56d'; x.lineWidth = 12; x.strokeRect(8, 8, 496, 304);
    x.fillStyle = '#eef5ef'; x.textAlign = 'left'; x.font = 'bold 38px sans-serif'; x.fillText('楞次定律', 34, 62);
    x.font = '25px sans-serif'; x.fillStyle = '#cfe4df'; x.fillText('感应电流的效果，总是反抗', 34, 110); x.fillText('引起它的磁通量变化。', 34, 146);
    x.fillStyle = '#f0d58d'; x.font = 'bold 29px sans-serif'; x.fillText('增反减同 · 来拒去留', 34, 208);
    x.font = '22px sans-serif'; x.fillStyle = '#d6e6e1'; x.fillText('ε = −N · dΦ/dt', 34, 258);
    return c;
  }
  function dialTex() {
    const c = cv(512, 512), x = c.getContext('2d');
    x.fillStyle = '#f3f0e4'; x.fillRect(0, 0, 512, 512);
    x.translate(256, 256);
    for (let i = 0; i <= 40; i++) { const a = (-220 + i * 5.5) * Math.PI / 180, r1 = i % 5 === 0 ? 174 : 188, r2 = 210; x.strokeStyle = '#263c46'; x.lineWidth = i % 5 === 0 ? 5 : 2; x.beginPath(); x.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); x.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); x.stroke(); }
    x.fillStyle = '#263c46'; x.textAlign = 'center'; x.font = 'bold 28px sans-serif'; x.fillText('检流计', 0, -92); x.font = '22px sans-serif'; x.fillText('−', -170, 40); x.fillText('0', 0, 176); x.fillText('+', 170, 40); x.font = '18px sans-serif'; x.fillText('G', 0, 105);
    return c;
  }
  function labelTex(title, sub, tint) {
    const c = cv(256, 160), x = c.getContext('2d');
    x.fillStyle = '#f5f1e5'; x.fillRect(0, 0, 256, 160); x.strokeStyle = tint || '#28424d'; x.lineWidth = 7; x.strokeRect(7, 7, 242, 146);
    x.fillStyle = '#22343b'; x.textAlign = 'center'; x.font = 'bold 42px sans-serif'; x.fillText(title, 128, 72); x.font = '25px sans-serif'; x.fillStyle = '#50616a'; x.fillText(sub || '', 128, 116);
    return c;
  }
  const TEX = {
    wall: tex(wallTex(), 8, 4), bench: tex(benchTex(), 8, 4), floor: tex(floorTex(), 22, 18),
    steel: tex(steelTex(), 2, 2), copper: tex(copperTex(), 3, 1), wood: tex(woodTex(), 3, 2),
    paper: tex(paperTex(), 1, 1), poster: tex(posterTex()), dial: tex(dialTex()),
    n: tex(labelTex('N', '北极', '#a7353a')), s: tex(labelTex('S', '南极', '#2d5f91')),
    title: tex(labelTex('楞次定律', '增反减同', '#1a7774')), caution: tex(labelTex('注意', '夹伤与强磁体', '#9b5b24'))
  };
  const M = {
    wall: new T.MeshStandardMaterial({ map: TEX.wall, roughness: .86, color: 0xe7efec }),
    bench: new T.MeshStandardMaterial({ map: TEX.bench, roughness: .68, metalness: .08, color: 0x9aabad }),
    floor: new T.MeshStandardMaterial({ map: TEX.floor, roughness: .96, color: 0xb4c0b7 }),
    steel: new T.MeshStandardMaterial({ map: TEX.steel, roughness: .34, metalness: .84, color: 0xdce4e6 }),
    copper: new T.MeshStandardMaterial({ map: TEX.copper, roughness: .3, metalness: .88, color: 0xe0a066 }),
    wood: new T.MeshStandardMaterial({ map: TEX.wood, roughness: .7, color: 0xc7a77d }),
    paper: new T.MeshStandardMaterial({ map: TEX.paper, roughness: .92 }),
    poster: new T.MeshStandardMaterial({ map: TEX.poster, roughness: .88 }),
    dial: new T.MeshStandardMaterial({ map: TEX.dial, roughness: .72 }),
    labelN: new T.MeshStandardMaterial({ map: TEX.n, roughness: .8 }),
    labelS: new T.MeshStandardMaterial({ map: TEX.s, roughness: .8 }),
    labelTitle: new T.MeshStandardMaterial({ map: TEX.title, roughness: .86 }),
    labelCaution: new T.MeshStandardMaterial({ map: TEX.caution, roughness: .86 }),
    red: new T.MeshStandardMaterial({ color: 0xb7373e, roughness: .36, metalness: .32 }),
    blue: new T.MeshStandardMaterial({ color: 0x2e67a2, roughness: .36, metalness: .32 }),
    rubber: new T.MeshStandardMaterial({ color: 0x202a2e, roughness: .94 }),
    ceramic: new T.MeshStandardMaterial({ color: 0xe9e5d9, roughness: .42 }),
    plastic: new T.MeshStandardMaterial({ color: 0x315a68, roughness: .48, metalness: .06 }),
    teal: new T.MeshStandardMaterial({ color: 0x1c8f89, roughness: .4, metalness: .25, emissive: 0x0a4d49, emissiveIntensity: .35 }),
    chalk: new T.MeshStandardMaterial({ color: 0xf4f4ed, roughness: .95 }),
    dark: new T.MeshStandardMaterial({ color: 0x17262c, roughness: .78 }),
    glass: new T.MeshPhysicalMaterial({ color: 0xdceff2, roughness: .08, transparent: true, opacity: .2, side: T.DoubleSide, clearcoat: .7 })
  };
  const variants = [];
  for (let i = 0; i < 44; i++) {
    variants.push(new T.MeshStandardMaterial({
      map: i < 24 ? TEX.steel : TEX.wood,
      color: new T.Color().setHSL(.48 + (i % 7) * .018, .08 + (i % 4) * .025, .56 + (i % 5) * .055),
      roughness: .32 + (i % 6) * .07,
      metalness: i < 24 ? .62 + (i % 4) * .06 : .04
    }));
  }
  const group = (n, p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.name = n; g.position.set(x, y, z); if (p) p.add(g); return g; };
  const box = (p, w, h, d, m, x, y, z, name) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (name) o.name = name; p.add(o); return o; };
  const cyl = (p, rt, rb, h, m, x, y, z, seg = 22, name) => { const o = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (name) o.name = name; p.add(o); return o; };
  const sph = (p, r, m, x, y, z, seg = 18, name) => { const o = new T.Mesh(new T.SphereGeometry(r, seg, Math.max(8, seg >> 1)), m); o.position.set(x, y, z); o.castShadow = true; if (name) o.name = name; p.add(o); return o; };
  const torus = (p, r, t, m, x, y, z, name) => { const o = new T.Mesh(new T.TorusGeometry(r, t, 12, 48), m); o.position.set(x, y, z); o.castShadow = true; if (name) o.name = name; p.add(o); return o; };
  const tube = (p, pts, r, m, name, seg = 48, radial = 9) => { const curve = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(q[0], q[1], q[2]))); const o = new T.Mesh(new T.TubeGeometry(curve, seg, r, radial, false), m); o.castShadow = true; if (name) o.name = name; p.add(o); return o; };
  const plate = (p, w, h, m, x, y, z, rx = 0, name) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.x = rx; if (name) o.name = name; p.add(o); return o; };
  const bolt = (p, r, h, m, x, y, z, name) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 6), m); o.position.set(x, y, z); o.castShadow = true; if (name) o.name = name; p.add(o); return o; };
  const coil = (p, x, y, z) => {
    const g = group('lenz-coil', p, x, y, z);
    box(g, 4.1, .22, 3.2, M.wood, 0, -1.75, 0, 'coil-base');
    for (const sx of [-1.75, 1.75]) {
      box(g, .22, 3.7, .32, M.steel, sx, -.05, -1.25, 'coil-frame-' + sx);
      box(g, .22, 3.7, .32, M.steel, sx, -.05, 1.25, 'coil-frame-' + sx);
      box(g, .32, .22, 2.8, M.steel, sx, 1.78, 0, 'coil-frame-top-' + sx);
      for (const sz of [-1.25, 1.25]) bolt(g, .08, .1, variants[(sx < 0 ? 0 : 12) + (sz < 0 ? 0 : 1)], sx, -1.58, sz);
    }
    const windings = [];
    for (let layer = 0; layer < 5; layer++) {
      const pts = [];
      const radius = .96 + layer * .075;
      for (let i = 0; i <= 360; i++) {
        const t = i / 360, a = t * Math.PI * 2 * 20;
        pts.push([-1.35 + t * 2.7, Math.cos(a) * radius, Math.sin(a) * radius]);
      }
      const w = tube(g, pts, .032, M.copper, 'copper-winding-' + layer, 520, 12);
      windings.push(w);
    }
    for (const sx of [-1.48, 1.48]) {
      cyl(g, .13, .16, .36, M.brass || M.copper, sx, -1.45, 1.45, 16, 'coil-terminal-' + sx);
      torus(g, .16, .035, M.copper, sx, -1.25, 1.45);
    }
    return { group: g, windings };
  };
  const magnet = (p, x, y, z) => {
    const g = group('bar-magnet', p, x, y, z);
    box(g, 1.25, .82, .82, M.red, -.62, 0, 0, 'magnet-north');
    box(g, 1.25, .82, .82, M.blue, .62, 0, 0, 'magnet-south');
    box(g, .08, .86, .86, M.steel, 0, 0, 0, 'magnet-seam');
    plate(g, .62, .42, M.labelN, -.62, .03, .416, 0, 'magnet-n-label');
    plate(g, .62, .42, M.labelS, .62, .03, .416, 0, 'magnet-s-label');
    for (const sx of [-1.12, 1.12]) box(g, .08, .5, .5, M.rubber, sx, 0, 0, 'magnet-cap-' + sx);
    return g;
  };
  const galvanometer = (p, x, y, z) => {
    const g = group('galvanometer', p, x, y, z);
    box(g, 2.5, 1.95, .78, M.plastic, 0, 0, 0, 'galvanometer-case');
    box(g, 2.7, .16, 1.0, M.wood, 0, -1.06, 0, 'galvanometer-foot');
    const rim = new T.Mesh(new T.CircleGeometry(.82, 48), M.steel); rim.position.set(0, .08, .401); g.add(rim);
    const dial = new T.Mesh(new T.CircleGeometry(.74, 48), M.dial); dial.position.set(0, .08, .414); g.add(dial);
    const needle = group('galvanometer-needle', g, 0, -.56, .432);
    box(needle, .035, 1.22, .025, M.red, 0, .55, 0, 'meter-needle');
    cyl(g, .09, .09, .05, M.brass || M.copper, 0, -.56, .45, 18, 'meter-pivot').rotation.x = Math.PI / 2;
    for (const sx of [-.92, .92]) { cyl(g, .12, .14, .22, M.copper, sx, -.72, .48, 16, 'meter-terminal-' + sx); torus(g, .15, .03, M.rubber, sx, -.58, .48); }
    plate(g, .72, .28, M.labelTitle, 0, -.78, .415);
    return { group: g, needle };
  };
  const knifeSwitch = (p, x, y, z) => {
    const g = group('knife-switch', p, x, y, z);
    box(g, 1.65, .16, .9, M.wood, 0, 0, 0, 'switch-base');
    for (const sx of [-.52, .52]) { cyl(g, .12, .15, .3, M.copper, sx, .2, 0, 16, 'switch-post-' + sx); box(g, .28, .08, .22, M.copper, sx, .38, 0); }
    const blade = group('switch-blade', g, -.52, .4, 0);
    box(blade, 1.1, .06, .16, M.copper, .52, 0, 0, 'switch-blade');
    box(blade, .28, .16, .3, M.rubber, 1.02, .04, 0, 'switch-handle');
    return { group: g, blade };
  };
  const rheostat = (p, x, y, z) => {
    const g = group('rheostat', p, x, y, z);
    box(g, 2.6, .18, 1.3, M.wood, 0, 0, 0, 'rheostat-base');
    cyl(g, .48, .48, 1.75, M.ceramic, -.35, .62, 0, 28, 'rheostat-core').rotation.z = Math.PI / 2;
    const pts = [];
    for (let i = 0; i <= 180; i++) { const t = i / 180, a = t * Math.PI * 2 * 22; pts.push([-1.18 + t * 1.66, .62 + Math.cos(a) * .5, Math.sin(a) * .5]); }
    tube(g, pts, .024, M.copper, 'rheostat-wire', 320, 10);
    box(g, .12, 1.35, .12, M.steel, .72, .68, 0, 'rheostat-rail');
    box(g, .58, .16, .34, variants[7], .55, 1.05, 0, 'rheostat-slider');
    cyl(g, .13, .16, .22, M.rubber, .55, 1.23, 0, 18, 'rheostat-knob');
    return { group: g, slider: g.getObjectByName('rheostat-slider') };
  };
  const book = (p, x, y, z, i) => {
    const g = group('physics-book', p, x, y, z);
    box(g, 1.15, .16, .8, variants[24 + i % 20], 0, 0, 0, 'book-cover-' + i);
    box(g, 1.08, .12, .74, M.paper, 0, .12, 0, 'book-pages-' + i);
    box(g, 1.15, .05, .8, variants[24 + (i + 3) % 20], 0, .21, 0, 'book-back-' + i);
    return g;
  };
  const tool = (p, x, y, z, i) => {
    const g = group('hand-tool', p, x, y, z);
    box(g, .12, 1.25, .12, variants[i % 24], 0, 0, 0, 'tool-handle-' + i);
    if (i % 3 === 0) { box(g, .72, .12, .12, M.steel, .3, .58, 0, 'tool-wrench-' + i); torus(g, .18, .055, M.steel, .68, .58, 0); }
    else if (i % 3 === 1) { cyl(g, .07, .07, .7, M.steel, 0, .82, 0, 12, 'tool-screwdriver-' + i); }
    else { box(g, .38, .22, .16, M.steel, 0, .72, 0, 'tool-plier-' + i); }
    return g;
  };
  return { TEX, M, variants, rnd, group, box, cyl, sph, torus, tube, plate, bolt, coil, magnet, galvanometer, knifeSwitch, rheostat, book, tool };
};
