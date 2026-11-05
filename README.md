# Subject-Courseware-Studio — 10 份离线三维课件（高中学段）

10 份课件按「化学样板」的画质门槛与验证闸门重建/新建后的**完整交付物 + 生产线 + 证据 + 流程技能**。
文件名口径是 `<学段>-<学科>-<课题>.html`：同一门课可以有多份课件，各占自己一节课，
名字不再靠「高中化学」这种听着像整科的叫法。
每个课件是一个自包含 HTML：双击即开，无网络、无外部请求、无构建产物依赖。

## 目录

| 路径 | 内容 |
|---|---|
| `courseware/` | 10 个最终产物：`courseware/高中-化学-合成氨的生产流程.html`、`courseware/高中-语文-赤壁赋.html`、`courseware/高中-数学-一刀切出圆锥曲线.html`、`courseware/高中-英语-定语从句.html`、`courseware/高中-物理-电磁感应.html`、`courseware/高中-生物-光合作用.html`、`courseware/高中-历史-工业革命.html`、`courseware/高中-地理-水循环.html`、`courseware/高中-政治-社会再生产.html`、`courseware/高中-通用技术-闭环控制系统.html` |
| `archive/first-batch-rejected/` | 初版九件（已被打回的原版），性能 A/B 与前后对照的基线 |
| `toolkit/base/` | 共享底座：`app.js`、`template.html`、`app.css`、`lesson-data.cjs`、`build.cjs`、`scene-*.js` 与共享测试 |
| `subjects/<id>/` | 每科生产线：`scene.js`（化学为 `plant.js`/`industrial.js`/`environment.js`）+ 材质 kit + `<id>.css` + `build.cjs` + 结构测试 + `verify.cjs` + `perf.cjs` + 抓取脚本 + 精选证据 |
| `skills/rebuilding-courseware-subjects/` | 流程技能（SKILL.md、references、各科提示词） |
| `docs/` | 验收台账、生产流程、教学取舍与已知问题 |

## 状态（数据取自各科 evidence，非手填）

| 学科 | 课题 | 段数 | 体积 | sha256(12) | 结构测试 | 外部请求 | 控制台报错 | 原件哈希未改 | 帧时间（实况 / 冻结）新←旧 |
|---|---|---|---|---|---|---|---|---|---|
| 化学·合成氨的生产流程 | 合成氨的生产流程 | 10 | 0.80 MiB | `b739a340b40c` | —/— | 0 | 0 | 41 | 实况 29.2 ← 12.5 ms；冻结 22.1 ← 5.5 ms |
| 语文·赤壁赋 | 赤壁赋 | 8 | 0.76 MiB | `76e408c4f306` | 4/4 | 0 | 0 | 41 | 实况 12.5 ← 8.4 ms；冻结 9.8 ← 1.6 ms |
| 数学·一刀，切出圆锥曲线 | 一刀，切出圆锥曲线 | 7 | 0.78 MiB | `9d1e12b553f7` | 8/8 | 0 | 0 | 41 | 实况 16.7 ← 4.2 ms；冻结 13 ← 0.2 ms |
| 英语·定语从句 | 定语从句 | 7 | 0.79 MiB | `a45fbf197b8a` | 7/7 | 0 | 0 | 41 | 实况 16.5 ← 4.2 ms；冻结 11.4 ← 0.4 ms |
| 物理·电磁感应 | 电磁感应 | 7 | 0.83 MiB | `2036ebb7910f` | 6/6 | 0 | 0 | 41 | 实况 25.1 ← 8.3 ms；冻结 15.9 ← 0.2 ms |
| 生物·光合作用 | 光合作用 | 8 | 0.81 MiB | `08f09913f8aa` | 4/4 | 0 | 0 | 41 | 实况 33.2 ← 8.3 ms；冻结 17.4 ← 1.9 ms |
| 历史·工业革命 | 工业革命 | 8 | 0.82 MiB | `20705a77d04c` | 6/6 | 0 | 0 | 41 | 实况 16.6 ← 12.3 ms；冻结 13.4 ← 4.7 ms |
| 地理·水循环 | 水循环 | 8 | 0.81 MiB | `e62155b0122e` | 7/7 | 0 | 0 | 41 | 实况 20.8 ← 8.3 ms；冻结 12.7 ← 0.5 ms |
| 政治·社会再生产 | 社会再生产 | 7 | 0.84 MiB | `cab7353c4283` | 6/6 | 0 | 0 | 41 | 实况 25 ← 8.3 ms；冻结 16.7 ← 3.7 ms |
| 通用技术·闭环控制系统 | 闭环控制系统 | 7 | 0.76 MiB | `418e0ed291f0` | 6/6 | 0 | 0 |  | 实况 25 ← 无配对基线 ms；冻结 22.6 ← 无配对基线 ms |

- 结构测试：`node --test subjects/<id>/<id>.test.cjs`；化学以 `sample/material/environment.test.cjs` 三件为准（清单未单列计数）。
- 帧时间口径：同会话逐科「新→初版」配对 3 轮 · 1440×1080 · 离线 file:// · 实况=rAF 120 帧中位 · 冻结=动画停止后每帧 gl.finish() 40 帧中位 · Intel UHD 集显。「旧」为 `archive/first-batch-rejected/` 同科初版，与「新」在同一进程内逐轮交替测量。**绝对值不可跨会话比较**（同一文件在不同时段可差 30%），只有同会话配对差值有意义。
- 实测不比已验收参照（化学样板 29.2 ms 实况）更快或持平的学科见 `docs/验收台账.md`；其中最重的是 生物·光合作用（实况 33.2 ms / 冻结 17.4 ms，约 30 fps）。九件重建产物都比第一轮成品重——第一轮**不是半成品**：课文内容、段落与交互都齐全，缺的是后处理链与几何/贴图密度，因画质未达标被要求重做。这层重量差就是「按化学样板质量重做」的既定代价。

## 视觉验收进度（数据取自各科清单结论，非手填）

已判 10/10：通过 10（化学·合成氨的生产流程、语文·赤壁赋、数学·一刀，切出圆锥曲线、英语·定语从句、物理·电磁感应、生物·光合作用、历史·工业革命、地理·水循环、政治·社会再生产、通用技术·闭环控制系统）、打回 0（无）；待判 0：无。
功能全绿不等于画面达标——初版九件正是因为
「只看断言与截图数量、画质不达标」被打回（`docs/教学取舍与已知问题.md` 记了原因）。
逐科弱点与逐科结论见 `docs/验收台账.md`。

## 跑起来

```bash
# 演示：直接打开 courseware/高中-化学-合成氨的生产流程.html（file:// 即可）
# 重建某一科
cd toolkit/base && npm install          # three + playwright（本仓库不含 node_modules）
cd ../../subjects/physics && node build.cjs && node --test physics.test.cjs && node verify.cjs && node perf.cjs
```

## 来源与完整证据

生产线源工作区：`<源工作区>`（本仓库由 `output/pack-project.cjs` + `output/pack-docs.cjs` 打包生成，可重跑）。
每科数百张迭代截图（vN-*、diag-*、probe-*）与 `output/reference-analysis`、`output/verification` 留在源工作区，
本仓库只保留每科关键证据（`subjects/<id>/evidence/`：final-overview / final-mobile / before-overview / 对照图 + 四份 JSON）。
