/* 合成氨蛋仔漫游 · 受控补丁构建
 * 以 tracked 基座 courseware HTML 为输入，注入总览+漫游层，输出新产物。
 * 11 个锚点各命中一次；任一不匹配即硬失败。 */
const fs = require('node:fs'), path = require('node:path');
const subjects = require('../../toolkit/bench/subjects.cjs');
const { LIST, ARTIFACT_NAME } = subjects;
const eggy = LIST.find(s => s.id === 'eggy');
if (!eggy) throw new Error('eggy not in registry');

const BASE = path.join(__dirname, '../../courseware/高中-化学-合成氨的生产流程.html');
if (!fs.existsSync(BASE)) throw new Error('基座 HTML 不存在：' + BASE);
const out = path.join(__dirname, '../../courseware/', ARTIFACT_NAME(eggy));
const dir = __dirname;
const read = f => fs.readFileSync(path.join(dir, f), 'utf8');

let html = fs.readFileSync(BASE, 'utf8');

// 读取注入文件
const css = read('game-layer.css');
const js = read('game-layer.js');
const ovCss = read('overview-layer.css');
const ovJs = read('overview-layer.js');
const charsJs = read('characters.js');
const lessonData = require('./lesson-data.cjs');

function patch(anchor, replacement) {
 const n = html.split(anchor).length - 1;
 if (n !== 1) { console.error('[build] 锚点出现 ' + n + ' 次（应为1）: ' + anchor.slice(0, 70)); process.exit(1); }
 html = html.replace(anchor, replacement);
}

// ========== 11 个锚点补丁 ==========
// 1) 声明 gameMode 标志
patch('collapsed=false,dragged=false;', 'collapsed=false,dragged=false,gameMode=false;');

// 2) 暴露游戏层所需钩子
patch('window.lessonApp={state,scene,camera,renderer};',
 'window.lessonApp={state,scene,camera,renderer,desired,view,selectStage,notify,beep,frameCamera,updateCutaway,resize,get root(){return root},get model(){return model},get config(){return config},setGameMode(v){gameMode=v;},get gameMode(){return gameMode}};');

// 3) 游戏模式下由游戏层接管相机（在 post.render 之前）
patch("frameCamera(matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.exp(-dt*7));if(model.update)model.update(state.elapsed,dt,state);positionLabels();post.render();",
 "if(gameMode&&window.__gameTick){window.__gameTick(dt,timestamp);}else{frameCamera(matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.exp(-dt*7));}if(model.update)model.update(state.elapsed,dt,state);positionLabels();post.render();");

// 4) 游戏模式下停用总览的指针轨道 / 拾取 / 滚轮 / 键盘
patch("canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;",
 "canvas.addEventListener('pointermove',e=>{if(gameMode)return;if(!pointers.has(e.pointerId))return;");
patch("canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);",
 "canvas.addEventListener('pointerdown',e=>{if(gameMode)return;canvas.setPointerCapture(e.pointerId);");
patch('function releasePointer(e){pointers.delete(e.pointerId);',
 'function releasePointer(e){if(gameMode)return;pointers.delete(e.pointerId);');
patch("canvas.addEventListener('wheel',e=>{e.preventDefault();",
 "canvas.addEventListener('wheel',e=>{if(gameMode)return;e.preventDefault();");
patch("document.addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName))return;",
 "document.addEventListener('keydown',e=>{if(gameMode)return;if(/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName))return;");

// 5) 标题锚点：把动态 title 替换为固定值，使 check-naming.cjs 核验通过
patch("document.title=config.subject+' · '+config.title;",
 "document.title='高中化学 · 合成氨蛋仔漫游';");
// 5b) 静态 <title> 同步替换（check-naming 读产物静态 title）
patch('<title>高中化学 · 合成氨的生产流程</title>',
 '<title>高中化学 · 合成氨蛋仔漫游</title>');

// 6) 注入样式（head 内）
patch('</head>', '<style>\n' + ovCss + '\n' + css + '\n</style>\n</head>');

// 7) 注入 JS（body 末）：EGGY_LESSON → overview → characters → game（characters 必须在 game 之前）
const lessonLiteral = 'var EGGY_LESSON=' + JSON.stringify(lessonData) + ';';
patch('</body>', '<script>\n' + lessonLiteral + '\n</script>\n<script>\n' + ovJs + '\n</script>\n<script>\n' + charsJs + '\n</script>\n<script>\n' + js + '\n</script>\n</body>');

// ========== 落盘 ==========
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
const bytes = Buffer.byteLength(html);
const crypto = require('node:crypto');
const sha256 = crypto.createHash('sha256').update(html).digest('hex');
console.log('[build] wrote ' + out + ' (' + (bytes / 1048576).toFixed(2) + ' MiB)');

// 写 evidence/manifest.json
const manifest = { file: path.join('courseware', ARTIFACT_NAME(eggy)), bytes, sha256, stages: eggy.stages };
fs.mkdirSync(path.join(dir, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(dir, 'evidence/manifest.json'), JSON.stringify(manifest, null, 2));
console.log('[build] manifest written to evidence/manifest.json');
console.log('[build] sha256: ' + sha256.slice(0, 16));
