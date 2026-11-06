/* 「除 beep() 之外逐字节相同」这条判据的唯一定义。
   两个地方要用它，且都必须用同一套口径：
   ① batch-audio-library.cjs 用它证明一次共享层改动没有夹带别的变化；
   ② check-naming.cjs 用它判断 化学样板 与化学产物之间的差是不是「已知且已证明的非画面差」。
   两边各写一份就会漂，所以收在这里。 */
const fs = require('node:fs');
const SEP = String.fromCharCode(0);
function splitBeep(file) {
  const s = fs.readFileSync(file, 'utf8');
  const i = s.indexOf('function beep(');
  if (i < 0) return { missing: true, body: null, rest: s };
  let d = 0, k = s.indexOf('{', i);
  for (; k < s.length; k++) { if (s[k] === '{') d++; else if (s[k] === '}') { d--; if (d === 0) break; } }
  if (d !== 0) return { unbalanced: true, body: null, rest: s };
  return { body: s.slice(i, k + 1), rest: s.slice(0, i) + SEP + s.slice(k + 1) };
}
/* 返回 { same, 只有提示音不同, 首个差异字节, 上下文 } */
function compare(fileA, fileB) {
  const a = splitBeep(fileA), b = splitBeep(fileB);
  if (a.missing || b.missing) return { same: false, reason: '有一方产物里没有 function beep(' };
  if (a.unbalanced || b.unbalanced) return { same: false, reason: 'beep() 花括号不配平，无法界定比较范围' };
  if (a.rest === b.rest) return { same: a.body === b.body, onlyAudioDiffers: a.body !== b.body, beepOld: a.body, beepNew: b.body };
  let n = 0; while (n < a.rest.length && a.rest[n] === b.rest[n]) n++;
  const cut = s => JSON.stringify(s.slice(Math.max(0, n - 60), n + 60));
  return { same: false, onlyAudioDiffers: false, at: n, ctxA: cut(a.rest), ctxB: cut(b.rest) };
}
module.exports = { splitBeep, compare };
