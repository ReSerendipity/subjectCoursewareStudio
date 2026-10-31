const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../英文样板'),file=path.join(root,'高中英文.html');
const srv=http.createServer((req,res)=>{
 if(req.url==='/'||req.url.startsWith('/?')){res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync(file));return;}
 res.setHeader('Cache-Control','no-store');res.statusCode=404;res.end('not found');
});
srv.listen(8773,'127.0.0.1',()=>console.log('english preview http://127.0.0.1:8773/'));
