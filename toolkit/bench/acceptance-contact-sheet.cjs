/* 把一科的逐段截图拼成一张总览图，供人（或模型）一次看完做视觉判断。
   格子按文件名排序填充，序号印在左上角，便于「打回 + 第几段」的口径。 */
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const { readPng } = require('../png-luma.cjs');

/* 5x7 点阵数字，够用且不需要外部字体 */
const DIGITS = {
  0: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  3: ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
};

function blitText(buf, W, x, y, text, scale, rgb) {
  let cx = x;
  for (const ch of text) {
    const glyph = DIGITS[ch];
    if (glyph) {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 5; c++) {
          if (glyph[r][c] !== '1') continue;
          for (let dy = 0; dy < scale; dy++) {
            for (let dx = 0; dx < scale; dx++) {
              const px = ((y + r * scale + dy) * W + (cx + c * scale + dx)) * 3;
              if (px >= 0 && px + 2 < buf.length) { buf[px] = rgb[0]; buf[px + 1] = rgb[1]; buf[px + 2] = rgb[2]; }
            }
          }
        }
      }
    }
    cx += 6 * scale;
  }
}

function writePng(file, w, h, rgb) {
  const stride = w * 3;
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (stride + 1)] = 0; rgb.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride); }
  const idat = zlib.deflateSync(raw, { level: 6 });
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
}

let CRC_TABLE = null;
function crc32(buf) {
  if (!CRC_TABLE) {
    CRC_TABLE = new Int32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC_TABLE[n] = c; }
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const dir = process.argv[2], out = process.argv[3];
const cols = +(process.argv[4] || 4), cellW = +(process.argv[5] || 480);
/* 移动端截图是竖的，若只按宽缩放会把整张拼图的行高撑爆，所以按「 contain 」取小 */
const cellH = Math.round(cellW * 9 / 16);
/* 文件名前导数字就是段号（0=全景，M=移动端），格子里印段号而不是数组下标，
   否则「第 3 格」和用户说的「3-段」会错位。 */
const stageOf = f => (f.match(/^(\d+)-/) ? RegExp.$1 : 'M');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.png'))
  .sort((a, b) => { const A = stageOf(a) === 'M' ? 1e9 : +stageOf(a), B = stageOf(b) === 'M' ? 1e9 : +stageOf(b); return A - B; });
if (!files.length) throw new Error('目录里没有 PNG：' + dir);

const cells = files.map(f => {
  const img = readPng(path.join(dir, f));
  const s = Math.min(cellW / img.w, cellH / img.h);
  const cw = Math.round(img.w * s), chh = Math.round(img.h * s);
  const dst = Buffer.alloc(cw * chh * 3);
  for (let y = 0; y < chh; y++) {
    for (let x = 0; x < cw; x++) {
      const sy = Math.min(img.h - 1, Math.floor(y / s)), sx = Math.min(img.w - 1, Math.floor(x / s));
      const o = (sy * img.w + sx) * img.ch, d = (y * cw + x) * 3;
      dst[d] = img.px[o]; dst[d + 1] = img.px[o + 1]; dst[d + 2] = img.px[o + 2];
    }
  }
  return { f, cw, chh, dst };
});

const gap = 8, pad = 8;
const rows = Math.ceil(cells.length / cols);
const W = pad * 2 + cols * cellW + (cols - 1) * gap;
const maxH = Math.max(...cells.map(c => c.chh));
const H = pad * 2 + rows * (maxH + 16) + (rows - 1) * gap;
const sheet = Buffer.alloc(W * H * 3, 24);

cells.forEach((c, i) => {
  const col = i % cols, row = (i / cols) | 0;
  const x0 = pad + col * (cellW + gap), y0 = pad + row * (maxH + 16 + gap);
  for (let y = 0; y < c.chh; y++) c.dst.copy(sheet, ((y0 + 16 + y) * W + x0) * 3, y * c.cw * 3, (y + 1) * c.cw * 3);
  const st = stageOf(files[i]);
  blitText(sheet, W, x0 + 2, y0 + 4, st, 2, st === 'M' ? [255, 120, 200] : [255, 220, 90]);
});

writePng(out, W, H, sheet);
console.log(JSON.stringify({ out, images: cells.length, cols, rows, size: [W, H], order: files }, null, 0));
