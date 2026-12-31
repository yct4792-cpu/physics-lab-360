/* Everything the learner saves stays on this device. Versioned, with migration, and works (without saving) when storage is blocked. */
const KEY = 'physics-lab-360',
  VER = 3;
const fresh = () => ({
  v: VER,
  set: { lang: null, theme: 'auto', contrast: false, motion: null, preset: 'auto', level: 'investigate', captions: true, focus: false },
  cards: {},
  last: 1,
  snap: null,
  fav: [],
  recent: [],
  days: [],
  ach: {},
  seen: {},
});
export const PRESET_IDS = ['auto', 'ultra', 'high', 'balanced', 'battery', '2d'];
export let ok = true,
  reason = '';
export let data = fresh();
const ids = (a) => [...new Set((Array.isArray(a) ? a : []).map((n) => Math.round(+n)).filter((n) => n >= 1 && n <= 100))];
/** 1: notes and settings at the top level. 2: Physics Lab 360 version 1. 3: this version. Nothing a learner made is dropped */
export function migrate(o) {
  const n = fresh();
  if (!o || typeof o !== 'object') return n;
  const from = +o.v || 1;
  if (from < 2) {
    if (o.lang) n.set.lang = o.lang;
    if (o.theme) n.set.theme = o.theme;
  } else n.set = { ...n.set, ...(o.set || {}) };
  if (from < 3) {
    /* version 1 kept "renderer" and "quality"; both are one picture setting now */
    const s = n.set;
    s.preset = s.renderer === 'canvas' ? '2d' : { high: 'high', mid: 'balanced', low: 'battery' }[s.quality] || 'auto';
    delete s.renderer;
    delete s.quality;
    delete s.sound;
  }
  if (!PRESET_IDS.includes(n.set.preset)) n.set.preset = 'auto';
  if (!['discover', 'investigate', 'engineer'].includes(n.set.level)) n.set.level = 'investigate';
  for (const c of Object.values(o.cards || o.notes || {})) {
    const q = c && typeof c === 'object' ? clean(c) : null;
    if (q) n.cards[q.id] = q;
  }
  n.last = +o.last >= 1 && +o.last <= 100 ? Math.round(+o.last) : 1;
  n.snap = o.snap && typeof o.snap === 'object' ? { ...o.snap } : null;
  if (n.snap && from < 3) delete n.snap.speed; /* version 1 kept a factor there, not a speed */
  n.fav = ids(o.fav);
  n.recent = ids(o.recent).slice(0, 12);
  if (!n.recent.length)
    n.recent = Object.values(n.cards)
      .filter((c) => c.recs.length)
      .sort((a, b) => b.when - a.when)
      .map((c) => c.id)
      .slice(0, 12);
  n.days = (Array.isArray(o.days) ? o.days : []).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)).slice(-400);
  if (!n.days.length) n.days = [...new Set(Object.values(n.cards).filter((c) => c.recs.length).map((c) => day(c.when)))].sort();
  for (const [k, v] of Object.entries(o.ach || {})) if (/^\w{1,16}$/.test(k) && Number.isFinite(+v)) n.ach[k] = +v;
  n.seen = o.seen && typeof o.seen === 'object' ? { ...o.seen } : o.seen ? { intro: 1 } : {};
  if (from < 3 && Object.keys(n.cards).length) n.seen.intro = 1;
  return n;
}
const nums = (i) =>
  Object.fromEntries(
    Object.entries(i || {})
      .filter(([k, v]) => /^\w{1,4}$/.test(k) && Number.isFinite(+v))
      .map(([k, v]) => [k, +v]),
  );
const time = (t) => (Number.isFinite(+t) && +t > 0 ? +t : Date.now());
const list = (a, n, f) => (Array.isArray(a) ? a : []).slice(-n).map(f).filter(Boolean);
function clean(c) {
  const id = Math.round(+c.id);
  if (!(id >= 1 && id <= 100)) return null;
  const pick = (v) => (Number.isInteger(v) && v >= 0 && v < 4 ? v : null);
  return {
    id,
    pred: pick(c.pred),
    fix: pick(c.fix),
    recs: list(c.recs, 24, (r) => (r && Number.isFinite(+r.r) ? { i: nums(r.i), r: +r.r, ...(r.t ? { t: +r.t } : {}) } : null)),
    cmp: !!c.cmp,
    ch: c.ch && Number.isFinite(+c.ch.r) ? { i: nums(c.ch.i), r: +c.ch.r, ok: !!c.ch.ok } : null,
    note: String(c.note || '').slice(0, 600),
    when: time(c.when),
    /* new in version 3 */
    preds: list(c.preds, 12, (p) => (p && pick(p.p) !== null ? { p: p.p, t: time(p.t) } : null)),
    cmps: list(c.cmps, 12, (q) => (q && Number.isFinite(+q.ra) && Number.isFinite(+q.rb) ? { k: String(q.k).slice(0, 4), a: nums(q.a), b: nums(q.b), ra: +q.ra, rb: +q.rb, t: time(q.t) } : null)),
    snaps: list(c.snaps, 12, (q) => (q && Number.isFinite(+q.t) ? { i: nums(q.i), t: +q.t, when: time(q.when) } : null)),
    conf: list(c.conf, 8, (q) => (q ? { n: String(q.n || '').slice(0, 40), i: nums(q.i) } : null)),
    runs: Math.max(0, Math.round(+c.runs) || 0),
  };
}
export function load() {
  try {
    const s = localStorage.getItem(KEY);
    let o = null;
    try {
      o = s ? JSON.parse(s) : null;
    } catch {
      /* unreadable: keep the text aside so nothing is lost for good */
      localStorage.setItem(KEY + '-damaged', s.slice(0, 2e6));
    }
    if (o && (+o.v || 1) < VER && !localStorage.getItem(KEY + '-before-v2')) localStorage.setItem(KEY + '-before-v2', s);
    data = o ? migrate(o) : fresh();
    localStorage.setItem(KEY + '-t', '1');
    localStorage.removeItem(KEY + '-t');
    ok = true;
  } catch (e) {
    ok = false;
    reason = e.name;
    data = data || fresh();
  }
  return data;
}
export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    ok = true;
  } catch (e) {
    ok = false;
    reason = e.name;
  }
  return ok;
}
export const card = (id) =>
  data.cards[id] || (data.cards[id] = { id, pred: null, fix: null, recs: [], cmp: false, ch: null, note: '', when: Date.now(), preds: [], cmps: [], snaps: [], conf: [], runs: 0 });
