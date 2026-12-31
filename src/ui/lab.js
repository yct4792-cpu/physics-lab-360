/* The lab screen: the experiment in front, the transport under it, and a sheet with five steps. */
import { $, $$, icon, toast, sheet } from './dom.js';
import { T, H, B, num, esc } from '../core/i18n.js';
import * as store from '../core/store.js';
import { Station, sane } from '../core/station.js';
import { Pair } from '../core/pair.js';
import { speedLabel, speedNote } from '../core/pace.js';
import { MODELS, RIGS, TEXT, XRAY, WORLD_OF } from '../cases/pack.js';
import { TITLES, WORLDS } from '../locales/heads.js';
import { VEC } from '../core/kit.js';
import * as audio from '../core/audio.js';
import * as panels from './steps.js';
import { LiveGraph, dataLab } from './data.js';
export const id3 = (n) => String(n).padStart(3, '0');
export const STEPS = [
  ['Predict', '猜一猜'],
  ['Test', '动手测'],
  ['Compare', '比一比'],
  ['Explain', '弄明白'],
  ['Challenge', '挑战'],
];
export const q$ = (m) => m.p[0];
/** a value with its unit, as the learner sees it */
export const fv = (q, v) => (q.opts ? T(q.opts[v]) : num(v, q.int ? 0 : Math.max(0, Math.min(5, (String(q.step).split('.')[1] || '').length))) + (q.u ? ' ' + q.u : ''));
export const inputsText = (m, i) =>
  m.p
    .filter((q) => !q.view)
    .map((q) => `${T(q.n)} ${fv(q, i[q.k])}`)
    .join(' · ');
