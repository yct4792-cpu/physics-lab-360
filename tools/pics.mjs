/* Thumbnails and poster atlas from the real apparatus. node tools/pics.mjs [ids] → static/pics/NNN.webp, atlas.webp */
import fs from 'fs'; import { execSync } from 'child_process'; import { launch, watch } from './browser.mjs'; execSync('node_modules/.bin/esbuild src/dev.js --bundle --format=iife --outfile=/tmp/pl-dev.js --log-level=warning');
const ids = process.argv[2] ? process.argv[2].split(/[ ,]+/).flatMap(s => { const [a, b] = s.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; }) : Array.from({ length: 100 }, (_, i) => i + 1); fs.mkdirSync('/tmp/pics', { recursive: true }); fs.mkdirSync('static/pics', { recursive: true }); const N = 4, b = await launch();
await Promise.all(Array.from({ length: N }, async (_, w) => { const p = await b.newPage(); watch(p); await p.setViewport({ width: 400, height: 400 }); await p.setContent('<body style="margin:0;background:#000"><div id=h style="position:relative;width:400px;height:400px"></div>'); await p.addScriptTag({ path: '/tmp/pl-dev.js' }); await p.evaluate(() => { window.S = new PL.Stage(document.getElementById('h'), { quality: 'mid', motion: false }); });
  for (let k = w; k < ids.length; k += N) { const id = ids[k]; await p.evaluate(id => { const st = new PL.Station(PL.MODELS[id]); S.load(PL.RIGS[id], st, Math.ceil(id / 10)); st.seek(st.T * (id === 29 ? .5 : .6)); S.zoom = 1.08; S.frame(.001); for (const t of S.kit.texts) t.scale.set(0, 0, 0); S.R.render(S.scene, S.cam); }, id); await p.screenshot({ path: `/tmp/pics/${id}.png` }); } }));
await b.close(); execSync(`python3 -I - <<'E'
from PIL import Image
import os
for i in range(1,101):
  f='/tmp/pics/%d.png'%i
  if os.path.exists(f): Image.open(f).convert('RGB').resize((224,224),Image.LANCZOS).save('static/pics/%03d.webp'%i,quality=72,method=6)
A=Image.new('RGB',(2048,2048))
for i in range(100):
  f='/tmp/pics/%d.png'%(i+1)
  if os.path.exists(f): A.paste(Image.open(f).convert('RGB').resize((204,204),Image.LANCZOS),((i%10)*204,(i//10)*204))
A.save('static/pics/atlas.webp',quality=74,method=6)
A.resize((1300,1300)).save('/tmp/shots/atlas.png')
print('pics', sum(os.path.getsize('static/pics/'+f) for f in os.listdir('static/pics'))//1024,'KB')
E`, { stdio: 'inherit' });