/** has the learner left anything on this card? */
export const used = (c) => !!(c && (c.pred != null || c.recs.length || c.ch || c.note || c.snaps?.length || c.conf?.length));
export const done = (id) => {
  const c = data.cards[id];
  return !!(c && c.cmp && c.ch?.ok);
};
/** share of an experiment that is finished: guess, reading, comparison, reason, challenge */
export const part = (id) => {
  const c = data.cards[id];
  return c ? ((c.pred != null) + (c.recs.length > 0) + !!c.cmp + (c.fix != null) + !!c.ch?.ok) / 5 : 0;
};
export const doneIn = (w) => {
  let n = 0;
  for (let i = w * 10 - 9; i <= w * 10; i++) if (done(i)) n++;
  return n;
};
export const total = () => {
  let n = 0;
  for (let i = 1; i <= 100; i++) if (done(i)) n++;
  return n;
};
/* ---------- days, favourites, badges ---------- */
export const day = (t = Date.now()) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export function streak(today = day()) {
  const s = new Set(data.days);
  let n = 0,
    d = new Date(today + 'T12:00:00');
  if (!s.has(today)) d.setDate(d.getDate() - 1); /* today can still be done */
  while (s.has(day(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
export function visit(id) {
  data.last = id;
  data.recent = [id, ...data.recent.filter((n) => n !== id)].slice(0, 12);
}
export function fav(id) {
  const on = !data.fav.includes(id);
  data.fav = on ? [id, ...data.fav] : data.fav.filter((n) => n !== id);
  save();
  return on;
}
export const BADGES = {
  first: ['First reading', '第一个读数'],
  twice: ['First fair comparison', '第一次公平比较'],
  mind: ['Changed your mind on evidence', '根据证据改变想法'],
  win: ['First challenge', '第一个挑战'],
  ten: ['10 experiments', '完成10个实验'],
  half: ['50 experiments', '完成50个实验'],
  hundred: ['All 100', '全部100个'],
  tour: ['A reading in every gallery', '每个展厅都有读数'],
  three: ['3 days in a row', '连续3天'],
  week: ['7 days in a row', '连续7天'],
  writer: ['Five notes of your own', '写下5条笔记'],
};
/** call after something was learned; returns badges that are new */
export function earn() {
  const t = day();
  if (!data.days.includes(t)) data.days = [...data.days, t].slice(-400);
  const cs = Object.values(data.cards),
    n = total(),
    s = streak(),
    got = {
      first: cs.some((c) => c.recs.length),
      twice: cs.some((c) => c.cmp),
      mind: cs.some((c) => c.preds.length && c.fix != null && c.preds[0].p !== c.fix),
      win: cs.some((c) => c.ch?.ok),
      ten: n >= 10,
      half: n >= 50,
      hundred: n >= 100,
      tour: new Set(cs.filter((c) => c.recs.length).map((c) => Math.ceil(c.id / 10))).size === 10,
      three: s >= 3,
      week: s >= 7,
      writer: cs.filter((c) => c.note.trim().length > 3).length >= 5,
    };
  const out = Object.keys(got).filter((k) => got[k] && !data.ach[k]);
  for (const k of out) data.ach[k] = Date.now();
  save();
  return out;
}
/* ---------- moving work between devices ---------- */
export const exportText = () => JSON.stringify({ app: KEY, ...data }, null, 1);
export function importText(s) {
  const o = JSON.parse(s);
  if (!o || typeof o !== 'object' || (o.app !== KEY && !(o.v && o.cards))) throw new Error('not a Physics Lab 360 file');
  data = migrate(o);
  save();
  return Object.values(data.cards).filter(used).length;
}
export function wipe() {
  const set = data.set;
  data = fresh();
  data.set = set;
  data.seen = { intro: 1 };
  save();
}
