/* Catalogue pictures and the walk's poster sheet, taken from the real apparatus.
   node tools/pics.mjs [ids]   draws into /tmp/pics   |   node tools/pics.mjs pack   makes static/pics/NNN.webp and atlas.webp */
import fs from 'fs';
import { execSync } from 'child_process';
import { launch, watch } from './browser.mjs';
const arg = process.argv[2] || '1-100';
fs.mkdirSync('/tmp/pics', { recursive: true });
if (arg === 'pack') {
  execSync(
    `python3 -I - <<'E'
from PIL import Image
import os
A=Image.new('RGB',(2048,2048))
for i in range(1,101):
  m=Image.open('/tmp/pics/%d.png'%i).convert('RGB'); m.resize((360,270),Image.LANCZOS).save('static/pics/%03d.webp'%i,quality=74,method=6)
  w,h=m.size; q=m.crop(((w-h)//2,0,(w+h)//2,h)).resize((204,204),Image.LANCZOS); A.paste(q,(((i-1)%10)*204,((i-1)//10)*204))
A.save('static/pics/atlas.webp',quality=74,method=6)
print('pics',sum(os.path.getsize('static/pics/'+f) for f in os.listdir('static/pics'))//1024,'KB')
E`,
    { stdio: 'inherit' },
  );
  process.exit(0);
}
if (!process.env.NOBUILD) execSync('node_modules/.bin/esbuild src/dev.js --bundle --format=iife --outfile=/tmp/pl-dev.js --log-level=warning');
const ids = arg.split(/[ ,]+/).flatMap((s) => {
    const [a, b] = s.split('-').map(Number);
    return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a];
  }),
  N = Math.min(4, ids.length),
  b = await launch();
await Promise.all(
  Array.from({ length: N }, async (_, w) => {
    const p = await b.newPage(),
      errs = watch(p);
    await p.setViewport({ width: 480, height: 360 });
    await p.setContent('<body style="margin:0;background:#000"><div id=h style="position:relative;width:480px;height:360px"></div><style>canvas{position:absolute;inset:0;width:100%;height:100%}</style>');
    await p.addScriptTag({ path: '/tmp/pl-dev.js' });
    await p.evaluate(() => {
      window.S = new PL.Stage(document.getElementById('h'), { preset: 'balanced', motion: false });
      S.setInset({ top: 4, bottom: 6, left: 4, right: 4 });
    });
    for (let k = w; k < ids.length; k += N) {
      const id = ids[k];
      await p.evaluate((id) => {
        const st = new PL.Station(PL.MODELS[id]);
        S.load(PL.RIGS[id], st, Math.ceil(id / 10));
        st.runs = 1;
        st.seek(st.T * (id === 29 ? 0.5 : 0.6));
        S.frame(0.3, true);
        for (const t of S.kit.texts) t.visible = false;
        S.kit.texts.length = 0;
        S.frame(0.016, true);
      }, id);
      await p.screenshot({ path: `/tmp/pics/${id}.png` });
    }
    if (errs.length) console.log(errs.slice(0, 3).join('\n'));
  }),
);
await b.close();
console.log('drawn', ids.length);
process.exit(0);
