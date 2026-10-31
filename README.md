# Subject-Courseware-Studio — 高中九科离线三维课件

> 治理规范：[ReSerendipity/.github/governance](https://github.com/ReSerendipity/.github/tree/main/governance)
>
> 治理定位：`delivery=content`、`lifecycle=active`、`distribution=none`（私有仓，无远端部署；以 `governance/desired-state.json` 为准）。

九科课件按「化学样板」的画质门槛与验证闸门重建后的**完整交付物 + 生产线 + 证据 + 流程技能**。
每个课件是一个自包含 HTML：双击即开，无网络、无外部请求、无构建产物依赖。

## 目录

| 路径 | 内容 |
|---|---|
| `courseware/` | 九个最终产物（高中化学/语文/数学/英文/物理/生物/历史/地理/政治.html） |
| `archive/first-batch-rejected/` | 初版九件（已被打回的原版），性能 A/B 与前后对照的基线 |
| `toolkit/base/` | 共享底座：`app.js`、`template.html`、`app.css`、`lesson-data.cjs`、`build.cjs`、`scene-*.js` 与共享测试 |
| `subjects/<id>/` | 每科生产线：`scene.js`（化学为 `plant.js`/`industrial.js`/`environment.js`）+ 材质 kit + `<id>.css` + `build.cjs` + 结构测试 + `verify.cjs` + `perf.cjs` + 抓取脚本 + 精选证据 |
| `skills/rebuilding-courseware-subjects/` | 流程技能（SKILL.md、references、各科提示词） |
| `docs/` | 验收台账、生产流程、教学取舍与已知问题 |

## 状态（数据取自各科 evidence，非手填）

| 学科 | 课题 | 段数 | 体积 | sha256(12) | 结构测试 | 外部请求 | 控制台报错 | 原件哈希未改 | 帧时间 新←旧 |
|---|---|---|---|---|---|---|---|---|---|
| 高中化学 | 合成氨的生产流程 | 10 | 0.80 MiB | `f4d43e265b8e` | —/— | 0 | 0 | 41 | 29.2 ms（34 fps）← 29.2 ms |
| 高中语文 | 赤壁赋 · 江上清风 | 8 | 0.76 MiB | `796704c14545` | 4/4 | 0 | 0 | 41 | 12.5 ms（80 fps）← 8.4 ms |
| 高中数学 | 一刀，切出圆锥曲线 | 7 | 0.78 MiB | `48c0737b31fa` | 8/8 | 0 | 0 | 41 | 16.7 ms（60 fps）← 4.2 ms |
| 高中英文 | 定语从句 · 句子如何连接 | 7 | 0.79 MiB | `cd67de6103b0` | 7/7 | 0 | 0 | 41 | 12.6 ms（79 fps）← 4.2 ms |
| 高中物理 | 电磁感应 · 发电机如何工作 | 7 | 0.83 MiB | `a23059e7515b` | 6/6 | 0 | 0 | 41 | 20.8 ms（48 fps）← 8.3 ms |
| 高中生物 | 光合作用 · 叶绿体里的工厂 | 8 | 0.81 MiB | `929a98aff8ea` | 4/4 | 0 | 0 | 41 | 25.1 ms（40 fps）← 20.7 ms |
| 高中历史 | 工业革命 · 蒸汽改变世界 | 8 | 0.82 MiB | `20705a77d04c` | 6/6 | 0 | 0 | 41 | 29.1 ms（34 fps）← 20.8 ms |
| 高中地理 | 水循环 · 一滴水的旅程 | 8 | 0.81 MiB | `45626754cb49` | 7/7 | 0 | 0 | 41 | 16.8 ms（60 fps）← 8.3 ms |
| 高中政治 | 社会再生产 · 经济如何循环 | 7 | 0.84 MiB | `a75d26fafd64` | 6/6 | 0 | 0 | 41 | 50 ms（20 fps）← 16.6 ms |

- 结构测试：`node --test subjects/<id>/<id>.test.cjs`；化学以 `sample/material/environment.test.cjs` 三件为准（清单未单列计数）。
- 帧时间：同一台 Intel UHD 集显、1440×1080、3×60 帧中位数；「旧」为 `archive/first-batch-rejected/` 同科初版。
- 慢于 20 ms 的学科与逐条原因见 `docs/验收台账.md`；**高中政治 50 ms（约 20 fps）是九科最慢的一档**，建议回炉。

## 尚未完成的一步：视觉验收

九科的 `visualAcceptance` 都是 **pending-user-review**。功能全绿不等于画面达标——初版九件正是因为
「只看断言与截图数量、画质不达标」被打回（`docs/教学取舍与已知问题.md` 记了原因）。
逐科弱点见 `docs/验收台账.md`。

## 跑起来

```bash
# 演示：直接打开 courseware/高中化学.html（file:// 即可）
# 重建某一科
cd toolkit/base && npm install          # three + playwright（本仓库不含 node_modules）
cd ../../subjects/physics && node build.cjs && node --test physics.test.cjs && node verify.cjs && node perf.cjs
```

## 来源与完整证据

生产线源工作区路径不入库；本仓库由 `toolkit/pack/pack-project.cjs` + `toolkit/pack/pack-docs.cjs` 打包生成，可重跑（需设环境变量 `COURSEWARE_SRC`）。
每科数百张迭代截图（vN-*、diag-*、probe-*）与 `output/reference-analysis`、`output/verification` 留在源工作区，
本仓库只保留每科关键证据（`subjects/<id>/evidence/`：final-overview / final-mobile / before-overview / 对照图 + 四份 JSON）。
