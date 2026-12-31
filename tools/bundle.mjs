/* Bundles the app: one main script, ten gallery scripts that load on demand. Called by tools/build.py.  node tools/bundle.mjs [--dev] */
import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
const dev = process.argv.includes('--dev'),
  root = path.resolve(import.meta.dirname, '..'),
  out = path.join(root, 'dist'),
  src = path.join(root, 'src');
const opt = { bundle: true, format: 'iife', charset: 'utf8', target: ['safari16', 'chrome105', 'firefox115'], minify: !dev, logLevel: 'warning', legalComments: 'none' };
/* the numerical toolbox is loaded once, with the main script */
const shared = {
  name: 'shared',
  setup(b) {
    b.onResolve({ filter: /core\/phys\.js$/ }, () => ({ path: 'phys', namespace: 'shared' }));
    b.onLoad({ filter: /.*/, namespace: 'shared' }, () => ({ contents: 'module.exports = globalThis.PLP;', loader: 'js' }));
  },
};
fs.mkdirSync(path.join(out, 'galleries'), { recursive: true });
await build({ ...opt, stdin: { contents: "import * as phys from './core/phys.js';\nglobalThis.PLP = phys;\nimport './main.js';", resolveDir: src, loader: 'js' }, outfile: path.join(out, 'app.js') });
const vers = {};
await Promise.all(
  Array.from({ length: 10 }, async (_, k) => {
    const n = String(k + 1).padStart(2, '0'),
      f = path.join(out, 'galleries', `g${n}.js`);
    await build({
      ...opt,
      plugins: [shared],
      stdin: {
        contents: `import m from './cases/m${n}.js';\nimport r from './worlds/r${n}.js';\nimport c from './locales/c${n}.js';\nimport s from './locales/sols.js';\nimport x from './locales/xray.js';\nconst cut = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => Math.ceil(k / 10) === ${k + 1}));\nPLG(${k + 1}, { m, r, c, s: cut(s), x: cut(x) });`,
        resolveDir: src,
        loader: 'js',
      },
      outfile: f,
    });
    vers[`g${n}.js`] = crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
  }),
);
fs.writeFileSync(path.join(out, 'galleries', 'versions.json'), JSON.stringify(vers));
