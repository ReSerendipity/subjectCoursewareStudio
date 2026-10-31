(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = $('phys-hud');
  if (!root) return;
  const wave = $('hud-wave'), wctx = wave.getContext('2d');
  const gauge = $('hud-gauge'), gctx = gauge.getContext('2d');
  const badge = $('hud-badge'), reverseTag = $('hud-reverse');
  const freezeBtn = $('hud-freeze'), freezePath = $('hud-freeze-path'), freezeText = $('hud-freeze-text');
  const TAU = Math.PI * 2;
  let model = null;
  let mode = 'preview';
  let samples = [], previewBuf = [], previewTrig = [], previewWin = 6;
  let triggers = [], crossings = [];
  let sampleCount = 0, measured = null;
  let lastParams = '', lastT = null, lastDrawKey = '', lastDrawAt = 0, lastPhase = null, previewStale = false;
  let frozenUI = false, wasFrozen = false;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const windowFor = f => f > 0 ? clamp(5 / f, 2.2, 11) : 6;
  const setText = (id, value) => { const el = $(id); if (el && el.textContent !== value) el.textContent = value; };
  const signed = (v, digits) => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(digits);

  function rebuildPreview(s) {
    const f = Math.abs(s.rpm) / 60;
    const win = windowFor(f);
    const omega = s.rpm * TAU / 60;
    const N = 420, step = win / N, end = s.t;
    const out = [], tr = [];
    for (let i = 0; i <= N; i++) {
      const t = end - win + i * step;
      const th = s.phase + omega * (t - end);
      out.push({ t, e: s.peakEmf * Math.sin(th), phi: s.fluxMax * Math.cos(th), phase: th });
    }
    if (Math.abs(omega) > 1e-9) {
      const th0 = s.phase - omega * win, th1 = s.phase;
      const lo = Math.min(th0, th1), hi = Math.max(th0, th1);
      const k0 = Math.ceil((lo + 1e-9) / TAU), k1 = Math.floor((hi - 1e-9) / TAU);
      for (let k = k0; k <= k1; k++) {
        const th = k * TAU;
        const t = end + (th - s.phase) / omega;
        if (t >= end - win - 1e-6 && t <= end + 1e-6) tr.push(t);
      }
    }
    previewBuf = out; previewTrig = tr.sort((a, b) => a - b); previewWin = win;
  }

  function appendLive(s) {
    const prev = samples.length ? samples[samples.length - 1] : null;
    const cur = { t: s.t, e: s.emf, phi: s.flux, phase: s.phase };
    if (prev) {
      if (prev.e <= 0 && cur.e > 0 && cur.e !== prev.e) {
        const t = prev.t + (0 - prev.e) / (cur.e - prev.e) * (cur.t - prev.t);
        if (Number.isFinite(t)) { crossings.push(t); while (crossings.length > 12) crossings.shift(); }
      }
      const a = prev.phase, b = cur.phase;
      if (Math.abs(b - a) > 1e-9) {
        const dir = b > a ? 1 : -1;
        const k = dir > 0 ? Math.ceil((a + 1e-9) / TAU) : Math.floor((a - 1e-9) / TAU);
        const th = k * TAU;
        const inside = dir > 0 ? (th >= a - 1e-9 && th <= b + 1e-9) : (th <= a + 1e-9 && th >= b - 1e-9);
        if (inside) {
          const t = prev.t + (th - a) / (b - a) * (cur.t - prev.t);
          if (Number.isFinite(t)) { triggers.push(t); while (triggers.length > 12) triggers.shift(); }
        }
      }
    }
    samples.push(cur); sampleCount++;
    const f = Math.abs(s.rpm) / 60;
    const win = windowFor(f);
    const cutoff = s.t - win - 1.5;
    while (samples.length > 2 && samples[0].t < cutoff) samples.shift();
    while (crossings.length && crossings[0] < s.t - win) crossings.shift();
    while (triggers.length && triggers[0] < s.t - win) triggers.shift();
    if (crossings.length >= 2) {
      const arr = crossings.slice(-8);
      const span = arr[arr.length - 1] - arr[0];
      measured = span > 1e-6 ? (arr.length - 1) / span : null;
    } else measured = null;
  }

  function sample(s, m) {
    model = m;
    const params = [s.rpm, s.field, s.turns, s.resistance].join('|');
    const paramsChanged = params !== lastParams;
    if (paramsChanged) {
      lastParams = params; crossings = []; measured = null;
      if (!s.playing) { mode = 'preview'; rebuildPreview(s); }
    }
    if (!s.playing && lastPhase !== null) {
      const jump = Math.abs(((s.phase - lastPhase + Math.PI) % TAU + TAU) % TAU - Math.PI);
      if (jump > 0.3) {
        mode = 'preview'; samples = []; triggers = []; crossings = []; measured = null;
        rebuildPreview(s);
      }
    }
    lastPhase = s.phase;
    if (s.playing) {
      if (mode !== 'live') {
        if (mode === 'preview') { samples = previewBuf.slice(); triggers = previewTrig.slice(); }
        mode = 'live';
      }
      if (lastT === null || s.t > lastT + 1e-6) { appendLive(s); lastT = s.t; }
    } else {
      if (mode === 'live') mode = 'frozen';
      if (mode === 'preview' && (previewStale || !previewBuf.length || paramsChanged)) { rebuildPreview(s); previewStale = false; }
    }
    if (s.stage !== undefined) {
      root.dataset.stage = String(s.stage);
      root.classList.toggle('flux-stage', s.stage === 3);
    }
    updateUI(s);
    maybeDraw(s);
  }

  function updateUI(s) {
    const theta = s.theta, flux = s.flux, emf = s.emf, peak = s.peakEmf;
    const current = emf / s.resistance, peakCurrent = peak / s.resistance;
    const phiNorm = s.fluxMax > 1e-9 ? clamp(flux / s.fluxMax, -1, 1) : 0;
    const emfNorm = peak > 1e-9 ? clamp(emf / peak, -1, 1) : 0;
    const theoryF = Math.abs(s.rpm) / 60;
    setText('hud-flux', signed(flux, 3));
    setText('hud-emf', signed(emf, 1));
    setText('hud-theta', theta.toFixed(1) + '°');
    setText('hud-current', signed(current, 2));
    setText('hud-peak', peak.toFixed(1));
    setText('hud-peak-current', peakCurrent.toFixed(2));
    setText('hud-freq', measured != null ? measured.toFixed(2) : '—');
    setText('hud-period', measured != null ? (1 / measured).toFixed(3) : (theoryF > 0 ? (1 / theoryF).toFixed(3) : '∞'));
    setText('hud-theory', 'f理论 = |n|/60 = ' + theoryF.toFixed(2) + ' Hz');
    const winNow = mode === 'preview' ? previewWin : windowFor(measured || theoryF);
    setText('hud-window', '窗口 ' + winNow.toFixed(2) + ' s · 波形以 θ=0 为触发点');
    root.dataset.mode = mode;
    root.dataset.samples = String(sampleCount);
    root.dataset.rpm = String(s.rpm);
    root.dataset.sign = String(Math.sign(s.rpm));
    root.dataset.frozen = s.frozen ? '1' : '0';
    root.dataset.freq = measured != null ? measured.toFixed(3) : '';
    root.dataset.peak = peak.toFixed(3);
    root.dataset.peakCurrent = peakCurrent.toFixed(3);
    root.dataset.flux = flux.toFixed(4);
    root.dataset.emf = emf.toFixed(3);
    root.dataset.theta = theta.toFixed(2);
    root.dataset.phiNorm = phiNorm.toFixed(4);
    root.dataset.emfNorm = emfNorm.toFixed(4);
    root.dataset.window = winNow.toFixed(2);
    root.dataset.crossings = String(crossings.length);
    root.dataset.liveSamples = String(sampleCount);
    root.dataset.lastT = lastT == null ? '' : lastT.toFixed(3);
    if (reverseTag) reverseTag.hidden = !(s.rpm < 0);
    // freeze button state
    const rpm = Math.abs(Number(s.rpm));
    freezeBtn.disabled = !s.frozen && rpm < 6;
    freezeBtn.title = freezeBtn.disabled ? '转速低于 ±6 r/min：先把 n 调大，再定格 θ=0' : (s.frozen ? '继续转动线圈' : '转到下一个 θ=0 并暂停');
    freezeText.textContent = s.frozen ? '继续转动' : '定格 θ=0';
    freezePath.setAttribute('d', s.frozen ? 'M8 5.5l11 6.5-11 6.5z' : 'M7 5h4v14H7zM13 5h4v14h-4z');
    freezeBtn.setAttribute('aria-pressed', String(!!s.frozen));
    // badge
    let kind = '', text = '';
    if (s.pendingFreeze) { kind = 'seeking'; text = '正在转到 θ = 0 …'; }
    else if (s.frozen) {
      kind = 'frozen';
      text = s.field > 0 ? '已定格 θ = 0° · Φ 最大 · e = 0' : '已定格 θ = 0° · B = 0 · Φ = 0 · e = 0';
    } else if (!s.playing && Math.abs(Math.sin(s.phase)) < 0.002) {
      kind = 'zero';
      text = s.field > 0 ? 'θ = 0° · Φ 最大 · e = 0' : 'θ = 0° · B = 0 · Φ = 0 · e = 0';
    }
    if (kind) { badge.hidden = false; badge.dataset.kind = kind; badge.textContent = text; }
    else badge.hidden = true;
    if (s.frozen && !wasFrozen) {
      const run = $('run');
      if (run && lessonApp && !lessonApp.state.playing) {
        run.setAttribute('aria-pressed', 'false');
        const icon = $('run-icon'); if (icon) icon.textContent = '▶';
        const txt = $('run-text'); if (txt) txt.textContent = '开始转动线圈';
        const tag = $('state-tag'); if (tag) tag.textContent = '已定格 θ=0';
      }
    }
    wasFrozen = !!s.frozen;
    frozenUI = !!s.frozen;
  }

  function maybeDraw(s) {
    const tNow = mode === 'preview' ? s.t : (samples.length ? samples[samples.length - 1].t : s.t);
    const key = [mode, Math.round(tNow * 30), s.stage, lastParams, measured != null ? measured.toFixed(3) : '', s.frozen ? 1 : 0, Math.round(s.phase * 10)].join('|');
    if (key === lastDrawKey) return;
    const now = performance.now();
    if (mode === 'live' && now - lastDrawAt < 32) return;
    lastDrawKey = key; lastDrawAt = now;
    drawWave(s); drawGauge(s);
  }

  function drawWave(s) {
    const w = wave.width, h = wave.height, ctx = wctx;
    const isPreview = mode === 'preview';
    const data = isPreview ? previewBuf : samples;
    const theoryF = Math.abs(s.rpm) / 60;
    const win = isPreview ? previewWin : windowFor(measured || theoryF);
    const tNow = isPreview ? s.t : (data.length ? data[data.length - 1].t : s.t);
    const t0 = tNow - win;
    const peak = Math.max(1e-9, s.peakEmf), fluxMax = s.fluxMax;
    const L = 54, Rt = w - 14, T = 46, B = h - 28;
    const cy = (T + B) / 2, amp = (B - T) / 2 - 8;
    const X = t => L + (t - t0) / win * (Rt - L);
    const Ye = e => cy - (e / peak) * amp;
    const Yp = v => cy - v * amp;
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#081b25'); bg.addColorStop(1, '#06121a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(110,180,196,.18)'; ctx.lineWidth = 1;
    ctx.strokeRect(L - .5, T - .5, Rt - L + 1, B - T + 1);
    ctx.save();
    ctx.strokeStyle = 'rgba(120,180,196,.10)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i++) { const x = L + (Rt - L) * i / 10; ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, B); ctx.stroke(); }
    for (const v of [-1, -.5, .5, 1]) { const y = Yp(v); ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(Rt, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(190,225,232,.28)'; ctx.beginPath(); ctx.moveTo(L, cy); ctx.lineTo(Rt, cy); ctx.stroke();
    ctx.restore();
    // axis labels
    ctx.fillStyle = 'rgba(178,206,214,.9)'; ctx.font = '600 20px Consolas, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText('+Eₘ', L - 7, T + 8); ctx.fillText('0', L - 7, cy); ctx.fillText('−Eₘ', L - 7, B - 6);
    // top band
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#ffc766'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(L, 16); ctx.lineTo(L + 28, 16); ctx.stroke();
    ctx.fillStyle = '#ffd995'; ctx.font = '600 20px Consolas, monospace'; ctx.fillText('e(t)', L + 36, 16);
    ctx.strokeStyle = 'rgba(79,209,197,.6)'; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(L + 112, 16); ctx.lineTo(L + 138, 16); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(120,220,210,.95)'; ctx.fillText('Φ/Φₘ', L + 144, 16);
    ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(214,232,236,.95)'; ctx.font = '600 20px Consolas, monospace';
    ctx.fillText('Eₘ = ' + peak.toFixed(1) + ' V', Rt, 16);
    ctx.fillStyle = mode === 'live' ? '#7fe3c4' : mode === 'frozen' ? '#ffc766' : '#8fb6c4';
    ctx.font = '600 17px "Microsoft YaHei", Arial'; ctx.textAlign = 'left';
    ctx.fillText(mode === 'live' ? '● 实时采样' : mode === 'frozen' ? '❚❚ 已冻结' : '预览（未运行）', L, 34);
    // period text
    const tr = (isPreview ? previewTrig : triggers).filter(t => t >= t0 - 1e-6 && t <= tNow + 1e-6);
    if (tr.length >= 2) {
      const a = tr[tr.length - 2], b = tr[tr.length - 1];
      const fNow = b > a ? 1 / (b - a) : 0;
      ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(195,223,229,.9)';
      ctx.font = '600 19px Consolas, monospace';
      ctx.fillText('T = ' + (b - a).toFixed(2) + ' s   f = ' + fNow.toFixed(2) + ' Hz', Rt, 34);
    } else {
      ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(160,188,196,.75)';
      ctx.font = '600 17px Consolas, monospace';
      ctx.fillText('等待完整周期…', Rt, 33);
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(L, T, Rt - L, B - T); ctx.clip();
    // phi curve
    if (fluxMax > 1e-9) {
      ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = 'rgba(79,209,197,.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); let started = false;
      for (const d of data) {
        if (d.t < t0 - 1e-6 || d.t > tNow + 1e-6) continue;
        const x = X(d.t), y = Yp(d.phi / fluxMax);
        if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.restore();
    }
    // e fill
    if (data.length) {
      ctx.beginPath(); let started = false;
      for (const d of data) {
        if (d.t < t0 - 1e-6 || d.t > tNow + 1e-6) continue;
        const x = X(d.t), y = Ye(d.e);
        if (!started) { ctx.moveTo(x, cy); ctx.lineTo(x, y); started = true; } else ctx.lineTo(x, y);
      }
      if (started) {
        const last = data[data.length - 1];
        ctx.lineTo(X(Math.min(last.t, tNow)), cy); ctx.closePath();
        const g = ctx.createLinearGradient(0, T, 0, B);
        g.addColorStop(0, 'rgba(255,199,102,.13)'); g.addColorStop(1, 'rgba(255,199,102,0)');
        ctx.fillStyle = g; ctx.fill();
      }
    }
    // e line
    ctx.save(); ctx.shadowColor = 'rgba(255,183,77,.5)'; ctx.shadowBlur = 7;
    ctx.strokeStyle = '#ffc766'; ctx.lineWidth = 3.6; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); let began = false;
    for (const d of data) {
      if (d.t < t0 - 1e-6 || d.t > tNow + 1e-6) continue;
      const x = X(d.t), y = Ye(d.e);
      if (!began) { ctx.moveTo(x, y); began = true; } else ctx.lineTo(x, y);
    }
    ctx.stroke(); ctx.restore();
    // triggers
    for (let i = 0; i < tr.length; i++) {
      const x = X(tr[i]), latest = i === tr.length - 1;
      ctx.save(); ctx.setLineDash([4, 5]); ctx.strokeStyle = latest ? 'rgba(79,209,197,.66)' : 'rgba(79,209,197,.24)';
      ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, B); ctx.stroke(); ctx.restore();
      ctx.fillStyle = latest ? '#4fd1c5' : 'rgba(79,209,197,.5)';
      ctx.beginPath(); ctx.arc(x, cy, latest ? 3.6 : 2.2, 0, 7); ctx.fill();
      if (latest) {
        ctx.fillStyle = '#4fd1c5'; ctx.font = '600 17px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('θ=0', clamp(x, L + 22, Rt - 22), T + 13);
      }
    }
    // now marker
    if (data.length) {
      const last = data[data.length - 1];
      const x = clamp(X(last.t), L, Rt), y = Ye(last.e);
      ctx.fillStyle = '#fff5e2'; ctx.beginPath(); ctx.arc(x, y, 4.4, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,199,102,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 8.5, 0, 7); ctx.stroke();
    }
    ctx.restore();
    // time labels (seconds; the window width is readable directly)
    ctx.fillStyle = 'rgba(158,190,199,.9)'; ctx.font = '600 17px Consolas, monospace'; ctx.textBaseline = 'top';
    const ticks = 5;
    for (let i = 0; i <= ticks; i++) {
      const t = t0 + win * i / ticks;
      const x = clamp(X(t), L, Rt);
      ctx.textAlign = i === 0 ? 'left' : i === ticks ? 'right' : 'center';
      ctx.fillText((i === ticks ? win.toFixed(2) + ' s' : (win * i / ticks).toFixed(1)), x, B + 7);
    }
  }

  function drawGauge(s) {
    const w = gauge.width, h = gauge.height, ctx = gctx;
    const phi = s.fluxMax > 1e-9 ? clamp(s.flux / s.fluxMax, -1, 1) : 0;
    const emf = s.peakEmf > 1e-9 ? clamp(s.emf / s.peakEmf, -1, 1) : 0;
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0a1c26'); bg.addColorStop(1, '#06131a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h - 36, R = 150;
    const sweep = 1.02;
    // bezel
    ctx.strokeStyle = 'rgba(130,190,200,.18)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, R + 12, -Math.PI / 2 - sweep - .08, -Math.PI / 2 + sweep + .08); ctx.stroke();
    // arc band
    ctx.strokeStyle = 'rgba(155,205,214,.20)'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2 - sweep, -Math.PI / 2 + sweep); ctx.stroke();
    // ticks
    for (let i = 0; i <= 10; i++) {
      const v = -1 + i / 5, a = -Math.PI / 2 + v * sweep;
      const major = i % 5 === 0 || i === 5;
      const r1 = R + (major ? 7 : 4), r2 = R + 17;
      ctx.strokeStyle = major ? 'rgba(226,240,242,.9)' : 'rgba(160,195,202,.5)';
      ctx.lineWidth = major ? 2.4 : 1.4;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); ctx.stroke();
      if (major) {
        ctx.fillStyle = 'rgba(206,228,232,.92)'; ctx.font = '600 22px Consolas, monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(v === 0 ? '0' : (v > 0 ? '+1' : '−1'), cx + Math.cos(a) * (R + 34), cy + Math.sin(a) * (R + 34));
      }
    }
    // needles
    function needle(value, color, length, width) {
      const a = -Math.PI / 2 + value * sweep;
      ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 8;
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - Math.cos(a) * 14, cy - Math.sin(a) * 14); ctx.lineTo(cx + Math.cos(a) * length, cy + Math.sin(a) * length); ctx.stroke();
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * length, cy + Math.sin(a) * length, width + 1.2, 0, 7); ctx.fill();
      ctx.restore();
    }
    needle(emf, '#ffc766', 126, 5);
    needle(phi, '#4fd1c5', 112, 4.4);
    // hub
    ctx.fillStyle = '#12262e'; ctx.beginPath(); ctx.arc(cx, cy, 13, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c8a25a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(cx, cy, 13, 0, 7); ctx.stroke();
    ctx.fillStyle = '#e8d9b4'; ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, 7); ctx.fill();
    // labels
    ctx.font = '600 20px "Microsoft YaHei", Arial'; ctx.textBaseline = 'middle';
    ctx.textAlign = 'left'; ctx.fillStyle = '#4fd1c5'; ctx.fillText('Φ / Φₘ', 12, h - 14);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffc766'; ctx.fillText('e / Eₘ', w - 12, h - 14);
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(190,216,222,.8)'; ctx.font = '600 18px "Microsoft YaHei", Arial';
    ctx.fillText('双指针 · Φ 与 e 同表', cx, 18);
  }

  freezeBtn.addEventListener('click', () => {
    if (!model) return;
    if (frozenUI) {
      frozenUI = false;
      const st = window.lessonApp && lessonApp.state;
      if (st && !st.playing) $('run').click();
      return;
    }
    const st = window.lessonApp && lessonApp.state;
    if (!st) return;
    const rpm = Math.abs(Number(st.values.rpm));
    if (rpm < 6) return;
    if (!st.playing) $('run').click();
    model.freezeAtZero();
  });

  window.PhysicsHUD = {
    sample,
    preview() {
      mode = 'preview'; samples = []; triggers = []; crossings = []; measured = null;
      previewBuf = []; previewTrig = []; previewStale = true; lastT = null;
      root.dataset.mode = 'preview'; root.dataset.freq = '';
    },
    stage(i) {
      root.dataset.stage = String(i);
      root.classList.toggle('flux-stage', i === 3);
    },
    reset() {
      mode = 'preview'; samples = []; previewBuf = []; previewTrig = []; triggers = []; crossings = [];
      sampleCount = 0; measured = null; lastParams = ''; lastT = null; lastDrawKey = ''; wasFrozen = false; frozenUI = false;
      previewStale = true;
      root.dataset.mode = 'preview'; root.dataset.samples = '0'; root.dataset.freq = '';
    }
  };
})();
