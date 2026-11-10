# 发布 / 回滚 规范（Subject-Courseware-Studio）

> **来源与权威**：公共条款见 `ReSerendipity/.github` 的 `REPOSITORY_GUIDELINES.md` §10（发布 / 分发统一规范）。
> 本文件是本仓本地化落地：由公共 `release-governance` 模板实例化，只填本仓特有内容，**不重写、不抵触 §10 的公共条款**。
> 占位符已逐项替换为本仓实测真值；未确定项标注「待定（负责人 + 触发条件）」。
> 实例化日期：2026-11-04。

---

## 0. 远端优先（根原则，不可改写）

发布链的构建、打包、扫描、上传、推送**全部在 GitHub Actions 远端完成**；本地只做三件事：改版本位、落 CHANGELOG、`git tag` + `git push`。本地不执行打包 / 镜像构建 / 发布上传。

> 本仓当前状态：**暂无发布产物，发布链尚未建立（无 release）**；CI 已接入（自净化门禁 + 课件冒烟），但质量闸门不走发布链。判断依据见 §3.1。本节为一旦出现发布产物时的既定根原则，提前固化，避免日后另起一套。

## 1. 版本号规范

- 遵循 **SemVer** `MAJOR.MINOR.PATCH`；预发布用 `-alpha.N` / `-beta.N` / `-rc.N`。
- **唯一权威版本位**：**无（本仓不产出可分发版本）**。本仓交付物为 11 个自包含 HTML 课件（`courseware/`，双击 `file://` 即开，无网络、无外部请求、无构建产物依赖），直接入库交付；实测根目录无 `pyproject.toml` / `package.json` / `config.yaml` / `Cargo.toml` / `go.mod` 等版本声明文件（`toolkit/base/package.json` 仅为构建 / 校验工具的依赖清单，无 name / version 字段，不构成版本位）。待定（仓库所有者 + 出现首个可分发产物时选定唯一权威位）。
- 必须同步的其它版本位：**无**。
- 版本位漂移校验入口：**当前无**（无版本位即无漂移可钉）。待定（同上触发条件）。
- 自动化方式：CI 已接入（`.github/workflows/self-purify.yml` 自净化门禁 + `.github/workflows/courseware-smoke.yml` 课件冒烟），但**无 release/发布 workflow**；无 release-please；`git tag -l` 为空（2026-11-04 实测），无发布基线。若日后建链，release-please 与手动 tag 二选一，并在本节补注哪些位自动、哪些位必须人补。

## 2. CHANGELOG 管理

- 遵循 **Keep a Changelog**：`Added / Changed / Fixed / Deprecated / Removed / Security`。
- **现状**：本仓已建立根级 `CHANGELOG.md`（Keep a Changelog 结构；当前无版本化发布，仅含 `[Unreleased]` 段）。
- 每次合并 `main` 在 `[Unreleased]` 追加；type 映射 `feat→Added`、`fix→Fixed`、`refactor→Changed`。
- 发版时 `[Unreleased]` → `[VERSION] - YYYY-MM-DD`。

## 3. 发布流程（远端）

### 3.1 发布链现状与判断（本仓核心决定）

**决定：本仓暂无发布产物，发布链待需要时再建——当前不新建任何 release workflow。**

判断依据（2026-11-04 实测）：

1. **仓内无可分发制品的构建声明**：交付物为 11 个自包含 HTML 课件（`courseware/`），直接入库交付、不经打包分发；`toolkit/base/package.json` 仅为构建 / 校验工具的依赖清单（playwright、three），不构建 wheel / 安装包。重建课件需源工作区布局，单独克隆不可直接重建（见根 README「跑起来」节说明）。
2. **无发布 workflow**：`.github/workflows/` 仅有自净化门禁与课件冒烟（`self-purify.yml` / `courseware-smoke.yml`），无 `release.yml`、无 release-please 配置；发布链待需要时再建。
3. **无 tag**：`git tag -l` 为空，无发布基线。
4. **质量闸门不走发布链**：各科结构测试与校验脚本（`test.cjs` / `verify.cjs` / `perf.cjs`）加 `docs/验收台账.md` 数据核对，属交付前检查（见 §7），不构成发布门禁。

**触发建链条件**：当且仅当本仓出现明确的可分发产物（例如课件包需要按版本对外分发，或需要在 GitHub Release 挂资产）时，再按 §10.1–§10.4 建最小 tag 驱动发布链（`push: tags: v*` → 远端构建 → draft Release → 人工 `published`）。在此之前不硬建 workflow，避免空跑常红。

### 3.2 一旦建链后的固定流程（预设，待触发）

1. 确认 `CHANGELOG.md` 的 `[Unreleased]` 条目完整。
2. 同步版本位（见 §1 清单，当前无版本位）。
3. 本地打 tag 并推送：`git tag vX.Y.Z` → `git push origin vX.Y.Z`。
4. 远端凭 tag 触发发布 workflow（待建）构建产物。
5. 远端建 **draft Release** 并挂资产 → 人工审核后 `published`。
6. 盯到终态：`gh run list` 确认绿；红了当场修或 revert 止损。

## 4. 分发产物与完整性

