/* The app: one loop, one stage, five places. */
import { $, $$, el, icon, toast, sheet } from './ui/dom.js';
import { T, H, B, esc, setLang } from './core/i18n.js';
import * as store from './core/store.js';
import * as audio from './core/audio.js';
import { Loop } from './core/loop.js';
import { Stage } from './core/stage.js';
import { Kit } from './core/kit.js';
import { need, later, WORLD_OF } from './cases/pack.js';
import { TITLES, WORLDS } from './locales/heads.js';
import { Lab, id3 } from './ui/lab.js';
import { Home } from './ui/home.js';
import { pageExplore } from './ui/catalogue.js';
import { pageNotebook } from './ui/notebook.js';
import { pageProgress, pageSettings, pageSources } from './ui/pages.js';
import { Walk } from './ui/walk.js';
import { Show, welcome } from './ui/show.js';
import { report } from './ui/report.js';
import { VERSION } from './version.js';
const NAV = [
  ['home', 'home', ['Home', '首页']],
  ['explore', 'search', ['Explore', '探索']],
  ['lab', 'flask', ['Lab', '实验室']],
  ['notebook', 'book', ['Notebook', '笔记']],
  ['progress', 'star', ['Progress', '进度']],
];
const hashId = () => {
  const n = +(location.hash.match(/^#(?:e|lab-)?(\d{1,3})$/) || [])[1];
  return n >= 1 && n <= 100 ? n : 0;
};
class App {
  constructor() {
    const d = store.load();
    if (!d.set.lang) d.set.lang = /^zh/i.test(navigator.language || '') ? 'zh' : 'both';
    if (d.set.motion === null) d.set.motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.look();
    this.host = el('<div class="stagewrap"></div>');
    this.main = $('#page');
    this.nav();
    this.stage = new Stage(this.host, {
      preset: d.set.preset,
      motion: d.set.motion,
      oninput: (k, v) => this.lab.pull(k, v),
      ongrab: (k, on, moved, g) => this.lab.grabbed(k, on, moved, g),
      ontap: () => this.show.tap?.(),
      ontouch: () => this.lab.touched(),
      onfallback: (w) => this.fell(w),
    });
    if (d.set.focus) this.stage.focus = true;
    this.lab = new Lab(this);
    this.home = new Home(this);
    this.walk = new Walk(this);
    this.show = new Show(this);
    audio.setSound(false);
    this.events();
    this.loop = new Loop((dt) => this.frame(dt));
    this.loop.cap = this.stage.lv.cap || 0;
    const h = hashId();
    if (h) this.openLab(h, { now: 1 });
    else this.go('home');
    document.documentElement.classList.add('ready');
    $('#boot')?.remove();
    this.loop.start();
    if (this.stage.fallback) setTimeout(() => this.fell(this.stage.fallback), 900);
    if (!store.ok) toast(H(['This browser isn’t saving. Use Settings to export your work.', '此浏览器无法保存。请在设置中导出。']), 6000);
    if (!d.seen.intro && !h) welcome(this);
  }
  events() {
    addEventListener('hashchange', () => {
      const n = hashId();
      if (n && n !== this.lab.id) this.openLab(n);
    });
    addEventListener('visibilitychange', () => {
      if (document.hidden) {
        /* the clock waits; nothing is caught up when the learner comes back */
        this.lab.clk?.pause();
        this.lab.redrawTransport();
        audio.stop();
        this.keep();
      } else this.stage.gov?.settle(1500);
    });
    addEventListener('pagehide', () => this.keep());
    addEventListener('keydown', (e) => this.key(e));
    addEventListener('storage', (e) => {
      if (e.key === 'physics-lab-360' && e.newValue) toast(H(['Another tab saved newer work.', '另一个标签页保存了新的进度。']));
    });
    for (const s of ['online', 'offline']) addEventListener(s, () => document.documentElement.classList.toggle('off', !navigator.onLine));
    document.documentElement.classList.toggle('off', navigator.onLine === false);
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => this.look());
    setInterval(() => {
      if (this.page === 'lab' && this.lab.st) this.keep();
    }, 5000);
  }
  keep() {
    if (this.lab?.st) store.data.snap = this.lab.st.snapshot();
    store.save();
  }
  look() {
    const s = store.data.set,
      r = document.documentElement;
    setLang(s.lang);
    const dark = s.theme === 'dark' || (s.theme === 'auto' && (r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches));
    r.classList.toggle('dark', dark);
    r.classList.toggle('hc', !!s.contrast);
    r.classList.toggle('still', !s.motion);
    r.dataset.level = s.level;
    $('meta[name="theme-color"]')?.setAttribute('content', dark ? '#12181b' : '#f4f1ea');
  }
  nav() {
    $('#nav').innerHTML = NAV.map(([k, i, n]) => `<button data-nav="${k}">${icon(i)}<span>${H(n)}</span></button>`).join('');
    $('#nav').setAttribute('aria-label', T(['Main', '主导航']));
    $('#nav').onclick = (e) => {
      const b = e.target.closest('[data-nav]');
      if (b) this.go(b.dataset.nav);
    };
    this.mark();
  }
  mark() {
    const p = { settings: '', sources: '', walk: 'explore' }[this.page] ?? this.page;
    $$('[data-nav]').forEach((b) => (b.dataset.nav === p ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  }
  go(p, o) {
    const was = this.page;
    if (p === 'walk' && this.stage.soft) {
      toast(H(['The walk needs 3D graphics. The same hundred experiments are here.', '漫步需要3D图形。同样的一百个实验都在这里。']));
      p = 'explore';
    }
    if (was === 'lab' && p !== 'lab') this.lab.leave();
    if (was === 'home' && p !== 'home') this.home.leave();
    if (was === 'walk' && p !== 'walk') this.walk.leave();
    if (p === 'lab' && !this.lab.st) return this.openLab(store.data.last || 1, { snap: 1 });
    this.page = p;
    document.documentElement.dataset.page = p;
    this.main.onclick = this.main.oninput = this.main.onchange = null;
    this.main.className = 'p-' + p;
    this.host.remove();
    this.main.scrollTop = 0;
    this.loop?.clear();
    if (p === 'lab') this.lab.mount(this.main);
    else if (p === 'home') this.home.mount(this.main);
    else if (p === 'walk') this.walk.mount(this.main);
    else {
      this.stage.unload();
      ({ explore: pageExplore, notebook: pageNotebook, progress: pageProgress, settings: pageSettings, sources: pageSources })[p](this, this.main, o);
      const n = NAV.find((n) => n[0] === p)?.[2] || (p === 'settings' ? ['Settings', '设置'] : ['Sources', '资料来源']);
      document.title = T(n) + ' · Physics Lab 360';
    }
    this.mark();
    if (p !== 'lab' && hashId()) history.replaceState(null, '', location.pathname + location.search);
  }
  /** opens an experiment; its gallery is fetched first when needed, with a visible state and a way to try again */
  async openLab(id, o = {}) {
    id = Math.min(100, Math.max(1, Math.round(id) || 1));
    const w = WORLD_OF(id),
      turn = (this.turn = (this.turn || 0) + 1);
    let slow = setTimeout(() => this.wait(id), 120);
    try {
      await need(w);
    } catch {
      clearTimeout(slow);
      if (turn !== this.turn) return;
      this.wait(id, 1, o);
      return;
    }
    clearTimeout(slow);
    if (turn !== this.turn) return;
    this.fade(() => {
      this.wait(0);
      if (this.page !== 'lab') this.lab.root = null;
      this.lab.open(id, o);
      if (this.page !== 'lab') this.go('lab');
      later((w % 10) + 1);
    }, o.now);
  }
  report(id) {
    return report(this, id);
  }
  wait(id, bad, o) {
    $('#wait')?.remove();
    if (!id) return;
    const w = WORLD_OF(id),
      b = el(
        `<div id="wait" role="status"><div><b>${H(WORLDS[w])}</b><p>${bad ? H(navigator.onLine === false ? ['This gallery is not on your device yet, and there is no internet.', '此展厅尚未下载，而且现在没有网络。'] : ['This gallery did not load.', '此展厅未能加载。']) : H(['Opening the gallery', '正在打开展厅'])}</p>${bad ? `<div class="row"><button class="go" data-r>${H(['Try again', '重试'])}</button><button class="ln" data-x>${H(['Back', '返回'])}</button></div>` : '<i class="load"></i>'}</div></div>`,
      );
    b.onclick = (e) => {
      if (e.target.closest('[data-r]')) this.openLab(id, o);
      if (e.target.closest('[data-x]')) this.wait(0);
    };
    document.body.append(b);
    if (bad) $('[data-r]', b).focus();
  }
  /** a quarter of a second of fade between experiments; none with reduced motion */
  fade(f, now) {
    if (now || !store.data.set.motion || document.hidden) return f();
    const v = el('<div class="fade"></div>');
    document.body.append(v);
    requestAnimationFrame(() => v.classList.add('in'));
    setTimeout(() => {
      try {
        f();
      } finally {
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            v.classList.remove('in');
            setTimeout(() => v.remove(), 260);
          }),
        );
      }
    }, 130);
  }
  relabel() {
    this.look();
    this.nav();
    if (this.page === 'lab') this.lab.relabel();
    else this.go(this.page);
  }
  frame(dt) {
    try {
      if (this.page === 'lab') this.lab.frame(dt);
      else if (this.page === 'home') this.home.frame(dt);
      else if (this.page === 'walk') this.walk.frame(dt.view);
      if (this.page === 'lab' || this.page === 'home' || this.page === 'walk') {
        /* every drawing page is watched, also while the experiment rests */
        if (dt.sim) this.stage.gov?.sample(dt.sim * 1000);
      }
      this.show.frame(dt);
    } catch (e) {
      if (!this.broke) {
        this.broke = 1;
        console.error(e);
        toast(H(['Something went wrong here. Reset the experiment or pick another one.', '这里出了点问题，请重置或换一个实验。']), 5000);
        setTimeout(() => (this.broke = 0), 4000);
      }
    }
  }
  fell(w) {
    toast(
      H(
        w === 'lost'
          ? ['3D graphics stopped, so the drawing moved to 2D. Your experiment carries on.', '3D图形中断，已改用2D绘制，实验继续。']
          : ['No 3D graphics on this device, so experiments are drawn in 2D.', '此设备没有3D图形，实验改用2D绘制。'],
      ),
      5200,
    );
  }
  key(e) {
    if (e.target.closest?.('input,textarea,select,.veil')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && this.page === 'lab') {
      e.preventDefault();
      return this.lab.undo();
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (this.show.on) return this.show.key(e);
    if (this.page === 'walk') return this.walk.key(e, true);
    if (this.page === 'lab') this.lab.key(e);
  }
  /** pick any experiment by number or name */
  picker() {
    const cur = this.lab.id,
      row = (n) =>
        `<button data-e="${n}" class="${n === cur ? 'cur' : ''}"><img src="pics/${id3(n)}.webp" alt="" loading="lazy" width="64" height="48" onerror="this.remove()"><b>${id3(n)}</b><span>${H(TITLES[n])}</span>${store.done(n) ? icon('check', 18) : store.part(n) ? '<i class="half"></i>' : ''}</button>`,
      list = (f) => {
        const q = f.trim().toLowerCase(),
          hit = (n) => !q || String(n) === String(+q) || id3(n).includes(q) || TITLES[n].join(' ').toLowerCase().includes(q);
        let o = '';
        for (let w = 1; w <= 10; w++) {
          const r = [];
          for (let n = w * 10 - 9; n <= w * 10; n++) if (hit(n)) r.push(row(n));
          if (r.length)
            o += `<details class="wd"${q || w === WORLD_OF(cur) ? ' open' : ''}><summary><b>${String(w).padStart(2, '0')}</b> ${H(WORLDS[w])}<i>${store.doneIn(w)}/10</i></summary><div class="ls">${r.join('')}</div></details>`;
        }
        return o || `<p class="sub">${H(['Nothing found. Try a number from 1 to 100.', '没有找到。试试1到100的数字。'])}</p>`;
      };
    const s = sheet(
      `<header><h2>${H(['Choose an experiment', '选择实验'])}</h2><button class="ib" data-close aria-label="${T(['Close', '关闭'])}">${icon('x')}</button></header><input class="find" data-first type="search" placeholder="${T(['Number or word', '编号或关键词'])}" aria-label="${T(['Search experiments', '搜索实验'])}"><div class="res">${list('')}</div>`,
      { cls: 'tall', label: T(['Choose an experiment', '选择实验']) },
    );
    $('.find', s.d).oninput = (e) => ($('.res', s.d).innerHTML = list(e.target.value));
    s.d.addEventListener('click', (e) => {
      const b = e.target.closest('[data-e]');
      if (b) {
        s.close();
        this.openLab(+b.dataset.e);
      }
    });
    $('.cur', s.d)?.scrollIntoView({ block: 'center' });
  }
  /** new badges, one calm line; a whole gallery gets a small ceremony */
  earned(list, w) {
    if (w)
      return void sheet(
        `<div class="bdg"><div class="medal w${w}">${icon('star', 64)}</div><h2>${H([`${WORLDS[w][0]} complete`, `${WORLDS[w][1]}已完成`])}</h2>${B(['Ten comparisons and ten challenges. The badge is on your Progress page.', '十次比较和十个挑战全部完成。徽章在进度页。'])}<button class="go" data-close data-first>${H(['Keep going', '继续'])}</button></div>`,
        { label: T(['Gallery badge', '展厅徽章']) },
      );
    if (list?.length) toast(`${icon('star', 18)} ${list.map((k) => H(store.BADGES[k])).join(', ')}`, 3800);
  }
}
const boot = () => {
  try {
    window.PL360 = new App();
    window.PL360.store = store;
    window.PL360.version = VERSION;
    window.PL360.Kit = Kit;
  } catch (e) {
    console.error(e);
    const b = $('#boot') || el('<div id="boot"></div>');
    b.innerHTML = `<p>The lab could not start. 实验室无法启动。</p><p><small>${esc(e.message)}</small></p><button onclick="location.reload()">Retry 重试</button> <button onclick="try{localStorage.setItem('pl360-canvas','1')}catch(e){};window.__noGL=1;location.reload()">2D 画布模式</button>`;
    document.body.append(b);
  }
};
try {
  if (localStorage.getItem('pl360-canvas')) window.__noGL = 1;
} catch {}
boot();
