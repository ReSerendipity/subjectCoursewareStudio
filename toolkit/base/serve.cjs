const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../../交付');
const server=http.createServer((req,res)=>{let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400);return res.end();}const file=path.join(root,path.basename(pathname==='/'?'高中语文.html':pathname));if(!file.endsWith('.html')||!fs.existsSync(file)){res.writeHead(404);return res.end('Not found');}res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','no-store, max-age=0');res.setHeader('X-Content-Type-Options','nosniff');fs.createReadStream(file).pipe(res);});server.listen(8769,'127.0.0.1',()=>console.log('Offline lesson preview running on http://127.0.0.1:8769'));
