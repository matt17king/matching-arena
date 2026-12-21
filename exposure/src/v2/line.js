// The line. One set of white lines, drawn on a canvas behind the page. It starts as the markings of a football pitch and
// redraws itself as the things fans already love: a record, a shirt, a controller, a phone, a stadium, a voice.
// Every shape is a list of strokes, each resampled to the same number of points, so any shape can turn into any other.
import { clamp, lerp, reduced } from './base.js';
const N = 73, K = 46, TAU = Math.PI * 2, rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const GROUND = { night: [15, 10, 7], ivory: [247, 241, 232], red: [209, 10, 30] }, INK = { night: 'ivory', ivory: 'night', red: 'ivory' }, BALL = { night: 'red', ivory: 'red', red: 'ivory' };
const css = c => `rgb(${c.join()})`;

/* ---------- strokes */
const even = pts => {
  if (pts.length < 14) { // a line with corners keeps them: the points are shared out side by side, and every corner gets one
    const n = pts.length - 1, len = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1], (q[2] || 0) - (pts[i][2] || 0)) || 1e-6), T = len.reduce((a, b) => a + b), at = [0]; let sum = 0; len.forEach((l, i) => { sum += l; at.push(i === n - 1 ? N - 1 : Math.max(at[i] + 1, Math.min(N - 1 - (n - 1 - i), Math.round(sum / T * (N - 1))))); });
    const o = new Float32Array(N * 3); for (let i = 0; i < n; i++) for (let j = at[i]; j <= at[i + 1]; j++) for (let c = 0; c < 3; c++) o[j * 3 + c] = lerp(pts[i][c] || 0, pts[i + 1][c] || 0, (j - at[i]) / (at[i + 1] - at[i])); return o; } // N points spaced evenly along a line of [x, y, z]
  const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], (pts[i][2] || 0) - (pts[i - 1][2] || 0)));
  const L = d[d.length - 1] || 1, o = new Float32Array(N * 3); let k = 0;
  for (let i = 0; i < N; i++) { const t = L * i / (N - 1); while (k < d.length - 2 && d[k + 1] < t) k++; const f = clamp((t - d[k]) / (d[k + 1] - d[k] || 1)); for (let c = 0; c < 3; c++) o[i * 3 + c] = lerp(pts[k][c] || 0, pts[k + 1][c] || 0, f); }
  return o; };
const seg = (...p) => even(p), arc = (x, y, r, a = 0, b = TAU, z = 0, ry = r) => even(Array.from({ length: 73 }, (_, i) => { const t = lerp(a, b, i / 72); return [x + Math.cos(t) * r, y + Math.sin(t) * ry, z]; }));
const box = (x, y, w, h, z = 0) => seg([x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], [x, y, z]);
const P = document.createElementNS('http://www.w3.org/2000/svg', 'path');
const path = (d, k, ox, oy, z = 0) => { P.setAttribute('d', d); const L = P.getTotalLength(); return even(Array.from({ length: 200 }, (_, i) => { const q = P.getPointAtLength(L * i / 199), x = (q.x - ox) * k, y = (q.y - oy) * k; return [x, y, typeof z === 'function' ? z(x, y) : z]; })); };
// every shape is filled to K strokes by doubling some of them up, spread evenly
const fill = s => Array.from({ length: K }, (_, i) => s[Math.floor(i * s.length / K)]);

