# Changelog

本文件遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [Unreleased]

### Added
- 各科最终课件 `courseware/`（离线单文件，0.76–0.84 MiB/件）与初版归档 `archive/first-batch-rejected/`
- 共享底座 `toolkit/base/` 与可重跑打包脚本 `toolkit/pack/`
- 各科生产线 `subjects/<id>/`（scene + 材质 kit + 结构测试 + verify/perf/capture + 精选证据与 JSON 台账）
- 流程技能 `skills/rebuilding-courseware-subjects/`（SKILL.md、references、六份学科提示词）
- `docs/`：验收台账、生产流程 12 闸门、教学取舍与已知问题

### Added
- 第 10 学科 courseware/高中通用技术.html（闭环控制系统 · 恒温水箱）：由 output/scaffold-subject.cjs 一条命令出骨架，结构契约 6/6、功能契约 7/7、后处理一致性门禁通过；读数是一阶热平衡 + 三种控制律的离散积分仿真，可复算
- 真机安卓核验工装 toolkit/bench/android-device-audit.cjs 与 android-serve-device.cjs（adb + gfxinfo + 截图指纹双向闸；该设备浏览器无 DevTools socket，证据通道按退路口径标注）
- 画面归因四件 acceptance-probe-band/lights/bisect/blackmap.cjs、拼图内联出图 gallery-inline.cjs + png-encode.cjs、原件哈希护栏刷新器 refresh-protected.cjs

### Changed
- 英文视觉打回回炉：真因是共享贴图把背壁「涂黑」（TEX.darkMetal 底色 luma 51 再乘暗色 albedo），改用 TEX.steel 并把墙加高到 46 后，7/7 段上部近黑 52.5–69.3% → 2.7–15.2%
- 语文视觉打回回炉：轮廓光 0.5→1.5 清零上部近黑，并新增江上渔舟、第三道山脊与崖顶松林；同时撤回上一版「雾把中远景压成黑」的错误归因（藏雾实测 18.9%→18.7%）
- 数学、生物背壁按同一配方修复（上部近黑峰值 39.4%→16.4%、42.8%→18.5%）
- 原件哈希护栏 protected.json 改为只盯不可变原件（交付初版九件 + 已冻结的化学参照）；刷新必须先在 git 历史里对上真实构建提交，并用假哈希验证拒绝路径有效
- 文档中的学科数量改为从台账派生，不再写死「九科」
- 实测脚本新增开工前检查：检测到外来 headless Chrome 即拒绝起跑（上一轮正是被孤儿进程污染，绝对值整体抬高近一倍）

### Pending
- 治理五处同步（§4 表、`desired-state.json`、`governance/README.md` 计数、`GOVERNANCE-EXCLUSIONS.md`、CI 接入）
- 第 10 学科视觉验收待用户判定；数学、生物产物已变更，此前的「用户通过」绑定按规则自动作废，需重新过眼
- 学科清单仍分散在 6 个工具里（pack-project / bench-nine-v2 / layout-audit / acceptance-shots / visual-audit / record-verdict），应收成单一注册表——漏改一处不会报错，只会让那一科从某道闸里静默消失
- 本仓为 private，暂无 `LICENSE`；转公开前按 §11 补 Apache-2.0 全文
