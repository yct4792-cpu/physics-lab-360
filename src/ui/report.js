/* A report on paper: one experiment, from question to conclusion, printed or saved as PDF by the browser. */
import { el, toast } from './dom.js';
import { H, B, num, esc } from '../core/i18n.js';
import * as store from '../core/store.js';
import { MODELS, TEXT, need, WORLD_OF } from '../cases/pack.js';
import { TITLES, WORLDS, MORE } from '../locales/heads.js';
import { id3, inputsText, whole } from './lab.js';
import { charts, verdict } from './steps.js';
import { moment } from './notebook.js';
import { VERSION } from '../version.js';
export async function report(app, id) {
  try {
    await need(WORLD_OF(id));
  } catch {
    return toast(H(['This gallery did not load, so there is no report yet.', '此展厅未能加载，暂时无法生成报告。']));
  }
  const c = store.card(id),
    m = MODELS[id],
    x = TEXT[id],
    ans = (k) => H([x.o[k][1], x.o[k][2]]),
    sec = (n, v) => `<section><h2>${H(n)}</h2>${v}</section>`,
    a = c.recs.at(-1),
    now = app.page === 'lab' && app.lab.id === id ? app.lab.st.i : a ? whole(m, a.i) : whole(m, {}),
    f = c.cmps.at(-1),
    pic = app.page === 'lab' && app.lab.id === id ? await app.stage.photo(2).then((b) => URL.createObjectURL(b)).catch(() => null) : null;
  document.querySelector('.report')?.remove();
  const p = el(`<div class="report" data-id="${id}"><header><p>Physics Lab 360 · 物理实验室 360</p><h1>${id3(id)} ${H(TITLES[id])}</h1><p>${H(WORLDS[WORLD_OF(id)])} · ${esc(new Date().toLocaleDateString())}</p></header>
    <img class="shot" src="${pic || `pics/${id3(id)}.webp`}" alt="">
    ${sec(['Objective', '实验目的'], B(x.q) + B(MORE[id].ask))}
    ${sec(['Set-up', '实验设置'], `<p>${esc(inputsText(m, now))}</p>`)}
    ${sec(['Prediction', '预测'], c.pred == null ? `<p>${H(['None written down.', '没有记录。'])}</p>` : `<p>${ans(c.pred)}</p>`)}
    ${sec(['Procedure', '实验步骤'], B(x.cue))}
    ${sec(['Measurements', '测量数据'], c.recs.length ? `<table><thead><tr><th>#</th><th>${H(['Settings', '设置'])}</th><th>${H(m.out.n)} (${esc(m.out.u)})</th></tr></thead><tbody>${c.recs.map((r, k) => `<tr><td>${k + 1}</td><td>${esc(inputsText(m, whole(m, r.i)))}</td><td>${num(r.r, m.out.d)}</td></tr>`).join('')}</tbody></table>` : `<p>${H(['No readings yet.', '还没有读数。'])}</p>`)}
    ${c.snaps.length && !m.demo ? sec(['Saved moments', '保存的时刻'], `<ul>${c.snaps.map((s) => { const i = whole(m, s.i), q = m.at(s.t, i); return `<li>${esc(moment(m, s.t))}: ${m.ins.map((g) => { const v = g.f(q, i); return `${H(g.n)} ${typeof v === 'string' ? esc(v) : num(v, g.d) + ' ' + esc(g.u || '')}`; }).join(', ')}</li>`; }).join('')}</ul>`) : ''}
    ${c.recs.length ? sec(['Graphs', '图表'], charts(m, c.recs, { curve: 1 })) : ''}
    ${sec(['Result', '结果'], f ? B(verdict(m, f.k, whole(m, f.a), whole(m, f.b), f.ra, f.rb)) : a ? `<p>${H(m.out.n)}: ${num(a.r, m.out.d)} ${esc(m.out.u)}</p>` : `<p>${H(['Run the experiment and record a reading first.', '请先运行实验并记录读数。'])}</p>`)}
    ${sec(['Conclusion', '结论'], `${c.note ? `<p class="mine">${esc(c.note)}</p>` : ''}${B(x.why)}`)}
    ${sec(['Limits of the model', '模型的限制'], B(x.lim))}
    <footer>${H([`Values are calculated by the model in Physics Lab 360, version ${VERSION}. They are not measurements of a real apparatus.`, `数值由物理实验室360第${VERSION}版的模型计算得出，并非真实装置的测量结果。`])}</footer></div>`);
  document.body.append(p);
  await Promise.race([Promise.all([...p.querySelectorAll('img')].map((i) => i.decode?.().catch(() => i.remove()))), new Promise((r) => setTimeout(r, 1500))]);
  const off = () => {
    p.remove();
    if (pic) URL.revokeObjectURL(pic);
    removeEventListener('afterprint', off);
  };
  addEventListener('afterprint', off);
  if (window.claude) toast(H(['Printing works in the web version of the app.', '请在网页版中打印。']));
  window.print();
}
