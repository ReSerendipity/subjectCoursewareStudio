const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const output = path.join(__dirname, 'evidence'), file = path.resolve(__dirname, '../../课件/高中-物理-电磁感应.html');
const hud = 'document.getElementById("phys-hud").dataset';
(async () => {
  assert.ok(fs.existsSync(file), 'Physics deliverable has not been built');
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const errors = [], external = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1080 }, offline: true });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('request', r => { if (/^https?:/.test(r.url())) external.push(r.url()); });
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 60000 });

    const title = await page.locator('h1').innerText();
    assert.equal(title, '电磁感应 · 发电机如何工作');
    assert.equal(await page.locator('#steps button').count(), 7);
    assert.ok(await page.locator('#phys-hud').count() === 1);
    const profile = await page.evaluate(() => {
      const root = lessonApp.scene; let textured = 0, triangles = 0, meshes = 0, materials = new Set();
      root.traverse(o => {
        if (!o.isMesh) return; meshes++;
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) { materials.add(m); if (m.map) textured++; }
        triangles += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1);
      });
      return { textured, triangles: Math.round(triangles), meshes, materials: materials.size };
    });
    assert.ok(profile.textured > 100, 'textured materials must reach rendered geometry: ' + profile.textured);
    assert.ok(profile.triangles > 100000, 'triangle density too low: ' + profile.triangles);
    assert.ok(profile.meshes > 400, 'mesh density too low: ' + profile.meshes);

    const data = () => page.evaluate(() => { const d = document.getElementById('phys-hud').dataset; return { ...d }; });
    const labels = () => page.evaluate(() => [...document.querySelectorAll('.scene-label')]
      .filter(el => el.style.display !== 'none' && el.offsetParent !== null && el.textContent.trim())
      .map(el => el.textContent));
    const setCtrl = async (k, v) => {
      await page.locator('[data-control="' + k + '"]').fill(String(v));
      await page.locator('[data-control="' + k + '"]').dispatchEvent('input');
      await page.waitForTimeout(160);
    };
    const top = () => page.evaluate(() => { const el = document.getElementById('panel-scroll'); if (el) el.scrollTop = 0; });
    const pauseIfPlaying = async () => { if (await page.evaluate(() => lessonApp.state.playing)) { await page.locator('#run').click(); await page.waitForTimeout(250); } };
    const stage = async i => { await pauseIfPlaying(); await page.locator('#steps [data-stage="' + i + '"]').click(); await page.waitForTimeout(2200); await top(); };

    // --- stages, labels, DOM text ---
    const expectLabels = {
      0: ['交流发电机 · 磁极间转动线圈', '铜绕组 · 多匝示意', '外电阻 R'],
      1: ['N 极', 'S 极', '磁感线 N → S（匀强磁场）'],
      2: ['铜绕组 · 有限匝数仅作示意', '叠片铁芯'],
      3: ['法线 n', 'θ：n 与 B 的夹角', 'Φ = BS cosθ'],
      4: ['i = e / R · 每半周反向'],
      5: ['电刷不随线圈转动', '完整集流环 ①', '完整集流环 ②', '绝缘隔环（不是换向器）'],
      6: ['外力矩 · 机械能输入', '电能输出 · P平均 = Eₘ²/(2R)']
    };
    const seen = {};
    for (let i = 0; i < 7; i++) {
      await stage(i);
      assert.equal(await page.evaluate(() => lessonApp.state.stage), i);
      assert.ok((await page.locator('#stage-title').innerText()).length > 3);
      assert.equal((await data()).stage, String(i));
      const shown = await labels(); seen[i] = shown;
      for (const text of expectLabels[i]) assert.ok(shown.includes(text), 'stage ' + i + ' missing label: ' + text + ' / got ' + JSON.stringify(shown));
      for (const text of expectLabels[5]) if (i !== 5) assert.ok(!shown.includes(text), 'stage 5 label leaked to stage ' + i + ': ' + text);
    }
    await stage(5);
    assert.ok((await page.locator('#stage-body').innerText()).includes('两个完整的圆环'));
    assert.ok((await page.locator('#stage-body').innerText()).includes('电刷'));
    assert.ok((await page.locator('#callout').innerText()).includes('换向器'));
    assert.ok((await page.locator('#callout').innerText()).includes('半环'));
    const notes = await page.locator('#notes').textContent();
    assert.ok(notes.includes('f = |n| / 60'));
    assert.ok(notes.includes('θ = 0 时磁通量最大而电动势为零'));

    // --- run / pause ---
    await stage(0); await top();
    await page.locator('#run').click();
    await page.waitForFunction(() => lessonApp.state.elapsed > .35, null, { timeout: 10000 });
    await page.locator('#run').click();
    const frozenAt = await page.evaluate(() => lessonApp.state.elapsed);
    await page.waitForTimeout(220);
    assert.equal(await page.evaluate(() => lessonApp.state.elapsed), frozenAt);

    // --- turns scaling ---
    await stage(3);
    await setCtrl('turns', 10); const t10 = await data();
    await setCtrl('turns', 300); const t300 = await data();
    const ratio = Number(t300.peak) / Number(t10.peak);
    assert.ok(Math.abs(ratio - 30) < .35, 'N should scale Eₘ by 30x, got ' + ratio);
    await setCtrl('turns', 100);

    // --- B = 0 and n = 0 edge cases ---
    await setCtrl('field', 0); const b0 = await data();
    assert.equal(b0.peak, '0.000');
    assert.equal(b0.flux, '0.0000');
    assert.equal(b0.emf, '0.000');
    assert.ok((await page.locator('#feedback').innerText()).includes('感应电动势为零'));
    await setCtrl('field', .8);
    await setCtrl('rpm', 0); const n0 = await data();
    assert.equal(n0.peak, '0.000');
    assert.equal(n0.emf, '0.000');
    assert.equal(await page.locator('#hud-freeze').isDisabled(), true, 'freeze must be disabled below 6 r/min');
    assert.ok((await page.locator('#feedback').innerText()).includes('转速为 0'));
    await setCtrl('rpm', 45);

    // --- resistance affects current, not emf ---
    await stage(4);
    await setCtrl('resistance', 10); const r10 = await data();
    await setCtrl('resistance', 100); const r100 = await data();
    assert.equal(r10.peak, r100.peak, 'R must not change peak emf');
    assert.ok(Math.abs(Number(r10.peakCurrent) / Number(r100.peakCurrent) - 10) < .05, 'R should scale Iₘ by 10x');
    await setCtrl('resistance', 30);

    // --- live frequency: measured f equals |n|/60 ---
    await page.locator('#run').click();
    await page.waitForFunction(() => document.getElementById('phys-hud').dataset.freq !== '', null, { timeout: 20000 });
    const live = await data();
    assert.ok(Math.abs(Number(live.freq) - .75) < .01, 'measured f should be 0.75 Hz at 45 r/min, got ' + live.freq);
    assert.equal(live.mode, 'live');
    assert.ok(Number(live.liveSamples) > 10);
    assert.ok(Math.abs(Number(live.peak) - 45.239) < .1);
    await pauseIfPlaying();

    // --- signature HUD: dual needles, waveform, readouts ---
    const canvases = await page.evaluate(() => {
      const count = (id) => {
        const c = document.getElementById(id), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        let lit = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) lit++;
        return { lit, w: c.width, h: c.height };
      };
      return { wave: count('hud-wave'), gauge: count('hud-gauge') };
    });
    assert.ok(canvases.wave.lit > 8000, 'waveform canvas is blank');
    assert.ok(canvases.gauge.lit > 8000, 'gauge canvas is blank');
    assert.ok((await page.locator('#hud-formula').innerText()).includes('Φ = BS cosθ'));
    assert.ok((await page.locator('#hud-formula').innerText()).includes('e = NBSω sinθ'));

    // --- freeze at θ = 0: Φ max, e = 0 ---
    await stage(3); await setCtrl('rpm', 45);
    if (!(await page.evaluate(() => lessonApp.state.playing))) await page.locator('#run').click();
    await page.waitForTimeout(2200);
    await page.locator('#hud-freeze').click();
    await page.waitForFunction(() => document.getElementById('phys-hud').dataset.frozen === '1', null, { timeout: 15000 });
    const frozen = await data();
    assert.ok(Math.abs(Number(frozen.theta)) < .1, 'theta must settle at 0, got ' + frozen.theta);
    assert.ok(Math.abs(Number(frozen.flux) - .096) < .002, 'flux must be Φₘ at θ=0');
    assert.ok(Math.abs(Number(frozen.emf)) < .002, 'e must be 0 at θ=0');
    assert.ok(Math.abs(Number(frozen.phiNorm) - 1) < .01 && Math.abs(Number(frozen.emfNorm)) < .01);
    assert.equal(await page.evaluate(() => lessonApp.state.playing), false);
    assert.ok((await page.locator('#hud-badge').innerText()).includes('已定格 θ = 0°'));
    assert.ok((await page.locator('#hud-badge').innerText()).includes('Φ 最大'));
    assert.ok((await page.locator('#hud-badge').innerText()).includes('e = 0'));

    // --- reverse rotation: signed phase flip, measured f preserved ---
    await page.locator('#reset').click(); await page.waitForTimeout(500);
    await stage(4);
    await setCtrl('rpm', -45);
    assert.equal((await data()).sign, '-1');
    await page.locator('#run').click();
    await page.waitForFunction(() => document.getElementById('phys-hud').dataset.freq !== '', null, { timeout: 20000 });
    const rev = await data();
    assert.ok(Math.abs(Number(rev.freq) - .75) < .01, 'reverse measured f should stay 0.75 Hz');
    assert.equal(await page.locator('#hud-reverse').isVisible(), true);
    await pauseIfPlaying();
    const revSample = await data();
    const thetaRad = Number(revSample.theta) * Math.PI / 180;
    const expectedEmf = Number(revSample.peak) * Math.sin(thetaRad);
    assert.ok(Math.abs(Number(revSample.emf) - expectedEmf) < .06, 'e must equal Eₘ sinθ in reverse: ' + revSample.emf + ' vs ' + expectedEmf);
    if (Math.abs(Math.sin(thetaRad)) > .15) {
      assert.ok(Math.sign(Number(revSample.emf)) === Math.sign(Math.sin(thetaRad)), 'reverse e sign must follow sinθ');
    }

    // --- reset restores defaults and framing ---
    await page.locator('#reset').click();
    await page.waitForTimeout(1700);
    const resetState = await page.evaluate(() => ({ stage: lessonApp.state.stage, playing: lessonApp.state.playing, values: lessonApp.state.values, camera: lessonApp.camera.position.toArray() }));
    assert.equal(resetState.stage, 0);
    assert.equal(resetState.playing, false);
    assert.deepEqual({ ...resetState.values }, { rpm: 45, field: .8, turns: 100, resistance: 30 });
    assert.ok(Math.abs(resetState.camera[0] - 1.503) < .35 && Math.abs(resetState.camera[1] - 2.101) < .35 && Math.abs(resetState.camera[2] - 2.105) < .35, 'reset should restore the overview framing: ' + resetState.camera.map(v => v.toFixed(2)));
    assert.equal((await data()).mode, 'preview');
    assert.equal((await data()).freq, '');

    // --- orbit drag and wheel zoom ---
    const p0 = resetState.camera;
    await page.mouse.move(500, 570); await page.mouse.down(); await page.mouse.move(640, 600, { steps: 12 }); await page.mouse.up();
    await page.waitForTimeout(600);
    const p1 = await page.evaluate(() => lessonApp.camera.position.toArray());
    assert.ok(p0.some((v, i) => Math.abs(v - p1[i]) > .25), 'drag must orbit the camera');
    await page.mouse.wheel(0, -220); await page.waitForTimeout(600);
    const p2 = await page.evaluate(() => lessonApp.camera.position.toArray());
    assert.ok(p1.some((v, i) => Math.abs(v - p2[i]) > .25), 'wheel must zoom the camera');

    // --- mobile: panel below, no horizontal overflow, HUD and stage nav usable ---
    await page.locator('#reset').click();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(1800);
    const mobile = await page.evaluate(() => {
      const rect = document.getElementById('panel').getBoundingClientRect();
      const hudRect = document.getElementById('phys-hud').getBoundingClientRect();
      return { overflow: document.documentElement.scrollWidth - innerWidth, panelTop: rect.top, panelHeight: rect.height, viewport: innerHeight, hudTop: hudRect.top, hudVisible: hudRect.top < innerHeight && hudRect.bottom > 0 };
    });
    assert.ok(mobile.overflow <= 0, 'mobile horizontal overflow: ' + mobile.overflow);
    assert.ok(mobile.panelTop > mobile.viewport * .4 && mobile.panelTop < mobile.viewport * .7, 'panel must dock below the stage: top ' + mobile.panelTop);
    assert.ok(mobile.panelHeight <= mobile.viewport * .6, 'panel should not eat the whole stage');
    assert.equal(mobile.hudVisible, true, 'signature HUD must be on the mobile panel');
    await page.locator('#steps [data-stage="5"]').click();
    await page.waitForTimeout(1800);
    assert.equal(await page.evaluate(() => lessonApp.state.stage), 5);
    assert.ok((await page.locator('#stage-title').innerText()).includes('集流环'));
    const mobileHud = await page.evaluate(() => {
      const rect = document.getElementById('phys-hud').getBoundingClientRect();
      const wave = document.getElementById('hud-wave').getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom, visible: rect.top < innerHeight && rect.bottom > 0 && wave.width > 100 };
    });
    assert.equal(mobileHud.visible, true, 'mobile HUD must be on screen');
    await page.locator('#steps [data-stage="0"]').click();
    await page.waitForTimeout(600);
    await page.locator('#run').click();
    await page.waitForFunction(() => lessonApp.state.elapsed > .15, null, { timeout: 10000 });
    await page.locator('#run').click();
    await page.locator('#reset').click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(output, 'verified-mobile.png') });
    await page.setViewportSize({ width: 1440, height: 1080 });
    await page.waitForTimeout(800);

    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    const baseline = JSON.parse(fs.readFileSync(path.join(__dirname, 'baseline.json'), 'utf8'));
    const root = path.resolve(__dirname, '../..');
    for (const [f, hash] of Object.entries(baseline)) {
      assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex'), hash, 'Original changed: ' + f);
    }
    const result = {
      offline: true,
      externalRequests: external.length,
      errors,
      title,
      stages: 7,
      instrumentHud: { waveform: true, gauge: true, readouts: true, frozenBadge: true, measuredFrequency: Number(live.freq) },
      pause: true,
      turnsScale: Number(ratio.toFixed(2)),
      fieldZero: { peak: b0.peak, flux: b0.flux, emf: b0.emf },
      rpmZero: { peak: n0.peak, emf: n0.emf, freezeDisabled: true },
      resistance: { peakConstant: true, peakCurrentRatio: Number((Number(r10.peakCurrent) / Number(r100.peakCurrent)).toFixed(2)) },
      freeze: { theta: frozen.theta, flux: frozen.flux, emf: frozen.emf, phiNorm: frozen.phiNorm, emfNorm: frozen.emfNorm },
      reverse: { rpm: revSample.rpm, freq: revSample.freq, sign: revSample.sign, eMatchesSin: true },
      slipRings: { completeRings: 2, noCommutator: true },
      reset: true,
      orbit: true,
      wheel: true,
      mobile: { overflow: mobile.overflow, panelDockedBelow: true, hudVisible: true },
      stageLabels: seen,
      oldFilesUnchanged: Object.keys(baseline).length,
      profile,
      visualAcceptance: 'pending-user-review'
    };
    fs.writeFileSync(path.join(output, 'functional-verification.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result));
    await context.close();
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
