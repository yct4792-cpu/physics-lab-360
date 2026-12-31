/* Sound only on request, quiet, and never needed: every sound has a picture. */
let ac = null,
  out = null,
  nodes = [],
  on = false;
export const enabled = () => on;
export function setSound(v) {
  on = v;
  if (!v) {
    stop();
    ac?.suspend?.();
    return;
  }
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    if (!out) {
      out = ac.createGain();
      out.gain.value = 0.11;
      out.connect(ac.destination);
    }
  } catch {
    on = false;
  }
}
export function tones(list) {
  if (!on || !ac) return;
  if (nodes.length !== list.length) {
    stop();
    nodes = list.map(() => {
      const o = ac.createOscillator(),
        g = ac.createGain();
      g.gain.value = 0;
      o.connect(g).connect(out);
      o.start();
      return { o, g };
    });
  }
  list.forEach(([f, a], i) => {
    nodes[i].o.frequency.setTargetAtTime(Math.min(4000, Math.max(20, f)), ac.currentTime, 0.02);
    nodes[i].g.gain.setTargetAtTime(Math.min(1, a) / list.length, ac.currentTime, 0.03);
  });
}
export function stop() {
  for (const n of nodes) {
    try {
      n.g.gain.setTargetAtTime(0, ac.currentTime, 0.03);
      n.o.stop(ac.currentTime + 0.15);
    } catch {}
  }
  nodes = [];
}
export function tick(f = 660, d = 0.07) {
  if (!on || !ac) return;
  const o = ac.createOscillator(),
    g = ac.createGain();
  o.frequency.value = f;
  g.gain.setValueAtTime(0.5, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
  o.connect(g).connect(out);
  o.start();
  o.stop(ac.currentTime + d + 0.02);
}
