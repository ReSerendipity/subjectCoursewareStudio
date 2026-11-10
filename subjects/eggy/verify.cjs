// 合成氨蛋仔漫游 · 真机验收（file:// + offline）
const path = require('path'), fs = require('fs');
const subjects = require(path.join(__dirname, '../../toolkit/bench/subjects.cjs'));
const { LIST, ARTIFACT_NAME } = subjects;
const eggy = LIST.find(s => s.id === 'eggy');
const FILE = path.join(__dirname, '../../courseware/', ARTIFACT_NAME(eggy));
if (!fs.existsSync(FILE)) { console.error('产物不存在：' + FILE); process.exit(1); }

const SHOTS = path.join(require('os').tmpdir(), 'eggy-verify-shots');
fs.mkdirSync(SHOTS, { recursive: true });

let playwrightCore;
try { playwrightCore = require(path.join(__dirname, '../../toolkit/base/node_modules/playwright-core')); } catch {
 try { playwrightCore = require('playwright-core'); } catch { console.error('无法加载 playwright-core'); process.exit(1); }
}
const { chromium } = playwrightCore;

const results = [];
const ok = (name, pass, detail) => { results.push({ name, pass, detail }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (detail ? ' · ' + detail : '')); };
const dir = __dirname;

(async function run() {
 const browser = await chromium.launch({ channel: 'chrome', headless: true });
 const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
 const errors = [], external = [];
 page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
 page.on('pageerror', e => errors.push('pageerror: ' + e.message));
 page.on('request', r => { if (!r.url().startsWith('file://') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) external.push(r.url()); });

 await page.goto('file://' + FILE);
 await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', { timeout: 30000 });
 await page.waitForTimeout(1200);
 await page.screenshot({ path: path.join(SHOTS, '01-overview.png') });
 ok('overview ready + panel visible', await page.isVisible('#panel'));
 ok('overview hides game characters', await page.evaluate(() => window.lessonApp.scene.getObjectByName('eggy-game-layer').visible === false));

 ok('overview toolbar visible', await page.isVisible('#ov-toolbar'));
 await page.click('#ov-flow'); await page.waitForTimeout(200);
 ok('flow overlay opens with nodes', (await page.locator('#flow-list .flow-node').count()) === 10);
 await page.screenshot({ path: path.join(SHOTS, '12-flow.png') });
 await page.click('#flow-list .flow-node:nth-child(7)'); await page.waitForTimeout(300);
 const stageAfterFlow = await page.evaluate(() => window.lessonApp.state.stage);
 ok('flow node jumps stage', stageAfterFlow === 3, 'stage=' + stageAfterFlow);
 ok('flow overlay closes on select', !(await page.isVisible('#flow-overlay')));
 await page.click('#ov-xray'); await page.waitForTimeout(200);
 const xrayOn = await page.evaluate(() => { let n = 0; window.lessonApp.root.traverse(o => { const m = o.material; if (m && m.isMeshStandardMaterial && m.transparent && Math.abs(m.opacity - .3) < 1e-6) n++; }); return n; });
 ok('xray makes shells transparent', xrayOn > 0, 'mats=' + xrayOn);
 await page.screenshot({ path: path.join(SHOTS, '13-xray.png') });
 await page.click('#ov-xray'); await page.waitForTimeout(200);
 const xrayOff = await page.evaluate(() => { let n = 0; window.lessonApp.root.traverse(o => { const m = o.material; if (m && m.isMeshStandardMaterial && m.transparent && Math.abs(m.opacity - .3) < 1e-6) n++; }); return n; });
 ok('xray restores materials', xrayOff === 0, 'mats=' + xrayOff);
 await page.click('#ov-big'); ok('big-text on', await page.evaluate(() => document.body.classList.contains('big-text')));
 await page.click('#ov-big'); ok('big-text off', await page.evaluate(() => !document.body.classList.contains('big-text')));
 await page.click('#ov-help'); ok('help opens', await page.isVisible('#help-overlay'));
 await page.screenshot({ path: path.join(SHOTS, '14-help.png') });
 await page.click('#help-close'); ok('help closes', !(await page.isVisible('#help-overlay')));

 await page.check('#exp-reverse'); await page.waitForTimeout(300);
 ok('experiment latches fault', await page.evaluate(() => window.lessonApp.state.fault === true));
 ok('run disabled under fault', await page.locator('#run').isDisabled());
 ok('experiment readout bad', (await page.textContent('#exp-state')) === '中毒联锁');
 await page.screenshot({ path: path.join(SHOTS, '15-experiment.png') });
 await page.uncheck('#exp-reverse'); await page.waitForTimeout(300);
 ok('experiment restores', await page.evaluate(() => window.lessonApp.state.fault === false));
 ok('run re-enabled', !(await page.locator('#run').isDisabled()));

 const defX = await page.textContent('#y-X');
 ok('yield default correct', defX.trim() === '38.2 %', defX);
 await page.evaluate(() => { const e = document.getElementById('y-c'); e.value = '40'; e.dispatchEvent(new Event('input')); });
 const hiX = await page.textContent('#y-X'), hiT = await page.textContent('#y-t');
 ok('yield recompute correct', hiX.trim() === '70.0 %' && hiT.trim() === '5.95 t/h', hiX + ' / ' + hiT);
 await page.screenshot({ path: path.join(SHOTS, '16-yield.png') });
 await page.evaluate(() => { const e = document.getElementById('y-c'); e.value = '15'; e.dispatchEvent(new Event('input')); });

 await page.click('#mode-game');
 await page.waitForTimeout(800);
 ok('game mode hides overview panel', !(await page.isVisible('#panel')));
 ok('game hud visible', await page.isVisible('#game-hud'));
 ok('game shows characters', await page.evaluate(() => window.lessonApp.scene.getObjectByName('eggy-game-layer').visible === true));
 // 体型切换：方块→胶囊→火柴→蛋仔→方块
 const bodySeq = [];
 for (let i = 0; i < 5; i++) { bodySeq.push((await page.textContent('#body-switch')).trim()); if (i < 4) { await page.click('#body-switch'); await page.waitForTimeout(150); } }
 ok('body type cycles all four', bodySeq.join(',') === '造型：方块人,造型：胶囊人,造型：火柴人,造型：蛋仔,造型：方块人', bodySeq.join(','));
 const tmpShot = path.join(require('os').tmpdir(), 'eggy-body-cycle-' + Date.now() + '.png');
 await page.screenshot({ path: tmpShot });
 await page.screenshot({ path: path.join(SHOTS, '02-game-spawn.png') });

 const promptVisible = await page.isVisible('#interact-prompt');
 ok('proximity prompt at spawn', promptVisible, promptVisible ? await page.textContent('#prompt-name') : 'no prompt');

 await page.keyboard.down('w'); await page.waitForTimeout(700); await page.keyboard.up('w');
 await page.keyboard.press('Space'); await page.waitForTimeout(300);
 await page.screenshot({ path: path.join(SHOTS, '03-move-jump.png') });

 if (!(await page.isVisible('#interact-prompt'))) {
  await page.keyboard.down('s'); await page.waitForTimeout(700); await page.keyboard.up('s');
 }
 const canTalk = await page.isVisible('#interact-prompt');
 ok('can reach NPC prompt', canTalk);
 if (canTalk) {
  await page.keyboard.press('e'); await page.waitForTimeout(400);
  ok('dialog opens', await page.isVisible('#dialog'));
  await page.screenshot({ path: path.join(SHOTS, '04-dialog-intro.png') });
  await page.click('#d-next'); await page.waitForTimeout(200);
  await page.click('#d-next'); await page.waitForTimeout(200);
  await page.click('#d-next'); await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(SHOTS, '05-dialog-lec.png') });
  await page.click('#d-next'); await page.waitForTimeout(300);
  ok('quiz options rendered', (await page.locator('#quiz-options button').count()) === 3);
  const disabledBefore = await page.locator('#d-next').isDisabled();
  ok('submit disabled before select', disabledBefore);
  await page.screenshot({ path: path.join(SHOTS, '06-quiz-unselected.png') });
  await page.click('#quiz-options button[data-opt="0"]'); await page.waitForTimeout(200);
  ok('submit enabled after select', !(await page.locator('#d-next').isDisabled()));
  await page.screenshot({ path: path.join(SHOTS, '07-quiz-selected.png') });
  await page.click('#d-next'); await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOTS, '08-quiz-correct.png') });
  await page.click('#d-next'); await page.waitForTimeout(400);
  ok('dialog closed after complete', !(await page.isVisible('#dialog')));
  const qc = await page.textContent('#quest-count');
  ok('quest progress incremented', /1\/9/.test(qc), qc);
  await page.screenshot({ path: path.join(SHOTS, '09-after-complete.png') });
 }

 await page.click('#mode-overview'); await page.waitForTimeout(800);
 ok('overview restored', await page.isVisible('#panel'));
 ok('exit hides game characters', await page.evaluate(() => window.lessonApp.scene.getObjectByName('eggy-game-layer').visible === false));
 await page.screenshot({ path: path.join(SHOTS, '10-back-overview.png') });

 ok('no console/page errors', errors.length === 0, errors.slice(0, 3).join(' | ') || '0');
 ok('no external requests', external.length === 0, external.slice(0, 3).join(' | ') || '0');

 await page.setViewportSize({ width: 390, height: 844 });
 await page.click('#mode-game'); await page.waitForTimeout(600);
 const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
 ok('mobile no horizontal overflow', !overflow);
 await page.screenshot({ path: path.join(SHOTS, '11-mobile-game.png') });

 await browser.close();

 const failed = results.filter(r => !r.pass);
 fs.writeFileSync(path.join(dir, 'evidence/functional-verification.json'), JSON.stringify({ results, errors, external }, null, 2));
 console.log('\nSUMMARY ' + (results.length - failed.length) + '/' + results.length + ' pass');
 process.exit(failed.length ? 2 : 0);
})().catch(e => { console.error('VERIFY CRASH', e); process.exit(1); });
