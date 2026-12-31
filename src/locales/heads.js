/* What the whole app needs before any gallery is loaded: names, real-life questions, difficulty */
import titles from './titles.js';
import more, { LEVEL } from './more.js';
export const TITLES = titles;
export const MORE = Object.fromEntries(Object.entries(more).map(([k, [ask, use, rel, hard, min]]) => [k, { ask, use, rel, hard, min }]));
export { LEVEL };
export const WORLDS = [
  null,
  ['Motion gallery', '运动长廊'],
  ['Force workshop', '力学工坊'],
  ['Energy park', '能量乐园'],
  ['Collision and rotation', '碰撞与旋转'],
  ['Water hall', '水世界'],
  ['Wave theatre', '波动剧场'],
  ['Light observatory', '光学馆'],
  ['Circuit atelier', '电路工坊'],
  ['Magnet and motor hall', '电磁动力馆'],
  ['Thermal dome', '热力穹顶'],
];
/** one line on what each gallery is about */
export const ABOUT = [
  null,
  ['How things move, fall and turn', '物体如何运动、下落和转动'],
  ['Pushes, pulls, friction and weight', '推力、拉力、摩擦和重量'],
  ['Where energy goes, and how fast', '能量去了哪里，有多快'],
  ['Impacts, balance, spin and gears', '碰撞、平衡、旋转和齿轮'],
  ['Pressure, floating and flow', '压强、浮力和流动'],
  ['Swings, strings, sound and echoes', '摆动、琴弦、声音和回声'],
  ['Mirrors, lenses, colour and shadow', '镜子、透镜、颜色和影子'],
  ['Voltage, current and what they power', '电压、电流和它们的用途'],
  ['Fields, coils, motors and generators', '磁场、线圈、电动机和发电机'],
  ['Heat, temperature, gases and engines', '热量、温度、气体和发动机'],
];
