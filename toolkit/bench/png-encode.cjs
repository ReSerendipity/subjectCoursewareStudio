/* 紧凑 PNG 编码器：自适应行过滤 + 可选位深量化。
   为什么不用 filter=0：照片级渲染图在「无过滤」下几乎压不动（化学拼图 3.6MB），
   逐行挑 MinSum 过滤器能降到 1/3；量化到 5bit/通道再降一半，代价是渐变出现轻微台阶。
   内联进可视化面板要用 base64，页面有 1MB 上限，所以这两步是必须的，不是锦上添花。 */
const fs = require('node:fs'), zlib = require('node:zlib');
let CRC = null;
function crc32(buf) {
  if (!CRC) { CRC = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c; } }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function writePng(file, w, h, rgb, opts = {}) {
  const quant = opts.quant || 0, stride = w * 3;
  const raw = Buffer.alloc((stride + 1) * h);
  const q = v => quant ? ((v >> quant) << (8 - quant)) + (1 << (7 - quant)) : v;
  const at = (y, x) => q(rgb[y * stride + x]);
  for (let y = 0; y < h; y++) {
    let best = 0, bestSum = Infinity;
    for (let f = 0; f < 5; f++) {
      let sum = 0;
      for (let x = 0; x < stride; x++) {
        const v = at(y, x), a = x >= 3 ? at(y, x - 3) : 0, b = y > 0 ? at(y - 1, x) : 0, c = x >= 3 && y > 0 ? at(y - 1, x - 3) : 0;
        const pred = f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : (() => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; })();
        let d = (v - pred) & 255; if (d > 127) d -= 256; sum += Math.abs(d);
      }
      if (sum < bestSum) { bestSum = sum; best = f; }
    }
    raw[y * (stride + 1)] = best;
    for (let x = 0; x < stride; x++) {
      const a = x >= 3 ? raw[y * (stride + 1) + 1 + x - 3] : 0, b = y > 0 ? raw[(y - 1) * (stride + 1) + 1 + x] : 0, c = x >= 3 && y > 0 ? raw[(y - 1) * (stride + 1) + 1 + x - 3] : 0;
      const pred = best === 0 ? 0 : best === 1 ? a : best === 2 ? b : best === 3 ? (a + b) >> 1 : (() => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; })();
      raw[y * (stride + 1) + 1 + x] = (at(y, x) + 256 - pred) & 255;
    }
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const cr = Buffer.alloc(4); cr.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, cr]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const out = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
  if (file) fs.writeFileSync(file, out);
  return out;
}
module.exports = { writePng };
