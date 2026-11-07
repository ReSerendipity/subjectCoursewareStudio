const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');let esbuild;try{esbuild=require('esbuild');}catch{esbuild=require('../chemistry-rebuild/node_modules/esbuild');}
const __baseCandidates = [path.resolve(__dirname,'../build'), path.resolve(__dirname,'../../toolkit/base')].filter(p=>fs.existsSync(path.join(p,'app.js')));
const base = __baseCandidates[0] || path.resolve(__dirname,'../../toolkit/base');
const out = process.env.COURSEWARE_OUT || path.resolve(__dirname,'../../课件/高中-地理-水循环.html');
const read=(file,dir=__dirname)=>fs.readFileSync(path.join(dir,file),'utf8');
function literal(v){if(typeof v==='function'){const t=v.toString();return '('+(/^function/.test(t)?t:'function '+t)+')';}if(Array.isArray(v))return '['+v.map(literal).join(',')+']';if(v&&typeof v==='object')return '{'+Object.entries(v).map(([k,x])=>JSON.stringify(k)+':'+literal(x)).join(',')+'}';return JSON.stringify(v);}
function replace(source,old,next){if(!source.includes(old))throw new Error('Missing anchor: '+old.slice(0,90));return source.replace(old,next);}
(async()=>{
 const bundle=await esbuild.build({entryPoints:[path.join(__dirname,'render-entry.js')],bundle:true,minify:true,format:'iife',write:false,target:['es2020'],legalComments:'inline'});
 const lesson=require(path.join(__dirname,'lesson-data.cjs'));
 delete lesson.scenarios;
 let app=read('app.js',base);
 app=replace(app,'const state={values:{},stage:0','const state={values:{},cycle:\'all\',stage:0');
 app=replace(app,'renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6))','renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35))');
 app=replace(app,'renderer.toneMappingExposure=1.18','renderer.toneMappingExposure=1.03');
 app=replace(app,'new T.PerspectiveCamera(43,innerWidth/innerHeight,0.1,350)','new T.PerspectiveCamera(43,innerWidth/innerHeight,0.15,900)');
 app=replace(app,'new T.HemisphereLight(0xeaf6ff,0x5c6460,2.0)','new T.HemisphereLight(0xcfe7f5,0x625741,.85)');
 app=replace(app,'new T.DirectionalLight(0xfff0d5,3.2)','new T.DirectionalLight(0xffe7c4,2.9)');
 app=replace(app,'sun.position.set(-20,35,18)','sun.position.set(-58.9,54.15,51.3)');
 app=replace(app,'sun.shadow.mapSize.set(2048,2048)','sun.shadow.mapSize.set(4096,4096);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true');
 app=replace(app,'left:-35,right:35,top:35,bottom:-35','left:-64,right:64,top:64,bottom:-64');
 app=replace(app,"sun.shadow.bias=-0.0003","sun.shadow.bias=-0.00035");
 app=replace(app,'near:1,far:110','near:1,far:260');
 app=replace(app,'new T.DirectionalLight(0xc0dbff,0.7)','new T.DirectionalLight(0xa9cdec,.32)');
 app=replace(app,"const envImages=[];","const envTarget=window.createSkyEnvironment(T,renderer);const envImages=[];");
 app=replace(app,"const env=new T.CubeTexture(envImages);env.needsUpdate=true;const pmrem=new T.PMREMGenerator(renderer);const envTarget=pmrem.fromCubemap(env);scene.environment=envTarget.texture;pmrem.dispose();env.dispose();","if(envTarget)scene.environment=envTarget.texture;");
 app=replace(app,'const desired={target:','const post=window.createPost(renderer,scene,camera);\nconst desired={target:');
 app=app.replaceAll('renderer.render(scene,camera)','post.render()');
 app=replace(app,'renderer.setSize(w,h,false);camera.aspect=w/h','renderer.setSize(w,h,false);post.resize(w,h);camera.aspect=w/h');
 app=replace(app,'scene.fog=new T.Fog(config.sky,85,190);','scene.fog=new T.Fog(0xc4dce7,112,360);');
 app=replace(app,'new T.Vector3(0,4,0),radius:39,theta:.55,phi:1.12','new T.Vector3(2,0,0),radius:104,theta:.20,phi:.98');
 app=replace(app,'model=window.buildScene({THREE:T,root,label:addLabel,scenario:key});','model=window.buildScene({THREE:T,root,label:addLabel,scenario:key,scene,sun,hemi,renderer});');
 app=replace(app,"labels.push({anchor,el,stage,variant})", "labels.push({anchor,el,stage,variant,fullText:text});el.dataset.stage=String(stage);");
 app=replace(app,"const width=l.el.offsetWidth||80,height=l.el.offsetHeight||24;", "if(l.lastText!==l.el.textContent||l.viewport!==w){l.el.style.display='';l.width=l.el.offsetWidth||80;l.height=l.el.offsetHeight||24;l.lastText=l.el.textContent;l.viewport=w;}const width=l.width,height=l.height;");
 app=replace(app,"let show=visible&&vector.z<1", "let show=visible&&l.el.textContent.trim().length>0&&!l.el.hidden&&vector.z<1");
 app=replace(app,"(l.stage<0||state.stage===0||l.stage===state.stage)","(l.stage<0||l.stage===state.stage)");
 app=replace(app,"l.el.style.transform='translate('+Math.round(x-width/2)+'px,'+Math.round(y-height/2)+'px)'", "l.el.style.transform='translate('+Math.round(Math.max(5,Math.min(w-width-5,x-width/2)))+'px,'+Math.round(y-height/2)+'px)'");
 app=replace(app,'$(\'panel-scroll\').scrollTop=0;if(model.setStage)model.setStage(i);','$(\'panel-scroll\').scrollTop=0;if(model.setStage)model.setStage(i);state.cycle=\'all\';updateHydroUI();');
 app=replace(app,"$('formula-title').textContent=base.id==='chemistry'?'化学方程式':base.id==='math'||base.id==='physics'?'公式与原理':base.id==='english'?'句型与规则':base.id==='chinese'?'原文与赏析':'知识梳理';", "$('formula-title').textContent='原理与水循环环节';");
 app=replace(app,"$('run-text').textContent=state.fault?'设备故障 · 请重置':p?'停止运行':base.id==='chemistry'?'全线联动运行':'开始联动演示';", "$('run-text').textContent=state.fault?'请重置':p?'暂停水循环演示':'开始水循环演示';");
 app=replace(app,"function reset(){state.values=", "function reset(){window.HydroModel.reset();state.values=");
 app=replace(app,"$('cutaway').querySelector('span').textContent=state.cutaway?'合上':'剖开';", "$('cutaway').querySelector('span').textContent=state.cutaway?'隐藏地下':'显示地下';");
 app=replace(app,"$('previous').addEventListener", read('hydro-ui.js')+'\n$(\'previous\').addEventListener');
 app=replace(app,'drawGraph();drawMicro();}}','drawGraph();drawMicro();if(base.id===\'geography\'){updateFeedback();updateHydroUI();}}}');
 const fitOld='const fit=innerWidth<=700&&innerHeight>innerWidth?Math.max(1,1.28/camera.aspect):1';
 app=replace(app,fitOld,'const fit=1');
 app=replace(app,'camera.lookAt(view.target);','const mobileShift=innerWidth<=700&&innerHeight>innerWidth?16:0;camera.lookAt(view.target.x,view.target.y+mobileShift,view.target.z);');
 let template=read('template.html',base);
 template=replace(template,'<div id="metrics"></div>',`<div id="metrics"></div>
 <div id="hydro-strip" aria-label="降水分流器与三种水循环">
  <div id="splitter">
   <div class="split-head"><span>一份降水，两条回归路径</span><em>相对教学量</em></div>
   <div class="split-bar"><i id="split-runoff-bar"></i><i id="split-infil-bar"></i></div>
   <div class="split-caption">
    <span class="ro"><b>地表径流</b><em id="split-runoff-pct">65%</em><strong id="split-runoff-val">29.6</strong></span>
    <span class="in"><b>下渗</b><em id="split-infil-pct">35%</em><strong id="split-infil-val">15.9</strong></span>
   </div>
  </div>
  <div id="cycle-chips" hidden aria-label="三种水循环"><span class="cycle-title">三种循环 · 点击高亮</span><button type="button" data-cycle="ocean-land" aria-pressed="true"><i></i>海陆间</button><button type="button" data-cycle="ocean-ocean" aria-pressed="true"><i></i>海上内</button><button type="button" data-cycle="land-land" aria-pressed="true"><i></i>陆地内</button></div>
 </div>`);
 template=replace(template,'<title>__TITLE__</title>','<title>__TITLE__</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%227%22 fill=%22%231b4e63%22/%3E%3Cpath d=%22M4 23c4-3 8-3 12 0s8 3 12 0%22 stroke=%22%2379c9d8%22 stroke-width=%222.2%22 fill=%22none%22/%3E%3Cpath d=%22M9 13c3-4 6-4 8-1s4 3 6 1%22 stroke=%22%23e7c886%22 stroke-width=%222%22 fill=%22none%22/%3E%3Ccircle cx=%2216%22 cy=%228%22 r=%222.4%22 fill=%22%23e7c886%22/%3E%3C/svg%3E">');
 const parts={TITLE:'高中地理 · 水循环 · 一滴水的旅程',CSS:read('app.css',base)+'\n'+read('refine.css')+'\n'+read('geography.css'),THREE:bundle.outputFiles[0].text,DATA:literal(lesson),KIT:read('geography-kit.js'),SCENE:read('scene.js'),APP:app};
 const html=template.replace(/__(TITLE|CSS|THREE|DATA|KIT|SCENE|APP)__/g,(_,key)=>parts[key]);
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);fs.writeFileSync(path.join(__dirname,'app.built.js'),app);
 fs.writeFileSync(path.join(__dirname,'evidence/manifest.json'),JSON.stringify({file:out,bytes:Buffer.byteLength(html),sha256:crypto.createHash('sha256').update(html).digest('hex')},null,2));
 console.log(out+' '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB');
})().catch(e=>{console.error(e);process.exitCode=1;});