/** all inputs of a saved reading, with standard values for any it lacks */
export const whole = (m, i) => ({ ...Object.fromEntries(m.p.map((p) => [p.k, p.v])), ...i });
const SHEETS = ['low', 'mid', 'full'];
const VIEWS = [
  ['home', ['Best view', '最佳视角']],
  ['front', ['Front', '正面']],
  ['side', ['Side', '侧面']],
  ['top', ['Top', '俯视']],
  ['iso', ['Isometric', '等轴测']],
  ['close', ['Close-up', '特写']],
];
export class Lab {
  constructor(app) {
    this.app = app;
    this.stage = app.stage;
    this.sheet = 'mid';
    this.xray = false;
    this.tm = false;
    this.graph = false;
    this.freeze = false;
    this.hist = [];
    addEventListener('resize', () => this.root && this.fit());
  }
  /* ---------- building the screen ---------- */
  html() {
    const b = (a, i, n, x = '') => `<button class="ib" data-a="${a}" aria-label="${T(n)}" title="${T(n)}"${x}>${icon(i)}</button>`;
    return `<div class="lab" data-sheet="${this.sheet}"><section class="view" aria-label="${T(['Experiment', '实验'])}"><div class="slot"></div>
    <div class="top"><button class="ttl" data-a="pick" aria-label="${T(['Choose an experiment', '选择实验'])}"><b class="no"></b><span class="nm"></span>${icon('down', 16)}</button>${b('fav', 'heart', ['Favourite', '收藏'], ' aria-pressed="false"')}${b('more', 'more', ['More', '更多'])}</div>
    <div class="rail" role="toolbar" aria-label="${T(['View', '画面'])}">${b('xray', 'xray', ['X-ray: show forces and fields', '透视：显示力和场'], ' aria-pressed="false"')}${b('graph', 'chart', ['Live graph', '实时图表'], ' aria-pressed="false"')}${b('views', 'cam', ['Camera', '镜头'])}${b('focus', 'focus', ['Clean background', '简洁背景'], ' aria-pressed="false"')}</div>
    <button class="legend" data-a="legend" hidden></button><div class="grabv" aria-live="polite" hidden></div><canvas class="mini" hidden role="img"></canvas><div class="ins" role="group" aria-label="${T(['Live instruments', '实时仪表'])}"></div></section>
    <section class="deck" aria-label="${T(['Playback', '播放'])}"><div class="r1"><button class="run" data-a="run"></button><div class="track"><input class="scrub" type="range" min="0" max="1000" value="0" aria-label="${T(['Move through the run', '拖动时间'])}"><div class="mk" aria-hidden="true"></div></div><output class="clk"></output><button class="sp" data-a="tm" aria-expanded="false"></button></div><p class="note" aria-live="polite"></p>
    <div class="tm" hidden><div class="seg speeds" role="group" aria-label="${T(['Speed', '速度'])}"></div><div class="r2">${b('rew', 'rew', ['Play backwards', '倒放'])}${b('back', 'prev1', ['One picture back', '后退一帧'])}${b('fwd', 'next1', ['One picture forward', '前进一帧'])}${b('replay', 'replay', ['Replay from the start', '从头重播'])}${b('next', 'pin', ['Jump to the next key moment', '跳到下一个关键时刻'])}${b('snap', 'cam', ['Save this moment', '保存这一刻'])}${b('ghost', 'ghost', ['Show the earlier run as a ghost', '叠加上一次的影子'], ' aria-pressed="false"')}</div><label class="chk"><input type="checkbox" data-freeze> <span>${H(['Stop at key moments', '在关键时刻停下'])}</span></label></div></section>
    <section class="panel"><button class="grip" data-a="grip" aria-label="${T(['Resize the panel', '调整面板大小'])}"><i></i></button><div class="steps" role="tablist">${STEPS.map((s, i) => `<button role="tab" data-step="${i}" id="tab${i}"><i>${i + 1}</i><span>${H(s)}</span></button>`).join('')}</div><div class="body" role="tabpanel" tabindex="-1"></div></section></div>`;
  }
  mount(root) {
    this.root = root;
    root.innerHTML = this.html();
    $('.slot', root).replaceWith(this.app.host);
    this.app.host.hidden = false;
    root.onclick = (e) => this.click(e);
    root.oninput = (e) => this.input(e);
    root.onchange = (e) => this.change(e);
    this.S = Object.fromEntries(['note', 'ins', 'scrub', 'clk', 'run', 'sp', 'body', 'no', 'nm', 'mk', 'tm', 'speeds', 'legend', 'grabv', 'mini', 'track'].map((k) => [k, $('.' + k, root)]));
    this.el = $('.lab', root);
    this.mini = new LiveGraph(this.S.mini, { small: 1 });
    this.grip();
    if (this.st) {
      this.show();
      if (this.stage.keep?.[0]?.[1] !== this.st) this.stand();
    }
    this.fit();
  }
  /** puts the apparatus (or A and B) on the stage */
  stand() {
    const w = WORLD_OF(this.id);
    this.stage.setXray(this.xray);
    this.stage.show(this.B ? [[RIGS[this.id], this.st, w], [RIGS[this.id], this.B, w]] : [[RIGS[this.id], this.st, w]]);
    if (this.gh) this.ghost(this.gh);
    this.stage.hint = !store.data.seen.grab;
    this.legend();
  }
  /** change language or theme without touching the running experiment */
  relabel() {
    const y = this.S.body.scrollTop,
      st = this.step,
      keep = document.activeElement?.dataset?.step;
    this.mount(this.root);
    this.go(st, 1);
    this.S.body.scrollTop = y;
    if (keep) $(`[data-step="${keep}"]`, this.root)?.focus();
    for (const v of this.stage.views) v.build();
    if (this.gh) this.ghost(this.gh);
  }
  open(id, o = {}) {
    audio.stop();
    this.id = id;
    this.m = MODELS[id];
    this.x = TEXT[id];
    this.st?.dispose();
    this.B?.dispose();
    this.B = null;
    this.st = new Station(this.m);
    const d = store.data;
    if (o.snap && d.snap?.id === id) this.st.restore(d.snap);
    if (o.i) this.st.setInputs(o.i);
    this.clk = new Pair(this.st);
    this.chOn = false;
    this.chMsg = null;
    this.gh = null;
    this.prev = null;
    this.hist = [];
    this.lastT = 0;
    store.visit(id);
    store.save();
    const c = d.cards[id];
    this.step = o.step ?? (c?.pred != null ? 1 : 0);
    if (this.root && this.app.page === 'lab') {
      this.show();
      if (this.stage.keep[0]?.[1] !== this.st) this.stand();
    }
  }
  show() {
    const S = this.S;
    S.no.textContent = id3(this.id);
    S.nm.innerHTML = H(TITLES[this.id]);
    this.root.dataset.w = WORLD_OF(this.id);
    document.title = `${id3(this.id)} ${T(TITLES[this.id])} · Physics Lab 360`;
    this.stage.name(`${T(['3D view', '3D画面'])}: ${T(TITLES[this.id])}`);
    this.instruments();
    this.press('fav', store.data.fav.includes(this.id));
    this.press('xray', this.xray);
    this.press('graph', this.graph);
    this.press('focus', this.stage.focus);
    S.mini.hidden = !this.graph;
    $('[data-freeze]', this.root).checked = this.freeze;
    this.go(this.step, 1);
    this.redrawTransport();
    this.fit();
  }
  press(a, on) {
    for (const b of $$(`[data-a="${a}"]`, this.root || document)) b.setAttribute('aria-pressed', !!on);
  }
  instruments() {
    const S = this.S,
      two = !!this.B;
    S.ins.className = 'ins' + (two ? ' pairs' : '');
    S.ins.innerHTML = (two ? '<div class="who"><span></span><b class="ca">A</b><b class="cb">B</b></div>' : '') + this.m.ins.map((g) => `<div><span>${H(g.n)}</span><b class="ca"></b>${two ? '<b class="cb"></b>' : ''}</div>`).join('');
    const cells = $$('.ins > div:not(.who)', this.root);
    S.va = cells.map((c) => $('.ca', c));
    S.vb = two ? cells.map((c) => $('.cb', c)) : null;
  }
  get card() {
    return store.card(this.id);
  }
  lv() {
    return store.data.set.level;
  }
  /* ---------- layout ---------- */
  /** tells the camera which part of the picture is covered */
  fit() {
    const S = this.S;
    if (!S || !this.el?.isConnected) return;
    const v = $('.view', this.root).getBoundingClientRect(),
      h = (e) => (e && !e.hidden ? e.getBoundingClientRect() : null),
      top = $('.top', this.root).getBoundingClientRect(),
      lg = h(S.legend),
      mini = h(S.mini),
      ins = S.ins.getBoundingClientRect(),
      wide = v.width > v.height * 1.15;
    this.stage.setInset({ top: Math.max(top.bottom, lg?.bottom || 0) - v.top + 4, bottom: v.bottom - Math.min(ins.top, mini && !wide ? mini.top : 1e9) + 4, left: 6, right: wide ? 60 : 50 });
  }
  setSheet(s) {
    if (this.sheet === s) return;
    this.sheet = s;
    this.el.dataset.sheet = s;
    this.fit();
  }
  grip() {
    const g = $('.grip', this.root),
      p = $('.panel', this.root);
    let y0 = null,
      h0 = 0;
    g.onpointerdown = (e) => {
      y0 = e.clientY;
      h0 = p.getBoundingClientRect().height;
      this.gripped = false;
      g.setPointerCapture(e.pointerId);
    };
    g.onpointermove = (e) => {
      if (y0 === null) return;
      const d = y0 - e.clientY;
      if (Math.abs(d) < 6 && !this.gripped) return;
      this.gripped = true;
      this.el.classList.add('sizing');
      p.style.height = Math.max(56, Math.min(innerHeight * 0.78, h0 + d)) + 'px';
      this.fit();
    };
    g.onpointerup = g.onpointercancel = () => {
      if (y0 === null) return;
      y0 = null;
      this.el.classList.remove('sizing');
      if (!this.gripped) return;
      const h = p.getBoundingClientRect().height / innerHeight;
      p.style.height = '';
      this.sheet = '';
      this.setSheet(h < 0.17 ? 'low' : h < 0.48 ? 'mid' : 'full');
    };
  }
  /* ---------- steps ---------- */
  go(n, quiet) {
    const was = this.step;
    this.step = n;
    if (n === 2 && !this.B && !this.app.show.on) this.split(true);
    else if (n !== 2 && this.B) this.split(false);
    if (n !== 4) this.chOn = false;
    $$('[data-step]', this.root).forEach((b, i) => {
      b.setAttribute('aria-selected', i === n);
      b.tabIndex = i === n ? 0 : -1;
      b.classList.toggle('ok', this.passed(i));
      /* on a sideways phone the five steps slide: keep the open one in view */
      if (i === n) b.parentElement.scrollLeft = b.offsetLeft - b.parentElement.offsetLeft - (b.parentElement.clientWidth - b.offsetWidth) / 2;
    });
    const b = this.S.body;
    b.innerHTML = panels.draw(this, n);
    b.setAttribute('aria-labelledby', 'tab' + n);
    if (!quiet) {
      b.scrollTop = 0;
      if (this.sheet === 'low') this.setSheet('mid');
    }
    if (was !== n) this.redrawTransport();
    this.paint(1);
  }
  passed(i) {
    const c = store.data.cards[this.id];
    return c ? [c.pred != null, c.recs.length > 0, c.cmp, c.fix != null, !!c.ch?.ok][i] : false;
  }
  marks() {
    $$('[data-step]', this.root).forEach((b, i) => b.classList.toggle('ok', this.passed(i)));
  }
  /** redraw the open step, keeping the place and the focus */
  redraw() {
    this.chMsg = null;
    const y = this.S.body.scrollTop,
      f = document.activeElement?.dataset || {};
    this.go(this.step, 1);
    this.S.body.scrollTop = y;
    const s = f.ab !== undefined ? `[data-ab="${f.ab}"]` : f.o ? `[data-o="${f.o}"][data-v="${f.v}"]` : f.a ? `[data-a="${f.a}"]` : f.vary ? '[data-vary]' : null;
    if (s) $(s, this.S.body)?.focus({ preventScroll: true });
    this.redrawTransport();
  }
  /* ---------- A beside B ---------- */
  split(on, o) {
    if (!on) {
      if (!this.B) return;
      this.B.dispose();
      this.B = null;
      this.clk = new Pair(this.st);
      this.guess = null;
    } else {
      const q = q$(this.m),
        p = this.pair();
      this.gh = null;
      this.B = new Station(this.m);
      const base = whole(this.m, o?.a || (p ? p[0].i : this.std() ? { [q.k]: q.ab[0] } : { ...this.st.i, [q.k]: q.ab[0] }));
      this.st.setInputs(base);
      this.B.setInputs(o?.b ? whole(this.m, o.b) : p ? whole(this.m, p[1].i) : { ...base, [q.k]: q.ab[1] });
      this.vary = o?.k || this.m.p.find((r) => !r.view && this.st.i[r.k] !== this.B.i[r.k])?.k || q.k;
      this.clk = new Pair(this.st, this.B);
      this.st.reset();
      this.B.reset();
      this.guess = null;
    }
    this.instruments();
    this.stand();
    this.press('ghost', false);
    this.redrawTransport();
    this.fit();
  }
  /** B differs from A in one thing only */
  setVary(k) {
    const q = this.m.p.find((p) => p.k === k);
    this.vary = k;
    this.B.setInputs(this.st.i);
    let v = q.ab ? q.ab[1] : this.st.i[k] === q.max ? q.min : q.opts ? (this.st.i[k] + 1) % q.opts.length : q.max;
    if (v === this.st.i[k]) v = q.ab ? q.ab[0] : q.min;
    this.B.setInputs({ [k]: v });
    this.guess = null;
    this.clk.pause().seek(0);
    this.redraw();
  }
  /** the two latest readings that differ in the main input */
  pair() {
    const c = this.card,
      q = q$(this.m),
      a = c.recs.at(-1),
      b = a && [...c.recs].reverse().find((r) => r.i[q.k] !== a.i[q.k]);
    /* the same order as the A and B buttons, so A stays A when the two are set side by side */
    const up = !q.ab || q.ab[0] < q.ab[1];
    return a && b ? (a.i[q.k] < b.i[q.k] === up ? [a, b] : [b, a]) : null;
  }
  /** are all inputs but the main one at their standard values? */
  std() {
    return this.m.p.slice(1).every((p) => p.view || this.st.i[p.k] === p.v);
  }
  /* ---------- changing inputs ---------- */
  remember(k) {
    const now = performance.now(),
      l = this.hist.at(-1);
    if (l && l.k === k && now - l.at < 900) {
      l.at = now;
      return;
    }
    this.hist.push({ k, at: now, i: { ...this.st.i }, b: this.B ? { ...this.B.i } : null });
    if (this.hist.length > 40) this.hist.shift();
    this.press2();
  }
  press2() {
    for (const b of $$('[data-a="undo"]', this.root)) b.disabled = !this.hist.length;
  }
  undo() {
    const h = this.hist.pop();
    if (!h) return;
    this.st.setInputs(h.i);
    if (this.B && h.b) this.B.setInputs(h.b);
    this.redraw();
    toast(H(['Undone', '已撤销']), 1200);
  }
  /** who: 'b' changes B, anything else changes A (and B follows in all but the compared input) */
  set(k, v, full, from, who) {
    const st = who === 'b' ? this.B : this.st,
      was = JSON.stringify(st.i),
      ran = this.st.runs && this.st.done ? { ...this.st.i } : null;
    this.remember((who || '') + k);
    st.setInputs({ [k]: v });
    if (JSON.stringify(st.i) === was) return;
    if (ran && !this.B) this.prev = ran;
    if (this.B && who !== 'b' && k !== this.vary) this.B.setInputs({ [k]: st.i[k] });
    if (this.B) this.clk.pause().seek(0);
    this.chMsg = null;
    const q = this.m.p.find((p) => p.k === k),
      s = who === 'b' ? '[data-who="b"]' : ':not([data-who="b"])';
    if (full || q.opts) return this.redraw();
    const x = st.i[k];
    for (const r of $$(`[data-k="${k}"]${s}`, this.root)) if (r !== from) r.value = x;
    for (const r of $$(`[data-n="${k}"]${s}`, this.root)) if (document.activeElement !== r) r.value = +x.toFixed(5);
    $$('[data-ab]', this.root).forEach((b, j) => b.setAttribute('aria-pressed', this.st.i[q$(this.m).k] === q$(this.m).ab[j] && this.std()));
    this.redrawTransport();
  }
  /** a handle on the equipment was moved: answers with the limits, so that it can wait at the end of its travel */
  pull(k, v) {
    const q = this.m.p.find((p) => p.k === k),
      span = q.max - q.min,
      stops = [...(q.ab || []), q.v];
    let snap = false,
      x = v;
    if (!q.opts && !q.int)
      for (const s of stops)
        if (Math.abs(v - s) < span * 0.012) {
          x = s;
          snap = true;
        }
    this.set(k, sane(this.m, q, x));
    const now = this.st.i[k],
      end = v < q.min - span * 0.004 || v > q.max + span * 0.004;
    this.S.grabv.innerHTML = `${H(q.n)} <b>${esc(fv(q, now))}</b>${end ? ` <i>${H(['end of its range', '已到尽头'])}</i>` : ''}`;
    this.S.grabv.classList.toggle('end', end);
    if (snap && !this.snapped) audio.tick(990, 0.04);
    this.snapped = snap;
    return { min: q.min, max: q.max, slack: span * 0.05, end, snap };
  }
  grabbed(k, on, moved, g) {
    if (this.app.page !== 'lab' || !this.S) return;
    this.S.grabv.hidden = !on;
    if (on) {
      const q = this.m.p.find((p) => p.k === k);
      this.S.grabv.innerHTML = `${H(q.n)} <b>${esc(fv(q, this.st.i[k]))}</b>`;
      if (!store.data.seen.grab) {
        store.data.seen.grab = 1;
        this.stage.hint = false;
      }
    } else {
      this.snapped = false;
      if (moved && g?.go) {
        this.clk.replay();
        this.redrawTransport();
      }
      if (moved && this.step === 4 && this.chOn) this.go(4, 1);
    }
  }
  touched() {
    if (this.app.show.on) return;
    $('.legend', this.root)?.blur?.();
  }
  /* ---------- running ---------- */
  run() {
    const c = this.clk;
    if (c.err) return toast(H(c.err));
    if (this.step === 0) this.go(1);
    c.on ? c.pause() : c.play();
    audio.tick(520, 0.05);
    this.redrawTransport();
  }
  record() {
    const st = this.st,
      r = st.read();
    if (r === null) return;
    const c = this.card,
      last = c.recs.at(-1);
    if (this.B) return this.recordBoth();
    if (last && last.r === r && JSON.stringify(last.i) === JSON.stringify(st.i)) return toast(H(['Already recorded. Change one thing first.', '已经记录过了，先改变一项。']));
    this.put({ i: { ...st.i }, r });
    audio.tick(880);
    this.go(this.step, 1);
    this.marks();
    $(this.pair() ? '[data-go="2"]' : '[data-ab="1"]', this.S.body)?.focus({ preventScroll: true });
    toast(H([`Saved: ${num(r, this.m.out.d)} ${this.m.out.u}`, `已记录：${num(r, this.m.out.d)} ${this.m.out.u}`]));
    this.app.earned(store.earn());
  }
  put(rec) {
    const c = this.card;
    c.recs.push({ ...rec, t: Date.now() });
    if (c.recs.length > 24) c.recs.shift();
    c.when = Date.now();
    store.save();
  }
  /** one comparison: both readings, and what differed */
  recordBoth() {
    const a = this.st.read(),
      b = this.B?.read(),
      c = this.card;
    if (a === null || b == null) return;
    const l = c.recs.slice(-2),
      same = l.length === 2 && JSON.stringify(l[0].i) === JSON.stringify(this.st.i) && JSON.stringify(l[1].i) === JSON.stringify(this.B.i);
    if (!same) {
      this.put({ i: { ...this.st.i }, r: a });
      this.put({ i: { ...this.B.i }, r: b });
      c.cmps.push({ k: this.vary, a: { ...this.st.i }, b: { ...this.B.i }, ra: a, rb: b, t: Date.now() });
      if (c.cmps.length > 12) c.cmps.shift();
    }
    c.cmp = true;
    store.save();
    this.go(2, 1);
    this.marks();
    toast(H(['Both readings are in your notebook.', '两个读数都已记入笔记。']));
    this.app.earned(store.earn());
  }
  finished() {
    const st = this.st,
      ch = this.x.ch,
      c = this.card;
    c.runs = (c.runs || 0) + 1;
    if (this.step === 1 && !this.app.show.on) $('.rd', this.S.body)?.scrollIntoView({ block: 'nearest', behavior: store.data.set.motion ? 'smooth' : 'auto' });
    if (this.step === 2) return this.redraw();
    if (this.step !== 4 || !this.chOn) return;
    const r = st.read();
    if (r === null) return;
    const u = this.m.out,
      off = r - ch.to,
      ok = Math.abs(off) <= panels.tol(this, ch),
      was = store.doneIn(WORLD_OF(this.id)),
      were = store.done(this.id);
    if (ok || !c.ch?.ok) c.ch = { i: { ...st.i }, r, ok };
    c.when = Date.now();
    store.save();
    const msg = ok
      ? { ok, t: [`You got ${num(r, u.d)} ${u.u}. Challenge done!`, `读数${num(r, u.d)} ${u.u}，挑战成功！`] }
      : { ok, t: [`You got ${num(r, u.d)} ${u.u}, ${num(Math.abs(off), u.d)} too ${off > 0 ? 'much' : 'little'}. Adjust and run again.`, `读数${num(r, u.d)} ${u.u}，${off > 0 ? '多' : '少'}了${num(Math.abs(off), u.d)}。调整后再试。`] };
    this.chMsg = msg;
    this.go(4, 1);
    this.marks();
    if (ok) {
      audio.tick(1180, 0.15);
      const w = WORLD_OF(this.id),
        list = store.earn();
      this.app.earned(list, !were && store.doneIn(w) === 10 && was < 10 ? w : 0);
    }
  }
  startCh() {
    const ch = this.x.ch,
      m = this.m,
      q = m.p.find((p) => p.k === ch.adj),
      o = Object.assign(whole(m, {}), ch.set || {});
    let s = q.ab ? q.ab[0] : q.v;
    if (Math.abs(s - ch.sol) < (q.max - q.min) * 0.04) s = q.ab ? q.ab[1] : q.min;
    o[q.k] = s;
    this.st.setInputs(o);
    this.st.reset();
    this.chOn = true;
    this.chMsg = null;
    this.go(4, 1);
    this.redrawTransport();
  }
  /* ---------- time machine ---------- */
  jump(e) {
    this.clk.pause().seek(e.t);
    this.S.grabv.hidden = false;
    this.S.grabv.classList.remove('end');
    this.S.grabv.innerHTML = `${e.who ? `<b>${e.who}</b> ` : ''}${H(e.n)} <b>${this.clock(e.t)}</b>`;
    clearTimeout(this.gt);
    this.gt = setTimeout(() => this.S && (this.S.grabv.hidden = true), 2600);
    this.redrawTransport();
  }
  next() {
    const ev = this.clk.events();
    if (!ev.length) return toast(H(['This run has no key moment before its end.', '这次运行在结束前没有关键时刻。']));
    this.jump(ev.find((e) => e.t > this.clk.t + this.clk.T * 1e-4) || ev[0]);
  }
  snapshot() {
    const c = this.card,
      s = this.st;
    c.snaps.push({ i: { ...s.i }, t: s.t, when: Date.now() });
    if (c.snaps.length > 12) c.snaps.shift();
    c.when = Date.now();
    store.save();
    toast(H([`Saved this moment: ${this.clock(s.t)}. It is in your notebook.`, `已保存这一刻：${this.clock(s.t)}，在笔记里可以看到。`]));
  }
  /** the earlier run, drawn as a pale copy. on: true, false, or inputs to show */
  ghost(on) {
    if (on === true) {
      const p = this.pair(),
        q = q$(this.m);
      on = p ? (p[0].i[q.k] === this.st.i[q.k] ? p[1].i : p[0].i) : this.prev;
      if (!on) return toast(H(['Run it once, change something, then switch this on.', '先运行一次，改变一项，再打开影子。']));
      if (this.stage.rig?.nog) return toast(H(['This apparatus changes size with its settings. Use Compare to see A beside B.', '此装置会随设置改变大小。请用“比一比”并排对照。']), 3800);
    }
    this.gh = on || null;
    if (this.gh) {
      const g = new Station(this.m).setInputs(whole(this.m, this.gh));
      this.stage.setGhost(g.i, (st) => {
        g.seek(Math.min(g.T, st.t));
        return { s: g.state(), i: g.i, x: { t: g.t, T: g.T, k: Math.min(1, g.t / g.E), done: g.done, on: st.on, r: g.result } };
      });
    } else this.stage.setGhost(null);
    this.press('ghost', !!this.gh);
  }
  /* ---------- X-ray ---------- */
  setXray(on) {
    this.xray = on;
    this.stage.setXray(on);
    this.press('xray', on);
    this.legend();
    this.fit();
  }
  /** what the coloured things mean: calculated from the model, or only an illustration */
  xlist() {
    const seen = new Set(),
      out = [];
    for (const v of this.stage.kit?.vecs || []) {
      const k = v.userData.q;
      if (!k || seen.has(k) || !VEC[k]) continue;
      seen.add(k);
      out.push({ c: VEC[k].c, n: VEC[k].n, u: VEC[k].u, calc: !v.userData.ill, scale: v.userData.scale });
    }
    for (const x of XRAY[this.id] || []) out.push({ c: x[0], n: [x[1], x[2]], calc: !!x[3], u: '' });
    return out;
  }
  legend() {
    const L = this.S?.legend;
    if (!L) return;
    L.hidden = !this.xray;
    if (!this.xray) return;
    const x = this.xlist();
    L.innerHTML = x.length ? x.map((q) => `<span class="${q.calc ? '' : 'ill'}"><i style="--c:${q.c}"></i>${H(q.n)}</span>`).join('') : H(['Nothing hidden here: all you see is the real thing.', '这里没有隐藏的量，看到的就是全部。']);
    L.setAttribute('aria-label', T(['X-ray legend', '透视图例']) + ': ' + x.map((q) => T(q.n)).join(', '));
  }
  legendSheet() {
    const x = this.xlist();
    sheet(
      `<header><h2>${H(['What the X-ray shows', '透视图例'])}</h2><button class="ib" data-close aria-label="${T(['Close', '关闭'])}">${icon('x')}</button></header><ul class="lg">${x
        .map((q) => `<li class="${q.calc ? '' : 'ill'}"><i style="--c:${q.c}"></i><div><b>${H(q.n)}</b><small>${H(q.calc ? ['Calculated: its length follows the number', '计算值：长度随数值变化'] : ['Illustration: helps you picture it, not to scale', '示意：帮助想象，不按比例'])}${q.u ? ' · ' + esc(q.u) : ''}</small></div></li>`)
        .join('')}</ul>${B(['Arrows of one colour share one scale inside an experiment.', '同一实验中，同色箭头使用同一比例。'])}`,
      { label: T(['X-ray legend', '透视图例']) },
    );
  }
  /* ---------- events from the page ---------- */
  click(e) {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset,
      st = this.st,
      m = this.m,
      c = this.card;
    if (d.step !== undefined) return this.go(+d.step);
    if (d.go) return this.go(+d.go);
    if (d.next) return this.app.openLab(+d.next, { step: 0 });
    if (d.pred !== undefined) {
      c.pred = +d.pred;
      c.preds.push({ p: c.pred, t: Date.now() });
      if (c.preds.length > 12) c.preds.shift();
      c.when = Date.now();
      store.save();
      this.go(0, 1);
      this.marks();
      $('.go', this.S.body)?.focus();
      return;
    }
    if (d.fix !== undefined) {
      c.fix = +d.fix;
      store.save();
      this.go(3, 1);
      this.marks();
      this.app.earned(store.earn());
      return;
    }
    if (d.guess) {
      this.guess = d.guess;
      return this.redraw();
    }
    if (d.lv) {
      store.data.set.level = d.lv;
      store.save();
      this.app.look();
      const y = this.S.body.scrollTop;
      this.go(3, 1);
      this.S.body.scrollTop = y;
      $(`[data-lv="${d.lv}"]`, this.root).focus({ preventScroll: true });
      return;
    }
    if (d.gl) return panels.word(d.gl);
    if (d.d) {
      const q = m.p.find((p) => p.k === d.d),
        s = d.who === 'b' ? this.B : st,
        k = q.int ? 1 : q.step * (Math.round((q.max - q.min) / q.step) > 120 ? Math.max(1, Math.round((q.max - q.min) / q.step / 100)) : 1);
      return this.set(q.k, +(s.i[q.k] + d.s * k).toFixed(6), 0, null, d.who);
    }
    if (d.o) return this.set(d.o, +d.v, 1, null, d.who);
    if (d.ab !== undefined) {
      this.remember('ab');
      if (st.runs && st.done) this.prev = { ...st.i };
      const o = whole(m, {});
      for (const p of m.p) if (p.view) delete o[p.k];
      o[q$(m).k] = q$(m).ab[+d.ab];
      st.setInputs(o);
      return this.redraw();
    }
    if (d.del !== undefined) {
      c.recs.splice(+d.del, 1);
      if (!this.pair()) c.cmp = false;
      store.save();
      this.go(this.step, 1);
      this.marks();
      return;
    }
    if (d.conf !== undefined) {
      this.remember('conf');
      st.setInputs(whole(m, c.conf[+d.conf].i));
      return this.redraw();
    }
    if (d.speed) {
      this.clk.setSpeed(+d.speed);
      return this.redrawTransport();
    }
    (
      ({
        run: () => this.run(),
        replay: () => {
          this.clk.replay();
          this.redrawTransport();
        },
        tm: () => this.setTm(!this.tm),
        rew: () => {
          this.clk.play(-1);
          this.redrawTransport();
        },
        back: () => (this.clk.nudge(-1), this.redrawTransport()),
        fwd: () => (this.clk.nudge(1), this.redrawTransport()),
        next: () => this.next(),
        snap: () => this.snapshot(),
        pick: () => this.app.picker(),
        rec: () => this.record(),
        both: () => this.recordBoth(),
        fav: () => {
          const on = store.fav(this.id);
          this.press('fav', on);
          toast(H(on ? ['Added to favourites', '已收藏'] : ['Removed from favourites', '已取消收藏']), 1400);
        },
        std: () => {
          this.remember('std');
          st.setInputs(Object.fromEntries(m.p.slice(1).filter((p) => !p.view).map((p) => [p.k, p.v])));
          this.redraw();
        },
        undo: () => this.undo(),
        reset: () => {
          this.remember('reset');
          st.setInputs(whole(m, {}));
          this.clk.pause().seek(0);
          this.redraw();
        },
        saveconf: () => {
          c.conf.push({ n: '', i: { ...st.i } });
          if (c.conf.length > 8) c.conf.shift();
          store.save();
          this.go(1, 1);
          toast(H(['Setup saved', '设置已保存']), 1400);
        },
        other: () => panels.tryOther(this),
        ghost: () => this.ghost(this.gh ? false : true),
        xray: () => this.setXray(!this.xray),
        legend: () => this.legendSheet(),
        graph: () => this.setGraph(!this.graph),
        data: () => dataLab(this),
        views: () => this.views(),
        focus: () => {
          this.stage.setFocus(!this.stage.focus);
          store.data.set.focus = this.stage.focus;
          store.save();
          this.press('focus', this.stage.focus);
        },
        more: () => this.more(),
        grip: () => {
          if (this.gripped) return (this.gripped = false);
          this.setSheet(SHEETS[(SHEETS.indexOf(this.sheet) + 1) % 3]);
        },
        chgo: () => this.startCh(),
      })[d.a] || (() => {})
    )();
  }
  input(e) {
    const d = e.target.dataset;
    if (d.k) this.set(d.k, +e.target.value, 0, e.target, d.who);
    else if (e.target.classList.contains('scrub')) {
      this.clk.pause().seek((this.clk.T * e.target.value) / 1000);
      this.redrawTransport(1);
    } else if ('note' in d) {
      this.card.note = e.target.value.slice(0, 600);
      store.save();
    } else if ('freeze' in d) this.freeze = e.target.checked;
    else if ('vary' in d) this.setVary(e.target.value);
  }
  change(e) {
    const d = e.target.dataset;
    if (!d.n) return;
    const x = parseFloat(e.target.value.replace(',', '.').replace('−', '-')),
      s = d.who === 'b' ? this.B : this.st;
    if (!Number.isFinite(x)) {
      e.target.value = s.i[d.n];
      return toast(H(['Type a number.', '请输入数字。']));
    }
    const q = this.m.p.find((p) => p.k === d.n),
      v = sane(this.m, q, x);
    if (v !== +x.toFixed(9)) toast(H([`Allowed: ${q.min} to ${q.max} ${q.u}`, `可用范围：${q.min} 到 ${q.max} ${q.u}`]));
    this.set(d.n, v, 0, null, d.who);
    e.target.value = v;
  }
  setTm(on) {
    this.tm = on;
    /* on an upright phone the instructions make room, so that the experiment keeps its size */
    if (innerHeight > innerWidth && innerWidth < 900) {
      if (on && this.sheet !== 'low') {
        this.back = this.sheet;
        this.setSheet('low');
      } else if (!on && this.back) {
        this.setSheet(this.back);
        this.back = null;
      }
    }
    this.redrawTransport();
    this.fit();
  }
  setGraph(on) {
    this.graph = on;
    this.S.mini.hidden = !on;
    this.press('graph', on);
    this.fit();
    this.paint(1);
  }
  views() {
    const w = sheet(
      `<header><h2>${H(['Camera', '镜头'])}</h2><button class="ib" data-close aria-label="${T(['Close', '关闭'])}">${icon('x')}</button></header><div class="menu">${VIEWS.map((v) => `<button data-v="${v[0]}">${H(v[1])}</button>`).join('')}</div>${B(['One finger turns the view. Two fingers zoom and slide it. Double-tap brings back the best view. Rings mark parts you can move.', '单指旋转，双指缩放和平移，双击回到最佳视角。圆环标出可以移动的部件。'])}`,
      { label: T(['Camera', '镜头']) },
    );
    w.d.addEventListener('click', (e) => {
      const v = e.target.closest('[data-v]')?.dataset.v;
      if (!v) return;
      this.stage.look(v);
      w.close();
    });
  }
  more() {
    const it = (k, i, n, s) => `<button data-m="${k}">${icon(i)}<span>${H(n)}${s ? `<small>${H(s)}</small>` : ''}</span></button>`;
    const w = sheet(
      `<header><h2><b>${id3(this.id)}</b> ${H(TITLES[this.id])}</h2><button class="ib" data-close aria-label="${T(['Close', '关闭'])}">${icon('x')}</button></header><div class="menu one">${it('focus', 'focus', ['Plain background', '简洁背景'], ['Focus mode, no room around it', '专注模式，不显示房间'])}${it('data', 'chart', ['Data lab', '数据实验室'], ['Graphs, several runs, CSV', '图表、多次运行、CSV'])}${it('demo', 'play', ['Show me', '自动演示'], ['Runs A and B with captions', '带字幕演示A和B'])}${it('present', 'tv', ['Present on a big screen', '大屏展示'])}${it('creator', 'film', ['Creator view, 9:16', '创作者竖屏 9:16'])}${it('photo', 'cam', ['Save a picture', '保存图片'])}${it('report', 'print', ['Print a report', '打印报告'])}${it('settings', 'gear', ['Settings', '设置'])}</div>`,
      { label: T(['More', '更多']) },
    );
    w.d.addEventListener('click', async (e) => {
      const k = e.target.closest('[data-m]')?.dataset.m;
      if (!k) return;
      w.close();
      const S = this.app.show;
      if (k === 'focus') $('[data-a="focus"]', this.root).click();
      if (k === 'data') dataLab(this);
      if (k === 'demo') S.start('demo');
      if (k === 'present') S.start('present');
      if (k === 'creator') S.start('creator');
      if (k === 'photo') S.photo();
      if (k === 'report') this.app.report(this.id);
      if (k === 'settings') this.app.go('settings');
    });
  }
  /* ---------- every frame ---------- */
  frame({ sim, view }) {
    const c = this.clk;
    if (!c || !this.S) return;
    const was = c.on,
      t0 = c.t;
    c.step(sim);
    if (was && this.freeze && c.t > t0) {
      const e = c.events().find((q) => q.t > t0 + 1e-12 && q.t <= c.t);
      if (e) this.jump(e);
    }
    this.stage.frame(view);
    if (was && !c.on) {
      this.redrawTransport();
      if (c.t >= c.T - 1e-9) this.finished();
    } else if (c.on || this.dirty) this.paint();
    if (this.m.sound && audio.enabled()) audio.tones(c.on || this.m.steady ? this.m.sound(this.st.state(), this.st.i) : []);
  }
  /** physical time on the clock, in the unit that suits the experiment */
  clock(t) {
    const u = this.m.time || ['s', 1],
      T0 = this.clk.T / u[1];
    return this.m.demo ? '' : num(t / u[1], T0 < 1 ? 3 : 2) + ' ' + u[0];
  }
  /** the numbers follow the picture frame by frame; unchanged text is not written again */
  paint(force) {
    const S = this.S,
      c = this.clk,
      m = this.m;
    if (!S?.va || !c) return;
    const put = (e, t) => {
        if (e.__t !== t) e.textContent = e.__t = t;
      },
      read = (st, list) => {
        const s = st.err ? null : st.state();
        list.forEach((b, k) => {
          const g = m.ins[k],
            v = s ? g.f(s, st.i) : NaN;
          put(b, typeof v === 'string' ? v : num(v, g.d) + (g.u ? ' ' + g.u : ''));
        });
      };
    if (force) for (const e of [...S.va, ...(S.vb || []), S.clk]) e.__t = undefined;
    read(this.st, S.va);
    if (this.B && S.vb) read(this.B, S.vb);
    if (document.activeElement !== S.scrub || c.on || force) S.scrub.value = c.T ? (c.t / c.T) * 1000 : 0;
    put(S.clk, m.demo ? Math.round(c.T ? (c.t / c.T) * 100 : 0) + '%' : this.clock(c.t));
    if (this.graph) this.mini.show(this);
    this.big?.show(this);
    const r = this.st.read(),
      v = $('#rdv', this.root);
    if (v) {
      put(v, r === null ? '–' : num(r, m.out.d) + ' ' + m.out.u);
      const b = $('[data-a="rec"]', this.root);
      if (b && b.disabled !== (r === null)) b.disabled = r === null;
    }
    panels.live(this);
  }
  redrawTransport(drag) {
    const S = this.S,
      c = this.clk;
    if (!S?.run || !c) return;
    S.run.innerHTML = c.on ? icon('pause', 20) + H(['Pause', '暂停']) : icon('play', 20) + (c.t > 0 && c.t < c.T - 1e-9 ? H(['Go on', '继续']) : c.t >= c.T - 1e-9 && c.T ? H(['Again', '再来']) : H(['Run', '运行']));
    S.run.setAttribute('aria-pressed', c.on);
    const n = c.err || speedNote(c.pace.kind, c.speed);
    S.note.innerHTML = H(n);
    S.note.classList.toggle('bad', !!c.err);
    S.sp.textContent = speedLabel(c.speed);
    S.sp.setAttribute('aria-label', `${T(['Speed and time machine', '速度与时光机'])}, ${speedLabel(c.speed)}`);
    S.sp.setAttribute('aria-expanded', this.tm);
    S.tm.hidden = !this.tm;
    if (this.tm) {
      S.speeds.innerHTML = c.pace.options.map((v) => `<button data-speed="${v}" aria-pressed="${v === c.speed}">${speedLabel(v)}</button>`).join('');
      this.press2();
    }
    if (!drag) {
      const key = c.T + '|' + (this.st.err ? 0 : this.st.result) + '|' + (this.B?.result ?? '');
      if (key !== this.mkKey) {
        this.mkKey = key;
        S.mk.innerHTML = c.err ? '' : c.events().map((e) => `<i class="${e.who || ''}" style="left:${((e.t / c.T) * 100).toFixed(2)}%"></i>`).join('');
      }
    }
    this.paint(!drag);
    if (drag) S.clk.textContent = S.clk.__t = this.m.demo ? Math.round((c.t / c.T) * 100) + '%' : this.clock(c.t);
  }
  key(e) {
    const s = this.stage,
      k = e.key,
      C = s.controls,
      onBtn = e.target.closest?.('button,a,summary');
    if (e.target.closest?.('.steps') && /^Arrow(Left|Right)$/.test(k)) {
      e.preventDefault();
      this.go((this.step + (k === 'ArrowRight' ? 1 : 4)) % 5);
      return $(`[data-step="${this.step}"]`, this.root).focus();
    }
    const act = {
      r: () => (this.clk.replay(), this.redrawTransport()),
      h: () => s.home(),
      x: () => this.setXray(!this.xray),
      g: () => this.setGraph(!this.graph),
      b: () => (this.clk.play(-1), this.redrawTransport()),
      ',': () => (this.clk.nudge(-1), this.redrawTransport()),
      '.': () => (this.clk.nudge(1), this.redrawTransport()),
      n: () => this.next(),
      '+': () => C.zoom(1.14),
      '=': () => C.zoom(1.14),
      '-': () => C.zoom(1 / 1.14),
    }[k.toLowerCase()];
    if (k === ' ' && !onBtn) {
      e.preventDefault();
      this.run();
    } else if (k >= '1' && k <= '5') this.go(+k - 1);
    else if (act) act();
    else if (document.activeElement === s.canvas && /^Arrow/.test(k)) {
      e.preventDefault();
      C.turn(k === 'ArrowLeft' ? -0.12 : k === 'ArrowRight' ? 0.12 : 0, k === 'ArrowUp' ? 0.08 : k === 'ArrowDown' ? -0.08 : 0);
    }
  }
  leave() {
    this.clk?.pause();
    audio.stop();
    this.app.keep();
    this.B?.dispose();
    this.B = null;
    this.clk = new Pair(this.st);
    this.stage.unload();
  }
}
export const galleryName = (id) => WORLDS[WORLD_OF(id)];
