import { Stage } from './core/stage.js'; import { Station } from './core/station.js'; import { Kit } from './core/kit.js';
import * as THREE from 'three';
import { MODELS, RIGS } from './cases/index.js';
Kit.lang = p => window.__zh ? p[1] : p[0];
window.PL = { Stage, Station, MODELS, RIGS, Kit, THREE };
