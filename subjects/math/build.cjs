const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');let esbuild;try{esbuild=require('esbuild');}catch{esbuild=require('../chemistry-rebuild/node_modules/esbuild');}
const __baseCandidates = [path.resolve(__dirname,'../build'), path.resolve(__dirname,'../../toolkit/base')].filter(p=>fs.existsSync(path.join(p,'app.js')));
const base = __baseCandidates[0] || path.resolve(__dirname,'../../toolkit/base');
const out = process.env.COURSEWARE_OUT || path.resolve(__dirname,'../../课件/高中-数学-一刀切出圆锥曲线.html');
const read=(file,dir=__dirname)=>fs.readFileSync(path.join(dir,file),'utf8');
function literal(v){if(typeof v==='function'){const t=v.toString();return '('+(/^function/.test(t)?t:'function '+t)+')';}if(Array.isArray(v))return '['+v.map(literal).join(',')+']';if(v&&typeof v==='object')return '{'+Object.entries(v).map(([k,x])=>JSON.stringify(k)+':'+literal(x)).join(',')+'}';return JSON.stringify(v);}
function replace(source,old,next){if(!source.includes(old))throw new Error('Missing anchor: '+old.slice(0,80));return source.replace(old,next);}
(async()=>{
 const bundle=await esbuild.build({entryPoints:[path.join(__dirname,'render-entry.js')],bundle:true,minify:true,format:'iife',write:false,target:['es2020'],legalComments:'inline'});
 const lesson=require(path.join(__dirname,'lesson-data.cjs'));
 lesson.sky=0x0a0f15;lesson.ground=0x2b333b;delete lesson.scenarios;
 let app=read('app.js',base);
 app=replace(app,'renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6))','renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35))');
 app=replace(app,'renderer.toneMappingExposure=1.18','renderer.toneMappingExposure=.98');
 app=replace(app,'new T.PerspectiveCamera(43,innerWidth/innerHeight,0.1,350)','new T.PerspectiveCamera(43,innerWidth/innerHeight,0.15,900)');
 app=replace(app,'new T.HemisphereLight(0xeaf6ff,0x5c6460,2.0)','new T.HemisphereLight(0xbfd9e6,0x0c141b,.55)');
 app=replace(app,'new T.DirectionalLight(0xfff0d5,3.2)','new T.DirectionalLight(0xffe8c8,2.6)');
 app=replace(app,'sun.position.set(-20,35,18)','sun.position.set(-18,26,20)');
 app=replace(app,'sun.shadow.mapSize.set(2048,2048)','sun.shadow.mapSize.set(2048,2048);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true');
 app=replace(app,'left:-35,right:35,top:35,bottom:-35','left:-22,right:22,top:22,bottom:-22');
 app=replace(app,'new T.DirectionalLight(0xc0dbff,0.7)','new T.DirectionalLight(0x7fb6d8,.45)');
 app=replace(app,"const envImages=[];","const envTarget=window.createLabEnvironment(T,renderer);const envImages=[];");
 app=replace(app,"const pmrem=new T.PMREMGenerator(renderer);const envTarget=pmrem.fromCubemap(env);scene.environment=envTarget.texture;pmrem.dispose();env.dispose();","if(envTarget)scene.environment=envTarget.texture;");
 app=replace(app,'const desired={target:','const post=window.createPost(renderer,scene,camera);\nconst desired={target:');
 app=app.replaceAll('renderer.render(scene,camera)','post.render()');
 app=replace(app,'renderer.setSize(w,h,false);camera.aspect=w/h','renderer.setSize(w,h,false);post.resize(w,h);camera.aspect=w/h');
 app=replace(app,'scene.fog=new T.Fog(config.sky,85,190);','scene.fog=new T.Fog(0x0a1118,26,96);');
 app=replace(app,'const fit=innerWidth<=700&&innerHeight>innerWidth?Math.max(1,1.28/camera.aspect):1','const fit=innerWidth<=700&&innerHeight>innerWidth?Math.max(1,1.32/camera.aspect):1');
 
 app=replace(app,'radius=view.radius*fit;camera.position.set','radius=view.radius*fit;scene.fog.near=26*Math.max(1,fit*.9);scene.fog.far=96*Math.max(1,fit*.9);camera.position.set');
 app=app.replaceAll('new T.Vector3(0,4,0),radius:39,theta:.55,phi:1.12','new T.Vector3(0,2.4,0),radius:30,theta:.55,phi:1.12');
 app=replace(app,'model=window.buildScene({THREE:T,root,label:addLabel,scenario:key});','model=window.buildScene({THREE:T,root,label:addLabel,scenario:key,scene,sun,hemi,renderer});');
 app=replace(app,"labels.push({anchor,el,stage,variant})", "labels.push({anchor,el,stage,variant,fullText:text});el.dataset.stage=String(stage);");
 app=replace(app,"const width=l.el.offsetWidth||80,height=l.el.offsetHeight||24;", "if(l.lastText!==l.el.textContent||l.viewport!==w){l.el.style.display='';l.width=l.el.offsetWidth||80;l.height=l.el.offsetHeight||24;l.lastText=l.el.textContent;l.viewport=w;}const width=l.width,height=l.height;");
 app=replace(app,"let show=visible&&vector.z<1", "let show=visible&&l.el.textContent.trim().length>0&&!l.el.hidden&&vector.z<1");
 app=replace(app,"(l.stage<0||state.stage===0||l.stage===state.stage)","(l.stage<0||(state.stage===0?l.variant!=='detail':l.stage===state.stage))");
 app=replace(app,"l.el.style.transform='translate('+Math.round(x-width/2)+'px,'+Math.round(y-height/2)+'px)'", "l.el.style.transform='translate('+Math.round(Math.max(5,Math.min(w-width-5,x-width/2)))+'px,'+Math.round(y-height/2)+'px)'");
 app=replace(app,"updateFeedback();updateRun();if(document.hidden)","updateFeedback();updateRun();$('feedback').hidden=i===0;document.querySelectorAll('.scene-label.detail').forEach(el=>el.hidden=i===0);if(document.hidden)");
 app=replace(app,"$('formula-title').textContent=base.id==='chemistry'?'化学方程式':base.id==='math'||base.id==='physics'?'公式与原理':base.id==='english'?'句型与规则':base.id==='chinese'?'原文与赏析':'知识梳理';", "$('formula-title').textContent='定义与公式';");
 app=replace(app,"$('run-text').textContent=state.fault?'设备故障 · 请重置':p?'停止运行':base.id==='chemistry'?'全线联动运行':'开始联动演示';", "$('run-text').textContent=p?'暂停光刃演示':'开始光刃演示';");
 app=replace(app,'function updateFeedback(){',read('posture.js')+'\nfunction updateFeedback(){');
 app=replace(app,'window.lessonApp={state,scene,camera,renderer};','window.lessonApp={state,scene,camera,renderer};setupGlassToggle();');
 app=replace(app,' if(result.equation){'," if(base.id==='math')drawPosture();\n if(result.equation){");
 let template=read('template.html',base);
 const glassBtn='<button id="glass-toggle" aria-label="切换锥体玻璃：当前调校 B" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M8 3h8l-4 9zM8 21h8l-4-9z"/></svg><span id="glass-text">玻璃 B</span></button>';
 template=replace(template,'<button id="reset"',glassBtn+'<button id="reset"');
 const posture=`<div id="posture" data-angle="30" data-height="2" data-e="0.577" data-kind="椭圆"><div class="posture-head"><span>截面姿态仪</span><b id="posture-type">椭圆</b></div><canvas id="posture-canvas" width="560" height="260" aria-label="圆锥截面姿态与离心率示意"></canvas><div class="posture-foot"><span>α <b id="posture-angle">30.0°</b></span><i></i><span>h <b id="posture-height">2.0</b></span><i></i><span>e <b id="posture-e">0.577</b></span></div></div>`;
 template=replace(template,'<div id="feedback" class="callout"><strong></strong><p></p></div></details>','<div id="feedback" class="callout"><strong></strong><p></p></div>'+posture+'</details>');
 template=replace(template,'<title>__TITLE__</title>','<title>__TITLE__</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%227%22 fill=%22%23102a3c%22/%3E%3Cpath d=%22M16 4 7 26h18z%22 fill=%22%23ffd27a%22/%3E%3C/svg%3E">');
 const flat=process.env.MAT_BEFORE==='1';
 const kit=read('lab-kit.js').split('window.__MATH_MAT_FLAT').join(flat?'true':'false');
 const sceneSrc=read('scene.js').split('window.__MATH_MAT_FLAT').join(flat?'true':'false');
 const parts={TITLE:'高中数学 · 一刀，切出圆锥曲线',CSS:read('app.css',base)+'\n'+read('refine.css')+'\n'+read('math.css'),THREE:bundle.outputFiles[0].text,DATA:literal(lesson),KIT:kit,SCENE:sceneSrc,APP:app};
 const file=flat?path.join(__dirname,'evidence/before-materials.html'):out;
 const html=template.replace(/__(TITLE|CSS|THREE|DATA|KIT|SCENE|APP)__/g,(_,key)=>parts[key]);
 fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,html);fs.writeFileSync(path.join(__dirname,'app.built.js'),app);
 if(!flat)fs.writeFileSync(path.join(__dirname,'evidence/manifest.json'),JSON.stringify({file,bytes:Buffer.byteLength(html),sha256:crypto.createHash('sha256').update(html).digest('hex')}));
 console.log(file+' '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB');
})().catch(e=>{console.error(e);process.exitCode=1;});
