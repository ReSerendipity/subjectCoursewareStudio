import hashlib
import json
import pathlib
import re
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parents[2]
DELIVERY = ROOT / '交付'
EXPECTED = ['高中语文', '高中数学', '高中英文', '高中物理', '高中化学', '高中生物', '高中历史', '高中地理', '高中政治']

class Assets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.external = []
        self.scripts = 0
        self.ids = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'script':
            self.scripts += 1
        if 'id' in a:
            self.ids.append(a['id'])
        for key in ('src', 'srcset', 'poster', 'data'):
            if key in a and a[key] and not a[key].startswith('data:'):
                self.external.append([tag, key, a[key]])
        if tag == 'link' and a.get('href') and not a['href'].startswith('data:'):
            self.external.append([tag, 'href', a['href']])

assert set(p.name for p in DELIVERY.iterdir()) == {x + '.html' for x in EXPECTED}, 'Delivery folder must contain only the nine requested HTML files'
results = []
for subject in EXPECTED:
    file = DELIVERY / (subject + '.html')
    raw = file.read_bytes()
    text = raw.decode('utf-8', errors='strict')
    parser = Assets()
    parser.feed(text)
    assert not parser.external, (subject, parser.external)
    assert parser.scripts == 5, (subject, 'Unexpected script layout')
    assert len(parser.ids) == len(set(parser.ids)), (subject, 'Duplicate DOM IDs')
    assert not re.search(r'__(?:TITLE|CSS|DATA|KIT|SCENE|APP)__', text), 'Unexpanded build token'
    assert '<script>__THREE__</script>' not in text, 'Unexpanded renderer bundle'
    assert len(raw) < 2_000_000, (subject, 'Exceeded 2 MB per-file budget')
    assert 'charset="utf-8"' in text and 'name="viewport"' in text
    results.append({'subject': subject, 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest(), 'externalAssets': parser.external, 'uniqueIds': len(parser.ids)})
(ROOT / 'output/verification/artifact-audit.json').write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({'files': len(results), 'totalBytes': sum(x['bytes'] for x in results), 'externalAssets': 0}, ensure_ascii=True))
