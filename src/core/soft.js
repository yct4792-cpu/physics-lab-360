/* The alternative renderer: draws the same 3D models on a plain 2D canvas with its own depth buffer. No WebGL. */
import * as T from 'three';
const M = new T.Matrix4(),
  N3 = new T.Matrix3(),
  v = new T.Vector3(),
  IM = new T.Matrix4(),
  W2 = new T.Matrix4(),
  col = new T.Color();
/** the edge a–b moved 0.8 pixels towards c */
const over = (a, b, c) => {
  let x = b[1] - a[1],
    y = a[0] - b[0];
  const k = (Math.sign(x * (c[0] - a[0]) + y * (c[1] - a[1])) * 0.8) / (Math.hypot(x, y) || 1);
  x *= k;
  y *= k;
  return [
    [a[0] + x, a[1] + y],
    [b[0] + x, b[1] + y],
  ];
};
export class SoftRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.kind = 'canvas';
    this.buf = document.createElement('canvas');
    this.bc = this.buf.getContext('2d', { willReadFrequently: true });
    this.faces = new WeakMap();
    this.tris = 0;
    this.scale = 1;
    this.sx = new Float32Array(1);
  }
  size(w, h, dpr) {
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.dpr = dpr;
    this.k = Math.min(1, 620 / Math.max(w, h)) * this.scale;
    this.img = null;
    this.port(w, h);
  }
  /* pixel buffers for a picture of w by h CSS pixels; kept while the size stays the same */
  port(w, h) {
    const W = Math.max(8, Math.round(w * this.k)),
      H = Math.max(8, Math.round(h * this.k));
    if (this.img && this.W === W && this.H === H) return;
    this.W = this.buf.width = W;
    this.H = this.buf.height = H;
    this.img = this.bc.createImageData(W, H);
    this.px = new Uint8ClampedArray(this.img.data.buffer);
    this.z = new Float32Array(W * H);
  }
  grow(n) {
    if (this.sx.length < n) {
      n = Math.ceil(n * 1.3);
      this.sx = new Float32Array(n);
      this.sy = new Float32Array(n);
      this.sz = new Float32Array(n);
      this.sl = new Float32Array(n);
    }
  }
  /** box: [x, y from the top, w, h] in CSS pixels, or null for the whole canvas */
  render(scene, cam, box) {
    box = box || [0, 0, this.w, this.h];
    this.port(box[2], box[3]);
    this.box = box.map((q) => q * this.dpr);
    const { W, H, px, z } = this;
    scene.updateMatrixWorld();
    cam.updateMatrixWorld();
    this.vp = W2.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).clone();
    this.cp = cam.position;
    this.tris = 0;
    const sky = scene.userData.sky || ['#bfe0ea', '#efe6d4'],
      a = new T.Color(sky[0]).convertLinearToSRGB(),
      b = new T.Color(sky[1]).convertLinearToSRGB();
    z.fill(1e9);
    let p = 0;
    for (let y = 0; y < H; y++) {
      const k = y / H,
        r = (a.r + (b.r - a.r) * k) * 255,
        g = (a.g + (b.g - a.g) * k) * 255,
        q = (a.b + (b.b - a.b) * k) * 255;
      for (let x = 0; x < W; x++) {
        px[p++] = r;
        px[p++] = g;
        px[p++] = q;
        px[p++] = 255;
      }
    }
    const l = scene.userData.sun || [0.45, 0.8, 0.5],
      L = Math.hypot(...l);
    this.lx = l[0] / L;
    this.ly = l[1] / L;
    this.lz = l[2] / L;
    this.amb = scene.userData.amb ?? 0.5;
    const clear = [],
      over = [],
      back = [];
    const walk = (o) => {
      if (!o.visible || o.userData.glOnly) return;
      if (!o.layers.test(cam.layers)) {
        for (const c of o.children) walk(c);
        return;
      }
      if (o.userData.back) back.push(o);
      else if (o.isSprite || o.userData.sheet) over.push(o);
      else if (o.isMesh) {
        const m = o.material;
        m.transparent && m.opacity < 0.97 ? clear.push(o) : this.mesh(o, false);
      }
      for (const c of o.children) walk(c);
    };
    walk(scene);
    const d = (o) => v.setFromMatrixPosition(o.matrixWorld).distanceTo(this.cp);
    for (const o of back) this.behind(o);
    clear.sort((a, b) => d(b) - d(a));
    for (const o of clear) this.mesh(o, true);
    this.bc.putImageData(this.img, 0, 0);
    const c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.save();
    c.translate(this.box[0], this.box[1]);
    c.beginPath();
    c.rect(0, 0, this.box[2], this.box[3]);
    c.clip();
    c.drawImage(this.buf, 0, 0, this.box[2], this.box[3]);
    this.over(over, cam);
    c.restore();
  }
  mesh(o, blend) {
    if (o.isInstancedMesh) {
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, IM);
        if (IM.elements[0] === 0 && IM.elements[5] === 0) continue;
        this.part(o, M.multiplyMatrices(o.matrixWorld, IM).clone(), blend);
      }
    } else this.part(o, o.matrixWorld, blend);
  }
  part(o, mw, blend) {
    const g = o.geometry,
      P = g.attributes.position,
      Q = g.attributes.normal,
      n = P.count,
      pa = P.array,
      na = Q?.array;
    if (!pa) return;
    this.grow(n);
    const { sx, sy, sz, sl, W, H } = this;
    const e = W2.multiplyMatrices(this.vp, mw).elements;
    N3.getNormalMatrix(mw);
    const m = N3.elements,
      mat = o.material,
      em = mat.emissiveIntensity || 0,
      two = mat.side === T.DoubleSide;
    col.copy(mat.color).convertLinearToSRGB();
    let R = col.r * 255,
      G = col.g * 255,
      B = col.b * 255,
      er = 0,
      eg = 0,
      eb = 0;
    if (mat.emissive && (mat.emissive.r || mat.emissive.g || mat.emissive.b)) {
      col.copy(mat.emissive).convertLinearToSRGB();
      er = col.r * 200 * Math.min(1.3, em);
      eg = col.g * 200 * Math.min(1.3, em);
      eb = col.b * 200 * Math.min(1.3, em);
    }
    const basic = mat.isMeshBasicMaterial,
      met = mat.metalness || 0;
    for (let i = 0, j = 0; i < n; i++, j += 3) {
      const x = pa[j],
        y = pa[j + 1],
        q = pa[j + 2],
        w = e[3] * x + e[7] * y + e[11] * q + e[15];
      if (w < 0.05) {
        sz[i] = -1;
        continue;
      }
      sx[i] = (((e[0] * x + e[4] * y + e[8] * q + e[12]) / w) * 0.5 + 0.5) * W;
      sy[i] = (0.5 - ((e[1] * x + e[5] * y + e[9] * q + e[13]) / w) * 0.5) * H;
      sz[i] = w;
      let l = 1;
      if (na && !basic) {
        let nx = na[j],
          ny = na[j + 1],
          nz = na[j + 2];
        const ax = m[0] * nx + m[3] * ny + m[6] * nz,
          ay = m[1] * nx + m[4] * ny + m[7] * nz,
          az = m[2] * nx + m[5] * ny + m[8] * nz,
          k = 1 / (Math.hypot(ax, ay, az) || 1);
        let d = (ax * this.lx + ay * this.ly + az * this.lz) * k;
        if (two) d = Math.abs(d);
        const up = ay * k;
        l = this.amb + 0.12 * up + 0.62 * Math.max(0, d) + (met > 0.5 ? 0.5 * Math.pow(Math.max(0, d), 6) : 0.06 * Math.max(0, d));
      }
      sl[i] = l;
    }
    const ix = g.index?.array,
      cnt = Math.min(g.drawRange.count, ix ? ix.length : n),
      op = blend ? mat.opacity : 1,
      px = this.px,
      zb = this.z;
    for (let t = 0; t < cnt; t += 3) {
      const a = ix ? ix[t] : t,
        b = ix ? ix[t + 1] : t + 1,
        c = ix ? ix[t + 2] : t + 2;
      if (sz[a] < 0 || sz[b] < 0 || sz[c] < 0) continue;
      const x0 = sx[a],
        y0 = sy[a],
        x1 = sx[b],
        y1 = sy[b],
        x2 = sx[c],
        y2 = sy[c];
      let ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
      if ((!two && ar >= 0) || ar === 0) continue;
      const X0 = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - 0.5)),
        X1 = Math.min(W - 1, Math.floor(Math.max(x0, x1, x2) - 0.5 + 0.999)),
        Y0 = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - 0.5)),
        Y1 = Math.min(H - 1, Math.floor(Math.max(y0, y1, y2) - 0.5 + 0.999));
      if (X0 > X1 || Y0 > Y1) continue;
      this.tris++;
      const inv = 1 / ar,
        z0 = 1 / sz[a],
        z1 = 1 / sz[b],
        z2 = 1 / sz[c],
        l0 = sl[a],
        l1 = sl[b],
        l2 = sl[c],
        dx1 = (y2 - y0) * inv,
        dx2 = -(y1 - y0) * inv;
      for (let y = Y0; y <= Y1; y++) {
        const cy = y + 0.5 - y0,
          cx = X0 + 0.5 - x0;
        let u = (cx * (y2 - y0) - cy * (x2 - x0)) * inv,
          w = (cy * (x1 - x0) - cx * (y1 - y0)) * inv,
          k = y * W + X0;
        for (let x = X0; x <= X1; x++, k++, u += dx1, w += dx2) {
          if (u < -1e-4 || w < -1e-4 || u + w > 1.0001) continue;
          const d = 1 / (z0 + (z1 - z0) * u + (z2 - z0) * w);
          if (d >= zb[k]) continue;
          const l = l0 + (l1 - l0) * u + (l2 - l0) * w,
            j = k * 4;
          if (op < 0.97) {
            const s = 1 - op;
            px[j] = px[j] * s + (R * l + er) * op;
            px[j + 1] = px[j + 1] * s + (G * l + eg) * op;
            px[j + 2] = px[j + 2] * s + (B * l + eb) * op;
          } else {
            zb[k] = d;
            px[j] = R * l + er;
            px[j + 1] = G * l + eg;
            px[j + 2] = B * l + eb;
          }
        }
      }
    }
  }
  /* a printed face that apparatus stands in front of: painted into the pixel buffer wherever nothing nearer has been drawn */
  behind(o) {
    const { W, H, px, z } = this,
      c = this.bc,
      e = this.vp.elements,
      img = o.userData.sheet,
      q = o.geometry.parameters,
      C = [
        [-1, 1],
        [1, 1],
        [-1, -1],
        [1, -1],
      ].map(([a, b]) => {
        v.set((a * q.width) / 2, (b * q.height) / 2, 0).applyMatrix4(o.matrixWorld);
        const { x, y, z: k } = v,
          w = e[3] * x + e[7] * y + e[11] * k + e[15];
        v.applyMatrix4(this.vp);
        return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H, w];
      });
    if (C.some((p) => p[2] < 0.05)) return;
    const x0 = Math.max(0, Math.floor(Math.min(...C.map((p) => p[0])))),
      x1 = Math.min(W, Math.ceil(Math.max(...C.map((p) => p[0])))),
      y0 = Math.max(0, Math.floor(Math.min(...C.map((p) => p[1])))),
      y1 = Math.min(H, Math.ceil(Math.max(...C.map((p) => p[1]))));
    if (x1 <= x0 || y1 <= y0) return;
    /* the flattened face is kept until the camera, its place or its print changes */
    const key = `${W},${H},${o.material.map.version},${C.map((p) => p.map((n) => n.toFixed(3))).join()}`;
    let f = this.faces.get(o);
    if (f?.key !== key) {
      c.clearRect(0, 0, W, H);
      c.imageSmoothingQuality = 'high';
      const [a, b, g, h] = C,
        iw = img.width,
        ih = img.height,
        tri = (A, B, D, m) => {
          c.save();
          c.beginPath();
          for (const p of [A, B, D]) c.lineTo(p[0], p[1]);
          c.closePath();
          c.clip();
          c.transform(...m);
          c.drawImage(img, 0, 0);
          c.restore();
        };
      tri(a, ...over(b, g, h), [(b[0] - a[0]) / iw, (b[1] - a[1]) / iw, (g[0] - a[0]) / ih, (g[1] - a[1]) / ih, a[0], a[1]]);
      tri(b, h, g, [(h[0] - g[0]) / iw, (h[1] - g[1]) / iw, (h[0] - b[0]) / ih, (h[1] - b[1]) / ih, b[0] + g[0] - h[0], b[1] + g[1] - h[1]]);
      const near = Math.min(...C.map((p) => p[2])),
        far = Math.max(...C.map((p) => p[2])),
        /* 1/depth is a flat slope on the screen: two edges give it */
        ux = b[0] - a[0],
        uy = b[1] - a[1],
        vx = g[0] - a[0],
        vy = g[1] - a[1],
        det = ux * vy - uy * vx || 1,
        ku = 1 / b[2] - 1 / a[2],
        kv = 1 / g[2] - 1 / a[2],
        dx = (ku * vy - kv * uy) / det,
        dy = (kv * ux - ku * vx) / det,
        w = new Float32Array((x1 - x0) * (y1 - y0));
      for (let y = y0, j = 0; y < y1; y++) for (let x = x0; x < x1; x++, j++) w[j] = Math.min(far, Math.max(near, 1 / (1 / a[2] + (x + 0.5 - a[0]) * dx + (y + 0.5 - a[1]) * dy))) - 0.012;
      f = { key, w, D: c.getImageData(x0, y0, x1 - x0, y1 - y0).data };
      this.faces.set(o, f);
    }
    const { D, w } = f;
    for (let y = y0, j = 0; y < y1; y++)
      for (let k = y * W + x0, e1 = y * W + x1; k < e1; k++, j++) {
        const al = D[j * 4 + 3];
        if (!al || z[k] < w[j]) continue;
        const n = k * 4,
          m = j * 4;
        if (al === 255) {
          px[n] = D[m];
          px[n + 1] = D[m + 1];
          px[n + 2] = D[m + 2];
        } else {
          const q = al / 255;
          px[n] += (D[m] - px[n]) * q;
          px[n + 1] += (D[m + 1] - px[n + 1]) * q;
          px[n + 2] += (D[m + 2] - px[n + 2]) * q;
        }
      }
  }
  over(list, cam) {
    const c = this.ctx,
      CW = this.box[2],
      CH = this.box[3],
      e = this.vp;
    const pr = (x, y, z) => {
      v.set(x, y, z);
      const w = e.elements[3] * x + e.elements[7] * y + e.elements[11] * z + e.elements[15];
      v.applyMatrix4(e);
      return [(v.x * 0.5 + 0.5) * CW, (0.5 - v.y * 0.5) * CH, w];
    };
    const at = (o) => {
      v.setFromMatrixPosition(o.matrixWorld);
      return v.distanceTo(this.cp);
    };
    list.sort((a, b) => at(b) - at(a));
    const hid = (p, sl = 0.12) => {
      const x = Math.round((p[0] / CW) * this.W),
        y = Math.round((p[1] / CH) * this.H);
      if (x < 0 || y < 0 || x >= this.W || y >= this.H) return true;
      return this.z[y * this.W + x] < p[2] - sl;
    };
    for (const o of list) {
      const img = o.userData.sheet,
        mw = o.matrixWorld.elements;
      if (o.isSprite) {
        const p = pr(mw[12], mw[13], mw[14]);
        if (p[2] < 0.05 || (o.material.depthTest && hid(p))) continue;
        const f = CH / (2 * Math.tan((cam.fov * Math.PI) / 360)) / p[2],
          sc = Math.hypot(mw[0], mw[1], mw[2]),
          w = sc * f,
          h = Math.hypot(mw[4], mw[5], mw[6]) * f;
        if (o.userData.glow) {
          const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], w / 2),
            k = o.material.color.clone().convertLinearToSRGB(),
            s = `${(k.r * 255) | 0},${(k.g * 255) | 0},${(k.b * 255) | 0}`;
          g.addColorStop(0, `rgba(${s},${0.9 * o.material.opacity})`);
          g.addColorStop(1, `rgba(${s},0)`);
          c.fillStyle = g;
          c.fillRect(p[0] - w / 2, p[1] - w / 2, w, w);
        } else if (img) c.drawImage(img, p[0] - w * o.center.x, p[1] - h * (1 - o.center.y), w, h);
        continue;
      }
      const q = o.geometry.parameters,
        a = q.width / 2,
        b = q.height / 2,
        P = (x, y) => {
          v.set(x, y, 0).applyMatrix4(o.matrixWorld);
          return pr(v.x, v.y, v.z);
        },
        p0 = P(-a, b),
        p1 = P(a, b),
        p2 = P(-a, -b),
        pc = P(0, 0),
        p3 = P(a, -b);
      if ([p0, p1, p2, p3].some((p) => p[2] < 0.05)) continue;
      if (hid(pc, 0.1) && hid(P(a * 0.8, b * 0.8), 0.1) && hid(P(-a * 0.8, -b * 0.8), 0.1)) continue;
      const back = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0]) < 0;
      if (back) {
        if (o.userData.one) continue;
      }
      const tri = (A, B, C, D, flip) => {
          c.save();
          c.beginPath();
          c.moveTo(A[0], A[1]);
          c.lineTo(B[0], B[1]);
          c.lineTo(C[0], C[1]);
          c.closePath();
          c.clip();
          c.transform(...D);
          c.drawImage(img, 0, 0);
          c.restore();
        },
        iw = img.width,
        ih = img.height;
      /* a face seen at a slant is narrower at its far side: cut it into small tiles that are each nearly true */
      const slant = Math.hypot(p1[0] + p2[0] - p3[0] - p0[0], p1[1] + p2[1] - p3[1] - p0[1]);
      if (slant > 2) {
        const N = Math.min(10, Math.ceil(Math.sqrt(slant * 2))),
          G = [];
        for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) G.push(P(-a + (2 * a * i) / N, b - (2 * b * j) / N));
        const sw = iw / N,
          sh = ih / N;
        for (let j = 0; j < N; j++)
          for (let i = 0; i < N; i++) {
            const A = G[j * (N + 1) + i],
              B = G[j * (N + 1) + i + 1],
              C = G[(j + 1) * (N + 1) + i],
              D = G[(j + 1) * (N + 1) + i + 1],
              m = [0, 1].flatMap((k) => [[(B[k] - A[k] + D[k] - C[k]) / 2, (C[k] - A[k] + D[k] - B[k]) / 2, (A[k] + B[k] + C[k] + D[k]) / 4]]),
              e = i < N - 1 ? (0.7 * sw) / Math.max(1, Math.hypot(m[0][0], m[1][0])) : 0,
              h = j < N - 1 ? (0.7 * sh) / Math.max(1, Math.hypot(m[0][1], m[1][1])) : 0;
            c.save();
            c.transform(m[0][0] / sw, m[1][0] / sw, m[0][1] / sh, m[1][1] / sh, m[0][2] - (m[0][0] + m[0][1]) / 2, m[1][2] - (m[1][0] + m[1][1]) / 2);
            c.drawImage(img, i * sw, j * sh, sw + e, sh + h, 0, 0, sw + e, sh + h);
            c.restore();
          }
        continue;
      }
      /* the first half reaches a little over the diagonal, or a hairline shows between the two */
      tri(p0, ...over(p1, p2, p3), [(p1[0] - p0[0]) / iw, (p1[1] - p0[1]) / iw, (p2[0] - p0[0]) / ih, (p2[1] - p0[1]) / ih, p0[0], p0[1]]);
      const ox = p1[0] + p2[0] - p3[0],
        oy = p1[1] + p2[1] - p3[1];
      tri(p1, p3, p2, [(p3[0] - p2[0]) / iw, (p3[1] - p2[1]) / iw, (p3[0] - p1[0]) / ih, (p3[1] - p1[1]) / ih, ox, oy]);
    }
  }
  dispose() {
    this.img = this.px = this.z = null;
  }
}
