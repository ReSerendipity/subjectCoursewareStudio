const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');let esbuild;try{esbuild=require('esbuild');}catch{esbuild=require('../chemistry-rebuild/node_modules/esbuild');}
const base=path.resolve(__dirname,'../build'),out=path.resolve(__dirname,'../../课件/高中-语文-赤壁赋.html');
const read=(file,dir=__dirname)=>fs.readFileSync(path.join(dir,file),'utf8');
function literal(v){if(typeof v==='function'){const t=v.toString();return '('+(/^function/.test(t)?t:'function '+t)+')';}if(Array.isArray(v))return '['+v.map(literal).join(',')+']';if(v&&typeof v==='object')return '{'+Object.entries(v).map(([k,x])=>JSON.stringify(k)+':'+literal(x)).join(',')+'}';return JSON.stringify(v);}
function replace(source,old,next){if(!source.includes(old))throw new Error('Missing anchor: '+old.slice(0,70));return source.replace(old,next);}
(async()=>{
 const bundle=await esbuild.build({entryPoints:[path.join(__dirname,'render-entry.js')],bundle:true,minify:true,format:'iife',write:false,target:['es2020'],legalComments:'inline'});
 const lesson=require(path.join(base,'lesson-data.cjs')).find(x=>x.id==='chinese');delete lesson.scenarios;lesson.sky=0x08131c;
 lesson.stages[0].body='壬戌之秋，苏轼与客泛舟赤壁。作品以主客问答串联写景、抒情和议论：先写江上月出之乐，再由箫声转入人生须臾之悲，最后以水月之喻化为旷达。点击场景标签或底部篇章，沿江上航迹逐段阅读。';
 lesson.stages[2].body='“月出于东山之上，徘徊于斗牛之间。”月、江水、白露与小舟共同构成开阔清明的空间。“纵一苇之所如，凌万顷之茫然”，以小舟反衬江天浩渺，也为下文的怀古与哲思留出余地。';
 lesson.notes=['三维江景为文学意境重建，不是历史地貌复原。','时刻与清风只改变观赏氛围，不把文学情感换算成科学数值。'];
 let app=read('app.js',base);
 app=replace(app,'renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6))','renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35))');
 app=replace(app,'renderer.toneMappingExposure=1.18','renderer.toneMappingExposure=.88');
 app=replace(app,'new T.PerspectiveCamera(43,innerWidth/innerHeight,0.1,350)','new T.PerspectiveCamera(43,innerWidth/innerHeight,0.15,900)');
 app=replace(app,'new T.HemisphereLight(0xeaf6ff,0x5c6460,2.0)','new T.HemisphereLight(0x47657e,0x0a1214,.55)');
 app=replace(app,'new T.DirectionalLight(0xfff0d5,3.2)','new T.DirectionalLight(0xcfe0ff,1.7)');
 app=replace(app,'sun.position.set(-20,35,18)','sun.position.set(-38,42,-86)');
 app=replace(app,'sun.shadow.mapSize.set(2048,2048)','sun.shadow.mapSize.set(2048,2048)');
 app=replace(app,'left:-35,right:35,top:35,bottom:-35','left:-30,right:30,top:30,bottom:-30');
 app=replace(app,'new T.DirectionalLight(0xc0dbff,0.7)','new T.DirectionalLight(0x86aec8,.3)');
 app=replace(app,"const envImages=[];","const envTarget=window.createRiverEnvironment(T,renderer);const envImages=[];");
 app=replace(app,"const pmrem=new T.PMREMGenerator(renderer);const envTarget=pmrem.fromCubemap(env);scene.environment=envTarget.texture;pmrem.dispose();env.dispose();","if(envTarget)scene.environment=envTarget.texture;");
 app=replace(app,'const desired={target:','const post=window.createPost(renderer,scene,camera);\nconst desired={target:');
 app=app.replaceAll('renderer.render(scene,camera)','post.render()');
 app=replace(app,'renderer.setSize(w,h,false);camera.aspect=w/h','renderer.setSize(w,h,false);post.resize(w,h);const runRow=document.querySelector(\'.run-row\');if(w<=700&&h>w){document.querySelector(\'.panel-bottom\').prepend(runRow);}else{$(\'adjust\').insertBefore(runRow,$(\'feedback\'));}camera.aspect=w/h');
 app=replace(app,'scene.fog=new T.Fog(config.sky,85,190);','scene.fog=new T.Fog(0x0a161e,26,170);');
 app=replace(app,'const fit=innerWidth<=700&&innerHeight>innerWidth?Math.max(1,1.28/camera.aspect):1','const fit=innerWidth<=700&&innerHeight>innerWidth?.9:1');
 app=replace(app,'camera.lookAt(view.target);','camera.lookAt(view.target.x,view.target.y-(innerWidth<=700&&innerHeight>innerWidth?3.4:0),view.target.z);');
 app=replace(app,'radius=view.radius*fit;camera.position.set','radius=view.radius*fit;scene.fog.near=26*Math.max(1,fit*.9);scene.fog.far=170*Math.max(1,fit*.9);camera.position.set');
 app=replace(app,'new T.Vector3(0,4,0),radius:39,theta:.55,phi:1.12}','new T.Vector3(-1,4.2,-5),radius:40,theta:.1,phi:1.34}');
 app=app.replaceAll('new T.Vector3(0,4,0),radius:39,theta:.55,phi:1.12','new T.Vector3(-1,4.2,-5),radius:40,theta:.1,phi:1.34');
 app=replace(app,'root=new T.Group();scene.add(root);','root=new T.Group();scene.add(root);');
 app=replace(app,'model=window.buildScene({THREE:T,root,label:addLabel,scenario:key});','model=window.buildScene({THREE:T,root,label:addLabel,scenario:key,scene,sun,hemi});');
 app=replace(app,"labels.push({anchor,el,stage,variant})", "labels.push({anchor,el,stage,variant,fullText:text})");
 app=replace(app,"const width=l.el.offsetWidth||80,height=l.el.offsetHeight||24;", "if(l.lastText!==l.el.textContent||l.viewport!==w){l.el.style.display='';l.width=l.el.offsetWidth||80;l.height=l.el.offsetHeight||24;l.lastText=l.el.textContent;l.viewport=w;}const width=l.width,height=l.height;");
 app=replace(app,"let show=visible&&vector.z<1", "let show=visible&&l.el.textContent.trim().length>0&&!l.el.hidden&&vector.z<1");
 app=replace(app,"l.el.style.transform='translate('+Math.round(x-width/2)+'px,'+Math.round(y-height/2)+'px)'", "l.el.style.transform='translate('+Math.round(Math.max(5,Math.min(w-width-5,x-width/2)))+'px,'+Math.round(y-height/2)+'px)'");
 app=replace(app,"updateFeedback();updateRun();if(document.hidden)","updateFeedback();updateRun();$('feedback').hidden=i===0;document.querySelectorAll('.scene-label.detail').forEach(el=>el.hidden=i===0);const emo=['乐','乐','乐','怅','悲','悲','释','喜'][i]||'乐';document.querySelectorAll('#emotion-arc b').forEach(b=>b.classList.toggle('on',b.dataset.emotion===emo));if(document.hidden)");
 app=replace(app,"$('formula-title').textContent=base.id==='chemistry'","$('formula-title').textContent=base.id==='chinese'?'原文与赏析':base.id==='chemistry'");
 let template=read('template.html',base);
 const run=template.match(/<div class="run-row">[\s\S]*?<\/button><\/div>/)[0];template=template.replace(run,'');template=replace(template,'<div id="controls"></div>','<div id="controls"></div>'+run);
 template=replace(template,'<canvas id="world" aria-label="可拖动旋转、滚轮缩放的三维教学场景" tabindex="0"></canvas>','<canvas id="world" aria-label="可拖动旋转、滚轮缩放的三维教学场景" tabindex="0"></canvas><div id="vignette"></div>');
 template=replace(template,'</section>\n  <details class="section" id="adjust" open>','</section><div class="emotion-arc" id="emotion-arc" aria-label="情感脉络：乐、怅、悲、释、喜"><span class="arc-title">情感脉络</span><div class="arc-track"><b data-emotion="乐">乐</b><i></i><b data-emotion="怅">怅</b><i></i><b data-emotion="悲">悲</b><i></i><b data-emotion="释">释</b><i></i><b data-emotion="喜">喜</b></div><p>由乐生悲，由悲转喜；结尾之喜，多了思辨后的旷达。</p></div><details class="section" id="adjust" open>');
 template=replace(template,'<title>__TITLE__</title>','<title>__TITLE__</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%227%22 fill=%22%23145a86%22/%3E%3Ctext x=%227%22 y=%2224%22 font-size=%2220%22 fill=%22white%22%3E%E6%96%87%3C/text%3E%3C/svg%3E">');
 const parts={TITLE:'高中语文 · 赤壁赋 · 江上清风',CSS:read('app.css',base)+'\n'+read('refine.css')+'\n'+read('chinese.css'),THREE:bundle.outputFiles[0].text,DATA:literal(lesson),KIT:read('river-kit.js'),SCENE:read('scene.js'),APP:app};
 const html=template.replace(/__(TITLE|CSS|THREE|DATA|KIT|SCENE|APP)__/g,(_,key)=>parts[key]);fs.writeFileSync(out,html);fs.writeFileSync(path.join(__dirname,'app.built.js'),app);fs.writeFileSync(path.join(__dirname,'evidence/manifest.json'),JSON.stringify({file:out,bytes:Buffer.byteLength(html),sha256:crypto.createHash('sha256').update(html).digest('hex')}));console.log(out+' '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB');
})().catch(e=>{console.error(e);process.exitCode=1;});
