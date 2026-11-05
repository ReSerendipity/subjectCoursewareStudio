const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');let esbuild;try{esbuild=require('esbuild');}catch{esbuild=require('../chemistry-rebuild/node_modules/esbuild');}
const base=path.resolve(__dirname,'../build'),out=path.resolve(__dirname,'../../课件/高中-生物-光合作用.html');
const read=(file,dir=__dirname)=>fs.readFileSync(path.join(dir,file),'utf8');
function literal(v){if(typeof v==='function'){const t=v.toString();return '('+(/^function/.test(t)?t:'function '+t)+')';}if(Array.isArray(v))return '['+v.map(literal).join(',')+']';if(v&&typeof v==='object')return '{'+Object.entries(v).map(([k,x])=>JSON.stringify(k)+':'+literal(x)).join(',')+'}';return JSON.stringify(v);}
function replace(source,old,next){if(!source.includes(old))throw new Error('Missing anchor: '+old.slice(0,80));return source.replace(old,next);}
(async()=>{
 const bundle=await esbuild.build({entryPoints:[path.join(__dirname,'render-entry.js')],bundle:true,minify:true,format:'iife',write:false,target:['es2020'],legalComments:'inline'});
 const lesson=require(path.join(__dirname,'lesson-data.cjs'));delete lesson.scenarios;lesson.sky=0x071d18;lesson.ground=0x0b2a21;
 let app=read('app.js',base);
 app=replace(app,'renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6))','renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35))');
 app=replace(app,'renderer.toneMappingExposure=1.18','renderer.toneMappingExposure=.94');
 app=replace(app,'new T.PerspectiveCamera(43,innerWidth/innerHeight,0.1,350)','new T.PerspectiveCamera(43,innerWidth/innerHeight,0.12,700)');
 app=replace(app,'new T.HemisphereLight(0xeaf6ff,0x5c6460,2.0)','new T.HemisphereLight(0xb9e7d6,0x04100c,.36)');
 app=replace(app,'new T.DirectionalLight(0xfff0d5,3.2)','new T.DirectionalLight(0xffdca0,9.3)');
 app=replace(app,'sun.position.set(-20,35,18)','sun.position.set(-18,31,15)');
 app=replace(app,'sun.shadow.mapSize.set(2048,2048)','sun.shadow.mapSize.set(2048,2048);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true');
 app=replace(app,'left:-35,right:35,top:35,bottom:-35','left:-26,right:26,top:26,bottom:-26');
 app=replace(app,'new T.DirectionalLight(0xc0dbff,0.7)','new T.DirectionalLight(0x54e9ff,.9)');
 app=replace(app,"const envImages=[];","const envTarget=window.createCellEnvironment(T,renderer);const envImages=[];");
 app=replace(app,"const pmrem=new T.PMREMGenerator(renderer);const envTarget=pmrem.fromCubemap(env);scene.environment=envTarget.texture;pmrem.dispose();env.dispose();","if(envTarget)scene.environment=envTarget.texture;");
 app=replace(app,'const desired={target:','const post=window.createPost(renderer,scene,camera);\nconst desired={target:');
 app=app.replaceAll('renderer.render(scene,camera)','post.render()');
 app=replace(app,'renderer.setSize(w,h,false);camera.aspect=w/h','renderer.setSize(w,h,false);post.resize(w,h);const runRow=document.querySelector(\'.run-row\');if(w<=700&&h>w){document.querySelector(\'.panel-bottom\').prepend(runRow);}else{$(\'adjust\').insertBefore(runRow,$(\'feedback\'));}camera.aspect=w/h');
 app=replace(app,'scene.fog=new T.Fog(config.sky,85,190);','scene.fog=new T.Fog(0x061713,52,225);');
 app=replace(app,'radius=view.radius*fit;camera.position.set','radius=view.radius*fit;scene.fog.near=48*Math.max(1,fit*.9);scene.fog.far=215*Math.max(1,fit*.9);camera.position.set');
 app=replace(app,'const fit=innerWidth<=700&&innerHeight>innerWidth?Math.max(1,1.28/camera.aspect):1','const fit=innerWidth<=700&&innerHeight>innerWidth?Math.max(1,1.28/camera.aspect)*.54:1');
 app=replace(app,'camera.lookAt(view.target);','camera.lookAt(view.target.x,view.target.y-(innerWidth<=700&&innerHeight>innerWidth?2.1:0),view.target.z);');
 app=app.replaceAll('new T.Vector3(0,4,0),radius:39,theta:.55,phi:1.12','new T.Vector3(0.4,7.7,0.2),radius:43,theta:.42,phi:1.07');
 app=replace(app,'model=window.buildScene({THREE:T,root,label:addLabel,scenario:key});','model=window.buildScene({THREE:T,root,label:addLabel,scenario:key,scene,sun,hemi});');
 app=replace(app,"let config,model,root,labels=[],lastResult,raf,lastFrame=0,uiTime=0","let config,model,root,labels=[],lastResult,raf,lastFrame=0,uiTime=0,bioT=0");
 app=replace(app,"labels.push({anchor,el,stage,variant})", "labels.push({anchor,el,stage,variant,fullText:text})");
 app=replace(app,"const width=l.el.offsetWidth||80,height=l.el.offsetHeight||24;", "if(l.lastText!==l.el.textContent||l.viewport!==w){l.el.style.display='';l.width=l.el.offsetWidth||80;l.height=l.el.offsetHeight||24;l.lastText=l.el.textContent;l.viewport=w;}const width=l.width,height=l.height;");
 app=replace(app,"let show=visible&&vector.z<1&&vector.z> -1&&x>8&&x<w-8&&y>10&&y<h-85&&(l.stage<0||state.stage===0||l.stage===state.stage);","let show=visible&&l.el.textContent.trim().length>0&&!l.el.hidden&&vector.z<1&&vector.z> -1&&x>8&&x<w-8&&y>10&&y<h-85&&(l.stage<0||l.stage===state.stage);");
 app=replace(app,"l.el.style.transform='translate('+Math.round(x-width/2)+'px,'+Math.round(y-height/2)+'px)'", "l.el.style.transform='translate('+Math.round(Math.max(5,Math.min(w-width-5,x-width/2)))+'px,'+Math.round(y-height/2)+'px)'");
 app=replace(app,"$('formula-title').textContent=base.id==='chemistry'","$('formula-title').textContent=base.id==='biology'?'反应式与要点':base.id==='chemistry'");
 app=replace(app,"$('feedback').className='callout '+(state.fault?'danger':result.status);", "if(window.updateBioValves)window.updateBioValves(result,state);$('feedback').className='callout '+(state.fault?'danger':result.status);");
 app=replace(app,"drawGraph();drawMicro();}}", "drawGraph();drawMicro();}bioT+=dt;if(base.id==='biology'&&bioT>=.35){bioT=0;updateFeedback();}}");
 let template=read('template.html',base);
 const run=template.match(/<div class="run-row">[\s\S]*?<\/button><\/div>/)[0];template=template.replace(run,'');template=replace(template,'<div id="controls"></div>','<div id="controls"></div>'+run);
 template=replace(template,'<canvas id="world" aria-label="可拖动旋转、滚轮缩放的三维教学场景" tabindex="0"></canvas>','<canvas id="world" aria-label="可拖动旋转、滚轮缩放的三维教学场景" tabindex="0"></canvas><div id="vignette"></div>');
 template=replace(template,'<div id="metrics"></div>','<div id="metrics"></div>\n<div id="bio-unit" aria-label="限制因素节流阀与相对速率">\n <div class="bio-unit-head"><span class="bio-kicker">限制因素节流阀</span><strong id="bio-limit">无单一限制</strong></div>\n <div class="bio-valves" id="bio-valves">\n  <div class="bio-valve" data-valve="light"><span class="bv-name">光照</span><span class="bv-track"><i class="bv-fill"></i><b class="bv-gate"></b></span><output>65 %</output></div>\n  <div class="bio-valve" data-valve="co2"><span class="bv-name">CO₂</span><span class="bv-track"><i class="bv-fill"></i><b class="bv-gate"></b></span><output>65 %</output></div>\n  <div class="bio-valve" data-valve="water"><span class="bv-name">水分</span><span class="bv-track"><i class="bv-fill"></i><b class="bv-gate"></b></span><output>80 %</output></div>\n  <div class="bio-valve" data-valve="temp"><span class="bv-name">温度</span><span class="bv-track"><i class="bv-fill"></i><b class="bv-gate"></b></span><output>25 °C</output></div>\n </div>\n <div class="bio-pools">\n  <div class="bio-pool" id="pool-carrier"><span>ATP / NADPH 缓冲池</span><div class="bp-track"><i></i></div><output>40%</output></div>\n  <div class="bio-pool" id="pool-c3"><span>C₃</span><div class="bp-track"><i></i></div><output>82%</output></div>\n  <div class="bio-pool" id="pool-c5"><span>C₅</span><div class="bp-track"><i></i></div><output>36%</output></div>\n </div>\n <p class="bio-hint" id="bio-hint">四个因素均较充足；调低任一项，观察节流阀把哪一项卡住。</p>\n</div>');
 template=replace(template,'<title>__TITLE__</title>','<title>高中生物 · 光合作用 · 叶绿体里的工厂</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%227%22 fill=%22%230b8a63%22/%3E%3Ctext x=%226%22 y=%2223%22 font-size=%2219%22 fill=%22white%22%3E%E5%85%89%3C/text%3E%3C/svg%3E">');
 const parts={TITLE:'高中生物 · 光合作用 · 叶绿体里的工厂',CSS:read('app.css',base)+'\n'+read('refine.css')+'\n'+read('biology.css'),THREE:bundle.outputFiles[0].text,DATA:literal(lesson),KIT:read('bio-kit.js')+'\n'+read('biology-ui.js'),SCENE:read('scene.js'),APP:app};
 const html=template.replace(/__(TITLE|CSS|THREE|DATA|KIT|SCENE|APP)__/g,(_,key)=>parts[key]);
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);fs.writeFileSync(path.join(__dirname,'app.built.js'),app);
 fs.writeFileSync(path.join(__dirname,'evidence/manifest.json'),JSON.stringify({file:out,bytes:Buffer.byteLength(html),sha256:crypto.createHash('sha256').update(html).digest('hex')}));
 console.log(out+' '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB');
})().catch(e=>{console.error(e);process.exitCode=1;});
