/* 楞次定律实验台：磁体、线圈、检流计与回路使用同一组控件和 evaluate 读数。 */
window.buildScene = function ({ THREE: T, root, label, scene, sun, hemi }) {
  const K = window.createLenzKit(T);
  const { M, variants, group, box, cyl, sph, torus, tube, plate, bolt, coil, magnet, galvanometer, knifeSwitch, rheostat, book, tool } = K;
  const LESSON = window.LESSON;
  const PASS = Math.max(0, Math.min(2, Number(window.__LENZ_PASS__ ?? 2)));
  const Y = 3.0;
  const metric = (name, fallback = 0) => { const m = LESSON.evaluate({ speed: 45, turns: 40, resistance: 8, pole: 1 }).metrics.find(x => x[0] === name); return fallback; };

  const room = group('physics-lab', root);
  const floor = plate(room, 42, 30, M.floor, 0, .002, -3, -Math.PI / 2, 'lab-floor');
  floor.receiveShadow = true;
  box(room, 36, 9.4, .32, M.wall, 0, 4.7, -9.2, 'lab-back-wall');
  box(room, .32, 9.4, 24, M.wall, -15.2, 4.7, 1.2, 'lab-side-wall');
  box(room, 36, .28, .34, M.dark, 0, .18, -9.0, 'back-baseboard');
  box(room, .34, .28, 24, M.dark, -15.0, .18, 1.2, 'side-baseboard');
  const ceiling = plate(room, 34, 24, M.paper, 0, 9.4, 0, Math.PI / 2, 'lab-ceiling');
  ceiling.receiveShadow = true;
  for (const fx of [-7, 0, 7]) {
    const g = group('ceiling-light', room, fx, 8.95, -1.5);
    box(g, 3.0, .14, .46, M.steel, 0, 0, 0, 'lamp-housing-' + fx);
    box(g, 2.72, .05, .32, M.paper, 0, -.1, 0, 'lamp-diffuser-' + fx);
    for (const sx of [-1.15, 1.15]) cyl(g, .025, .025, .34, M.steel, sx, .22, 0, 8, 'lamp-hanger-' + fx);
  }
  tube(room, [[-14, 8.75, 3.2], [14, 8.75, 3.2]], .065, M.steel, 'ceiling-conduit', 24);
  tube(room, [[-14, 8.45, -6.4], [14, 8.45, -6.4]], .05, M.copper, 'ceiling-conduit-b', 24);

  const bench = group('workbench', root);
  box(bench, 16.2, .34, 6.0, M.bench, 0, Y, 0, 'bench-top');
  box(bench, 16.4, .48, .22, M.dark, 0, Y - .42, 3.0, 'bench-apron-front');
  box(bench, 16.4, .48, .22, M.dark, 0, Y - .42, -3.0, 'bench-apron-back');
  for (const [lx, lz] of [[-7.3, 2.5], [7.3, 2.5], [-7.3, -2.5], [7.3, -2.5]]) {
    box(bench, .46, 2.55, .46, M.steel, lx, 1.28, lz, 'bench-leg-' + lx + '-' + lz);
    box(bench, .58, .08, .58, M.rubber, lx, .04, lz, 'bench-foot-' + lx + '-' + lz);
  }
  for (let i = 0; i < 4; i++) {
    const dx = -5.7 + i * 3.8;
    box(bench, 2.9, .72, .12, M.wood, dx, 2.25, 2.82, 'drawer-' + i);
    cyl(bench, .045, .045, .46, variants[i], dx, 2.25, 2.92, 10, 'drawer-pull-' + i).rotation.z = Math.PI / 2;
  }
  box(bench, 15.6, .12, 5.4, M.dark, 0, .62, 0, 'lower-shelf');

  const coilRig = coil(bench, -.6, Y + 1.82, -.25);
  for (const w of coilRig.windings) { w.material = M.copper.clone(); w.material.emissive = new T.Color(0x6b2f12); w.material.emissiveIntensity = .08; }
  const magnetGroup = magnet(bench, -4.25, Y + 1.82, -.25);
  const meter = galvanometer(bench, 4.25, Y + 1.12, 1.55);
  const sw = knifeSwitch(bench, 2.1, Y + .2, -.95);
  const rheo = rheostat(bench, 5.7, Y + .2, -.95);
  tube(bench, [[-2.08, Y + .38, 1.2], [-2.7, Y + .45, 2.0], [1.0, Y + .45, 2.25], [1.58, Y + .62, -.95]], .045, M.rubber, 'wire-coil-to-switch', 56);
  tube(bench, [[2.62, Y + .62, -.95], [3.7, Y + .5, -.7], [4.0, Y + .6, 1.05]], .045, M.copper, 'wire-switch-to-meter', 48);
  tube(bench, [[5.17, Y + .62, 1.05], [6.1, Y + .5, 1.65], [6.0, Y + .55, -.95]], .045, M.rubber, 'wire-meter-to-rheostat', 56);
  tube(bench, [[4.95, Y + .55, -.95], [4.1, Y + .38, -2.25], [-1.0, Y + .38, -2.35], [-2.08, Y + .38, 1.2]], .045, M.copper, 'wire-return', 72);

  const arrows = [];
  for (let i = 0; i < 9; i++) {
    const a = i * Math.PI * 2 / 9;
    const arrow = new T.Mesh(new T.ConeGeometry(.085, .26, 12), M.teal);
    arrow.position.set(-1.25 + (i % 5) * .5, Y + 1.82 + Math.cos(a) * 1.34, -.25 + Math.sin(a) * 1.34);
    arrow.rotation.z = -Math.PI / 2;
    arrow.castShadow = true;
    bench.add(arrow); arrows.push(arrow);
  }
  const fieldLines = [];
  if (PASS >= 1) {
    for (let i = 0; i < 5; i++) {
      const r = 1.15 + i * .16;
      const pts = [];
      for (let j = 0; j <= 48; j++) { const a = j / 48 * Math.PI * 2; pts.push([Math.cos(a) * 3.4, Y + 1.82 + Math.sin(a) * r, -.25 + Math.sin(a) * .35]); }
      const line = tube(bench, pts, .012, new T.MeshBasicMaterial({ color: 0x4ba7a2, transparent: true, opacity: .16, depthWrite: false }), 'field-line-' + i, 64);
      line.castShadow = false; fieldLines.push(line);
    }
  }

  if (PASS >= 1) {
    box(room, 5.8, 3.5, .12, M.poster, -.8, 6.1, -9.0, 'lenz-poster');
    box(room, 6.05, 3.75, .06, M.wood, -.8, 6.1, -9.08, 'lenz-poster-frame');
    box(room, 2.2, 1.2, .08, M.labelCaution, 5.1, 6.6, -9.0, 'safety-poster');
    box(room, 2.45, 1.42, .05, M.wood, 5.1, 6.6, -9.07, 'safety-frame');
    const cabinet = group('storage-cabinet', room, -10.8, 0, -7.9);
    box(cabinet, 4.0, 3.6, 1.1, M.steel, 0, 1.8, 0, 'cabinet-body');
    for (let i = 0; i < 3; i++) { box(cabinet, 3.7, .08, 1.18, M.dark, 0, .7 + i * 1.15, .03, 'cabinet-shelf-' + i); box(cabinet, 1.75, .92, .04, M.glass, -.93, 1.25 + i * 1.15, .59, 'cabinet-door-' + i); box(cabinet, 1.75, .92, .04, M.glass, .93, 1.25 + i * 1.15, .59, 'cabinet-door-b-' + i); }
    for (let i = 0; i < 8; i++) book(bench, -6.6 + (i % 4) * 1.15, Y + .2 + Math.floor(i / 4) * .28, 1.7, i);
    for (let i = 0; i < 12; i++) {
      const g = tool(bench, 5.9 + (i % 4) * .55, Y + .75, 1.65 + Math.floor(i / 4) * .42, i);
      g.rotation.z = -.18 + (i % 3) * .16;
    }
    for (let i = 0; i < 6; i++) {
      const g = group('stored-apparatus', room, -12.8 + (i % 3) * 1.1, .82 + Math.floor(i / 3) * 1.18, -7.25);
      cyl(g, .28, .32, .55, variants[24 + i], 0, 0, 0, 18, 'stored-cylinder-' + i);
      sph(g, .27, M.steel, 0, .31, 0, 14, 'stored-cap-' + i);
    }
    label('条形磁体', -4.25, Y + 2.9, -.25, 1);
    label('多匝线圈', -.6, Y + 3.65, -.25, 2);
    label('线圈匝数', -.6, Y + 2.75, 1.15, 3);
    label('检流计', 4.25, Y + 2.65, 1.55, 4);
    label('开关与变阻器', 3.9, Y + 1.35, -.95, 5);
    label('闭合回路', -.2, Y + .75, 2.25, 0, 'detail');
    label('机械能 → 电能', 1.0, Y + 2.7, 1.6, 5);
    label('增反减同', -2.0, Y + 3.3, 1.6, 6);
  } else {
    label('条形磁体', -4.25, Y + 2.7, -.25, 1);
    label('多匝线圈', -.6, Y + 3.4, -.25, 2);
    label('检流计', 4.25, Y + 2.5, 1.55, 4);
  }

  if (PASS >= 2) {
    for (let row = 0; row < 3; row++) for (let i = 0; i < 24; i++) {
      bolt(room, .035, .06, variants[i % 24], -13.6 + i * 1.18, 1.0 + row * .42, -8.98, 'wall-rivet-' + row + '-' + i);
    }
    for (let i = 0; i < 18; i++) {
      box(room, .05, .05, 3.8, M.paper, -7.6 + i * .9, .015, 3.7, 'floor-mark-' + i);
    }
    for (let i = 0; i < 14; i++) {
      const x = -13.2 + i * 2.0;
      tube(room, [[x, 8.05, -8.9], [x, 7.65, -8.82], [x + .18, 7.42, -8.78]], .022, M.copper, 'wall-conduit-' + i, 10);
    }
    for (let i = 0; i < 10; i++) {
      const g = group('bench-cable-' + i, bench, -6.8 + i * 1.45, Y + .24, -2.2 + (i % 2) * .4);
      torus(g, .22 + (i % 3) * .06, .025, variants[i % 24], 0, 0, 0, 'cable-loop-' + i).rotation.x = Math.PI / 2;
    }
    for (let i = 0; i < 8; i++) {
      const g = group('meter-accessory-' + i, bench, 3.4 + (i % 4) * .55, Y + .22, -.1 - Math.floor(i / 4) * .55);
      cyl(g, .09, .11, .32, variants[12 + i], 0, .16, 0, 14, 'terminal-cap-' + i);
      torus(g, .13, .022, M.copper, 0, .34, 0, 'terminal-ring-' + i);
    }
    for (let i = 0; i < 8; i++) {
      const panelMat = M.wall.clone();
      panelMat.color.setHSL(.43 + (i % 3) * .012, .06, .78 + (i % 4) * .035);
      box(room, 3.85, 2.15, .035, panelMat, -12.4 + i * 3.55, 2.35 + (i % 2) * 2.75, -9.015, 'wall-panel-' + i);
    }
    for (let i = 0; i < 36; i++) {
      const scratch = box(bench, .22 + K.rnd() * .72, .009, .018, i % 3 === 0 ? M.steel : i % 3 === 1 ? M.dark : M.paper,
        -7.5 + K.rnd() * 15, Y + .18, -2.65 + K.rnd() * 5.3, 'bench-scratch-' + i);
      scratch.rotation.y = (K.rnd() - .5) * .8;
      scratch.castShadow = false;
    }
    for (let i = 0; i < 12; i++) {
      const stain = torus(bench, .12 + K.rnd() * .26, .012, M.dark, -7.2 + K.rnd() * 14.4, Y + .185, -2.5 + K.rnd() * 5.0, 'bench-cup-stain-' + i);
      stain.rotation.x = Math.PI / 2;
      stain.castShadow = false;
    }
    for (let i = 0; i < 24; i++) box(room, .028, 8.2, .028, M.dark, -14 + i * 1.22, 4.45, -9.005, 'wall-panel-seam-' + i);
    for (let i = 0; i < 25; i++) box(room, .032, .012, 26, M.dark, -15 + i * 1.25, .014, -3, 'floor-seam-x-' + i);
    for (let i = 0; i < 20; i++) box(room, 30, .012, .032, M.dark, 0, .015, -15 + i * 1.3, 'floor-seam-z-' + i);
    for (let i = 0; i < 16; i++) box(bench, .028, .009, 5.6, M.steel, -7.5 + i, Y + .186, 0, 'bench-seam-x-' + i);
    for (let i = 0; i < 10; i++) box(bench, 15.8, .009, .028, M.dark, 0, Y + .187, -2.6 + i * .58, 'bench-seam-z-' + i);
  }

  const targets = [
    { target: [-.6, 3.9, -.2], distance: 30, azimuth: .38, polar: 1.12 },
    { target: [-2.6, 4.1, -.2], distance: 17, azimuth: .58, polar: 1.2 },
    { target: [-.6, 4.8, -.2], distance: 15, azimuth: .78, polar: 1.12 },
    { target: [-.4, 4.7, -.2], distance: 13, azimuth: 1.02, polar: 1.08 },
    { target: [3.9, 4.0, .7], distance: 15, azimuth: .42, polar: 1.14 },
    { target: [1.2, 4.1, .3], distance: 20, azimuth: .62, polar: 1.1 },
    { target: [-1.4, 4.2, .2], distance: 23, azimuth: .48, polar: 1.12 }
  ];
  const stageX = [-3.25, -2.8, -1.9, -.8, 2.7, 3.25, -2.2];
  let stage = 0;
  let magnetX = stageX[0];
  return {
    targets,
    setStage(i) {
      stage = Math.max(0, Math.min(targets.length - 1, i));
      magnetX = stageX[stage];
      magnetGroup.position.x = magnetX;
      sw.blade.rotation.z = stage === 0 ? -.45 : 0;
    },
    setCutaway(v) { coilRig.windings.forEach((w, i) => { w.visible = !v || i < 2; }); },
    update(elapsed, dt, state) {
      const values = state.values;
      const result = LESSON.evaluate(values, state.stage, elapsed);
      const current = parseFloat(String((result.metrics.find(m => m[0] === '感应电流 |I|') || ['', '0'])[1]).replace(/[^0-9.\-]/g, '')) || 0;
      const signed = /逆时针/.test(result.metrics.find(m => m[0] === '电流方向')?.[1] || '') ? -Math.abs(current) : Math.abs(current);
      meter.needle.rotation.z += (-signed * 1.35 - meter.needle.rotation.z) * .22;
      magnetGroup.rotation.y = Number(values.pole) < 0 ? Math.PI : 0;
      if (state.playing && Number(values.speed) > 0) {
        magnetX = -4.4 + ((elapsed * (.35 + Number(values.speed) / 100 * 2.1)) % 8.8);
        magnetGroup.position.x = magnetX;
      }
      coilRig.windings.forEach(w => { w.material.emissiveIntensity = .08 + Math.min(.8, Math.abs(current) * .7); });
      arrows.forEach((a, i) => {
        a.visible = Number(values.speed) > 0;
        a.rotation.z = signed < 0 ? Math.PI / 2 : -Math.PI / 2;
        a.position.x = -1.25 + ((i % 5) * .5 + elapsed * .35) % 2.5;
      });
      fieldLines.forEach((line, i) => { line.material.opacity = .1 + Math.min(.22, Math.abs(current) * .15 + i * .015); });
      rheo.slider.position.y = .65 + (1 - (Number(values.resistance) - 2) / 18) * .75;
      void dt; void metric;
    }
  };
};
