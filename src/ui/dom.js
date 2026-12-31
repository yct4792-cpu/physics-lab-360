/* tiny page helpers */
export const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const el = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
const P = {
  play: 'M7 4.5v15l12-7.5z',
  pause: 'M7 5h3.6v14H7zM13.4 5H17v14h-3.6z',
  back: 'M15 5l-7 7 7 7',
  replay: 'M4 5v5h5M4.6 14a8 8 0 1 0 1.5-7.4L4 10',
  home: 'M4 11l8-7 8 7M6 10v9h12v-9',
  list: 'M5 6h14M5 12h14M5 18h14',
  ghost: 'M8 8h11v11H8zM5 16V5h11',
  more: 'M12 5h.01M12 12h.01M12 19h.01',
  film: 'M7 3h10v18H7zM7 7h10M7 17h10',
  lab: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8',
  walk: 'M12 5a1.6 1.6 0 1 0 0-.1M12 8l-1 5 3 3 1 5M11 13l-3 8M8 11l3-3 4 3 2 1',
  book: 'M6 4h11a1 1 0 0 1 1 1v15H7a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1zM5 18a2 2 0 0 1 2-2h11M9 8h5',
  star: 'M12 4l2.4 5 5.6.8-4 3.9.9 5.6-4.9-2.6-4.9 2.6.9-5.6-4-3.9 5.6-.8z',
  gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1',
  check: 'M5 13l4.5 4.5L19 7',
  x: 'M6 6l12 12M18 6L6 18',
  next: 'M9 5l7 7-7 7',
  cart: 'M4 15h16M6 15V8h9l3 4v3M8 18.5a1.6 1.6 0 1 0 0-.1M16 18.5a1.6 1.6 0 1 0 0-.1',
  search: 'M10.5 4.5a6 6 0 1 0 0 12 6 6 0 0 0 0-12M15 15l5 5',
  heart: 'M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z',
  xray: 'M4 20L18 6M18 6h-6M18 6v6M4 9V4h5M15 20h5v-5',
  cam: 'M4 8h3l1.500-2.500h7L17 8h3v11H4zM12 10.500a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  focus: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4',
  full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  undo: 'M8 5L4 9l4 4M4 9h9a6 6 0 0 1 0 12h-3',
  prev1: 'M7 5v14M18 5.500v13L10 12z',
  next1: 'M17 5v14M6 5.500v13L14 12z',
  rew: 'M12 6v12l-8-6zM20 6v12l-8-6z',
  pin: 'M12 21v-6M8 4h8l-1 6 3 3v2H6v-2l3-3z',
  chart: 'M4 4v16h16M7.500 15.500l3.500-5 3 2.500 5-7',
  print: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',
  down: 'M5 9l7 7 7-7',
  up: 'M5 15l7-7 7 7',
  tv: 'M3 5h18v12H3zM9 21h6',
  split: 'M4 5h16v14H4zM12 5v14',
  flask: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8',
  fire: 'M12 3c1 3.500 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.500 1 2 1.500 2C10.500 8 11 5.500 12 3z',
  bell: 'M12 4a5 5 0 0 1 5 5v4l2 3H5l2-3V9a5 5 0 0 1 5-5M10 19h4',
  cloud: 'M7 18a4 4 0 0 1-.500-8 5.500 5.500 0 0 1 10.600-1A4.500 4.500 0 0 1 17 18zM12 11v5M9.500 13.500L12 16l2.500-2.500',
  tick2: 'M4 12.500l3.500 3.500M9 13l3 3 8-9',
  view: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5',
};
export const icon = (n, s = 22) =>
  `<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" fill="${['play', 'pause', 'prev1', 'next1', 'rew'].includes(n) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${n === 'more' ? 3 : 1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${P[n]}"/></svg>`;
/** picture answers */
export function pic(k) {
  const b = (cx, c, r = 9) => `<circle cx="${cx}" cy="16" r="${r}" fill="${c}"/>`;
  if (k === 'foam')
    return `<svg viewBox="0 0 48 32" class="pic">${b(24, '#f3dfb6')}<path d="M12 29h24" stroke="currentColor" stroke-width="2"/></svg>`;
  if (k === 'brass')
    return `<svg viewBox="0 0 48 32" class="pic">${b(24, '#d39a37')}<path d="M12 29h24" stroke="currentColor" stroke-width="2"/></svg>`;
  if (k === 'both')
    return `<svg viewBox="0 0 48 32" class="pic">${b(13, '#f3dfb6')}${b(35, '#d39a37')}<path d="M2 29h44" stroke="currentColor" stroke-width="2"/></svg>`;
  return `<span class="pic t">${k}</span>`;
}
let toastT;
/** a short message at the top of the screen, where there are no controls to cover */
export function toast(html, ms = 2600) {
  let t = $('#toast');
  if (!t) {
    t = el('<div id="toast" role="status" aria-live="polite"></div>');
    document.body.append(t);
  }
  t.innerHTML = html;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), ms);
}
/** modal sheet; closes on Escape, backdrop or a [data-close] button and gives focus back */
export function sheet(html, o = {}) {
  const last = document.activeElement,
    d = el(
      `<div class="veil${o.cls ? ' ' + o.cls : ''}"><section class="sheet" role="dialog" aria-modal="true" aria-label="${o.label || ''}">${html}</section></div>`,
    );
  const close = () => {
    d.remove();
    removeEventListener('keydown', key, true);
    last?.focus?.({ preventScroll: true });
    o.onclose?.();
  };
  const key = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    }
    if (e.key === 'Tab') {
      const f = $$('button,input,select,textarea,a[href]', d).filter((x) => !x.disabled && x.offsetParent);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        f.at(-1).focus();
      } else if (!e.shiftKey && i === f.length - 1) {
        e.preventDefault();
        f[0].focus();
      }
    }
  };
  addEventListener('keydown', key, true);
  d.addEventListener('click', (e) => {
    if (e.target === d || e.target.closest('[data-close]')) close();
  });
  document.body.append(d);
  ($('[data-first]', d) || $('button,input', d))?.focus({ preventScroll: true });
  return { d, close };
}

/** saves a file: as a download, or through the page host when there is one */
export async function saveFile(name, data, type) {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  if (window.claude?.use) {
    const dl = await window.claude.use('downloads');
    if (!dl) throw new Error('no downloads here');
    await dl.save({ filename: name, data: blob });
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
