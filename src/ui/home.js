/* Home: something moving to try at once, then where you left off, today's challenge, what fits next, and the ten galleries. */
import { $, icon } from './dom.js';
import { T, H, esc } from '../core/i18n.js';
import * as store from '../core/store.js';
import { Station } from '../core/station.js';
import { MODELS, RIGS, need, WORLD_OF } from '../cases/pack.js';
import { TITLES, WORLDS, MORE, ABOUT } from '../locales/heads.js';
import { id3 } from './lab.js';
import { card, wireCards } from './catalogue.js';
/** these look good from the first second and explain themselves */
const STARS = [51, 42, 1, 21, 38, 60, 32, 87, 16, 29];
const dayNo = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
export const daily = (n = dayNo()) => ((n * 37 + 11) % 100) + 1;
/** what fits next: related to what was just finished, not done yet, not much harder */
export function recommend(k = 6) {
  const d = store.data,
    seen = Object.values(d.cards)
      .filter((c) => c.recs.length)
      .sort((a, b) => b.when - a.when),
    score = new Map(),
    add = (n, s) => {
      if (!store.done(n) && n !== d.last) score.set(n, (score.get(n) || 0) + s);
    };
  seen.slice(0, 6).forEach((c, i) => MORE[c.id].rel.forEach((n, j) => add(n, 9 - i - j)));
  const lv = { discover: 1, investigate: 2, engineer: 3 }[d.set.level];
  for (const n of STARS) add(n, 2.5);
  for (let n = 1; n <= 100; n++) if (MORE[n].hard <= lv) add(n, MORE[n].hard === lv ? 0.6 : 0.3);
  return [...score].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, k).map((q) => q[0]);
}
export class Home {
  constructor(app) {
    this.app = app;
  }
  mount(root) {
    const d = store.data,
      day = daily(),
      star = (this.star = STARS[dayNo() % STARS.length]),
      last = store.used(d.cards[d.last]) || d.snap ? d.last : 0,
      n = store.total(),
      s = store.streak(),
      row = (t, ids) => (ids.length ? `<section class="hrow"><h2>${H(t)}</h2><div class="cards row1">${ids.map((k) => card(k)).join('')}</div></section>` : '');
    this.root = root;
    document.title = T(['Home', '首页']) + ' · Physics Lab 360';
    root.innerHTML = `<div class="home"><header class="bar0"><h1>Physics Lab 360<small lang="zh-CN">物理实验室</small></h1><button class="ib" data-g="search" aria-label="${T(['Search', '搜索'])}">${icon('search')}</button><button class="ib" data-g="settings" aria-label="${T(['Settings', '设置'])}">${icon('gear')}</button></header>
    <section class="hero" data-w="${WORLD_OF(star)}"><div class="slot"></div><div class="cap"><p>${H(MORE[star].ask)}</p><h2>${H(TITLES[star])}</h2><button class="go" data-e="${star}">${icon('play', 20)} ${H(['Try it', '动手试试'])}</button></div></section>
    <div class="pg"><div class="duo">${
      last
        ? `<button class="big" data-g="on"><img src="pics/${id3(last)}.webp" alt="" onerror="this.remove()"><span><small>${H(['Go on with', '继续'])}</small><b>${H(TITLES[last])}</b><i class="mt"><i style="width:${store.part(last) * 100}%"></i></i></span></button>`
        : `<button class="big" data-g="tour"><img src="pics/051.webp" alt="" onerror="this.remove()"><span><small>${H(['New here?', '第一次来？'])}</small><b>${H(['Ten experiments in five minutes', '五分钟看十个实验'])}</b></span></button>`
    }<button class="big amber" data-day="${day}"><img src="pics/${id3(day)}.webp" alt="" onerror="this.remove()"><span><small>${H(['Today’s challenge', '今日挑战'])}</small><b>${H(TITLES[day])}</b>${store.data.cards[day]?.ch?.ok ? `<em>${icon('check', 16)} ${H(['done', '已完成'])}</em>` : ''}</span></button></div>
    <button class="prog" data-g="progress"><b>${n}</b><span>${H(['of 100 finished', '/ 100 已完成'])}</span><i class="mt"><i style="width:${n}%"></i></i>${s > 1 ? `<em>${icon('fire', 18)} ${H([`${s} days in a row`, `连续${s}天`])}</em>` : ''}</button>
    ${row(['Good next steps', '接下来试试'], recommend(6))}${row(['Recently opened', '最近打开'], d.recent.filter((k) => k !== last).slice(0, 6))}
    <section><h2>${H(['Ten galleries', '十个展厅'])}</h2><div class="gals">${WORLDS.slice(1)
      .map((w, k) => `<button data-gal="${k + 1}" data-w="${k + 1}"><img src="pics/${id3([1, 14, 21, 32, 42, 51, 62, 71, 86, 97][k])}.webp" alt="" loading="lazy" onerror="this.remove()"><b>${H(w)}</b><small>${H(ABOUT[k + 1])}</small><i class="mt"><i style="width:${store.doneIn(k + 1) * 10}%"></i></i></button>`)
      .join('')}</div></section><div class="links"><button class="ln" data-g="tour">${icon('play', 18)} ${H(['Guided tour of ten experiments', '十个实验导览'])}</button>${this.app.stage.soft ? '' : `<button class="ln" data-g="walk">${icon('walk', 18)} ${H(['Walk through the museum in 3D', '3D漫步科学馆'])}</button>`}</div></div></div>`;
    root.onclick = (e) => {
      if (wireCards(e, this.app)) return;
      const b = e.target.closest('button');
      if (!b) return;
      const g = b.dataset.g;
      if (b.dataset.day) this.app.openLab(+b.dataset.day, { step: 4 });
      if (b.dataset.gal) this.app.go('explore', { w: +b.dataset.gal });
      if (g === 'search') this.app.go('explore', { find: 1 });
      if (g === 'settings' || g === 'progress' || g === 'walk') this.app.go(g);
      if (g === 'on') this.app.openLab(last, { snap: 1 });
      if (g === 'tour') this.app.show.start('tour');
    };
    this.live(star);
  }
  /** the featured experiment runs by itself; without WebGL it stands still */
  async live(id) {
    const h = $('.hero .slot', this.root),
      s = this.app.stage;
    this.st = null;
    try {
      await need(WORLD_OF(id));
    } catch {
      h.innerHTML = `<img src="pics/${id3(id)}.webp" alt="" onerror="this.remove()">`;
      return;
    }
    if (this.app.page !== 'home' || !h.isConnected) return;
    h.replaceWith(this.app.host);
    this.app.host.hidden = false;
    s.name(`${T(['3D view', '3D画面'])}: ${T(TITLES[id])}`);
    s.setXray(false);
    s.hint = false;
    s.setInset({ top: 10, bottom: 20, left: 6, right: 6 });
    this.st = new Station(MODELS[id]);
    s.load(RIGS[id], this.st, WORLD_OF(id));
    this.rest = 0;
    this.ab = 0;
    this.turn = 0;
    if (store.data.set.motion && !s.soft) this.st.play();
    else this.st.seek(this.st.T * 0.6);
  }
  frame({ sim, view }) {
    const st = this.st;
    if (!st) return;
    st.step(sim);
    if (!st.on && store.data.set.motion && !this.app.stage.soft && (this.rest += sim) > 1.8) {
      const q = st.m.p[0];
      this.rest = 0;
      this.ab = 1 - this.ab;
      if (q.ab) st.setInputs({ [q.k]: q.ab[this.ab] });
      st.t = 0;
      st.play();
    }
    this.app.stage.frame(view);
  }
  leave() {
    this.st = null;
    this.app.stage.unload();
  }
}
