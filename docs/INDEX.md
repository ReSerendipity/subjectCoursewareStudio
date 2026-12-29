# Subject-Courseware-Studio 文档索引

> 初次建立：2026-11-10 ｜ 逐条核对日期见下表 ｜ 仓总入口：根 [README.md](../README.md) ｜ 流程技能正文：[skills/rebuilding-courseware-subjects/SKILL.md](../skills/rebuilding-courseware-subjects/SKILL.md)
> 治理规范：[ReSerendipity/.github/governance](https://github.com/ReSerendipity/.github/tree/main/governance)

本仓是高中九科（12 份课件，化学与物理各含 2 个课题）离线三维课件的完整交付物 + 生产线 + 证据仓。

## 生产与验收

| 文档 | 用途 | 状态 | 最后更新 |
|---|---|---|---|
| [生产流程.md](生产流程.md) | 一科一遍的操作摘要：前置、14 道闸门、每科入口文件、重新打包本仓库 | 现行 | 2026-11-10 |
| [目录与验收规范.md](目录与验收规范.md) | 仓内目录职责、命名、构建/运行/测试命令与验收口径 | 现行 | 2026-11-29 |
| [仓库审查与楞次定律验收报告.md](仓库审查与楞次定律验收报告.md) | 仓库代码/安全/结构审查与新增楞次定律课件实测验收 | 现行 | 2026-11-29 |
| [验收台账.md](验收台账.md) | 数据台账（生成于各科 evidence，非手填）：结构测试/离线/性能 A/B、后处理档位审计、画面客观审计、逐科自报弱点、视觉验收结论 | 现行 | 2026-11-10 |
| [教学取舍与已知问题.md](教学取舍与已知问题.md) | 初版九件被打回的教训 + 生物/地理的教学化建模取舍 + 通用口径（三维场景是教学示意，不是实测复原） | 现行 | 2026-11-10 |
| [ledger.json](ledger.json) | 台账数据源（脚本生成，勿手改） | 现行 | 2026-11-10 |

## 治理

| 文档 | 用途 | 状态 | 最后更新 |
|---|---|---|---|
| [agent-contract.md](agent-contract.md) | Agent 契约（v2，与 governance 模板逐字节一致） | 现行 | 2026-11-10 |
| [release-governance.md](release-governance.md) | 发布 / 回滚规范（已实例化；CI 已接入，发布链待需要时再建） | 现行 | 2026-11-10 |
| [README.md](README.md) | 文档索引入口（本文件） | 现行 | 2026-11-10 |

## 根级文档

| 文档 | 用途 | 状态 | 最后更新 |
|---|---|---|---|
| [../README.md](../README.md) | 仓总入口：12 份课件清单、状态表、跑起来、来源与完整证据 | 现行 | 2026-11-29 |
| [../CHANGELOG.md](../CHANGELOG.md) | 变更记录（Keep a Changelog） | 现行 | 2026-11-10 |
| [../AGENTS.md](../AGENTS.md) | 本地 agent 治理（不入库，由 .gitignore 排除） | 本地已清理（无备份） | 2026-10-31 |

## 技能与本地文档

| 文档 | 用途 | 状态 | 最后更新 |
|---|---|---|---|
| [../skills/rebuilding-courseware-subjects/SKILL.md](../skills/rebuilding-courseware-subjects/SKILL.md) | 流程技能正文：13 道闸门、诊断方法、性能测量口径 | 现行 | 2026-11-10 |
| [../skills/rebuilding-courseware-subjects/references/pipeline-map.md](../skills/rebuilding-courseware-subjects/references/pipeline-map.md) | 一科重建的管线地图与文件清单 | 现行 | 2026-11-10 |
| [../skills/rebuilding-courseware-subjects/references/diagnostics.md](../skills/rebuilding-courseware-subjects/references/diagnostics.md) | 画面诊断代码片段（投影、射线、无光照二分、对照拼图） | 现行 | 2026-11-10 |
| [../skills/rebuilding-courseware-subjects/assets/next-subject-prompt.md](../skills/rebuilding-courseware-subjects/assets/next-subject-prompt.md) | 新开对话粘贴用提示词模板 | 现行 | 2026-11-10 |
| [../skills/rebuilding-courseware-subjects/assets/prompts/biology.md](../skills/rebuilding-courseware-subjects/assets/prompts/biology.md) | 生物科提示词 | 现行 | 2026-11-10 |
| [../skills/rebuilding-courseware-subjects/assets/prompts/geography.md](../skills/rebuilding-courseware-subjects/assets/prompts/geography.md) | 地理科提示词 | 现行 | 2026-11-10 |
| [../skills/rebuilding-courseware-subjects/assets/prompts/history.md](../skills/rebuilding-courseware-subjects/assets/prompts/history.md) | 历史科提示词 | 现行 | 2026-11-10 |
| [../skills/rebuilding-courseware-subjects/assets/prompts/physics.md](../skills/rebuilding-courseware-subjects/assets/prompts/physics.md) | 物理科提示词 | 现行 | 2026-11-10 |
| [../skills/rebuilding-courseware-subjects/assets/prompts/politics.md](../skills/rebuilding-courseware-subjects/assets/prompts/politics.md) | 政治科提示词 | 现行 | 2026-11-10 |
| [../skills/README.md](../skills/README.md) | 技能目录说明 | 现行 | 2026-11-10 |
| [../local/agents/GOTCHAS.md](../local/agents/GOTCHAS.md) | 本仓踩坑台账（ADR-0019，已入库） | 已入库 | 2026-12-05 |
| [../local/agents/REVISION_LOG.md](../local/agents/REVISION_LOG.md) | 自进化修订记录（ADR-0019，已入库） | 已入库 | 2026-12-05 |

## 归档

| 文档 | 用途 | 状态 | 最后更新 |
|---|---|---|---|
| [../_archive/INDEX.md](../_archive/INDEX.md) | 归档区索引与判定口径（2026-11-08 建立；2026-12-29 补充重建内部说明） | 现行 | 2026-12-29 |
| [../_archive/README.internal.reconstructed.md](../_archive/README.internal.reconstructed.md) | 原 `local/README.internal.md` 的重建版（非原文，仅作维护背景留存） | 历史 | 2026-12-29 |
