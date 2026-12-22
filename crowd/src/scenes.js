// What the crowd does in each part of the page.
import * as THREE from 'three';
import { solid, hex } from './people.js';
import { calm, phone } from './crowd.js';
import { R as GLOBE } from './sky.js';
import { text, icon, bar, scatter, around, cards } from './shapes.js';
import { bowl, seats, W, H } from './bowl.js';
import { stadium, seatAt, RISE, DEEP } from './stadium.js';
import { sound } from './sound.js';
import { shared } from './people.js';
import face from './face.json';

const rnd = (a, b) => a + Math.random() * (b - a);
// One long day, from the dark to the dark. sun is how far a shadow falls for each metre of height, so big numbers mean a low sun.
export const MOODS = {
  asleep: { ground: 0x15A396, sky: 0x020807, top: 0x010504, glow: 0x2A1206, dark: 1, space: 1, tint: [.5, .6, .62], sun: [1.25, .12], key: [1.7, 1.35, 1.05], amb: [.1, .2, .22], air: 0x2FD6C4, fg: '#F2F7F5', bg: '#020807', bloom: .8, cut: .55, blur: 0 },
  sunrise: { ground: 0xE6E2DA, sky: 0xFFC79C, top: 0x9CCFD2, glow: 0xFF7A33, tint: [.6, .7, .76], sun: [1.0, 1.9], key: [1.22, 1.0, .82], amb: [.54, .62, .7], fg: '#0B1B1A', bg: '#F1E6DB', bloom: .35, cut: 1.0, blur: .9, dust: .5 },
  mist: { ground: 0x0B7F76, sky: 0x4FB8A6, top: 0x04524F, glow: 0xFFA25E, dark: 1, tint: [.6, .74, .76], sun: [1.6, 2.4], key: [1.3, 1.05, .82], amb: [.36, .56, .58], fg: '#FFFFFF', bg: '#06605B', bloom: .55, cut: .95, blur: 1, dust: 1 },
  morning: { ground: 0x0C847A, sky: 0xFFB27C, top: 0x0A5E5C, glow: 0xFF8A3C, dark: 1, tint: [.58, .7, .72], sun: [-.55, 5], key: [1.35, 1.04, .78], amb: [.36, .54, .56], fg: '#FFFFFF', bg: '#0A5E5C', bloom: .6, cut: .98, blur: .8, dust: .7 },
  chalk: { ground: 0xF0F1EE, sky: 0xDDEFEC, top: 0x9FD4D0, glow: 0x3A2414, tint: [.7, .79, .8], sun: [.95, .55], key: [1.12, 1.05, .96], amb: [.52, .6, .64], fg: '#0B1B1A', bg: '#EFF1EE', bloom: .25, cut: 1.05, blur: .9 },
  aqua: { ground: 0x9FDCD1, sky: 0xE4F6F0, top: 0x5CB9B0, glow: 0x4A2C14, tint: [.6, .77, .79], sun: [1.3, .7], key: [1.16, 1.05, .92], amb: [.48, .6, .64], fg: '#0B1B1A', bg: '#A3DDD3', bloom: .3, cut: 1.05, blur: .35 },
  golden: { ground: 0x0A756D, sky: 0xFF9A5C, top: 0x07504E, glow: 0xFF6A26, dark: 1, tint: [.55, .68, .72], sun: [2.3, 1.1], key: [1.4, 1.0, .7], amb: [.34, .52, .56], fg: '#FFFFFF', bg: '#0A6962', bloom: .5, cut: 1, blur: .9 },
  night: { ground: 0x071412, sky: 0x050F0E, top: 0x020706, dark: 1, tint: [.4, .45, .45], sun: [.5, .4], key: [1.05, 1.1, 1.06], amb: [.42, .5, .5], fg: '#EDF3F0', bg: '#040C0B', lit: .16, bloom: 1, cut: .86, blur: .55, dust: .35 },
  awake: { ground: 0xF24A1C, sky: 0x020807, top: 0x010504, glow: 0x3A1406, dark: 1, space: 1, tint: [.72, .5, .5], sun: [1.3, -.75], key: [1.3, 1.08, .92], amb: [.24, .26, .28], air: 0xFF6A30, you: 0xFFFFFF, fg: '#F2F7F5', bg: '#020807', bloom: .7, cut: 1.12, blur: 0 },
};
// Where the crowd sits on screen: beside the words on a wide screen, above them on a tall one
const tall = () => innerWidth < 820 || innerWidth / innerHeight < 1, up = () => innerWidth / innerHeight < 1;
const beside = () => tall() ? [.05, .1, .95, .5] : [.42, .13, .97, .94];

