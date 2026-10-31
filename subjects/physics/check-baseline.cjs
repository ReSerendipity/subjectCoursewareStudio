const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.resolve(__dirname, '../..');
const b = JSON.parse(fs.readFileSync(path.join(__dirname, 'baseline.json'), 'utf8'));
let ok = 0; const bad = [];
for (const [rel, hash] of Object.entries(b)) {
  try {
    const d = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, rel))).digest('hex');
    if (d === hash) ok++; else bad.push(rel);
  } catch (e) { bad.push(rel + ':ERR'); }
}
console.log(JSON.stringify({ entries: Object.keys(b).length, ok, bad }, null, 0));
process.exitCode = bad.length ? 1 : 0;
