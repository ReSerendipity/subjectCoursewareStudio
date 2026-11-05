const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
let esbuild;
try { esbuild = require('esbuild'); } catch { esbuild = require('../chemistry-rebuild/node_modules/esbuild'); }
const base = path.resolve(__dirname, '../build'), out = path.resolve(__dirname, '../../课件/高中-物理-电磁感应.html');
const read = (file, dir = __dirname) => fs.readFileSync(path.join(dir, file), 'utf8');
function literal(v) {
  if (typeof v === 'function') { const t = v.toString(); return '(' + (/^function/.test(t) ? t : 'function ' + t) + ')'; }
  if (Array.isArray(v)) return '[' + v.map(literal).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ':' + literal(x)).join(',') + '}';
  return JSON.stringify(v);
}
function replace(source, old, next) { if (!source.includes(old)) throw new Error('Missing anchor: ' + old.slice(0, 80)); return source.replace(old, next); }

const HUD_CARD = `<section id="phys-hud" class="phys-hud" data-mode="preview" data-samples="0" data-stage="0" data-frozen="0" aria-label="发电机实时仪表：电动势波形与磁通量、电动势双指针">
 <div class="hud-head">
  <div class="hud-title"><span class="hud-kicker">OSCILLOSCOPE · e(t) / Φ(t)</span><b>发电机仪表 · 电动势与磁通量<em id="hud-reverse" hidden>反转 ↺ · 相位翻转</em></b></div>
  <button id="hud-freeze" class="hud-freeze" type="button" aria-label="定格在 θ 等于 0 的位置" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path id="hud-freeze-path" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg><span id="hud-freeze-text">定格 θ=0</span></button>
 </div>
 <div class="hud-screen"><canvas id="hud-wave" width="840" height="240" aria-label="电动势随时间变化的实时波形，横轴为秒"></canvas></div>
 <div id="hud-badge" class="hud-badge" hidden>θ = 0° · Φ 最大 · e = 0</div>
 <div class="hud-lower">
  <canvas id="hud-gauge" width="420" height="230" aria-label="磁通量与电动势双指针模拟表"></canvas>
  <div class="hud-readouts">
   <div class="ro phi"><span>Φ / Wb</span><b id="hud-flux">+0.096</b></div>
   <div class="ro emf"><span>e / V</span><b id="hud-emf">+0.0</b></div>
   <div class="ro theta"><span>θ</span><b id="hud-theta">0.0°</b></div>
   <div class="ro current"><span>i / A</span><b id="hud-current">+0.00</b></div>
   <div class="ro peak"><span>Eₘ / V</span><b id="hud-peak">45.2</b></div>
   <div class="ro peakI"><span>Iₘ / A</span><b id="hud-peak-current">1.51</b></div>
   <div class="ro freq"><span>f 实测</span><b id="hud-freq">—</b></div>
   <div class="ro period"><span>T / s</span><b id="hud-period">1.333</b></div>
  </div>
 </div>
 <div class="hud-foot"><span id="hud-formula">Φ = BS cosθ · e = NBSω sinθ</span><span id="hud-theory">f理论 = |n|/60 = 0.75 Hz</span><span id="hud-window">窗口 6.67 s · 波形以 θ=0 为触发点</span></div>
</section>`;

