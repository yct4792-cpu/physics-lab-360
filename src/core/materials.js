/* Physically based materials, painted in code: colour, bumps (normal map) and shine (roughness map).
   Every texture repeats once per TILE scene units, so metal grain has the same size on a rail and on a screw. */
import * as T from 'three';
export const TILE = 1.6;
export const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
/** repeatable random numbers, so every visit draws the same grain */
export const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const cache = {};
/* each painter fills a height field (0..1) and may tint the colour field */
const PAINT = {
  brush(x, n, r) {
    x.fillStyle = '#808080';
    x.fillRect(0, 0, n, n);
    for (let i = 0; i < n * 7; i++) {
      const g = 128 + (r() - 0.5) * 120,
        w = n * (0.15 + r() * 0.85);
      x.fillStyle = `rgba(${g},${g},${g},${0.12 + r() * 0.3})`;
      const px = r() * n,
        py = Math.floor(r() * n);
      x.fillRect(px, py, w, 1);
      x.fillRect(px - n, py, w, 1);
    }
  },
  satin(x, n, r) {
    x.fillStyle = '#808080';
    x.fillRect(0, 0, n, n);
    for (let i = 0; i < n * 26; i++) {
      const g = 128 + (r() - 0.5) * 90;
      x.fillStyle = `rgba(${g},${g},${g},.5)`;
      x.fillRect(r() * n, r() * n, 1.4, 1.4);
    }
  },
  grain(x, n, r) {
    x.fillStyle = '#808080';
    x.fillRect(0, 0, n, n);
    for (let i = 0; i < n * 22; i++) {
      const g = r() > 0.5 ? 210 : 50,
        s = 1 + r() * 2.4;
      x.fillStyle = `rgba(${g},${g},${g},${0.1 + r() * 0.3})`;
      x.beginPath();
      x.arc(r() * n, r() * n, s, 0, 7);
      x.fill();
    }
  },
  wood(x, n, r, tint) {
    x.fillStyle = '#909090';
    x.fillRect(0, 0, n, n);
    if (tint) {
      tint.fillStyle = '#fff';
      tint.fillRect(0, 0, n, n);
    }
    const rows = 4;
    for (let k = 0; k < rows; k++) {
      const y0 = (k * n) / rows,
        h = n / rows,
        shade = 0.9 + r() * 0.1,
        ph = r() * 6,
        cx = r() * n;
      if (tint) {
        tint.fillStyle = `rgba(90,50,20,${(1 - shade) * 1.6})`;
        tint.fillRect(0, y0, n, h);
      }
      for (let i = 0; i < 34; i++) {
        const a = 0.05 + r() * 0.16,
          w = 0.6 + r() * 1.8,
          y = y0 + (i / 34) * h;
        for (const [c, col] of tint
          ? [
              [x, `rgba(40,40,40,${a * 1.5})`],
              [tint, `rgba(86,46,18,${a})`],
            ]
          : [[x, `rgba(40,40,40,${a * 1.5})`]]) {
          c.save();
          c.beginPath();
          c.rect(0, y0, n, h);
          c.clip();
          c.strokeStyle = col;
          c.lineWidth = w;
          c.beginPath();
          for (let u = 0; u <= n; u += 8) {
            const v = y + Math.sin((u / n) * Math.PI * 2 + ph) * 3 + Math.sin((u / n) * Math.PI * 4 + i * 0.3 + ph) * 1.4 + 9 * Math.exp(-(((u - cx) / (n * 0.12)) ** 2)) * Math.sin(i * 0.5);
            u ? c.lineTo(u, v) : c.moveTo(u, v);
          }
          c.stroke();
          c.restore();
        }
      }
      x.fillStyle = 'rgba(0,0,0,.8)';
      x.fillRect(0, y0, n, 1.2);
      if (tint) {
        tint.fillStyle = 'rgba(50,24,6,.6)';
        tint.fillRect(0, y0, n, 1.2);
      }
    }
  },
  stone(x, n, r, tint) {
    x.fillStyle = '#8a8a8a';
    x.fillRect(0, 0, n, n);
    if (tint) {
      tint.fillStyle = '#fff';
      tint.fillRect(0, 0, n, n);
    }
    for (let i = 0; i < n * 9; i++) {
      const s = r() * r() * n * 0.016 + 0.5,
        a = r() * n,
        b = r() * n,
        lite = r() > 0.45;
      x.fillStyle = lite ? `rgba(160,160,160,${r() * 0.2})` : `rgba(90,90,90,${r() * 0.2})`;
      x.beginPath();
      x.ellipse(a, b, s, s * 0.7, r() * 3, 0, 7);
      x.fill();
      if (tint) {
        tint.fillStyle = lite ? `rgba(255,255,255,${r() * 0.4})` : `rgba(80,80,84,${r() * 0.17})`;
        tint.beginPath();
        tint.ellipse(a, b, s, s * 0.7, r() * 3, 0, 7);
        tint.fill();
      }
    }
  },
  felt(x, n, r) {
    x.fillStyle = '#808080';
    x.fillRect(0, 0, n, n);
    for (let i = 0; i < n * 24; i++) {
      x.strokeStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.24})`;
      x.beginPath();
      const a = r() * n,
        b = r() * n;
      x.moveTo(a, b);
      x.lineTo(a + r() * 9 - 4.5, b + r() * 9 - 4.5);
      x.stroke();
    }
  },
  tile(x, n) {
    x.fillStyle = '#c8c8c8';
    x.fillRect(0, 0, n, n);
    x.strokeStyle = '#202020';
    x.lineWidth = n / 90;
    for (let j = 0; j < 4; j++)
      for (let i = -1; i < 3; i++) x.strokeRect((i + (j % 2) * 0.5) * (n / 2), (j * n) / 4, n / 2, n / 4);
  },
  weave(x, n) {
    x.fillStyle = '#707070';
    x.fillRect(0, 0, n, n);
    const s = n / 32;
    for (let i = 0; i < 32; i++)
      for (let j = 0; j < 32; j++) {
        x.fillStyle = (i + j) % 2 ? '#a0a0a0' : '#606060';
        x.fillRect(i * s, j * s, s, s * 0.8);
      }
  },
};
const wrap = (t, srgb) => {
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  t.userData = { keep: 1 };
  return t;
};
/** height field to tangent-space normals */
function normalsOf(c, k) {
  const n = c.width,
    s = c.getContext('2d').getImageData(0, 0, n, n).data,
    o = canvas(n, n),
    x = o.getContext('2d'),
    im = x.createImageData(n, n),
    h = (i, j) => s[(((j + n) % n) * n + ((i + n) % n)) * 4] / 255;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const a = (h(i - 1, j) - h(i + 1, j)) * k,
        b = (h(i, j + 1) - h(i, j - 1)) * k,
        l = 1 / Math.hypot(a, b, 1),
        q = (j * n + i) * 4;
      im.data[q] = (a * l * 0.5 + 0.5) * 255;
      im.data[q + 1] = (b * l * 0.5 + 0.5) * 255;
      im.data[q + 2] = (l * 0.5 + 0.5) * 255;
      im.data[q + 3] = 255;
    }
  x.putImageData(im, 0, 0);
  return o;
}
/** {map?, normalMap, roughnessMap} for one kind of surface, made once and shared by every scene */
export function surface(kind, n = 256) {
  const key = kind + n;
  if (cache[key]) return cache[key];
  const c = canvas(n, n),
    tinted = kind === 'wood' || kind === 'stone',
    t = tinted ? canvas(n, n) : null;
  PAINT[kind](c.getContext('2d', { willReadFrequently: true }), n, rnd(11 + kind.length * 31), t?.getContext('2d'));
  const out = { normalMap: wrap(new T.CanvasTexture(normalsOf(c, kind === 'tile' ? 2.4 : 1.6))) };
  if (kind !== 'tile') out.roughnessMap = wrap(new T.CanvasTexture(c));
  if (t) out.map = wrap(new T.CanvasTexture(t), true);
  return (cache[key] = out);
}
/* name: colour, metalness, roughness, surface, bump strength, clear coat */
export const MAT = {
  lime: ['#e9e4d8', 0, 0.78, 'stone', 0.25],
  teal: ['#1d6f73', 0.15, 0.42, 'satin', 0.12, 0.25],
  tealD: ['#30383d', 0.35, 0.5, 'satin', 0.22],
  dark: ['#22282c', 0.3, 0.46, 'satin', 0.18],
  black: ['#121517', 0.1, 0.5, 'satin', 0.15],
  alu: ['#cfd4d8', 1, 0.42, 'brush', 0.06],
  steel: ['#b3bac0', 1, 0.3, 'brush', 0.05],
  chrome: ['#e9eef1', 1, 0.06],
  brass: ['#d6a650', 1, 0.3, 'brush', 0.05],
  copper: ['#c9764a', 1, 0.32, 'brush', 0.08],
  iron: ['#596065', 0.9, 0.58, 'grain', 0.35],
  amber: ['#dd8a2b', 0.1, 0.42, 'satin', 0.1, 0.3],
  red: ['#b93d2e', 0.05, 0.42, 'satin', 0.1, 0.3],
  blue: ['#2f63a6', 0.05, 0.42, 'satin', 0.1, 0.3],
  green: ['#3b7f4c', 0.05, 0.45, 'satin', 0.1, 0.25],
  white: ['#eef0ee', 0, 0.48, 'satin', 0.06],
  cream: ['#f0e8d4', 0, 0.55, 'satin', 0.06],
  wood: ['#b98a5a', 0, 0.55, 'wood', 0.3],
  walnut: ['#8d6a50', 0, 0.5, 'wood', 0.3],
  cedar: ['#7a4a30', 0, 0.58, 'wood', 0.3],
  oak: ['#c9a273', 0, 0.52, 'wood', 0.3],
  rubber: ['#26292b', 0, 0.9, 'grain', 0.5],
  foam: ['#efe3c8', 0, 0.98, 'grain', 0.8],
  velvet: ['#16141a', 0, 1, 'felt', 0.6],
  felt: ['#3a6a62', 0, 1, 'felt', 0.7],
  skin: ['#d9a583', 0, 0.62],
  cloth: ['#45618c', 0, 0.95, 'weave', 0.35],
  sand: ['#d8c49a', 0, 1, 'grain', 0.6],
  grass: ['#708a55', 0, 1, 'felt', 1],
  rock: ['#93867a', 0, 0.92, 'stone', 0.8],
  ink: ['#2a343b', 0, 0.7],
  coal: ['#2d3134', 0.1, 0.82, 'grain', 0.5],
  purple: ['#6d4c9c', 0.05, 0.45, 'satin', 0.1, 0.2],
  pink: ['#cf8298', 0.05, 0.5, 'satin', 0.1],
  yellow: ['#e3b93a', 0.05, 0.45, 'satin', 0.1, 0.2],
  pcb: ['#15523f', 0.1, 0.5, 'satin', 0.12, 0.35],
  epoxy: ['#a6a8a3', 0, 0.36, 'satin', 0.05],
  board: ['#5a5b5e', 0.55, 0.42, 'satin', 0.06],
  resin: ['#3d4448', 0, 0.4, 'satin', 0.06],
  mat: ['#3f6b70', 0, 0.88, 'grain', 0.25],
  tile: ['#dfe8e8', 0, 0.22, 'tile', 0.5],
  wall: ['#e7e4dc', 0, 0.92, 'grain', 0.12],
};
/* Clear things reflect: the rim and the highlights stay visible while the middle stays see-through */
const FRESNEL = `
  float fr_ = pow(1.0 - abs(dot(normalize(vViewPosition), normalize(normal))), 3.0);
  float sp_ = max(max(totalSpecular.r, totalSpecular.g), totalSpecular.b);
  diffuseColor.a = clamp(diffuseColor.a + fr_ * RIM + sp_ * 0.55, 0.0, 1.0);
  #include <opaque_fragment>`;
export function clear(m, rim = 0.42) {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', FRESNEL.replace('RIM', rim.toFixed(2)));
  };
  m.customProgramCacheKey = () => 'clear' + rim;
  return m;
}
/** builds one material. low: no textures and no clear coat (battery saver and the 2D canvas) */
export function make(name, o = {}) {
  if (name === 'glass') {
    const p = { color: '#dff1f2', transparent: true, opacity: 0.1, roughness: 0.03, metalness: 0, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.3 };
    return o.soft ? new T.MeshStandardMaterial({ ...p, opacity: 0.16 }) : clear(new T.MeshStandardMaterial(p));
  }
  if (name === 'water') {
    const p = { color: '#3a93ad', transparent: true, opacity: 0.42, roughness: 0.05, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1 };
    return o.soft ? new T.MeshStandardMaterial(p) : clear(new T.MeshStandardMaterial(p), 0.25);
  }
  if (name === 'ice') {
    const p = { color: '#d6eef8', transparent: true, opacity: 0.66, roughness: 0.16 };
    return o.soft ? new T.MeshStandardMaterial(p) : clear(new T.MeshStandardMaterial(p), 0.3);
  }
  const d = MAT[name] || [name, 0, 0.5],
    p = { color: d[0], metalness: d[1], roughness: d[2] };
  if (d[3] && !o.low) {
    const s = surface(d[3], o.tex || 256);
    p.normalMap = s.normalMap;
    p.normalScale = new T.Vector2(d[4] || 0.3, d[4] || 0.3);
    if (s.map) p.map = s.map;
    /* the map swings the shine about its middle value */
    if (s.roughnessMap) {
      p.roughnessMap = s.roughnessMap;
      p.roughness = Math.min(1, d[2] * 1.9);
    }
  }
  return d[5] && !o.low ? new T.MeshPhysicalMaterial({ ...p, clearcoat: d[5], clearcoatRoughness: 0.28 }) : new T.MeshStandardMaterial(p);
}
/** texture coordinates in scene units: boxes and outlines are wrapped from the six sides */
export function wrapBox(g) {
  const p = g.attributes.position,
    n = g.attributes.normal;
  if (!p || !n) return g;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const a = Math.abs(n.getX(i)),
      b = Math.abs(n.getY(i)),
      c = Math.abs(n.getZ(i)),
      x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const q = a > b && a > c ? [z, y] : b > c ? [x, z] : [x, y];
    uv[i * 2] = q[0] / TILE;
    uv[i * 2 + 1] = q[1] / TILE;
  }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  return g;
}
/** the same for round parts: once round the edge and along the length */
export function wrapRound(g, around, along) {
  const uv = g.attributes.uv;
  if (!uv) return g;
  const a = Math.max(1, Math.round(around / TILE)),
    b = along / TILE;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b);
  return g;
}
