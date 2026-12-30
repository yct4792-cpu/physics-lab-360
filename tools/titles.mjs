/* splits the bilingual titles of the reference rows into src/locales/titles.js (names only, no expected values) */
import { createRequire } from 'module'; import fs from 'fs'; const { cases } = createRequire(import.meta.url)('../tests/reference/reference.cjs');
fs.writeFileSync('src/locales/titles.js', '/* made by tools/titles.mjs */\nexport default ' + JSON.stringify(Object.fromEntries(cases.map(c => { const k = c[1].search(/[A-Z]?形|[一-鿿]/); return [c[0], [c[1].slice(0, k).trim(), c[1].slice(k).trim()]]; }))) + ';\n');
