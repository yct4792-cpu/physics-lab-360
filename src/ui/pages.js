/* Progress, settings and sources. */
import { $, icon, toast, sheet } from './dom.js';
import { T, H, B, esc } from '../core/i18n.js';
import * as store from '../core/store.js';
import * as audio from '../core/audio.js';
import { PRESETS } from '../core/governor.js';
import { TITLES, WORLDS } from '../locales/heads.js';
import SRC from '../locales/sources.js';
import CITE from '../locales/cite.js';
import { id3 } from './lab.js';
import { LEVELS, AGES } from './steps.js';
import { exportSheet, importSheet } from './notebook.js';
import { stored, keepAll } from './offline.js';
import { VERSION, DATE } from '../version.js';
const head = (p, back) => `<header class="ph">${back ? `<button class="ib" data-back aria-label="${T(['Back', '返回'])}">${icon('back')}</button>` : ''}<h1>${H(p)}</h1>${back ? '' : `<button class="ib" data-g aria-label="${T(['Settings', '设置'])}">${icon('gear')}</button>`}</header>`;
/* ---------- progress ---------- */
export function pageProgress(app, root) {
  const d = store.data,
    n = store.total(),
    s = store.streak(),
    cs = Object.values(d.cards),
    days = new Set(d.days),
    nx = (() => {
      if (store.used(d.cards[d.last]) && !store.done(d.last)) return d.last;
      for (let i = 1; i <= 100; i++) if (!store.done(i)) return i;
      return 1;
    })(),
    checked = cs.filter((c) => c.pred != null && c.fix != null),
    kept = checked.filter((c) => (c.preds[0]?.p ?? c.pred) === c.fix).length,
    week = Array.from({ length: 28 }, (_, k) => {
      const t = new Date();
      t.setDate(t.getDate() - 27 + k);
      return store.day(t);
    });
  root.innerHTML = `<div class="pg">${head(['Progress', '进度'])}<div class="tot"><b>${n}</b><span>${H(['of 100 experiments finished', '/ 100 个实验已完成'])}</span><div class="mt"><i style="width:${n}%"></i></div></div>
  <div class="facts"><div><b>${s}</b><span>${H(s === 1 ? ['day in a row', '天连续'] : ['days in a row', '天连续'])}</span></div><div><b>${cs.reduce((a, c) => a + c.recs.length, 0)}</b><span>${H(['readings', '个读数'])}</span></div><div><b>${checked.length ? `${kept}/${checked.length}` : '–'}</b><span>${H(['first guesses that held', '初次猜测成立'])}</span></div></div>
  <div class="cal" role="img" aria-label="${T([`Active on ${week.filter((t) => days.has(t)).length} of the last 28 days`, `最近28天中有${week.filter((t) => days.has(t)).length}天做了实验`])}">${week.map((t) => `<i class="${days.has(t) ? 'y' : ''}"></i>`).join('')}</div>
  <button class="go" data-e="${nx}">${H([`Go on with ${id3(nx)} ${TITLES[nx][0]}`, `继续 ${id3(nx)} ${TITLES[nx][1]}`])}</button><p class="sub">${H(['An experiment is finished after an A and B comparison and its challenge.', '完成A、B比较和挑战后，实验才算完成。'])}</p>
  <div class="wds">${WORLDS.slice(1)
    .map((w, k) => {
      const q = store.doneIn(k + 1),
        p = Math.round(Array.from({ length: 10 }, (_, j) => store.part(k * 10 + j + 1)).reduce((a, b) => a + b, 0) * 10);
      return `<section class="w" data-w="${k + 1}"><h2><span class="medal sm w${k + 1}${q === 10 ? '' : ' off'}">${icon('star', 22)}</span>${H(w)}<i>${q}/10</i></h2><div class="mt" role="img" aria-label="${T(['Mastery', '掌握程度'])} ${p}%"><i style="width:${p}%"></i></div><div class="dots">${Array.from({ length: 10 }, (_, j) => {
        const id = k * 10 + j + 1;
        return `<button data-e="${id}" class="${store.done(id) ? 'y' : store.part(id) ? 'h' : ''}" aria-label="${id3(id)} ${esc(T(TITLES[id]))}, ${T(store.done(id) ? ['finished', '已完成'] : store.part(id) ? ['started', '已开始'] : ['not started', '未开始'])}">${id}</button>`;
      }).join('')}</div></section>`;
    })
    .join('')}</div><h2>${H(['Badges', '徽章'])}</h2><ul class="ach">${Object.entries(store.BADGES)
    .map(([k, v]) => `<li class="${d.ach[k] ? 'y' : ''}">${icon('star', 20)}<span>${H(v)}</span>${d.ach[k] ? `<small>${esc(new Date(d.ach[k]).toLocaleDateString())}</small>` : ''}</li>`)
    .join('')}</ul></div>`;
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (b?.dataset.e) app.openLab(+b.dataset.e);
    if (b && 'g' in b.dataset) app.go('settings');
  };
}
/* ---------- settings ---------- */
const LEVEL_NAME = (app) => {
  const s = app.stage;
  if (s.soft) return s.fallback === 'lost' ? ['2D drawing. 3D graphics stopped on this device', '2D绘制。此设备的3D图形已中断'] : s.fallback ? ['2D drawing. This device or browser gives no 3D graphics', '2D绘制。此设备或浏览器不支持3D图形'] : ['2D drawing', '2D绘制'];
  const l = s.lv;
  return [
    `3D (WebGL), ${s.dpr.toFixed(2).replace(/\.?0+$/, '')}× sharpness${l.shadow ? '' : ', no shadows'}${l.ao ? ', soft shading' : ''}`,
    `3D（WebGL），清晰度${s.dpr.toFixed(2).replace(/\.?0+$/, '')}×${l.shadow ? '' : '，无阴影'}${l.ao ? '，柔和明暗' : ''}`,
  ];
};
export function pageSettings(app, root) {
  const s = store.data.set,
    seg = (k, opts, v) => `<div class="seg" role="group">${opts.map(([a, n]) => `<button data-set="${k}" data-v="${a}" aria-pressed="${String(v) === String(a)}">${typeof n === 'string' ? n : H(n)}</button>`).join('')}</div>`,
    row = (n, c, d) => `<div class="st"><h2>${H(n)}</h2>${c}${d ? `<p class="sub">${H(d)}</p>` : ''}</div>`,
    onoff = (k, v, a = ['On', '开'], b = ['Off', '关']) => seg(k, [['true', a], ['false', b]], v);
  root.innerHTML = `<div class="pg set">${head(['Settings', '设置'], 1)}
  ${row(['Language', '语言'], seg('lang', [['en', 'English'], ['zh', '简体中文'], ['both', 'English + 中文']], s.lang))}
  ${row(['Explanations for', '讲解程度'], `<div class="seg lv" role="group">${Object.keys(LEVELS).map((k) => `<button data-set="level" data-v="${k}" aria-pressed="${s.level === k}">${H(LEVELS[k])}<small>${AGES[k]}</small></button>`).join('')}</div>`)}
  ${row(['Theme', '主题'], seg('theme', [['auto', ['Automatic', '自动']], ['light', ['Light', '浅色']], ['dark', ['Dark', '深色']]], s.theme))}
  <div class="st"><h2>${H(['Picture', '画面'])}</h2><div class="pre" role="group">${Object.entries(PRESETS)
    .map(([k, p]) => `<button data-set="preset" data-v="${k}" aria-pressed="${s.preset === k}"><b>${H(p.n)}</b><small>${H(p.d)}</small></button>`)
    .join('')}</div><p class="now" data-now></p></div>
  ${row(['High contrast', '高对比度'], onoff('contrast', s.contrast))}
  ${row(['Motion', '动态效果'], onoff('motion', s.motion, ['Full', '完整'], ['Reduced', '减少']), ['Reduced motion stops camera glides and fades. Experiments still run when you press Run.', '减少动态会关闭镜头滑动和淡入淡出，按“运行”时实验仍会动。'])}
  ${row(['Sound', '声音'], onoff('sound', audio.enabled()), ['Quiet tones in the wave theatre and small clicks. Off each time you open the app.', '波动剧场的轻柔音调和按键声。每次打开应用时默认关闭。'])}
  ${row(['Captions in demonstrations', '演示字幕'], onoff('captions', s.captions !== false))}
  <div class="st"><h2>${H(['Without internet', '离线使用'])}</h2><p class="sub" data-off></p><button class="ln" data-x="keep" hidden>${H(['Keep all ten galleries on this device', '下载全部十个展厅'])}</button></div>
  <div class="st"><h2>${H(['Your saved work', '你的存档'])}</h2><p class="sub">${H(store.ok ? ['Saved only in this browser. No account, nothing is sent anywhere.', '只保存在此浏览器中。无需账号，不会上传。'] : [`This browser refuses to save (${store.reason}). Export before you close the page.`, `此浏览器无法保存（${store.reason}）。关闭前请先导出。`])}</p><div class="row"><button class="ln" data-x="exp">${H(['Export', '导出'])}</button><button class="ln" data-x="imp">${H(['Import', '导入'])}</button><button class="ln bad" data-x="wipe">${H(['Reset everything', '全部重置'])}</button></div></div>
  <div class="st"><h2>${H(['Keyboard', '键盘'])}</h2><p class="sub">${H(['Space runs or pauses. Comma and full stop step one picture. B plays backwards, R replays, N jumps to the next key moment. X is X-ray, G the graph, H the best view. 1 to 5 open the steps. Ctrl Z undoes a change. On the picture, arrow keys turn it.', '空格运行或暂停。逗号和句号逐帧移动。B倒放，R重播，N跳到下一个关键时刻。X透视，G图表，H最佳视角。1到5打开步骤。Ctrl Z撤销。选中画面后，方向键可旋转。'])}</p></div>
  <div class="st"><h2>${H(['About', '关于'])}</h2>${B([`Physics Lab 360, version ${VERSION}, ${DATE}. Part of Knowledge 360. All shapes are modelled in code and are not photographs. In the X-ray view the legend says which arrows are calculated and which are only illustrations.`, `物理实验室 360，版本${VERSION}，${DATE}。属于“知识360”。所有模型均由程序绘制，不是照片。透视图例会说明哪些箭头是计算值，哪些只是示意。`])}<div class="row"><button class="ln" data-x="src">${H(['Sources for all 100', '100个实验的资料来源'])}</button><button class="ln" data-x="lic">${H(['Licences', '许可'])}</button><claude-share></claude-share></div></div></div>`;
  const now = () => ($('[data-now]', root) ? ($('[data-now]', root).innerHTML = `${H(['Running now', '当前实际'])}: <b>${H(LEVEL_NAME(app))}</b>`) : 0);
  now();
  stored().then((g) => {
    const p = $('[data-off]', root);
    if (!p) return;
    p.innerHTML = H(g === null ? ['This copy can’t be kept for offline use here. The web version can.', '此版本无法离线保存，网页版可以。'] : g.size === 10 ? ['All ten galleries work without internet.', '十个展厅都可离线使用。'] : [`${g.size} of 10 galleries work without internet. The others are kept when you open them.`, `10个展厅中有${g.size}个可离线使用，其余的打开后会自动保存。`]);
    $('[data-x="keep"]', root).hidden = !g || g.size === 10;
  });
  root.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if ('back' in d) return app.go(app.lab.st ? 'lab' : 'home');
    if (d.set) {
      const v = d.v === 'true' ? true : d.v === 'false' ? false : d.v;
      if (d.set === 'sound') {
        audio.setSound(v);
        if (v) audio.tick(660, 0.12);
      } else {
        s[d.set] = v;
        store.save();
      }
      if (d.set === 'preset') {
        try {
          localStorage.removeItem('pl360-canvas');
        } catch {}
        window.__noGL = 0;
        app.stage.setPreset(v);
        app.loop.cap = app.stage.lv.cap || 0;
      }
      if (d.set === 'motion') app.stage.o.motion = v;
      const y = root.scrollTop;
      app.look();
      app.nav();
      pageSettings(app, root);
      root.scrollTop = y;
      $(`[data-set="${d.set}"][data-v="${d.v}"]`, root)?.focus({ preventScroll: true });
      return;
    }
    if (d.x === 'src') return app.go('sources');
    if (d.x === 'exp') return exportSheet();
    if (d.x === 'imp') return importSheet(app);
    if (d.x === 'keep') {
      b.disabled = true;
      try {
        await keepAll((n, of) => (b.textContent = `${n}/${of}`));
        toast(H(['Everything is on this device now.', '全部内容已保存在此设备。']));
      } catch {
        toast(H(['The download stopped. Try again with a good connection.', '下载中断，请在网络良好时重试。']));
      }
      return pageSettings(app, root);
    }
    if (d.x === 'lic')
      return sheet(
        `<header><h2>${H(['Licences', '许可'])}</h2><button class="ib" data-close aria-label="${T(['Close', '关闭'])}">${icon('x')}</button></header><pre class="lic">${esc(window.LICENCES || '')}</pre>`,
        { cls: 'tall', label: 'Licences' },
      );
    if (d.x === 'wipe') {
      const w = sheet(
        `<h2>${H(['Delete all readings, notes and badges?', '删除所有读数、笔记和徽章？'])}</h2>${B(['This can’t be undone. Export first if you want a copy.', '无法撤销。需要副本请先导出。'])}<div class="row"><button class="ln" data-close data-first>${H(['Keep them', '保留'])}</button><button class="go bad" data-yes>${H(['Delete all', '全部删除'])}</button></div>`,
        { label: T(['Reset', '重置']) },
      );
      $('[data-yes]', w.d).onclick = () => {
        store.wipe();
        w.close();
        app.lab.st?.reset();
        toast(H(['Everything was reset.', '已全部重置。']));
        pageSettings(app, root);
      };
    }
  };
}
/* ---------- sources ---------- */
export function pageSources(app, root) {
  root.innerHTML = `<div class="pg">${head(['Sources', '资料来源'], 1)}<p class="sub">${H(['The book or page checked for each experiment, and what it says. Explanations here are original. These pages were opened on 30 December 2026. Links need the internet.', '每个实验核对过的书页及其内容。这里的讲解均为原创。以上页面于2026年12月30日查阅。链接需要联网。'])}</p><ol class="srcs">${Object.keys(TITLES)
    .map(
      (n) =>
        `<li value="${n}"><b>${H(TITLES[n])}</b>${CITE[n]
          .map((k) => {
            const q = SRC[k];
            return `<span><a href="${q.u}" target="_blank" rel="noopener">${esc(q.t)}</a> <small>${esc(q.by)}. ${esc(q.say)}${q.part ? ' ' + H(['(supports the idea, not the exact formula)', '（支持概念，未给出公式）']) : ''}</small></span>`;
          })
          .join('')}</li>`,
    )
    .join('')}</ol></div>`;
  root.onclick = (e) => {
    if (e.target.closest('[data-back]')) app.go('settings');
  };
}
