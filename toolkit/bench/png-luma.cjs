/* 极简 PNG 亮度采样：解 IDAT → inflate → 去过滤，算平均亮度与最暗/最亮块。
   目的不是看图，而是让「黑帧/空帧」在交付前被数字抓住（截图本身才是用户会看到的东西，
   在页面里 readPixels 反而会因为不在渲染 task 内而读到空缓冲——上一版就这样误报全黑）。 */
const fs = require('node:fs'), zlib = require('node:zlib');
function readPng(file) {
  const b = fs.readFileSync(file);
  if (b.slice(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('不是 PNG：' + file);
  let off = 8, w = 0, h = 0, depth = 0, color = 0, interlace = 0;
  const idat = [];
  while (off < b.length) {
    const len = b.readUInt32BE(off), type = b.toString('ascii', off + 4, off + 8), data = b.slice(off + 8, off + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; color = data[9]; interlace = data[12]; }
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  if (depth !== 8 || interlace !== 0) throw new Error(`暂只支持 8bit 非隔行 PNG（实际 depth=${depth} interlace=${interlace}）：${file}`);
  const ch = color === 6 ? 4 : color === 2 ? 3 : color === 0 ? 1 : (() => { throw new Error('不支持的颜色类型 ' + color + '：' + file); })();
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * ch;
  const px = Buffer.alloc(h * stride);
  let pos = 0;
  for (let y = 0; y < h; y++) {
    const filter = raw[pos++];
    const line = raw.slice(pos, pos + stride); pos += stride;
    const cur = px.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? px.subarray((y - 1) * stride, y * stride) : Buffer.alloc(stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? cur[x - ch] : 0, bb = prev[x], c = x >= ch ? prev[x - ch] : 0;
      let v = line[x];
      if (filter === 1) v += a; else if (filter === 2) v += bb; else if (filter === 3) v += (a + bb) >> 1;
      else if (filter === 4) { const p = a + bb - c, pa = Math.abs(p - a), pb = Math.abs(p - bb), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? bb : c; }
      cur[x] = v & 255;
    }
  }
  return { w, h, ch, px };
}
function stats(file, step = 7) {
  const { w, h, ch, px } = readPng(file);
  let sum = 0, n = 0, dark = 0, bright = 0;
  const blocks = new Map();
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const o = (y * w + x) * ch;
      const l = ch === 1 ? px[o] : px[o] * .299 + px[o + 1] * .587 + px[o + 2] * .114;
      sum += l; n++;
      if (l < 6) dark++; if (l > 250) bright++;
      const key = ((y / (h / 6)) | 0) * 6 + ((x / (w / 6)) | 0);
      const acc = blocks.get(key) || [0, 0]; acc[0] += l; acc[1]++; blocks.set(key, acc);
    }
  }
  const means = [...blocks.values()].map(([s, c]) => s / c);
  return { mean: +(sum / n).toFixed(1), darkPct: +(100 * dark / n).toFixed(1), brightPct: +(100 * bright / n).toFixed(1), blockSpread: +(Math.max(...means) - Math.min(...means)).toFixed(1), sampled: n };
}
module.exports = { stats, readPng };
if (require.main === module) for (const f of process.argv.slice(2)) console.log(f + ' → ' + JSON.stringify(stats(f)));
