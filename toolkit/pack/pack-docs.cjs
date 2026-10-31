/* 由 docs/ledger.json 生成项目文档；可重复执行。 */
const fs = require('node:fs'), path = require('node:path');
const { SRC, DST } = require('./pack-project.cjs');
const ledger = JSON.parse(fs.readFileSync(path.join(DST, 'docs', 'ledger.json'), 'utf8'));
const dir = p => fs.mkdirSync(p, { recursive: true });
const fps = ms => (ms ? (1000 / ms).toFixed(0) + ' fps' : '—');
const short = s => (s || '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
const SRC_REL = '（源工作区路径不入库；重打包时用环境变量 COURSEWARE_SRC 指定）';

const rows = ledger.map(l => `| ${l.cn} | ${l.topic} | ${l.stages} | ${(l.bytes / 1048576).toFixed(2)} MiB | \`${l.sha256.slice(0, 12)}\` | ${l.testsPass || '—'}/${l.testsTotal || '—'} | ${l.external} | ${l.errors} | ${l.oldFiles} | ${l.perfNew} ms（${fps(l.perfNew)}）← ${l.perfOld} ms |`).join('\n');
const slow = ledger.filter(l => l.perfNew && l.perfNew > 20).sort((a, b) => b.perfNew - a.perfNew);
const slowList = slow.map(l => `- **${l.cn}**：新 ${l.perfNew} ms（${fps(l.perfNew)}）vs 初版 ${l.perfOld} ms（${fps(l.perfOld)}）。${short((l.limits[0] || '').slice(0, 120))}`).join('\n');
const sigList = ledger.filter(l => l.signature).map(l => `- **${l.cn}**：${short(l.signature)}`).join('\n');
const limitList = ledger.map(l => `### ${l.cn}\n${(l.limits.length ? l.limits : ['（清单未单列，见 subjects/' + l.id + '/evidence/review-manifest.json）']).map(x => '- ' + short(x)).join('\n')}`).join('\n');

const readme = `# Subject-Courseware-Studio — 高中九科离线三维课件

> 治理规范：[ReSerendipity/.github/governance](https://github.com/ReSerendipity/.github/tree/main/governance)
>
> 治理定位：\`delivery=content\`；\`lifecycle\` 待 \`governance/desired-state.json\` 登记（脚手架已建，五处治理同步未做）。

九科课件按「化学样板」的画质门槛与验证闸门重建后的**完整交付物 + 生产线 + 证据 + 流程技能**。
每个课件是一个自包含 HTML：双击即开，无网络、无外部请求、无构建产物依赖。

## 目录

| 路径 | 内容 |
|---|---|
| \`courseware/\` | 九个最终产物（高中化学/语文/数学/英文/物理/生物/历史/地理/政治.html） |
| \`archive/first-batch-rejected/\` | 初版九件（已被打回的原版），性能 A/B 与前后对照的基线 |
| \`toolkit/base/\` | 共享底座：\`app.js\`、\`template.html\`、\`app.css\`、\`lesson-data.cjs\`、\`build.cjs\`、\`scene-*.js\` 与共享测试 |
| \`subjects/<id>/\` | 每科生产线：\`scene.js\`（化学为 \`plant.js\`/\`industrial.js\`/\`environment.js\`）+ 材质 kit + \`<id>.css\` + \`build.cjs\` + 结构测试 + \`verify.cjs\` + \`perf.cjs\` + 抓取脚本 + 精选证据 |
| \`skills/rebuilding-courseware-subjects/\` | 流程技能（SKILL.md、references、各科提示词） |
| \`docs/\` | 验收台账、生产流程、教学取舍与已知问题 |

## 状态（数据取自各科 evidence，非手填）

| 学科 | 课题 | 段数 | 体积 | sha256(12) | 结构测试 | 外部请求 | 控制台报错 | 原件哈希未改 | 帧时间 新←旧 |
|---|---|---|---|---|---|---|---|---|---|
${rows}

- 结构测试：\`node --test subjects/<id>/<id>.test.cjs\`；化学以 \`sample/material/environment.test.cjs\` 三件为准（清单未单列计数）。
- 帧时间：同一台 Intel UHD 集显、1440×1080、3×60 帧中位数；「旧」为 \`archive/first-batch-rejected/\` 同科初版。
- 慢于 20 ms 的学科与逐条原因见 \`docs/验收台账.md\`；**高中政治 50 ms（约 20 fps）是九科最慢的一档**，建议回炉。

## 尚未完成的一步：视觉验收

九科的 \`visualAcceptance\` 都是 **pending-user-review**。功能全绿不等于画面达标——初版九件正是因为
「只看断言与截图数量、画质不达标」被打回（\`docs/教学取舍与已知问题.md\` 记了原因）。
逐科弱点见 \`docs/验收台账.md\`。

## 跑起来

\`\`\`bash
# 演示：直接打开 courseware/高中化学.html（file:// 即可）
# 重建某一科
cd toolkit/base && npm install          # three + playwright（本仓库不含 node_modules）
cd ../../subjects/physics && node build.cjs && node --test physics.test.cjs && node verify.cjs && node perf.cjs
\`\`\`

## 来源与完整证据

生产线源工作区路径不入库；本仓库由 \`toolkit/pack/pack-project.cjs\` + \`toolkit/pack/pack-docs.cjs\` 打包生成，可重跑（需设环境变量 \`COURSEWARE_SRC\`）。
每科数百张迭代截图（vN-*、diag-*、probe-*）与 \`output/reference-analysis\`、\`output/verification\` 留在源工作区，
本仓库只保留每科关键证据（\`subjects/<id>/evidence/\`：final-overview / final-mobile / before-overview / 对照图 + 四份 JSON）。
`;

const ledgerDoc = `# 验收台账

生成时间：${new Date().toISOString()}　数据来源：各科 \`evidence/review-manifest.json\` 与 \`functional-verification.json\`。

| 学科 | 产物 | 段数 | 结构测试 | 离线 | 外部请求 | 报错 | 原件哈希 | 帧时间(新/旧) |
|---|---|---|---|---|---|---|---|---|
${ledger.map(l => `| ${l.cn} | \`${short(l.file)}\` | ${l.stages} | ${l.testsPass || '—'}/${l.testsTotal || '—'} | ${l.offline || '—'} | ${l.external} | ${l.errors} | ${l.oldFiles} | ${l.perfNew}/${l.perfOld} ms |`).join('\n')}

