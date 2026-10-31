# -*- coding: utf-8 -*-
import io
p = 'physics-hud.js'
s = io.open(p, encoding='utf-8').read()
rep = [
("let lastParams = '', lastT = null, lastDrawKey = '', lastDrawAt = 0;",
 "let lastParams = '', lastT = null, lastDrawKey = '', lastDrawAt = 0, lastPhase = null;"),
("""    if (s.playing) {
      if (mode !== 'live') {""",
 """    if (!s.playing && lastPhase !== null) {
      const jump = Math.abs(((s.phase - lastPhase + Math.PI) % TAU + TAU) % TAU - Math.PI);
      if (jump > 0.3) {
        mode = 'preview'; samples = []; triggers = []; crossings = []; measured = null;
        rebuildPreview(s);
      }
    }
    lastPhase = s.phase;
    if (s.playing) {
      if (mode !== 'live') {"""),
("const key = [mode, Math.round(tNow * 30), s.stage, lastParams, measured != null ? measured.toFixed(3) : '', s.frozen ? 1 : 0].join('|');",
 "const key = [mode, Math.round(tNow * 30), s.stage, lastParams, measured != null ? measured.toFixed(3) : '', s.frozen ? 1 : 0, Math.round(s.phase * 10)].join('|');"),
("ctx.fillStyle = 'rgba(178,206,214,.85)'; ctx.font = '600 13px Consolas, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';",
 "ctx.fillStyle = 'rgba(178,206,214,.9)'; ctx.font = '600 20px Consolas, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';"),
("ctx.strokeStyle = '#ffc766'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(L, 16); ctx.lineTo(L + 24, 16); ctx.stroke();\n    ctx.fillStyle = '#ffd995'; ctx.font = '600 14px Consolas, monospace'; ctx.fillText('e(t)', L + 30, 16);",
 "ctx.strokeStyle = '#ffc766'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(L, 16); ctx.lineTo(L + 28, 16); ctx.stroke();\n    ctx.fillStyle = '#ffd995'; ctx.font = '600 20px Consolas, monospace'; ctx.fillText('e(t)', L + 36, 16);"),
("ctx.strokeStyle = 'rgba(79,209,197,.6)'; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(L + 92, 16); ctx.lineTo(L + 114, 16); ctx.stroke(); ctx.setLineDash([]);\n    ctx.fillStyle = 'rgba(120,220,210,.9)'; ctx.fillText('Φ/Φₘ', L + 120, 16);",
 "ctx.strokeStyle = 'rgba(79,209,197,.6)'; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(L + 112, 16); ctx.lineTo(L + 138, 16); ctx.stroke(); ctx.setLineDash([]);\n    ctx.fillStyle = 'rgba(120,220,210,.95)'; ctx.fillText('Φ/Φₘ', L + 144, 16);"),
("ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(214,232,236,.92)'; ctx.font = '600 14px Consolas, monospace';\n    ctx.fillText('Eₘ = ' + peak.toFixed(1) + ' V', Rt, 16);",
 "ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(214,232,236,.95)'; ctx.font = '600 20px Consolas, monospace';\n    ctx.fillText('Eₘ = ' + peak.toFixed(1) + ' V', Rt, 16);"),
("ctx.font = '600 12px \"Microsoft YaHei\", Arial'; ctx.textAlign = 'left';\n    ctx.fillText(mode === 'live' ? '● 实时采样' : mode === 'frozen' ? '❚❚ 已冻结' : '预览（未运行）', L, 33);",
 "ctx.font = '600 17px \"Microsoft YaHei\", Arial'; ctx.textAlign = 'left';\n    ctx.fillText(mode === 'live' ? '● 实时采样' : mode === 'frozen' ? '❚❚ 已冻结' : '预览（未运行）', L, 34);"),
("ctx.font = '600 13px Consolas, monospace';\n      ctx.fillText('T = ' + (b - a).toFixed(2) + ' s   f = ' + fNow.toFixed(2) + ' Hz', Rt, 33);",
 "ctx.font = '600 19px Consolas, monospace';\n      ctx.fillText('T = ' + (b - a).toFixed(2) + ' s   f = ' + fNow.toFixed(2) + ' Hz', Rt, 34);"),
("ctx.fillStyle = 'rgba(160,188,196,.7)';\n      ctx.font = '600 12px Consolas, monospace';",
 "ctx.fillStyle = 'rgba(160,188,196,.75)';\n      ctx.font = '600 17px Consolas, monospace';"),
("ctx.strokeStyle = '#ffc766'; ctx.lineWidth = 2.7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';",
 "ctx.strokeStyle = '#ffc766'; ctx.lineWidth = 3.6; ctx.lineJoin = 'round'; ctx.lineCap = 'round';"),
("ctx.fillStyle = '#4fd1c5'; ctx.font = '600 12px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';",
 "ctx.fillStyle = '#4fd1c5'; ctx.font = '600 17px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';"),
("""    // time labels
    ctx.fillStyle = 'rgba(158,190,199,.85)'; ctx.font = '600 12px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    const ticks = 5;
    for (let i = 0; i <= ticks; i++) {
      const t = t0 + win * i / ticks;
      const x = clamp(X(t), L, Rt);
      ctx.fillText((i === ticks ? win.toFixed(2) + ' s' : (win * i / ticks).toFixed(1)), x, B + 6);
    }
    ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(140,172,182,.7)'; ctx.fillText('t（窗口内）', L, B + 6);""",
 """    // time labels (seconds; the window width is readable directly)
    ctx.fillStyle = 'rgba(158,190,199,.9)'; ctx.font = '600 17px Consolas, monospace'; ctx.textBaseline = 'top';
    const ticks = 5;
    for (let i = 0; i <= ticks; i++) {
      const t = t0 + win * i / ticks;
      const x = clamp(X(t), L, Rt);
      ctx.textAlign = i === 0 ? 'left' : i === ticks ? 'right' : 'center';
      ctx.fillText((i === ticks ? win.toFixed(2) + ' s' : (win * i / ticks).toFixed(1)), x, B + 7);
    }"""),
("const cx = w / 2, cy = h - 32, R = Math.min(w / 2 - 30, h - 64);",
 "const cx = w / 2, cy = h - 36, R = 150;"),
("ctx.fillStyle = 'rgba(206,228,232,.9)'; ctx.font = '600 13px Consolas, monospace';",
 "ctx.fillStyle = 'rgba(206,228,232,.92)'; ctx.font = '600 22px Consolas, monospace';"),
("ctx.fillText(v === 0 ? '0' : (v > 0 ? '+1' : '−1'), cx + Math.cos(a) * (R + 30), cy + Math.sin(a) * (R + 30));",
 "ctx.fillText(v === 0 ? '0' : (v > 0 ? '+1' : '−1'), cx + Math.cos(a) * (R + 34), cy + Math.sin(a) * (R + 34));"),
("needle(emf, '#ffc766', 128, 3.4);\n    needle(phi, '#4fd1c5', 116, 3);",
 "needle(emf, '#ffc766', 126, 5);\n    needle(phi, '#4fd1c5', 112, 4.4);"),
("ctx.font = '600 12px \"Microsoft YaHei\", Arial'; ctx.textBaseline = 'middle';\n    ctx.textAlign = 'left'; ctx.fillStyle = '#4fd1c5'; ctx.fillText('Φ / Φₘ', 12, h - 12);\n    ctx.textAlign = 'right'; ctx.fillStyle = '#ffc766'; ctx.fillText('e / Eₘ', w - 12, h - 12);\n    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(190,216,222,.75)'; ctx.font = '600 11px \"Microsoft YaHei\", Arial';\n    ctx.fillText('双指针 · Φ 与 e 同表', cx, 18);",
 "ctx.font = '600 20px \"Microsoft YaHei\", Arial'; ctx.textBaseline = 'middle';\n    ctx.textAlign = 'left'; ctx.fillStyle = '#4fd1c5'; ctx.fillText('Φ / Φₘ', 12, h - 14);\n    ctx.textAlign = 'right'; ctx.fillStyle = '#ffc766'; ctx.fillText('e / Eₘ', w - 12, h - 14);\n    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(190,216,222,.8)'; ctx.font = '600 18px \"Microsoft YaHei\", Arial';\n    ctx.fillText('双指针 · Φ 与 e 同表', cx, 18);"),
]
for a, b in rep:
    if a not in s:
        raise SystemExit('MISS: ' + a[:80])
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
