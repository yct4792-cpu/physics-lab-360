/* Short forms for describing an experiment's inputs and instruments. Text pairs are [English, 中文]. */
/** adjustable input: key, [en,zh], unit, min, max, step, default, options {ab:[A,B], int, opts:[pairs], view} */
export const P = (k, n, u, min, max, step, v, o = {}) => ({ k, n, u, min, max, step, v, ...o });
/** choice input */
export const S = (k, n, opts, v = 0, o = {}) => ({ k, n, u: '', min: 0, max: opts.length - 1, step: 1, v, opts, ...o });
/** view-only choice: changes the picture, never the reading */
export const V = (k, n, opts, v = 0) => S(k, n, opts, v, { view: 1 });
/** live instrument: [en,zh], unit, digits, (state, inputs) => value */
export const I = (n, u, d, f) => ({ n, u, d, f });
export const O = (n, u, d) => ({ n, u, d });
