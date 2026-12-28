"""Refresh the online import map after changing JavaScript modules."""
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
page = root / 'index.html'
html = page.read_text(encoding='utf-8')
start = html.index('<script type="importmap">')
end = html.index('</script>', start)
imports = {}
for path in sorted(root.glob('*.js')):
    name = './' + path.name
    version = hashlib.sha256(path.read_bytes()).hexdigest()[:12]
    imports[name] = name + '?v=' + version
mapping = json.dumps({'imports': imports}, indent=2)
page.write_text(html[:start] + '<script type="importmap">\n' + mapping + '\n' + html[end:], encoding='utf-8')
