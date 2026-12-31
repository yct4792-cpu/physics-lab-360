/* English, 简体中文, or both side by side. Text is stored as [en, zh]. */
import { Kit } from './kit.js';
let mode = 'both';
export const lang = () => mode;
export function setLang(m) {
  mode = ['en', 'zh', 'both'].includes(m) ? m : 'both';
  document.documentElement.lang = mode === 'zh' ? 'zh-CN' : 'en';
  document.documentElement.dataset.lang = mode;
  Kit.lang = (p) => (mode === 'zh' ? p[1] : mode === 'en' ? p[0] : p[0] === p[1] ? p[0] : p[0] + ' ' + p[1]);
}
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** plain text */
export const T = (p) =>
  p == null ? '' : typeof p === 'string' ? p : mode === 'en' ? p[0] : mode === 'zh' ? p[1] : p[0] === p[1] ? p[0] : `${p[0]} / ${p[1]}`;
/** markup, one line */
export const H = (p) =>
  typeof p === 'string'
    ? esc(p)
    : mode === 'en'
      ? esc(p[0])
      : mode === 'zh'
        ? esc(p[1])
        : p[0] === p[1]
          ? esc(p[0])
          : `<span lang="en">${esc(p[0])}</span> <span lang="zh-CN" class="z">${esc(p[1])}</span>`;
/** markup, paragraphs: both languages stacked */
export const B = (p) =>
  typeof p === 'string'
    ? `<p>${esc(p)}</p>`
    : mode === 'en'
      ? `<p>${esc(p[0])}</p>`
      : mode === 'zh'
        ? `<p>${esc(p[1])}</p>`
        : `<p lang="en">${esc(p[0])}</p><p lang="zh-CN" class="z">${esc(p[1])}</p>`;
export const num = (x, d = 3) => {
  if (x == null || !Number.isFinite(x)) return '–';
  const a = Math.abs(x);
  if (a >= 1e5) return Math.round(x).toLocaleString('en-US');
  const s = x.toFixed(Math.min(d, 6));
  return s === '-' + (0).toFixed(d) ? s.slice(1) : s.replace('-', '−');
};
