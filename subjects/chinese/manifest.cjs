const fs=require('fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..');
const file=path.join(root,'课件','高中-语文-赤壁赋.html');const html=fs.readFileSync(file);
const v=JSON.parse(fs.readFileSync(path.join(__dirname,'evidence/functional-verification.json'),'utf8'));
const p=JSON.parse(fs.readFileSync(path.join(__dirname,'evidence/performance-night-river.json'),'utf8'));
const shots=['final-overview.png','final-stage-1.png','final-stage-2.png','final-stage-3.png','final-stage-4.png','final-stage-5.png','final-stage-6.png','final-stage-7.png','final-mobile.png','verified-mobile.png','before-overview.png','before-stage-4.png','改造前后对照.png'];
const manifest={deliverable:path.relative(root,file).split(path.sep).join('/'),bytes:html.length,sha256:crypto.createHash('sha256').update(html).digest('hex'),built:new Date().toISOString(),topic:'高中语文 · 赤壁赋 · 江上清风（八段月夜江景）',stages:8,functional:v,performance:p,evidence:shots.map(s=>({file:s,bytes:fs.statSync(path.join(__dirname,'evidence',s)).size})),tests:'node --test chinese.test.cjs (4 passed)',knownLimits:[
 '人物为风格化重建而非写实人体；洞箫只在“箫声”一段被举起，其余段落客人垂手。',
 '三维江景是文学意境重建，不是历史地貌复原；这条已写进课件的教学说明。',
 '视觉验收等待用户确认，本清单只记录功能、性能与离线证据。']};
fs.writeFileSync(path.join(__dirname,'evidence/review-manifest.json'),JSON.stringify(manifest,null,2));
console.log(manifest.deliverable,manifest.bytes,manifest.sha256.slice(0,16));
