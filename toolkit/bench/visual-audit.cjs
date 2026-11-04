/* 画面客观审计（像素级，零 GPU）：把「好不好看」里能判定的部分先判掉。
   每条都是可证伪的数字，不掺主观评价；判不动的（风格喜不喜欢）留给用户。
   检查项：
   1 空帧/黑帧      mean<6 或 darkPct>60% 或 六分块亮度极差<25
   2 过曝          brightPct>12%（>250 的采样点占比）——「白纸感」这类缺陷的量化形态
   3 主体被面板挡   右侧知识面板约占 x>64% 区域；比较「可见区」与「全图」的内容密度，
                    若可见区明显更空，说明这段的主体被面板压住或根本没进画
   4 内容密度       边缘密度（相邻采样点亮度差>18 的比例）过低=画面寡淡/模型缺失
   5 段间一致性     同一科各段的可见区密度不应差一个数量级（某段突然空=取景失败） */
const fs = require('node:fs'), path = require('node:path');
const { readPng } = require('./png-luma.cjs');
const DIR = path.join(__dirname, 'acceptance');
const PANEL_RIGHT = .64;   // 可见画布占画面宽度比例（1440 下面板约从 x≈930 起）
function analyze(file) {
  const { w, h, ch, px } = readPng(file);
  const step = 3, lum = [];
  for (let y = 0; y < h; y += step) { const row = []; for (let x = 0; x < w; x += step) { const o = (y * w + x) * ch; row.push(ch === 1 ? px[o] : px[o] * .299 + px[o + 1] * .587 + px[o + 2] * .114); } lum.push(row); }
  const H = lum.length, W = lum[0].length;
  const region = (x0, x1) => {
    let sum = 0, n = 0, dark = 0, bright = 0, edge = 0, eN = 0;
    const blocks = new Array(6).fill(0), bc = new Array(6).fill(0);
    for (let y = 1; y < H - 1; y++) for (let x = x0; x < x1; x++) {
      const v = lum[y][x]; sum += v; n++;
      if (v < 6) dark++; if (v > 250) bright++;
      eN++; if (Math.abs(lum[y][x + 1] - v) > 18 || Math.abs(lum[y + 1][x] - v) > 18) edge++;
      const b = Math.min(5, Math.floor(x / ((x1 - x0) / 6))); blocks[b] += v; bc[b]++;
    }
    const means = blocks.map((s, i) => bc[i] ? s / bc[i] : NaN).filter(Number.isFinite);
    return { mean: +(sum / n).toFixed(1), darkPct: +(100 * dark / n).toFixed(1), brightPct: +(100 * bright / n).toFixed(1), edgePct: +(100 * edge / eN).toFixed(1), blockSpread: +(Math.max(...means) - Math.min(...means)).toFixed(1) };
  };
  // 上部近黑占比：可见区上方 40% 里 luma<10 的采样点比例。
  // 阈值 25% 的来由是「已验收的化学这一列是 0」，而画面寡淡最常见的形态就是上半截糊成一片黑；
  // 25% 以下（数学 19.5、语文 17.1）主体仍在、暗部是氛围，25% 以上（英文 43.3）就是背景缺位。
  const x1v = Math.floor(W * PANEL_RIGHT);
  let td = 0, tn = 0;
  for (let y = 1; y < Math.floor(H * .4); y++) for (let x = 0; x < x1v; x++) { tn++; if (lum[y][x] < 10) td++; }
  const topDarkPct = +(100 * td / tn).toFixed(1);
  return { all: region(0, W), visible: region(0, x1v), topDarkPct };
}
const rows = [];
const SUBJECTS = ['化学', '语文', '数学', '英文', '物理', '生物', '历史', '地理', '政治', '通用技术'];
/* 只认这九个目录：改前留档（acceptance-before-<科>）和拼图目录（sheets）都不是科目，
   早先按「凡目录皆科目」把它们当成第 10 科算进了统计 */
