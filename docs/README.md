# Subject-Courseware-Studio 文档索引

> 治理规范：[ReSerendipity/.github/governance](https://github.com/ReSerendipity/.github/tree/main/governance)

本仓是高中九科（12 份课件，化学与物理各含 2 个课题）离线三维课件的完整交付物 + 生产线 + 证据仓（`courseware/` 为最终产物）。
仓总入口见根 [README.md](../README.md)；**权威文档索引是 [INDEX.md](INDEX.md)，本文件只保留“生产与验收”视角的展开清单**；流程技能正文在 [skills/rebuilding-courseware-subjects/SKILL.md](../skills/rebuilding-courseware-subjects/SKILL.md)。

## 生产与验收

| 文档 | 内容 |
|---|---|
| [生产流程.md](生产流程.md) | 一科一遍的操作摘要：前置、14 道闸门、每科入口文件、重新打包本仓库 |
| [目录与验收规范.md](目录与验收规范.md) | 仓内目录职责、命名、构建/运行/测试命令与离线/视觉/性能验收口径 |
| [仓库审查与楞次定律验收报告.md](仓库审查与楞次定律验收报告.md) | 2026-11 仓库代码/安全/结构审查与新增楞次定律课件的实测验收报告 |
| [验收台账.md](验收台账.md) | 数据台账（生成于各科 evidence，非手填）：结构测试/离线/性能 A/B、后处理档位审计、画面客观审计、逐科自报弱点、视觉验收结论 |
| [教学取舍与已知问题.md](教学取舍与已知问题.md) | 初版九件被打回的教训 + 生物/地理的教学化建模取舍 + 通用口径（三维场景是教学示意，不是实测复原） |

## 治理

| 文档 | 内容 |
|---|---|
| [agent-contract.md](agent-contract.md) | Agent 契约（v2，与 governance 模板逐字节一致） |
| [release-governance.md](release-governance.md) | 发布 / 回滚规范（已实例化 2026-11-04；CI 已接入，暂无发布产物，发布链待需要时再建） |
