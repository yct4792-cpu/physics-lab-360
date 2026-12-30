/* All production models and apparatus, by world. */
import m1 from './m01.js'; import m2 from './m02.js'; import m3 from './m03.js'; import m4 from './m04.js'; import m5 from './m05.js'; import m6 from './m06.js'; import m7 from './m07.js'; import m8 from './m08.js'; import m9 from './m09.js'; import m10 from './m10.js'; import r1 from '../worlds/r01.js'; import r2 from '../worlds/r02.js'; import r3 from '../worlds/r03.js'; import r4 from '../worlds/r04.js'; import r5 from '../worlds/r05.js'; import r6 from '../worlds/r06.js'; import r7 from '../worlds/r07.js'; import r8 from '../worlds/r08.js'; import r9 from '../worlds/r09.js'; import r10 from '../worlds/r10.js';
export const WORLD_OF = id => Math.ceil(id / 10);
export const MODELS = Object.fromEntries([...m1, ...m2, ...m3, ...m4, ...m5, ...m6, ...m7, ...m8, ...m9, ...m10].map(m => [m.id, m]));
export const RIGS = { ...r1, ...r2, ...r3, ...r4, ...r5, ...r6, ...r7, ...r8, ...r9, ...r10 };