## 每科签名元素（不复用化学装置）

${sigList || '（清单未记录）'}

## 帧时间 > 20 ms 的学科

${slowList || '无'}

## 每科自报弱点（原文摘自 knownLimits）

${limitList}

## 视觉验收口径

九科均为 \`pending-user-review\`。判定权在用户：需要逐科打开 \`courseware/\` 看画面，
不接受以「测试通过 / 截图数量」替代观感判定。
`;

const sop = `# 生产流程（一科一遍）

技能正文在 \`skills/rebuilding-courseware-subjects/SKILL.md\`，这里是本仓库视角的操作摘要。

## 前置

- Node 24、Git Bash；\`toolkit/base\` 里 \`npm install\`（three r160 + playwright chromium）。
- 只读红线：\`archive/first-batch-rejected/\`（对应源工作区 \`交付/\`）与已验收样板不得改动；
  开工前校验 \`subjects/<id>/baseline.json\` 的 41 个原件哈希，收口时再校验一次。

## 12 道闸门

0. 冻结基线（哈希校验在第一次写入之前）
1. 课题 / 段落 / 控件 / 签名元素先出 2-3 个方案给人选
2. 内容先行：\`lesson-data.cjs\` 每段标题·正文·公式或原文·点评·教学说明·evaluate 指标
3. 三维场景重写：\`scene.js\` + 材质 kit，密度对标化学样板
4. 先定全部机位构图，再打磨局部（面板遮右约 490px、点段后等 ≥1.5s 再判图、移动端单独重排）
5. 画面异象用射线拾取 + 无光照材质二分，禁止猜参数
6. 每次 build 后 grep 产物确认改动真进了文件
7. 结构测试 \`node --test <id>.test.cjs\`
8. 离线功能验证 \`node verify.cjs\`（file:// + offline，0 外部请求 0 报错）
9. 性能 A/B \`node perf.cjs\`（新 vs 初版，同机）
10. 删除调试后门后重跑 7-9
11. 证据 + \`review-manifest.json\`
12. 停下等视觉验收，不自动开下一科

## 每科入口文件

| 文件 | 作用 |
|---|---|
| \`build.cjs\` | esbuild 打包 + 共享 app 锚点补丁 → 单文件 HTML |
| \`scene.js\` / \`<id>-kit.js\` | 场景与材质/贴图/道具 |
| \`<id>.test.cjs\` | 结构测试（vm 内跑 scene.js） |
| \`verify.cjs\` | 离线功能验证（Playwright） |
| \`perf.cjs\` | 新旧帧时间 A/B |
| \`capture.cjs\` / \`capture-old.cjs\` | 新产物 / 初版截图 |
| \`manifest.cjs\` | 汇总 review-manifest.json |

## 重新打包本仓库

\`\`\`bash
COURSEWARE_SRC=<源工作区路径> node toolkit/pack/pack-project.cjs
node toolkit/pack/pack-docs.cjs
\`\`\`
`;