for (const cn of fs.readdirSync(DIR).filter(d => fs.statSync(path.join(DIR, d)).isDirectory() && SUBJECTS.includes(d))) {
  const files = fs.readdirSync(path.join(DIR, cn)).filter(f => f.endsWith('.png'));
  const per = files.map(f => ({ f, ...analyze(path.join(DIR, cn, f)) }));
  const flags = [];
  for (const p of per) {
    const mobile = p.f.startsWith('移动');
    if (p.all.mean < 6 || p.all.darkPct > 60) flags.push(`${p.f} 空帧/黑帧（mean ${p.all.mean}, dark ${p.all.darkPct}%）`);
    // 移动端版式天然是「上半天空 + 下半面板」，六分块极差小是设计而非缺陷；
    // 对它只要求画布区仍有内容（边缘密度阈值），否则就是假阳性——第一版就这样误报了 3 科。
    if (!mobile && p.all.blockSpread < 25) flags.push(`${p.f} 画面近乎均匀（六分块极差 ${p.all.blockSpread}）`);
    if (mobile && p.all.edgePct < 3) flags.push(`${p.f} 移动端画布几乎无内容（边缘密度 ${p.all.edgePct}%）`);
    if (p.all.brightPct > 12) flags.push(`${p.f} 过曝（>250 占 ${p.all.brightPct}%）`);
    if (p.visible.edgePct < p.all.edgePct * .45) flags.push(`${p.f} 可见区内容远少于全图（边缘密度 ${p.visible.edgePct}% vs ${p.all.edgePct}%）——主体可能被面板压住或出画`);
    if (p.visible.edgePct < 4) flags.push(`${p.f} 可见区过于寡淡（边缘密度 ${p.visible.edgePct}%）`);
    if (!mobile && p.topDarkPct > 25) flags.push(`${p.f} 上部大面积近黑（可见区上方 40% 里 ${p.topDarkPct}% 的像素 luma<10；化学为 0%）`);
  }
  const dens = per.filter(p => !p.f.startsWith('移动')).map(p => p.visible.edgePct);
  const spread = +(Math.max(...dens) / Math.max(.1, Math.min(...dens))).toFixed(2);
  if (spread > 4) flags.push(`段间密度极差 ${spread}×（最空段 ${per[dens.indexOf(Math.min(...dens))].f} 边缘密度 ${Math.min(...dens)}%）`);
  rows.push({ cn, frames: per.length, dens, minEdge: Math.min(...dens), maxEdge: Math.max(...dens), maxTopDark: Math.max(...per.filter(p => !p.f.startsWith('移动')).map(p => p.topDarkPct)), ratio: spread, flags });
  console.log(`${cn}：${per.length} 张｜可见区边缘密度 ${Math.min(...dens)}–${Math.max(...dens)}%（比 ${spread}×）｜问题 ${flags.length}`);
  for (const f of flags) console.log('   · ' + f);
}
fs.writeFileSync(path.join(DIR, 'visual-audit.json'), JSON.stringify({ panelRight: PANEL_RIGHT, rows }, null, 2));
/* 与已验收参照（化学）比细节密度：这是「比参照空」的客观说法，不掺审美 */
const medOf = arr => arr.slice().sort((a, b) => a - b)[arr.length >> 1];
const ref = rows.find(r => r.cn === '化学');
if (ref) {
  const refMed = medOf(ref.dens);
  console.log(`\n相对已验收参照（化学 可见区边缘密度中位 ${refMed}%）：`);
  for (const r of rows) {
    const m = medOf(r.dens);
    const tag = m < refMed * .5 ? '← 不足参照一半，画面明显更空' : m < refMed * .75 ? '← 偏空' : '';
    console.log(`  ${r.cn} ${m}%（参照的 ${(100 * m / refMed).toFixed(0)}%）${tag}`);
    if (tag && !r.flags.some(f => f.startsWith('相对参照'))) r.flags.push(`相对参照：可见区边缘密度中位 ${m}%，仅化学的 ${(100 * m / refMed).toFixed(0)}%`);
  }
  fs.writeFileSync(path.join(DIR, 'visual-audit.json'), JSON.stringify({ panelRight: PANEL_RIGHT, reference: { cn: '化学', medianEdgePct: refMed }, rows }, null, 2));
}
const total = rows.reduce((a, r) => a + r.flags.length, 0);
console.log(`\n合计：${rows.length} 科 ${rows.reduce((a, r) => a + r.frames, 0)} 张，客观问题 ${total} 条 → acceptance/visual-audit.json`);
process.exitCode = total ? 1 : 0;
