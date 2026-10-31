const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const lessons=require('./lesson-data.cjs');
const here=__dirname,out=path.resolve(here,'../../交付');
function literal(value){if(typeof value==='function'){let text=value.toString();if(!/^(function|\()/.test(text))text='function '+text;return '('+text+')';}if(Array.isArray(value))return '['+value.map(literal).join(',')+']';if(value&&typeof value==='object')return '{'+Object.entries(value).map(([k,v])=>JSON.stringify(k)+':'+literal(v)).join(',')+'}';return JSON.stringify(value);}
function read(name){return fs.readFileSync(path.join(here,name),'utf8');}
const template=read('template.html'),three=read('node_modules/three/build/three.min.js'),kit=read('scene-kit.js'),css=read('app.css'),app=read('app.js');
const manifest=[];
for(const lesson of lessons){const replacements={TITLE:lesson.subject+' · '+lesson.title,CSS:css,THREE:three,DATA:literal(lesson),KIT:kit,SCENE:read('scene-'+lesson.id+'.js'),APP:app};let html=template.replace(/__(TITLE|CSS|THREE|DATA|KIT|SCENE|APP)__/g,(_,key)=>replacements[key]);const file=path.join(out,lesson.subject+'.html');fs.writeFileSync(file,html,'utf8');manifest.push({subject:lesson.subject,file:path.basename(file),bytes:Buffer.byteLength(html),sha256:crypto.createHash('sha256').update(html).digest('hex')});console.log(lesson.subject+' '+(Buffer.byteLength(html)/1024).toFixed(1)+' KiB');}
fs.writeFileSync(path.resolve(here,'../verification/delivery-manifest.json'),JSON.stringify(manifest,null,2));
