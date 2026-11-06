/* 落库流水线：打包 → 回写同台实测 → 生成文档 → 去本机路径 → 仓库自检。
   任一步非零就停下，避免把半成品写进 git。 */
const cp = require('node:child_process'), path = require('node:path');
const DST = process.argv[2] || path.resolve('.');
const steps = [
  ['工装里不得再构造迁移前的交付物文件名', ['check-legacy-paths.cjs']],
  ['打包产物/源码/证据', ['pack-project.cjs', DST]],
  ['命名一致性（文件名 ↔ 产物 <title>）', ['check-naming.cjs']],
  ['回写同台配对实测（含构建指纹闸门）', ['apply-nine-perf.cjs']],
  ['生成 README 与三份文档', ['pack-docs.cjs', DST]],
  ['清除本机绝对路径与用户名', ['scrub-local-paths.cjs', DST]],
  ['仓库自检（哈希/字节/泄漏/忽略）', ['verify-repo.cjs', DST]]
];
for (const [label, args] of steps) {
  process.stdout.write(`\n=== ${label} ===\n`);
  try {
    const out = cp.execFileSync(process.execPath, [path.resolve(__dirname, args[0]), ...args.slice(1)], { encoding: 'utf8', maxBuffer: 64 << 20 });
    process.stdout.write(out.toString().split('\n').slice(-14).join('\n'));
  } catch (e) {
    process.stdout.write((e.stdout || '') + '\n' + (e.stderr || '') + '\n');
    console.error(`步骤「${label}」失败，流水线中止（未提交）。`);
    process.exit(1);
  }
}
console.log('\n流水线全绿，可以提交。');
