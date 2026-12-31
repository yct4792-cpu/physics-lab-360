/* Notebook: everything recorded, kept with its settings. */
import { $, $$, icon, toast, sheet, saveFile } from './dom.js';
import { T, H, B, num, esc } from '../core/i18n.js';
import * as store from '../core/store.js';
import { MODELS, TEXT, need, WORLD_OF } from '../cases/pack.js';
import { TITLES } from '../locales/heads.js';
import { id3, inputsText, whole } from './lab.js';
import { charts, verdict } from './steps.js';
const when = (t) => new Date(t).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
/** a time inside a run, in the unit of that experiment */
export const moment = (m, t) => {
  const u = m.time || ['s', 1];
  return m.demo ? '' : `${num(t / u[1], 3)} ${u[0]}`;
};
export function pageNotebook(app, root) {
  const cs = Object.values(store.data.cards)
    .filter(store.used)
    .sort((a, b) => b.when - a.when);
  root.innerHTML = `<div class="pg nbk"><header class="ph"><h1>${H(['Notebook', '笔记'])}</h1><button class="ib" data-g aria-label="${T(['Settings', '设置'])}">${icon('gear')}</button></header>${
    cs.length
      ? `<p class="sub">${H([`${cs.length} ${cs.length === 1 ? 'experiment' : 'experiments'}, newest first. Kept only on this device.`, `${cs.length}个实验，最新在前。只保存在此设备。`])}</p>` +
        cs
          .map(
            (c) =>
              `<details class="note1" data-id="${c.id}" data-w="${WORLD_OF(c.id)}"><summary><img src="pics/${id3(c.id)}.webp" alt="" width="84" height="63" loading="lazy" onerror="this.remove()"><span><small>${id3(c.id)} · ${esc(when(c.when))}</small><b>${H(TITLES[c.id])}</b><small>${H([`${c.recs.length} ${c.recs.length === 1 ? 'reading' : 'readings'}`, `${c.recs.length}个读数`])}</small></span>${store.done(c.id) ? icon('check') : ''}</summary><div class="nbody"></div></details>`,
          )
          .join('')
      : `<div class="empty">${B(['Record a reading in the lab and it will be kept here with its settings, graph and your own words.', '在实验室记录一个读数，它会连同设置、图表和你的话保存在这里。'])}<button class="go" data-lab>${H(['Go to the lab', '去实验室'])}</button></div>`
  }<div class="row end"><button class="ln" data-x="exp">${H(['Export', '导出'])}</button><button class="ln" data-x="imp">${H(['Import', '导入'])}</button></div></div>`;
  $$('details.note1', root).forEach((d) =>
    d.addEventListener('toggle', async () => {
      const b = $('.nbody', d);
      if (!d.open || b.innerHTML) return;
      const id = +d.dataset.id;
      b.innerHTML = '<i class="load"></i>';
      try {
        await need(WORLD_OF(id));
        b.innerHTML = body(id);
      } catch {
        b.innerHTML = `<p class="warn">${H(['This gallery is not on your device, and it did not load. Your readings are safe.', '此展厅尚未下载，且未能加载。你的读数没有丢失。'])}</p>`;
      }
    }),
  );
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if ('lab' in d) app.go('lab');
    if ('g' in d) app.go('settings');
    if (d.open) app.openLab(+d.open);
    if (d.print) app.report(+d.print);
    if (d.x === 'exp') exportSheet();
    if (d.x === 'imp') importSheet(app);
    if (d.snap) {
      const [id, k] = d.snap.split('.').map(Number),
        s = store.data.cards[id].snaps[k];
      app.openLab(id, { step: 1, i: s.i }).then(() => setTimeout(() => app.lab.jump?.({ t: s.t, n: ['Saved moment', '保存的时刻'] }), store.data.set.motion ? 420 : 30));
    }
    if (d.rm) {
      if (d.sure) {
        delete store.data.cards[d.rm];
        store.save();
        pageNotebook(app, root);
      } else {
        d.sure = 1;
        b.innerHTML = H(['Tap again to delete', '再点一次删除']);
      }
    }
  };
}
function body(id) {
  const c = store.data.cards[id],
    m = MODELS[id],
    x = TEXT[id],
    q = (n, v) => `<dt>${H(n)}</dt><dd>${v}</dd>`,
    ans = (k) => H([x.o[k][1], x.o[k][2]]);
  return `<dl>${q(['Question', '问题'], H(x.q))}${c.pred != null ? q(['My guess', '我的猜测'], c.preds.length > 1 ? c.preds.map((p) => ans(p.p)).join(' → ') : ans(c.pred)) : ''}${c.fix != null ? q(['After the evidence', '看过证据后'], ans(c.fix)) : ''}${
    c.recs.length ? q(['Readings', '读数'], `<ol>${c.recs.map((r) => `<li>${esc(inputsText(m, whole(m, r.i)))}: <b>${num(r.r, m.out.d)} ${esc(m.out.u)}</b></li>`).join('')}</ol>`) : ''
  }${c.cmps.length ? q(['Comparisons', '比较'], `<ul>${c.cmps.map((v) => `<li>${H(verdict(m, v.k, whole(m, v.a), whole(m, v.b), v.ra, v.rb))}</li>`).join('')}</ul>`) : ''}${
    c.snaps.length ? q(['Saved moments', '保存的时刻'], `<div class="gl">${c.snaps.map((s, k) => `<button data-snap="${id}.${k}">${esc(moment(m, s.t) || inputsText(m, whole(m, s.i)))}</button>`).join('')}</div>`) : ''
  }${c.ch ? q(['Challenge', '挑战'], `${H(x.ch.q)} ${num(c.ch.r, m.out.d)} ${esc(m.out.u)} ${c.ch.ok ? icon('check', 16) : ''}`) : ''}${q(['Takeaway', '收获'], c.note ? esc(c.note) : H(x.why))}</dl>${
    c.recs.length ? charts(m, c.recs, { curve: 1 }) : ''
  }<div class="row"><button class="go" data-open="${id}">${H(['Open', '打开'])}</button><button class="ln" data-print="${id}">${icon('print', 18)} ${H(['Print', '打印'])}</button><button class="ln" data-rm="${id}">${H(['Delete', '删除'])}</button></div>`;
}
export function exportSheet() {
  const txt = store.exportText(),
    w = sheet(
      `<header><h2>${H(['Export', '导出'])}</h2><button class="ib" data-close aria-label="${T(['Close', '关闭'])}">${icon('x')}</button></header><textarea class="io" readonly rows="8" aria-label="JSON">${esc(txt)}</textarea><div class="row"><button class="go" data-dl data-first>${H(['Save as file', '保存为文件'])}</button><button class="ln" data-cp>${H(['Copy', '复制'])}</button></div>`,
      { label: T(['Export', '导出']) },
    );
  $('[data-cp]', w.d).onclick = async () => {
    try {
      await navigator.clipboard.writeText(txt);
      toast(H(['Copied', '已复制']));
    } catch {
      $('.io', w.d).select();
      toast(H(['Select and copy the text.', '请选择并复制文字。']));
    }
  };
  $('[data-dl]', w.d).onclick = () => saveFile('physics-lab-360-notebook.json', txt, 'application/json').catch(() => toast(H(['Copy the text instead.', '请改用复制。'])));
}
export function importSheet(app) {
  const w = sheet(
    `<header><h2>${H(['Import', '导入'])}</h2><button class="ib" data-close aria-label="${T(['Close', '关闭'])}">${icon('x')}</button></header>${B(['Choose an exported file or paste its text. It replaces the work saved here. Files from version 1 work too.', '选择导出的文件或粘贴文字。它会替换这里的存档，第1版的文件也可以用。'])}<input type="file" accept=".json,application/json" aria-label="JSON"><textarea class="io" rows="6" aria-label="JSON"></textarea><button class="go" data-ok>${H(['Replace my saved work', '替换存档'])}</button>`,
    { label: T(['Import', '导入']) },
  );
  $('input[type=file]', w.d).onchange = async (e) => {
    const f = e.target.files[0];
    if (f) $('.io', w.d).value = await f.text();
  };
  $('[data-ok]', w.d).onclick = () => {
    try {
      const n = store.importText($('.io', w.d).value);
      w.close();
      app.relabel();
      toast(H([`Imported ${n} cards`, `已导入${n}张卡片`]));
    } catch {
      toast(H(['That is not a Physics Lab 360 file.', '这不是物理实验室360的文件。']));
    }
  };
}
