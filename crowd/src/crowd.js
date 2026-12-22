// The crowd: where everyone is, where they're going, and the camera above them.
import * as THREE from 'three';
import { Lens } from './post.js';
import { sky, R as GLOBE } from './sky.js';
import { people, ground, veil, shared, hex } from './people.js';
import { Figures } from './figures.js';

THREE.ColorManagement.enabled = false;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const phone = Math.min(innerWidth, innerHeight) < 640 || matchMedia('(pointer: coarse)').matches && innerWidth < 1100;
const FOV = 26, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class Crowd {
  constructor(canvas, n) {
    this.n = n; this.canvas = canvas;
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, depth: false, powerPreference: 'high-performance' });
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace; this.gl.info.autoReset = true;
    this.gl.autoClear = false; this.lens = new Lens(this.gl); this.world = new THREE.Scene(); this.sky = sky(this.world); this.curl = this.curlTo = 0; this.curlRate = 1.5; this.spin = [0, 0]; this.spinV = [0, .06]; this.focus = null; this.blurry = .8; this.airRate = 2.6; this.moodTo = {}; this.cam = new THREE.PerspectiveCamera(FOV, 1, 1, 3000);
    this.cast = new THREE.Scene(); this.p = people(n, this.cast); this.world.add(ground(), veil(), this.p.body); this.fig = new Figures(this.world, this.cast, phone ? [26, 300] : [110, 900]); this.px = [150, 40]; this.sizes = new Uint16Array(128); this.dir = new THREE.Vector3();
    const f = () => new Float32Array(n);
    Object.assign(this, { x: f(), z: f(), vx: f(), vz: f(), tx: f(), tz: f(), h: f(), th: f(), aw: f(), ta: f(), rate: f().fill(4), kit: f(), card: f(), tc: f(), cc: f(), cd: f(), size: f(), full: f(), sz: f(), hop: f(), y: f(), ty: f(), act: f(), en: f(), te: f(), ph: f(), st: f(), max: f().fill(3), wait: f(), roam: new Uint8Array(n), via: new Array(n).fill(null) });
    for (let i = 0; i < n; i++) { this.size[i] = this.full[i] = this.sz[i] = .93 + Math.random() * .16; this.ph[i] = Math.random() * 6; this.h[i] = this.th[i] = Math.random() * 6; }
    this.kit[0] = 3; this.size[0] = 1.6; this.ta[0] = this.aw[0] = 1;                 // you
    this.waves = []; this.t = 0; this.pointer = null; this.lastMove = -99; this.youAt = [0, 0]; this.push = 1; this.swing = 0; this.scroll = .5; this.turnY = 0; this.track = null; this.fog = null; this.youSize = 0; this.auto = false;
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.view = null; this.from = null; this.blend = 1; this.ray = new THREE.Raycaster(); this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); this.v3 = new THREE.Vector3(); this.here = [0, 0];
    this.groundTo = hex(0xEDEFEC); this.litTo = 1; this.darkTo = 0; this.tintTo = new THREE.Vector3(.7, .78, .77); this.sunTo = new THREE.Vector2(.9, .5); this.youTo = hex(0xFF5426);
    this.resize();
  }
  resize() {
    this.w = this.canvas.clientWidth || innerWidth; this.hh = this.canvas.clientHeight || innerHeight;
    this.gl.setPixelRatio(this.dpr); this.gl.setSize(this.w, this.hh, false); this.lens.size(this.w * this.dpr, this.hh * this.dpr); this.cam.aspect = this.w / this.hh; if (this.view) this.look(this.view, 0, this.track);
  }
  mood({ ground, sky = ground, top = sky, glow = 0, dark = 0, tint, sun = [.9, .5], key = [1.1, 1.06, 1], amb = [.55, .6, .64], air = 0x33CCBB, you = 0xFF5426, lit = 1, space = 0, dust = 0, bloom = .5, cut = .95, blur = .8 }, now) {
    const to = hex(ground); if (!to.equals(this.groundTo)) { shared.uWas.value.copy(this.groundTo); shared.uGround.value.copy(to); shared.uWipe.value.set(this.x[0], this.z[0], now || calm ? 9999 : 0, 1); }
    this.groundTo = to; this.litTo = lit; this.sunTo.set(...sun); this.blurry = blur;
    this.moodTo = { uSky: hex(sky), uTop: hex(top), uGlow: glow ? hex(glow) : new THREE.Vector3(), uTint: new THREE.Vector3(...tint), uKey: new THREE.Vector3(...key), uAmb: new THREE.Vector3(...amb), uAir: hex(air), uYou: hex(you) }; this.numTo = { uDark: dark, uSpace: space, uDust: calm ? 0 : dust }; this.lensTo = { glow: bloom, night: dark * .6 + space * .4 }; this.cutTo = cut;
    if (now) { for (const k in this.moodTo) shared[k].value.copy(this.moodTo[k]); for (const k in this.numTo) shared[k].value = this.numTo[k]; shared.uLit.value = lit; shared.uSun.value.copy(this.sunTo); }
  }

  /* ---------- where people go ---------- */
  // Send people to a list of places. Everyone goes to somewhere on their own side of the ground, so nobody crosses the whole crowd.
  form(pts, { awake = 1, kit = 0, first = 1, time = 1.5, spread = 1.1, out = [90, 190], keep = false, still = false, size = 0, stay = false } = {}) {
    const m = Math.min(pts.length / 2, this.n - first), order = pts.length / 2 > m ? shuffle(pts.length / 2).slice(0, m) : range(pts.length / 2);
    const who = range(m).map(i => i + first), B = 14;
    const span = a => { let lo = 1e9, hi = -1e9; for (const v of a) { if (v < lo) lo = v; if (v > hi) hi = v; } return [lo, hi - lo || 1]; };
    // slice the people and the places into the same number of columns, then match them front to back
    who.sort((a, b) => this.x[a] - this.x[b]); order.sort((a, b) => pts[a * 2] - pts[b * 2]); span([0]);
    const col = Math.ceil(m / B / 4);
    for (let c = 0; c < m; c += col) {
      const A = who.slice(c, c + col).sort((a, b) => this.z[a] - this.z[b]), P = order.slice(c, c + col).sort((a, b) => pts[a * 2 + 1] - pts[b * 2 + 1]);
      for (let k = 0; k < A.length; k++) this.send(A[k], pts[P[k] * 2], pts[P[k] * 2 + 1], time + Math.random() * spread, { awake, kit, still, size });
    }
    if (!keep) for (let i = first + m; i < this.n; i++) {                                // everyone else walks off
      const a = Math.random() * 6.283, r = lerp(out[0], out[1], Math.sqrt(Math.random()));
      this.send(i, Math.cos(a) * r * 1.25, Math.sin(a) * r, time + 1.2 + Math.random(), { awake: 0, roam: 1, gone: !stay });
    }
    return m;
  }
  send(i, x, z, secs = 2, { awake, kit, roam = 0, via = null, still = false, size = 0, gone = false } = {}) {
    this.via[i] = via; const gx = via ? via[0] : x, gz = via ? via[1] : z; if (via) this.via[i] = [...via.slice(2), x, z];
    this.tx[i] = gx; this.tz[i] = gz; this.roam[i] = roam; this.wait[i] = Math.random() * 4; this.tc[i] = 0; this.ty[i] = 0; this.te[i] = 0;
    const d = via ? Math.hypot(gx - this.x[i], gz - this.z[i]) + Math.hypot(x - gx, z - gz) : Math.hypot(x - this.x[i], z - this.z[i]);
    this.max[i] = Math.max(2.2, d / secs * 1.35);
    if (awake != null) this.ta[i] = awake; if (kit != null) this.kit[i] = kit; this.sz[i] = gone ? 0 : size || this.full[i];
    this.th[i] = still ? 0 : (Math.random() - .5) * 1.4;
    if (calm) { this.x[i] = x; this.z[i] = z; this.tx[i] = x; this.tz[i] = z; this.via[i] = null; this.roam[i] = 0; this.aw[i] = this.ta[i]; this.size[i] = this.sz[i]; }
  }
  wave(x, z, speed = 90, hit) { if (!calm || hit) this.waves.push({ x, z, r: 0, speed, hit }); }

  /* ---------- the camera ---------- */
  // Frame a box of ground (w x d, centred on at) inside a region of the screen [left, top, right, bottom], 0..1
  look(v, secs = 1.8, track = null) {
    this.view = v; this.track = track; this.swing = v.swing ?? .22; const goal = track ? track() : this.solve(v);
    if (!this.now || !secs || calm) { this.now = goal; this.blend = 1; } else { this.from = { ...this.now }; this.blend = 0; this.secs = secs; }
    this.goal = goal;
  }
  solve(v) {
    const at = v.at || [0, 0], pitch = v.pitch * Math.PI / 180, yaw = (v.yaw || 0) * Math.PI / 180, R = v.region || [0, 0, 1, 1];
    if (v.dist) return { x: at[0], y: v.y || 0, z: at[1], pitch, yaw, dist: v.dist, ox: 0, oy: 0, fov: v.fov || FOV };
    const c = { x: at[0], y: 0, z: at[1], pitch, yaw, dist: 100, ox: 0, oy: 0, fov: v.fov || FOV }, half = [v.w / 2, v.d / 2], hi = v.high || 1.5; let lo = 10, up = 1600, b;
    const box = () => { this.place(c); let l = 9, r = -9, t = -9, bt = 9; for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [0, hi]) { this.v3.set(at[0] + sx * half[0], y, at[1] + sz * half[1]).project(this.cam); l = Math.min(l, this.v3.x); r = Math.max(r, this.v3.x); t = Math.max(t, this.v3.y); bt = Math.min(bt, this.v3.y); } return [l, r, bt, t]; };
    const rw = (R[2] - R[0]) * 2, rh = (R[3] - R[1]) * 2;
    for (let k = 0; k < 26; k++) { c.dist = (lo + up) / 2; b = box(); if (b[1] - b[0] > rw || b[3] - b[2] > rh || b[1] - b[0] < 0) lo = c.dist; else up = c.dist; }
    c.dist = up; b = box(); c.ox = (R[0] + R[2]) - 1 - (b[0] + b[1]) / 2; c.oy = 1 - (R[1] + R[3]) - (b[2] + b[3]) / 2; return c;
  }
  place(c) {
    const k = this.cam, r = Math.cos(c.pitch) * c.dist; k.position.set(c.x + Math.sin(c.yaw) * r, c.y + Math.sin(c.pitch) * c.dist, c.z + Math.cos(c.yaw) * r);
    k.up.set(-Math.sin(c.yaw) * Math.sin(c.pitch), Math.cos(c.pitch), -Math.cos(c.yaw) * Math.sin(c.pitch)); k.lookAt(c.x, c.y, c.z);
    k.fov = c.fov; k.near = Math.max(.4, c.dist * .04); k.far = c.dist * 8 + 400; k.updateProjectionMatrix(); k.projectionMatrix.elements[8] = -c.ox; k.projectionMatrix.elements[9] = -c.oy; k.projectionMatrixInverse.copy(k.projectionMatrix).invert(); k.updateMatrixWorld();
  }
  gaze(x, z, h = .5, on = 1) { this.look2 = [x, z, on, h]; }
  screen(x, y, z) { this.v3.set(x, y, z).project(this.cam); return [(this.v3.x + 1) / 2 * this.w, (1 - this.v3.y) / 2 * this.hh]; }
  toGround(px, py) { this.ray.setFromCamera({ x: px / this.w * 2 - 1, y: 1 - py / this.hh * 2 }, this.cam); const p = this.ray.ray.intersectPlane(this.plane, this.v3); return p && [p.x, p.z]; }

  /* ---------- every frame ---------- */
  step(dt) {
    this.t += dt; const { x, z, vx, vz, tx, tz, h, th, aw, ta, hop, ph, st, max, roam, via, wait, card, tc, cc, cd, size, n } = this, k = 1 - Math.exp(-dt * 7);
    // light and colour
    const e = 1 - Math.exp(-dt * 3.2), wp = shared.uWipe.value; shared.uTime.value = calm ? 0 : this.t; const ea = 1 - Math.exp(-dt * this.airRate); for (const k in this.moodTo) shared[k].value.lerp(this.moodTo[k], ea); for (const k in this.numTo) shared[k].value = lerp(shared[k].value, this.numTo[k], ea); shared.uSun.value.lerp(this.sunTo, e); shared.uSunDir.value.set(-shared.uSun.value.x, 1, -shared.uSun.value.y).normalize(); const LU = this.lens.out.uniforms; for (const k in this.lensTo) LU[k].value = lerp(LU[k].value, this.lensTo[k], ea); this.lens.bright.uniforms.cut.value = this.cutTo; LU.time.value = this.t % 10; this.lens.dip = Math.max(0, this.lens.dip - dt * 1.5); this.sky.step(dt);
    if (this.look2) { const g = shared.uGaze.value, e2 = 1 - Math.exp(-dt * 5), L = this.look2; g.x = lerp(g.x, L[0], e2); g.y = lerp(g.y, L[1], e2); g.z = lerp(g.z, L[2], e2); g.w = lerp(g.w, L[3], e2); }
    // the ground, curling up and turning
    this.curl = calm ? this.curlTo : this.curlTo > this.curl ? Math.min(this.curlTo, this.curl + dt * this.curlRate / GLOBE) : Math.max(this.curlTo, this.curl - dt * this.curlRate / GLOBE * Math.max(.06, this.curl * GLOBE)); if (this.curl < .00008 && !this.curlTo) this.curl = 0; shared.uBend.value = this.curl;
    if (!this.held && !calm) { this.spinV[0] *= Math.exp(-dt * 1.6); this.spinV[1] += (.07 - this.spinV[1]) * (1 - Math.exp(-dt * 1.2)); this.spin[0] += this.spinV[0] * dt; this.spin[1] += this.spinV[1] * dt; if (this.curlTo) this.spin[0] *= Math.exp(-dt * .5); } if (!this.curlTo) { this.spin[0] *= Math.exp(-dt * 3); this.spin[1] -= Math.round(this.spin[1] / 6.28319) * 6.28319; this.spin[1] *= Math.exp(-dt * 3); }
    { const [a, b] = this.spin, m = new THREE.Matrix4().makeRotationX(a).multiply(new THREE.Matrix4().makeRotationY(b)); shared.uSpin.value.setFromMatrix4(m); }
    shared.uLit.value = lerp(shared.uLit.value, this.litTo, 1 - Math.exp(-dt * 5)); if (wp.z < 9000) { wp.z += (this.D || 60) * dt * (.5 + wp.z / (this.D || 60) * 3); wp.w = Math.max(.6, wp.z * .04); if (wp.z > 3000) wp.z = 9999; } 
    // camera
    const Q = ['x', 'y', 'z', 'pitch', 'yaw', 'ox', 'oy', 'fov'], goal = this.track ? this.track() : this.goal;
    if (this.blend < 1) { this.blend = Math.min(1, this.blend + dt / this.secs); const b = this.blend, s = b < .5 ? 4 * b * b * b : 1 - Math.pow(-2 * b + 2, 3) / 2, c = this.now; for (const q of Q) c[q] = lerp(this.from[q], goal[q], s); c.dist = Math.exp(lerp(Math.log(this.from.dist), Math.log(goal.dist), s)); }
    else if (this.track) { const s = calm ? 1 : 1 - Math.exp(-dt * 4.5); for (const q of [...Q, 'dist']) this.now[q] = lerp(this.now[q], goal[q], s); }
    this.turnY += ((this.scroll - .5) * this.swing - this.turnY) * (1 - Math.exp(-dt * 4));
    const c = { ...this.now }; if (!calm) { c.yaw += Math.sin(this.t * .11) * .02 + this.turnY; c.pitch = Math.min(1.55, c.pitch + Math.sin(this.t * .08) * .006); }
    this.place(c); const LV = this.lens.out.uniforms.lens.value, fo = this.focus ?? c.dist; LV.x = lerp(LV.x, fo, 1 - Math.exp(-dt * 5)); LV.y = 1.5; LV.z = .22; LV.w = lerp(LV.w, this.lite ? 0 : this.blurry, 1 - Math.exp(-dt * 3)); const D = c.dist * Math.tan(c.fov * Math.PI / 360) / Math.tan(FOV * Math.PI / 360), fg = shared.uFog.value, F = this.fog || [c.dist * 1.35, c.dist * 2.5], fe = calm ? 1 : 1 - Math.exp(-dt * 3); fg.x = lerp(fg.x, F[0], fe); fg.y = lerp(fg.y, F[1], fe); this.D = D;
    // you: follow the pointer, or wander if nobody's driving
    const idle = this.t - this.lastMove > 5; let g = null;
    if (this.pointer && !idle && !this.auto) g = this.toGround(...this.pointer);
    if (g) { const lim = this.bounds; this.here = lim ? [clamp(g[0], -lim[0], lim[0]), clamp(g[1], -lim[1], lim[1])] : g; } else if (this.path) this.here = this.path(this.t); else this.here = this.youAt;
    const reach = this.pace || D * (idle ? .22 : 1.1), dx0 = this.here[0] - x[0], dz0 = this.here[1] - z[0], d0 = Math.hypot(dx0, dz0), sp0 = Math.min(d0 * 6, reach); this.size[0] = lerp(this.size[0], this.youSize || clamp(D * .0125, 1.15, 3.4), k);
    vx[0] = lerp(vx[0], d0 > .05 ? dx0 / d0 * sp0 : 0, k * 1.4); vz[0] = lerp(vz[0], d0 > .05 ? dz0 / d0 * sp0 : 0, k * 1.4);
    const Y = [x[0], z[0]], R = clamp(D * .024, 1.6, 6) * this.push, R2 = R * R;
    for (const w of this.waves) { w.p = w.r; w.r += w.speed * dt; } this.waves = this.waves.filter(w => w.r < 420);
    const A = this.p.attr.iA.array, B = this.p.attr.iB.array, C = this.p.attr.iC.array, E = this.p.attr.iD.array, S = this.p.attr.iS.array, FG = this.fig, { fit, head } = this.p, { y, ty, act, en, te } = this, cam = this.cam.position, foc = this.hh / (2 * Math.tan(c.fov * Math.PI / 360)) * 1.8, wide = Math.max(1.4, this.w / this.hh * 1.25 + .3) * Math.tan(c.fov * Math.PI / 360), fw = this.cam.getWorldDirection(this.dir), need = [this.lite ? 400 : this.px[0], this.lite ? 90 : this.px[1]], sizes = this.sizes.fill(0); FG.begin();
    const damp = 1 - Math.exp(-dt * 6), up = Math.max(1, D * .009);
    for (let i = 0; i < n; i++) {
      if (i) {
        let dx = tx[i] - x[i], dz = tz[i] - z[i]; const d = Math.sqrt(dx * dx + dz * dz);
        if (via[i] && d < 2.2) { const q = via[i]; tx[i] = q[0]; tz[i] = q[1]; via[i] = q.length > 2 ? q.slice(2) : null; }
        else if (roam[i] && d < .6 && (wait[i] -= dt) < 0) { wait[i] = 2 + Math.random() * 7; const a = Math.random() * 6.283, r = 3 + Math.random() * 9; tx[i] += Math.cos(a) * r; tz[i] += Math.sin(a) * r; max[i] = 1.3 + Math.random(); }
        const s = Math.min(d * (via[i] ? 9 : 3.4), max[i]) / (d || 1); vx[i] += (dx * s - vx[i]) * damp; vz[i] += (dz * s - vz[i]) * damp;
        const rx = x[i] - Y[0], rz = z[i] - Y[1], r2 = rx * rx + rz * rz;
        if (r2 < R2 && R > 0) { const r = Math.sqrt(r2) || .1, f = (1 - r / R) * R * 9 * dt * 6; vx[i] += rx / r * f; vz[i] += rz / r * f; }
      }
      x[i] += vx[i] * dt; z[i] += vz[i] * dt;
      const sp = Math.sqrt(vx[i] * vx[i] + vz[i] * vz[i]);
      ph[i] += Math.min(17, 2.4 + sp * 2.3) * dt * (sp > .15 ? 1 : 0); st[i] += (Math.min(1, sp * .8) - st[i]) * k;
      let want = sp > .5 ? Math.atan2(vx[i], vz[i]) : th[i], dh = want - h[i]; dh -= Math.round(dh / 6.28319) * 6.28319; h[i] += dh * k;
      if (i) size[i] += (this.sz[i] - size[i]) * (1 - Math.exp(-dt * 2.6));
      aw[i] += (ta[i] - aw[i]) * (1 - Math.exp(-dt * this.rate[i]));
      if (hop[i] > 0) hop[i] = Math.max(0, hop[i] - dt * 1.9);
      for (const w of this.waves) { const wx = x[i] - w.x, wz = z[i] - w.z, r = Math.sqrt(wx * wx + wz * wz); if (r >= w.p && r < w.r) { if (w.hit) w.hit(i, r); else if (aw[i] > .3) hop[i] = 1; } }
      if (cd[i] > 0) cd[i] -= dt; else card[i] += (tc[i] - card[i]) * (1 - Math.exp(-dt * 9));
      const j = i * 4; A[j] = x[i]; A[j + 1] = z[i]; A[j + 2] = h[i]; A[j + 3] = Math.sin(hop[i] * Math.PI) * .8 * up + y[i];
      B[j] = aw[i]; B[j + 1] = ph[i]; B[j + 2] = st[i]; B[j + 3] = size[i]; C[j] = this.kit[i]; C[j + 1] = card[i]; C[j + 2] = cc[i]; C[j + 3] = Math.min(1, hop[i] * 2.5);
      y[i] += (ty[i] - y[i]) * (1 - Math.exp(-dt * 3)); en[i] += (te[i] - en[i]) * k; E[j] = act[i]; E[j + 2] = y[i]; E[j + 3] = en[i];
      const cx = x[i] - cam.x, cy = y[i] + 1 - cam.y, cz = z[i] - cam.z;
      let close = 0; if (!this.curl && size[i] > .05) { const z0 = cx * fw.x + cy * fw.y + cz * fw.z; if (z0 > .3) { const px = foc * size[i] / z0, off = cx * cx + cy * cy + cz * cz - z0 * z0, lim = z0 * wide + 3 * size[i]; if (px > 20 && off < lim * lim) sizes[Math.min(127, Math.log2(px) * 10 | 0)]++; if (px > need[1] && off < lim * lim) { let t = px > need[0] ? 0 : 1; if (t === 0 && !FG.room(0)) t = 1; if (FG.room(t)) { close = 1; E[j + 1] = 1; FG.put(t, fit[i], head[i], j, A, B, C, E, S); } } } } E[j + 1] = close;
    }
    for (const q of ['iA', 'iB', 'iC', 'iD']) this.p.attr[q].needsUpdate = true;
    FG.end();
    // the biggest people on screen always get the best models: find the size at which we'd run out
    for (let t = 0, sum = 0, b = 127, room = 0; t < 2; t++) { room += FG.caps[t] * .94; while (b >= 0 && sum + sizes[b] <= room) sum += sizes[b--]; const at = Math.max([phone ? 210 : 135, phone ? 34 : 25][t], b < 0 ? 0 : 2 ** ((b + 1) / 10)); this.px[t] = at > this.px[t] ? at : Math.max(at, this.px[t] * .98); }
  }
  draw() { this.lens.draw(this.world, this.cam, this.cast); }
  // If a device can't keep up, soften the picture before dropping people
  slower() { if (this.dpr > 1) { this.dpr = Math.max(1, this.dpr - .5); this.resize(); return true; } this.lite = 1; return false; }
}
export const range = n => Array.from({ length: n }, (_, i) => i);
export const shuffle = n => { const a = range(n); for (let i = n - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
