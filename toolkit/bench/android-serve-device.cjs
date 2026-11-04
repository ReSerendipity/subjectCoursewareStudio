/* 给真机供页面：只监听 127.0.0.1，靠 adb reverse 把设备 localhost 映射过来。
   必须带 no-cache——本地静态服务不发 no-cache 时，改过的课件会显示旧版（这个坑踩过）。 */
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const ROOT = process.argv[2] || path.resolve(__dirname, '..', '..');
const PORT = +(process.argv[3] || 8778);
const MAP = { chemistry: '化学', chinese: '语文', math: '数学', english: '英文', physics: '物理', biology: '生物', history: '历史', geography: '地理', politics: '政治' };
const INDEX = Object.entries(MAP).map(([id, cn]) => `<li><a href="/${encodeURIComponent('高中' + cn + '.html')}">${cn}（${id}）</a></li>`).join('');
http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  res.setHeader('Cache-Control', 'no-store, must-revalidate');
  if (u === '/' || u === '/index.html') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(`<!doctype html><meta charset=utf-8><title>九科课件真机索引</title><ul>${INDEX}</ul>`); return; }
  const f = path.join(ROOT, 'courseware', u.replace(/^\//, ''));
  if (!fs.existsSync(f)) { res.writeHead(404); res.end('404 ' + u); return; }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': fs.statSync(f).size });
  fs.createReadStream(f).pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log('serving on 127.0.0.1:' + PORT + ' root=' + path.join(ROOT, 'courseware')));
