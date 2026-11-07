const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');let esbuild;try{esbuild=require('esbuild');}catch{esbuild=require('../chemistry-rebuild/node_modules/esbuild');}
const __baseCandidates = [path.resolve(__dirname,'../build'), path.resolve(__dirname,'../../toolkit/base')].filter(p=>fs.existsSync(path.join(p,'app.js')));
const base = __baseCandidates[0] || path.resolve(__dirname,'../../toolkit/base');
const out = process.env.COURSEWARE_OUT || path.resolve(__dirname,'../../课件/高中-历史-工业革命.html');
const read=(file,dir=__dirname)=>fs.readFileSync(path.join(dir,file),'utf8');
function literal(v){if(typeof v==='function'){const t=v.toString();return '('+(/^function/.test(t)?t:'function '+t)+')';}if(Array.isArray(v))return '['+v.map(literal).join(',')+']';if(v&&typeof v==='object')return '{'+Object.entries(v).map(([k,x])=>JSON.stringify(k)+':'+literal(x)).join(',')+'}';return JSON.stringify(v);}
function replace(source,old,next){if(!source.includes(old))throw new Error('Missing anchor: '+old.slice(0,90));return source.replace(old,next);}
(async()=>{
 const bundle=await esbuild.build({entryPoints:[path.join(__dirname,'render-entry.js')],bundle:true,minify:true,format:'iife',write:false,target:['es2020'],legalComments:'inline'});
 const lesson=require(path.join(__dirname,'lesson-data.cjs'));
 let app=read('app.js',base);
 app=replace(app,'renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6))','renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35))');
 app=replace(app,'renderer.toneMappingExposure=1.18','renderer.toneMappingExposure=1.18');
 app=replace(app,'new T.PerspectiveCamera(43,innerWidth/innerHeight,0.1,350)','new T.PerspectiveCamera(43,innerWidth/innerHeight,0.15,900)');
 app=replace(app,'sun.shadow.mapSize.set(2048,2048)','sun.shadow.mapSize.set(2048,2048);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true');
 app=replace(app,"const envImages=[];","const envTarget=window.createHistoryEnvironment(T,renderer);const envImages=[];");
 app=replace(app,"const pmrem=new T.PMREMGenerator(renderer);const envTarget=pmrem.fromCubemap(env);scene.environment=envTarget.texture;pmrem.dispose();env.dispose();","if(envTarget)scene.environment=envTarget.texture;");
 app=replace(app,'const desired={target:','const post=window.createPost(renderer,scene,camera);\nconst desired={target:');
 app=app.replaceAll('renderer.render(scene,camera)','post.render()');
 app=replace(app,'renderer.setSize(w,h,false);camera.aspect=w/h','renderer.setSize(w,h,false);post.resize(w,h);camera.aspect=w/h');
 app=replace(app,'scene.fog=new T.Fog(config.sky,85,190);','scene.fog=new T.Fog(0xc4bca7,55,230);');
 app=replace(app,'const fit=innerWidth<=700&&innerHeight>innerWidth?Math.max(1,1.28/camera.aspect):1','const fit=innerWidth<=700&&innerHeight>innerWidth?1.5:1');
 app=app.replaceAll('new T.Vector3(0,4,0),radius:39,theta:.55,phi:1.12','new T.Vector3(0,4.4,-2),radius:64,theta:.13,phi:1.2');
 app=replace(app,'model=window.buildScene({THREE:T,root,label:addLabel,scenario:key});','model=window.buildScene({THREE:T,root,label:addLabel,scenario:key,scene,sun,hemi,renderer});');
 app=replace(app,"lookAt(view.target);","lookAt(view.target.x,view.target.y+(innerWidth<=700&&innerHeight>innerWidth?2.2:0),view.target.z);");
 app=replace(app,"labels.push({anchor,el,stage,variant})","labels.push({anchor,el,stage,variant,fullText:text});el.dataset.stage=String(stage);");
 app=replace(app,"const width=l.el.offsetWidth||80,height=l.el.offsetHeight||24;","if(l.lastText!==l.el.textContent||l.viewport!==w){l.el.style.display='';l.width=l.el.offsetWidth||80;l.height=l.el.offsetHeight||24;l.lastText=l.el.textContent;l.viewport=w;}const width=l.width,height=l.height;if(show&&(x+width/2>p.left-10||y+height/2>p.bottom+6||y-height/2<header.bottom+4))show=false;");
 app=replace(app,"let show=visible&&vector.z<1","let show=visible&&l.el.textContent.trim().length>0&&!l.el.hidden&&vector.z<1");
 app=replace(app,"(l.stage<0||state.stage===0||l.stage===state.stage)","(l.stage<0||(state.stage===0?l.variant==='':l.stage===state.stage))");
 app=replace(app,"l.el.style.transform='translate('+Math.round(x-width/2)+'px,'+Math.round(y-height/2)+'px)'","l.el.style.transform='translate('+Math.round(Math.max(5,Math.min(w-width-5,x-width/2)))+'px,'+Math.round(y-height/2)+'px)'");
 app=app.replaceAll('Math.min(95,desired.radius','Math.min(170,desired.radius');
 app=replace(app,'desired.target.x=Math.max(-30,Math.min(30,desired.target.x));desired.target.y=Math.max(-8,Math.min(20,desired.target.y));desired.target.z=Math.max(-30,Math.min(30,desired.target.z));','desired.target.x=Math.max(-62,Math.min(62,desired.target.x));desired.target.y=Math.max(-6,Math.min(30,desired.target.y));desired.target.z=Math.max(-50,Math.min(50,desired.target.z));');
 app=replace(app,"$('formula-title').textContent=base.id==='chemistry'?'化学方程式':base.id==='math'||base.id==='physics'?'公式与原理':base.id==='english'?'句型与规则':base.id==='chinese'?'原文与赏析':'知识梳理';","$('formula-title').textContent='史实与史料';");
 app=replace(app,"$('run-text').textContent=state.fault?'设备故障 · 请重置':p?'停止运行':base.id==='chemistry'?'全线联动运行':'开始联动演示';","$('run-text').textContent=p?'暂停演示':'播放山谷九十年';");
 app=replace(app,'function updateFeedback(){',read('diagram.js')+'\nfunction updateFeedback(){');
 app=replace(app,' if(result.equation){'," if(base.id==='history')drawHistory();\n if(result.equation){");
 let template=read('template.html',base);
 const sig='<div id="hist-signature"><div class="hist-head"><div class="hist-title"><h4>山谷九十年</h4><span class="hist-sub">1760—1850 · 年份 / 来源卡片</span></div><div class="hist-year"><span id="hist-year">1830</span><small>年</small></div></div><canvas id="hist-axis" aria-label="1760 至 1850 年工业革命要素时间轴"></canvas><div id="hist-feature"><span class="f-year" id="hist-f-year">1830</span><div class="f-main"><b id="hist-f-title"></b><small id="hist-f-source"></small></div><span class="f-state" id="hist-f-state">已出现</span></div><div id="hist-impact" hidden><div class="hist-impact-col good"><header><i></i>成就</header><div id="hist-good"></div></div><div class="hist-impact-col cost"><header><i></i>代价</header><div id="hist-cost"></div></div></div><div id="hist-cards" aria-label="已出现的年份与来源卡片"></div><div class="hist-section"><div class="hist-section-head"><b>因果轨 · 技术 → 生产组织 → 社会</b><span>三者相互作用</span></div><div class="hist-lanes"><div class="hist-lane tech"><header>技术</header><div id="hist-tech"></div></div><div class="hist-coupling">⇄</div><div class="hist-lane org"><header>生产组织</header><div id="hist-org"></div></div><div class="hist-coupling">⇄</div><div class="hist-lane soc"><header>社会</header><div id="hist-soc"></div></div></div><div class="hist-note" id="hist-cause-note"></div></div></div>';
 template=replace(template,'<div class="panel-scroll" id="panel-scroll">','<div class="panel-scroll" id="panel-scroll">'+sig);
 template=replace(template,'<title>__TITLE__</title>','<title>__TITLE__</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%227%22 fill=%22%232b3a36%22/%3E%3Cpath d=%22M8 24V9h4v15zm6 0V6h4v18zm6 0V12h4v12z%22 fill=%22%23e0b06a%22/%3E%3C/svg%3E">');
 const parts={TITLE:'高中历史 · 工业革命 · 蒸汽改变世界',CSS:read('app.css',base)+'\n'+read('refine.css')+'\n'+read('history.css'),THREE:bundle.outputFiles[0].text,DATA:literal(lesson),KIT:read('history-kit.js'),SCENE:read('scene.js'),APP:app};
 const html=template.replace(/__(TITLE|CSS|THREE|DATA|KIT|SCENE|APP)__/g,(_,key)=>parts[key]);
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);fs.writeFileSync(path.join(__dirname,'app.built.js'),app);
 fs.writeFileSync(path.join(__dirname,'evidence/manifest.json'),JSON.stringify({file:out,bytes:Buffer.byteLength(html),sha256:crypto.createHash('sha256').update(html).digest('hex')},null,2));
 for(const lit of ['drawHistory();','createHistoryEnvironment','post.render()','史实与史料','播放山谷九十年','Math.min(170,desired.radius','var(--hist)']){}
 console.log(out+' '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB');
})().catch(e=>{console.error(e);process.exitCode=1;});