(async () => {
  const bundle = await esbuild.build({ entryPoints: [path.join(__dirname, 'render-entry.js')], bundle: true, minify: true, format: 'iife', write: false, target: ['es2020'], legalComments: 'inline' });
  const lesson = require(path.join(__dirname, 'lesson-data.cjs'));
  lesson.sky = 0x081016; lesson.ground = 0x141a1e;
  delete lesson.scenarios;

  let app = read('app.js', base);
  app = replace(app, 'renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6))', 'renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35))');
  app = replace(app, 'renderer.toneMappingExposure=1.18', 'renderer.toneMappingExposure=1.09');
  app = replace(app, 'new T.PerspectiveCamera(43,innerWidth/innerHeight,0.1,350)', 'new T.PerspectiveCamera(43,innerWidth/innerHeight,0.05,120)');
  app = replace(app, 'new T.HemisphereLight(0xeaf6ff,0x5c6460,2.0)', 'new T.HemisphereLight(0x8fb4c9,0x1b1c18,.78)');
  app = replace(app, 'new T.DirectionalLight(0xfff0d5,3.2)', 'new T.DirectionalLight(0xffe3bd,2.95)');
  app = replace(app, 'sun.position.set(-20,35,18)', 'sun.position.set(-2.2,3.4,2.6)');
  app = replace(app, 'sun.shadow.mapSize.set(2048,2048)', 'sun.shadow.mapSize.set(2048,2048);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true');
  app = replace(app, 'left:-35,right:35,top:35,bottom:-35,near:1,far:110', 'left:-2.7,right:2.7,top:2.7,bottom:-2.7,near:.1,far:9');
  app = replace(app, 'new T.DirectionalLight(0xc0dbff,0.7)', 'new T.DirectionalLight(0x8fc9ea,1.0)');
  app = replace(app, 'fill.position.set(15,12,-20)', 'fill.position.set(2.4,1.6,-2.4)');
  app = replace(app, 'const envImages=[];', 'const envTarget=window.createPhysicsEnvironment(T,renderer);const envImages=[];');
  app = replace(app, 'const pmrem=new T.PMREMGenerator(renderer);const envTarget=pmrem.fromCubemap(env);scene.environment=envTarget.texture;pmrem.dispose();env.dispose();', 'if(envTarget)scene.environment=envTarget.texture;');
  app = replace(app, 'const desired={target:', 'const post=window.createPost(renderer,scene,camera);\nconst desired={target:');
  app = app.replaceAll('renderer.render(scene,camera)', 'post.render()');
  app = replace(app, 'renderer.setSize(w,h,false);camera.aspect=w/h', 'renderer.setSize(w,h,false);post.resize(w,h);camera.aspect=w/h');
  app = replace(app, 'scene.fog=new T.Fog(config.sky,85,190);', 'scene.fog=new T.Fog(0x081016,4.2,16);');
  app = replace(app, 'const fit=innerWidth<=700&&innerHeight>innerWidth?Math.max(1,1.28/camera.aspect):1', 'const fit=innerWidth<=700&&innerHeight>innerWidth?1.35:1');
  app = replace(app, 'radius=view.radius*fit;camera.position.set', 'radius=view.radius*fit;scene.fog.near=4.2*Math.max(1,fit*.55);scene.fog.far=16*Math.max(1,fit*.9);camera.position.set');
  app = app.replaceAll('new T.Vector3(0,4,0),radius:39,theta:.55,phi:1.12', 'new T.Vector3(0,.58,0),radius:3.00,theta:.62,phi:1.04');
  app = replace(app, 'model=window.buildScene({THREE:T,root,label:addLabel,scenario:key});', 'model=window.buildScene({THREE:T,root,label:addLabel,scenario:key,scene,sun,hemi,renderer});');
  app = replace(app, 'labels.push({anchor,el,stage,variant})', 'labels.push({anchor,el,stage,variant,fullText:text})');
  app = replace(app, 'const width=l.el.offsetWidth||80,height=l.el.offsetHeight||24;', 'if(l.lastText!==l.el.textContent||l.viewport!==w){l.el.style.display=\'\';l.width=l.el.offsetWidth||80;l.height=l.el.offsetHeight||24;l.lastText=l.el.textContent;l.viewport=w;}const width=l.width,height=l.height;');
  app = replace(app, 'let show=visible&&vector.z<1', 'let show=visible&&l.el.textContent.trim().length>0&&!l.el.hidden&&vector.z<1');
  app = replace(app, '(l.stage<0||state.stage===0||l.stage===state.stage)', '(l.stage<0||l.stage===state.stage)');
  app = replace(app, "l.el.style.transform='translate('+Math.round(x-width/2)+'px,'+Math.round(y-height/2)+'px)'", "l.el.style.transform='translate('+Math.round(Math.max(5,Math.min(w-width-5,x-width/2)))+'px,'+Math.round(y-height/2)+'px)'");
  app = replace(app, "$('formula-title').textContent=base.id==='chemistry'?'化学方程式':base.id==='math'||base.id==='physics'?'公式与原理':base.id==='english'?'句型与规则':base.id==='chinese'?'原文与赏析':'知识梳理';", "$('formula-title').textContent='公式与原理';");
  app = replace(app, "$('run-text').textContent=state.fault?'设备故障 · 请重置':p?'停止运行':base.id==='chemistry'?'全线联动运行':'开始联动演示';", "$('run-text').textContent=state.fault?'设备故障 · 请重置':p?'停止转动':'开始转动线圈';");
  app = replace(app, "$('graph').hidden=base.id!=='physics';", "$('graph').hidden=true;");
  app = replace(app, 'drawGraph();drawMicro();', 'drawMicro();');
  app = replace(app, 'if(model.update)model.update(0,0,state);beep(430);', 'if(model.reset)model.reset();if(model.update)model.update(0,0,state);beep(430);');
  app = replace(app, 'desired.radius=Math.max(9,Math.min(95,desired.radius*gesture.d/Math.max(1,g.d)))', 'desired.radius=Math.max(.35,Math.min(5.5,desired.radius*gesture.d/Math.max(1,g.d)))');
  app = replace(app, 'desired.radius=Math.max(9,Math.min(95,desired.radius*Math.exp(e.deltaY*.001)))', 'desired.radius=Math.max(.35,Math.min(5.5,desired.radius*Math.exp(e.deltaY*.001)))');
  app = replace(app, 'camera.lookAt(view.target);', 'camera.lookAt(view.target.x,view.target.y+(innerWidth<=700&&innerHeight>innerWidth?.20:0),view.target.z);');
  app = replace(app, 'desired.target.x=Math.max(-30,Math.min(30,desired.target.x));desired.target.y=Math.max(-8,Math.min(20,desired.target.y));desired.target.z=Math.max(-30,Math.min(30,desired.target.z));', 'desired.target.x=Math.max(-1.6,Math.min(1.6,desired.target.x));desired.target.y=Math.max(-.3,Math.min(1.8,desired.target.y));desired.target.z=Math.max(-1.6,Math.min(1.6,desired.target.z));');

  let template = read('template.html', base);
  template = replace(template, '<div class="panel-scroll" id="panel-scroll">', '<div class="panel-scroll" id="panel-scroll">' + HUD_CARD);
  template = replace(template, '<script>__APP__</script>', '<script>__APP__</script>\n<script>__HUD__</script>');
  template = replace(template, '<title>__TITLE__</title>', '<title>__TITLE__</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%227%22 fill=%22%23091218%22/%3E%3Ccircle cx=%2216%22 cy=%2216%22 r=%228%22 fill=%22none%22 stroke=%22%23d08a53%22 stroke-width=%223%22/%3E%3Cpath d=%22M7 19c3-7 6 5 9-2s6 5 9-2%22 fill=%22none%22 stroke=%22%23ffc766%22 stroke-width=%222%22/%3E%3C/svg%3E">');

  const parts = {
    TITLE: '高中物理 · 电磁感应 · 发电机如何工作',
    CSS: read('app.css', base) + '\n' + read('refine.css') + '\n' + read('physics.css'),
    THREE: bundle.outputFiles[0].text,
    DATA: literal(lesson),
    KIT: read('physics-kit.js'),
    SCENE: read('scene.js'),
    APP: app,
    HUD: read('physics-hud.js')
  };
  const html = template.replace(/__(TITLE|CSS|THREE|DATA|KIT|SCENE|APP|HUD)__/g, (_, key) => parts[key]);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  fs.writeFileSync(path.join(__dirname, 'app.built.js'), app);
  fs.writeFileSync(path.join(__dirname, 'evidence/manifest.json'), JSON.stringify({ file: out, bytes: Buffer.byteLength(html), sha256: crypto.createHash('sha256').update(html).digest('hex'), built: new Date().toISOString() }, null, 2));
  console.log(out + ' ' + (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MiB');
})().catch(e => { console.error(e); process.exitCode = 1; });
