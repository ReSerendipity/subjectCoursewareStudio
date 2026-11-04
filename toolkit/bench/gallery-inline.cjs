/* 九科视觉验收图集（内联版）。
   上一版用 <img src="sheets/xxx.png"> 相对路径，面板里全部裂图——快照页不保证能取到同目录资产。
   这版把拼图直接 base64 内联，并按页面字节预算自动分页（面板对片段有 1MB 上限）。 */
const fs = require('node:fs'), path = require('node:path');
const { readPng } = require('./png-luma.cjs');
const { writePng } = require('./png-encode.cjs');
/* 两个外部路径都不写死本机用户名：仓库按本文件位置往上推，
   可视化目录只能由调用方给（写死的话入仓副本会被 scrub 改成跑不通的占位符）。 */
const REPO = process.env.COURSEWARE_REPO || path.resolve(__dirname, '..', '..', '..', '..', '..', 'APP', 'repository', 'Subject-Courseware-Studio');
const ACC = path.resolve(__dirname, 'acceptance');
const VIS = process.env.VIS_DIR;
if (!VIS) throw new Error('需要 VIS_DIR 指向本会话的 chat-session-visualizations/<id>/visualizations 目录');
const LEDGER = JSON.parse(fs.readFileSync(path.join(REPO, 'docs/ledger.json'), 'utf8'));
const rows = Array.isArray(LEDGER) ? LEDGER : Object.values(LEDGER);
const va = JSON.parse(fs.readFileSync(path.join(ACC, 'visual-audit.json'), 'utf8'));
const la = JSON.parse(fs.readFileSync(path.join(ACC, 'layout-audit.json'), 'utf8'));
const ID = { 化学: 'chemistry', 语文: 'chinese', 数学: 'math', 英文: 'english', 物理: 'physics', 生物: 'biology', 历史: 'history', 地理: 'geography', 政治: 'politics' };
const CELL = +(process.env.SHEET_CELL || 300), QUANT = +(process.env.SHEET_QUANT || 3), BUDGET = +(process.env.PAGE_BUDGET || 900 * 1024);
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
const refMed = med(va.rows.find(r => r.cn === '化学').dens);
const DIG = { 0: '01110', 1: '00100', 2: '01110', 3: '11110', 4: '00010', 5: '11111', 6: '00110', 7: '11111', 8: '01110', 9: '01110', M: '10001' };
const GLY = {
  0: ['01110', '10001', '10011', '10101', '11001', '10001', '01110'], 1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00010', '00100', '01000', '11111'], 3: ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'], 5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'], 7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'], 9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
};
void DIG;

function sheetOf(dir, cell, quant) {
  const stageOf = f => (f.match(/^(\d+)-/) ? RegExp.$1 : 'M');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.png')).sort((a, b) => {
    const A = stageOf(a) === 'M' ? 1e9 : +stageOf(a), B = stageOf(b) === 'M' ? 1e9 : +stageOf(b); return A - B;
  });
  const cellH = Math.round(cell * 9 / 16), gap = 6, pad = 6, cols = 4, rowsN = Math.ceil(files.length / cols);
  const W = pad * 2 + cols * cell + (cols - 1) * gap, H = pad * 2 + rowsN * (cellH + 14) + (rowsN - 1) * gap;
  const buf = Buffer.alloc(W * H * 3, 20);
  const put = (x, y, r, g, b) => { const p = (y * W + x) * 3; if (p >= 0 && p + 2 < buf.length) { buf[p] = r; buf[p + 1] = g; buf[p + 2] = b; } };
  files.forEach((f, i) => {
    const img = readPng(path.join(dir, f));
    const s = Math.min(cell / img.w, cellH / img.h), dw = Math.round(img.w * s), dh = Math.round(img.h * s);
    const col = i % cols, row = (i / cols) | 0;
    const ox = pad + col * (cell + gap), oy = pad + 14 + row * (cellH + 14 + gap);
    for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) {
      const sy = Math.min(img.h - 1, Math.floor(y / s)), sx = Math.min(img.w - 1, Math.floor(x / s));
      const o = (sy * img.w + sx) * img.ch;
      put(ox + x, oy + y, img.px[o], img.px[o + 1], img.px[o + 2]);
    }
    const st = stageOf(f), gl = GLY[st] || GLY.M, sc = 2, col2 = st === 'M' ? [255, 120, 200] : [255, 220, 90];
    let cx = ox + 2;
    for (const ch of st) { const g2 = GLY[ch]; if (g2) for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g2[r][c] === '1') for (let dy = 0; dy < sc; dy++) for (let dx = 0; dx < sc; dx++) put(cx + c * sc + dx, oy - 12 + r * sc + dy, ...col2); cx += 6 * sc; }
  });
  return writePng(null, W, H, buf, { quant }).toString('base64');
}

const items = rows.map(l => {
  /* 目录名与图片名都从台账字段派生：原先靠中文名硬映射表，加一科就漏一次，
     漏了不报错，只是那一科静默消失（和学科清单分散六个工具是同一个病根） */
  const key = l.cn.replace('高中', '');
  const v = l.visual || {}, vr = va.rows.find(r => r.cn === key) || {}, lr = la.rows.find(r => r.cn === key) || {};
  const d = med(vr.dens || [0]);
  return {
    cn: key, id: l.id, verdict: v.verdict || '待判', by: v.by === 'user' ? '用户判定' : v.by === 'agent' ? '制作方自查' : '—',
    d, pct: Math.round(100 * d / refMed), top: vr.maxTopDark ?? '—',
    problems: (vr.flags || []).length + (lr.flags || []).length, font: lr.minFontPx, labels: lr.maxLabels,
    sha: (v.artifactSha || '').slice(0, 12), bound: v.artifactSha ? v.artifactSha.slice(0, 12) === l.sha256.slice(0, 12) : false,
    note: (v.note || '').replace(/</g, '&lt;'),
    b64: sheetOf(path.join(ACC, key), CELL, QUANT)
  };
});

