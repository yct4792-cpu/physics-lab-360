/* Showing the lab to others: a demonstration that runs itself, a big screen, a 9:16 frame for recording, and a tour of ten experiments.
   Every moment is the live simulation; nothing here is a film. */
import { $, el, icon, toast, sheet, saveFile } from './dom.js';
import { T, H, B, num } from '../core/i18n.js';
import * as store from '../core/store.js';
import { speedLabel, speedNote } from '../core/pace.js';
import { TITLES } from '../locales/heads.js';
import { id3, inputsText, whole, fv } from './lab.js';
import { verdict } from './steps.js';
import { LEVELS, AGES } from './steps.js';
/** ten scenarios. a, b: inputs for the two runs; cam: camera; x: X-ray view on; line: opening words */
export const TOUR = [
  { id: 1, a: { m: 1 }, b: { m: 5 }, line: ['A foam ball and a brass ball, dropped together where there is no air.', '没有空气时，泡沫球和黄铜球同时落下。'] },
  { id: 38, line: ['A spinning person pulls two weights in.', '旋转的人把两个重物拉近身体。'] },
  { id: 51, line: ['Four times the string. How much slower is the swing?', '绳长四倍，摆动会慢多少？'] },
  { id: 32, line: ['A moving puck meets one at rest.', '运动的圆盘撞上静止的圆盘。'] },
  { id: 42, line: ['How much of a floating block hides under water?', '漂浮的木块有多少藏在水下？'] },
  { id: 29, line: ['How high must the ball start to make it round the loop?', '小球要从多高出发才能绕过环道？'] },
  { id: 60, line: ['Two waves in one pool, first in step, then out of step.', '同一水池里的两列波，先同步，再错开。'] },
  { id: 69, line: ['A grating sends each colour its own way.', '光栅让每种颜色走不同的方向。'] },
  { id: 87, line: ['Turn a coil between magnets and a lamp lights up.', '在磁铁之间转动线圈，灯就亮了。'], x: 1 },
  { id: 97, line: ['Heat a gas and it lifts the piston.', '加热气体，它会顶起活塞。'] },
];
export class Show {
  constructor(app) {
    this.app = app;
    this.on = false;
    this.cap = store.data.set.captions !== false;
  }
  /** kind: demo (this experiment, by itself), tour (ten of them), present (big screen, by hand), creator (9:16) */
  async start(kind) {
    const A = this.app;
    this.kind = kind;
    this.n = 0;
    if (kind === 'tour') await A.openLab(TOUR[0].id, { now: 1, step: 1 });
    if (A.page !== 'lab') return;
    this.on = true;
    const L = A.lab;
    if (L.B) L.split(false);
    this.was = { i: { ...L.st.i }, xray: L.xray, focus: A.stage.focus };
    this.auto = kind !== 'present';
    const b = (a, i, n, x = '') => `<button class="ib" data-c="${a}" aria-label="${T(n)}" title="${T(n)}"${x}>${icon(i)}</button>`;
    this.box = el(`<div class="show ${kind}"><div class="frame"><div class="hk"><b></b><p></p></div><div class="nums"></div><div class="cap" aria-live="polite"></div><div class="sn"></div></div>
      <div class="ctr">${b('x', 'x', ['Close', '关闭'])}${kind === 'creator' ? '' : b('prev', 'back', ['Previous', '上一个'])}${b('run', 'play', ['Run', '运行'])}${kind === 'creator' ? '' : b('nextx', 'next', ['Next', '下一个'])}<button class="sp" data-c="sp"></button>${b('auto', 'replay', ['Runs by itself', '自动演示'], ` aria-pressed="${this.auto}"`)}${b('xray', 'xray', ['X-ray', '透视'], ` aria-pressed="${L.xray}"`)}${b('cam', 'cam', ['Camera', '镜头'])}${b('spin', 'walk', ['Slow camera turn', '镜头缓慢旋转'], ' aria-pressed="false"')}${b('cap', 'book', ['Captions', '字幕'], ` aria-pressed="${this.cap}"`)}${b('photo', 'pin', ['Save a picture', '保存图片'])}</div></div>`);
    this.sn = $('.sn', this.box);
    document.body.append(this.box);
    document.body.classList.add('showing');
    $('.frame', this.box).prepend(A.host);
    this.box.onclick = (e) => this.click(e);
    this.box.addEventListener('pointerdown', () => this.wake());
    this.box.addEventListener('focusin', () => this.wake());
    if (kind === 'present' || kind === 'tour') document.documentElement.requestFullscreen?.().catch(() => {});
    this.scene();
    this.wake();
    $('[data-c="run"]', this.box).focus({ preventScroll: true });
  }
  stop() {
    if (!this.on) return;
    const A = this.app,
      L = A.lab;
    this.on = false;
    this.box.remove();
    this.box = null;
    this.spin = false;
    document.body.classList.remove('showing');
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    $('.view', L.root).prepend(A.host);
    if (this.kind !== 'tour') L.st.setInputs(this.was.i);
    if (L.xray !== this.was.xray) L.setXray(this.was.xray);
    A.stage.labelScale = 1;
    A.stage.resize(true);
    A.stage.home();
    L.redraw();
    L.fit();
  }
  /** opening of a scenario */
  scene() {
    const L = this.app.lab,
      t = this.kind === 'tour' ? TOUR[this.n] : { id: L.id },
      m = L.m,
      q = m.p[0];
    this.t = t;
    this.A = whole(m, t.a || { [q.k]: q.ab[0] });
    this.Bi = whole(m, t.b || { [q.k]: q.ab[1] });
    this.vary = m.p.find((p) => !p.view && this.A[p.k] !== this.Bi[p.k])?.k || q.k;
    if (this.auto) L.st.setInputs(this.A);
    if (this.kind === 'tour' && L.xray !== !!t.x) L.setXray(!!t.x);
    $('.hk b', this.box).textContent = id3(L.id);
    $('.hk p', this.box).innerHTML = H(t.line || L.x.q);
    this.nums();
    this.phase = 0;
    this.w = 0;
    this.say(this.auto ? t.line || L.x.q : L.x.q);
    this.stageRoom();
    this.draw();
  }
  /** the picture gets the room that the words and buttons leave free */
  stageRoom() {
    const s = this.app.stage,
      c = this.kind === 'creator',
      box = this.box,
      bar = $('.ctr', box).offsetHeight,
      up = innerWidth <= 620 && innerHeight > innerWidth;
    s.labelScale = this.kind === 'present' ? 1.35 : 1.1;
    box.style.setProperty('--bar', bar + 'px');
    box.style.setProperty('--hk', $('.hk', box).offsetHeight - 12 + 'px');
    s.resize(true);
    const h = s.h,
      top = $('.hk', box).offsetHeight - 14,
      cap = $('.cap', box),
      low = bar + 24 + (this.cap ? cap.offsetHeight + 8 : 0),
      nums = $('.nums', box);
    s.setInset(c ? { top: h * 0.17, bottom: h * 0.27, left: 8, right: 8 } : up ? { top: top + nums.offsetHeight + 6, bottom: low, left: 10, right: 10 } : { top, bottom: low, left: nums.offsetWidth + 24, right: 14 });
    s.home();
  }
  nums() {
    const m = this.app.lab.m;
    $('.nums', this.box).innerHTML = (this.kind === 'creator' ? m.ins.slice(0, 1) : m.ins).map((g) => `<div><span>${H(g.n)}</span><b></b></div>`).join('');
    this.cells = [...this.box.querySelectorAll('.nums b')];
    $('.nums', this.box).append(this.sn);
  }
  say(t) {
    this.line = t;
    const c = $('.cap', this.box);
    c.hidden = !this.cap;
    c.innerHTML = H(t);
  }
  /** the script: question, run A, run B, what changed, why */
  frame({ sim, view }) {
    if (!this.on || this.app.page !== 'lab') return;
    const L = this.app.lab,
      st = L.st,
      m = L.m,
      q = m.p.find((p) => p.k === this.vary);
    const s = st.err ? null : st.state();
    m.ins.slice(0, this.cells.length).forEach((g, k) => {
      const v = s ? g.f(s, st.i) : NaN,
        t = typeof v === 'string' ? v : num(v, g.d) + (g.u ? ' ' + g.u : '');
      if (this.cells[k].__t !== t) this.cells[k].textContent = this.cells[k].__t = t;
    });
    if (this.spin) this.app.stage.controls.turn(view * 0.16, 0);
    if (st.on !== this.wasOn) {
      this.wasOn = st.on;
      this.draw();
    }
    if (!this.auto) return;
    this.w += sim;
    const go = (n) => {
      this.phase = n;
      this.w = 0;
    };
    const res = (i) => `${T(q.n)} ${fv(q, i[q.k])}: ${T(m.out.n)} ${num(m.read(i), m.out.d)} ${m.out.u}`;
    switch (this.phase) {
      case 0:
        if (this.w > 3.2) {
          this.say(inputsText(m, this.A));
          st.t = 0;
          st.play();
          go(1);
        }
        break;
      case 1:
        if (!st.on) {
          this.say(res(this.A));
          go(2);
        }
        break;
      case 2:
        if (this.w > 2.6) {
          st.setInputs(this.Bi);
          this.say([`Now ${q.n[0].toLowerCase()} ${fv(q, this.Bi[q.k])}`, `现在${q.n[1]}变为${fv(q, this.Bi[q.k])}`]);
          go(3);
        }
        break;
      case 3:
        if (this.w > 1.4) {
          st.t = 0;
          st.play();
          go(4);
        }
        break;
      case 4:
        if (!st.on) {
          this.say(res(this.Bi));
          go(5);
        }
        break;
      case 5:
        if (this.w > 2.6) {
          this.say(verdict(m, q.k, this.A, this.Bi, m.read(this.A), m.read(this.Bi)));
          go(6);
        }
        break;
      case 6:
        if (this.w > 3.8) {
          this.say(L.x.why);
          go(7);
        }
        break;
      case 7:
        if (this.w > 6.5) {
          go(8);
          if (this.kind === 'tour') this.move(1);
          else if (this.kind === 'creator') this.scene();
          else {
            this.auto = false;
            this.press('auto', false);
          }
        }
    }
  }
  async move(k) {
    if (this.kind === 'tour') {
      const n = this.n + k;
      if (n >= TOUR.length) {
        store.data.seen.tour = 1;
        store.save();
        toast(H(['That was the tour. Every experiment is yours to change.', '导览结束。每个实验都可以亲自改变。']), 4000);
        return this.stop();
      }
      this.n = Math.max(0, n);
    }
    const id = this.kind === 'tour' ? TOUR[this.n].id : ((this.app.lab.id - 1 + k + 100) % 100) + 1;
    this.phase = 99;
    await this.app.openLab(id, { step: 1 });
    /* the fade changes the experiment a moment later */
    const wait = () => (this.on && this.app.lab.id !== id ? setTimeout(wait, 40) : this.on && this.scene());
    wait();
  }
  press(a, v) {
    $(`[data-c="${a}"]`, this.box)?.setAttribute('aria-pressed', !!v);
  }
  draw() {
    const c = this.app.lab.clk;
    if (!this.box) return;
    $('[data-c="run"]', this.box).innerHTML = icon(c.on ? 'pause' : 'play');
    $('.sp', this.box).textContent = speedLabel(c.speed);
    $('.sp', this.box).setAttribute('aria-label', `${T(['Speed', '速度'])} ${speedLabel(c.speed)}`);
    $('.sn', this.box).innerHTML = H(speedNote(c.pace.kind, c.speed));
  }
  click(e) {
    const c = e.target.closest('[data-c]')?.dataset.c,
      L = this.app.lab,
      k = L.clk;
    if (!c) return;
    if (c === 'x') return this.stop();
    if (c === 'run') {
      if (this.auto) {
        this.auto = false;
        this.press('auto', false);
      }
      k.on ? k.pause() : k.play();
      this.draw();
    }
    if (c === 'prev') this.move(-1);
    if (c === 'nextx') this.move(1);
    if (c === 'sp') {
      const o = k.pace.options;
      k.setSpeed(o[(o.indexOf(k.speed) + o.length - 1) % o.length]);
      this.draw();
    }
    if (c === 'auto') {
      this.auto = !this.auto;
      this.press('auto', this.auto);
      if (this.auto) this.scene();
    }
    if (c === 'xray') {
      L.setXray(!L.xray);
      this.press('xray', L.xray);
      this.stageRoom();
    }
    if (c === 'cam') {
      const v = ['home', 'front', 'iso', 'close', 'top'];
      this.v = ((this.v || 0) + 1) % v.length;
      this.app.stage.look(v[this.v]);
    }
    if (c === 'spin') {
      this.spin = !this.spin;
      this.press('spin', this.spin);
    }
    if (c === 'cap') {
      this.cap = !this.cap;
      this.press('cap', this.cap);
      this.say(this.line);
    }
    if (c === 'photo') this.photo();
  }
  key(e) {
    const k = e.key,
      hit = (c) => $(`[data-c="${c}"]`, this.box)?.click();
    if (k === 'Escape') this.stop();
    else if (k === ' ' && !e.target.closest?.('button')) {
      e.preventDefault();
      hit('run');
    } else if (k === 'ArrowRight' || k === 'PageDown') hit('nextx');
    else if (k === 'ArrowLeft' || k === 'PageUp') hit('prev');
    else if (k === 'x') hit('xray');
    else if (k === 'c') hit('cap');
  }
  tap() {
    this.wake();
  }
  /** buttons fade out so that a screen recording shows only the experiment */
  wake() {
    if (!this.box) return;
    this.box.classList.remove('quiet');
    clearTimeout(this.ht);
    this.ht = setTimeout(() => this.box?.classList.add('quiet'), 3000);
  }
  /** the picture as it is now, with a line underneath that says what it shows */
  async photo() {
    const A = this.app,
      L = A.lab,
      b = await A.stage.photo(2),
      im = await createImageBitmap(b),
      s = Math.max(1, im.width / 900),
      h = Math.round(92 * s),
      c = document.createElement('canvas');
    c.width = im.width;
    c.height = im.height + h;
    const x = c.getContext('2d');
    x.drawImage(im, 0, 0);
    x.fillStyle = '#1b2327';
    x.fillRect(0, im.height, c.width, h);
    x.fillStyle = '#fff';
    x.font = `600 ${28 * s}px system-ui,sans-serif`;
    x.fillText(`${id3(L.id)} ${T(TITLES[L.id])}`, 24 * s, im.height + 38 * s, c.width - 48 * s);
    x.fillStyle = '#b9c7cb';
    x.font = `${21 * s}px system-ui,sans-serif`;
    x.fillText(`${inputsText(L.m, L.st.i)}${L.m.demo ? '' : ' · ' + L.clock(L.st.t)} · Physics Lab 360`, 24 * s, im.height + 70 * s, c.width - 48 * s);
    const out = await new Promise((r) => c.toBlob(r, 'image/png'));
    try {
      await saveFile(`physics-lab-360-${id3(L.id)}.png`, out, 'image/png');
      toast(H(['Picture saved', '图片已保存']), 1600);
    } catch {
      toast(H(['Saving files isn’t possible here. Take a screenshot instead.', '这里无法保存文件，请直接截屏。']), 3600);
    }
  }
}
/** first visit: language, level, and straight to something that moves */
export function welcome(app) {
  const d = store.data,
    draw = () => {
      const s = d.set;
      $('.wel', w.d).innerHTML = `<h2>Physics Lab 360 <small lang="zh-CN">物理实验室</small></h2>${B(['A hundred experiments you can touch. Guess first, then try it.', '一百个可以动手的实验。先猜，再试。'])}<div class="seg" role="group" aria-label="${T(['Language', '语言'])}">${[['en', 'English'], ['zh', '简体中文'], ['both', 'English + 中文']].map(([a, n]) => `<button data-w="lang" data-v="${a}" aria-pressed="${s.lang === a}">${n}</button>`).join('')}</div><p class="sub">${H(['Who is it for?', '适合谁？'])}</p><div class="seg lv" role="group">${Object.keys(LEVELS).map((k) => `<button data-w="level" data-v="${k}" aria-pressed="${s.level === k}">${H(LEVELS[k])}<small>${AGES[k]}</small></button>`).join('')}</div><button class="go" data-w="go" data-first>${H(['Drop two balls', '让两颗球落下'])}</button><button class="ln wide" data-w="tour">${icon('play', 18)} ${H(['Show me ten experiments first', '先看十个实验'])}</button><button class="ln wide" data-close>${H(['Look around', '随便看看'])}</button>`;
    },
    w = sheet('<div class="wel"></div>', {
      cls: 'first',
      label: T(['Welcome', '欢迎']),
      onclose: () => {
        d.seen.intro = 1;
        store.save();
      },
    });
  draw();
  $('[data-w="go"]', w.d).focus({ preventScroll: true });
  w.d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-w]');
    if (!b) return;
    const k = b.dataset.w;
    if (k === 'go') {
      w.close();
      return app.openLab(1, { step: 0 });
    }
    if (k === 'tour') {
      w.close();
      return app.show.start('tour');
    }
    d.set[k] = b.dataset.v;
    store.save();
    app.relabel();
    draw();
  });
}