/* ---------- the shapes. rx, ry, rz turn them; at(m) places them: [across, down, size], as parts of the screen */
const pitchLines = () => { const X = 1.05, Y = .68, s = [box(-X, -Y, 2 * X, 2 * Y), seg([0, -Y], [0, Y]), arc(0, 0, .183), arc(0, 0, .012)];
  for (const d of [-1, 1]) { const g = d * X; s.push(seg([g, -.403], [g - d * .33, -.403], [g - d * .33, .403], [g, .403]), seg([g, -.183], [g - d * .11, -.183], [g - d * .11, .183], [g, .183]), arc(g - d * .22, 0, .008), seg([g, -.073], [g + d * .05, -.073], [g + d * .05, .073], [g, .073]));
    const a = Math.acos(.11 / .183), c = d > 0 ? Math.PI : 0; s.push(arc(g - d * .22, 0, .183, c - a, c + a)); for (const e of [-1, 1]) { const q = d > 0 ? (e > 0 ? Math.PI : Math.PI / 2) : (e > 0 ? -Math.PI / 2 : 0); s.push(arc(g, e * Y, .02, q, q + Math.PI / 2)); } }
  return s; };
const shirtD = 'M150 40 C165 62 235 62 250 40 L300 58 L378 142 L322 190 L292 160 L296 372 L104 372 L108 160 L78 190 L22 142 L100 58 Z', drape = (x, y) => .32 * (1 - x * x * 1.4) + .03 * Math.sin(y * 7 + x * 3);
const padD = 'M118 92 C150 84 250 84 282 92 C330 88 356 130 372 214 C384 276 344 290 316 256 C300 236 290 222 270 222 L130 222 C110 222 100 236 84 256 C56 290 16 276 28 214 C44 130 70 88 118 92 Z';
const make = {
  pitch: () => ({ s: pitchLines() }),
  record: () => { const s = [arc(0, 0, 1), arc(0, 0, .985)]; for (let i = 0; i < 27; i++) { const r = .4 + i * .0208, a = rnd(i) * TAU, g = .25 + rnd(i + 50) * 1.1; s.push(arc(0, 0, r, a, a + TAU - g)); } s.push(arc(0, 0, .33), arc(0, 0, .31), arc(0, 0, .16, 0, 2), arc(0, 0, .035)); const spin = s.length;
    s.push(arc(1.12, -.86, .13, 0, TAU, .12), arc(1.12, -.86, .05, 0, TAU, .16), seg([1.12, -.86, .16], [1.16, .1, .16], [.86, .52, .1]), seg([1.14, -.86, .16], [1.18, .1, .16], [.88, .53, .1]), seg([.9, .47, .1], [.76, .6, .05], [.8, .65, .05], [.94, .53, .1], [.9, .47, .1])); return { s, spin }; },
  shirt: () => { const p = d => path(d, 1 / 200, 200, 206, drape), s = [p(shirtD), p('M144 42 C164 78 236 78 256 42'), p('M138 45 C160 92 240 92 262 45'), p('M100 58 C112 90 112 130 108 160'), p('M300 58 C288 90 288 130 292 160'), p('M34 129 L90 178'), p('M42 121 L98 168'), p('M366 129 L310 178'), p('M358 121 L302 168'), p('M104 362 L296 362'), p('M104 352 L296 352')];
    for (const x of [118, 130, 270, 282]) s.push(p(`M${x} ${x < 200 ? 100 : 100} L${x} 372`));
    for (const o of [0, 7]) s.push(p(`M${146 - o + 6} ${176 + o} C150 ${134 + o} ${196 - o} ${134 + o} ${194 - o} ${176} C192 206 154 236 ${148 + o / 2} ${272 - o} L${196 - o / 2} ${272 - o}`), p(`M${210 + o / 2} ${146 + o} C${262 - o} ${134 + o} ${262 - o} 206 226 206 C${268 - o} 204 ${266 - o} ${280 - o} ${208 + o / 2} ${268 - o}`)); return { s }; },
  pad: () => { const p = (d, z = .1) => path(d, 1 / 190, 200, 180, z), c = (x, y, r, z = .1) => arc((x - 200) / 190, (y - 180) / 190, r / 190, 0, TAU, z), s = [p(padD), p(padD, .02), p(padD, -.08), p(padD, -.16), p('M126 106 C160 99 240 99 274 106', .13)];
    for (const [x, y] of [[150, 196], [250, 196]]) s.push(c(x, y, 26), c(x, y, 20, .22), c(x, y, 13, .24)); for (const [x, y] of [[300, 128], [300, 168], [280, 148], [320, 148]]) s.push(c(x, y, 9), c(x, y, 7, .15));
    s.push(p('M92 124 h16 v16 h16 v16 h-16 v16 h-16 v-16 h-16 v-16 h16 Z', .13), p('M168 118 h64 v34 h-64 Z', .12), p('M178 166 h12'), p('M210 166 h12'), p('M96 90 C104 76 136 74 146 86', -.02), p('M304 90 C296 76 264 74 254 86', -.02)); return { s }; },
  phone: () => { const r = (w, h, q, z) => path(`M${-w + q} ${-h} H${w - q} Q${w} ${-h} ${w} ${-h + q} V${h - q} Q${w} ${h} ${w - q} ${h} H${-w + q} Q${-w} ${h} ${-w} ${h - q} V${-h + q} Q${-w} ${-h} ${-w + q} ${-h} Z`, .01, 0, 0, z), l = (d, z = .06) => path(d, .01, 0, 0, z);
    const s = [r(48, 98, 13, .06), r(48, 98, 13, 0), r(48, 98, 13, -.06), r(43.5, 93.5, 9, .06), l('M-13 -87 H13'), l('M-13 -20 L17 -1 L-13 18 Z'), arc(0, -.01, .33, 0, TAU, .06), l('M-36 62 H10'), l('M-36 70 H-8'), l('M-36 82 H36'), l('M-36 82 H-2', .07), arc(-.02, .82, .025, 0, TAU, .07)];
    for (const y of [0, 24, 46]) s.push(l(y ? (y === 24 ? 'M25 32 q0 -8 8 -8 q8 0 8 8 q0 8 -8 8 l-6 2 z' : 'M25 58 L41 50 L35 64 L32 58 Z') : 'M33 16 C20 6 24 -4 33 4 C42 -4 46 6 33 16 Z'));
    for (let i = 0; i < 5; i++) s.push(arc(0, 0, 1.1 + i * .12, -.62, .62, 0), arc(0, 0, 1.1 + i * .12, Math.PI - .62, Math.PI + .62, 0)); return { s, ripple: 14 }; },
  bowl: () => { const ring = (i, a = 0, b = TAU) => { const w = .74 + i * .042, h = .5 + i * .042, z = Math.pow(i, 1.22) * .022 + (i > 12 ? .07 : 0); return Array.from({ length: 120 }, (_, k) => { const t = lerp(a, b, k / 119), c = Math.cos(t), n = Math.sin(t); return [w * Math.sign(c) * Math.pow(Math.abs(c), .62), h * Math.sign(n) * Math.pow(Math.abs(n), .62), z]; }); }, s = [];
    const q = pitchLines().slice(0, 12).map(a => { const o = a.slice(); for (let i = 0; i < N; i++) { o[i * 3] *= .55; o[i * 3 + 1] *= .55; } return o; }); s.push(...q); for (let i = 0; i < 24; i++) if (i !== 12) s.push(even(ring(i))); 
    for (let i = 0; i < 11; i++) { const t = i / 11 * TAU + .14; s.push(even([0, 6, 11.4, 13, 18, 23].map(k => { const r = ring(k, t, t + .001); return r[0]; }))); }
    const crowd = []; for (let i = 0; i < 5200; i++) { const k = 1 + Math.floor(rnd(i) * 23.3), t = rnd(i + 9999) * TAU, r = ring(k, t, t + .001)[0]; crowd.push([r[0], r[1], r[2] + .012, rnd(i + 4242)]); } return { s, crowd }; },
  wave: () => ({ s: Array.from({ length: K }, () => new Float32Array(N * 3)), live(t, s) { for (let i = 0; i < K; i++) for (let j = 0; j < N; j++) { const x = j / (N - 1) * 2 - 1, e = Math.exp(-x * x * 7), y = i / (K - 1) * 2 - 1; const v = Math.abs(Math.sin(x * 9 + i * .55 + t * 1.3) * .55 + Math.sin(x * 17 - i * .9 - t * 2.1) * .3 + Math.sin(x * 31 + i * 1.7 + t * 2.9) * .16) * e; s[i][j * 3] = x * 1.15; s[i][j * 3 + 1] = y * .92 - v * .36; s[i][j * 3 + 2] = 0; } } }),
  door: () => { const F = .62, s = pitchLines().map(a => { const o = new Float32Array(N * 3); for (let i = 0; i < N; i++) { o[i * 3] = a[i * 3] * 1.25; o[i * 3 + 1] = F; o[i * 3 + 2] = a[i * 3 + 1] * 1.25 + .85; } return o; });
    const w = .3, h = -.72, up = (x, y, z = 0) => [x, y, z]; for (const g of [0, .035, .07]) s.push(seg(up(-w - g, F), up(-w - g, h - g), up(w + g, h - g), up(w + g, F)));
    const a = 2.35, lx = -w + Math.cos(a) * 2 * w, lz = Math.sin(a) * 2 * w; s.push(seg([-w, F, 0], [-w, h, 0], [lx, h, lz], [lx, F, lz], [-w, F, 0]));
    const L = (u, y) => [-w + (lx + w) * u, y, lz * u]; s.push(seg(L(.14, -.6), L(.86, -.6), L(.86, -.08), L(.14, -.08), L(.14, -.6)), seg(L(.14, .06), L(.86, .06), L(.86, .5), L(.14, .5), L(.14, .06)), seg(L(.9, -.02), L(.94, -.02), L(.94, .03), L(.9, .03), L(.9, -.02)));
    for (let i = 0; i < 5; i++) { const u = i / 4 * 2 - 1; s.push(seg([u * w, F, 0], [u * w * 2.6, F, .8])); } return { s }; },
};
const POSE = { // m: phone
  hero: { of: 'pitch', at: (m, W, H) => m ? [.42, H < 600 ? .93 : H < 700 ? .78 : .66, .6] : [.4, .97, .66], turn: (t, m) => [m ? 1.24 : 1.33, 0, .06 + Math.sin(t * .12) * .03] },
  pitch: { at: m => m ? [.5, .5, .44] : [.5, .5, .56], turn: (t, m) => [0, 0, m ? Math.PI / 2 : 0] },
  record: { at: m => m ? [.48, .34, .36] : [.7, .53, .335], turn: t => [.62, -.3, -.12 + Math.sin(t * .3) * .03] },
  shirt: { at: m => m ? [.5, .35, .37] : [.72, .53, .39], turn: t => [.05, Math.sin(t * .55) * .42, 0] },
  pad: { at: m => m ? [.5, .35, .39] : [.71, .52, .4], turn: t => [-.35 + Math.sin(t * .5) * .1, Math.sin(t * .4) * .42, -.08] },
  phone: { at: m => m ? [.5, .34, .29] : [.74, .52, .35], turn: t => [.08, -.35 + Math.sin(t * .45) * .22, .06] },
  bowl: { at: m => m ? [.5, .36, .36] : [.735, .57, .345], turn: t => [.98, 0, t * .06] },
  wave: { at: (m, W, H) => m ? H < 600 ? [.5, .29, .22] : H < 700 ? [.5, .31, .28] : [.5, .3, .32] : [.755, .53, .335], turn: () => [0, 0, 0] },
  door: { at: (m, W, H) => m ? H < 600 ? [.62, .25, .2] : H < 700 ? [.5, .29, .26] : [.5, .33, .33] : [.76, .5, .375], turn: t => [-.26, -.3 + Math.sin(t * .25) * .08, 0] },
};
const BALLAT = { hero: [.0, 0, .0], pitch: [0, 0, 0], record: [0, 0, .06], shirt: [.24, -.42, .3], pad: [.526, -.063, .17], phone: [-.02, .82, .08], bowl: [0, 0, 0], wave: [0, -.98, 0], door: [.0, .585, .3] };