| 产物 | 构建位置 | 标签 / 命名 | 完整性手段 |
|---|---|---|---|
| 暂无（本仓不产出可分发版本；`courseware/` 九件自包含 HTML 即最终交付物，直接入库） | — | — | — |

- 容器镜像：当前无；若日后推 `ghcr.io`，须 `packages: write` 并用 `GITHUB_TOKEN` 登录，tag 取不可变 semver + `sha`，**不得以 `latest` 作发布基线**，镜像引用全小写，发布前经 Trivy `CRITICAL,HIGH`（`ignore-unfixed`）阻断（豁免逐条登记在 `.trivyignore.yaml`，含理由 + expiration），并开 `provenance: true` + `sbom: true`。
- **不使用 GPG 分离签名**（2026-10-18 裁决）；完整性手段日后按 `SHA256SUMS.txt` 承担。本仓当前无发布资产，待出现产物时再定。

## 5. 回滚

- **判定**（满足任一即触发）：本仓无在线服务、无运行中产物，无 SLA 类阈值；触发判据为课件交付物或证据数据被误改 / 损坏、误入库敏感信息、破坏性改动已合入 `main`。待定（仓库所有者 + 首个发布产物上线后补具体阈值）。
- **执行**：课件交付物**以归档副本恢复（见 `archive/`）**——`archive/first-batch-rejected/` 为初版九件基线；代码层用 `git revert`（保历史、可再 forward）。本仓无运行中配置需要回滚；若日后有不可变产物发布，按上一版 tag 重推。
- **破坏性动作**：重指向 / 删除 tag、移动任何远端 ref → **须仓库所有者单独授权**。本仓当前无 tag，不涉及。
- **回滚后验证**：重跑受影响各科 `test.cjs` / `verify.cjs` / `perf.cjs` 全绿，并与 `docs/验收台账.md` 数据核对一致。

## 6. SLA / 错误预算

- 本仓为离线课件交付物仓：无对外运行服务、无在线可用性目标，**SLA / 错误预算暂不适用**。
- 待定（仓库所有者 + 出现对外部署的运行服务时再定，默认对齐 §10 公共口径 99.5%/月）。

## 7. 发布前检查清单

- [ ] 版本位全部同步（见 §1 清单）——当前无版本位，N/A
- [ ] CHANGELOG `[Unreleased]` 已改版本 + 日期——当前无版本化发布，N/A
- [ ] 测试 / 覆盖率门禁命令通过——各科 `test.cjs` / `verify.cjs` / `perf.cjs` 全绿、数据与 `docs/验收台账.md` 一致（交付前质量闸门）
- [ ] lint / format 命令全绿——本仓无 lint / format 门禁配置，N/A
- [ ] 镜像类仓：Trivy 阻断通过，豁免已在 `.trivyignore.yaml` 登记理由 + expiration——本仓非镜像仓，N/A
- [ ] 镜像类仓：`provenance: true` + `sbom: true` 已开——本仓非镜像仓，N/A
- [ ] **本地未产出任何发布交付物**（全部远端构建）——当前无发布链，N/A（课件 HTML 为入库交付物，不经发布链构建）

---

## 差异点采集清单（生成时逐项替换）

| 占位符 | 采集来源 | 本仓取值 |
|---|---|---|
| 版本位文件与字段 | 仓内版本声明（`pyproject.toml` / `config.yaml` / `package.json`） | 无（本仓不产出可分发版本；`toolkit/base/package.json` 仅为工具依赖清单，无版本字段） |
| 其它需同步版本位 | `grep -rn` 版本串 | 无 |
| 版本一致性校验入口 | `tests/**` 或等效校验脚本 | 各科 `test.cjs` / `verify.cjs` / `perf.cjs` 与 `docs/验收台账.md` |
| 自动化方式 | `.github/workflows/`（是否有 release-please） | CI 已接入（自净化 + 冒烟），无 release/无 release-please |
| 发布 workflow 文件名 | `.github/workflows/` | 无发布 workflow（发布链待需要时再建） |
| 产物形态与标签规则 | 构建 workflow | 无可分发产物（courseware 自包含 HTML 直接入库交付） |
| 完整性手段 | Release 资产清单 | 无；日后按 `SHA256SUMS.txt`（无 GPG） |
| 回滚判定阈值 | 运行手册 / 监控 | 无运行服务；课件以归档副本恢复（见 `archive/`） |
| 回滚后验证命令 | `tests/smoke` 等 | 各科 `test.cjs` / `verify.cjs` / `perf.cjs` + 对照 `docs/验收台账.md` |
| 技术栈 | `package.json` / `pyproject.toml` / 静态站 | 静态自包含 HTML（three.js）+ Node 工具脚本（`.cjs`） |
| 部署目标 | `deploy/` / Pages workflow | 无部署（离线 `file://` 双击即开） |

## 禁止事项

- 不得重写 §10 的公共条款（远端优先、tag 驱动、版本位一致、不可变标签、扫描阻断、无 GPG）。
- 不得引入 `latest` 作发布基线；不得保留或新建 GPG 签名流程。
- 不得留空占位符，不得编造阈值。