const tradeoff = `# 教学取舍与已知问题

## 1. 初版九件被打回的原因（必须记住的教训）

摘自源工作区 \`output/verification/acceptance.json\`：

- 详细设备剪影与内部结构被换成重复的简化圆柱/托盘；
- 金属质感、表面磨损、光照对比、反射、远景环境不达参考质量；
- 场景构图、机位、面板排版与信息层级和参考差异明显；
- 故障演示没有真正复现参考的火光/黑烟/碎片；
- **截图数量与运行时断言既没证明动画保真，也没证明交付验收**；
- 文件体积与几何预算是自我设定，不是降低保真的理由。

## 2. 生物：CO₂=0 时不整体停摆

已定方案：光反应与碳反应拆成两个回路，中间放 ATP/NADPH 缓冲池。
CO₂=0 → 碳反应速率与糖输出为 0，但光子、水的光解、O₂ 继续，光反应速率随缓冲池积累
从 100% 逐步降到约 30% 低位，不瞬间归零；面板同时给 光反应速率 / 碳反应速率 / 糖输出。
理由：这是高考高频题型（停 CO₂ → C₃↓、C₅↑、ATP/NADPH↑；停光 → 反向）。

## 3. 地理：降水接回因果链（带滞后）

已定方案：引入大气水汽储量 S，\`dS/dt = E(太阳,湿度) − P\`，\`P = k·S·(0.5 + 风速/20)\`。
标定使默认参数下陆地降水仍为 45.5（默认画面与数字不变）；太阳=0 时蒸发先停、
降水在十几秒内衰减到 <5%，而不是立刻归零或一直不停。notes 口径为「准稳态 + 滞后」，
0.5 是非地形性背景降水。

## 4. 通用口径

- 三维场景是教学示意，不是实测/复原：粒子速度、流量、年份节点都为观察做了加速或取整；
- 人物为风格化重建，只在中小景别成立；
- 每科的简化都写进了课件自身的「教学说明」，不接受只在文档里说明。
`;

const gitignore = `# 新仓最小基线（脚手架 §15.7）；其余规则按 §3 / §9 追加
/local/
AGENTS.md
node_modules/
package-lock.json
*.log
serve.log
__pycache__/
.DS_Store
toolkit/base/browsers/
subjects/*/chrome-profile-open/
subjects/*/app.built.js
`;

dir(path.join(DST, 'docs'));
fs.writeFileSync(path.join(DST, 'README.md'), readme);
fs.writeFileSync(path.join(DST, 'docs', '验收台账.md'), ledgerDoc);
fs.writeFileSync(path.join(DST, 'docs', '生产流程.md'), sop);
fs.writeFileSync(path.join(DST, 'docs', '教学取舍与已知问题.md'), tradeoff);
fs.writeFileSync(path.join(DST, '.gitignore'), gitignore);
dir(path.join(DST, 'toolkit', 'pack'));
for (const f of ['pack-project.cjs', 'pack-docs.cjs']) fs.copyFileSync(path.join(__dirname, f), path.join(DST, 'toolkit', 'pack', f));
console.log('docs written: ' + ['README.md', 'docs/验收台账.md', 'docs/生产流程.md', 'docs/教学取舍与已知问题.md', '.gitignore', 'toolkit/pack/*'].join(', '));
