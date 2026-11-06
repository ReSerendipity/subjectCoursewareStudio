/* 银镜反应 · 醛基的检验：实验室三维场景。
   签名件是「试管内壁逐帧镀银」——剖开的管壁 + 壁面成核的实例化银粒，
   它的覆盖度与面板读数取同一次 evaluate() 的结果，不另起一套近似（否则画面与数字各说各话）。 */
window.buildScene = function ({ THREE: T, root, label, scene, sun, hemi }) {
  const K = window.createSilverKit(T);
  const { M, group, box, cyl, sph, torus, tube, plate, bolt } = K;
  const { bottle, beaker, testTube, liquid, rack, bath, burner, extinguisher, sink, shelf, crate, clamp, dropper, thermometer, grille, socket, cabinet, gradCylinder, spotPlate, filterBox, notebook, tubeBrush, pipetteRack, balance, trolley, wallPoster } = K;
  const LESSON = window.LESSON;
  const Y = 3.0;                       // 台面高度
  const num = (metrics, name, dft) => { const m = metrics.find(x => x[0] === name); const v = m ? parseFloat(m[1]) : NaN; return Number.isFinite(v) ? v : dft; };

  /* ---------- 房间：墙砖/地坪/顶灯/管线，密度先由最大的平面买单 ---------- */
  const room = group('room', root);
  const floor = plate(room, 46, 34, M.floor, 0, 0.002, -4, -Math.PI / 2, 'lab-floor');
  floor.receiveShadow = true;
  const backWall = box(room, 34, 9.4, .3, M.wall, 0, 4.7, -8.4, 'wall-back');
  const sideWall = box(room, .3, 9.4, 22, M.wall, -14.2, 4.7, 2.4, 'wall-side');
  box(room, 34, .34, .34, M.benchEdge, 0, .17, -8.2, 'baseboard-back');
  box(room, .34, .34, 22, M.benchEdge, -14.05, .17, 2.4, 'baseboard-side');
  /* 加密第二轮：墙裙。实验室下半墙本来就不是白的，这一条同时把"地面—白墙"之间
     那条最空的过渡带换成有砖缝可读的表面。 */
  box(room, 34, 1.55, .06, M.dado, 0, .78, -8.22, 'dado-back');
  box(room, 34, .12, .1, M.wallTrim, 0, 1.6, -8.2, 'dado-trim-back');
  box(room, .06, 1.55, 22, M.dado, -14.02, .78, 2.4, 'dado-side');
  box(room, .1, .12, 22, M.wallTrim, -14.0, 1.6, 2.4, 'dado-trim-side');
  const ceiling = plate(room, 30, 20, M.ceil, 0, 9.4, 0, Math.PI / 2, 'lab-ceiling');
  ceiling.receiveShadow = true;
  for (const fx of [-6.4, 0, 6.4]) {
    const g = group('ceiling-light', room, fx, 8.9, -1.6);
    box(g, 3.1, .16, .5, M.steel, 0, 0, 0, 'lamp-housing-' + fx);
    box(g, 2.8, .06, .34, new T.MeshStandardMaterial({ color: 0xf7fbff, emissive: 0xdfe9f2, emissiveIntensity: .8, roughness: .4 }), 0, -.12, 0, 'lamp-tube');
    for (const s of [-1.2, 1.2]) cyl(g, .03, .03, .42, M.steel, s, .26, 0, 8, 'lamp-rod');
  }
  /* 吊顶那条白带（全景上部 40% 的可见区）原来是纯色：板格贴图之外再补喷淋主管、支头、烟感与安全出口吊牌 */
  tube(room, [[-13, 9.02, 3.4], [13, 9.02, 3.4]], .07, M.steel, 'sprinkler-main', 10);
  tube(room, [[-13, 9.02, -5.6], [13, 9.02, -5.6]], .06, M.steel, 'sprinkler-main-back', 10);
  for (let i = 0; i < 8; i++) {
    const sx = -11.5 + i * 3.3;
    for (const sz of [3.4, -5.6]) {
      cyl(room, .028, .028, .26, M.brass, sx, 8.9, sz, 8, 'sprinkler-drop');
      sph(room, .075, M.steel, sx, 8.74, sz, 8, 'sprinkler-head');
    }
  }
  for (const [dx, dz] of [[-6.4, -1.2], [0, -1.2], [6.4, -1.2], [-3.2, 3.4], [3.2, 3.4]]) cyl(room, .17, .19, .1, M.paper, dx, 9.24, dz, 14, 'smoke-detector');
  const exit = group('exit-sign', room, -12.4, 8.0, 4.6);
  box(exit, 1.5, .62, .08, M.exit, 0, 0, 0, 'exit-panel');
  box(exit, 1.32, .09, .04, M.paper, 0, .14, .06);
  box(exit, .46, .28, .04, M.paper, -.34, -.12, .06);
  box(exit, .1, .34, .04, M.paper, .36, -.1, .06);
  for (const s of [-.6, .6]) cyl(exit, .02, .02, .5, M.steel, s, .35, 0, 8, 'exit-hanger');
  const poster = box(room, 5.6, 3.4, .1, M.poster, -1.2, 6.0, -8.2, 'reaction-poster');
  box(room, 5.9, 3.7, .06, M.wood, -1.2, 6.0, -8.28, 'poster-frame');
  /* 黑板：贴图上有粉笔字与擦痕。原来是纯色盒，画面里读作"悬浮的绿板"。 */
  box(room, 4.2, 2.2, .08, M.board, 6.6, 6.1, -8.24, 'blackboard');
  box(room, 4.5, 2.5, .06, M.wood, 6.6, 6.1, -8.34, 'blackboard-frame');
  box(room, 4.5, .12, .3, M.wood, 6.6, 4.8, -8.08, 'chalk-tray');
  for (let i = 0; i < 5; i++) box(room, .5, .06, .06, M.chalk, 5.35 + i * .5, 4.92, -8.02, 'chalk-' + i);
  box(room, .5, .16, .22, M.rubber, 7.75, 4.94, -8.02, 'board-eraser');
  tube(room, [[-14, 8.2, -6], [-6, 8.2, -6], [-6, 8.2, -8.2]], .09, M.steel, 'conduit-a');
  tube(room, [[-14, 7.9, -5.2], [-2, 7.9, -5.2], [-2, 7.9, -8.2]], .07, M.brass, 'conduit-b');
  for (let i = 0; i < 4; i++) socket(room, -4 + i * 3.2, 3.9, -8.2, 'socket-' + i);
  grille(room, 11.4, 7.4, -8.2, 1.6, 1.0);
  grille(room, -11.8, 7.4, -8.2, 1.6, 1.0);
  for (let i = 0; i < 9; i++) box(room, .16, .16, .04, M.steel, -13.9 + i * .5, 6.4, -6.0, 'wall-clips-' + i);

  /* ---------- 背壁中景（加密第一轮）----------
     全景可见区大约是 x∈[-6,4]、y∈[3.3,9]，这块以前只有两块挂图和一面墙：
     墙柜补上部的实体，挂条补台面到墙柜之间那条 3.3–5.2 的白带。 */
  cabinet(room, -6.3, 6.35, -7.85, 3.2, 2.3, .8);
  cabinet(room, 3.4, 6.35, -7.85, 3.0, 2.3, .8);
  cabinet(room, 12.6, 5.9, -7.85, 3.2, 2.1, .8);
  box(room, 11.2, .14, .14, M.steel, -1.4, 4.62, -8.06, 'instrument-rail');
  for (let i = 0; i < 8; i++) {
    const hx = -6.2 + i * 1.42;
    box(room, .06, .42, .06, M.steel, hx, 4.4, -8.02, 'hanger-' + i);
    const kind = i % 4;
    if (kind === 0) { box(room, .09, .8, .06, M.wood, hx, 3.98, -8.0, 'hanger-tube-clamp-' + i); box(room, .09, .5, .06, M.wood, hx + .13, 4.12, -8.0, 'hanger-tube-clamp-b-' + i); }
    else if (kind === 1) { for (const s of [-1, 1]) box(room, .06, .86, .06, M.steel, hx + s * .06, 3.96, -8.0, 'hanger-tongs-' + i); torus(room, .09, .022, M.steel, hx, 4.34, -8.0); }
    else if (kind === 2) { box(room, .12, .9, .05, M.steel, hx, 3.96, -8.0, 'hanger-spatula-' + i); cyl(room, .1, .1, .04, M.steel, hx, 3.52, -8.0, 12, 'hanger-spatula-spoon-' + i); }
    else { cyl(room, .3, .05, .34, M.glass, hx, 4.06, -8.0, 18, 'hanger-funnel-' + i); cyl(room, .045, .045, .5, M.glass, hx, 3.64, -8.0, 10, 'hanger-funnel-stem-' + i); }
  }
  for (let i = 0; i < 4; i++) box(room, .05, 1.05, 1.5, M.poster, -14.02, 6.2, -3.2 + i * 2.6, 'side-poster-' + i);
  box(room, .5, .7, .12, M.plastic, -8.2, 5.3, -8.06, 'distribution-panel');
  for (let i = 0; i < 6; i++) box(room, .34, .06, .05, M.rubber, -8.2, 5.55 - i * .12, -7.98, 'breaker-' + i);
  cyl(room, .17, .17, .06, M.paper, -8.2, 5.05, -7.98, 14, 'panel-gauge');

  /* ---------- 主实验台 ---------- */
  const bench = group('bench', root, 0, 0, 0);
  box(bench, 15.4, .34, 5.6, M.bench, 0, Y, 0, 'bench-top');
  box(bench, 15.6, .5, .22, M.benchEdge, 0, Y - .4, 2.8, 'bench-apron-front');
  box(bench, 15.6, .5, .22, M.benchEdge, 0, Y - .4, -2.8, 'bench-apron-back');
  box(bench, .22, .5, 5.6, M.benchEdge, -7.7, Y - .4, 0, 'bench-apron-l');
  box(bench, .22, .5, 5.6, M.benchEdge, 7.7, Y - .4, 0, 'bench-apron-r');
  for (const [lx, lz] of [[-6.9, 2.2], [6.9, 2.2], [-6.9, -2.2], [6.9, -2.2]]) {
    box(bench, .5, Y - .6, .5, M.steel, lx, (Y - .6) / 2, lz, 'bench-leg');
    box(bench, .62, .08, .62, M.rubber, lx, .04, lz, 'bench-foot');
  }
  for (let i = 0; i < 3; i++) {
    const dx = -4.4 + i * 4.4;
    box(bench, 3.1, .8, .12, M.wood, dx, Y - .78, 2.62, 'drawer-' + i);
    cyl(bench, .05, .05, .5, M.brass, dx, Y - .78, 2.74, 10, 'drawer-pull-' + i).rotation.z = Math.PI / 2;
    for (const sx of [-1.1, 1.1]) bolt(bench, .035, .05, M.steel, dx + sx, Y - .48, 2.68);
  }
  box(bench, 15.2, .1, 5.2, new T.MeshStandardMaterial({ color: 0x30383c, roughness: .85 }), 0, .5, 0, 'bench-shelf-lower');
  /* 台面下那条横贯画面的暗带也是大平面：下层搁板上放实箱，比让它空着更像一间在用的实验室 */
  box(bench, 14.6, .12, .12, M.steel, 0, .92, -2.3, 'bench-stretcher');
  for (let i = 0; i < 3; i++) crate(bench, -4.6 + i * 4.4, .58, -1.4, 1.6, 1.0, 1.0, M.card);
  for (let i = 0; i < 4; i++) box(bench, .92, .52, .72, M.plastic, 3.2 + (i % 2) * 1.15, .85 + (i > 1 ? .56 : 0), 1.5, 'stored-case-' + i);
  for (let i = 0; i < 5; i++) box(bench, .18, .62, .5, M.wood, -6.9 + i * .26, .88, 1.7, 'stored-board-' + i);

  /* ---------- 水浴锅（左）---------- */
  const gBath = group('station-bath', bench, -4.6, Y + .17, -.2);
  const bt = bath(gBath, 0, 0, 0);
  const th = thermometer(gBath, 1.42, 1.2, .3);
  cyl(gBath, .12, .12, .5, M.glass, -1.5, 1.3, .5, 12, 'bath-sight-glass');
  for (let i = 0; i < 4; i++) box(gBath, .34, .04, .04, M.paper, -1.62 + i * .02, 1.1 + i * .12, .62, 'sight-tick-' + i);
  const bathTube = testTube(gBath, 'tube-in-bath', .0, .82, 0, 2.3, .24, M.tubeGlass);
  const bathLiq = liquid(bathTube.group, .24, .95, M.liquor, .12);
  const steam = [];
  for (let i = 0; i < 12; i++) {
    const s = sph(gBath, .12 + (i % 3) * .05, M.steam, (i % 5 - 2) * .3, 1.9 + i * .16, (i % 4 - 1.5) * .28, 8, 'steam-' + i);
    s.castShadow = false; steam.push({ o: s, phase: i / 12 });
  }

  /* ---------- 试管架与洁净度对照（中）---------- */
  const gRack = group('station-rack', bench, -.4, Y + .17, -1.0);
  const rk = rack(gRack, 0, 0, 0, 6);
  const rackTubes = [];
  for (let i = 0; i < 6; i++) {
    const cx = -1.3 + i * .52;
    const t = testTube(gRack, 'rack-tube-' + i, cx, .95, 0, 2.1, .24);
    rackTubes.push(t);
    if (i !== 2) liquid(t.group, .22, .5 + (i % 3) * .12, i % 2 ? M.agno3 : M.liquor, .1);
  }
  const heroInRack = rackTubes[2];
  const heroFilm = cyl(gRack, .215, .215, 1.15, new T.MeshStandardMaterial({ color: 0xf4f6f8, roughness: .08, metalness: 1, side: T.DoubleSide, transparent: true, opacity: 0 }), -1.3 + 2 * .52, .68, 0, 22, 'silver-film');
  heroFilm.castShadow = false;

  /* ---------- 主角：夹持的剖切试管 + 壁面成核 ---------- */
  const gHero = group('station-hero', bench, 2.3, Y + .17, 1.35);
  const heroClamp = clamp(gHero, 1.05, 0, -.1);
  const hero = testTube(gHero, 'hero-tube', 0, 1.15, 0, 3.0, .42, M.tubeGlass);
  /* 剖切：把靠镜头一侧的壁切成 200° 开口，看得见内壁 */
  hero.shell.geometry.dispose();
  hero.shell.geometry = new T.CylinderGeometry(.42, .42, 3.0, 30, 1, true, 1.1, 4.0);
  const heroLiq = liquid(hero.group, .38, 1.15, M.liquor, .2);
  const heroFilmInner = cyl(hero.group, .375, .375, 1.5, new T.MeshStandardMaterial({ color: 0xf5f7f9, roughness: .06, metalness: 1, side: T.DoubleSide, transparent: true, opacity: 0 }), 0, 1.05, 0, 30, 'hero-inner-film');
  const grainGeo = new T.SphereGeometry(.046, 8, 6);
  const grains = new T.InstancedMesh(grainGeo, M.film, 320);
  grains.name = 'silver-nucleation';
  /* 成核点只能长在管壁里侧：以前这里用 grains.scale 表达"膜在长大"，而 InstancedMesh 的整体缩放
     会连实例位置一起乘——半径 .36 的成核层被推到 .67、高度顶到 4 以上，画面里就是一团糊住全屏的白球。
     现在尺寸写死在每个实例矩阵里，覆盖度改用 count 递增（越靠后的实例越晚出现），机位再也不会被它挡住。 */
  {
    const mtx = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), pos = new T.Vector3();
    for (let i = 0; i < 320; i++) {
      const a = K.rnd() * Math.PI * 2, yy = .34 + K.rnd() * 1.28;
      pos.set(Math.cos(a) * .355, yy, Math.sin(a) * .355);
      sc.setScalar(.62 + K.rnd() * .5);
      mtx.compose(pos, q, sc); grains.setMatrixAt(i, mtx);
    }
    grains.instanceMatrix.needsUpdate = true;
  }
  grains.frustumCulled = false; grains.count = 0;
  hero.group.add(grains);
  const granuleGeo = new T.SphereGeometry(.074, 8, 6);
  const granules = new T.InstancedMesh(granuleGeo, M.granule, 220);
  granules.name = 'black-granules';
  {
    const mtx = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), pos = new T.Vector3();
    for (let i = 0; i < 220; i++) {
      const a = K.rnd() * Math.PI * 2, rr = .2 + K.rnd() * .11;
      pos.set(Math.cos(a) * rr, .3 + K.rnd() * 1.4, Math.sin(a) * rr);
      sc.setScalar(.55 + K.rnd() * .55);
      mtx.compose(pos, q, sc); granules.setMatrixAt(i, mtx);
    }
    granules.instanceMatrix.needsUpdate = true;
  }
  granules.frustumCulled = false; granules.count = 0;
  const dirtyTube = testTube(gHero, 'dirty-tube', 1.9, 1.15, .5, 2.6, .34, M.tubeGlass);
  dirtyTube.group.add(granules);
  liquid(dirtyTube.group, .3, .9, new T.MeshPhysicalMaterial({ color: 0x2a2622, roughness: .5, transparent: true, opacity: .85 }), .18);
  const overheatFilm = cyl(gHero, .36, .36, 1.3, new T.MeshStandardMaterial({ color: 0x6b6d70, roughness: .78, metalness: .7, transparent: true, opacity: 0 }), 3.6, 1.2, .1, 24, 'overheat-tube-film');
  const overheat = testTube(gHero, 'overheat-tube', 3.6, 1.15, .1, 2.5, .34, M.tubeGlass);
  liquid(overheat.group, .3, .8, M.liquor, .16);
  for (let i = 0; i < 9; i++) box(gHero, .16, .1, .02, M.granule, 3.6 + Math.cos(i) * .3, .8 + i * .16, .1 + Math.sin(i) * .3, 'overheat-patch-' + i);

  /* ---------- 试剂台（右）---------- */
  const gReag = group('station-reagent', bench, 5.3, Y + .17, -1.5);
  bottle(gReag, M.amber, 'ag', 0, 0, 0, 1.5, .38);
  bottle(gReag, M.glass, 'nh3', .95, 0, .1, 1.4, .36);
  bottle(gReag, M.glass, 'naoh', 1.9, 0, -.05, 1.55, .4);
  bottle(gReag, M.amber, 'ald', 2.8, 0, .12, 1.25, .32);
  dropper(gReag, .5, 1.9, .5);
  dropper(gReag, 1.45, .02, .55, M.rubber);
  const naohBeaker = beaker(gReag, -1.1, 0, .9, .55, .95);
  liquid(naohBeaker, .52, .55, M.water, .04);
  for (let i = 0; i < 7; i++) sph(gReag, .05, M.granule, -1.1 + (i % 3 - 1) * .16, .1 + (i % 2) * .06, .9 + (i % 4 - 1.5) * .12, 8, 'precipitate-' + i);
  cyl(gReag, .06, .06, 1.5, M.glass, -.35, .75, 1.5, 10, 'glass-rod').rotation.z = .32;
  bottle(gReag, M.plastic, 'bath', 3.6, 0, .8, 1.15, .34);

  /* ---------- 废液与洗涤（台前右）---------- */
  const gWaste = group('station-waste', bench, 5.9, Y + .17, 1.5);
  const wasteBeaker = beaker(gWaste, 0, 0, 0, .68, 1.1, M.glass);
  liquid(wasteBeaker, .64, .6, new T.MeshPhysicalMaterial({ color: 0x9aa2a8, roughness: .3, metalness: .5, transparent: true, opacity: .8 }), .05);
  box(gWaste, .8, .5, .03, M.labWaste, 0, .58, .7, 'waste-label');
  beaker(gWaste, 1.4, 0, .2, .45, .7);
  cyl(gWaste, .3, .32, .9, M.glass, 2.1, .45, -.1, 18, 'wash-bottle');
  sph(gWaste, .17, M.plastic, 2.1, 1.02, -.1, 12);
  tube(gWaste, [[2.1, 1.15, -.1], [2.1, 1.5, -.1], [2.35, 1.62, -.1]], .03, M.plastic, 'wash-nozzle');
  const tongs = group('crucible-tongs', gWaste, -1.15, .1, .35);
  box(tongs, .08, .1, 1.4, M.steel, 0, 0, 0, 'tongs-arm-a');
  box(tongs, .08, .1, 1.4, M.steel, .14, .06, 0, 'tongs-arm-b');
  torus(tongs, .1, .03, M.steel, .07, .03, .7);

  /* ---------- 直火对照与安全件 ---------- */
  const gSafety = group('station-safety', bench, 2.4, Y + .17, 2.1);
  const lamp = burner(gSafety, 0, 0, 0);
  box(gSafety, 1.15, .8, .05, M.labDanger, .0, 1.6, -1.0, 'no-open-flame-sign');
  cyl(gSafety, .5, .55, .12, M.ceramic, 1.5, .06, .3, 22, 'ceramic-trivet');
  for (let i = 0; i < 12; i++) box(gSafety, .1, .04, .1, M.ceramic, 1.5 + Math.cos(i * .52) * .4, .13, .3 + Math.sin(i * .52) * .4, 'trivet-hole-' + i);
  const ext = extinguisher(root, -11.2, 0, -6.2);
  void ext;

  /* ---------- 后场：水槽、货架与工业应用展示 ---------- */
  const gSink = group('sink-station', root, 8.4, 0, -6.2);
  box(gSink, 4.4, .9, 2.0, M.bench, 0, .45, 0, 'sink-counter');
  sink(gSink, 0, .9, 0);
  const gShelf = group('storage-shelf', root, -8.8, 0, -6.4);
  const sh = shelf(gShelf, 0, 0, 0, 6.2);
  for (let i = 0; i < 5; i++) bottle(gShelf, i % 2 ? M.amber : M.glass, ['ag', 'nh3', 'naoh', 'ald', 'bath'][i], -2.4 + i * 1.1, 1.35, .05, 1.2 + (i % 3) * .18, .3);
  for (let i = 0; i < 4; i++) crate(gShelf, -2.2 + i * 1.5, 2.6, .1, .9, .55, .55);
  for (let i = 0; i < 6; i++) cyl(gShelf, .18, .2, .3, M.ceramic, -2.6 + i * 1.0, .2, 1.0, 14, 'crucible-' + i);
  beaker(gShelf, 2.4, 1.35, -.2, .4, .7);
  const mirrorDemo = group('industrial-mirror', gWaste, 1.9, 0, -.9);
  sph(mirrorDemo, .52, new T.MeshStandardMaterial({ color: 0xf2f4f6, roughness: .04, metalness: 1 }), 0, .5, 0, 22, 'flask-inner-mirror');
  cyl(mirrorDemo, .16, .16, .5, M.glass, 0, 1.1, 0, 16, 'flask-neck');
  const thermos = group('vacuum-flask', gWaste, 2.9, 0, -.9);
  cyl(thermos, .42, .42, 1.5, new T.MeshStandardMaterial({ color: 0xeef1f3, roughness: .1, metalness: .95 }), 0, .75, 0, 24, 'flask-body');
  cyl(thermos, .3, .3, .18, M.plastic, 0, 1.56, 0, 20, 'flask-cap');
  torus(thermos, .42, .04, M.brass, 0, .12, 0);
  const stool = group('stool', root, 4.2, 0, 3.4);
  cyl(stool, .45, .45, .1, M.wood, 0, .95, 0, 20, 'stool-top');
  for (let i = 0; i < 4; i++) { const a = i * 1.57; box(stool, .1, .95, .1, M.steel, Math.cos(a) * .32, .48, Math.sin(a) * .32, 'stool-leg'); }
  trolley(root, -10.4, 0, 1.4, .62);
  const binA = group('waste-bin', root, 10.4, 0, 2.2);
  cyl(binA, .44, .38, 1.05, M.plastic, 0, .53, 0, 18, 'bin-body');
  torus(binA, .45, .05, M.rubber, 0, 1.06, 0);
  box(binA, .52, .34, .03, M.labWaste, 0, .64, .4, 'bin-label');
  cyl(binA, .3, .3, .07, M.card, 0, 1.12, 0, 14, 'bin-lid');
  box(root, 2.6, 1.4, .12, M.paper, -12.2, 5.2, 4.6, 'safety-board');
  for (let i = 0; i < 6; i++) box(root, 2.2, .08, .02, M.granule, -12.2, 5.75 - i * .2, 4.52, 'board-line-' + i);

  /* ---------- 台面中景小件（加密第一轮）----------
     这些不是凑数的摆件：量筒刻度、点滴板凹孔、滤纸盒、记录本线条是画面中景
     能"数得出东西"的最小单位，缺了它们，台面就只是一块深灰板。 */
  balance(bench, -6.6, Y + .17, 1.7);
  for (let i = 0; i < 3; i++) gradCylinder(bench, -2.75 + i * .46, Y + .17, 1.62, .9 + i * .2, .15);
  spotPlate(bench, 3.35, Y + .17, -2.25);
  filterBox(bench, 4.35, Y + .17, -2.35);
  notebook(bench, .75, Y + .17, 2.3, .18);
  pipetteRack(bench, 6.8, Y + .17, -2.4);
  tubeBrush(bench, 7.05, Y + .17, 1.9, .5);
  for (let i = 0; i < 4; i++) cyl(bench, .23, .23, .035, M.glass, -5.5 + (i % 2) * .3, Y + .19 + i * .04, 2.2, 16, 'watch-glass-' + i);
  for (let i = 0; i < 3; i++) { box(bench, .1, .06, .9, M.wood, -3.9 + i * .36, Y + .2, 2.35, 'spatula-' + i); cyl(bench, .11, .11, .03, M.steel, -3.9 + i * .36, Y + .19, 1.95, 12, 'spatula-spoon-' + i); }
  box(bench, .62, .3, .34, M.card, 1.7, Y + .32, -2.35, 'tip-box');
  for (let i = 0; i < 5; i++) box(bench, .5, .03, .26, M.paper, 1.66, Y + .48 + i * .022, -2.35, 'tip-sheet-' + i);
  for (let i = 0; i < 3; i++) { const a = i * 2.1; cyl(bench, .035, .035, 1.0, M.steel, 2.4 + Math.cos(a) * .34, Y + .67, 2.1 + Math.sin(a) * .34, 8, 'tripod-leg-' + i); }
  torus(bench, .42, .035, M.steel, 2.4, Y + 1.16, 2.1);
  cyl(bench, .4, .4, .03, M.ceramic, 2.4, Y + 1.2, 2.1, 18, 'wire-gauze');

  /* ---------- 讲解标签：全景只给 8 个非 detail 标签（共享 app 在全景会显示全部非 detail），
     每段的专有名走 detail 变体，只在所属段出现 ---------- */
  label('水浴锅 60–70 ℃', -4.6, Y + 2.6, -.2, 0);
  label('试管架', -.4, Y + 3.2, -1.0, 0);
  label('主角试管（剖开）', 2.3, Y + 4.5, 1.35, 0);
  label('试剂台', 5.3, Y + 2.2, -1.5, 0);
  label('含银废液', 5.9, Y + 1.6, 1.5, 0);
  label('反应挂图', -1.2, 7.4, -8.2, 0);
  label('酒精灯（禁直火）', 2.4, Y + 1.6, 2.1, 0);
  label('洗涤槽与试剂架', 8.4, 2.6, -6.2, 0);

  label('2% 硝酸银', 5.3, Y + 1.9, -1.5, 1, 'detail');
  label('稀氨水：滴到恰好溶解', 6.25, Y + 1.8, -1.4, 1, 'detail');
  label('棕色沉淀刚出现', 4.2, Y + 1.4, -.55, 1, 'detail');
  label('壁面洁净 → 连片银膜', 2.3, Y + 4.2, 1.35, 2, 'detail');
  label('壁面有油污 → 黑色颗粒', 4.2, Y + 3.0, 1.85, 2, 'detail');
  label('热 NaOH 液洗壁', 4.2, Y + 1.2, -1.4, 2, 'detail');
  label('水浴温度', -3.2, Y + 3.1, .3, 3, 'detail');
  label('加热盘管', -4.6, Y + .7, -.2, 3, 'detail');
  label('蒸汽（超温的表征）', -4.6, Y + 3.6, -.2, 3, 'detail');
  label('局部过热 → 粗颗粒', 5.9, Y + 3.0, 1.45, 3, 'detail');
  label('醛基给出 2 个电子', 2.3, Y + 4.6, 1.35, 4, 'detail');
  label('n(Ag) = 2n(CH₃CHO)', 5.3, Y + 2.6, -1.5, 4, 'detail');
  label('限量试剂决定析出量', 0.2, Y + 3.4, -.6, 4, 'detail');
  label('合格镜面', 2.3, Y + 4.0, 1.35, 5, 'detail');
  label('壁面不洁的对照管', 4.2, Y + 3.2, 1.85, 5, 'detail');
  label('直火过热的对照管', 5.9, Y + 3.0, 1.45, 5, 'detail');
  label('现配现用', 5.9, Y + 1.8, 1.5, 6, 'detail');
  label('含银废液回收桶', 5.9, Y + 2.4, 1.5, 6, 'detail');
  label('工业镀银瓶胆', 7.7, 4.5, .55, 6, 'detail');
  label('真空保温瓶（镀银夹层）', 8.7, 4.6, .4, 6, 'detail');

  /* ---------- 段可见性：哪些台子在哪段出现，写成表而不是散在 if 里 ---------- */
  const groups = { gBath, gRack, gHero, gReag, gWaste, gSafety, gSink, gShelf };
  const show = {
    gBath: [0, 1, 2, 3, 4, 5], gRack: [0, 1, 2, 4, 5], gHero: [0, 1, 2, 3, 4, 5, 6],
    gReag: [0, 1, 2, 4, 5, 6], gWaste: [0, 1, 2, 6], gSafety: [0, 2, 3, 5, 6],
    gSink: [0, 1, 6], gShelf: [0, 6]
  };
  let cur = -1;
  /* 对照台上那块"合格镜面"小镜片：先建好，靠 visible 控制出现，不在 update 里造物体 */
  const mirrorPlate = box(gHero, 1.7, .06, .55, new T.MeshStandardMaterial({ color: 0xf6f8fa, roughness: .05, metalness: 1 }), .2, 4.2, .3, 'demo-mirror-plate');
  mirrorPlate.visible = false;
  const api = {
    targets: [
      /* 机位不是"好看就行"：标签的投影在共享 app 里要落在视口内才算可见（positionLabels 会剔掉
         出框与压在报头下的），所以每段机位都对着该段标签的质心，并按 fov 43 反推够装下的距离。 */
      { target: [2.0, 5.8, -1.2], distance: 19.6, azimuth: .02, polar: 1.42 },
      { target: [5.25, 4.7, -1.15], distance: 6.4, azimuth: -.32, polar: 1.32 },
      { target: [3.55, 5.8, -.1], distance: 6.8, azimuth: -.5, polar: 1.34 },
      { target: [-4.1, 5.5, -.03], distance: 7.4, azimuth: .26, polar: 1.3 },
      { target: [2.6, 6.5, -.25], distance: 7.8, azimuth: -.12, polar: 1.3 },
      { target: [4.1, 6.4, 1.55], distance: 6.8, azimuth: -.62, polar: 1.36 },
      { target: [6.9, 4.6, .9], distance: 6.6, azimuth: .38, polar: 1.36 }
    ],
    setStage(i) {
      if (i === cur) return;
      cur = i;
      /* 一台器材在哪段出现，写成数据（show 表）而不是层层 if：
         上一版这里的规则互相覆盖，第 6 段既留了水浴又藏了试剂台，画面里少了废液回收那一半 */
      for (const gid of Object.keys(groups)) groups[gid].visible = (show[gid] || []).includes(i);
      dirtyTube.group.visible = i === 2 || i === 5;
      overheat.group.visible = i === 3 || i === 5;
      heroInRack.group.visible = true;
      poster.visible = i === 0 || i === 4 || i === 6;
      lamp.visible = i !== 1;
    },
    update(elapsed, dt, st) {
      const v = (st && st.values) || {};
      const stage = (st && st.stage) || 0;
      const playing = st ? st.playing !== false : true;
      const r = LESSON.evaluate(v, stage);
      const filmPct = num(r.metrics, '银镜成膜率', 0) / 100;
      const darkPct = num(r.metrics, '黑沉比例', 0) / 100;
      const reduce = num(r.metrics, 'Ag⁺ 还原率', 0) / 100;
      const temp = Number.isFinite(v.temp) ? v.temp : 65;
      /* 壁面银膜：覆盖度与粗糙度一起走，成膜率越高越亮越连片 */
      heroFilm.material.opacity = Math.min(.96, filmPct);
      heroFilmInner.material.opacity = Math.min(.96, filmPct);
      heroFilm.visible = heroFilmInner.visible = filmPct > .02;
      grains.count = Math.round(320 * Math.min(1, filmPct * 1.06));
      grains.visible = filmPct > .02;
      granules.count = Math.round(220 * Math.min(1, darkPct * 1.06));
      granules.visible = darkPct > .02;
      M.film.roughness = .16 * (1 - filmPct) + .04;
      bathLiq.scale.y = .4 + reduce * 1.3;
      heroLiq.scale.y = .55 + Math.min(1, (v.aldehyde || 0) / 40) * .8;
      /* 温度计、加热盘与搅拌子随温度与播放态变化 */
      th.mer.scale.y = .35 + Math.max(0, Math.min(1, (temp - 20) / 80)) * 1.4;
      bt.coil.material.emissiveIntensity = temp > 45 ? .5 + Math.min(1.6, (temp - 45) / 26) : .05;
      bt.coil.visible = temp > 30;
      if (playing) bt.stir.rotation.y += dt * 4.2;
      bt.knob.rotation.z = (temp - 20) / 80 * 3.4;
      bt.led.material.emissiveIntensity = playing ? 1.1 + Math.sin(elapsed * 4) * .5 : .2;
      for (const s of steam) {
        const on = temp > 52 ? 1 : 0;
        const tphase = ((elapsed * .34 + s.phase) % 1);
        s.o.position.y = 1.8 + tphase * 2.1;
        s.o.material.opacity = on * .17 * (1 - tphase);
        s.o.visible = on > 0 && tphase < .96;
        s.o.scale.setScalar(.7 + tphase * 1.5);
      }
      /* 失败形态对照：脏管与过热管各自的膜/颗粒。
         这里以前写的是 overheat.group.children[0]，那是试管玻璃壳——它用的是共享的 M.glass，
         一行赋值把全场所有玻璃的透明度都改了，整个画面因此发奶白。 */
      overheatFilm.material.opacity = Math.min(.9, .2 + reduce * .55);
      overheatFilm.visible = reduce > .02;
      /* 失败对照台上那块小镜片：只在第 6 段亮出来，作为"合格"的参照 */
      mirrorPlate.visible = stage === 5;
      void scene; void sun; void hemi;
    }
  };
  api.setStage(0);
  return api;
};
