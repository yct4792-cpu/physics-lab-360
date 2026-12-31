/* Explore: every experiment as a card with a picture and a name. */
import { $, $$, icon } from './dom.js';
import { T, H, esc } from '../core/i18n.js';
import * as store from '../core/store.js';
import { TITLES, WORLDS, MORE, LEVEL } from '../locales/heads.js';
import { WORLD_OF } from '../cases/pack.js';
import { id3 } from './lab.js';
import { stored } from './offline.js';
/** one card; the same everywhere */
export function card(n) {
  const m = MORE[n],
    p = store.part(n),
    f = store.data.fav.includes(n);
  return `<article class="card1" data-w="${WORLD_OF(n)}"><button class="open" data-e="${n}"><span class="im"><img src="pics/${id3(n)}.webp" alt="" loading="lazy" decoding="async" width="320" height="240" onerror="this.remove()">${p === 1 ? `<i class="ok">${icon('check', 18)}</i>` : ''}</span><span class="tx"><small>${id3(n)} · ${H(WORLDS[WORLD_OF(n)])}</small><b>${H(TITLES[n])}</b><span class="mt2"><i class="lv${m.hard}">${H(LEVEL[m.hard])}</i><i>${H([`${m.min} min`, `${m.min}分钟`])}</i></span><i class="mt" role="img" aria-label="${T([`${Math.round(p * 100)}% done`, `已完成${Math.round(p * 100)}%`])}"><i style="width:${p * 100}%"></i></i></span></button><button class="ib fav" data-fav="${n}" aria-pressed="${f}" aria-label="${T(['Favourite', '收藏'])} ${esc(T(TITLES[n]))}">${icon('heart', 20)}</button></article>`;
}
export function wireCards(e, app) {
  const f = e.target.closest('[data-fav]');
  if (f) {
    f.setAttribute('aria-pressed', store.fav(+f.dataset.fav));
    return true;
  }
  const b = e.target.closest('[data-e]');
  if (b) app.openLab(+b.dataset.e);
  return !!b;
}
const S = { w: 0, hard: 0, st: 'all', q: '' };
const STATE = [
  ['all', ['All', '全部']],
  ['new', ['Not started', '未开始']],
  ['on', ['Started', '进行中']],
  ['done', ['Finished', '已完成']],
  ['fav', ['Favourites', '收藏']],
];
function hits() {
  const q = S.q.trim().toLowerCase(),
    out = [];
  for (let n = 1; n <= 100; n++) {
    if (S.w && WORLD_OF(n) !== S.w) continue;
    if (S.hard && MORE[n].hard !== S.hard) continue;
    const p = store.part(n);
    if (S.st === 'new' && p > 0) continue;
    if (S.st === 'on' && (p === 0 || p === 1)) continue;
    if (S.st === 'done' && p < 1) continue;
    if (S.st === 'fav' && !store.data.fav.includes(n)) continue;
    if (q) {
      const hay = [id3(n), ...TITLES[n], ...MORE[n].ask, ...MORE[n].use, ...WORLDS[WORLD_OF(n)]].join(' ').toLowerCase();
      if (String(n) !== String(+q) && !q.split(/\s+/).every((k) => hay.includes(k))) continue;
    }
    out.push(n);
  }
  return out;
}
export function pageExplore(app, root, o) {
  if (o?.w) Object.assign(S, { w: o.w, hard: 0, st: 'all', q: '' });
  if (o?.find) Object.assign(S, { w: 0, hard: 0, st: 'all', q: '' });
  const chip = (k, v, n, on) => `<button data-f="${k}" data-v="${v}" aria-pressed="${on}">${n}</button>`;
  root.innerHTML = `<div class="pg cat"><header class="ph"><h1>${H(['Explore', '探索'])}</h1><button class="ib" data-g aria-label="${T(['Settings', '设置'])}">${icon('gear')}</button></header>
  <div class="find0">${icon('search', 20)}<input class="find" type="search" value="${esc(S.q)}" placeholder="${T(['Search 100 experiments', '搜索100个实验'])}" aria-label="${T(['Search experiments', '搜索实验'])}"></div>
  ${app.stage.soft ? '' : `<button class="wide1" data-walk>${icon('walk')}<span><b>${H(['Walk through the museum in 3D', '3D漫步科学馆'])}</b><small>${H(['Ten rooms, a hundred experiments on their stands', '十个房间，一百个展台'])}</small></span></button>`}
  <div class="chips" role="group" aria-label="${T(['Gallery', '展厅'])}">${chip('w', 0, H(['All galleries', '全部展厅']), S.w === 0)}${WORLDS.slice(1).map((w, k) => chip('w', k + 1, `<i data-w="${k + 1}"></i>${H(w)}`, S.w === k + 1)).join('')}</div>
  <div class="chips two2"><span role="group" aria-label="${T(['State', '状态'])}">${STATE.map(([k, n]) => chip('st', k, H(n), S.st === k)).join('')}</span><span role="group" aria-label="${T(['Difficulty', '难度'])}">${LEVEL.slice(1).map((n, k) => chip('hard', k + 1, H(n), S.hard === k + 1)).join('')}</span></div>
  <p class="sub cnt" role="status"></p><div class="list"></div></div>`;
  const list = () => {
    const h = hits();
    $('.cnt', root).innerHTML = H([`${h.length} ${h.length === 1 ? 'experiment' : 'experiments'}`, `${h.length}个实验`]);
    let out = '';
    for (let w = 1; w <= 10; w++) {
      const r = h.filter((n) => WORLD_OF(n) === w);
      if (r.length)
        out += `<section data-sec="${w}"><h2><i data-w="${w}"></i>${H(WORLDS[w])}<span class="dl" data-dl="${w}"></span><small>${store.doneIn(w)}/10</small></h2><div class="cards">${r.map(card).join('')}</div></section>`;
    }
    $('.list', root).innerHTML = out || `<p class="empty">${H(['Nothing matches. Try another word or clear the filters.', '没有符合的实验。换个词，或清除筛选。'])}</p>`;
    stored().then((got) =>
      $$('[data-dl]', root).forEach((s) => {
        const on = got?.has(+s.dataset.dl);
        s.innerHTML = got ? (on ? icon('tick2', 18) : icon('cloud', 18)) : '';
        s.title = T(on ? ['Works without internet', '可离线使用'] : ['Needs internet the first time', '首次使用需要联网']);
        s.classList.toggle('on', !!on);
      }),
    );
  };
  list();
  $('.find', root).oninput = (e) => {
    S.q = e.target.value;
    list();
  };
  if (o?.find) $('.find', root).focus();
  root.onclick = (e) => {
    if (wireCards(e, app)) return;
    if (e.target.closest('[data-walk]')) return app.go('walk');
    if (e.target.closest('[data-g]')) return app.go('settings');
    const b = e.target.closest('[data-f]');
    if (!b) return;
    const k = b.dataset.f,
      v = k === 'st' ? b.dataset.v : +b.dataset.v;
    S[k] = k === 'hard' && S.hard === v ? 0 : v;
    $$(`[data-f="${k}"]`, root).forEach((x) => x.setAttribute('aria-pressed', String(S[k]) === x.dataset.v));
    list();
  };
  $('.chips [aria-pressed="true"]', root)?.scrollIntoView({ inline: 'center', block: 'nearest' });
}