export function scenes(C, ui) {
  const N = C.n - 1, S = {};
  const say = (str, o = {}) => { const box = tall() ? { w: 84, h: 62 } : o.box || { w: 150, h: 60 }; return text(str, { ...box, n: Math.floor(N * (o.fill || 1)), gap: o.gap || .8, stretch: o.stretch || 1.28 }); };
  const bounds = p => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); c = Math.min(c, p[i + 1]); d = Math.max(d, p[i + 1]); } return { w: b - a + 3, d: d - c + 3 }; };
  const spell = (str, { region = beside(), pitch = 58, secs = 1.8, ...o } = {}) => { const p = say(str, o), b = bounds(p); C.form(p, { kit: -1, out: [Math.max(b.w * .62, 70), 210], ...o }); C.look({ ...b, d: b.d + (tall() ? 18 : 0), pitch, region, fov: tall() ? 26 : 32 }, secs); if (tall()) C.youAt = [b.w * .3, b.d / 2 + 5]; return b; };
  const sign = (name, { region = beside(), size = 78, pitch = 62 } = {}) => { const p = icon(name, { size, n: N, gap: .84 }); C.form(p, { kit: -1, out: [85, 200] }); C.look({ w: size, d: size, pitch, region }); };
  // the play, acted out: the people who love that thing, asleep, then on their way to you
  const launch = (love, name) => { clearTimeout(launch.t); const p = icon(love, { size: 78, n: N, gap: .84 }); C.form(p, { out: [85, 200], awake: 0 }); C.look({ w: 78, d: 78, pitch: 62, region: beside() }, 1.4); if (tall()) C.youAt = [20, 44];
    launch.t = setTimeout(() => { if (!S.brief.on) return; sound.roar(.8, 3); C.wave(C.x[0], C.z[0], 60, i => { C.ta[i] = 1; C.hop[i] = calm ? 0 : 1; }); launch.t = setTimeout(() => S.brief.on && spell(name, { box: { w: 112, h: 70 }, secs: 2.4, time: 2 }), calm ? 0 : 2300); }, calm ? 0 : 2300); };
  Object.assign(ui, { spell, sign, launch });

  const eye = (x, y, z, up, fov, ox = 0, oy = 0) => ({ x, y: y + Math.sin(up) * 40, z: z - Math.cos(up) * 40, pitch: -up, yaw: 0, dist: 40, fov, ox, oy });
  const ease = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };

  // people spread evenly over a little planet, and somewhere to look at it from
  const world = (o = {}) => { const p = []; for (let i = 0; i < N; i++) { const t = Math.acos(1 - 2 * (i + .5) / N) , a = i * 2.39996; p.push(Math.cos(a) * t * GLOBE, Math.sin(a) * t * GLOBE); } for (let i = 0; i < N; i++) C.send(i + 1, p[i * 2], p[i * 2 + 1], 2 + Math.random(), { awake: 0, size: rnd(1.5, 1.8), ...o }); };
  const orbit = (dist, ox, oy, up = .16) => ({ x: 0, y: -GLOBE, z: 0, pitch: up, yaw: 0, dist, fov: 34, ox, oy });

  /* 1. Hello: out of space, down to a name, then eye to eye. They're asleep until you reach them */
  S.hello = { mood: 'sunrise',
    land(secs) {
      const p = say('MATT KING', { box: { w: 162, h: up() ? 90 : 62 }, stretch: up() ? 1.3 : 2.5 }), b = bounds(p); C.curlTo = 0; C.youAt = up() ? [0, b.d * .5 + 13] : [b.w * .36, b.d * .5 + 10]; C.path = null; C.push = 1; C.youSize = 0;
      C.form(p, { kit: -1, time: 1.9, spread: 1, out: [100, 210] }); C.look({ ...b, d: b.d + (up() ? 30 : 0), pitch: up() ? 58 : 40, fov: up() ? 26 : 32, swing: 0, region: up() ? [.04, .2, .96, .7] : [.06, .2, .94, .8] }, secs);
    },
    // the line-up: rows of people going back to the horizon, all of them facing you
    line(secs) {
      C.curlTo = 0; C.push = 0; C.auto = true; C.youSize = 1.04; C.pace = 34; C.youAt = up() ? [0, .8] : [1.15, .7]; C.path = null; const p = [], wide = up() ? 2.7 : 7.4 * Math.max(1, innerWidth / innerHeight / 1.68), near = up() ? 13 : 10.2;
      for (let r = 0; p.length < N * 2; r++) { const z = -r * (.95 + r * .02) - (r ? .15 : 0), w = wide * (1 + -z / near) + 2.4, g = .8 + r * .006, m = Math.ceil(w / g); for (let k = 0; k < m && p.length < N * 2; k++) { const x = (k - (m - 1) / 2) * g + (r % 2 ? g / 2 : 0) + rnd(-.09, .09); if (r === 0 && Math.abs(x - C.youAt[0]) < .55) continue; p.push(x, z + rnd(-.16, .16)); } }
      this.p = p; C.form(p, { time: secs ? 1.7 : 1, spread: .5, awake: 0, out: [100, 200] }); for (let i = 1; i < C.n; i++) { C.th[i] = rnd(-.3, .3); if (!secs) { C.x[i] = C.tx[i]; C.z[i] = C.tz[i]; C.h[i] = C.th[i]; C.vx[i] = C.vz[i] = 0; C.aw[i] = C.ta[i] = 0; } } if (!secs) { C.x[0] = C.youAt[0]; C.z[0] = C.youAt[1]; }
      C.th[0] = -.12; this.front = []; for (let i = 1; i < C.n; i++) if (C.tz[i] > -9) this.front.push(i); this.from = C.t + (secs ? secs * .8 : .2); this.nxt = 0; this.lined = true;
      C.look({ swing: 0 }, secs, () => { const far = Math.max(0, (C.now?.dist || near) - near); C.fog = [11 + far * 1.1, 64 + far * 2.4]; const s = calm ? 0 : Math.sin(C.t * .16) * .05, q = ui.prog(); return up() ? { x: 0, y: 1.9, z: 0, pitch: .07 + q * .1, yaw: s * .6, dist: near, fov: 24, ox: 0, oy: -.5 } : { x: 0, y: 1.75 + q * .5, z: 0, pitch: .055 + q * .12, yaw: s + (C.lean || 0) * .05, dist: near - q * 1.2, fov: 24, ox: 0, oy: innerHeight < 500 ? -.36 : -.2 }; });
    },
    up(i) { if (C.ta[i]) return; C.ta[i] = 1; C.rate[i] = 5; C.hop[i] = calm || Math.random() < .6 ? 0 : .5; if (Math.random() < .4) sound.pop(); },
    enter(first) {
      this.lined = false; this.tick = this.live;
      if (!(first && !calm && document.documentElement.classList.contains('intro'))) { ui.risen(); C.curl = first ? 0 : C.curl; return this.line(first ? 0 : 2); }
      // a small dark planet, and everyone on it asleep
      C.curl = C.curlTo = 1 / GLOBE; C.spinV = [0, .16]; world({ still: false }); for (let i = 1; i < C.n; i++) { C.x[i] = C.tx[i]; C.z[i] = C.tz[i]; C.size[i] = C.sz[i]; C.h[i] = C.th[i] = rnd(0, 6); } C.x[0] = C.z[0] = 0; C.youAt = [0, 0]; C.youSize = 3; C.size[0] = 3; ui.mood('asleep', true);
      const far = up() ? 330 : 172; let go = 0; const t0 = C.t; C.look({ swing: 0 }, 0, () => orbit(far - Math.min(26, (C.t - t0) * 6), 0, up() ? .12 : -.02));
      this.skip = () => { if (go < 2) { go = 2; ui.line(3); ui.mood('sunrise'); C.airRate = 2.6; this.line(1.8); this.tick = this.live; ui.risen(); } };
      this.tick = () => { const t = C.t - t0; if (t > .4) ui.line(1); if (t > 2.2) ui.line(2); if (t > 4) ui.line(3); if (!go && t > 3.9) { go = 1; C.airRate = 1.3; ui.mood('sunrise'); this.land(3.4); } if (go < 2 && t > 8.1) { go = 2; this.line(2.9); } if (t > 10.3) { this.tick = this.live; C.airRate = 2.6; ui.risen(); } };
    },
    live(dt) {
      if (!this.lined || C.t < this.from) return; const P = C.pointer, fresh = P && C.t - C.lastMove < 4;
      // everyone who's up looks at your cursor. Reach someone who isn't, and they wake
      const nx = P ? P[0] / C.w * 2 - 1 : 0; C.lean = (C.lean || 0) + ((fresh ? nx : 0) - (C.lean || 0)) * (1 - Math.exp(-dt * 2)); C.gaze(fresh ? nx * (up() ? 2 : 4.4) : 0, fresh ? 3.2 : 9, fresh ? (P[1] / C.hh) : .5);
      if (fresh) for (const i of this.front) if (!C.ta[i]) { const [sx, sy] = C.screen(C.x[i], 1.2, C.z[i]), dy = (sy - P[1]) * .55, r = 70; if ((sx - P[0]) ** 2 + dy * dy < r * r) this.up(i); }
      if (C.t > this.nxt) { this.nxt = C.t + (calm ? 0 : .34); let best = 0, bd = 1e9; for (const i of this.front) if (!C.ta[i]) { const d = Math.hypot(C.x[i] - C.x[0], (C.z[i] - C.z[0]) * 1.4) * (.55 + ((i * 7919) % 97) / 97); if (d < bd) { bd = d; best = i; } } if (best && bd < (up() ? 5 : 6.4)) this.up(best); }
    },
    leave() { this.tick = null; this.skip = null; C.airRate = 2.6; C.curlTo = 0; C.auto = false; C.push = 1; C.youSize = 0; C.pace = 0; C.fog = null; C.gaze(0, 0, .5, 0); ui.risen(); } };

  /* 2. Dormant demand: you walk through an empty-looking place, and whoever you wake comes with you */
  S.dormant = { mood: 'mist', enter() {
      const W = 132, H = 104, m = this.m = Math.min(N, phone ? 1300 : 2300), p = []; this.found = 0; this.next = []; this.done = 0; this.wide = 0; this.gang = []; this.slots = around(0, 0, m, 2.6, 1.25);
      while (p.length < m * 2) { const x = rnd(-W / 2, W / 2), z = rnd(-H / 2, H / 2); if (Math.hypot(x, z) > 7) p.push(x, z); }
      C.form(p, { awake: 0, time: 1.2, spread: .8, out: [130, 220] }); C.push = 0; C.youAt = [0, 0]; C.youSize = 1.12; C.pace = 11; C.bounds = [W / 2 - 6, H / 2 - 6]; C.fog = [34, 110];
      C.path = t => [Math.sin(t * .23) * W * .33, Math.sin(t * .37 + .6) * H * .3]; this.at = C.t + 1.4; sound.level(.03);
      // over your shoulder, pulling back as more people join you
      C.look({ swing: 0 }, 2.6, () => { const w = this.wide, f = [20, 66]; C.fog = [f[0] + w * 1.6, f[1] + w * 4]; return { x: C.x[0], y: 1.35 + w * .02, z: C.z[0], pitch: .115 + Math.min(.52, w * .01), yaw: Math.sin(C.t * .07) * .3, dist: (tall() ? 13.5 : 10) + w * 1.25, ox: 0, oy: tall() ? .02 : -.08, fov: 34 }; });
    },
    wake(i) { if (!i || i > this.m || C.ta[i]) return; C.ta[i] = 1; C.hop[i] = calm ? 0 : 1; C.th[i] = Math.atan2(C.x[0] - C.x[i], C.z[0] - C.z[i]); this.found++; this.gang.push([i, C.t + rnd(.5, 1)]); if (Math.random() < .3) sound.pop(); if (Math.random() < .56) this.next.push([C.t + rnd(.4, 1.3), i]); },
    tick(dt) {
      if (C.t < this.at) return; const x = C.x[0], z = C.z[0], r = 3.6 + Math.sqrt(this.found) * .3;
      for (let i = 1; i <= this.m; i++) if (!C.ta[i]) { const d = (C.x[i] - x) ** 2 + (C.z[i] - z) ** 2; if (d < r * r) this.wake(i); }
      // people bring people
      while (this.next.length && this.next[0][0] < C.t) { const [, i] = this.next.shift(); let best = 0, bd = 60; for (let k = 0; k < 160; k++) { const j = 1 + Math.random() * this.m | 0; if (C.ta[j]) continue; const d = (C.x[j] - C.x[i]) ** 2 + (C.z[j] - C.z[i]) ** 2; if (d < bd) { bd = d; best = j; } } this.wake(best); }
      // they walk with you, a little behind
      const v = Math.hypot(C.vx[0], C.vz[0]) || 1, bx = -C.vx[0] / v * 2.5, bz = -C.vz[0] / v * 2.5;
      this.gang.forEach(([i, t], q) => { if (C.t < t) return; C.tx[i] = x + this.slots[q * 2] + bx; C.tz[i] = z + this.slots[q * 2 + 1] + bz; C.max[i] = 9 + (i % 5) * .7; });
      this.wide += (Math.sqrt(this.found) - this.wide) * (1 - Math.exp(-dt * 1.2));
      if ((this.foot = (this.foot || 0) - dt) < 0 && v > 1.5) { this.foot = .3; sound.step(); } sound.level(.03 + Math.min(.4, this.found / this.m * .5));
      if (!this.done && this.found > this.m * .97) { this.done = 1; sound.roar(.9, 2.6); if (!calm) C.sky.throw(x, 1, z, 30, .55); for (const [i] of this.gang) { C.act[i] = 2; C.te[i] = calm ? 0 : 1; } }
      ui.found(this.found, this.m);
    },
    all() { if (this.m) { sound.roar(.6, 2); C.wave(C.x[0], C.z[0], 46, i => this.wake(i)); } },
    leave() { C.path = null; C.push = 1; C.youSize = 0; C.pace = 0; C.bounds = null; C.fog = null; } };

  /* 3. The press conference: 300 views a person, queueing to scale. You stand at the front, then rise to see how far back it goes */
  S.eala = { mood: 'morning', enter() {
      const counts = [2253, 233, 217], deep = 8, g = 1.02, step = tall() ? 10 : 12.5, p = [];
      counts.forEach((c, i) => { const q = bar(c, deep, 0, (i - 1) * step, g); for (let k = 0; k < q.length; k += 2) p.push(q[k + 1], -q[k]); });
      C.form(p, { out: [160, 300], time: 1.8, still: true }); this.q = ui.prog(); C.youAt = [step / 2, 3]; C.youSize = 1.12; C.pace = 12; C.fog = [90, 330]; C.push = .4; sound.level(.24);
      C.look({ swing: 0 }, 2.6, () => { const q = this.q; return tall() ? eye(0, 6 + q * 30, 50 + q * 14, -.05 - q * .24, 52, 0, .62 - q * .1) : eye(0, 3.6 + q * 28, 48 + q * 5, -.01 - q * .28, 40, .43, -.02 + q * .12); });
      ui.pins(counts.map((c, i) => [(i - 1) * step, 0, tall() ? 5 : 3.4]));
    }, tick(dt) { this.q += (ease(.05, .85, ui.prog()) - this.q) * (1 - Math.exp(-dt * 4)); }, leave() { ui.pins(null); C.youSize = 0; C.pace = 0; C.fog = null; C.push = 1; } };

  /* 4. The side door: a stadium with one obvious way in */
  const BW = bowl(), G = BW.group; C.world.add(G);
  const DW = 9, parts = [{ u: BW.u }];
  const box = (w, h, d, x, z, col) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); const m = solid(g, hex(col)); m.position.set(x, 0, z); G.add(m); parts.push(m); return m; };
  const DOORS = [['music', -W / 2, -13, 1], ['fashion', -W / 2, 14, 1], ['film', -28, H / 2, 0], ['food', 28, H / 2, 0], ['creators', W / 2, -13, 1], ['gaming', W / 2, 14, 1], ['front', 0, H / 2, 0]];
  const leaf = {}; for (const [k, x, z, side] of DOORS) { const slab = (w, h, d, col) => side ? box(d, h, w, x, z, col) : box(w, h, d, x, z, col); slab(DW + 2.4, 8.4, 2.6, 0xF4F5F1); slab(DW, 6.9, 3, 0x05201E); if (k !== 'front') leaf[k] = slab(DW, 6.9, 3.4, 0xFF5426); }
  S.door = { mood: 'chalk', ask: [], open: new Set(), all() { return new Set([...this.open, ...this.ask, 'front']).size > 6; }, enter() {
      G.visible = true; this.rise = 0; this.up = true; this.in = 0; this.total = 0; this.open = new Set(); C.push = .8; C.youAt = [9, H / 2 + 10]; this.free = seats(Math.min(N, 5400) * .148 * 6.5); this.place = {};
      const each = Math.floor(Math.min(N, 5400) * .148), front = Math.floor(each * .42); this.crowd = {}; let i = 1;
      for (const [k, x, z, side] of DOORS) {
        const c = k === 'front' ? front : each, list = this.crowd[k] = [];
        for (let q = 0; q < c && i < C.n; q++, i++) { const far = 5 + Math.pow(Math.random(), .8) * (side ? 19 : 17), wide = rnd(-1, 1) * (14 + far * .22); const s = Math.sign(side ? x : z); C.send(i, side ? x + s * far : x + wide * .8, side ? z + wide * .95 : z + s * far, 1.4 + Math.random(), { awake: k === 'front' ? 1 : 0, kit: 0 }); list.push(i); }
        this.total += list.length;
      }
      for (; i < C.n; i++) { const a = rnd(0, 6.283), r = rnd(150, 260); C.send(i, Math.cos(a) * r, Math.sin(a) * r, 2, { awake: 0, roam: 1, gone: true }); }
      C.look({ w: W + 12, d: H + 30, pitch: tall() ? 44 : 34, yaw: tall() ? 12 : 26, swing: .55, high: 14, region: tall() ? [-.02, .09, 1.02, .53] : [.4, .09, 1.0, .98] }); ui.doors(DOORS.filter(d => d[0] !== 'front').map(([k, x, z, side]) => [k, x + (side ? Math.sign(x) * 4 : 0), 10, z + (side ? 0 : 3)]));
      for (const k in leaf) leaf[k].position.y = 0; this.timer = setTimeout(() => this.go('front'), 1900); ui.inside(0, this.total, 0); for (const k of this.ask.splice(0)) this.go(k);
    },
    // a free seat, on the side you came in by
    take(x, z) { const F = this.free; if (!F.length) return [rnd(-30, 30), rnd(-18, 18), 0, 0]; let b = 0, bd = 1e9; for (let q = 0; q < 26; q++) { const j = Math.random() * F.length | 0, d = (F[j][0] - x) ** 2 + (F[j][1] - z) ** 2; if (d < bd) { bd = d; b = j; } } const P = F[b]; F[b] = F[F.length - 1]; F.pop(); return P; },
    go(k) {
      if (this.open.has(k)) return; this.open.add(k); if (k !== 'front') { sound.thunk(); sound.roar(.35, 1.6); } const [, x, z, side] = DOORS.find(d => d[0] === k), s = Math.sign(side ? x : z), gap = () => rnd(-DW * .36, DW * .36);
      this.crowd[k].map(i => [Math.hypot(C.x[i] - x, C.z[i] - z), i]).sort((a, b) => a[0] - b[0]).forEach(([, i], q) => {
        const P = this.take(x, z), [sx, sz] = P, a = gap(), wait = calm ? 0 : q * (phone ? 4.5 : 3.2); C.ta[i] = 1;
        setTimeout(() => { if (!this.on) return; this.in++; if (q % 9 === 0) sound.step(); C.act[i] = 1 + (i % 3 > 0); C.send(i, sx, sz, rnd(2, 3.2), { awake: 1, via: side ? [x + s * 3.4, z + a, x - s * 4, z + a] : [x + a, z + s * 3.4, x + a, z - s * 4] }); C.th[i] = P[3]; this.place[i] = P[2]; }, wait + 200);
      });
      ui.inside(this.in, this.total, this.open.size - 1);
    },
    tick(dt) { if (!calm) for (const k of this.open) for (const i of this.crowd[k]) if (!C.via[i] && Math.abs(C.x[i]) < W / 2 && Math.abs(C.z[i]) < H / 2) { C.te[i] = .7; }
      for (const k of this.open) for (const i of this.crowd[k]) if (!C.via[i] && this.place[i] != null && Math.abs(C.x[i] - C.tx[i]) + Math.abs(C.z[i] - C.tz[i]) < 7) C.ty[i] = this.place[i];
      this.rise += ((this.up ? 1 : 0) - this.rise) * (1 - Math.exp(-dt * 3.4)); for (const m of parts) { m.u.uRise.value = this.rise; m.u.uFade.value = this.rise; } for (const k in leaf) if (this.open.has(k)) leaf[k].position.y += (-7 - leaf[k].position.y) * (1 - Math.exp(-dt * 5)); ui.inside(this.in, this.total, this.open.size - 1); },
    leave() { clearTimeout(this.timer); this.up = false; ui.doors(null); for (let i = 1; i < C.n; i++) { C.act[i] = 0; C.ty[i] = 0; } } };
  S.sweep = dt => { if (!S.door.on && G.visible) { S.door.rise *= Math.exp(-dt * 6); for (const m of parts) { m.u.uRise.value = S.door.rise; m.u.uFade.value = S.door.rise; } if (S.door.rise < .01) G.visible = false; } };

  /* 5. Idols sell, influencers inform */
  S.cast = { mood: 'aqua', enter() {
      const X = this.X = tall() ? 7.4 : 10, m = this.m = Math.min(N - 2, phone ? 800 : 1500); this.saw = this.joined = 0; this.busy = 0; this.sent = {};
      const p = []; while (p.length < m * 2) { const x = rnd(-X * 1.55, X * 1.55), z = rnd(-26, 10); if (Math.hypot(Math.abs(x) - X, z) > 4.2) p.push(x, z); }
      C.form(p, { first: 3, awake: 0, time: 1.2, out: [105, 220] });
      C.p.fit[1] = C.p.fit[2] = 4; { const d = C.p.attr.iS; d.array[8] = d.array[4] = .3; d.array[9] = d.array[5] = .62; d.needsUpdate = true; } C.p.head[1] = 4; C.p.head[2] = 3; C.send(1, -X, 0, 1.5, { awake: 1, kit: 1, size: 9, still: true }); C.send(2, X, 0, 1.5, { awake: 1, kit: 1, size: 9, still: true });
      C.fog = [75, 190]; C.look({ w: X * 3.05, d: 11, pitch: tall() ? 14 : 7, swing: .35, high: 18.4, region: tall() ? [.0, .1, 1, .54] : [.41, .1, .99, .96] }); C.youAt = [0, 11]; C.youSize = 1.1; ui.stars([[-X, 18, 0], [X, 18, 0]]); ui.cast(0, 0, m, '');
    },
    notice(x, then) { const seen = new Set(); C.hop[x < 0 ? 1 : 2] = 1; C.wave(x, 0, calm ? 9999 : 46, i => { if (i < 3 || i >= 3 + this.m || seen.has(i)) return; seen.add(i); if (C.ta[i] < .9) { this.saw++; C.ta[i] = 1; } C.th[i] = Math.atan2(x - C.x[i], -C.z[i]); C.hop[i] = calm ? 0 : .6; then?.(i); }); },
    send(k) {
      if (this.busy > C.t) return; this.busy = C.t + 1.5; if (k === 'idol') { sound.roar(1, 3); } else sound.clap(8, .5);
      if (k === 'influencer') { this.sent.i = 1; let q = 0; const spots = around(-this.X, 0, 60, 2.9); this.notice(-this.X, i => { if (Math.random() < .018 && C.kit[i] !== 1 && q < 59) { this.joined++; C.kit[i] = 1; C.send(i, spots[q * 2], spots[q * 2 + 1], 1.6, { awake: 1 }); q++; } }); setTimeout(() => this.on && ui.cast(this.saw, this.joined, this.m, 'influencer'), 1700); }
      else { this.sent.d = 1; const spots = around(this.X, 0, this.m, 2.9, .9); let q = 0; this.notice(this.X, i => { if (Math.random() < .86 && C.kit[i] !== 1) { const s = q++; setTimeout(() => { if (!this.on) return; this.joined++; C.kit[i] = 1; C.send(i, spots[s * 2], spots[s * 2 + 1], rnd(1.4, 2.4), { awake: 1 }); C.act[i] = s % 4 ? 2 : 3; C.te[i] = calm ? 0 : .5 + Math.random() * .5; C.th[i] = Math.atan2(this.X - spots[s * 2], -spots[s * 2 + 1]); }, calm ? 0 : rnd(200, 900)); } }); setTimeout(() => this.on && ui.cast(this.saw, this.joined, this.m, 'idol'), 2600); }
    },
    tick() { ui.cast(this.saw, this.joined, this.m); },
    leave() { C.youSize = 0; ui.stars(null); C.sz[1] = C.sz[2] = 1; C.fog = null; for (let i = 1; i < C.n; i++) C.act[i] = 0; } };

  /* 6. The work, in people */
  S.record = { mood: 'golden', enter() { this.i = -1; this.show(ui.stat()); }, show(i) { if (i === this.i) return; this.i = i; spell(ui.STATS[i][0], { box: { w: 112, h: 78 }, stretch: tall() ? 1.28 : 2.1, pitch: tall() ? 58 : 36, region: tall() ? [.08, .13, .92, .5] : [.05, .2, .95, .72] }); if (!tall()) C.youAt = [34, 30]; }, tick() { this.show(ui.stat()); } };
  S.company = { mood: 'golden', sun: [-1.2, 1.6], enter() {
      const L = this.L = tall() ? 3.6 : 10, m = this.m = Math.min(N, tall() ? 90 : 230), x0 = C.x[0] = 0; this.go = []; C.z[0] = 1.5; C.push = 0; C.auto = true; C.youSize = 1.04; C.pace = 2.2; C.fog = [20, 60]; this.t0 = C.t; C.path = calm ? null : t => [x0 + (t - this.t0) * .78 + 2, 1.5]; C.youAt = [2, 1.5];
      for (let i = 1; i < C.n; i++) { if (i > m) { C.send(i, rnd(-200, 200), -120 - rnd(0, 90), 2, { awake: 0, kit: 0, gone: true }); continue; } const f = i / m, z = -f * f * 30 - .3, x = rnd(-1, 1) * (L + f * f * 14); C.send(i, x, z, 1.5, { awake: 1, kit: 0 }); C.x[i] = C.tx[i] = x; C.z[i] = z; C.size[i] = 0; C.th[i] = calm ? 0 : 1.57; this.go[i] = [.78 + rnd(-.16, .2), L + f * f * 14]; C.act[i] = 0; }
      C.look({ swing: 0 }, 1.6, () => ({ x: C.x[0] - (tall() ? 0 : 2.4), y: 1.35, z: 0, pitch: .045, yaw: -.12 + ui.prog() * .24, dist: tall() ? 17 : 13.6, fov: 24, ox: 0, oy: tall() ? -.66 : -.68 }));
    },
    tick() { if (calm) return; const cx = C.x[0]; for (let i = 1; i <= this.m; i++) { const g = this.go[i]; if (!g) continue; if (C.x[i] - cx < -g[1]) { C.x[i] += g[1] * 2; } else if (C.x[i] - cx > g[1]) C.x[i] -= g[1] * 2; C.tx[i] = C.x[i] + 4; C.max[i] = g[0]; } },
    leave() { C.push = 1; C.auto = false; C.youSize = 0; C.pace = 0; C.fog = null; C.path = null; } };

  /* 7. Matt, made of other people */
  S.me = { mood: 'chalk', sun: [.12, .08], enter() {
      const src = C.n > 5200 ? face.big : face.small, k = C.n > 5200 ? .1 : .074, p = src.map((v, i) => (v - (i % 2 ? face.h : face.w) / 2) * k);
      C.form(p, { kit: 2, time: 1.8, spread: 1.4, out: [130, 230], still: true }); const w = 1000 * k, d = face.h * k; C.look({ w: w * .97, d: d * .95, pitch: 78, region: tall() ? [.08, .09, .92, .56] : [.44, .1, .98, 1] }, 2.4); C.youAt = [-w * .52, d * .3];
    }, leave() { } };

  /* 8. The brief */
  S.brief = { mood: 'aqua', leave() { clearTimeout(launch.t); }, enter() { sound.level(.2); ui.briefShape(); if (!tall()) C.youAt = [0, 46]; } };
  S.writing = { mood: 'chalk', enter() { C.form(scatter(Math.floor(N * .5), 210, 130, .8), { time: 1.8 }); for (let i = 1; i < N * .5; i++) C.roam[i] = 1; C.look({ w: 130, d: 80, pitch: 36, region: tall() ? [0, 0, 1, 1] : [.35, 0, 1.1, 1] }); C.youAt = [10, 10]; } };

  /* 9. The stand is yours: out of the tunnel, into the noise */
  const rows = tall() ? 58 : Math.min(60, Math.round(Math.sqrt(N * .55))), cols = Math.floor(N / rows), ST = stadium(cols, rows, phone ? 1500 : 5200); C.world.add(ST.group);
  S.tifo = { mood: 'night', enter() {
      this.lit = 0; this.up = false; this.seat = []; this.out = false; ST.group.visible = true; ST.on.value = 0; shared.uCard.value.set(Math.atan2(RISE, DEEP), 1.02, 1.32);
      const flat = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) flat.push(c, r);
      const p = []; for (let i = 0; i < flat.length; i += 2) { const [x, , z] = seatAt(flat[i], flat[i + 1], cols, rows); p.push(x, z); }
      C.form(p, { time: 1.3, spread: .7, out: [300, 400], still: true, size: 1 }); C.push = 0; C.auto = true; C.youSize = 1.05; C.pace = 14; C.fog = [260, 700];
      for (let i = 1; i < C.n; i++) { const r = Math.round(rows + (C.tz[i] + 3) / DEEP), c = Math.round(C.tx[i] / .96 + cols / 2 - .5); if (C.sz[i] && r >= 0 && r < rows && c >= 0 && c < cols) { this.seat[i] = r * cols + c; C.ty[i] = seatAt(c, r, cols, rows)[1]; C.act[i] = Math.random() < .35 ? 1 : 2; } }
      const fov = tall() ? 62 : 44; this.q = this.prog(); C.x[0] = 0; C.z[0] = this.q < .3 ? 138 : 74; C.y[0] = 0;
      C.look({ swing: 0 }, 0, () => { const q = this.q, a = ease(.02, .5, q), z = 156 - a * 58; C.youAt = [0, z - 10 - ease(.45, .85, q) * 27]; return eye(0, 2.3 + ease(.42, .8, q) * 1.1, z, .02 + ease(.3, .62, q) * (tall() ? .14 : .13), fov + (1 - a) * 6, 0, ease(.4, .75, q) * (tall() ? .2 : -.05)); });
    },
    prog() { return calm ? 1 : ui.prog(); },
    tick(dt) {
      this.q += (this.prog() - this.q) * (1 - Math.exp(-dt * 5)); const q = this.q, want = q > .2 ? 1 : 0;
      if (want && !this.lit) { this.lit = 1; this.t0 = C.t; sound.thunk(); } if (!want) this.lit = 0;
      const s = this.lit ? C.t - this.t0 : 0, f = !this.lit ? 0 : calm || s > .9 ? 1 : s < .1 ? .5 : s < .3 ? .15 : s < .45 ? .8 : s < .6 ? .45 : 1;   // they flicker, then hold
      ST.on.value += (f - ST.on.value) * .5; C.litTo = .3 + .78 * f; sound.level(.12 + q * .3); sound.hum(.03 + ease(.15, .5, q) * .13);
      ST.gain.value += ((q > .3 && !calm ? .55 : 0) - ST.gain.value) * dt * 1.5;
      if (q > .34 && !this.out) { this.out = true; sound.roar(1.1, 4); sound.chant(4); this.hold(ui.tifo(), true); ui.stage(true); if (!calm) C.sky.throw(0, 6, 34, 44, .7); }
      if (q < .1 && this.out) { this.out = false; ui.stage(false); for (let i = 1; i < C.n; i++) C.tc[i] = 0; }
      // the wave follows your pointer along the stand
      if (this.out && C.pointer && C.t - C.lastMove < .5 && !calm) { const [a] = C.screen(-ST.W / 2, 30, -20), [b] = C.screen(ST.W / 2, 30, -20), x = ((C.pointer[0] - a) / (b - a) - .5) * ST.W; for (let i = 1; i < C.n; i++) if (Math.abs(C.x[i] - x) < 1.3 && C.hop[i] <= 0) C.hop[i] = .9; }
      if (C.pointer) C.lean = 0;
    },
    hold(str, first) { if (!this.on) return; const on = cards(str || ' ', cols, rows); for (let i = 1; i < C.n; i++) { const s = this.seat[i]; if (s == null) continue; const c = s % cols; if (first) C.card[i] = 0; const v = on[s] || 0; if (!first && C.cc[i] === v) continue; C.cd[i] = calm ? 0 : c / cols * .9 + Math.random() * .12; if (!first) C.card[i] = .05; C.cc[i] = v; C.tc[i] = 1; } if (!first) { sound.roar(.8, 2); sound.chant(2); if (!calm) C.sky.throw(0, 4, 24, 42, .7); } },
    leave() { C.push = 1; C.auto = false; C.youSize = 0; C.pace = 0; C.fog = null; sound.hum(0); ST.group.visible = false; C.litTo = 1; for (let i = 1; i < C.n; i++) { C.tc[i] = 0; C.cd[i] = 0; C.ty[i] = 0; C.act[i] = 0; } } };

  /* 10. The same planet. Everyone's up, and it's your colour */
  S.book = { mood: 'awake', enter() {
      C.curlTo = 1 / GLOBE; C.curlRate = 1.3; C.lens.dip = 1; C.youAt = [0, 0]; C.youSize = 3.4; C.push = 0; C.auto = true; C.spinV = [0, .5]; sound.level(.3); sound.roar(.7, 3);
      world({ awake: 1 }); for (let i = 1; i < C.n; i++) { C.act[i] = i % 5 ? 2 : 1; C.te[i] = calm ? 0 : Math.random() < .5 ? rnd(.3, 1) : 0; }
      C.look({ swing: 0 }, 3, () => tall() ? orbit(360, 0, .52) : orbit(150, .44, .0, .2)); this.at = C.t + 2.4;
    },
    tick() { if (this.at && C.t > this.at) { this.at = 0; if (!calm) C.sky.throw(0, 2, 0, 34, 1.5); } },
    show() { sound.roar(.6, 1.6); C.wave(0, 0, 60); if (!calm) C.sky.throw(0, 2, 0, 30, 1.4); },
    leave() { C.curlTo = 0; C.curlRate = 3; C.auto = false; C.push = 1; C.youSize = 0; for (let i = 1; i < C.n; i++) { C.act[i] = 0; C.te[i] = 0; } } };
  return S;
}
