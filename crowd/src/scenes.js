// What the crowd does in each part of the page.
import * as THREE from 'three';
import { solid, hex } from './people.js';
import { calm, phone } from './crowd.js';
import { text, icon, bar, scatter, around, cards } from './shapes.js';
import face from './face.json';

const rnd = (a, b) => a + Math.random() * (b - a);
export const MOODS = {
  chalk: { ground: 0xEDEFEC, tint: [.72, .8, .79], fg: '#0C1C1B', bg: '#EDEFEC' },
  teal: { ground: 0x08786F, dark: 1, tint: [.62, .74, .74], fg: '#FFFFFF', bg: '#08786F' },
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
  Object.assign(ui, { spell, sign });

  /* 1. Hello: from inside the crowd, up to where you can read it */
  S.hello = { mood: 'chalk', region: () => tall() ? [.04, .11, .96, .5] : [.035, .115, .965, .64],
    enter(first) {
      const p = say('MATT KING', { box: { w: 162, h: tall() ? 90 : 48 }, stretch: tall() ? 1.25 : 1.95 }), b = bounds(p);
      C.youAt = tall() ? [0, b.d * .5 + 13] : [b.w * .36, b.d * .5 + 9]; C.path = null; C.push = 1;
      if (first && !calm && document.documentElement.classList.contains('intro')) {
        for (let i = 1; i < C.n; i++) { C.x[i] = rnd(-90, 90); C.z[i] = rnd(-70, 60); C.aw[i] = C.ta[i] = 1; C.tx[i] = C.x[i]; C.tz[i] = C.z[i]; C.roam[i] = 1; C.max[i] = 1.6; C.wait[i] = rnd(-1, 2); }
        C.x[0] = 1.5; C.z[0] = 42; C.youAt = [1, 40]; C.look({ at: [0, 36], y: 1.3, pitch: 7, dist: 17, yaw: 0 }, 0);
        this.timer = setTimeout(() => { setTimeout(ui.risen, 1500); C.youAt = tall() ? [0, b.d * .5 + 13] : [b.w * .36, b.d * .5 + 9]; C.form(p, { time: 1.8, spread: 1.6, out: [100, 210] }); C.look({ ...b, d: b.d + (tall() ? 30 : 0), pitch: 60, region: this.region() }, 4.2); }, 1300);
      } else { ui.risen(); C.form(p, { out: [100, 210] }); C.look({ ...b, d: b.d + (tall() ? 30 : 0), pitch: 60, region: this.region() }, first ? 0 : 1.8); }
    }, leave() { clearTimeout(this.timer); ui.risen(); } };

  /* 2. Dormant demand: an empty-looking ground, full of people */
  S.dormant = { mood: 'teal', sun: [1.5, .8], tint: [.82, .88, .88], enter() {
      const W = tall() ? 74 : 128, H = tall() ? 62 : 58, m = Math.min(N, phone ? 1300 : 2300); this.m = m; this.found = 0; this.next = []; this.done = false;
      const p = []; for (let i = 0; i < m; i++) p.push(rnd(-W / 2, W / 2), rnd(-H / 2, H / 2));
      C.form(p, { awake: 0, time: 1.2, spread: .8, out: [75, 200], stay: true }); for (let i = m + 1; i < C.n; i++) C.roam[i] = 0;
      C.look({ w: W * .82, d: H * .82, pitch: 47, region: tall() ? [-.05, .3, 1.05, .63] : [-.02, .33, 1.02, .77] }); C.push = .7; C.youAt = [0, 0];
      C.path = t => [Math.sin(t * .31) * W * .36, Math.sin(t * .47 + 1) * H * .34]; this.at = C.t + 1.6;
    },
    wake(i) { if (C.ta[i] || i > this.m || !i) return; C.ta[i] = 1; C.hop[i] = calm ? 0 : 1; this.found++; if (Math.random() < .62) this.next.push([C.t + rnd(.35, 1.1), i]); },
    tick() {
      if (C.t < this.at) return; const r = Math.max(3.4, C.D * .035), x = C.x[0], z = C.z[0];
      for (let i = 1; i <= this.m; i++) if (!C.ta[i] && Math.abs(C.x[i] - x) < r && Math.abs(C.z[i] - z) < r) this.wake(i);
      // people bring people
      while (this.next.length && this.next[0][0] < C.t) { const [, i] = this.next.shift(); let best = 0, bd = 60; for (let k = 0; k < 160; k++) { const j = 1 + Math.random() * this.m | 0; if (C.ta[j]) continue; const d = (C.x[j] - C.x[i]) ** 2 + (C.z[j] - C.z[i]) ** 2; if (d < bd) { bd = d; best = j; } } this.wake(best); }
      ui.found(this.found, this.m);
    },
    all() { if (this.m) { C.wave(C.x[0], C.z[0], 70, i => this.wake(i)); } },
    leave() { C.path = null; C.push = 1; } };

  /* 3. The press conference: 300 views a person, drawn to scale */
  S.eala = { mood: 'teal', enter() {
      const deep = tall() ? 26 : 22, g = .9, counts = [2253, 233, 217], len = Math.ceil(2253 / deep) * g, gap = deep * g + (tall() ? 12 : 10), p = [];
      counts.forEach((c, i) => p.push(...bar(c, deep, -len / 2, (i - 1) * gap, g)));
      C.form(p, { out: [115, 230] }); const D = gap * 3 + 4; C.look({ w: len + 4, d: D, pitch: 56, region: tall() ? [.05, .14, .95, .455] : [.4, .16, .96, .92] });
      ui.pins(counts.map((c, i) => [-len / 2, 0, (i - 1) * gap - deep * g / 2 - 1])); C.youAt = [len / 2 - 6, gap * .6];
    }, leave() { ui.pins(null); } };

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
      C.look({ w: W + 50, d: H + 40, pitch: 50, high: 4, region: tall() ? [-.06, .09, 1.06, .53] : [.4, .09, 1.0, .97] }); ui.doors(DOORS.filter(d => d[0] !== 'front').map(([k, x, z, side]) => [k, x + (side ? Math.sign(x) * 5 : 0), 7.5, z - (side ? 0 : 3)]));
      for (const k in leaf) leaf[k].position.y = 0; this.timer = setTimeout(() => this.go('front'), 1900); ui.inside(0, this.total, 0);
    },
    seat() { let x, z; do { x = rnd(-W / 2 + 3, W / 2 - 3); z = rnd(-H / 2 + 3, H / 2 - 3); } while (Math.abs(x) < 40 && Math.abs(z) < 26 && Math.random() < .93); return [x, z]; },
    go(k) {
      if (this.open.has(k)) return; this.open.add(k); const [, x, z, side] = DOORS.find(d => d[0] === k), s = Math.sign(side ? x : z), gap = () => rnd(-DW * .36, DW * .36);
      this.crowd[k].map(i => [Math.hypot(C.x[i] - x, C.z[i] - z), i]).sort((a, b) => a[0] - b[0]).forEach(([, i], q) => {
        const [sx, sz] = this.seat(), a = gap(), wait = calm ? 0 : q * (phone ? 4.5 : 3.2); C.ta[i] = 1;
        setTimeout(() => { if (!this.on) return; this.in++; C.send(i, sx, sz, rnd(2, 3.2), { awake: 1, via: side ? [x + s * 3.4, z + a, x - s * 4, z + a] : [x + a, z + s * 3.4, x + a, z - s * 4] }); }, wait + 200);
      });
      ui.inside(this.in, this.total, this.open.size - 1);
    },
    tick(dt) { this.rise += ((this.up ? 1 : 0) - this.rise) * (1 - Math.exp(-dt * 3.4)); for (const m of parts) { m.u.uRise.value = this.rise; m.u.uFade.value = this.rise; } for (const k in leaf) if (this.open.has(k)) leaf[k].position.y += (-6.4 - leaf[k].position.y) * (1 - Math.exp(-dt * 5)); ui.inside(this.in, this.total, this.open.size - 1); },
    leave() { clearTimeout(this.timer); this.up = false; ui.doors(null); } };
  S.sweep = dt => { if (!S.door.on && G.visible) { S.door.rise *= Math.exp(-dt * 6); for (const m of parts) { m.u.uRise.value = S.door.rise; m.u.uFade.value = S.door.rise; } if (S.door.rise < .01) G.visible = false; } };

  /* 5. Idols sell, influencers inform */
  S.cast = { mood: 'aqua', enter() {
      const X = this.X = tall() ? 19 : 25, m = this.m = Math.min(N - 2, phone ? 1500 : 2800); this.saw = this.joined = 0; this.busy = 0; this.sent = {};
      const p = []; while (p.length < m * 2) { const x = rnd(-X * 1.9, X * 1.9), z = rnd(-33, 33); if (Math.hypot(Math.abs(x) - X, z) > 6) p.push(x, z); }
      C.form(p, { first: 3, awake: 0, time: 1.2, out: [105, 220] });
      C.send(1, -X, 0, 1.5, { awake: 1, kit: 1, size: 5.4, still: true }); C.send(2, X, 0, 1.5, { awake: 1, kit: 1, size: 5.4, still: true });
      C.look({ w: X * 3.8, d: 66, pitch: 48, high: 7, region: tall() ? [.0, .1, 1, .54] : [.41, .1, .99, .96] }); C.youAt = [0, 26]; ui.stars([[-X, 11, 0], [X, 11, 0]]); ui.cast(0, 0, m, '');
    },
    notice(x, then) { const seen = new Set(); C.hop[x < 0 ? 1 : 2] = 1; C.wave(x, 0, calm ? 9999 : 46, i => { if (i < 3 || i >= 3 + this.m || seen.has(i)) return; seen.add(i); if (C.ta[i] < .9) { this.saw++; C.ta[i] = 1; } C.th[i] = Math.atan2(x - C.x[i], -C.z[i]); C.hop[i] = calm ? 0 : .6; then?.(i); }); },
    send(k) {
      if (this.busy > C.t) return; this.busy = C.t + 1.5;
      if (k === 'influencer') { this.sent.i = 1; let q = 0; const spots = around(-this.X, 0, 60, 3.4); this.notice(-this.X, i => { if (Math.random() < .018 && C.kit[i] !== 1 && q < 59) { this.joined++; C.kit[i] = 1; C.send(i, spots[q * 2], spots[q * 2 + 1], 1.6, { awake: 1 }); q++; } }); setTimeout(() => this.on && ui.cast(this.saw, this.joined, this.m, 'influencer'), 1700); }
      else { this.sent.d = 1; const spots = around(this.X, 0, this.m, 3.4, .84); let q = 0; this.notice(this.X, i => { if (Math.random() < .86 && C.kit[i] !== 1) { const s = q++; setTimeout(() => { if (!this.on) return; this.joined++; C.kit[i] = 1; C.send(i, spots[s * 2], spots[s * 2 + 1], rnd(1.4, 2.4), { awake: 1 }); }, calm ? 0 : rnd(200, 900)); } }); setTimeout(() => this.on && ui.cast(this.saw, this.joined, this.m, 'idol'), 2600); }
    },
    tick() { ui.cast(this.saw, this.joined, this.m); },
    leave() { ui.stars(null); C.sz[1] = C.sz[2] = 1; } };

  /* 6. The work, in people */
  S.record = { mood: 'teal', enter() { this.i = -1; this.show(ui.stat()); }, show(i) { if (i === this.i) return; this.i = i; spell(ui.STATS[i][0], { box: { w: 112, h: 78 }, pitch: 60, region: tall() ? [.08, .13, .92, .5] : [.42, .16, .96, .88] }); if (!tall()) C.youAt = [0, 42]; }, tick() { this.show(ui.stat()); } };
  S.company = { mood: 'teal', sun: [.7, .4], tint: [.86, .91, .91], enter() { C.form(scatter(Math.floor(N * .3), 330, 190, 1), { time: 2, awake: 0, stay: true }); for (let i = 1; i < C.n; i++) C.roam[i] = 1; C.look({ w: 150, d: 90, pitch: 40, region: [0, 0, 1, 1] }); C.youAt = tall() ? [0, 160] : [66, 36]; } };

  /* 7. Matt, made of other people */
  S.me = { mood: 'chalk', sun: [.12, .08], enter() {
      const src = C.n > 5200 ? face.big : face.small, k = C.n > 5200 ? .1 : .074, p = src.map((v, i) => (v - (i % 2 ? face.h : face.w) / 2) * k);
      C.form(p, { kit: 2, time: 1.8, spread: 1.4, out: [130, 230], still: true }); const w = 1000 * k, d = face.h * k; C.look({ w: w * .97, d: d * .95, pitch: 78, region: tall() ? [.08, .09, .92, .56] : [.44, .1, .98, 1] }, 2.4); C.youAt = [-w * .52, d * .3];
    }, leave() { } };

  /* 8. The brief */
  S.brief = { mood: 'aqua', enter() { ui.briefShape(); if (!tall()) C.youAt = [0, 46]; } };
  S.writing = { mood: 'chalk', enter() { C.form(scatter(Math.floor(N * .5), 210, 130, .8), { time: 1.8 }); for (let i = 1; i < N * .5; i++) C.roam[i] = 1; C.look({ w: 130, d: 80, pitch: 36, region: tall() ? [0, 0, 1, 1] : [.35, 0, 1.1, 1] }); C.youAt = [10, 10]; } };

  /* 9. The stand is yours */
  S.tifo = { mood: 'ink', enter() {
      const wide = !tall(), ratio = wide ? 2.5 : 1.12, rows = this.rows = Math.floor(Math.sqrt(N / ratio)), cols = this.cols = Math.floor(N / rows), p = []; this.seat = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) p.push(c - cols / 2 + .5, r - rows / 2 + .5);
      C.form(p, { time: 1.4, spread: .9, out: [150, 240], still: true, size: 1 }); C.push = 0; const at = new Map(); this.at = at;
      for (let i = 1; i < C.n; i++) { const c = Math.round(C.tx[i] + cols / 2 - .5), r = Math.round(C.tz[i] + rows / 2 - .5); if (!C.roam[i]) this.seat[i] = r * cols + c; }
      C.look({ w: cols, d: rows, pitch: 54, high: 3, region: wide ? [.04, .1, .96, .64] : [.03, .11, .97, .52] }); C.youAt = [0, rows / 2 + 4]; this.timer = setTimeout(() => this.hold(ui.tifo(), true), calm ? 0 : 1900);
    },
    hold(str, first) { if (!this.on) return; const on = cards(str || ' ', this.cols, this.rows); for (let i = 1; i < C.n; i++) { const s = this.seat[i]; if (s == null) continue; const c = s % this.cols; if (first) C.card[i] = 0; const v = on[s] || 0; if (!first && C.cc[i] === v) continue; C.cd[i] = calm ? 0 : c / this.cols * .9 + Math.random() * .12; if (!first) C.card[i] = .05; C.cc[i] = v; C.tc[i] = 1; } },
    leave() { clearTimeout(this.timer); C.push = 1; for (let i = 1; i < C.n; i++) { C.tc[i] = 0; C.cd[i] = 0; } } };

  /* 10. Your turn: your colour takes over the ground */
  S.book = { mood: 'orange', enter() { this.show(ui.route()); if (!tall()) C.youAt = [46, 40]; }, show(k) { k ? sign(k, { size: 74, region: tall() ? [.1, .1, .9, .44] : [.5, .14, .96, .92] }) : spell('YOUR TURN', { box: { w: 92, h: 66 }, region: tall() ? [.08, .12, .92, .44] : [.48, .16, .96, .88] }); } };
  return S;
}
