#!/usr/bin/env python3
"""Build dist/ (static, relative URLs, installable, offline).  npm install --ignore-scripts ; python3 -I tools/build.py [--dev]"""
import hashlib, json, os, shutil, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw
R = Path(__file__).resolve().parent.parent; D = R / 'dist'; os.chdir(R); dev = '--dev' in sys.argv
if D.exists():
    for p in D.iterdir(): shutil.rmtree(p) if p.is_dir() else p.unlink()
D.mkdir(exist_ok=True)
subprocess.run([str(R / 'node_modules/.bin/esbuild'), 'src/main.js', '--bundle', '--format=iife', '--charset=utf8', '--target=safari16,chrome105,firefox115', '--outfile=dist/app.js', '--log-level=warning'] + ([] if dev else ['--minify']), check=True)
lic = 'Physics Lab 360 uses:\n\nthree.js 0.169.0 (MIT)\n\n' + (R / 'node_modules/three/LICENSE').read_text(); (D / 'LICENSES.txt').write_text(lic)
js = (D / 'app.js').read_text(encoding='utf-8'); (D / 'app.js').write_text('window.LICENCES=' + json.dumps(lic) + ';\n' + js, encoding='utf-8')
shutil.copy('src/style.css', D / 'app.css')
if (R / 'static/pics').exists(): shutil.copytree('static/pics', D / 'pics')
def icon(size, k=1.0):
    S = 1024; im = Image.new('RGB', (S, S), '#0b6469'); d = ImageDraw.Draw(im); P = lambda x, y: (512 + (x - 512) * k, 512 + (y - 512) * k)
    for i in range(80): d.ellipse([512 - 760 + i * 9, 380 - 760 + i * 9, 512 + 760 - i * 9, 380 + 760 - i * 9], fill=(11 + i // 3, 100 + i // 3, 105 + i // 3))
    def box(a, b, c, e, f, r=0): d.rounded_rectangle([*P(a, b), *P(c, e)], r * k, fill=f)
    for x in (300, 724): box(x - 118, 150, x + 118, 830, '#cfeceb', 40); box(x - 96, 170, x + 96, 820, '#2f8d90', 30)
    box(120, 110, 904, 180, '#d9a441', 30); box(100, 820, 924, 910, '#123a3f', 34)
    for j in range(9): box(486, 230 + j * 66, 538 if j % 2 else 566, 242 + j * 66, '#f4e7c9', 4)
    for x, c, h in ((300, '#f7e6c3', '#fffaf0'), (724, '#f0982c', '#ffd08a')):
        a, b = P(x - 88, 560), P(x + 88, 736); d.ellipse([a, b], fill=c); d.ellipse([P(x - 56, 588), P(x - 4, 636)], fill=h)
    return im.resize((size, size), Image.LANCZOS)
for n, im in {'icon-192.png': icon(192), 'icon-512.png': icon(512), 'icon-mask-512.png': icon(512, .8), 'apple-touch-icon.png': icon(180, .92)}.items(): im.save(D / n, optimize=True)
head = '''<meta name="theme-color" content="#0b6469">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Physics 360">'''
sw = '''<script>if('serviceWorker'in navigator&&/^http/.test(location.protocol)&&!/claude|anthropic/i.test(location.hostname))addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});</script>'''
html = Path('src/index.html').read_text(encoding='utf-8').replace('<!--HEAD-->', head).replace('<!--SW-->', sw)
v = hashlib.sha256((D / 'app.js').read_bytes() + (D / 'app.css').read_bytes()).hexdigest()[:8]
(D / 'index.html').write_text(html.replace('app.css"', f'app.css?v={v}"').replace('src="app.js"', f'src="app.js?v={v}"'), encoding='utf-8')
(D / 'manifest.webmanifest').write_text(json.dumps({'id': './', 'name': 'Physics Lab 360 · 物理实验室 360', 'short_name': 'Physics 360', 'lang': 'en', 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#f1ead9', 'theme_color': '#0b6469', 'icons': [{'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png'}, {'src': 'icon-mask-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}, ensure_ascii=False), encoding='utf-8')
(D / '.nojekyll').write_text('')
files = sorted(str(p.relative_to(D)) for p in D.rglob('*') if p.is_file() and p.name != '.nojekyll'); h = hashlib.sha256(b''.join((D / f).read_bytes() for f in files)).hexdigest()[:8]
(D / 'sw.js').write_text("""/* works offline after the first visit; a newer copy from the network wins when there is one */
const C='pl360-%s',F=%s;
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pl360-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))));});
""" % (h, json.dumps(['./'] + files, ensure_ascii=False)))
print('built', h, len(files) + 2, 'files', sum(p.stat().st_size for p in D.rglob('*') if p.is_file()) // 1024, 'KB')
