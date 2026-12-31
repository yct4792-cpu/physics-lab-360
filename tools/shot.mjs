/* Pictures of apparatus.  node tools/shot.mjs "1 2 3-9" [0.6,1]
   env: P=preset (high|balanced|battery|2d)  SIZE=390x430  J=workers  COLS  OUT  SET='{"m":5}'  LOOK=front|side|top|iso|close  XRAY=1  FOCUS=1  GHOST=1  DIR=folder for single pictures */
import fs from 'fs';
import { execSync } from 'child_process';
import { launch, watch } from './browser.mjs';
if (!process.env.NOBUILD) execSync('node_modules/.bin/esbuild src/dev.js --bundle --format=iife --outfile=/tmp/pl-dev.js --log-level=warning', { stdio: 'inherit' });
const E = process.env,
  ids = process.argv[2].split(/[ ,]+/).flatMap((s) => {
    const [a, b] = s.split('-').map(Number);
    return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a];
  }),
  fr = (process.argv[3] || '.6').split(',').map(Number),
  [W, H] = (E.SIZE || '390x430').split('x').map(Number),
  dir = E.DIR || '/tmp/shots',
  all = [],
  N = Math.min(+(E.J || 3), ids.length);
fs.mkdirSync(dir, { recursive: true });
const b = await launch();
await Promise.all(
  Array.from({ length: N }, async (_, w) => {
    const p = await b.newPage(),
      errs = watch(p);
    await p.setViewport({ width: W, height: H, deviceScaleFactor: +(E.DPR || 1) });
    await p.setContent('<body style="margin:0;background:#000"><div id=h style="position:relative;width:100vw;height:100vh"></div><style>canvas{position:absolute;inset:0;width:100%;height:100%}</style>');
    await p.addScriptTag({ path: '/tmp/pl-dev.js' });
    await p.evaluate((o) => {
      if (o.zh) PL.Kit.lang = (q) => q[1];
      window.S = new PL.Stage(document.getElementById('h'), { preset: o.p, motion: false });
      S.lv.dpr = 4;
      S.setInset({ top: +o.top, bottom: +o.bot });
    }, { p: E.P || 'high', zh: !!E.ZH, top: E.TOP || 0, bot: E.BOT || 0 });
    for (let k = w; k < ids.length; k += N)
      for (const f of fr) {
        const id = ids[k];
        const r = await p.evaluate(
          async (id, f, o) => {
            try {
              const m = PL.MODELS[id],
                st = new PL.Station(m);
              if (o.set) st.setInputs(o.set);
              S.setXray(o.xray);
              S.focus = o.focus;
              S.load(PL.RIGS[id], st, Math.ceil(id / 10));
              st.runs = 1;
              st.seek(st.T * f);
              if (o.ghost) {
                const g = new PL.Station(m).setInputs({ [m.p[0].k]: m.p[0].ab[1] });
                g.seek(g.T * f);
                S.setGhost(g.i, () => ({ s: g.state(), i: g.i, x: { t: g.t, T: g.T, k: f, done: g.done, r: g.result } }));
              }
              if (o.look) S.look(o.look);
              S.frame(0.3);
              await new Promise((r) => setTimeout(r, 20));
              S.frame(0.016);
              return { tris: S.R.tris, calls: S.R.calls, ms: Math.round(S.ms), kind: S.R.kind, why: S.why };
            } catch (e) {
              return { err: e.stack };
            }
          },
          id,
          f,
          { ghost: !!E.GHOST, set: E.SET ? JSON.parse(E.SET) : null, look: E.LOOK, xray: !!E.XRAY, focus: !!E.FOCUS },
        );
        const fn = `${dir}/${String(id).padStart(3, '0')}_${f}.png`;
        await p.screenshot({ path: fn });
        all.push([id, f, fn]);
        if (r.err) console.log(id, r.err);
        else if (E.VERB || r.why) console.log(id, JSON.stringify(r));
      }
    if (errs.length) console.log([...new Set(errs)].slice(0, 6).join('\n').slice(0, 2500));
  }),
);
await b.close();
all.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const cols = +(E.COLS || Math.min(5, all.length));
fs.writeFileSync('/tmp/shots-list.txt', all.map((a) => a[2]).join('\n'));
if (!E.NOSHEET)
  execSync(`python3 -I - <<'E'
from PIL import Image,ImageDraw
L=open('/tmp/shots-list.txt').read().split(); c=${cols}; I=[Image.open(f).convert('RGB') for f in L]; w,h=I[0].size; k=min(1,${E.MAXW || 1900}/(w*c)); w2,h2=int(w*k),int(h*k); r=-(-len(I)//c); o=Image.new('RGB',(w2*c,h2*r))
for i,m in enumerate(I):
  m=m.resize((w2,h2),Image.LANCZOS); ImageDraw.Draw(m).text((4,4),L[i].split('/')[-1][:-4],fill=(255,0,90)); o.paste(m,((i%c)*w2,(i//c)*h2))
o.save('${E.OUT || '/tmp/shots/sheet.png'}')
E`);
console.log('pictures', all.length);
process.exit(0);
