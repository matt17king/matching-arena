// What the crowd does in each part of the page.
import * as THREE from 'three';
import { solid, hex } from './people.js';
import { calm, phone } from './crowd.js';
import { text, icon, bar, scatter, around, cards } from './shapes.js';
import { stadium, seatAt, RISE, DEEP } from './stadium.js';
import { sound } from './sound.js';
import { shared } from './people.js';
import face from './face.json';

const rnd = (a, b) => a + Math.random() * (b - a);
export const MOODS = {
  chalk: { ground: 0xEDEFEC, tint: [.72, .8, .79], fg: '#0C1C1B', bg: '#EDEFEC' },
  teal: { ground: 0x08786F, dark: 1, tint: [.62, .74, .74], fg: '#FFFFFF', bg: '#08786F' },
  dusk: { ground: 0x0A857A, sky: 0x08786F, dark: 1, tint: [.62, .74, .74], fg: '#FFFFFF', bg: '#08786F' },
  night: { ground: 0x071412, sky: 0x050F0E, dark: 1, tint: [.4, .45, .45], fg: '#EDF3F0', bg: '#050F0E', lit: .16 },
  aqua: { ground: 0xA6DDD3, tint: [.66, .8, .8], fg: '#0C1C1B', bg: '#A6DDD3' },
  ink: { ground: 0x0B1918, dark: 1, tint: [.4, .45, .45], fg: '#EDF3F0', bg: '#0B1918' },
  orange: { ground: 0xFF5426, dark: 1, tint: [.8, .66, .62], fg: '#0C1C1B', bg: '#FF5426', you: 0xFFFFFF },
};
// Where the crowd sits on screen: beside the words on a wide screen, above them on a tall one
const tall = () => innerWidth < 820 || innerWidth / innerHeight < 1;
const beside = () => tall() ? [.05, .1, .95, .5] : [.42, .13, .97, .94];

