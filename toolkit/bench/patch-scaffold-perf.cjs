/* 把性能门模板注入脚手架。
   缺口是第 10 科实跑产线暴露的：scaffold-subject.cjs 生成 build/scene/verify/capture/test，
   却没有 perf.cjs，「下一步」清单里也没有性能这一步 —— 新学科可以一路全绿交付却没有一帧性能数据
   （通用技术就是这样：台账里它的 perfNew/perfOld 至今是 undefined）。
   模板正文放在 scaffold-perf-template.txt，这里用 JSON.stringify 注入，
   不再在 shell 里套模板字符串（上一版那么干把脚手架改坏过一次）。 */
const fs = require('node:fs'), path = require('node:path');
const f = path.join(__dirname, 'scaffold-subject.cjs');
const tplPath = path.join(__dirname, 'scaffold-perf-template.txt');
let t = fs.readFileSync(f, 'utf8');
const tpl = fs.readFileSync(tplPath, 'utf8');

if (t.includes("write('perf.cjs'")) {
  /* 模板已经注入过：改完模板必须能重灌，否则仓库里的脚手架与模板各说各话。
     注入段是单行（JSON.stringify 把换行转义掉了），整行替换即可，不用找右括号——
     模板正文里就有 `");` 这类序列，按括号配对会截在字符串中间。 */
  const lines = t.split('\n');
  const i = lines.findIndex(l => l.startsWith("write('perf.cjs', "));
  if (i < 0) throw new Error('已存在 perf 注入段但定位不到那一行');
  lines[i] = "write('perf.cjs', " + JSON.stringify(tpl) + ");";
  t = lines.join('\n');
  console.log('脚手架已有 perf 注入段：按模板重灌这一行');
} else {
  const anchor = "write('capture.cjs'";
  const i = t.indexOf(anchor);
  if (i < 0) throw new Error('capture.cjs 写入锚点没找到');
  const block = "write('perf.cjs', " + JSON.stringify(tpl) + ");\n";
  t = t.slice(0, i) + block + t.slice(i);
}

/* 「下一步」清单里插一步：性能门在功能契约之后、取景之前 */
const findA = "  4. node ' + id + '-rebuild/verify.cjs\\n  5. node output/build/audit-post-chain.cjs";
const findB = "  4. node ' + id + '-rebuild/verify.cjs\\n  5. node output/build/audit-post-chain.cjs ";
if (!t.includes("perf.cjs\\n  6.")) {
  if (t.includes(findA) || t.includes(findB)) {
    t = t.replace(findB, "  4. node ' + id + '-rebuild/verify.cjs\\n  5. node ' + id + '-rebuild/perf.cjs\\n  6. node output/build/audit-post-chain.cjs ");
    t = t.replace("  6. node ' + id + '-rebuild/capture.cjs", "  7. node ' + id + '-rebuild/capture.cjs");
    t = t.replace("  7. 停下来向用户要视觉验收", "  8. 停下来向用户要视觉验收");
  } else {
    const m = t.match(/下一步（顺序不能换）[\s\S]{0,600}/);
    throw new Error('下一步清单锚点没找到，实际文本：' + (m ? m[0].slice(0, 300) : '未匹配'));
  }
}
fs.writeFileSync(f, t);
console.log('scaffold-subject.cjs：已加 perf.cjs 模板与清单步骤');