/* ---------- the canvas */
export function createLine(cv, keysOf, clock) { // keysOf() gives the page's keyframes, in order: { shape, ground, a, b, step } where the change into it runs from scroll a to scroll b
  const g = cv.getContext('2d'), geo = {}, A = new Float32Array(K * N * 2), B = new Float32Array(K * N * 2), O = new Float32Array(K * N * 2), mouse = { x: -999, y: -999, k: 0 };
  const get = n => { const k = POSE[n]?.of || n; if (!geo[k]) { geo[k] = make[k](); if (!geo[k].live) geo[k].s = fill(geo[k].s); geo[k].n = geo[k].s.length; } return geo[k]; };
  let W = 1, H = 1, D = 1, m = false, keys = [], y = scrollY, on = true;
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; m = W < 900; D = Math.min(m ? 2 : 1.75, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; keys = keysOf(H, m); };
  const cam = (n, t) => { const p = POSE[n], [cx, cy, s] = p.at(m, W, H), [a, b, c] = p.turn(t, m), S = s * (m ? Math.max(W, Math.min(H * .62, W * 1.3)) : Math.min(H * 1.12, W * .72)) * (n === 'hero' ? 2.1 : 1), f = n === 'hero' ? 1.9 : 3.4, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    return (x, y, z) => { let u = x * cc - y * sc, v = x * sc + y * cc, w = z; [v, w] = [v * ca - w * sa, v * sa + w * ca]; [u, w] = [u * cb + w * sb, -u * sb + w * cb]; const q = f / Math.max(.35, f - w); return [cx * W + u * q * S, cy * H + v * q * S]; }; };
  function lay(n, t, out) { // a shape, turned and placed, in screen pixels
    if (n === 'frames') return frames(out);
    const q = get(n), c = cam(n, t); q.live?.(t, q.s); const spin = q.spin ? t * .9 : 0, sc = Math.cos(spin), ss = Math.sin(spin), base = q.spin ? Math.floor(q.spin * K / (q.raw || (q.raw = make[n]().s.length))) : 0;
    for (let i = 0; i < K; i++) { const s = q.s[i]; for (let j = 0; j < N; j++) { let x = s[j * 3], yy = s[j * 3 + 1]; if (i < base) [x, yy] = [x * sc - yy * ss, x * ss + yy * sc]; const r = c(x, yy, s[j * 3 + 2]); out[(i * N + j) * 2] = r[0]; out[(i * N + j) * 2 + 1] = r[1]; } }
    return c(...BALLAT[n]);
  }
  // on Work and Writing the lines become the frames round the pictures
  function frames(out) { const els = [...document.querySelectorAll('[data-frame]')], R = els.map(e => e.getBoundingClientRect()), n = R.length || 1; for (let i = 0; i < K; i++) { const r = R[i % n] || { left: 0, top: 0, width: 1, height: 1 }, o = 7 + Math.floor(i / n) * (m ? 5 : 8), x = r.left - o, yy = r.top - o, w = r.width + 2 * o, h = r.height + 2 * o, far = Math.floor(i / n) > 3; for (let j = 0; j < N; j++) { const u = j * 4 / (N - 1 + 1e-6), e = Math.floor(u), d = u - e; let a, b; if (!e) { a = x + w * (j === 0 ? 0 : d); b = yy; } else if (e === 1) { a = x + w; b = yy + h * d; } else if (e === 2) { a = x + w * (1 - d); b = yy + h; } else { a = x; b = yy + h * (1 - d); } const k = (i * N + j) * 2; out[k] = far ? out[k - n * N * 2] : a; out[k + 1] = far ? out[k + 1 - n * N * 2] : b; } } const r = R.find(q => q.bottom > H * .15) || R[R.length - 1]; return r ? [r.right + 7, r.top - 7] : [W / 2, H / 2]; }
  function draw(col, w, from, under) { g.strokeStyle = css(col); g.lineWidth = w; g.lineJoin = 'round';
    if (under) { g.fillStyle = css(under); for (let i = 0; i < K; i++) { const s = i * N * 2; g.beginPath(); g.moveTo(O[s], O[s + 1]); for (let j = 1; j < N; j++) g.lineTo(O[s + j * 2], O[s + j * 2 + 1]); g.save(); g.lineTo(O[s + N * 2 - 2], O[s + N * 2 - 1] + 30); g.lineTo(O[s], O[s + 1] + 30); g.fill(); g.restore(); g.beginPath(); g.moveTo(O[s], O[s + 1]); for (let j = 1; j < N; j++) g.lineTo(O[s + j * 2], O[s + j * 2 + 1]); g.stroke(); } return; } g.beginPath(); for (let i = 0; i < K; i++) { const s = i * N * 2; g.moveTo(O[s], O[s + 1]); const e = from == null ? N : Math.max(1, Math.ceil(N * clamp(from * 1.6 - i / K * .6))); for (let j = 1; j < e; j++) g.lineTo(O[s + j * 2], O[s + j * 2 + 1]); } g.stroke(); }
  const born = performance.now(), io = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; let ground = '', last = '', then = 0;
  const turn0 = (a, b) => a.ground !== b.ground;
  function frame(now) {
    if (on && !document.hidden) {
      const t = reduced ? 0 : now / 1000; y = clock ? (reduced ? 1 : clock()) : reduced ? scrollY : Math.abs(scrollY - y) > H * 3 ? scrollY : lerp(y, scrollY, 1 - Math.exp((then - now) / 75)); then = now; if (!clock && Math.abs(y - scrollY) < .3) y = scrollY;
      let k = 0; while (k < keys.length - 1 && y > keys[k + 1].a) k++;   // k: the key we are moving into, or resting on
      const to = keys[k], fr = keys[Math.max(0, k - 1)]; let p = k ? clamp((y - to.a) / (to.b - to.a)) : 1; if (reduced) p = p > .5 ? 1 : 0;
      const same = fr.shape === to.shape; let ba = null, bb;
      if (p < 1 && !same) ba = lay(fr.shape, t, A); bb = lay(to.shape, t, B);
      if (ba) for (let i = 0; i < K; i++) { const e = io(clamp(p * 1.55 - i / K * .55)), f = Math.sin(e * Math.PI) * (m ? 26 : 54), a = rnd(i) * TAU; for (let j = 0; j < N; j++) { const q = (i * N + j) * 2, u = j / N * 5 + a; O[q] = lerp(A[q], B[q], e) + Math.cos(u) * f; O[q + 1] = lerp(A[q + 1], B[q + 1], e) + Math.sin(u * 1.3) * f; } } else O.set(B);
      mouse.k = lerp(mouse.k, mouse.on ? 1 : 0, .1); if (mouse.k > .02 && to.shape !== 'frames') { const R = 150; for (let i = 0; i < O.length; i += 2) { const dx = O[i] - mouse.x, dy = O[i + 1] - mouse.y, d = Math.hypot(dx, dy); if (d < R) { const f = (1 - d / R) ** 2 * 26 * mouse.k / (d || 1); O[i] += dx * f; O[i + 1] += dy * f; } } }
      const e = io(p), ball = ba ? [lerp(ba[0], bb[0], e), lerp(ba[1], bb[1], e) - Math.sin(e * Math.PI) * H * .14] : bb.slice(); const local = y - to.b; if (turn0(fr, to) && (fr.shape === 'frames' || to.shape === 'frames')) { ball[0] = clamp(ball[0], W * .1, W * .9); ball[1] = clamp(ball[1], H * .1, H * .9); } to.ball?.(ball, p, local, cam, t, W, H);
      const G0 = fr.ground, G1 = to.ground, turn = G0 !== G1 && p < 1 && p > 0, lw = m ? 1.25 : 1.6;
      g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = css(GROUND[turn ? G0 : G1]); g.fillRect(0, 0, W, H);
      const intro = (k === 0 || clock) && !reduced ? clamp((now - born - 250) / 1700) : 1, rest = to.rest ?? 1;
      const crowd = (sh, al, ink) => { const q = geo.bowl; if (!q || al <= 0) return; const c = cam('bowl', t), f = to.shape === 'bowl' ? (to.fill ?? 0) : 1, was = fr.shape === 'bowl' ? fr.fill ?? 0 : 0, n = lerp(was, f, to.shape === 'bowl' ? e : 0); g.fillStyle = css(ink); g.globalAlpha = al; const z = m ? 1.7 : 2.7; g.beginPath(); for (const d of q.crowd) if (d[3] < n) { const r = c(d[0], d[1], d[2]); g.rect(r[0] - z / 2, r[1] - z / 2 - Math.max(0, Math.sin(t * 3 + d[3] * 60)) * 2.2, z, z); } g.fill(); g.globalAlpha = 1; };
      const all = (gr) => { const calm = to.shape === 'bowl' && e > .5 ? 1 - (e - .5) * 1.1 : 1; g.globalAlpha = same && to.shape === 'bowl' ? .45 : Math.max(.45, calm); draw(GROUND[INK[gr]], lw, intro < 1 ? intro : null, to.shape === 'wave' && p === 1 ? GROUND[gr] : null); g.globalAlpha = 1; if (to.shape === 'bowl' && (same || p === 1)) crowd('bowl', 1, GROUND[INK[gr]]); };
      const bc = GROUND[turn ? G1 : BALL[G1]], rad = (m ? 7 : 10);
      if (turn) { all(G0); const R = Math.pow(clamp((p - .12) / .8), 2.2) * Math.hypot(W, H) * 1.05 + rad; g.save(); g.beginPath(); g.arc(ball[0], ball[1], R, 0, TAU); g.fillStyle = css(GROUND[G1]); g.fill(); g.clip(); if (R > rad + 2) all(G1); g.restore(); if (p > .55) { g.globalAlpha = clamp((p - .55) * 4); g.fillStyle = css(GROUND[BALL[G1]]); g.beginPath(); g.arc(ball[0], ball[1], rad, 0, TAU); g.fill(); g.globalAlpha = 1; } }
      else { all(G1); if (intro === 1 || k) { const pop = k ? 1 : clamp((now - born - 1950) / 400); g.fillStyle = css(bc); g.beginPath(); g.arc(ball[0], ball[1], rad * (pop < 1 ? pop * (2 - pop) * 1.1 : 1), 0, TAU); g.fill(); } }
      const gr = turn && p > .72 || !turn ? G1 : G0; if (gr !== ground && getComputedStyle(cv).position === 'fixed') { ground = gr; document.documentElement.dataset.ground = gr; } const fl = to.shape === 'frames' && p === 1 ? 'on' : ''; if (fl !== last) { last = fl; document.documentElement.dataset.flow = fl; }
    }
    requestAnimationFrame(frame);
  }
  size(); new ResizeObserver(size).observe(cv); new ResizeObserver(() => (keys = keysOf(H, m))).observe(document.body);
  if (matchMedia('(hover:hover)').matches && !reduced) { addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY - cv.getBoundingClientRect().top; mouse.on = true; }, { passive: true }); document.addEventListener('pointerleave', () => (mouse.on = false)); }
  if (getComputedStyle(cv).position !== 'fixed') new IntersectionObserver(e => (on = e[0].isIntersecting)).observe(cv);
  requestAnimationFrame(frame); return { size, get keys() { return keys; } };
}