export function scenes(C, ui) {
  const N = C.n - 1, S = {};
  const say = (str, o = {}) => { const box = tall() ? { w: 84, h: 62 } : o.box || { w: 150, h: 60 }; return text(str, { ...box, n: Math.floor(N * (o.fill || 1)), gap: o.gap || .8, stretch: o.stretch || 1.28 }); };
  const bounds = p => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); c = Math.min(c, p[i + 1]); d = Math.max(d, p[i + 1]); } return { w: b - a + 3, d: d - c + 3 }; };
  const spell = (str, { region = beside(), pitch = 58, secs = 1.8, ...o } = {}) => { const p = say(str, o), b = bounds(p); C.form(p, { out: [Math.max(b.w * .62, 70), 210], ...o }); C.look({ ...b, d: b.d + (tall() ? 18 : 0), pitch, region }, secs); if (tall()) C.youAt = [b.w * .3, b.d / 2 + 5]; return b; };
  const sign = (name, { region = beside(), size = 78, pitch = 62 } = {}) => { const p = icon(name, { size, n: N, gap: .84 }); C.form(p, { out: [85, 200] }); C.look({ w: size, d: size, pitch, region }); };
  // the play, acted out: the people who love that thing, asleep, then on their way to you
  const launch = (love, name) => { clearTimeout(launch.t); const p = icon(love, { size: 78, n: N, gap: .84 }); C.form(p, { out: [85, 200], awake: 0 }); C.look({ w: 78, d: 78, pitch: 62, region: beside() }, 1.4); if (tall()) C.youAt = [20, 44];
    launch.t = setTimeout(() => { if (!S.brief.on) return; sound.roar(.8, 3); C.wave(C.x[0], C.z[0], 60, i => { C.ta[i] = 1; C.hop[i] = calm ? 0 : 1; }); launch.t = setTimeout(() => S.brief.on && spell(name, { box: { w: 112, h: 70 }, secs: 2.4, time: 2 }), calm ? 0 : 2300); }, calm ? 0 : 2300); };
  Object.assign(ui, { spell, sign, launch });

  const eye = (x, y, z, up, fov, ox = 0, oy = 0) => ({ x, y: y + Math.sin(up) * 40, z: z - Math.cos(up) * 40, pitch: -up, yaw: 0, dist: 40, fov, ox, oy });
  const ease = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };

  /* 1. Hello: from inside the crowd, up to where you can read it */
  S.hello = { mood: 'chalk', region: () => tall() ? [.04, .11, .96, .5] : [.035, .115, .965, .64],
    enter(first) {
      const p = say('MATT KING', { box: { w: 162, h: tall() ? 90 : 48 }, stretch: tall() ? 1.25 : 1.95 }), b = bounds(p);
      C.youAt = tall() ? [0, b.d * .5 + 13] : [b.w * .36, b.d * .5 + 9]; C.path = null; C.push = 1;
      if (first && !calm && document.documentElement.classList.contains('intro')) {
        for (let i = 1; i < C.n; i++) { C.x[i] = rnd(-90, 90); C.z[i] = rnd(-70, 60); C.aw[i] = C.ta[i] = 1; C.tx[i] = C.x[i]; C.tz[i] = C.z[i]; C.roam[i] = 1; C.max[i] = 1.6; C.wait[i] = rnd(-1, 2); }
        C.x[0] = 1.5; C.z[0] = 42; C.youAt = [1, 40]; C.look({ at: [0, 36], y: 1.3, pitch: 7, dist: 17, yaw: 0 }, 0);
        const t0 = C.t; let up = 0; this.tick = () => { const t = C.t - t0; if (!up && t > 1.3) { up = 1; C.youAt = tall() ? [0, b.d * .5 + 13] : [b.w * .36, b.d * .5 + 9]; C.form(p, { time: 1.8, spread: 1.6, out: [100, 210] }); C.look({ ...b, d: b.d + (tall() ? 30 : 0), pitch: 60, swing: 0, region: this.region() }, 4.2); } if (t > 3.1) { this.tick = null; ui.risen(); } };
      } else { ui.risen(); C.form(p, { out: [100, 210] }); C.look({ ...b, d: b.d + (tall() ? 30 : 0), pitch: 60, swing: 0, region: this.region() }, first ? 0 : 1.8); }
    }, leave() { this.tick = null; ui.risen(); } };

  /* 2. Dormant demand: you walk through an empty-looking place, and whoever you wake comes with you */
  S.dormant = { mood: 'dusk', tint: [.8, .87, .87], enter() {
      const W = 176, H = 136, m = this.m = Math.min(N, phone ? 1500 : 2600), p = []; this.found = 0; this.next = []; this.done = 0; this.wide = 0; this.gang = []; this.slots = around(0, 0, m, 2.6, 1.25);
      while (p.length < m * 2) { const x = rnd(-W / 2, W / 2), z = rnd(-H / 2, H / 2); if (Math.hypot(x, z) > 7) p.push(x, z); }
      C.form(p, { awake: 0, time: 1.2, spread: .8, out: [130, 220] }); C.push = 0; C.youAt = [0, 0]; C.youSize = 1.12; C.pace = 11; C.bounds = [W / 2 - 6, H / 2 - 6]; C.fog = [34, 110];
      C.path = t => [Math.sin(t * .23) * W * .33, Math.sin(t * .37 + .6) * H * .3]; this.at = C.t + 1.4; sound.level(.03);
      // over your shoulder, pulling back as more people join you
      C.look({ swing: 0 }, 2.6, () => { const w = this.wide, f = [36, 92]; C.fog = [f[0] + w * 1.6, f[1] + w * 4]; return { x: C.x[0], y: tall() ? 1.6 + w * .02 : 2.1 + w * .02, z: C.z[0], pitch: .2 + Math.min(.5, w * .0085), yaw: Math.sin(C.t * .07) * .3, dist: (tall() ? 25 : 17) + w * 1.5, ox: 0, oy: tall() ? -.02 : -.1, fov: 36 }; });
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
      if (!this.done && this.found > this.m * .97) { this.done = 1; sound.roar(.9, 2.6); for (const [i] of this.gang) { C.act[i] = 2; C.te[i] = calm ? 0 : 1; } }
      ui.found(this.found, this.m);
    },
    all() { if (this.m) { sound.roar(.6, 2); C.wave(C.x[0], C.z[0], 46, i => this.wake(i)); } },
    leave() { C.path = null; C.push = 1; C.youSize = 0; C.pace = 0; C.bounds = null; C.fog = null; } };

  /* 3. The press conference: 300 views a person, queueing to scale. You stand at the front, then rise to see how far back it goes */
  S.eala = { mood: 'dusk', tint: [.8, .87, .87], enter() {
      const counts = [2253, 233, 217], deep = 8, g = 1.02, step = tall() ? 10 : 12.5, p = [];
      counts.forEach((c, i) => { const q = bar(c, deep, 0, (i - 1) * step, g); for (let k = 0; k < q.length; k += 2) p.push(q[k + 1], -q[k]); });
      C.form(p, { out: [160, 300], time: 1.8, still: true }); this.q = ui.prog(); C.youAt = [step / 2, 3]; C.youSize = 1.12; C.pace = 12; C.fog = [150, 420]; C.push = .4; sound.level(.24);
      C.look({ swing: 0 }, 2.6, () => { const q = this.q; return tall() ? eye(0, 6 + q * 30, 50 + q * 14, -.05 - q * .24, 52, 0, .62 - q * .1) : eye(0, 3.6 + q * 28, 48 + q * 5, -.01 - q * .28, 40, .43, -.02 + q * .12); });
      ui.pins(counts.map((c, i) => [(i - 1) * step, 0, tall() ? 5 : 3.4]));
    }, tick(dt) { this.q += (ease(.05, .85, ui.prog()) - this.q) * (1 - Math.exp(-dt * 4)); }, leave() { ui.pins(null); C.youSize = 0; C.pace = 0; C.fog = null; C.push = 1; } };

  /* 4. The side door: a stadium with one obvious way in */
  const G = new THREE.Group(); G.visible = false; C.world.add(G);
  const W = 104, H = 72, DW = 9, T = 2.4, TALL = 6.5, stone = hex(0xE2E7E3), parts = [];
  const box = (w, h, d, x, z, col = stone, y = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); const m = solid(g, col); m.position.set(x, y, z); G.add(m); parts.push(m); return m; };
  const DOORS = [['music', -W / 2, -15, 1], ['fashion', -W / 2, 15, 1], ['film', -25, -H / 2, 0], ['food', 25, -H / 2, 0], ['creators', W / 2, -15, 1], ['gaming', W / 2, 15, 1], ['front', 0, H / 2, 0]];
  const run = (len, at, side, holes) => { let a = -len / 2; for (const h of [...holes.sort((p, q) => p - q), null]) { const b = h == null ? len / 2 : h - DW / 2, l = b - a; if (l > 0) side ? box(T, TALL, l, at, (a + b) / 2) : box(l, TALL, T, (a + b) / 2, at); a = h + DW / 2; } };
  run(H, -W / 2, 1, [-15, 15]); run(H, W / 2, 1, [-15, 15]); run(W + T, -H / 2, 0, [-25, 25]); run(W + T, H / 2, 0, [0]);
  const leaf = {}; for (const [k, x, z, side] of DOORS) { if (k === 'front') continue; leaf[k] = box(side ? 1 : DW, 5.6, side ? DW : 1, x, z, hex(0xFF5426)); }
  const flat = (w, d, x, z, col, y) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); const m = solid(g, hex(col), { shadow: false, flat: true }); m.position.set(x, y, z); G.add(m); parts.push(m); };
  flat(W, H, 0, 0, 0x0A8B80, 0); const L = 0xBFE6E0; for (const [w, d, x, z] of [[.5, 50, 0, 0], [78, .5, 0, -25], [78, .5, 0, 25], [.5, 50, -39, 0], [.5, 50, 39, 0], [.5, 26, -28, 0], [11, .5, -33.5, -13], [11, .5, -33.5, 13], [.5, 26, 28, 0], [11, .5, 33.5, -13], [11, .5, 33.5, 13]]) flat(w, d, x, z, L, .02);
  { const g = new THREE.RingGeometry(8, 8.5, 48); g.rotateX(-Math.PI / 2); const m = solid(g, hex(L), { shadow: false, flat: true }); m.position.y = .02; G.add(m); parts.push(m); }
  S.door = { mood: 'chalk', sun: [.7, .4], enter() {
      G.visible = true; this.rise = 0; this.up = true; this.in = 0; this.total = 0; this.open = new Set(); C.push = .8; C.youAt = [12, 47];
      const each = Math.floor(Math.min(N, 5400) * .148), front = Math.floor(each * .42); this.crowd = {}; let i = 1;
      for (const [k, x, z, side] of DOORS) {
        const c = k === 'front' ? front : each, list = this.crowd[k] = [];
        for (let q = 0; q < c && i < C.n; q++, i++) { const far = 5 + Math.pow(Math.random(), .8) * (side ? 19 : 17), wide = rnd(-1, 1) * (14 + far * .22); const s = Math.sign(side ? x : z); C.send(i, side ? x + s * far : x + wide * (k === 'front' ? 1.4 : 1), side ? z + wide * .95 : z + s * far, 1.4 + Math.random(), { awake: k === 'front' ? 1 : 0, kit: 0 }); list.push(i); }
        this.total += list.length;
      }
      for (; i < C.n; i++) { const a = rnd(0, 6.283), r = rnd(150, 260); C.send(i, Math.cos(a) * r, Math.sin(a) * r, 2, { awake: 0, roam: 1, gone: true }); }
      C.look({ w: W + 20, d: H + 26, pitch: tall() ? 46 : 33, yaw: tall() ? 0 : 14, swing: .4, high: 4, region: tall() ? [-.06, .09, 1.06, .53] : [.44, .12, 1.0, .98] }); ui.doors(DOORS.filter(d => d[0] !== 'front').map(([k, x, z, side]) => [k, x + (side ? Math.sign(x) * 5 : 0), 7.5, z - (side ? 0 : 3)]));
      for (const k in leaf) leaf[k].position.y = 0; this.timer = setTimeout(() => this.go('front'), 1900); ui.inside(0, this.total, 0);
    },
    seat() { let x, z; do { x = rnd(-W / 2 + 3, W / 2 - 3); z = rnd(-H / 2 + 3, H / 2 - 3); } while (Math.abs(x) < 40 && Math.abs(z) < 26 && Math.random() < .93); return [x, z]; },
    go(k) {
      if (this.open.has(k)) return; this.open.add(k); if (k !== 'front') { sound.thunk(); sound.roar(.35, 1.6); } const [, x, z, side] = DOORS.find(d => d[0] === k), s = Math.sign(side ? x : z), gap = () => rnd(-DW * .36, DW * .36);
      this.crowd[k].map(i => [Math.hypot(C.x[i] - x, C.z[i] - z), i]).sort((a, b) => a[0] - b[0]).forEach(([, i], q) => {
        const [sx, sz] = this.seat(), a = gap(), wait = calm ? 0 : q * (phone ? 4.5 : 3.2); C.ta[i] = 1;
        setTimeout(() => { if (!this.on) return; this.in++; if (q % 9 === 0) sound.step(); C.act[i] = 1 + (i % 3 > 0); C.send(i, sx, sz, rnd(2, 3.2), { awake: 1, via: side ? [x + s * 3.4, z + a, x - s * 4, z + a] : [x + a, z + s * 3.4, x + a, z - s * 4] }); }, wait + 200);
      });
      ui.inside(this.in, this.total, this.open.size - 1);
    },
    tick(dt) { if (!calm) for (const k of this.open) for (const i of this.crowd[k]) if (!C.via[i] && Math.abs(C.x[i]) < W / 2 && Math.abs(C.z[i]) < H / 2) C.te[i] = .7; this.rise += ((this.up ? 1 : 0) - this.rise) * (1 - Math.exp(-dt * 3.4)); for (const m of parts) { m.u.uRise.value = this.rise; m.u.uFade.value = this.rise; } for (const k in leaf) if (this.open.has(k)) leaf[k].position.y += (-6.4 - leaf[k].position.y) * (1 - Math.exp(-dt * 5)); ui.inside(this.in, this.total, this.open.size - 1); },
    leave() { clearTimeout(this.timer); this.up = false; ui.doors(null); for (let i = 1; i < C.n; i++) C.act[i] = 0; } };
  S.sweep = dt => { if (!S.door.on && G.visible) { S.door.rise *= Math.exp(-dt * 6); for (const m of parts) { m.u.uRise.value = S.door.rise; m.u.uFade.value = S.door.rise; } if (S.door.rise < .01) G.visible = false; } };

  /* 5. Idols sell, influencers inform */
  S.cast = { mood: 'aqua', enter() {
      const X = this.X = tall() ? 19 : 25, m = this.m = Math.min(N - 2, phone ? 1500 : 2800); this.saw = this.joined = 0; this.busy = 0; this.sent = {};
      const p = []; while (p.length < m * 2) { const x = rnd(-X * 1.55, X * 1.55), z = rnd(-25, 25); if (Math.hypot(Math.abs(x) - X, z) > 6.4) p.push(x, z); }
      C.form(p, { first: 3, awake: 0, time: 1.2, out: [105, 220] });
      C.send(1, -X, 0, 1.5, { awake: 1, kit: 1, size: 11, still: true }); C.send(2, X, 0, 1.5, { awake: 1, kit: 1, size: 11, still: true });
      C.look({ w: X * 3.1, d: 34, pitch: tall() ? 24 : 17, swing: .35, high: 20, region: tall() ? [.0, .1, 1, .54] : [.41, .1, .99, .96] }); C.youAt = [0, 22]; ui.stars([[-X, 21.4, 0], [X, 21.4, 0]]); ui.cast(0, 0, m, '');
    },
    notice(x, then) { const seen = new Set(); C.hop[x < 0 ? 1 : 2] = 1; C.wave(x, 0, calm ? 9999 : 46, i => { if (i < 3 || i >= 3 + this.m || seen.has(i)) return; seen.add(i); if (C.ta[i] < .9) { this.saw++; C.ta[i] = 1; } C.th[i] = Math.atan2(x - C.x[i], -C.z[i]); C.hop[i] = calm ? 0 : .6; then?.(i); }); },
    send(k) {
      if (this.busy > C.t) return; this.busy = C.t + 1.5; if (k === 'idol') { sound.roar(1, 3); } else sound.clap(8, .5);
      if (k === 'influencer') { this.sent.i = 1; let q = 0; const spots = around(-this.X, 0, 60, 5.4); this.notice(-this.X, i => { if (Math.random() < .018 && C.kit[i] !== 1 && q < 59) { this.joined++; C.kit[i] = 1; C.send(i, spots[q * 2], spots[q * 2 + 1], 1.6, { awake: 1 }); q++; } }); setTimeout(() => this.on && ui.cast(this.saw, this.joined, this.m, 'influencer'), 1700); }
      else { this.sent.d = 1; const spots = around(this.X, 0, this.m, 5.4, .9); let q = 0; this.notice(this.X, i => { if (Math.random() < .86 && C.kit[i] !== 1) { const s = q++; setTimeout(() => { if (!this.on) return; this.joined++; C.kit[i] = 1; C.send(i, spots[s * 2], spots[s * 2 + 1], rnd(1.4, 2.4), { awake: 1 }); C.act[i] = s % 4 ? 2 : 3; C.te[i] = calm ? 0 : .5 + Math.random() * .5; C.th[i] = Math.atan2(this.X - spots[s * 2], -spots[s * 2 + 1]); }, calm ? 0 : rnd(200, 900)); } }); setTimeout(() => this.on && ui.cast(this.saw, this.joined, this.m, 'idol'), 2600); }
    },
    tick() { ui.cast(this.saw, this.joined, this.m); },
    leave() { ui.stars(null); C.sz[1] = C.sz[2] = 1; C.fog = null; for (let i = 1; i < C.n; i++) C.act[i] = 0; } };

  /* 6. The work, in people */
  S.record = { mood: 'teal', enter() { this.i = -1; this.show(ui.stat()); }, show(i) { if (i === this.i) return; this.i = i; spell(ui.STATS[i][0], { box: { w: 112, h: 78 }, stretch: tall() ? 1.28 : 1.75, pitch: tall() ? 58 : 44, region: tall() ? [.08, .13, .92, .5] : [.42, .16, .96, .88] }); if (!tall()) C.youAt = [0, 42]; }, tick() { this.show(ui.stat()); } };
  S.company = { mood: 'teal', sun: [.7, .4], tint: [.86, .91, .91], enter() { C.form(scatter(Math.floor(N * .3), 330, 190, 1), { time: 2, awake: 0, stay: true }); for (let i = 1; i < C.n; i++) C.roam[i] = 1; C.look({ w: 150, d: 90, pitch: 40, region: [0, 0, 1, 1] }); C.youAt = tall() ? [0, 160] : [66, 36]; } };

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
      if (q > .34 && !this.out) { this.out = true; sound.roar(1.1, 4); sound.chant(4); this.hold(ui.tifo(), true); ui.stage(true); }
      if (q < .1 && this.out) { this.out = false; ui.stage(false); for (let i = 1; i < C.n; i++) C.tc[i] = 0; }
      // the wave follows your pointer along the stand
      if (this.out && C.pointer && C.t - C.lastMove < .5 && !calm) { const [a] = C.screen(-ST.W / 2, 30, -20), [b] = C.screen(ST.W / 2, 30, -20), x = ((C.pointer[0] - a) / (b - a) - .5) * ST.W; for (let i = 1; i < C.n; i++) if (Math.abs(C.x[i] - x) < 1.3 && C.hop[i] <= 0) C.hop[i] = .9; }
      if (C.pointer) C.lean = 0;
    },
    hold(str, first) { if (!this.on) return; const on = cards(str || ' ', cols, rows); for (let i = 1; i < C.n; i++) { const s = this.seat[i]; if (s == null) continue; const c = s % cols; if (first) C.card[i] = 0; const v = on[s] || 0; if (!first && C.cc[i] === v) continue; C.cd[i] = calm ? 0 : c / cols * .9 + Math.random() * .12; if (!first) C.card[i] = .05; C.cc[i] = v; C.tc[i] = 1; } if (!first) { sound.roar(.8, 2); sound.chant(2); } },
    leave() { C.push = 1; C.auto = false; C.youSize = 0; C.pace = 0; C.fog = null; sound.hum(0); ST.group.visible = false; C.litTo = 1; for (let i = 1; i < C.n; i++) { C.tc[i] = 0; C.cd[i] = 0; C.ty[i] = 0; C.act[i] = 0; } } };

  /* 10. Your turn: your colour takes over the ground */
  S.book = { mood: 'orange', enter() { this.show(ui.route()); if (!tall()) C.youAt = [46, 40]; }, show(k) { k ? sign(k, { size: 74, region: tall() ? [.1, .1, .9, .44] : [.5, .14, .96, .92] }) : spell('YOUR TURN', { box: { w: 92, h: 66 }, region: tall() ? [.08, .12, .92, .44] : [.48, .16, .96, .88] }); } };
  return S;
}
