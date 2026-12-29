> **状态：暂时归档（Temporary Archive）｜2026-12-29**
>
> 本仓库处于 GitHub 只读归档状态。这是**暂时归档**，不是永久归档，也不代表项目终止。
> 归档期间，代码、提交历史以及已有的 Release / Pages 保持可访问；公开仓可克隆、Star、Fork，私有仓仅限现有协作者。不能提交代码、发起 Issue / PR、评论或发布新版本。
> 恢复开发时，由仓库所有者解除归档（unarchive），更新本声明，并同步修改治理台账中的 `lifecycle`。
> 治理口径见 [ReSerendipity/.github 治理规范 §15.7](https://github.com/ReSerendipity/.github/blob/main/governance/REPOSITORY_GUIDELINES.md)。
# Subject-Courseware-Studio — 12 份离线三维课件（高中学段）

12 份重建/新建课件，按「化学样板」的画质门槛与验证闸门重建/新建后的**完整交付物 + 生产线 + 证据 + 流程技能**。
文件名口径是 `<学段>-<学科>-<课题>.html`：同一门课可以有多份课件，各占自己一节课，
名字不再靠「高中化学」这种听着像整科的叫法。
每个课件是一个自包含 HTML：双击即开，无网络、无外部请求、无构建产物依赖。

> 组织级健康文档（贡献指南、行为准则、支持渠道、安全策略）继承自 [`ReSerendipity/.github`](https://github.com/ReSerendipity/.github)，本仓不重复放置。

## 目录

| 路径 | 内容 |
|---|---|
| `index.html` | 统一入口页：12 张课件卡片（学段/学科/课题/一句话说明/建议顺序），支持学科筛选与关键词搜索（`/` 聚焦、`Esc` 清空），`file://` 双击即开，无外部依赖 |
| `courseware/` | 12 个最终产物：`courseware/高中-化学-合成氨的生产流程.html`、`courseware/高中-语文-赤壁赋.html`、`courseware/高中-数学-一刀切出圆锥曲线.html`、`courseware/高中-英语-定语从句.html`、`courseware/高中-物理-电磁感应.html`、`courseware/高中-物理-楞次定律.html`、`courseware/高中-生物-光合作用.html`、`courseware/高中-历史-工业革命.html`、`courseware/高中-地理-水循环.html`、`courseware/高中-政治-社会再生产.html`、`courseware/高中-通用技术-闭环控制系统.html`、`courseware/高中-化学-银镜反应.html` |
| `LICENSE` / `CREDITS.md` | MIT（覆盖本仓代码）+ 第三方组件/字体/素材逐项署名（见 [CREDITS.md](CREDITS.md)） |
| `archive/first-batch-rejected/` | 初版九件（已被打回的原版），性能 A/B 与前后对照的基线 |
| `toolkit/base/` | 共享底座：`app.js`、`template.html`、`app.css`、`lesson-data.cjs`、`build.cjs`、`scene-*.js` 与共享测试 |
| `subjects/<id>/` | 每科生产线：`scene.js`（化学为 `plant.js`/`industrial.js`/`environment.js`）+ 材质 kit + `<id>.css` + `build.cjs` + 结构测试 + `verify.cjs` + `perf.cjs` + 抓取脚本 + 精选证据 |
| `skills/rebuilding-courseware-subjects/` | 流程技能（SKILL.md、references、各科提示词） |
| `docs/` | 验收台账、生产流程、教学取舍与已知问题、文档索引（[INDEX.md](docs/INDEX.md)） |

## 状态（数据取自各科 evidence，非手填）

> 命名口径：`课题`列是展示名，允许标点（如“一刀，切出圆锥曲线”）；文件名与目录名一律用无标点形式（`一刀切出圆锥曲线`）。

| 学科 | 课题 | 段数 | 体积 | sha256(12) | 结构测试 | 外部请求 | 控制台报错 | 原件哈希未改 | 帧时间（实况 / 冻结）新←旧 |
|---|---|---|---|---|---|---|---|---|---|
| 化学·合成氨的生产流程 | 合成氨的生产流程 | 10 | 0.80 MiB | `80cd6ef4a3ee` | —/— | 0 | 0 | 41 | 实况 29.2 ← 8.4 ms；冻结 21.9 ← 5.4 ms |
| 语文·赤壁赋 | 赤壁赋 | 8 | 0.76 MiB | `f7aaf25f5ef1` | 4/4 | 0 | 0 | 41 | 实况 12.5 ← 8.3 ms；冻结 9.9 ← 1.4 ms |
| 数学·一刀，切出圆锥曲线 | 一刀，切出圆锥曲线 | 7 | 0.78 MiB | `7be0799cd115` | 8/8 | 0 | 0 | 41 | 实况 16.6 ← 4.2 ms；冻结 12.5 ← 0.3 ms |
| 英语·定语从句 | 定语从句 | 7 | 0.79 MiB | `431efc35841e` | 7/7 | 0 | 0 | 41 | 实况 16.5 ← 4.2 ms；冻结 11.6 ← 0.2 ms |
| 物理·电磁感应 | 电磁感应 | 7 | 0.83 MiB | `202a696de7e0` | 6/6 | 0 | 0 | 41 | 实况 24.9 ← 8.2 ms；冻结 15.5 ← 0.3 ms |
| 物理·楞次定律 | 楞次定律 | 7 | 0.75 MiB | `bab84274f049` | 8/8 | 0 | 0 | 20 | 实况 16.7 ← 化学参照 41.7 ms；冻结 12.2 ← 40.5 ms |
| 生物·光合作用 | 光合作用 | 8 | 0.81 MiB | `b7546efedd8f` | 4/4 | 0 | 0 | 41 | 实况 25.2 ← 8.3 ms；冻结 18.7 ← 3.6 ms |
| 历史·工业革命 | 工业革命 | 8 | 0.82 MiB | `022b9178e9c2` | 6/6 | 0 | 0 | 41 | 实况 16.7 ← 8.4 ms；冻结 13.7 ← 4.8 ms |
| 地理·水循环 | 水循环 | 8 | 0.81 MiB | `752b8314cddd` | 7/7 | 0 | 0 | 41 | 实况 16.8 ← 8.3 ms；冻结 12.5 ← 0.3 ms |
| 政治·社会再生产 | 社会再生产 | 7 | 0.84 MiB | `d521e7b61280` | 6/6 | 0 | 0 | 41 | 实况 25 ← 8.3 ms；冻结 17.2 ← 4 ms |
| 通用技术·闭环控制系统 | 闭环控制系统 | 7 | 0.76 MiB | `9016d5674b97` | 6/6 | 0 | 0 |  | 实况 25 ← 无配对基线 ms；冻结 22.7 ← 无配对基线 ms |
| 化学·银镜反应 | 银镜反应 | 7 | 0.78 MiB | `a651c8ac9d44` | 6/6 | 0 | 0 |  | 实况 12.6 ← 无配对基线 ms；冻结 11.2 ← 无配对基线 ms |

- 结构测试：`node --test subjects/<id>/<id>.test.cjs`；化学以 `sample/material/environment.test.cjs` 三件为准（清单未单列计数）。
- 帧时间口径：同会话逐科「新→初版」配对 3 轮 · 1440×1080 · 离线 file:// · 实况=rAF 120 帧中位 · 冻结=动画停止后每帧 gl.finish() 40 帧中位 · Intel UHD 集显。「旧」为 `archive/first-batch-rejected/` 同科初版，与「新」在同一进程内逐轮交替测量。**绝对值不可跨会话比较**（同一文件在不同时段可差 30%），只有同会话配对差值有意义。
- 实测不比已验收参照（化学样板 29.2 ms 实况）更快或持平的学科见 `docs/验收台账.md`；其中最重的是 化学·合成氨的生产流程（实况 29.2 ms / 冻结 21.9 ms，约 34 fps）。九件重建产物都比第一轮成品重——第一轮**不是半成品**：课文内容、段落与交互都齐全，缺的是后处理链与几何/贴图密度，因画质未达标被要求重做。这层重量差就是「按化学样板质量重做」的既定代价。

## 视觉验收进度（数据取自各科清单结论，非手填）

已判 11/12：通过 11（化学·合成氨的生产流程、语文·赤壁赋、数学·一刀，切出圆锥曲线、英语·定语从句、物理·电磁感应、生物·光合作用、历史·工业革命、地理·水循环、政治·社会再生产、通用技术·闭环控制系统、化学·银镜反应）、打回 0（无）；待判 1：物理·楞次定律。
功能全绿不等于画面达标——初版九件正是因为
「只看断言与截图数量、画质不达标」被打回（`docs/教学取舍与已知问题.md` 记了原因）。
逐科弱点与逐科结论见 `docs/验收台账.md`。

## 跑起来

```bash
# 演示：直接打开根目录 index.html（统一入口，12 张卡片），或任选 courseware/ 下的单份课件（file:// 即可）

# 1) 显式安装依赖（本仓不含 node_modules）
cd toolkit/base && npm install          # three + playwright + esbuild
# 功能验证/性能需要 Chromium：
# npx playwright install chromium

# 2) 重建某一科（在本仓内执行）
cd ../../subjects/physics && node build.cjs && node --test physics.test.cjs
# verify/perf 为冒烟/验证脚本，依赖 playwright 浏览器与可用产物路径；缺依赖时应报错
node verify.cjs
node perf.cjs
```

> 缺少依赖或源工作区数据时，相关脚本应显式报错并指出所缺变量/依赖（例如 `COURSEWARE_SRC` 仅用于源工作区打包链）。

## 来源与完整证据

生产线源工作区不在本仓内。涉及源工作区的打包/回写操作必须显式声明：

```bash
$env:COURSEWARE_SRC = "<源工作区绝对路径>"   # Windows PowerShell 示例
node toolkit/pack/pack-project.cjs "."
node toolkit/pack/pack-docs.cjs
```

缺少 `COURSEWARE_SRC` 或路径不存在时，脚本必须硬失败并报错，不得静默使用本机路径。每科数百张迭代截图（vN-*、diag-*、probe-*）与源工作区的 `reference-analysis`/`verification` 不入本仓；本仓只保留每科关键证据（`subjects/<id>/evidence/`）。
