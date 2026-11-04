# Subject-Courseware-Studio — 高中10科离线三维课件

10科课件按「化学样板」的画质门槛与验证闸门重建/新建后的**完整交付物 + 生产线 + 证据 + 流程技能**。
每个课件是一个自包含 HTML：双击即开，无网络、无外部请求、无构建产物依赖。

## 目录

| 路径 | 内容 |
|---|---|
| `courseware/` | 10个最终产物（化学/语文/数学/英文/物理/生物/历史/地理/通用技术/政治.html） |
| `archive/first-batch-rejected/` | 初版九件（已被打回的原版），性能 A/B 与前后对照的基线 |
| `toolkit/base/` | 共享底座：`app.js`、`template.html`、`app.css`、`lesson-data.cjs`、`build.cjs`、`scene-*.js` 与共享测试 |
| `subjects/<id>/` | 每科生产线：`scene.js`（化学为 `plant.js`/`industrial.js`/`environment.js`）+ 材质 kit + `<id>.css` + `build.cjs` + 结构测试 + `verify.cjs` + `perf.cjs` + 抓取脚本 + 精选证据 |
| `skills/rebuilding-courseware-subjects/` | 流程技能（SKILL.md、references、各科提示词） |
| `docs/` | 验收台账、生产流程、教学取舍与已知问题 |

## 状态（数据取自各科 evidence，非手填）

| 学科 | 课题 | 段数 | 体积 | sha256(12) | 结构测试 | 外部请求 | 控制台报错 | 原件哈希未改 | 帧时间（实况 / 冻结）新←旧 |
|---|---|---|---|---|---|---|---|---|---|
| 高中化学 | 合成氨的生产流程 | 10 | 0.80 MiB | `b739a340b40c` | —/— | 0 | 0 | 41 | 实况 29.2 ← 12.5 ms；冻结 22.7 ← 5.4 ms |
| 高中语文 | 赤壁赋 · 江上清风 | 8 | 0.76 MiB | `76e408c4f306` | 4/4 | 0 | 0 | 41 | 实况 12.5 ← 8.3 ms；冻结 9.9 ← 1.4 ms |
| 高中数学 | 一刀，切出圆锥曲线 | 7 | 0.78 MiB | `9d1e12b553f7` | 8/8 | 0 | 0 | 41 | 实况 16.6 ← 4.2 ms；冻结 13 ← 0.2 ms |
| 高中英文 | 定语从句 · 句子如何连接 | 7 | 0.79 MiB | `ea0989dfe2b1` | 7/7 | 0 | 0 | 41 | 实况 12.7 ← 4.2 ms；冻结 11.4 ← 0.5 ms |
| 高中物理 | 电磁感应 · 发电机如何工作 | 7 | 0.83 MiB | `2036ebb7910f` | 6/6 | 0 | 0 | 41 | 实况 24.9 ← 8.3 ms；冻结 15.3 ← 0.3 ms |
| 高中生物 | 光合作用 · 叶绿体里的工厂 | 8 | 0.81 MiB | `f7ac27db63be` | 4/4 | 0 | 0 | 41 | 实况 29.2 ← 8.3 ms；冻结 17.9 ← 3.5 ms |
| 高中历史 | 工业革命 · 蒸汽改变世界 | 8 | 0.82 MiB | `20705a77d04c` | 6/6 | 0 | 0 | 41 | 实况 16.6 ← 8.4 ms；冻结 13.5 ← 4.6 ms |
| 高中地理 | 水循环 · 一滴水的旅程 | 8 | 0.81 MiB | `e62155b0122e` | 7/7 | 0 | 0 | 41 | 实况 20.7 ← 8.3 ms；冻结 12.2 ← 0.3 ms |
| 高中通用技术 | 闭环控制系统：恒温水箱如何自己稳住温度 | 7 | 0.76 MiB | `418e0ed291f0` | 6/6 | 0 | 0 |  | 实况 25 ← null ms；冻结 22.4 ← — ms |
| 高中政治 | 社会再生产 · 经济如何循环 | 7 | 0.84 MiB | `4333c3ab16ee` | 6/6 | 0 | 0 | 41 | 实况 37.8 ← 8.3 ms；冻结 22.6 ← 3.6 ms |

- 结构测试：`node --test subjects/<id>/<id>.test.cjs`；化学以 `sample/material/environment.test.cjs` 三件为准（清单未单列计数）。
- 帧时间口径：同会话逐科「新→初版」配对 3 轮 · 1440×1080 · 离线 file:// · 实况=rAF 120 帧中位 · 冻结=动画停止后每帧 gl.finish() 40 帧中位 · Intel UHD 集显。「旧」为 `archive/first-batch-rejected/` 同科初版，与「新」在同一进程内逐轮交替测量。**绝对值不可跨会话比较**（同一文件在不同时段可差 30%），只有同会话配对差值有意义。
- 实测不比已验收参照（化学样板 29.2 ms 实况）更快或持平的学科见 `docs/验收台账.md`；其中最重的是 高中政治（实况 37.8 ms / 冻结 22.6 ms，约 26 fps）。九件重建产物都比第一轮成品重——第一轮**不是半成品**：课文内容、段落与交互都齐全，缺的是后处理链与几何/贴图密度，因画质未达标被要求重做。这层重量差就是「按化学样板质量重做」的既定代价。

## 视觉验收进度（数据取自各科清单结论，非手填）

已判 10/10：通过 10（高中化学、高中语文、高中数学、高中英文、高中物理、高中生物、高中历史、高中地理、高中通用技术、高中政治）、打回 0（无）；待判 0：无。
功能全绿不等于画面达标——初版九件正是因为
「只看断言与截图数量、画质不达标」被打回（`docs/教学取舍与已知问题.md` 记了原因）。
逐科弱点与逐科结论见 `docs/验收台账.md`。

## 跑起来

```bash
# 演示：直接打开 courseware/高中化学.html（file:// 即可）
# 重建某一科
cd toolkit/base && npm install          # three + playwright（本仓库不含 node_modules）
cd ../../subjects/physics && node build.cjs && node --test physics.test.cjs && node verify.cjs && node perf.cjs
```

## 来源与完整证据

生产线源工作区：`<源工作区>`（本仓库由 `output/pack-project.cjs` + `output/pack-docs.cjs` 打包生成，可重跑）。
每科数百张迭代截图（vN-*、diag-*、probe-*）与 `output/reference-analysis`、`output/verification` 留在源工作区，
本仓库只保留每科关键证据（`subjects/<id>/evidence/`：final-overview / final-mobile / before-overview / 对照图 + 四份 JSON）。
