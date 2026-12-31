/* The WebGL renderer: one canvas, one or two views side by side, an optional soft-shading pass and contact shadows. */
import * as T from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { CONTACT } from './kit.js';
import { envScene } from '../worlds/sets.js';
/* soft shading: how much of the sky each point can see, from the depth picture alone. Clear things write no depth, so glass never goes grey */
const AO = {
  uniforms: { tDepth: { value: null }, inv: { value: new T.Matrix4() }, proj: { value: new T.Matrix4() }, px: { value: new T.Vector2() }, radius: { value: 0.24 }, power: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDepth; uniform mat4 inv, proj; uniform vec2 px; uniform float radius, power; varying vec2 vUv;
    vec3 at(vec2 u){ float d = texture2D(tDepth, u).x; vec4 p = inv * vec4(u * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
    void main(){
      float d = texture2D(tDepth, vUv).x; if (d >= 0.99999) { gl_FragColor = vec4(1.0); return; }
      vec3 p = at(vUv), r = at(vUv + vec2(px.x, 0.0)) - p, l = p - at(vUv - vec2(px.x, 0.0)), t = at(vUv + vec2(0.0, px.y)) - p, b = p - at(vUv - vec2(0.0, px.y));
      vec3 dx = abs(r.z) < abs(l.z) ? r : l, dy = abs(t.z) < abs(b.z) ? t : b, n = normalize(cross(dx, dy));
      vec2 g = floor(mod(gl_FragCoord.xy, 4.0)); float a = 0.3927 * mod(g.x * 5.0 + g.y * 11.0 + floor(g.y * 0.5) * 2.0, 16.0), sum = 0.0;
      float sr = radius * proj[1][1] / -p.z * 0.5; sr = min(sr, 0.16);
      for (int i = 0; i < 12; i++) {
        float k = (float(i) + 0.5) / 12.0, q = a + float(i) * 2.399963; vec2 o = vec2(cos(q) * px.x / px.y, sin(q)) * sqrt(k) * sr;
        vec3 v = at(vUv + o) - p; float vv = dot(v, v), vn = dot(v, n);
        sum += max(0.0, vn - 0.012) / (vv + 0.004) * max(0.0, 1.0 - vv / (radius * radius));
      }
      gl_FragColor = vec4(vec3(pow(max(0.0, 1.0 - sum * radius * 0.26), power)), 1.0);
    }`,
};
const MIX = {
  uniforms: { tMap: { value: null }, tAO: { value: null }, tDepth: { value: null }, px: { value: new T.Vector2() }, nf: { value: new T.Vector2() } },
  vertexShader: AO.vertexShader,
  fragmentShader: `
    uniform sampler2D tMap, tAO, tDepth; uniform vec2 px, nf; varying vec2 vUv;
    float z(vec2 u){ float d = texture2D(tDepth, u).x; return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); }
    void main(){
      vec4 c = texture2D(tMap, vUv); float z0 = z(vUv), s = 0.0, w = 0.0;
      for (int i = -2; i <= 1; i++) for (int j = -2; j <= 1; j++) { vec2 u = vUv + (vec2(float(i), float(j)) + 0.5) * px; float k = 1.0 / (0.02 + abs(z(u) - z0) / z0 * 8.0); s += texture2D(tAO, u).r * k; w += k; }
      gl_FragColor = vec4(c.rgb * mix(vec3(0.05, 0.055, 0.07), vec3(1.0), s / w), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};
const BLUR = {
  uniforms: { tMap: { value: null }, dir: { value: new T.Vector2() } },
  vertexShader: AO.vertexShader,
  fragmentShader: `uniform sampler2D tMap; uniform vec2 dir; varying vec2 vUv;
    void main(){ float s = 0.0, w = 0.0; for (int i = -6; i <= 6; i++) { float k = exp(-float(i * i) / 14.0); s += texture2D(tMap, vUv + dir * float(i)).a * k; w += k; } gl_FragColor = vec4(0.0, 0.0, 0.0, s / w); }`,
};
export class GL {
  constructor(canvas, lv) {
    this.kind = 'webgl';
    this.lv = { ...lv };
    const r = (this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false }));
    r.toneMapping = T.NeutralToneMapping;
    r.toneMappingExposure = 1.06;
    r.shadowMap.enabled = lv.shadow > 0;
    r.shadowMap.type = T.PCFSoftShadowMap;
    r.info.autoReset = false;
    r.setClearColor('#20282b', 1);
    this.envs = new Map();
  }
  size(w, h, dpr) {
    this.r.setPixelRatio(dpr);
    this.r.setSize(w, h, false);
  }
  /** reflections of one room, made once per room and kept */
  env(world, tone) {
    if (!this.envs.has(world)) {
      const p = new T.PMREMGenerator(this.r),
        s = envScene(tone);
      this.envs.set(world, p.fromScene(s, 0.02));
      p.dispose();
      s.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
    }
    return this.envs.get(world).texture;
  }
  targets(w, h) {
    if (this.rt?.width === w && this.rt.height === h) return;
    this.freeTargets();
    const depth = new T.DepthTexture(w, h);
    depth.type = T.UnsignedIntType;
    this.rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4, depthTexture: depth });
    this.ao = new T.WebGLRenderTarget(Math.ceil(w / 2), Math.ceil(h / 2), { depthBuffer: false });
    this.aoQ = this.aoQ || new FullScreenQuad(new T.ShaderMaterial({ ...AO, uniforms: T.UniformsUtils.clone(AO.uniforms), depthTest: false, depthWrite: false }));
    this.mixQ = this.mixQ || new FullScreenQuad(new T.ShaderMaterial({ ...MIX, uniforms: T.UniformsUtils.clone(MIX.uniforms), depthTest: false, depthWrite: false }));
  }
  freeTargets() {
    this.rt?.depthTexture?.dispose();
    this.rt?.dispose();
    this.ao?.dispose();
    this.rt = this.ao = null;
  }
  begin() {
    this.r.info.reset();
  }
  end() {
    this.tris = this.r.info.render.triangles;
    this.calls = this.r.info.render.calls;
  }
  /** box: [x, y from the top, w, h] in CSS pixels, or null for the whole canvas */
  render(scene, cam, box) {
    const r = this.r,
      dpr = r.getPixelRatio(),
      size = r.getSize(new T.Vector2()),
      [x, y, w, h] = box || [0, 0, size.x, size.y],
      gy = size.y - y - h;
    if (this.lv.ao && !this.noAO) {
      const pw = Math.max(2, Math.round(w * dpr)),
        ph = Math.max(2, Math.round(h * dpr));
      this.targets(pw, ph);
      r.setRenderTarget(this.rt);
      r.setScissorTest(false);
      r.render(scene, cam);
      const a = this.aoQ.material.uniforms;
      a.tDepth.value = this.rt.depthTexture;
      a.inv.value.copy(cam.projectionMatrixInverse);
      a.proj.value.copy(cam.projectionMatrix);
      a.px.value.set(1 / this.ao.width, 1 / this.ao.height);
      r.setRenderTarget(this.ao);
      this.aoQ.render(r);
      const m = this.mixQ.material.uniforms;
      m.tMap.value = this.rt.texture;
      m.tAO.value = this.ao.texture;
      m.tDepth.value = this.rt.depthTexture;
      m.px.value.set(1 / this.ao.width, 1 / this.ao.height);
      m.nf.value.set(cam.near, cam.far);
      r.setRenderTarget(null);
      r.setViewport(x, gy, w, h);
      r.setScissor(x, gy, w, h);
      r.setScissorTest(!!box);
      this.mixQ.render(r);
    } else {
      r.setRenderTarget(null);
      r.setViewport(x, gy, w, h);
      r.setScissor(x, gy, w, h);
      r.setScissorTest(!!box);
      r.render(scene, cam);
    }
    r.setScissorTest(false);
    r.setViewport(0, 0, size.x, size.y);
  }
  /** live changes from the governor; no scene is rebuilt */
  tune(o) {
    Object.assign(this.lv, o);
    if (!this.lv.ao) this.freeTargets();
  }
  dispose() {
    this.freeTargets();
    this.aoQ?.dispose();
    this.mixQ?.dispose();
    for (const e of this.envs.values()) e.dispose();
    this.envs.clear();
    this.r.dispose();
    this.r.forceContextLoss?.();
  }
}
/** soft dark patch where things touch the bench: the apparatus seen from below, blurred */
export class Contact {
  constructor(r, w, d, x, z, n = 256) {
    const hi = 0.75;
    this.r = r;
    this.a = new T.WebGLRenderTarget(n, n);
    this.b = new T.WebGLRenderTarget(n, n, { depthBuffer: false });
    this.cam = new T.OrthographicCamera(-w / 2, w / 2, d / 2, -d / 2, 0, hi);
    this.cam.position.set(x, 0.001, z);
    this.cam.rotation.x = Math.PI / 2;
    this.cam.layers.set(CONTACT);
    this.cam.updateMatrixWorld();
    this.mat = new T.MeshDepthMaterial({ side: T.DoubleSide, blending: T.NoBlending });
    this.mat.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace('gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );', 'gl_FragColor = vec4(0.0, 0.0, 0.0, pow(1.0 - fragCoordZ, 2.6) * 0.9);');
    };
    this.q = new FullScreenQuad(new T.ShaderMaterial({ ...BLUR, uniforms: T.UniformsUtils.clone(BLUR.uniforms), depthTest: false, depthWrite: false, blending: T.NoBlending }));
    this.px = [1 / n, 1 / n];
    const m = (this.m = new T.MeshBasicMaterial({ map: this.a.texture, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.62, color: '#000' }));
    this.plane = new T.Mesh(new T.PlaneGeometry(w, d), m);
    this.plane.rotation.x = -Math.PI / 2;
    this.plane.scale.y = -1;
    this.plane.position.set(x, 0.004, z);
    this.plane.renderOrder = 1;
    this.plane.userData.glOnly = 1;
    m.side = T.DoubleSide;
  }
  update(scene) {
    const r = this.r,
      bg = scene.background,
      fog = scene.fog,
      was = r.shadowMap.autoUpdate,
      nu = r.shadowMap.needsUpdate,
      ca = r.getClearAlpha();
    scene.background = null;
    scene.fog = null;
    r.shadowMap.autoUpdate = false;
    r.shadowMap.needsUpdate = false;
    this.plane.visible = false;
    scene.overrideMaterial = this.mat;
    r.setClearAlpha(0);
    r.setRenderTarget(this.a);
    r.clear();
    r.render(scene, this.cam);
    scene.overrideMaterial = null;
    const u = this.q.material.uniforms;
    for (const k of [1.5, 0.7]) {
      u.tMap.value = this.a.texture;
      u.dir.value.set(this.px[0] * k, 0);
      r.setRenderTarget(this.b);
      this.q.render(r);
      u.tMap.value = this.b.texture;
      u.dir.value.set(0, this.px[1] * k);
      r.setRenderTarget(this.a);
      this.q.render(r);
    }
    r.setRenderTarget(null);
    r.setClearAlpha(ca);
    this.plane.visible = true;
    scene.background = bg;
    scene.fog = fog;
    r.shadowMap.autoUpdate = was;
    r.shadowMap.needsUpdate = nu;
  }
  dispose() {
    this.a.dispose();
    this.b.dispose();
    this.mat.dispose();
    this.q.material.dispose();
    this.q.dispose();
    this.m.dispose();
    this.plane.geometry.dispose();
    this.plane.removeFromParent();
  }
}
