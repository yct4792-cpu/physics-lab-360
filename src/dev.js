/* development harness for tools/shot.mjs: draws one apparatus without the app around it */
import { Stage } from './core/stage.js';
import { Station } from './core/station.js';
import { Kit } from './core/kit.js';
import { MODELS, RIGS } from './cases/index.js';
window.PL = { Stage, Station, Kit, MODELS, RIGS };
