/* 总览层：流程图 / 透视 / 大字 / 帮助 / 交互实验 / 产量计算。依赖 window.lessonApp、window.EGGY_LESSON。 */
(() => { 'use strict';
const app = window.lessonApp, T = window.THREE, DOCENTS = window.EGGY_LESSON.docents;
if (!app || !T) return;
const $ = id => document.getElementById(id);
const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

/* 工具栏 */
const tb = mk('div'); tb.id = 'ov-toolbar';
tb.innerHTML = '<button id="ov-flow" aria-pressed="false">流程图</button><button id="ov-xray" aria-pressed="false">透视</button><button id="ov-big" aria-pressed="false">大字</button><button id="ov-help" aria-pressed="false">帮助</button>';
document.body.append(tb);

/* 流程图弹层 */
const flow = mk('div', 'ov-modal'); flow.id = 'flow-overlay'; flow.hidden = true;
const flowCard = mk('div', 'ov-card');
flowCard.innerHTML = '<button class="close" id="flow-close">关闭</button><h2>工艺流程图</h2><p class="sub">点击任一工段跳转观察；合成回路含循环气返回。</p><div id="flow-list"></div><div class="flow-loop">循环回路：分离后的未反应 N₂ / H₂ → 循环气 → 返回压缩机入口，提高总利用率。</div>';
flow.append(flowCard); document.body.append(flow);
function buildFlow() {
 const list = $('flow-list'); list.replaceChildren();
 app.config.stages.forEach((s, i) => {
  if (i > 0) list.append(mk('div', 'flow-arrow', '↓'));
  const b = mk('button', 'flow-node' + (i === app.state.stage ? ' cur' : ''));
  b.innerHTML = '<span class="n">' + (i === 0 ? '◎' : i) + '</span><span class="t">' + s.label + '</span><span class="g">' + (s.group || '') + '</span>';
  b.addEventListener('click', () => { app.selectStage(i); flow.hidden = true; $('ov-flow').setAttribute('aria-pressed', 'false'); });
  list.append(b);
 });
}
$('ov-flow').addEventListener('click', () => { const open = flow.hidden; buildFlow(); flow.hidden = !open; $('ov-flow').setAttribute('aria-pressed', String(open)); });
$('flow-close').addEventListener('click', () => { flow.hidden = true; $('ov-flow').setAttribute('aria-pressed', 'false'); });

/* 帮助弹层 */
const help = mk('div', 'ov-modal'); help.id = 'help-overlay'; help.hidden = true;
help.innerHTML = '<div class="ov-card"><button class="close" id="help-close">关闭</button><h2>操作帮助</h2><p class="sub">总览与漫游两种模式的全部操作。</p>' +
 '<table>' +
 '<tr><td>总览 · 视角</td><td>左键拖动旋转 · 滚轮缩放 · 右键 / Shift 拖动平移 · 点标签或设备跳工段</td></tr>' +
 '<tr><td>总览 · 步骤</td><td>底部步骤条 / 左右箭头逐段观察 · 自动导览每 8 秒推进</td></tr>' +
 '<tr><td>总览 · 参数</td><td>右栏滑杆实时改变工况 · 指标与状态联动 · 超压会故障联锁需重置</td></tr>' +
 '<tr><td>总览 · 工具</td><td>流程图跳段 · 透视看穿设备 · 大字放大 · 剖切 / 标签 / 音效 / 全屏在右栏底部</td></tr>' +
 '<tr><td>总览 · 实验</td><td>右栏「交互实验」把工序顺序反接，观察催化剂中毒与联锁；「产量计算」估算液氨产量</td></tr>' +
 '<tr><td>漫游 · 移动</td><td>W A S D / 方向键移动 · Shift 加速 · Space 跳跃 · 左下摇杆（触屏）</td></tr>' +
 '<tr><td>漫游 · 视角</td><td>按住拖动转视角 · 滚轮拉近距离</td></tr>' +
 '<tr><td>漫游 · 学习</td><td>靠近讲解员按 E 聊天 · 听讲解 → 答随堂问答 → 完成讲解点 · 集齐全部获荣誉奖励</td></tr>' +
 '</table></div>';
document.body.append(help);
$('ov-help').addEventListener('click', () => { const open = help.hidden; help.hidden = !open; $('ov-help').setAttribute('aria-pressed', String(open)); });
$('help-close').addEventListener('click', () => { help.hidden = true; $('ov-help').setAttribute('aria-pressed', 'false'); });

/* 透视 x-ray */
let xray = false; const saved = new Map();
function setXray(on) {
 xray = on;
 if (on) {
  app.root.traverse(o => { const m = o.material; if (!m) return; for (const mm of Array.isArray(m) ? m : [m]) { if ((mm.isMeshStandardMaterial || mm.isMeshPhysicalMaterial) && !mm.transparent && !saved.has(mm)) { saved.set(mm, { opacity: mm.opacity, transparent: mm.transparent, depthWrite: mm.depthWrite }); mm.transparent = true; mm.opacity = .3; mm.depthWrite = false; mm.needsUpdate = true; } } });
 } else {
  for (const [mm, s] of saved) { mm.opacity = s.opacity; mm.transparent = s.transparent; mm.depthWrite = s.depthWrite; mm.needsUpdate = true; } saved.clear();
 }
 $('ov-xray').setAttribute('aria-pressed', String(on));
}
$('ov-xray').addEventListener('click', () => setXray(!xray));

/* 大字 */
$('ov-big').addEventListener('click', () => { const on = !document.body.classList.contains('big-text'); document.body.classList.toggle('big-text', on); $('ov-big').setAttribute('aria-pressed', String(on)); });

/* 交互实验：工序顺序反接 */
const exp = mk('details', 'section'); exp.id = 'experiment'; exp.open = true;
exp.innerHTML = '<summary>交互实验 · 工序顺序</summary>' +
 '<label class="check-row"><input type="checkbox" id="exp-reverse">顺序反了：未净化先送合成</label>' +
 '<div id="exp-readout"><div class="cell"><span>催化剂活性</span><strong id="exp-act">100%</strong></div><div class="cell"><span>相对产率</span><strong id="exp-yield">100%</strong></div><div class="cell"><span>状态</span><strong id="exp-state">正常</strong></div></div>' +
 '<p id="exp-note">正常顺序：先净化脱除 CO / CO₂，再进合成塔，铁催化剂保持活性。</p>';
$('intro').insertAdjacentElement('afterend', exp);
$('exp-reverse').addEventListener('change', () => {
 const bad = $('exp-reverse').checked;
 app.state.fault = bad; app.selectStage(app.state.stage);
 $('exp-readout').classList.toggle('bad', bad);
 $('exp-act').textContent = bad ? '<15%' : '100%';
 $('exp-yield').textContent = bad ? '<20%' : '100%';
 $('exp-state').textContent = bad ? '中毒联锁' : '正常';
 $('exp-note').textContent = bad ? '顺序反了：CO / CO₂ 未脱除就接触铁催化剂，活性位被占据而中毒，产率骤降并触发联锁停机。取消勾选并重置可恢复。' : '正常顺序：先净化脱除 CO / CO₂，再进合成塔，铁催化剂保持活性。';
 app.notify(bad ? '顺序反了：催化剂中毒，联锁停机。' : '已恢复正确工序顺序。');
});

/* 产量计算 */
const yld = mk('details', 'section'); yld.id = 'yield-calc'; yld.open = true;
yld.innerHTML = '<summary>产量计算 · 合成回路</summary>' +
 '<div class="control"><label class="control-head"><span>新鲜气 F</span><output id="y-F-out">1000 kmol/h</output></label><input type="range" id="y-F" min="100" max="2000" step="50" value="1000"></div>' +
 '<div class="control"><label class="control-head"><span>单程转化率 c</span><output id="y-c-out">15 %</output></label><input type="range" id="y-c" min="5" max="40" step="1" value="15"></div>' +
 '<div class="control"><label class="control-head"><span>循环比 R</span><output id="y-R-out">2.5</output></label><input type="range" id="y-R" min="0" max="5" step="0.1" value="2.5"></div>' +
 '<div id="yield-out"><div class="cell"><span>总转化率 X</span><strong id="y-X">—</strong></div><div class="cell"><span>液氨产量</span><strong id="y-t">—</strong></div></div>' +
 '<p id="exp-note">X = c(1+R)/(1+cR)；NH₃ = 0.5·F·X（kmol/h），×17/1000 得 t/h。</p>';
exp.insertAdjacentElement('afterend', yld);
function calcYield() {
 const F = Number($('y-F').value), c = Number($('y-c').value) / 100, R = Number($('y-R').value);
 $('y-F-out').textContent = F + ' kmol/h'; $('y-c-out').textContent = (c * 100) + ' %'; $('y-R-out').textContent = R;
 const X = c * (1 + R) / (1 + c * R); const kmol = 0.5 * F * X; const t = kmol * 17 / 1000;
 $('y-X').textContent = (X * 100).toFixed(1) + ' %'; $('y-t').textContent = t.toFixed(2) + ' t/h';
}
['y-F', 'y-c', 'y-R'].forEach(id => $(id).addEventListener('input', calcYield));
calcYield();
})();