const card = i => `<article class="card">
 <header><h2>${i.cn}<span class="tag ${i.verdict === '通过' ? 'ok' : 'bad'}">${i.verdict}</span><span class="who">${i.by}</span></h2>
 <p class="metrics"><span>密度 <b>${i.d}%</b>＝化学的 ${i.pct}%</span><span>上部近黑峰值 <b>${i.top}%</b></span><span>客观问题 <b>${i.problems}</b></span><span>最小字号 <b>${i.font}px</b></span><span>单段最多标签 <b>${i.labels}</b></span></p></header>
 <img alt="${i.cn} 取景拼图：全景、逐段与移动端" src="data:image/png;base64,${i.b64}">
 <p class="cap">格子里的数字是段号（0＝全景，粉 M＝移动端）</p>
 <details><summary>结论原文</summary><p>${i.note}</p><p class="sha">绑定构建 ${i.sha}${i.bound ? '（与当前产物一致）' : '（与当前产物不符）'}</p></details>
</article>`;

const STYLE = `<style>
 :root{--bg:#f4f7fa;--fg:#12242f;--mut:#5b7384;--card:#fff;--edge:#d7e2ea;--ok:#0f7a4d;--bad:#a8322d}
 [data-theme=dark]{--bg:#0e1620;--fg:#e6eef4;--mut:#8fa5b4;--card:#152130;--edge:#22344a;--ok:#4fd39a;--bad:#ff8b84}
 body{margin:0;padding:18px;background:var(--bg);color:var(--fg);font-family:"Microsoft YaHei","PingFang SC",system-ui,sans-serif}
 h1{font-size:20px;margin:0 0 4px}.sub{color:var(--mut);font-size:12.5px;margin:0 0 12px}
 .note{font-size:12.5px;color:var(--mut);border-left:3px solid var(--edge);padding:6px 10px;margin:0 0 14px;line-height:1.6}
 .bar{display:flex;gap:8px;margin-bottom:14px}.bar button{font:inherit;font-size:12.5px;padding:6px 12px;border-radius:20px;border:1px solid var(--edge);background:var(--card);color:var(--fg);cursor:pointer}
 .card{background:var(--card);border:1px solid var(--edge);border-radius:14px;padding:13px 15px;margin-bottom:14px}
 .card h2{font-size:17px;margin:0 0 7px;display:flex;align-items:center;gap:8px}
 .tag{font-size:11.5px;padding:2px 9px;border-radius:12px;border:1px solid currentColor;color:var(--ok)}.tag.bad{color:var(--bad)}
 .who{font-size:11.5px;color:var(--mut);font-weight:400;margin-left:auto}
 .metrics{display:flex;flex-wrap:wrap;gap:5px 13px;margin:0 0 9px;padding:0;list-style:none;font-size:12px;color:var(--mut)}
 .metrics b{color:var(--fg)}
 img{width:100%;height:auto;display:block;border:1px solid var(--edge);border-radius:8px;background:#000}
 .cap{font-size:11.5px;color:var(--mut);margin:5px 0 0}
 details{font-size:12.5px}summary{cursor:pointer;color:var(--mut)}details p{line-height:1.7;margin:7px 0}
 .sha{font-family:ui-monospace,Consolas,monospace;font-size:11px;color:var(--mut)}
</style>`;
const SCRIPT = `<script>(function(){var t=document.getElementById('theme');if(t)t.addEventListener('click',function(){document.body.dataset.theme=document.body.dataset.theme==='dark'?'':'dark';});})();</script>`;
const head = p => STYLE + `<h1>九科视觉验收图集 · 第 ${p.n}/${p.total} 页</h1><p class="sub">${p.range}｜拼图内联（cell ${CELL}px、${QUANT ? (8 - QUANT) + 'bit 量化' : '无损'}），相对路径图片在面板里取不到，故不用</p>` +
  `<div class="note">化学的「通过」是你亲眼看后给的；其余八科是<b>制作方自查</b>。夜景学科（语文）的密度列与化学不可比：该指标只数相邻灰阶差&gt;18 的边缘，暗面按构造进不了统计。</div>` +
  `<div class="bar"><button id="theme">切换明暗</button></div>`;

fs.mkdirSync(VIS, { recursive: true });
const pages = [];
let cur = [], size = 0;
for (const i of items) {
  const approx = Buffer.byteLength(head({ n: 1, total: 1, range: '' }) + card(i) + SCRIPT);
  if (cur.length && size + approx > BUDGET) { pages.push(cur); cur = []; size = 0; }
  cur.push(i); size += approx;
}
if (cur.length) pages.push(cur);
const out = [];
pages.forEach((pg, k) => {
  const meta = { n: k + 1, total: pages.length, range: pg.map(p => p.cn).join('、') };
  const html = head(meta) + pg.map(card).join('\n') + SCRIPT;
  const file = path.join(VIS, 'gallery-' + (k + 1) + '.html');
  fs.writeFileSync(file, html);
  out.push({ 页: k + 1, 学科: meta.range, KB: +(Buffer.byteLength(html) / 1024).toFixed(0) });
});
console.log(JSON.stringify(out, null, 1));
console.log(`共 ${pages.length} 页 · cell ${CELL} · 量化 ${QUANT}bit · 预算 ${Math.round(BUDGET / 1024)}KB/页`);
