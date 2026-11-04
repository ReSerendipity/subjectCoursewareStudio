/* png-encode 往返自检。
   为什么必须有：这个编码器曾经把「预测邻域」当成已写入的差值字节来取，除 None 外的过滤器全部错位，
   Chrome 独立解码实测平均差 98/255（图是全花的），而调用方只是把 base64 塞进 <img>，没有任何一道闸会红。
   所以这里正反两控都要有：quant 0 必须逐字节相等；把旧的错误写法当场复现一遍，它必须过不了同一条断言。
   解码用的是 png-luma.readPng（本仓统计亮度也用它）；与 Chrome 解码器的一致性已单独验过 32 像素 0 失配。 */
const { writePng } = require('./png-encode.cjs');
const { readPng } = require('./png-luma.cjs');
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert');
const zlib = require('node:zlib');
const TMP = path.join(__dirname, '.png-encode-test');

/* 合成图：横向渐变 + 纵向渐变 + 随机块 + 纯色条，四种过滤器在不同行上都会胜出 */
function makeBuf(w, h) {
  const rgb = Buffer.alloc(w * h * 3);
  let s = 20241104;
  const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 3;
    rgb[o] = (x * 3 + y * 2) & 255;
    rgb[o + 1] = (y * 5) & 255;
    rgb[o + 2] = x > w / 2 && y > h / 2 ? 200 : Math.floor(rnd() * 256);
  }
  return rgb;
}
/* 旧实现（错误）：发射阶段邻域从 raw 里取，也就是拿差值字节当样本值。
   PNG 组装部分照抄编码器（含真 CRC），只把邻域取法改回错的，保证反例只差这一处。 */
function crc32(buf) {
  const T = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[c] = n; }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = T[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function writePngOldBug(file, w, h, rgb) {
  const stride = w * 3, raw = Buffer.alloc((stride + 1) * h);
  const at = (y, x) => rgb[y * stride + x];
  const pf = (f, a, b, c) => (f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : (() => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; })());
  for (let y = 0; y < h; y++) {
    let best = 0, bestSum = Infinity;
    for (let f = 0; f < 5; f++) {
      let sum = 0;
      for (let x = 0; x < stride; x++) { const a = x >= 3 ? at(y, x - 3) : 0, b = y > 0 ? at(y - 1, x) : 0, c = x >= 3 && y > 0 ? at(y - 1, x - 3) : 0; let d = (at(y, x) - pf(f, a, b, c)) & 255; if (d > 127) d -= 256; sum += Math.abs(d); }
      if (sum < bestSum) { bestSum = sum; best = f; }
    }
    raw[y * (stride + 1)] = best;
    for (let x = 0; x < stride; x++) {
      const a = x >= 3 ? raw[y * (stride + 1) + 1 + x - 3] : 0, b = y > 0 ? raw[(y - 1) * (stride + 1) + 1 + x] : 0, c = x >= 3 && y > 0 ? raw[(y - 1) * (stride + 1) + 1 + x - 3] : 0;
      raw[y * (stride + 1) + 1 + x] = (at(y, x) + 256 - pf(best, a, b, c)) & 255;
    }
  }
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const b = Buffer.concat([Buffer.from(t, 'ascii'), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(b)); return Buffer.concat([l, b, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}

function roundTrip(rgb, w, h, quant, tag) {
  const f = path.join(TMP, tag + '.png');
  writePng(f, w, h, rgb, { quant });
  const back = readPng(f);
  assert.strictEqual(back.w, w, tag + '：宽不对');
  assert.strictEqual(back.h, h, tag + '：高不对');
  assert.strictEqual(back.ch, 3, tag + '：不是 RGB 三通道');
  let sum = 0, max = 0;
  for (let i = 0; i < w * h * 3; i++) { const d = Math.abs(back.px[i] - rgb[i]); sum += d; if (d > max) max = d; }
  return { mean: +(sum / (w * h * 3)).toFixed(3), max, bytes: fs.statSync(f).size };
}

fs.mkdirSync(TMP, { recursive: true });
const W = 64, H = 48, rgb = makeBuf(W, H);
try {
  const q0 = roundTrip(rgb, W, H, 0, 'q0');
  assert.strictEqual(q0.max, 0, 'quant 0 必须逐字节还原，实测最大差 ' + q0.max);
  console.log('正控 quant0：最大差 0（' + q0.bytes + 'B）✓');
  for (const q of [1, 2, 3]) {
    const r = roundTrip(rgb, W, H, q, 'q' + q);
    const bound = (1 << q) / 2 + 1;
    assert.ok(r.max <= bound, `quant ${q} 最大差 ${r.max} 超过量化台阶一半 ${bound}`);
    console.log(`正控 quant${q}：平均 ${r.mean} 最大 ${r.max} ≤ ${bound}（${r.bytes}B）✓`);
  }
  const bad = path.join(TMP, 'oldbug.png');
  writePngOldBug(bad, W, H, rgb);
  const back = readPng(bad);
  let max = 0; for (let i = 0; i < W * H * 3; i++) max = Math.max(max, Math.abs(back.px[i] - rgb[i]));
  assert.ok(max > 8, '反例失效：旧错误写法居然也逐字节还原了，说明这条断言抓不住该 bug');
  console.log('反控 旧实现：最大差 ' + max + '（>8 才算这条断言真能抓住它）✓');
  console.log('\n判定：png-encode 往返正确，量化误差在台阶内；旧缺陷写法被反例复现。');
} finally {
  fs.rmSync(TMP, { recursive: true, force: true });
}
