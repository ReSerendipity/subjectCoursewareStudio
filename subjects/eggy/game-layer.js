/* 蛋仔漫游游戏层：第三人称漫游 + NPC 讲解 + 问答 + 任务/等级 + 奖励。
   依赖基座暴露的 window.lessonApp 与 window.THREE；由 build.cjs 注入到副本 HTML。 */
(() => { 'use strict';
const app = window.lessonApp, T = window.THREE;
if (!app || !T) { console.warn('[game] base hooks missing'); return; }
const $ = id => document.getElementById(id);

const DOCENTS = window.EGGY_LESSON.docents, SOLIDS = window.EGGY_LESSON.solids, BOUNDS = window.EGGY_LESSON.bounds;

function eggSVG(body, cap) {
 const b = '#' + body.toString(16).padStart(6, '0'), c = '#' + cap.toString(16).padStart(6, '0');
 return '<svg viewBox="0 0 40 40" width="100%" height="100%"><ellipse cx="20" cy="25" rx="13" ry="14" fill="' + b + '"/><path d="M8 15a12 12 0 0 1 24 0z" fill="' + c + '"/><rect x="8" y="13" width="24" height="3.4" rx="1.7" fill="#f4f6f4"/><circle cx="15.5" cy="24" r="2.6" fill="#fff"/><circle cx="24.5" cy="24" r="2.6" fill="#fff"/><circle cx="15.5" cy="24" r="1.2" fill="#22333a"/><circle cx="24.5" cy="24" r="1.2" fill="#22333a"/></svg>';
}

/* ---------- DOM ---------- */
const root = document.createElement('div'); root.id = 'game-root'; root.hidden = true;
root.innerHTML =
 '<div id="game-banner"><small>EGGY AMMONIA FACTORY</small><strong>蛋仔版合成氨工厂 · 工厂参观</strong></div>' +
 '<div id="game-hud">' +
   '<div class="hud-card" id="player-card"><div class="face">' + eggSVG(0x2f9dc4, 0x2f9dc4) + '</div><div class="who"><strong>小氨</strong><span id="player-level">Lv.1 工厂参观员</span><div id="xp-bar"><span id="xp-fill"></span></div></div></div>' +
   '<div class="hud-card" id="quest-card"><div class="q-head"><span>! 工厂参观</span><span class="zone" id="quest-zone">全景</span></div><div id="quest-title">找到 ' + DOCENTS.length + ' 位蛋仔讲解员</div><div id="quest-sub">跟着地图上的讲解点走</div><div id="quest-bar"><span id="quest-fill"></span></div><div id="quest-foot"><span id="quest-count">讲解点 0/' + DOCENTS.length + '</span><span class="star" id="quest-quiz">★ 完成问答 0</span></div></div>' +
 '</div>' +
 '<div id="game-labels"></div>' +
 '<div id="interact-prompt" hidden><span class="key">E</span><span>与 <b id="prompt-name"></b> 聊天</span></div>' +
 '<div id="key-hints"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>移动</span><span><kbd>Shift</kbd>加速</span><span><kbd>Space</kbd>跳跃</span><span><kbd>E</kbd>聊天</span></div>' +
 '<div id="joystick"><div class="stick"></div><span class="cap">移动</span></div>' +
 '<div id="dialog" hidden></div>' +
 '<div id="reward" hidden><div class="r-card"><div class="r-badge"><svg viewBox="0 0 64 64" width="72" height="72"><circle cx="32" cy="26" r="18" fill="#f0a63c"/><circle cx="32" cy="26" r="12" fill="#fdf3d7"/><path d="M24 40l-6 18 14-8 14 8-6-18z" fill="#e2606b"/><path d="M32 18l2.6 5.4 6 .8-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6-4.3-4.2 6-.8z" fill="#f0a63c"/></svg></div><h2>参观完成！</h2><p>你已听完全部 ' + DOCENTS.length + ' 位讲解员并完成随堂问答。</p><div class="r-title">合成氨工厂 · 荣誉参观员</div><br><button id="reward-close">继续自由漫游</button></div></div>';
document.body.append(root);
const sw = document.createElement('div'); sw.id = 'mode-switch';
sw.innerHTML = '<button id="mode-overview" aria-pressed="true">总览讲解</button><button id="mode-game" aria-pressed="false">入厂漫游</button>';
document.body.append(sw);

/* ---------- 3D 角色 ---------- */
const gameGroup = new T.Group(); gameGroup.name = 'eggy-game-layer'; gameGroup.visible = false; app.scene.add(gameGroup);
function makeEgg(body, cap) {
 const g = new T.Group();
 const mat = c => new T.MeshStandardMaterial({ color: c, roughness: .55, metalness: .05 });
 const add = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const mesh = new T.Mesh(geo, m); mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); g.add(mesh); return mesh; };
 add(new T.SphereGeometry(.55, 24, 18), mat(body), 0, .66, 0, 1, 1.12, 1);
 add(new T.SphereGeometry(.40, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(cap), 0, 1.10, 0, 1, .72, 1);
 add(new T.CylinderGeometry(.40, .40, .09, 24), mat(0xf4f6f4), 0, 1.06, 0);
 add(new T.SphereGeometry(.09, 12, 10), mat(0xffffff), -.18, .80, .50);
 add(new T.SphereGeometry(.09, 12, 10), mat(0xffffff), .18, .80, .50);
 add(new T.SphereGeometry(.045, 10, 8), mat(0x22333a), -.18, .80, .56);
 add(new T.SphereGeometry(.045, 10, 8), mat(0x22333a), .18, .80, .56);
 add(new T.SphereGeometry(.12, 12, 10), mat(0x43c6ac), -.56, .62, 0);
 add(new T.SphereGeometry(.12, 12, 10), mat(0x43c6ac), .56, .62, 0);
 const ring = add(new T.TorusGeometry(.46, .035, 10, 32), mat(0xf4f6f4), 0, .06, 0); ring.rotation.x = Math.PI / 2;
 return g;
}
const avatar = makeEgg(0x2f9dc4, 0x2f9dc4); gameGroup.add(avatar);
const npcObjs = DOCENTS.map(d => { const g = makeEgg(d.body, d.cap); g.position.set(d.pos[0], 0, d.pos[1]); g.scale.setScalar(.92); gameGroup.add(g); return g; });
const tagEls = DOCENTS.map((d, i) => { const el = document.createElement('div'); el.className = 'npc-tag'; el.innerHTML = '<span class="num">' + (i + 1) + '</span><span class="nm">' + d.name + '</span><span class="rl">' + d.zone + '</span><span class="echat">E 聊天</span>'; $('game-labels').append(el); return el; });

/* ---------- 状态 ---------- */
let gameMode = false, yaw = 0, pitch = .5, dist = 7.5;
const pos = new T.Vector3(-3, 0, 7.6); let vy = 0, onGround = true, faceAngle = Math.PI;
const keys = new Set(); let joy = { x: 0, y: 0 };
let done = new Set(), xp = 0, nearIdx = -1, dlg = null; // dlg={idx,phase,sel}
const camPos = new T.Vector3(), look = new T.Vector3(), proj = new T.Vector3();

/* ---------- 输入 ---------- */
addEventListener('keydown', e => {
 if (!gameMode) return;
 if (e.code === 'Space') { e.preventDefault(); if (onGround && !dlg) { vy = 5.2; onGround = false; } return; }
 if (e.code === 'KeyE') { if (nearIdx >= 0 && !dlg) openDialog(nearIdx); return; }
 if (e.code === 'Escape') { if (dlg) closeDialog(); return; }
 keys.add(e.code);
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
const canvas = $('world');
let lookDrag = null;
canvas.addEventListener('pointerdown', e => { if (!gameMode) return; lookDrag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (!gameMode || !lookDrag) return; yaw -= (e.clientX - lookDrag.x) * .005; pitch = Math.max(.12, Math.min(1.25, pitch + (e.clientY - lookDrag.y) * .004)); lookDrag = { x: e.clientX, y: e.clientY }; });
const endLook = () => { lookDrag = null; };
canvas.addEventListener('pointerup', endLook); canvas.addEventListener('pointercancel', endLook);
canvas.addEventListener('wheel', e => { if (!gameMode) return; e.preventDefault(); dist = Math.max(3, Math.min(12, dist * Math.exp(e.deltaY * .001))); }, { passive: false });
const stick = $('joystick').querySelector('.stick'); let joyId = null, joyCenter = null;
$('joystick').addEventListener('pointerdown', e => { joyId = e.pointerId; const r = $('joystick').getBoundingClientRect(); joyCenter = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; $('joystick').setPointerCapture(e.pointerId); moveJoy(e); });
$('joystick').addEventListener('pointermove', e => { if (e.pointerId === joyId) moveJoy(e); });
const joyEnd = e => { if (e.pointerId !== joyId) return; joyId = null; joy = { x: 0, y: 0 }; stick.style.transform = ''; };
$('joystick').addEventListener('pointerup', joyEnd); $('joystick').addEventListener('pointercancel', joyEnd);
function moveJoy(e) { let dx = e.clientX - joyCenter.x, dy = e.clientY - joyCenter.y; const m = Math.hypot(dx, dy), max = 34; if (m > max) { dx *= max / m; dy *= max / m; } joy = { x: dx / max, y: dy / max }; stick.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; }

/* ---------- 模式 ---------- */
function enterGame() {
 gameMode = true; app.setGameMode(true); document.body.classList.add('game-mode'); root.hidden = false; gameGroup.visible = true;
 $('mode-game').setAttribute('aria-pressed', 'true'); $('mode-overview').setAttribute('aria-pressed', 'false');
 app.scene.traverse(o => { if (/^(perimeter-fence|fence-)/.test(o.name)) { o.visible = false; o.userData.__gameHidden = true; } });
 app.renderer.shadowMap.needsUpdate = true;
}
function exitGame() {
 gameMode = false; app.setGameMode(false); document.body.classList.remove('game-mode'); root.hidden = true; gameGroup.visible = false; closeDialog();
 $('mode-game').setAttribute('aria-pressed', 'false'); $('mode-overview').setAttribute('aria-pressed', 'true');
 app.scene.traverse(o => { if (o.userData.__gameHidden) { o.visible = true; delete o.userData.__gameHidden; } });
 app.resize();
}
$('mode-game').addEventListener('click', enterGame);
$('mode-overview').addEventListener('click', exitGame);

/* ---------- 每帧 ---------- */
window.__gameTick = function (dt) {
 if (!gameMode) return;
 // 移动
 let f = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - joy.y;
 let s = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) + joy.x;
 if (dlg) { f = 0; s = 0; }
 const mag = Math.hypot(f, s); if (mag > 1) { f /= mag; s /= mag; }
 const speed = (keys.has('ShiftLeft') || keys.has('ShiftRight')) ? 7 : 4;
 const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
 if (mag > 0.01) {
  pos.x += (fx * f + rx * s) * speed * dt; pos.z += (fz * f + rz * s) * speed * dt;
  const target = Math.atan2(fx * f + rx * s, fz * f + rz * s); let d = target - faceAngle; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; faceAngle += d * Math.min(1, dt * 10);
 }
 pos.x = Math.max(-BOUNDS.x, Math.min(BOUNDS.x, pos.x)); pos.z = Math.max(-BOUNDS.z, Math.min(BOUNDS.z, pos.z));
 for (const b of SOLIDS) { const dx = pos.x - b.x, dz = pos.z - b.z, px = b.hx + .45 - Math.abs(dx), pz = b.hz + .45 - Math.abs(dz); if (px > 0 && pz > 0) { if (px < pz) pos.x = b.x + Math.sign(dx || 1) * (b.hx + .45); else pos.z = b.z + Math.sign(dz || 1) * (b.hz + .45); } }
 // 跳跃
 vy -= 12 * dt; pos.y += vy * dt; if (pos.y <= 0) { pos.y = 0; vy = 0; onGround = true; }
 avatar.position.copy(pos); avatar.rotation.y = faceAngle;
 avatar.children[0].position.y = .66 + Math.sin(performance.now() * .006) * .02 * (mag > 0.01 ? 1 : 0);
 // NPC _idle
 const t = performance.now() * .001;
 npcObjs.forEach((g, i) => { g.position.y = Math.sin(t * 2 + i) * .03; const dx = pos.x - g.position.x, dz = pos.z - g.position.z; const near = Math.hypot(dx, dz) < 3.2; if (near) g.rotation.y = Math.atan2(dx, dz); });
 // 相机
 const follow = dist * (innerWidth / innerHeight < 0.8 ? 1.6 : 1);
 camPos.set(pos.x + Math.sin(yaw) * follow * Math.cos(pitch), pos.y + follow * Math.sin(pitch) + 1.4, pos.z + Math.cos(yaw) * follow * Math.cos(pitch));
 app.camera.position.copy(camPos); look.set(pos.x, pos.y + 1.1, pos.z); app.camera.lookAt(look);
 app.camera.clearViewOffset(); app.camera.aspect = innerWidth / innerHeight; app.camera.updateProjectionMatrix(); app.camera.updateMatrixWorld();
 // 邻近 & 标签
 nearIdx = -1; let best = 3.2;
 DOCENTS.forEach((d, i) => { const dd = Math.hypot(pos.x - d.pos[0], pos.z - d.pos[1]); if (dd < best) { best = dd; nearIdx = i; } });
 if (dlg) nearIdx = -1;
 $('interact-prompt').hidden = !(nearIdx >= 0 && !dlg);
 if (nearIdx >= 0) $('prompt-name').textContent = DOCENTS[nearIdx].name;
 const w = innerWidth, h = innerHeight;
 DOCENTS.forEach((d, i) => {
  proj.set(d.pos[0], 1.9, d.pos[1]).project(app.camera);
  const el = tagEls[i]; const x = (proj.x * .5 + .5) * w, y = (-proj.y * .5 + .5) * h;
  const show = proj.z < 1 && x > -40 && x < w + 40 && y > 0 && y < h && !(x < 290 && y < 230) && !(Math.abs(x - w / 2) < 230 && y < 120);
  el.style.display = show ? '' : 'none';
  if (show) { el.style.left = x + 'px'; el.style.top = y + 'px'; }
  el.classList.toggle('near', i === nearIdx); el.classList.toggle('done', done.has(i));
 });
};

/* ---------- 对话 / 问答 ---------- */
function openDialog(idx) { dlg = { idx, phase: 'intro', sel: -1, graded: false }; renderDialog(); }
function closeDialog() { dlg = null; $('dialog').hidden = true; try { speechSynthesis.cancel(); } catch {} }
function currentText() { const d = DOCENTS[dlg.idx]; if (dlg.phase === 'intro') return d.intro; if (dlg.phase === 'quiz' || dlg.phase === 'done') return d.quiz.q; return d.lines[dlg.phase]; }
function renderDialog() {
 const box = $('dialog'); if (!dlg) { box.hidden = true; return; } box.hidden = false;
 const d = DOCENTS[dlg.idx], isQuiz = dlg.phase === 'quiz' || dlg.phase === 'done';
 const count = dlg.phase === 'intro' ? '讲解 0/3' : (typeof dlg.phase === 'number' ? '讲解 ' + (dlg.phase + 1) + '/3' : '随堂问答 · 1/1');
 const kind = dlg.phase === 'intro' ? '<span class="d-kind lec">开场 · 工段导览</span>' : (typeof dlg.phase === 'number' ? '<span class="d-kind lec">工段讲解 · 第 ' + (dlg.phase + 1) + ' 步</span>' : '<span class="d-kind">互动选择题 · 答完结案讲解</span>');
 let html = '<div class="d-head"><div class="d-face">' + eggSVG(d.body, d.cap) + '</div><div class="d-id"><div class="d-eyebrow">' + d.zone + ' · 蛋仔讲解员</div><div class="d-name">' + d.name + '</div><div class="d-role">' + d.role + '</div></div><div class="d-count">' + count + '</div></div>' + kind;
 if (isQuiz) {
  html += '<p class="d-text quiz">' + d.quiz.q + '</p><div id="quiz-options">' + d.quiz.options.map((o, i) => {
   let cls = ''; if (dlg.phase === 'done' && i === d.quiz.answer) cls = 'right'; else if (i === dlg.sel) cls = dlg.graded && i !== d.quiz.answer ? 'wrong' : 'sel';
   return '<button data-opt="' + i + '" class="' + cls + '"><span class="opt">' + 'ABC'[i] + '</span><span>' + o + '</span></button>'; }).join('') + '</div>';
  html += '<p id="quiz-feedback" class="' + (dlg.phase === 'done' ? 'good' : (dlg.graded ? 'bad' : '')) + '">' + (dlg.phase === 'done' ? '回答正确。' + d.quiz.explain : (dlg.graded ? '再想想：' + d.quiz.explain : '')) + '</p>';
 } else {
  html += '<p class="d-text">' + currentText() + '</p>';
 }
 let nextLabel, nextDisabled = false;
 if (dlg.phase === 'intro') nextLabel = '开始讲解 →';
 else if (typeof dlg.phase === 'number') nextLabel = dlg.phase < 2 ? '继续 →' : '去答题 →';
 else if (dlg.phase === 'quiz') { nextLabel = dlg.sel < 0 ? '请选择一个答案' : '提交答案'; nextDisabled = dlg.sel < 0; }
 else nextLabel = '完成讲解 ✓';
 html += '<div class="d-actions"><button id="d-read">朗读</button><button id="d-xray" aria-pressed="' + app.state.cutaway + '">透视设备</button><span class="spacer"></span><button id="d-end">结束讲解</button><button id="d-next"' + (nextDisabled ? ' disabled' : '') + '>' + nextLabel + '</button></div>';
 box.innerHTML = html;
 box.querySelectorAll('#quiz-options button').forEach(b => b.addEventListener('click', () => { if (dlg.phase !== 'quiz') return; dlg.sel = Number(b.dataset.opt); dlg.graded = false; renderDialog(); }));
 $('d-read').addEventListener('click', () => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(currentText()); u.lang = 'zh-CN'; u.rate = 1; speechSynthesis.speak(u); } catch { app.notify('当前浏览器不支持朗读。'); } });
 $('d-xray').addEventListener('click', () => { app.state.cutaway = !app.state.cutaway; app.updateCutaway(); renderDialog(); });
 $('d-end').addEventListener('click', closeDialog);
 $('d-next').addEventListener('click', () => {
  if (dlg.phase === 'intro') dlg.phase = 0;
  else if (typeof dlg.phase === 'number') dlg.phase = dlg.phase < 2 ? dlg.phase + 1 : 'quiz';
  else if (dlg.phase === 'quiz') { if (dlg.sel < 0) return; dlg.graded = true; if (dlg.sel === DOCENTS[dlg.idx].quiz.answer) dlg.phase = 'done'; renderDialog(); return; }
  else { complete(dlg.idx); closeDialog(); return; }
  renderDialog();
 });
}
function complete(idx) {
 if (done.has(idx)) return; done.add(idx); xp += 20; refreshHud();
 app.notify('讲解点 ' + done.size + '/' + DOCENTS.length + ' · ' + DOCENTS[idx].name + ' 已完成');
 if (done.size === DOCENTS.length) { $('reward').hidden = false; }
}
$('reward-close').addEventListener('click', () => { $('reward').hidden = true; });
function refreshHud() {
 const lv = 1 + Math.floor(xp / 60); const titles = ['工厂参观员', '见习工艺员', '荣誉参观员'];
 $('player-level').textContent = 'Lv.' + lv + ' ' + (titles[Math.min(lv - 1, 2)]);
 $('xp-fill').style.width = ((xp % 60) / 60 * 100) + '%';
 $('quest-fill').style.width = (done.size / DOCENTS.length * 100) + '%';
 $('quest-count').textContent = '讲解点 ' + done.size + '/' + DOCENTS.length;
 $('quest-quiz').textContent = '★ 完成问答 ' + done.size;
 const next = DOCENTS.findIndex((d, i) => !done.has(i));
 if (next < 0) { $('quest-title').textContent = '全部讲解点已完成'; $('quest-sub').textContent = '可自由漫游或返回总览'; $('quest-zone').textContent = '全景'; }
 else if (done.size === 0) { $('quest-title').textContent = '找到 ' + DOCENTS.length + ' 位蛋仔讲解员'; $('quest-sub').textContent = '跟着地图上的讲解点走'; $('quest-zone').textContent = '全景'; }
 else { const d = DOCENTS[next]; $('quest-title').textContent = '去和 ' + d.name + ' 聊聊'; $('quest-sub').textContent = d.zone + ' · ' + d.role.split(' · ')[1] + ' · 按 E 开始聊天'; $('quest-zone').textContent = d.zone; }
}
refreshHud();
})();
