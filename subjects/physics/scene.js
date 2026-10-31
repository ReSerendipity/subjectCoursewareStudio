(function () {
  'use strict';
  window.buildScene = function (ctx) {
    const K = window.PhysicsKit.create(ctx);
    const { T, root, M } = K;
    const S_COIL = 0.12;
    const COIL_Y = 0.54;
    const HALF_W = 0.123;
    const HALF_H = 0.244;
    const GAP_X = 0.256;
    const TAU = Math.PI * 2;

    if (ctx.scene) {
      ctx.scene.fog = new T.Fog(0x081016, 4.2, 16);
      ctx.scene.background = new T.Color(0x081016);
    }

    let ambient = 0, lastShadow = 0, flowHead = 0, lastValuesSig = '';
    let lastValues = { rpm: 45, field: .8, turns: 100, resistance: 30 };
    const state = { phase: 0, simTime: 0, pendingFreeze: false, frozenZero: false, stage: 0 };

    function beam(parent, a, b, r, mat, seg = 14) {
      const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A);
      const o = K.mesh(parent, new T.CylinderGeometry(r, r, d.length(), seg, 1), mat);
      o.position.copy(A).add(B).multiplyScalar(.5);
      o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
      return o;
    }
    function letterPlate(parent, letter, x, y, z, color) {
      const tex = K.dynamicPlate(128, 128, (g, w, h) => {
        g.fillStyle = color; g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
        g.fillStyle = '#f7f2e8'; g.font = 'bold 88px "Microsoft YaHei", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(letter, w / 2, h / 2 + 4);
      });
      const m = new T.Mesh(new T.PlaneGeometry(.075, .075), new T.MeshPhysicalMaterial({ map: tex.texture, roughness: .5, metalness: .35 }));
      m.position.set(x, y, z); parent.add(m); return m;
    }

    // ---------- room ----------
    const room = new T.Group(); room.name = 'lab-environment'; root.add(room);
    const floor = new T.Mesh(new T.PlaneGeometry(14, 14), M.concrete);
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.9; floor.receiveShadow = true; room.add(floor);
    K.rbox(room, M.wall, 4.6, 3.0, 0.12, .01, 0, 0.6, -1.62);
    for (let x = -2.2; x <= 2.2; x += .55) {
      K.box(room, M.steelDark, .022, 3.0, .06, x, .6, -1.545);
      for (let y = -0.72; y <= 1.95; y += .34) K.sphere(room, M.steel, .011, x, y, -1.52, 10);
    }
    K.box(room, M.steelDark, 4.6, .05, .09, 0, -0.34, -1.55);
    K.box(room, M.steelDark, 4.6, .04, .08, 0, 1.52, -1.56);

    // pegboard + hand tools
    K.rbox(room, M.pegboard, .86, .63, .022, .012, -.86, 1.22, -1.545);
    K.box(room, M.steelDark, .9, .03, .04, -.86, 1.55, -1.53);
    K.box(room, M.steelDark, .9, .03, .04, -.86, .89, -1.53);
    for (const x of [-1.24, -.48]) K.box(room, M.steelDark, .03, .63, .04, x, 1.22, -1.53);
    const tool = new T.Group(); room.add(tool);
    // wrench
    K.box(tool, M.tool, .022, .24, .012, -1.09, 1.28, -1.505);
    K.ring(tool, M.tool, .032, .009, -1.09, 1.41, -1.505, 'z', Math.PI * 2, 24);
    K.box(tool, M.tool, .045, .04, .012, -1.09, 1.15, -1.505);
    // screwdriver
    K.cyl(tool, M.tool, .008, .008, .20, -.88, 1.30, -1.505, 12);
    K.cyl(tool, M.plastic, .016, .019, .075, -.88, 1.435, -1.505, 16);
    // hammer
    K.cyl(tool, M.woodDark, .011, .013, .28, -.66, 1.26, -1.505, 12);
    K.rbox(tool, M.tool, .10, .035, .035, .008, -.66, 1.40, -1.505);
    for (const x of [-1.09, -.88, -.66]) K.cyl(room, M.steelDark, .008, .008, .05, x, 1.50, -1.53, 10).rotation.x = Math.PI / 2;

    // wall box + conduit
    K.rbox(room, M.steelDark, .30, .38, .11, .012, .95, 1.24, -1.53);
    K.rbox(room, M.steelDark, .27, .34, .012, .008, .95, 1.24, -1.47);
    K.box(room, M.blackOxide, .02, .09, .02, 1.06, 1.10, -1.455);
    K.cyl(room, M.rubber, .014, .014, .05, 1.06, 1.07, -1.46, 12);
    K.box(room, M.paperLabel, .09, .045, .003, .85, 1.36, -1.452);
    K.cyl(room, M.steelDark, .019, .019, 1.20, 1.13, .62, -1.55, 12);
    const conduitElbow = K.ring(room, M.steelDark, .05, .018, 1.13, 1.24, -1.50, 'x', Math.PI / 2, 20);
    conduitElbow.rotation.z = Math.PI / 2;
    const feed = K.curveTube(room, M.rubber, [[1.13, .12, -1.53], [1.30, .04, -1.35], [1.42, .01, -1.05], [1.40, .005, -.72]], .012, false, 80, 8);
    feed.castShadow = true;

    // spool shelf
    K.box(room, M.woodDark, .74, .035, .28, -1.40, .74, -1.22);
    for (const x of [-1.73, -1.07]) { K.box(room, M.steelDark, .03, .22, .03, x, .64, -1.25); K.box(room, M.steelDark, .16, .025, .03, x < -1.4 ? x + .07 : x - .07, .53, -1.25, 0); }
    for (let i = 0; i < 3; i++) {
      const sp = new T.Group(); sp.position.set(-1.62 + i * .17, .80, -1.22); room.add(sp);
      K.cyl(sp, M.woodDark, .045, .045, .055, 0, 0, 0, 20);
      K.ring(sp, i === 1 ? M.copper : M.brassAged, .058, .021, 0, 0, 0, 'y', Math.PI * 2, 40);
      K.cyl(sp, M.steel, .05, .05, .008, 0, .028, 0, 24);
    }
    K.rbox(room, M.woodDark, .20, .12, .16, .012, -1.43, .82, -1.22);
    K.box(room, M.paperLabel, .10, .045, .002, -1.43, .83, -1.13);

    // machinist lamp (kept out of the inspection frame, warm accent only)
    const lamp = new T.Group(); room.add(lamp);
    K.box(lamp, M.steelDark, .18, .035, .12, -1.20, .025, -.50);
    K.box(lamp, M.steelDark, .05, .18, .10, -1.26, .12, -.50);
    K.cyl(lamp, M.steelDark, .02, .024, .58, -1.20, .32, -.50, 14);
    K.sphere(lamp, M.brassAged, .032, -1.20, .61, -.50, 16);
    beam(lamp, [-1.20, .61, -.50], [-.98, .84, -.42], .016, M.steelDark, 12);
    K.sphere(lamp, M.brassAged, .028, -.98, .84, -.42, 16);
    beam(lamp, [-.98, .84, -.42], [-.94, .98, -.52], .014, M.steelDark, 12);
    const shade = new T.Group(); shade.position.set(-.92, .985, -.50); shade.rotation.z = .68; shade.rotation.x = -.20; lamp.add(shade);
    const shadeOuter = new T.Mesh(new T.ConeGeometry(.118, .13, 36, 1, true), M.lampGreen);
    shadeOuter.position.y = .035; shade.add(shadeOuter);
    const shadeInner = new T.Mesh(new T.ConeGeometry(.110, .123, 36, 1, true), M.lampInner);
    shadeInner.position.y = .033; shade.add(shadeInner);
    const lampFace = new T.Mesh(new T.CircleGeometry(.106, 36), new T.MeshBasicMaterial({ color: 0xffd49a, transparent: true, opacity: .05, side: T.DoubleSide }));
    lampFace.rotation.x = -Math.PI / 2; lampFace.position.y = -.028; shade.add(lampFace);
    K.sphere(shade, M.lampBulb, .021, 0, .018, 0, 12);
    const lampLight = new T.PointLight(0xffc182, 1.45, 3.0, 2); lampLight.position.set(-.82, .88, -.22); lamp.add(lampLight);
    K.curveTube(room, M.rubber, [[-1.20, .03, -.46], [-1.40, .02, -.28], [-1.52, .015, -.05]], .01, false, 40, 6);

    // inspection + rim lights (the machine sits in a dark booth)
    if (ctx.scene) {
      const rim = new T.DirectionalLight(0xbfe2f2, .62); rim.position.set(2.8, 2.2, -2.4); ctx.scene.add(rim);
      const bounce = new T.DirectionalLight(0xffd6ac, .42); bounce.position.set(-1.6, .7, 2.2); ctx.scene.add(bounce);
    }
    const inspectLight = new T.PointLight(0xffe2c2, 1.85, 1.9, 2); inspectLight.position.set(.30, .37, .50); root.add(inspectLight);
    const lowBounce = new T.PointLight(0xffc891, .40, 2.8, 2); lowBounce.position.set(0, .22, 1.15); root.add(lowBounce);

    // ---------- bench ----------
    const bench = new T.Group(); bench.name = 'bench'; root.add(bench);
    K.rbox(bench, M.wood, 2.42, .06, 1.20, .018, 0, -.03, 0);
    K.rbox(bench, M.brassAged, 2.42, .008, .012, .004, 0, -.002, .606);
    K.rbox(bench, M.steelDark, 2.42, .012, .012, .004, 0, -.058, .606);
    for (const x of [-1.08, 1.08]) for (const z of [-.47, .47]) {
      K.box(bench, M.steelDark, .056, .84, .056, x, -.48, z);
      K.cyl(bench, M.rubber, .042, .042, .014, x, -.898, z, 16);
      K.box(bench, M.steelDark, .07, .02, .07, x, -.06, z);
      K.bolt(bench, M.chrome, .012, .008, x, -.052, z, 'y');
    }
    for (const z of [-.47, .47]) beam(bench, [-1.08, -.48, z], [1.08, -.48, z], .018, M.steelDark, 10);
    for (const x of [-1.08, 1.08]) beam(bench, [x, -.48, -.47], [x, -.48, .47], .018, M.steelDark, 10);
    K.box(bench, M.woodDark, 2.10, .04, .92, 0, -.63, 0);
    for (const x of [-1.08, 1.08]) K.box(bench, M.steelDark, .03, .06, .92, x, -.60, 0);
    // lower shelf props
    K.rbox(bench, M.steelDark, .46, .24, .26, .012, -.55, -.73, .18);
    K.box(bench, M.steel, .48, .022, .27, -.55, -.60, .18);
    K.box(bench, M.chrome, .06, .03, .012, -.55, -.66, .315);
    K.ring(bench, M.rubber, .185, .028, .52, -.77, .22, 'x', Math.PI * 2, 48);
    K.cyl(bench, M.woodDark, .05, .05, .07, .52, -.77, .22, 20);
    K.rbox(bench, M.woodDark, .34, .26, .30, .012, .92, -.73, -.20);
    K.box(bench, M.paperLabel, .14, .06, .002, .92, -.70, -.045);
    // bench nameplate
    const benchPlate = K.dynamicPlate(512, 96, (g, w, h) => {
      g.fillStyle = '#1e2a2e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b9c3bf'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = '#cfdbd4'; g.font = 'bold 34px "Microsoft YaHei", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('电磁感应实验台 · AC GENERATOR BENCH', w / 2, h / 2);
    });
    const bp = new T.Mesh(new T.PlaneGeometry(.58, .055), new T.MeshBasicMaterial({ map: benchPlate.texture, roughness: .6 }));
    bp.position.set(-.52, -.045, .607); bench.add(bp);

    // dust motes
    const DUST = 120, dustPos = new Float32Array(DUST * 3), dustBase = [];
    for (let i = 0; i < DUST; i++) {
      const x = (K.rnd() - .5) * 2.4, y = .15 + K.rnd() * 1.7, z = -.75 + K.rnd() * 1.35;
      dustBase.push({ x, y, z, p: K.rnd() * TAU, s: .3 + K.rnd() * .7 });
      dustPos[i * 3] = x; dustPos[i * 3 + 1] = y; dustPos[i * 3 + 2] = z;
    }
    const dustGeo = new T.BufferGeometry(); dustGeo.setAttribute('position', new T.BufferAttribute(dustPos, 3));
    const dust = new T.Points(dustGeo, M.dust); dust.frustumCulled = false; root.add(dust);

    // ---------- generator ----------
    const gen = new T.Group(); gen.name = 'physics-generator'; gen.position.set(0, 0, 0); root.add(gen);

    // base
    K.rbox(gen, M.poleBody, .82, .052, .48, .012, 0, .026, 0);
    for (const x of [-.31, .31]) for (const z of [-.17, .17]) K.cyl(gen, M.rubber, .028, .028, .012, x, .006, z, 14);
    K.rbox(gen, M.steelDark, .72, .026, .40, .008, 0, .064, 0);
    K.rbox(gen, M.poleBody, .34, .034, .30, .01, 0, .093, 0);
    for (const x of [-.30, -.18, .18, .30]) for (const z of [-.16, .16]) K.bolt(gen, M.chrome, .013, .008, x, .079, z, 'y');
    for (const x of [-.30, .30]) K.bolt(gen, M.chrome, .015, .009, x, .053, .19, 'z');
    // dynamic brass nameplate on the front
    const namePlate = K.dynamicPlate(960, 240, (g, w, h, data) => drawNamePlate(g, w, h, data));
    K.plateMesh(gen, namePlate.texture, .32, .08, .004, .006, 0, .040, .242);
    // pedestals
    for (const x of [-.345, .345]) {
      K.rbox(gen, M.poleBody, .24, .17, .34, .018, x, .16, 0);
      K.rbox(gen, M.steelDark, .20, .022, .30, .01, x, .255, 0);
      for (const z of [-.12, .12]) K.bolt(gen, M.chrome, .012, .008, x, .272, z, 'y');
      K.box(gen, M.steelDark, .012, .12, .22, x + (x < 0 ? -.115 : .115), .15, 0);
    }

    // magnetic poles
    const poleN = new T.Group(); poleN.name = 'pole-north'; gen.add(poleN);
    const poleS = new T.Group(); poleS.name = 'pole-south'; gen.add(poleS);
    function buildPole(g, sign) {
      K.rbox(g, M.poleBody, .19, .56, .40, .02, sign * .348, .545, 0);
      K.rbox(g, M.poleFace, .016, .52, .35, .01, sign * .263, .545, 0);
      for (const y of [.315, .775]) for (const z of [-.135, .135]) K.bolt(g, M.chrome, .009, .007, sign * .267, y, z, 'x');
      // cast service panel, outer cooling ribs and top cap
      K.rbox(g, M.polePanel, .145, .47, .008, .008, sign * .348, .545, .204);
      for (const y of [.345, .745]) for (const dx of [-.052, .052]) K.bolt(g, M.chrome, .0065, .006, sign * .348 + dx, y, .209, 'z');
      for (const y of [.40, .545, .69]) K.box(g, M.poleBody, .012, .022, .30, sign * .448, y, 0);
      K.rbox(g, M.poleBody, .19, .012, .36, .006, sign * .348, .831, 0);
      for (const z of [-.12, .12]) K.bolt(g, M.chrome, .008, .006, sign * .348, .838, z, 'y');
      K.rbox(g, M.brassAged, .105, .032, .003, .004, sign * .348, .63, .210);
      letterPlate(g, sign < 0 ? 'N' : 'S', sign * .348, .735, .212, sign < 0 ? '#a63f33' : '#356b9e');
    }
    buildPole(poleN, -1); buildPole(poleS, 1);
    const southSwaps = [];
    poleS.traverse(o => { if (o.isMesh) southSwaps.push({ mesh: o, material: o.material }); });

    // rear yoke / frame (darker cast web + bolted end covers)
    K.rbox(gen, M.yokeBody, .94, .46, .12, .02, 0, .53, -.305);
    K.rbox(gen, M.yokeBody, .18, .46, .15, .012, -.38, .53, -.255);
    K.rbox(gen, M.yokeBody, .18, .46, .15, .012, .38, .53, -.255);
    K.rbox(gen, M.polePanel, .78, .34, .006, .006, 0, .53, -.242);
    for (const x of [-.28, -.14, 0, .14, .28]) for (const y of [.41, .65]) K.bolt(gen, M.chrome, .009, .006, x, y, -.237, 'z');
    for (const x of [-.38, .38]) {
      K.rbox(gen, M.polePanel, .15, .40, .005, .005, x, .53, -.176);
      for (const y of [.38, .68]) for (const dx of [-.045, .045]) K.bolt(gen, M.chrome, .008, .006, x + dx, y, -.171, 'z');
    }
    K.rbox(gen, M.steelDark, .94, .028, .20, .008, 0, .772, -.28);
    for (const x of [-.40, -.14, .14, .40]) K.bolt(gen, M.chrome, .011, .008, x, .789, -.28, 'y');
    for (const x of [-.472, .472]) {
      K.rbox(gen, M.steelDark, .006, .40, .21, .005, x, .53, -.275);
      for (const y of [.38, .68]) for (const z of [-.345, -.205]) K.bolt(gen, M.chrome, .008, .006, x + (x > 0 ? .004 : -.004), y, z, 'x');
      K.rbox(gen, M.polePanel, .008, .22, .13, .006, x + (x > 0 ? .003 : -.003), .53, -.275);
    }
    for (const x of [-.24, 0, .24]) {
      K.box(gen, M.steelDark, .035, .30, .05, x, .52, -.375);
      K.bolt(gen, M.chrome, .012, .007, x, .70, -.40, 'z');
    }
    for (const x of [-.345, .345]) {
      K.rbox(gen, M.steelDark, .15, .10, .006, .004, x, .16, .172);
      for (const dx of [-.045, .045]) K.bolt(gen, M.chrome, .007, .005, x + dx, .16, .176, 'z');
    }
    // upper bearing bridge
    K.rbox(gen, M.poleBody, .16, .10, .09, .01, 0, .815, -.275);
    K.rbox(gen, M.poleBody, .105, .045, .30, .012, 0, .852, -.13);
    const boss = K.cyl(gen, M.poleBody, .055, .062, .055, 0, .862, 0, 32);
    K.ring(gen, M.brassAged, .055, .008, 0, .89, 0, 'y', Math.PI * 2, 40);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; K.bolt(gen, M.chrome, .01, .007, Math.sin(a) * .045, .857, Math.cos(a) * .045, 'y'); }
    for (const z of [-.065, .065]) K.bolt(gen, M.chrome, .011, .007, 0, .875, -.09 + z, 'y');

    // protractor dial
    const dialTex = K.dynamicPlate(512, 512, (g, w, h) => {
      g.clearRect(0, 0, w, h); const cx = w / 2, cy = h / 2;
      g.beginPath(); g.fillStyle = 'rgba(13,24,28,.86)'; g.arc(cx, cy, 238, 0, 7); g.fill();
      g.beginPath(); g.strokeStyle = 'rgba(190,206,210,.65)'; g.lineWidth = 3; g.arc(cx, cy, 238, 0, 7); g.stroke();
      g.beginPath(); g.fillStyle = 'rgba(6,13,16,.98)'; g.arc(cx, cy, 116, 0, 7); g.fill();
      for (let d = 0; d < 360; d += 10) {
        const a = d * Math.PI / 180, major = d % 30 === 0;
        const r1 = major ? 196 : 214, r2 = 234;
        g.strokeStyle = major ? 'rgba(239,246,244,.95)' : 'rgba(180,198,202,.55)'; g.lineWidth = major ? 4 : 2;
        g.beginPath(); g.moveTo(cx + Math.cos(a) * r1, cy - Math.sin(a) * r1); g.lineTo(cx + Math.cos(a) * r2, cy - Math.sin(a) * r2); g.stroke();
        if (major) {
          g.fillStyle = 'rgba(235,244,242,.92)'; g.font = 'bold 26px Consolas, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(String(d), cx + Math.cos(a) * 166, cy - Math.sin(a) * 166);
        }
      }
      g.fillStyle = 'rgba(79,209,197,.95)'; g.font = 'bold 30px "Microsoft YaHei", Arial'; g.textAlign = 'center'; g.fillText('机械角 θ', cx, cy - 62);
    });
    const dial = new T.Mesh(new T.PlaneGeometry(.30, .30), new T.MeshBasicMaterial({ map: dialTex.texture, transparent: true, depthWrite: false, side: T.DoubleSide }));
    dial.rotation.x = -Math.PI / 2; dial.position.set(0, .902, 0); dial.renderOrder = 3; gen.add(dial);
    K.ring(gen, M.brassAged, .150, .006, 0, .900, 0, 'y', Math.PI * 2, 64);

    // lower bearing
    K.rbox(gen, M.poleBody, .16, .07, .17, .012, 0, .115, 0);
    K.cyl(gen, M.brassAged, .052, .052, .02, 0, .152, 0, 28);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; K.bolt(gen, M.chrome, .011, .008, Math.sin(a) * .058, .135, Math.cos(a) * .058, 'y'); }

    // ---------- rotor ----------
    const rotor = new T.Group(); rotor.name = 'rotor-assembly'; gen.add(rotor);
    function rotorY(y) { return y; }
    const shaft = K.cyl(rotor, M.steel, .0175, .0175, .97, 0, .565, 0, 28);
    K.box(rotor, M.blackOxide, .008, .60, .005, .018, .55, 0);
    // core laminations
    const plates = new T.Group(); rotor.add(plates);
    for (let i = 0; i < 14; i++) {
      const x = (i - 6.5) * .0068;
      const p = new T.Mesh(K.roundedPlateGeo(.225, .455, .0056, .022), M.lamination);
      p.position.set(x, COIL_Y, 0); p.castShadow = true; p.receiveShadow = true; plates.add(p);
    }
    // clamping cheeks + through bolts
    for (const x of [-.049, .049]) {
      const cheek = new T.Mesh(K.roundedPlateGeo(.245, .48, .007, .026), M.steelDark);
      cheek.position.set(x, COIL_Y, 0); plates.add(cheek);
    }
    for (const y of [COIL_Y - .232, COIL_Y + .232]) K.rbox(rotor, M.bakelite, .090, .012, .244, .004, 0, y, 0);
    for (const z of [-.115, .115]) K.rbox(rotor, M.bakelite, .090, .464, .004, .002, 0, COIL_Y, z);
    for (const y of [COIL_Y - .195, COIL_Y + .195]) for (const z of [-.09, .09]) {
      const b = K.cyl(rotor, M.steel, .0045, .0045, .12, 0, y, z, 10); b.rotation.z = Math.PI / 2;
      for (const x of [-.062, .062]) { const n = K.cyl(rotor, M.chrome, .009, .009, .008, x, y, z, 6); n.rotation.z = Math.PI / 2; }
    }
    // copper winding
    const winding = new T.Group(); winding.name = 'coil-winding'; rotor.add(winding);
    function loopPoints(a, b, r, xoff, yc) {
      const pts = [], seg = 10;
      function line(x0, y0, x1, y1) { for (let i = 0; i < seg; i++) { const t = i / seg; pts.push([xoff, yc + y0 + (y1 - y0) * t, x0 + (x1 - x0) * t]); } }
      function arc(cx, cy, a0) { for (let i = 0; i < seg; i++) { const a = a0 + (i / seg) * Math.PI / 2; pts.push([xoff, yc + cy + r * Math.sin(a), cx + r * Math.cos(a)]); } }
      line(a - r, b, -a + r, b); arc(-a + r, b - r, Math.PI / 2);
      line(-a, b - r, -a, -b + r); arc(-a + r, -b + r, Math.PI);
      line(-a + r, -b, a - r, -b); arc(a - r, -b + r, Math.PI * 1.5);
      line(a, -b + r, a, b - r); arc(a - r, b - r, 0);
      return pts;
    }
    const turns = 11;
    for (let i = 0; i < turns; i++) {
      const xoff = (i - (turns - 1) / 2) * .0098;
      const spread = ((i * 7) % 5 - 2) * .0009;
      const pts = loopPoints(HALF_W + spread, HALF_H + spread * .55, .034, xoff, COIL_Y);
      const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2])), true, 'catmullrom', .05);
      const tube = new T.Mesh(new T.TubeGeometry(curve, 190, .0054, 8, true), i === turns - 1 ? M.copperDark : M.copper);
      tube.castShadow = true; tube.receiveShadow = true; winding.add(tube);
    }
    // lead wires to the two slip rings (terminals kept away from the brush contacts)
    const leadRed = K.curveTube(rotor, M.cableRed, [[-.049, .335, .06], [-.064, .30, .035], [-.068, .265, .008], [-.064, .252, 0]], .0042, false, 50, 8);
    const leadBlack = K.curveTube(rotor, M.cableBlack, [[.049, .335, -.06], [.048, .295, -.078], [.028, .255, -.072], [.010, .215, -.068], [.0, .195, -.064]], .0042, false, 70, 8);

    // slip rings (both below the coil; kept clear of the rotating winding)
    const ringUpper = new T.Group(); ringUpper.name = 'slip-ring-upper'; rotor.add(ringUpper);
    const ringLower = new T.Group(); ringLower.name = 'slip-ring-lower'; rotor.add(ringLower);
    function buildRing(g, y, mat) {
      K.cyl(g, mat, .062, .062, .032, 0, y, 0, 56);
      K.ring(g, mat, .062, .0024, 0, y - .016, 0, 'y', Math.PI * 2, 64);
      K.ring(g, mat, .062, .0024, 0, y + .016, 0, 'y', Math.PI * 2, 64);
      K.cyl(g, M.brassAged, .064, .064, .003, 0, y + .0175, 0, 56);
      K.cyl(g, M.brassAged, .064, .064, .003, 0, y - .0175, 0, 56);
    }
    buildRing(ringUpper, .252, M.copper);
    buildRing(ringLower, .195, M.brassAged);
    K.cyl(rotor, M.bakelite, .0635, .0635, .023, 0, .2235, 0, 44);
    K.cyl(rotor, M.bakelite, .0635, .0635, .014, 0, .278, 0, 44);
    K.cyl(rotor, M.bakelite, .0635, .0635, .012, 0, .171, 0, 44);
    K.cyl(rotor, M.chrome, .032, .032, .012, 0, .159, 0, 6);
    K.cyl(rotor, M.brassAged, .032, .032, .004, 0, .166, 0, 6);
    // ring terminal lugs (away from the brush contact patches)
    K.rbox(rotor, M.brass, .016, .012, .022, .003, -.064, .252, 0);
    K.rbox(rotor, M.brass, .022, .012, .016, .003, 0, .195, -.064);
    K.cyl(rotor, M.chrome, .004, .004, .012, -.066, .262, 0, 8).rotation.z = Math.PI / 2;
    K.cyl(rotor, M.chrome, .004, .004, .012, 0, .205, -.066, 8).rotation.x = Math.PI / 2;

    // protractor pointer
    const pointer = new T.Group(); rotor.add(pointer);
    K.box(pointer, M.rubberRed ? M.rubberRed : M.brass, .095, .004, .010, .0475, .908, 0);
    K.cyl(pointer, M.brassAged, .016, .016, .006, 0, .908, 0, 20);

    // flywheel + crank
    const fly = new T.Group(); fly.name = 'flywheel'; rotor.add(fly);
    K.cyl(fly, M.steel, .032, .035, .055, 0, .982, 0, 28);
    K.ring(fly, M.steelDark, .126, .019, 0, .982, 0, 'y', Math.PI * 2, 64);
    K.ring(fly, M.steel, .112, .008, 0, .982, 0, 'y', Math.PI * 2, 56);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const sp = K.box(fly, M.steelDark, .088, .013, .018, Math.cos(a) * .077, .982, Math.sin(a) * .077);
      sp.rotation.y = -a;
    }
    K.cyl(fly, M.brassAged, .013, .013, .05, .095, 1.006, 0, 16);
    K.cyl(fly, M.woodDark, .011, .013, .075, .095, 1.052, 0, 20);
    K.cyl(fly, M.steel, .024, .024, .014, 0, 1.012, 0, 6);

    // ---------- brushes & holders (static) ----------
    const brushStatic = new T.Group(); brushStatic.name = 'brush-assembly'; gen.add(brushStatic);
    function buildBrush(g, opts) {
      const { y, side } = opts;
      const isUpper = side === 'front';
      const holder = new T.Group(); g.add(holder);
      if (isUpper) {
        // block touches the upper ring at z = .062
        K.rbox(holder, M.carbon, .054, .026, .030, .004, 0, y, .077);
        K.rbox(holder, M.brass, .006, .038, .038, .002, -.031, y, .105);
        K.rbox(holder, M.brass, .006, .038, .038, .002, .031, y, .105);
        K.rbox(holder, M.brass, .068, .038, .007, .002, 0, y, .125);
        for (let i = 0; i < 4; i++) K.ring(holder, M.chrome, .012, .0015, 0, y, .096 + i * .005, 'z', Math.PI * 2, 20);
        K.box(holder, M.braid, .014, .007, .028, .016, y + .017, .107);
        // porcelain post + terminal
        K.rbox(holder, M.porcelain, .036, .16, .028, .005, .010, .192, .139);
        K.rbox(holder, M.porcelain, .060, .012, .044, .004, .010, .114, .139);
        K.rbox(holder, M.brass, .034, .018, .022, .003, .010, y + .010, .145);
        K.cyl(holder, M.chrome, .0045, .0045, .018, .010, y + .026, .145, 8);
        K.curveTube(holder, M.braid, [[.016, y + .016, .125], [.014, y + .012, .136], [.010, y + .010, .145]], .003, false, 24, 6);
      } else {
        // block touches the lower ring at x = .062
        K.rbox(holder, M.carbon, .030, .026, .054, .004, .077, y, 0);
        K.rbox(holder, M.brass, .038, .038, .006, .002, .105, y, -.031);
        K.rbox(holder, M.brass, .038, .038, .006, .002, .105, y, .031);
        K.rbox(holder, M.brass, .007, .038, .068, .002, .125, y, 0);
        for (let i = 0; i < 4; i++) K.ring(holder, M.chrome, .012, .0015, .096 + i * .005, y, 0, 'x', Math.PI * 2, 20);
        K.box(holder, M.braid, .028, .007, .014, .107, y + .017, .016);
        // porcelain post + brass bracket
        K.rbox(holder, M.porcelain, .028, .12, .040, .005, .160, .166, .02);
        K.rbox(holder, M.porcelain, .048, .012, .066, .004, .160, .108, .02);
        K.rbox(holder, M.brass, .045, .022, .030, .004, .142, y, .02);
        K.rbox(holder, M.brass, .022, .018, .034, .003, .174, y + .010, .02);
        K.cyl(holder, M.chrome, .0045, .0045, .018, .174, y + .026, .02, 8);
        K.curveTube(holder, M.braid, [[.125, y + .016, 0], [.145, y + .012, .012], [.166, y + .010, .02]], .003, false, 24, 6);
      }
      return { holder };
    }
    const brushUpperGroup = buildBrush(brushStatic, { y: .252, side: 'front' }).holder;
    brushUpperGroup.name = 'brush-upper';
    const brushLowerGroup = buildBrush(brushStatic, { y: .195, side: 'right' }).holder;
    brushLowerGroup.name = 'brush-lower';

    // ---------- load ----------
    const load = new T.Group(); load.name = 'load-assembly'; root.add(load);
    K.rbox(load, M.perforated, .30, .012, .17, .008, .47, .012, .42);
    for (const x of [.34, .60]) for (const z of [.36, .48]) K.cyl(load, M.rubber, .012, .012, .008, x, .002, z, 10);
    for (const x of [.355, .585]) {
      K.rbox(load, M.aluminum ? M.aluminum : M.steel, .022, .10, .06, .006, x, .065, .42);
      K.bolt(load, M.chrome, .008, .006, x, .112, .42, 'y');
    }
    const resistorMat = M.ceramic.clone();
    resistorMat.color = new T.Color(0xd8c6a8);
    resistorMat.emissive = new T.Color(0xff5a12); resistorMat.emissiveIntensity = 0;
    const resistor = new T.Group(); resistor.name = 'load-resistor'; load.add(resistor);
    const tube = K.cyl(resistor, resistorMat, .029, .029, .19, .47, .095, .42, 32); tube.rotation.z = Math.PI / 2;
    for (const x of [.375, .565]) { const cap = K.cyl(resistor, M.brass, .032, .032, .014, x, .095, .42, 24); cap.rotation.z = Math.PI / 2; }
    for (const x of [.425, .515]) { const band = K.cyl(resistor, M.rubber, .0305, .0305, .006, x, .095, .42, 24); band.rotation.z = Math.PI / 2; }
    K.cyl(resistor, M.steel, .006, .006, .035, .375, .095, .42, 10).rotation.z = Math.PI / 2;
    K.cyl(resistor, M.steel, .006, .006, .035, .565, .095, .42, 10).rotation.z = Math.PI / 2;
    const loadPlate = K.dynamicPlate(512, 128, (g, w, h, data) => drawLoadPlate(g, w, h, data));
    const loadTag = K.plateMesh(load, loadPlate.texture, .16, .042, .003, .004, .47, .026, .505, -.18);

    // cables
    const cableRed = K.curveTube(root, M.cableRed, [[.010, .264, .156], [.07, .25, .24], [.16, .19, .33], [.28, .11, .39], [.355, .095, .42]], .0065, false, 120, 8);
    const cableBlack = K.curveTube(root, M.cableBlack, [[.186, .207, .02], [.26, .18, .11], [.34, .14, .25], [.41, .10, .34], [.585, .095, .42]], .0065, false, 120, 8);
    for (const p of [[.16, .012, .30], [.30, .012, .37]]) {
      K.rbox(root, M.steelDark, .032, .018, .022, .004, p[0], p[1], p[2]);
      K.bolt(root, M.chrome, .006, .005, p[0], p[1] + .012, p[2], 'y');
    }

    // current path + glow
    const currentCurve = new T.CatmullRomCurve3([
      new T.Vector3(.010, .264, .156), new T.Vector3(.08, .255, .27), new T.Vector3(.17, .19, .35),
      new T.Vector3(.29, .115, .40), new T.Vector3(.375, .098, .42), new T.Vector3(.47, .132, .42),
      new T.Vector3(.565, .098, .42), new T.Vector3(.66, .13, .34), new T.Vector3(.56, .20, .20),
      new T.Vector3(.40, .235, .08), new T.Vector3(.26, .24, .03), new T.Vector3(.186, .207, .02)
    ], false, 'catmullrom', .1);
    const glowTube = new T.Mesh(new T.TubeGeometry(currentCurve, 180, .0042, 6, false), M.currentGlow);
    glowTube.name = 'current-glow'; root.add(glowTube);
    const N_DOTS = 36;
    const dotGeo = new T.BufferGeometry(); const dotPos = new Float32Array(N_DOTS * 3);
    dotGeo.setAttribute('position', new T.BufferAttribute(dotPos, 3));
    const dots = new T.Points(dotGeo, M.currentDot); dots.name = 'current-particles'; dots.frustumCulled = false; root.add(dots);
    // direction chevrons on the external circuit (flip with the current sign)
    const currentArrows = [];
    for (const u of [.17, .47, .79]) {
      const g = new T.Group(); root.add(g);
      const shaft = new T.Mesh(new T.CylinderGeometry(.0028, .0028, .03, 8), M.energyWarm); shaft.position.y = .015; g.add(shaft);
      const head = new T.Mesh(new T.ConeGeometry(.011, .024, 10), M.energyWarm); head.position.y = .044; g.add(head);
      g.renderOrder = 6; g.visible = false;
      currentArrows.push({ g, u });
    }

    // ---------- magnetic field visualisation ----------
    const fieldGroup = new T.Group(); fieldGroup.name = 'field-lines'; gen.add(fieldGroup);
    const fieldRows = [], fieldMeshes = [];
    for (let iy = 0; iy < 7; iy++) for (let iz = 0; iz < 5; iz++) {
      const y = .30 + iy * .08, z = -.16 + iz * .08;
      const line = new T.Mesh(new T.CylinderGeometry(.0015, .0015, .50, 6, 1), M.field);
      line.rotation.z = Math.PI / 2; line.position.set(0, y, z); fieldGroup.add(line);
      const head = new T.Mesh(new T.ConeGeometry(.0055, .022, 10), M.fieldArrow);
      head.rotation.z = -Math.PI / 2; head.position.set(.04, y, z); fieldGroup.add(head);
      fieldMeshes.push({ line, head, y, z });
    }
    const BArrow = K.arrow(fieldGroup, M.fieldArrow, [-.25, .855, .15], [.25, .855, .15], .0035, .012, .045);
    BArrow.name = 'field-b-arrow';
    const pulseCount = 16, pulsePos = new Float32Array(pulseCount * 3), pulseSeeds = [];
    for (let i = 0; i < pulseCount; i++) {
      pulseSeeds.push({ y: .30 + (i % 7) * .08, z: -.16 + ((i * 3) % 5) * .08, off: K.rnd() });
    }
    const pulseGeo = new T.BufferGeometry(); pulseGeo.setAttribute('position', new T.BufferAttribute(pulsePos, 3));
    const fieldPulseMat = new T.PointsMaterial({ color: 0x9df3ff, size: .016, map: M.currentDot.map, transparent: true, opacity: .6, blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
    const fieldPulses = new T.Points(pulseGeo, fieldPulseMat); fieldPulses.frustumCulled = false; fieldGroup.add(fieldPulses);

    // flux overlay (grid screen, not a solid slab)
    const fluxTex = (() => {
      if (typeof document === 'undefined') return null;
      const c = document.createElement('canvas'); c.width = 256; c.height = 512;
      const g = c.getContext('2d'); g.clearRect(0, 0, 256, 512);
      g.fillStyle = 'rgba(79,209,197,.055)'; g.fillRect(0, 0, 256, 512);
      g.strokeStyle = 'rgba(111,230,218,.22)'; g.lineWidth = 1;
      for (let x = 0; x <= 256; x += 256 / 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
      for (let y = 0; y <= 512; y += 512 / 10) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
      g.strokeStyle = 'rgba(111,230,218,.85)'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 508);
      g.strokeStyle = 'rgba(255,199,102,.9)'; g.lineWidth = 3;
      for (const [x, y, dx, dy] of [[8, 8, 1, 1], [248, 8, -1, 1], [8, 504, 1, -1], [248, 504, -1, -1]]) {
        g.beginPath(); g.moveTo(x, y + dy * 18); g.lineTo(x, y); g.lineTo(x + dx * 18, y); g.stroke();
      }
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
    })();
    const fluxMat = new T.MeshBasicMaterial({ map: fluxTex, transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending });
    const fluxGroup = new T.Group(); fluxGroup.name = 'flux-overlay'; gen.add(fluxGroup);
    const fluxPlaneGeo = new T.PlaneGeometry(HALF_W * 2, HALF_H * 2);
    const fluxPlane = new T.Mesh(fluxPlaneGeo, fluxMat);
    fluxPlane.rotation.y = Math.PI / 2; fluxPlane.position.set(.17, COIL_Y, 0); fluxPlane.renderOrder = 4; fluxGroup.add(fluxPlane);
    const fluxEdge = new T.LineLoop(new T.BufferGeometry().setFromPoints([
      new T.Vector3(0, -HALF_H, -HALF_W), new T.Vector3(0, HALF_H, -HALF_W), new T.Vector3(0, HALF_H, HALF_W), new T.Vector3(0, -HALF_H, HALF_W)
    ]), M.fluxEdge);
    fluxEdge.position.set(.171, COIL_Y, 0); fluxGroup.add(fluxEdge);
    const nMat = new T.MeshBasicMaterial({ color: 0xffd37c, transparent: true, opacity: .95, depthTest: false, depthWrite: false, blending: T.AdditiveBlending });
    const nArrow = K.arrow(rotor, nMat, [0, COIL_Y, 0], [.27, COIL_Y, 0], .004, .014, .045);
    nArrow.name = 'normal-arrow'; nArrow.traverse(o => { o.renderOrder = 20; });

    // energy layer
    const energyGroup = new T.Group(); energyGroup.name = 'energy-layer'; gen.add(energyGroup);
    const arcPts = [];
    for (let i = 0; i <= 20; i++) {
      const a = .32 + i / 20 * 2.35;
      arcPts.push([Math.cos(a) * .205, 1.115, Math.sin(a) * .205]);
    }
    const mechArc = K.curveTube(energyGroup, M.energyWarm, arcPts, .0055, false, 70, 7);
    const arcEnd = arcPts[arcPts.length - 1], arcPrev = arcPts[arcPts.length - 2];
    const arcDir = new T.Vector3(arcEnd[0] - arcPrev[0], 0, arcEnd[2] - arcPrev[2]).normalize();
    const mechHead = new T.Mesh(new T.ConeGeometry(.016, .045, 12), M.energyWarm);
    mechHead.position.set(arcEnd[0], arcEnd[1], arcEnd[2]);
    mechHead.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), arcDir);
    energyGroup.add(mechHead);
    const elecArrow = K.arrow(energyGroup, M.energy, [.18, .28, .18], [.36, .16, .36], .0035, .012, .04);
    const heatSprites = [];
    for (let i = 0; i < 3; i++) {
      const sp = new T.Sprite(new T.SpriteMaterial({ map: M.currentDot.map, color: 0xff8a3c, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
      sp.position.set(.42 + i * .05, .17, .42); sp.scale.set(.06, .09, 1); load.add(sp); heatSprites.push(sp);
    }

    // ---------- dynamic plates ----------
    function drawNamePlate(g, w, h, data = {}) {
      const N = data.N ?? 100, B = data.B ?? .8, R = data.R ?? 30, rpm = data.rpm ?? 45;
      const bg = g.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#b78f46'); bg.addColorStop(.38, '#dcb96c'); bg.addColorStop(.62, '#cda354'); bg.addColorStop(1, '#9c7735');
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) {
        const yy = (i * 73) % h;
        g.strokeStyle = i % 3 ? 'rgba(70,50,16,.045)' : 'rgba(255,240,196,.05)';
        g.lineWidth = .7; g.beginPath(); g.moveTo(0, yy); g.lineTo(w, yy); g.stroke();
      }
      g.strokeStyle = 'rgba(58,42,18,.85)'; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24);
      g.strokeStyle = 'rgba(255,238,190,.28)'; g.lineWidth = 2; g.strokeRect(22, 22, w - 44, h - 44);
      g.fillStyle = '#2c2416'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.font = 'bold 48px "Microsoft YaHei", Arial'; g.fillText('交流发电机', 42, 62);
      g.font = 'bold 25px Consolas, monospace'; g.fillStyle = '#3a2f1c'; g.fillText('AC GENERATOR  ·  TWO SLIP RINGS', 42, 108);
      g.font = 'bold 31px Consolas, monospace'; g.fillStyle = '#2c2416';
      g.fillText(`N = ${N} 匝      B = ${B.toFixed(2)} T      S = 0.12 m²`, 42, 158);
      g.fillText(`R = ${R} Ω      n = ${rpm} r/min`, 42, 204);
    }
    function drawLoadPlate(g, w, h, data = {}) {
      const R = data.R ?? 30, power = data.power ?? 0;
      g.fillStyle = '#232b2e'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#8fa3a8'; g.lineWidth = 5; g.strokeRect(7, 7, w - 14, h - 14);
      g.fillStyle = '#e8e2cf'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = 'bold 46px Consolas, monospace'; g.fillText(`R = ${R} Ω`, w / 2, 42);
      g.font = 'bold 30px Consolas, monospace'; g.fillStyle = '#f0bd6a'; g.fillText(`P ≈ ${power.toFixed(1)} W`, w / 2, 92);
    }
    function refreshPlates(v) {
      const N = v.turns, B = v.field, R = v.resistance, rpm = v.rpm;
      const peak = Math.abs(N * B * S_COIL * rpm * TAU / 60);
      const power = peak * peak / (2 * R);
      const data = { N, B, R, rpm, peak, power };
      namePlate.redraw(data);
      loadPlate.redraw(data);
    }

    // ---------- labels ----------
    const labelAnchors = {};
    function addLabel(key, text, x, y, z, stage = -1, variant = '') {
      const a = K.label(text, x, y, z, stage, variant);
      labelAnchors[key] = a; return a;
    }
    addLabel('title', '交流发电机 · 磁极间转动线圈', -.58, 1.14, .16, 0);
    addLabel('coil', '铜绕组 · 多匝示意', .24, .72, .12, 0, 'value');
    addLabel('load', '外电阻 R', .53, .22, .50, 0, 'value');
    addLabel('north', 'N 极', -.35, .79, .22, 1);
    addLabel('south', 'S 极', .35, .79, .22, 1);
    addLabel('field', '磁感线 N → S（匀强磁场）', 0, .90, .05, 1);
    addLabel('coilDetail', '铜绕组 · 有限匝数仅作示意', .20, .70, .16, 2, 'value');
    addLabel('core', '叠片铁芯', -.22, .40, -.05, 2, 'detail');
    addLabel('normal', '法线 n', .30, .57, 0, 3, 'value');
    addLabel('theta', 'θ：n 与 B 的夹角', .17, .94, .12, 3);
    addLabel('flux', 'Φ = BS cosθ', -.25, .30, .16, 3, 'value');
    addLabel('current', 'i = e / R · 每半周反向', .34, .30, .34, 4, 'value');
    addLabel('brushes', '电刷不随线圈转动', .13, .245, .12, 5);
    addLabel('ring1', '完整集流环 ①', .075, .272, .075, 5, 'value');
    addLabel('ring2', '完整集流环 ②', -.020, .182, .066, 5, 'value');
    addLabel('insulator', '绝缘隔环（不是换向器）', 0, .2235, .068, 5, 'detail');
    addLabel('mech', '外力矩 · 机械能输入', -.34, 1.25, .04, 6);
    addLabel('elec', '电能输出 · P平均 = Eₘ²/(2R)', .58, .36, .38, 6, 'value');
    // the normal label follows the rotor: reparent its anchor
    if (labelAnchors.normal) { rotor.add(labelAnchors.normal); labelAnchors.normal.position.set(.30, .57, 0); }

    // ---------- targets ----------
    const targets = [
      { target: [0, .58, 0], distance: 3.00, azimuth: .62, polar: 1.04 },
      { target: [0, .55, 0], distance: 2.00, azimuth: .34, polar: 1.22 },
      { target: [0, .60, 0], distance: 1.42, azimuth: .34, polar: 1.30 },
      { target: [0, .54, 0], distance: 1.70, azimuth: .74, polar: 1.30 },
      { target: [.26, .24, .30], distance: 1.35, azimuth: .55, polar: 1.20 },
      { target: [0, .225, 0], distance: .68, azimuth: .72, polar: 1.32 },
      { target: [.10, .62, .08], distance: 2.90, azimuth: .70, polar: 1.02 }
    ];

    // ---------- simulation ----------
    const api = {
      kind: 'ac-generator',
      targets,
      reset() {
        state.phase = 0; state.simTime = 0; state.pendingFreeze = false; state.frozenZero = false;
        flowHead = 0;
        if (window.PhysicsHUD && window.PhysicsHUD.reset) window.PhysicsHUD.reset();
      },
      freezeAtZero() { if (Math.abs(Number(lastValues.rpm)) < 6) return false; state.pendingFreeze = true; state.frozenZero = false; return true; },
      setStage(i) {
        state.stage = i;
        if (!state.lastPlaying) {
          state.phase = i === 2 ? Math.PI / 2 : (i === 4 || i === 6) ? 1.45 : 0;
          state.frozenZero = false;
        }
        const showField = (i === 0 || i === 1 || i === 3);
        fieldGroup.visible = showField;
        fluxGroup.visible = i === 3;
        nArrow.visible = i === 3;
        BArrow.visible = i === 1 || i === 3;
        energyGroup.visible = i === 6;
        const ghost = i === 3;
        southSwaps.forEach(({ mesh, material }) => { mesh.material = ghost ? M.ghost : material; mesh.castShadow = !ghost; });
        if (ctx.renderer) ctx.renderer.shadowMap.needsUpdate = true;
        if (!state.lastPlaying && window.PhysicsHUD && window.PhysicsHUD.preview) window.PhysicsHUD.preview();
        if (window.PhysicsHUD && window.PhysicsHUD.stage) window.PhysicsHUD.stage(i);
      },
      setCutaway() {},
      update(time, dt, stateIn) {
        ambient += dt;
        const v = stateIn.values || {};
        lastValues = { rpm: Number(v.rpm ?? 45), field: Number(v.field ?? .8), turns: Number(v.turns ?? 100), resistance: Number(v.resistance ?? 30) };
        const rpm = lastValues.rpm, B = lastValues.field, N = lastValues.turns, R = lastValues.resistance;
        const omega = rpm * TAU / 60;
        const playing = !!stateIn.playing;
        state.lastPlaying = playing;

        if (playing) {
          let step = dt;
          if (state.pendingFreeze && Math.abs(omega) > 1e-9) {
            const mod = ((state.phase % TAU) + TAU) % TAU;
            const delta = omega > 0 ? (mod < 1e-7 ? 0 : TAU - mod) : (mod < 1e-7 ? 0 : mod);
            const remain = Math.abs(delta / omega);
            step = Math.min(dt, remain);
            state.phase += omega * step; state.simTime += step;
            if (step >= remain - 1e-7) {
              state.phase = 0; state.pendingFreeze = false; state.frozenZero = true;
              stateIn.playing = false;
            }
          } else {
            state.phase += omega * step; state.simTime += step;
          }
        }
        if (!playing && state.frozenZero === false && !state.pendingFreeze) {
          // keep the current angle when paused
        }
        const phase = state.phase, theta = ((phase * 180 / Math.PI) % 360 + 360) % 360;
        const fluxMax = B * S_COIL;
        const flux = fluxMax * Math.cos(phase);
        const peakEmf = Math.abs(N * B * S_COIL * omega);
        const emf = peakEmf * Math.sin(phase);
        const current = emf / R;
        const peakCurrent = peakEmf / R;
        const avgPower = peakEmf * peakEmf / (2 * R);

        rotor.rotation.y = phase;
        // coil visuals
        const cosA = Math.cos(phase);
        fluxPlane.scale.x = Math.max(.015, Math.abs(cosA));
        fluxEdge.scale.z = Math.max(.015, Math.abs(cosA));
        if (fieldGroup.visible && B > 0.0001) {
          const stageOpacity = state.stage === 1 ? .50 : state.stage === 3 ? .36 : .16;
          M.field.opacity = stageOpacity * Math.min(1, .25 + B / 2);
          M.fieldHot.opacity = Math.min(1, .55 + B / 4);
          M.fieldArrow.opacity = Math.min(1, .55 + B / 3);
          M.fieldArrowHot.opacity = .95;
          for (const f of fieldMeshes) {
            const inside = Math.abs(f.y - COIL_Y) <= HALF_H + .012 && Math.abs(f.z) <= HALF_W * Math.abs(cosA) + .004;
            const hot = state.stage === 3 && inside;
            f.line.material = hot ? M.fieldHot : M.field;
            f.head.material = hot ? M.fieldArrowHot : M.fieldArrow;
          }
          const pulseT = ambient * .16;
          for (let i = 0; i < pulseCount; i++) {
            const s = pulseSeeds[i], x = -.25 + ((pulseT + s.off) % 1) * .5;
            pulsePos[i * 3] = x; pulsePos[i * 3 + 1] = s.y; pulsePos[i * 3 + 2] = s.z;
          }
          pulseGeo.attributes.position.needsUpdate = true;
          fieldPulseMat.opacity = .18 + .5 * Math.min(1, B / 1.6);
          fieldPulses.visible = true;
        } else {
          fieldPulses.visible = false;
        }
        // current visuals
        const ratio = peakEmf > 1e-9 ? Math.min(1, Math.abs(current) / Math.max(1e-6, peakCurrent)) : 0;
        M.currentDot.opacity = .06 + .94 * ratio;
        M.currentGlow.opacity = .03 + .32 * ratio;
        const dotSpeed = .12 + .46 * ratio;
        if (playing && ratio > .001) flowHead += dt * dotSpeed * Math.sign(current || 1);
        if (flowHead > 1) flowHead -= Math.floor(flowHead);
        if (flowHead < 0) flowHead += 1;
        for (let i = 0; i < N_DOTS; i++) {
          const u = ((flowHead + i / N_DOTS) % 1 + 1) % 1;
          const p = currentCurve.getPointAt(u);
          dotPos[i * 3] = p.x; dotPos[i * 3 + 1] = p.y; dotPos[i * 3 + 2] = p.z;
        }
        dotGeo.attributes.position.needsUpdate = true;
        dots.visible = ratio > .004;
        glowTube.visible = ratio > .004;
        const showChevrons = (state.stage === 4 || state.stage === 6) && ratio > .02;
        currentArrows.forEach(({ g, u }) => {
          if (!showChevrons) { g.visible = false; return; }
          const p = currentCurve.getPointAt(u), tan = currentCurve.getTangentAt(u).multiplyScalar(Math.sign(current) || 1).normalize();
          g.position.set(p.x, p.y + .014, p.z + .010);
          g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tan);
          g.visible = true;
        });
        // resistor heat
        resistorMat.emissiveIntensity = Math.min(1.1, Math.sqrt(Math.max(0, avgPower) / 28) * .6);
        heatSprites.forEach((sp, i) => {
          const p = avgPower / 30;
          sp.material.opacity = state.stage === 6 ? Math.min(.30, .05 + p * .22) : Math.min(.16, .04 + p * .11);
          sp.position.y = .17 + ((ambient * .09 + i * .07) % .12);
          sp.position.x = .42 + i * .05 + Math.sin(ambient * 1.2 + i) * .006;
          sp.scale.set(.05 + p * .03, .07 + p * .04, 1);
        });
        // labels: live values
        if (window.PhysicsHUD) {
          window.PhysicsHUD.sample({
            t: state.simTime, phase, theta, flux, fluxMax, emf, peakEmf, current, peakCurrent, avgPower,
            rpm, field: B, turns: N, resistance: R, playing: !!stateIn.playing,
            pendingFreeze: state.pendingFreeze, frozen: state.frozenZero, stage: state.stage
          }, api);
        }
        // dynamic plates
        const sig = N + '|' + B.toFixed(2) + '|' + R + '|' + rpm;
        if (sig !== lastValuesSig) { lastValuesSig = sig; refreshPlates(lastValues); }
        // shadows a few times per second while running
        if (ctx.renderer && playing && ambient - lastShadow > .22) { ctx.renderer.shadowMap.needsUpdate = true; lastShadow = ambient; }
        // dust drift
        for (let i = 0; i < DUST; i++) {
          const d = dustBase[i];
          dustPos[i * 3] = d.x + Math.sin(ambient * .11 * d.s + d.p) * .035;
          dustPos[i * 3 + 1] = d.y + Math.sin(ambient * .07 * d.s + d.p * 1.7) * .022;
          dustPos[i * 3 + 2] = d.z + Math.cos(ambient * .09 * d.s + d.p) * .03;
        }
        dustGeo.attributes.position.needsUpdate = true;
        lampLight.intensity = 1.42 + Math.sin(ambient * 5.1) * .025;
      }
    };
    api.setStage(0);
    refreshPlates(lastValues);
    return api;
  };
})();
