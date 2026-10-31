const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname, '../../物理样板');
http.createServer((req, res) => {
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { res.writeHead(400); return res.end(); }
  const name = p === '/' ? '高中物理.html' : path.basename(p), file = path.join(root, name);
  if (!name.endsWith('.html') || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.setHeader('Content-Type', 'text/html;charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  fs.createReadStream(file).pipe(res);
}).listen(8781, '127.0.0.1', () => console.log('Physics preview http://127.0.0.1:8781'));
