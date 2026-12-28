"""Build a self-contained HTML edition of the atlas using only Python 3."""
import base64
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
output = Path(sys.argv[1]) if len(sys.argv)>1 else root / "Arda.html"
def data(mime, content):
    return "data:"+mime+";base64,"+base64.b64encode(content).decode("ascii")

def asset(name):
    kind = {".webp":"image/webp", ".svg":"image/svg+xml", ".png":"image/png",
            ".woff2":"font/woff2"}.get(Path(name).suffix,"application/octet-stream")
    return data(kind, (root / name).read_bytes())

def replace_once(text, before, after):
    if text.count(before)!=1:
        raise ValueError(f"Expected one occurrence of {before!r}")
    return text.replace(before,after)

# Map each original ES module exactly once. Bare imports also work under file://.
imports = {}
for path in sorted(root.glob("*.js")):
    code = re.sub(r"""(\bfrom\s+['"])\./""",r"\1arda/",path.read_text(encoding="utf-8"))
    code = code.replace("import('./", "import('arda/")
    if path.name=="atlas.js":
        code = replace_once(code, "'+n+'.svg", "'+offlineURL(n+'.svg')+'")
        code = replace_once(code, "img.src='a'+j+'.webp'", "img.src=offlineURL('a'+j+'.webp')")
        code = replace_once(code, 'document.head?.append(link)', '/* embedded in the HTML */')
    imports["arda/"+path.name] = data("text/javascript",code.encode())

html = (root/"index.html").read_text(encoding="utf-8")
for name in ["font.woff2","castle.svg","search.svg"]:
    html = replace_once(html, name, asset(name))
# The standalone edition has its own import map of embedded modules.
start = html.index('<script type="importmap">')
end = html.index('</script>', start) + len('</script>')
html = html[:start] + html[end:]
html = replace_once(html, """<script type="module">import './start.js'</script>""", '')
# Some historic stills are only used by older editions.
skip = {"0.png","8.png","a0.png","a2.png","a8.png","a21.png","harad.png","map.png"}
patterns = ["*.svg","*.hdr","*.png","*.bin","*.webp","*/*.bin","*/*.webp"]
files = sorted(p.relative_to(root).as_posix() for pattern in patterns for p in root.glob(pattern))
with output.open("w",encoding="utf-8") as out:
    out.write(html)
    out.write('<script type="importmap">'+json.dumps({"imports":imports})+'</script>\n')
    for name in files:
        if name.removesuffix(".bin") in skip:
            continue
        out.write('<script type="application/octet-stream" id="asset-'+name+'">'+asset(name)+'</script>\n')
    for path in sorted(root.glob("*.txt")):
        out.write('<script type="text/plain">'+path.read_text(encoding="utf-8")+'</script>\n')
    out.write("""
<script>
window.offlineURL = name => document.getElementById('asset-'+name)?.textContent || name
const originalFetch = window.fetch.bind(window)
window.fetch = (input, options) => originalFetch(typeof input==='string'?offlineURL(input):input,options)
</script>
<script type="module">
import {DefaultLoadingManager} from 'arda/three.module.js'
DefaultLoadingManager.setURLModifier(offlineURL)
await import('arda/start.js')
</script>
""")
print(output, output.stat().st_size)
