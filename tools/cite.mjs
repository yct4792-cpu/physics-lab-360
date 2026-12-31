import {TEXT} from '../src/locales/index.js';import fs from 'fs';
fs.writeFileSync('src/locales/cite.js','/* sources of each experiment, by key; made from the gallery texts by tools/cite.mjs */\nexport default '+JSON.stringify(Object.fromEntries(Object.entries(TEXT).map(([k,v])=>[k,v.s]))).replace(/"(\w+)":/g,'$1:').replace(/"/g,"'")+';\n');
