/* The five steps of an experiment: predict, test, compare, explain, challenge. */
import { $, icon, pic, toast, sheet } from './dom.js';
import { T, H, B, num, esc } from '../core/i18n.js';
import * as store from '../core/store.js';
import { plot, trace } from '../core/plot.js';
import { Station } from '../core/station.js';
import { TITLES, MORE } from '../locales/heads.js';
import GL from '../locales/glossary.js';
import SRC from '../locales/sources.js';
import { q$, fv, id3, whole } from './lab.js';
export const LEVELS = { discover: ['Junior Scientist', '小小科学家'], investigate: ['Young Engineer', '少年工程师'], engineer: ['Advanced Lab', '高级实验室'] },
  AGES = { discover: '6–9', investigate: '10–14', engineer: '15+' };
export const draw = (L, n) => [predict, test, compare, explain, challenge][n](L);
/** how close counts for a challenge */
export const tol = (L, ch) => Math.max(Math.abs(ch.to) * (ch.tol || 0.02), 0.6 * 10 ** -L.m.out.d);
/* ---------- 1 predict ---------- */
function predict(L) {
  const c = store.data.cards[L.id],
    x = L.x,
    p = c?.pred;
  return `<p class="life">${icon('pin', 16)} ${H(MORE[L.id].ask)}</p><h2>${H(x.q)}</h2><div class="opts">${x.o.map((o, i) => `<button data-pred="${i}" aria-pressed="${p === i}">${pic(o[0])}<span>${H([o[1], o[2]])}</span></button>`).join('')}</div><p class="sub">${H(['Just a guess. You can change your mind after the experiment.', '先猜一猜。做完实验后可以改主意。'])}</p>${p != null ? `<button class="go" data-go="1">${H(['Test it', '动手测一测'])}</button>` : ''}`;
}
/* ---------- controls ---------- */
export function ctl(L, q, o = {}) {
  const st = o.who === 'b' ? L.B : L.st,
    v = st.i[q.k],
    w = o.who ? ` data-who="${o.who}"` : '',
    id = `in-${o.who || ''}${q.k}`,
    off = o.lock ? ' disabled' : '',
    name = o.who ? `<b class="tag c${o.who}">${o.who.toUpperCase()}</b> ${H(q.n)}` : H(q.n);
  if (q.opts) return `<fieldset class="ct"><legend>${name}</legend><div class="seg">${q.opts.map((t, i) => `<button data-o="${q.k}" data-v="${i}"${w} aria-pressed="${v === i}"${off}>${H(t)}</button>`).join('')}</div></fieldset>`;
  const who = o.who ? ' ' + o.who.toUpperCase() : '';
  return `<div class="ct${o.who ? ' w' + o.who : ''}" data-q="${q.k}"><label for="${id}">${name}</label><span class="nb"><button data-d="${q.k}" data-s="-1"${w} aria-label="${T(['Less', '减少'])} ${T(q.n)}${who}"${off}>−</button><input id="${id}" data-n="${q.k}"${w} type="text" inputmode="decimal" autocomplete="off" value="${+v.toFixed(5)}"${off}><i>${esc(q.u)}</i><button data-d="${q.k}" data-s="1"${w} aria-label="${T(['More', '增加'])} ${T(q.n)}${who}"${off}>+</button></span><input type="range" data-k="${q.k}"${w} min="${q.min}" max="${q.max}" step="${q.step}" value="${v}" aria-label="${T(q.n)}${who}"${off}></div>`;
}
const readout = (L) => `<div class="rd" aria-live="polite"><span>${H(L.m.out.n)}</span><b id="rdv">–</b><button class="rec" data-a="rec" disabled>${H(['Record', '记录'])}</button></div>`;
function presets(L) {
  const q = q$(L.m),
    i = L.st.i;
  return `<div class="ab" role="group" aria-label="${T(['Ready-made settings', '预设'])}">${q.ab.map((v, k) => `<button data-ab="${k}" aria-pressed="${i[q.k] === v && L.std()}"><b>${'AB'[k]}</b> ${esc(fv(q, v))}</button>`).join('')}</div>`;
}
function recs(L) {
  const c = L.card,
    m = L.m,
    q = q$(m);
  if (!c.recs.length) return '';
  return `<div class="tw"><table><caption>${H(['Your readings', '你的读数'])}</caption><thead><tr><th>#</th><th>${H(q.n)}</th><th>${H(m.out.n)}</th><th></th></tr></thead><tbody>${c.recs
    .map((r, i) => {
      const ex = m.p.slice(1).filter((p) => !p.view && r.i[p.k] !== undefined && r.i[p.k] !== p.v);
      return `<tr><td>${i + 1}</td><td>${esc(fv(q, r.i[q.k]))}${ex.length ? `<small>${ex.map((p) => `${H(p.n)} ${esc(fv(p, r.i[p.k]))}`).join(', ')}</small>` : ''}</td><td>${num(r.r, m.out.d)} ${esc(m.out.u)}</td><td><button class="ib sm" data-del="${i}" aria-label="${T(['Delete reading', '删除读数'])} ${i + 1}">${icon('x', 16)}</button></td></tr>`;
    })
    .join('')}</tbody></table></div>`;
}
/* ---------- 2 test ---------- */
function test(L) {
  const m = L.m,
    c = L.card,
    lv = L.lv(),
    more = m.p.slice(1),
    open = !L.std() || lv === 'engineer';
  return `<div class="cue">${B(L.x.cue)}</div>${presets(L)}${readout(L)}${ctl(L, q$(m))}${
    more.length ? `<details class="ex"${open ? ' open' : ''}><summary>${H(['Change something else', '再改变别的'])}</summary>${more.map((q) => ctl(L, q)).join('')}<button class="ln" data-a="std">${H(['Back to standard settings', '恢复标准设置'])}</button></details>` : ''
  }<div class="row tools"><button class="ln" data-a="undo"${L.hist.length ? '' : ' disabled'}>${icon('undo', 18)} ${H(['Undo', '撤销'])}</button><button class="ln" data-a="reset">${H(['Reset', '重置'])}</button><button class="ln" data-a="other">${H(['Try something different', '换个玩法'])}</button></div>${recs(L)}${c.recs.length ? `<button class="go" data-go="2">${H(['Compare A and B', '比较A和B'])}</button>` : ''}<button class="ln wide" data-go="3">${H(['Why does this happen?', '为什么会这样？'])}</button><details class="hint"><summary>${H(['Hint', '提示'])}</summary>${B(L.x.hint)}</details>${
    lv === 'discover' ? '' : `<details class="hint"><summary>${H(['Saved setups', '保存的设置'])}</summary>${c.conf.map((q, k) => `<button class="ln wide" data-conf="${k}">${esc(m.p.filter((p) => !p.view).map((p) => fv(p, whole(m, q.i)[p.k])).join(' · '))}</button>`).join('')}<button class="ln" data-a="saveconf">${H(['Save this setup', '保存当前设置'])}</button></details>`
  }`;
}
/** changes one thing that has not been tried, and says what to look for */
export function tryOther(L) {
  const m = L.m,
    st = L.st,
    list = [];
  for (const q of m.p) {
    if (q.view) continue;
    const vals = q.opts ? q.opts.map((_, i) => i) : [q.min, q.max, ...(q.ab || []), +(q.min + (q.max - q.min) / 3).toFixed(4)];
    for (const v of vals) if (v !== st.i[q.k]) list.push([q, v]);
  }
  L.nt = ((L.nt ?? -1) + 1 + Math.floor(Math.random() * 2)) % list.length;
  for (let k = 0; k < list.length; k++) {
    const [q, v] = list[(L.nt + k) % list.length];
    if (m.valid?.({ ...st.i, [q.k]: v })) continue;
    L.set(q.k, v, 1);
    toast(H([`What if ${q.n[0].toLowerCase()} is ${fv(q, st.i[q.k])}?`, `如果${q.n[1]}是${fv(q, st.i[q.k])}会怎样？`]), 3600);
    return;
  }
}
/* ---------- 3 compare: the What If lab ---------- */
const factor = (x) => num(x, 2).replace(/\.?0+$/, '');
/** what changed between two readings, in one sentence built from the numbers */
export function verdict(m, k, a, b, ra, rb) {
  const q = m.p.find((p) => p.k === k),
    u = m.out,
    same = Math.abs(rb - ra) <= 1e-3 * Math.max(Math.abs(ra), Math.abs(rb), 1e-9),
    kx = b[k] / a[k],
    ky = rb / ra;
  if (same) return [`The reading stayed the same. Changing ${q.n[0].toLowerCase()} made no difference here.`, `读数没有变。改变${q.n[1]}在这里没有影响。`];
  if (!q.opts && a[k] > 0 && b[k] > 0 && ra > 0 && rb > 0 && Number.isFinite(ky))
    return ky >= 1
      ? [`${q.n[0]} × ${factor(kx)} gives a reading × ${factor(ky)}.`, `${q.n[1]} × ${factor(kx)}，读数 × ${factor(ky)}。`]
      : [`${q.n[0]} × ${factor(kx)} divides the reading by ${factor(1 / ky)}.`, `${q.n[1]} × ${factor(kx)}，读数除以${factor(1 / ky)}。`];
  return [`The reading changed by ${num(rb - ra, u.d)} ${u.u}.`, `读数变化了${num(rb - ra, u.d)} ${u.u}。`];
}
function compare(L) {
  const m = L.m,
    B2 = L.B,
    c = L.card;
  if (!B2) return `<p class="sub">${H(['Side by side view is closed.', '并排视图已关闭。'])}</p>`;
  const k = L.vary,
    q = m.p.find((p) => p.k === k),
    ra = L.st.read(),
    rb = B2.read(),
    both = ra !== null && rb !== null,
    pr = L.pair();
  if (pr && !c.cmp) {
    /* two readings that differ in the main input are a comparison, wherever they were taken */
    c.cmp = true;
    c.when = Date.now();
    store.save();
    L.marks();
    L.app.earned(store.earn());
  }
  const vary = m.p.filter((p) => !p.view),
    rows = m.ins.map((g, j) => `<tr><td>${H(g.n)}</td><td class="ca" data-la="${j}"></td><td class="cb" data-lb="${j}"></td><td data-ld="${j}"></td></tr>`).join(''),
    G = [
      ['a', ['A is bigger', 'A更大']],
      ['s', ['The same', '一样']],
      ['b', ['B is bigger', 'B更大']],
    ],
    truth = both ? (Math.abs(rb - ra) <= 1e-3 * Math.max(Math.abs(ra), Math.abs(rb), 1e-9) ? 's' : rb > ra ? 'b' : 'a') : null;
  return `<h2>${H(both ? verdict(m, k, L.st.i, B2.i, ra, rb) : ['Change one thing. Keep the rest the same.', '只改变一项，其余保持不变。'])}</h2>${
    vary.length > 1 ? `<label class="vary"><span>${H(['What is different?', '改变哪一项？'])}</span><select data-vary>${vary.map((p) => `<option value="${p.k}"${p.k === k ? ' selected' : ''}>${esc(T(p.n))}</option>`).join('')}</select></label>` : ''
  }${ctl(L, q, { who: 'a' })}${ctl(L, q, { who: 'b' })}<fieldset class="ct"><legend>${H(['Before you run: which reading will be bigger?', '运行之前：哪边的读数更大？'])}</legend><div class="seg">${G.map(([g, n]) => `<button data-guess="${g}" aria-pressed="${L.guess === g}">${H(n)}</button>`).join('')}</div></fieldset>${
    both && L.guess ? `<p class="${truth === L.guess ? 'good' : 'warn'}" role="status">${H(truth === L.guess ? ['Your prediction was right.', '你的预测正确。'] : ['Not what you predicted. Good: now find out why.', '和预测不同。很好，去找出原因吧。'])}</p>` : ''
  }<div class="two"><div class="ca"><span>A ${esc(fv(q, L.st.i[k]))}</span><b id="cva">${num(ra, m.out.d)}</b><i>${esc(m.out.u)}</i></div><div class="cb"><span>B ${esc(fv(q, B2.i[k]))}</span><b id="cvb">${num(rb, m.out.d)}</b><i>${esc(m.out.u)}</i></div></div><p class="sub">${H(m.out.n)}</p><button class="go run2" data-a="run">${H(['Run both together', '两边一起运行'])}</button>${
    both ? `<button class="go alt" data-a="both">${H(['Record both', '记录两个读数'])}</button>` : ''
  }<div class="tw"><table class="live"><thead><tr><th>${H(['Right now', '此刻'])}</th><th class="ca">A</th><th class="cb">B</th><th>B − A</th></tr></thead><tbody>${rows}</tbody></table></div>${
    L.lv() === 'discover' ? '' : both2(L)
  }${pr ? charts(m, c.recs, { curve: L.lv() !== 'discover', only: 'dots' }) : ''}${recs(L)}<button class="ln wide" data-a="data">${icon('chart', 18)} ${H(['Open the data lab', '打开数据实验室'])}</button><button class="go" data-go="3">${H(['Why?', '为什么？'])}</button>`;
}
/** both runs on one pair of axes */
function both2(L) {
  const m = L.m;
  if (!m.tr || L.clk.err) return '';
  const line = (s, c, n) => ({ p: trace(m, s.i, s.T), c, name: [n, n] });
  return plot({ x: m.tr.x, y: m.tr.y, lines: [line(L.st, 'c1', 'A'), line(L.B, 'c2', 'B')] });
}
/** live numbers of A and B while they run; called on every frame */
export function live(L) {
  if (L.step !== 2 || !L.B) return;
  const m = L.m,
    r = L.S.body,
    put = (e, t) => {
      if (e && e.__t !== t) e.textContent = e.__t = t;
    },
    a = L.st.err ? null : L.st.state(),
    b = L.B.err ? null : L.B.state();
  if (L.liveOf !== r.firstElementChild) {
    L.liveOf = r.firstElementChild;
    L.cells = m.ins.map((_, j) => [$(`[data-la="${j}"]`, r), $(`[data-lb="${j}"]`, r), $(`[data-ld="${j}"]`, r)]);
  }
  m.ins.forEach((g, j) => {
    const x = a ? g.f(a, L.st.i) : NaN,
      y = b ? g.f(b, L.B.i) : NaN,
      s = (v) => (typeof v === 'string' ? v : num(v, g.d) + (g.u ? ' ' + g.u : '')),
      e = L.cells[j];
    put(e[0], s(x));
    put(e[1], s(y));
    put(e[2], typeof x === 'string' || typeof y === 'string' ? '' : (y - x > 0 ? '+' : '') + num(y - x, g.d));
  });
  put($('#cva', r), num(L.st.read(), m.out.d));
  put($('#cvb', r), num(L.B.read(), m.out.d));
}
/** measured points against the main input, with the model as a dashed line; and the traces of the two latest runs */
export function charts(m, list, opt = {}) {
  const q = q$(m),
    u = m.out,
    rs = list.map((r) => ({ ...r, i: whole(m, r.i) })),
    a = rs.at(-1),
    b = [...rs].reverse().find((r) => a && r.i[q.k] !== a.i[q.k]);
  let out = '';
  if (rs.length) {
    const lines = [];
    if (opt.curve) {
      const xs = rs.map((r) => r.i[q.k]).concat(q.ab),
        lo = Math.min(...xs),
        hi = Math.max(...xs),
        p = [];
      for (let k = 0; k <= 40; k++) {
        let x = lo + ((hi - lo) * k) / 40;
        if (q.int) x = Math.round(x);
        const i = { ...a.i, [q.k]: x };
        if (m.valid?.(i)) continue;
        p.push([x, m.read(i)]);
      }
      lines.push({ p, c: 'c3', dash: 1, name: ['model', '模型'] });
    }
    out += plot({ x: [...q.n, q.u], y: [...u.n, u.u], lines, dots: rs.map((r) => ({ x: r.i[q.k], y: r.r, c: r === a ? 'c1' : r === b ? 'c2' : 'c3', t: r === a || r === b ? num(r.r, u.d) : '' })) });
  }
  if (m.tr && a && opt.only !== 'dots') {
    const mk = (r, c) => {
      const s = new Station(m).setInputs(r.i);
      return { p: trace(m, s.i, s.T), c, name: [fv(q, r.i[q.k]), fv(q, r.i[q.k])] };
    };
    const L = [mk(a, 'c1')];
    if (b) L.push(mk(b, 'c2'));
    if (m.tr.g) {
      const s = new Station(m).setInputs(a.i);
      L.push({ p: trace(m, s.i, s.T, 1), c: 'c3', dash: 1, name: m.tr.gn });
    }
    out += plot({ x: m.tr.x, y: m.tr.y, lines: L });
  }
  return out;
}
/* ---------- 4 explain ---------- */
function explain(L) {
  const x = L.x,
    c = L.card,
    lv = L.lv(),
    right = c.pred === x.a,
    seen = c.recs.length > 0;
  const fb =
    c.pred == null
      ? ''
      : !seen
        ? `<p class="sub">${H(['Run the experiment first, then check your guess here.', '先做实验，再回来检查你的猜测。'])}</p>`
        : `<div class="fb"><p>${H(['You guessed', '你猜的是'])}: <b>${H([x.o[c.pred][1], x.o[c.pred][2]])}</b></p><p>${H(['What does the evidence say now?', '现在看证据，答案是？'])}</p><div class="opts s">${x.o.map((o, i) => `<button data-fix="${i}" aria-pressed="${c.fix === i}" class="${c.fix === i ? (i === x.a ? 'yes' : 'no') : ''}">${pic(o[0])}<span>${H([o[1], o[2]])}</span></button>`).join('')}</div>${c.fix == null ? '' : `<p class="${c.fix === x.a ? 'good' : 'warn'}" role="status">${H(c.fix === x.a ? (right ? ['Your guess held up.', '你的猜测成立。'] : ['You changed your mind because of evidence. That is how science works.', '你根据证据改变了想法，这正是科学的做法。']) : ['Look at your readings again.', '再看看你的读数。'])}</p>`}</div>`;
  const seg = `<div class="seg lv" role="group" aria-label="${T(['Depth', '难度'])}">${Object.keys(LEVELS)
      .map((k) => `<button data-lv="${k}" aria-pressed="${lv === k}">${H(LEVELS[k])}<small>${AGES[k]}</small></button>`)
      .join('')}</div>`,
    eq = `<p class="fx">${esc(x.e[0])}</p>`,
    main = lv === 'discover' ? B(x.d) : lv === 'investigate' ? B(x.v) + `<details class="hint"><summary>${H(['The formula', '公式'])}</summary>${eq}${B([x.e[1], x.e[2]])}</details>` : eq + B([x.e[1], x.e[2]]) + B(x.v),
    rel = MORE[L.id].rel;
  return `${fb}<h2>${H(['Why does this happen?', '为什么会这样？'])}</h2><div class="why">${B(x.why)}</div>${seg}<div class="lvb">${main}</div>${
    lv === 'discover' ? '' : `<h3>${H(lv === 'engineer' ? ['Assumptions and limits of the model', '模型的假设与限制'] : ['What the model leaves out', '模型忽略了什么'])}</h3>${B(x.lim)}`
  }<h3>${H(['A common mix-up', '常见的误解'])}</h3>${B(x.mis)}<h3>${H(['Where do we use this in real life?', '生活中哪里会用到？'])}</h3>${B(MORE[L.id].use)}<h3>${H(['Words', '词语'])}</h3><div class="gl">${x.g.map((g) => `<button data-gl="${g}">${H([GL[g][0], GL[g][1]])}</button>`).join('')}</div>${
    lv === 'discover' ? '' : `<h3>${H(['Read more', '延伸阅读'])}</h3><ul class="src">${x.s.map((s) => `<li><a href="${SRC[s].u}" target="_blank" rel="noopener">${esc(SRC[s].t)}</a><small>${esc(SRC[s].by)}</small></li>`).join('')}</ul>`
  }<label class="nt"><span>${H(['My takeaway', '我的收获'])}</span><textarea data-note rows="2" maxlength="600" placeholder="${T(['In your own words', '用自己的话写'])}">${esc(c.note)}</textarea></label><button class="go" data-go="4">${H(['Try the challenge', '接受挑战'])}</button><h3>${H(['Go on with', '接着探索'])}</h3><div class="rel">${rel.map((n) => `<button data-next="${n}"><img src="pics/${id3(n)}.webp" alt="" width="96" height="72" loading="lazy" onerror="this.remove()"><span>${H(TITLES[n])}</span></button>`).join('')}</div>`;
}
export function word(k) {
  const g = GL[k];
  sheet(`<header><h2>${H([g[0], g[1]])}</h2><button class="ib" data-close aria-label="${T(['Close', '关闭'])}">${icon('x')}</button></header>${B([g[2], g[3]])}`, { label: T([g[0], g[1]]) });
}
/* ---------- 5 challenge ---------- */
function nextBtn(L) {
  const n = (L.id % 100) + 1;
  return !L.card.cmp
    ? `<button class="go" data-go="2">${H(['Finish the A and B comparison', '完成A和B的比较'])}</button>`
    : `<button class="go" data-next="${n}">${H([`Next: ${TITLES[n][0]}`, `下一个：${TITLES[n][1]}`])}</button>`;
}
function challenge(L) {
  const c = L.card,
    ch = L.x.ch,
    m = L.m,
    u = m.out,
    q = m.p.find((p) => p.k === ch.adj);
  if (!L.chOn)
    return `<h2>${H(ch.q)}</h2><p class="sub">${H([`Target: ${num(ch.to, u.d)} ${u.u}. Close readings count.`, `目标：${num(ch.to, u.d)} ${u.u}。接近也算成功。`])}</p>${c.ch?.ok ? `<p class="good">${icon('check', 18)} ${H([`Done with ${num(c.ch.r, u.d)} ${u.u}.`, `已完成，读数为${num(c.ch.r, u.d)} ${u.u}。`])}</p>` : ''}<button class="go" data-a="chgo">${H(c.ch?.ok ? ['Play again', '再玩一次'] : ['Start', '开始'])}</button>${store.done(L.id) ? nextBtn(L) : ''}`;
  return `<h2>${H(ch.q)}</h2><div class="tg"><span>${H(['Target', '目标'])}</span><b>${num(ch.to, u.d)} ${esc(u.u)}</b></div>${ctl(L, q)}<button class="go run2" data-a="run">${H(['Run', '运行'])}</button>${L.chMsg ? `<p class="${L.chMsg.ok ? 'good' : 'warn'}" role="status">${H(L.chMsg.t)}</p>` : ''}${
    L.chMsg && !L.chMsg.ok && L.lv() !== 'engineer' ? `<details class="hint"><summary>${H(['Hint', '提示'])}</summary>${B(L.x.hint)}</details>` : ''
  }${m.p
    .filter((p) => p !== q && !p.view)
    .map((p) => ctl(L, p, { lock: 1 }))
    .join('')}${L.chMsg?.ok ? nextBtn(L) : ''}`;
}
