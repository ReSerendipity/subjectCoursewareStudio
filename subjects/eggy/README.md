# 合成氨蛋仔漫游（eggy）

## 说明
本件为高中化学「合成氨」课题的**蛋仔漫游 + 总览互动**复刻生产线。
在原版总览讲解基础上叠加：
- **漫游层**：第三人称蛋仔角色、9 位 NPC 讲解员、E 键对话、随堂问答、任务进度与等级奖励
- **总览增强**：流程图弹窗、透视看穿设备、大字模式、交互实验（工序反接）、产量计算器

## 输入
以 tracked 交付件 `courseware/高中-化学-合成氨的生产流程.html` 为基座，做受控补丁注入。

## 偏差记录
因 `toolkit/base/template.html` 为事后重建且缺 `#state-tag`（fresh rebuild 会 ready=error），
本生产线**不以 base template 重新 assemble**，而是以 tracked 交付件为基座输入做受控补丁，
而非从 base template 重新 assemble；该输入 tracked、可复现。

## 文件清单
| 文件 | 作用 |
|---|---|
| `lesson-data.cjs` | DOCENTS / SOLIDS / BOUNDS / lines 内容先行 |
| `game-layer.js` / `game-layer.css` | 漫游游戏层（角色、NPC、对话、问答） |
| `overview-layer.js` / `overview-layer.css` | 总览增强层（流程图、透视、大字、实验、产量计算） |
| `build.cjs` | 11 锚点受控补丁构建 |
| `eggy.test.cjs` | 结构测试 |
| `verify.cjs` | 离线功能验证（file:// + offline） |
| `perf.cjs` | 性能测试（无初版基线） |
| `manifest.cjs` | review-manifest.json 生成 |
