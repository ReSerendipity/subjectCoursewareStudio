const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path'),fs=require('node:fs');
const out=path.join(__dirname,'evidence');
async function shot(page,name){await page.mouse.move(700,520);await page.mouse.move(730,540);await page.waitForTimeout(420);await page.screenshot({path:path.join(out,name)});}
async function open(browser,w=1440,h=1080){const p=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});await p.goto('http://127.0.0.1:8772/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await p.waitForTimeout(1600);return p;}
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});const result={};
 try{
  // hero material A/B on the same camera: tuned (final) vs flat plain glass
  let p=await open(browser);await p.locator('#steps [data-stage="2"]').click();await p.waitForTimeout(2000);
  await shot(p,'ab-mat-B-tuned.png');
  const mat=await p.evaluate(()=>{const T=window.THREE;const cone=lessonApp.scene.getObjectByName('glass-cone');if(!cone)return 'no-cone';const flat=new T.MeshStandardMaterial({color:0xa9dce8,transparent:true,opacity:.12,roughness:.3,metalness:.05,side:T.DoubleSide,depthWrite:false});let swapped=0,hidden=0;cone.traverse(o=>{if(o.isMesh&&(o.name==='cone-upper'||o.name==='cone-lower')){o.material=flat;swapped++;}else if(o.material&&o.material.type==='ShaderMaterial'){o.visible=false;hidden++;}});return {swapped,hidden};});
  await p.waitForTimeout(500);await shot(p,'ab-mat-A-flat.png');result.material=mat;await p.close();

  // three candidate close cameras for the ellipse stage
  const cams={A:{target:[.4,2.7,0],distance:11.5,azimuth:-.45,polar:1.0},B:{target:[.4,2.8,0],distance:15.5,azimuth:-.5,polar:1.02},C:{target:[.2,2.9,0],distance:11.0,azimuth:-.3,polar:.88}};
  for(const k of Object.keys(cams)){p=await open(browser);await p.evaluate(c=>{lessonApp.model.targets[2]=c;},cams[k]);await p.locator('#steps [data-stage="2"]').click();await p.waitForTimeout(2300);await shot(p,'ab-cam-'+k+'.png');await p.close();}
  result.cameras=cams;
  fs.writeFileSync(path.join(out,'ab.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify(result));
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
