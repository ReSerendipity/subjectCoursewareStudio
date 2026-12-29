# Subject-Courseware-Studio 内部维护说明（重建版）

> 归档日：2026-12-29 ｜ 原路径：`local/README.internal.md` ｜ 性质：原文件从未入库且本地目录已删除，本文件依据归档时仓库内容重建，**不是原文**，仅作历史与维护背景留存。

## 1. 项目定位与状态

- 离线三维高中课件交付仓：根 `index.html` 导航 + `courseware/` 下 12 份可独立打开的单文件 HTML，覆盖数学/物理/化学/生物/地理/信息技术/通用技术等学科。
- 公开仓库，已于 2026-12-29 归档（只读）；默认分支 `main`。
- 文档真值源：根 `README.md`（面向教师/验收）、`docs/生产流程.md`、`docs/目录与验收规范.md`、`docs/验收台账.md`、`docs/教学取舍与已知问题.md`、`docs/INDEX.md`、`_archive/INDEX.md`（本文件由该索引指向）。
- 仓库契约与发布治理见 `docs/agent-contract.md`、`docs/release-governance.md`；学科重建方法见 `skills/rebuilding-courseware-subjects/SKILL.md`。

## 2. 目录职责

- `courseware/`：已打包的 12 份课件，只读；`archive/first-batch-rejected/`：第一批拒收样板，只读。
- `subjects/<id>/`：各学科生产线（模板、学科逻辑、visual、build/test/verify/perf 等脚本）；`baseline.json` 记录既有样板的 SHA-256 基线，必须随改动原样带上。
- `toolkit/base/`：共享底座与依赖锁（three、playwright、esbuild）；`toolkit/bench/`：登记表 `subjects.cjs`、验收入口与命名检查；`toolkit/pack/`：打包、清理与自检。
- `docs/ledger.json` 由 `node toolkit/bench/ledger.cjs --write` 生成，不手改；`docs/验收台账.md` 为人工台账。

## 3. 本地构建与验证

```powershell
cd toolkit/base
npm ci
npx playwright install chromium
cd ../../subjects/lenz
$env:COURSEWARE_SRC = (Get-Location).Path   # 打包脚本必须显式声明，缺失硬失败
node build.cjs                               # 产出 courseware/物理-楞次定律.html 与 baseline.json
node --test lenz.test.cjs                    # 单科契约（基础 3 轮 + 修复 2 轮 + 挑战 3 轮）
node verify.cjs                              # Playwright 验收入口，--solved 可用参考解
node perf.cjs                                # load 与三次切换平均耗时，每项须 <1s
```

- 全科回归与工具链自测：`node --test subjects/*/*.test.cjs`；`node --test toolkit/base/index-entry.test.cjs`；`node toolkit/bench/check-naming.cjs`。
- `build.cjs` 连续两次产出哈希必须一致；`verify.cjs` 走本地 HTTP、仅断外网，要求零控制台 error、零页面 error、零外部请求。

## 4. 红线与验收口径

- 13 道闸门按 `docs/生产流程.md` 执行：前置校验（基线哈希、`subjects.cjs` 登记、命名/基线/无 CDN/无本机路径）→ 编码与构建 → 冒烟、交互、视觉（截图留 `qa/<id>/`）→ 性能 → 落盘并重算基线。
- 不得修改已验收课件与 `archive/first-batch-rejected/`；新增学科先登记 `toolkit/bench/subjects.cjs`，文件名 `courseware/<学科>-<课题>.html`。
- 根 `README.md` 由 `toolkit/pack/pack-docs.cjs` 从 `docs/` 组装并覆盖，手写说明不要直接改根 README，应改 `docs/` 对应章节后重新生成。
- 课件需离线可用、无外部网络；HTML 单文件分别控制在 5 MB 以内、加载小于 1s、性能常规预算内。
- `visualAcceptance.pending` 需用户本人逐项目视通过后改为 `passed` 并记入台账；归档前台账中物理·楞次定律的验收状态以 `docs/验收台账.md` 当时记录为准。

## 5. 归档验证与缺失说明

- 归档前在远程快照上验证：`toolkit/base` 依赖安装成功；`subjects/lenz/build.cjs` 重建出的 HTML 与仓库内样板 SHA-256 一致（`BAB84274…`）；`lenz.test.cjs` 8/8 通过。
- 原 `local/README.internal.md`、`AGENTS.md`、`local/hooks` 等本地上下文本从未入库，用户已确认原内部 README 无备份，本地目录删除后不可恢复；本文件为基于当前仓库内容的重建版，不冒充原文。
- 归档后仅作只读查阅；需要继续开发时先解除归档并同步治理台账。