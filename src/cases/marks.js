/* Moments worth stopping at. Each time is worked out from the model's own state, never typed in. */
import { G, TAU } from '../core/phys.js';
/** first time a condition on the state becomes true (scan, then bisection) */
export const flip = (m, i, on, T = m.dur(i), n = 240) => {
  let a = 0;
  if (on(m.at(0, i))) return NaN;
  for (let k = 1; k <= n; k++) {
    let b = (T * k) / n;
    if (on(m.at(b, i))) {
      for (let q = 0; q < 40; q++) {
        const c = (a + b) / 2;
        on(m.at(c, i)) ? (b = c) : (a = c);
      }
      return b;
    }
    a = b;
  }
  return NaN;
};
const at = (t, en, zh) => ({ t, n: [en, zh] });
export const MARKS = {
  1: (i, m) => [at(flip(m, i, (s) => s.lb), 'Brass ball lands', '铜球落地'), at(flip(m, i, (s) => s.lf), 'Foam ball lands', '泡沫球落地')],
  2: (i) => [at(i.v / i.g, 'Highest point', '最高点')],
  3: (i) => [at(1.5 / i.v, 'First gate', '第一道光门'), at((1.5 + i.L) / i.v, 'Second gate', '第二道光门')],
  5: (i) => (i.r ? [at(i.r, 'Brakes go on', '开始刹车')] : []),
  7: () => [at(0.4, 'Leaves the ledge', '离开边缘')],
  8: (i, m) => [at(flip(m, i, (s) => s.vy <= 0), 'Highest point', '最高点')],
  17: (i, m) => [at(flip(m, i, (s) => s.slip), 'The box slips', '箱子开始滑动')],
  21: (i, m) => [at(m.ev(i), 'Lowest point, fastest', '最低点，速度最大')],
  23: (i) => [at(6 / i.v, 'Through the ring', '穿过测速环')],
  29: (i, m) => [at(flip(m, i, (s) => s.fly), 'Leaves the track', '脱离轨道')],
  31: (i, m) => [at(flip(m, i, (s) => s.hit), 'The carts meet', '两车相碰')],
  32: (i, m) => [at(flip(m, i, (s) => s.hit), 'The pucks meet', '两球相碰')],
  33: (i) => {
    const T = Math.sqrt((2 * i.h) / G);
    return [at(T, 'First bounce', '第一次触地'), at(T * (1 + i.e), 'Top of the bounce', '反弹最高点')];
  },
  34: (i) => [at(0.5, 'Touches the bag', '碰到气囊'), at(0.5 + i.T / 2, 'Greatest force', '力最大')],
  35: () => [at(0.4, 'They push', '互相推开')],
  40: (i, m) => [at(flip(m, i, (s) => s.y >= s.L - 1e-9), 'The slider arrives first', '滑块先到')],
  52: (i, m) => [0.5, 1, 2, 3].map((k) => at(k * m.ev(i), k === 0.5 ? 'Far side' : k + (k > 1 ? ' swings' : ' swing'), k === 0.5 ? '另一端' : '第' + k + '次振动')),
  55: (i) => [at(i.d / i.c, 'Sound reaches the wall', '声音到达墙壁')],
  79: () => [at(0.4, 'Switch closes', '开关闭合')],
  85: (i) => [at(i.T * 0.25, 'Magnet starts to move', '磁铁开始移动'), at(i.T * 1.25, 'Magnet stops', '磁铁停下')],
  87: (i) => [at(TAU / 4 / i.w, 'Greatest voltage', '电压最大'), at(TAU / 2 / i.w, 'Voltage is zero', '电压为零')],
  90: (i, m) => [at(m.ev(i) / 4, 'All energy in the coil', '能量全在线圈'), at(m.ev(i) / 2, 'All energy back in the plates', '能量回到极板')],
};
