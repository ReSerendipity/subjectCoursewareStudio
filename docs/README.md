# Subject-Courseware-Studio 文档索引

> 治理规范：[ReSerendipity/.github/governance](https://github.com/ReSerendipity/.github/tree/main/governance)

本仓是高中九科（11 份课件，化学含 2 个课题）离线三维课件的完整交付物 + 生产线 + 证据仓（`courseware/` 为最终产物）。
仓总入口见根 [README.md](../README.md)；文档索引见 [INDEX.md](INDEX.md)；流程技能正文在 [skills/rebuilding-courseware-subjects/SKILL.md](../skills/rebuilding-courseware-subjects/SKILL.md)。

## 生产与验收

| 文档 | 内容 |
|---|---|
| [生产流程.md](生产流程.md) | 一科一遍的操作摘要：前置、14 道闸门、每科入口文件、重新打包本仓库 |
| [验收台账.md](验收台账.md) | 数据台账（生成于各科 evidence，非手填）：结构测试/离线/性能 A/B、后处理档位审计、画面客观审计、逐科自报弱点、视觉验收结论 |
| [教学取舍与已知问题.md](教学取舍与已知问题.md) | 初版九件被打回的教训 + 生物/地理的教学化建模取舍 + 通用口径（三维场景是教学示意，不是实测复原） |

## 治理

| 文档 | 内容 |
|---|---|
| [agent-contract.md](agent-contract.md) | Agent 契约（v2，与 governance 模板逐字节一致） |
| [release-governance.md](release-governance.md) | 发布 / 回滚规范（已实例化 2026-11-04；CI 已接入，暂无发布产物，发布链待需要时再建） |
