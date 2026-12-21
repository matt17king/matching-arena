/* v2 home: "One take". One camera move, driven by the scroll, through Matt's world. Piccadilly's screens become the film,
   the film becomes the TV, the TV becomes the trophy room, and so on until the jet window looks down on Piccadilly again.
   Each section holds while its words are read; the last screen's height of each is the move into the next room. */
import { $, $$, clamp, lerp, sstep, esc, LIVE, day, reduced } from './base.js';
import './home.css';
import POSTS from './posts.json';
import { WORKED_WITH } from '../content.js';

const PW = 2000, PH = 1116, A = document.documentElement.dataset.assets || '../', root = document.documentElement;
/* a camera: x, y = the point of the picture it looks at (%), z = zoom over "just covers the screen",
   ax, ay = where on the screen that point sits. m = what changes on a phone. */
const TV = [[63.45, 8.9], [76.4, 22], [76.4, 38.2], [63.45, 24.9]];
const R = {
  piccadilly: { img: 'piccadilly', side: 'l', cams: [{ x: 78, y: 26, z: 1.12, ax: .74, ay: .36, m: { x: 81, z: 1.12 } }, { x: 80, y: 25, z: 1.24, ax: .73, ay: .38, m: { x: 82, z: 1.2 } }],
    out: { how: 'pin', q: [[74.95, 9.3], [96, 10], [95.7, 30], [74.95, 28.5]] } },
  film: { side: 'f', cams: [{ x: 50, y: 50, z: 1 }], out: { how: 'unpin', q: TV } },
  living: { img: 'living', side: 'l', cams: [{ x: 69, y: 27, z: 1.55, ax: .7, ay: .42, m: { x: 68, y: 30, z: 1.25 } }, { x: 70, y: 24, z: 2.1, ax: .72, ay: .46, m: { z: 1.55 } }], out: { how: 'pin', q: TV } },
  trophies: { img: 'trophies', side: 'r', cams: [{ x: 10.6, y: 47, z: 2.3, ax: .26, ay: .5 }, { x: 22, y: 45, z: 2.2, ax: .27, ay: .5 }, { x: 33, y: 42, z: 2.2, ax: .27, ay: .5 }, { x: 43, y: 38, z: 2.2, ax: .27, ay: .5 }, { x: 40, y: 44, z: 1.15, ax: .3, ay: .5 }].map(c => ({ ...c, m: { z: c.z > 2 ? 1.9 : 1.05 } })), out: { how: 'slide' } },
  wardrobe: { img: 'wardrobe', side: 'l', cams: [{ x: 56, y: 40, z: 1.2, ax: .66, ay: .5 }, { x: 80, y: 46, z: 1.45, ax: .72, ay: .5, m: { x: 78, z: 1.2 } }], out: { how: 'clip', q: [[92.1, 34], [96.4, 39], [92.4, 88], [88.2, 82]] } },
  office: { img: 'office', side: 'l', cams: [{ x: 66, y: 30, z: 1.3, ax: .68, ay: .46, m: { x: 68, y: 24, z: 1.15 } }, { x: 68.5, y: 23, z: 1.62, ax: .71, ay: .45, m: { x: 68, z: 1.3 } }], out: { how: 'clip', q: [[15.6, -2], [35.2, -2], [35.2, 33.5], [16, 56]] } },
  jet: { img: 'jet', side: 'r', cams: [{ x: 34, y: 45, z: 1.3, ax: .34, ay: .5 }, { x: 27, y: 42, z: 1.5, ax: .32, ay: .48 }], out: { how: 'port', c: [24.6, 38], h: [2.45, 6.1] } },
  close: { img: 'piccadilly', side: 'l', cams: [{ x: 80, y: 26, z: 1.2, ax: .74, ay: .38, m: { x: 81, z: 1.12 } }] },
};

/* ---------- fill the lists */
const three = POSTS.slice(0, 3), href = p => `${LIVE}writing/${p.slug}/`;
$('.wall').innerHTML = three.map(p => `<li><a href="${href(p)}"><b>${esc(p.h)}</b><span>${p.topic}, ${day(p.date)}</span></a></li>`).join('');
const pick = ['FIFA', 'UEFA Champions League', 'LaLiga', 'Bundesliga', 'Manchester City', 'FC Barcelona', 'Arsenal', 'DP World Tour', 'adidas', 'Puma', 'The Couture Club', 'Gym King'];
$('.logos').innerHTML = pick.map(n => WORKED_WITH.find(w => w[0] === n)).map(([n, f]) => `<li role="img" aria-label="${esc(n)}" style="--m:url(${new URL(`${A}logos/${f}`, document.baseURI)})"></li>`).join('');
const say = $('[data-say]'); say.innerHTML = say.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' '); const words = $$('.w', say);
const secs = $$('.s').map(el => ({ el, k: el.dataset.room, copy: $('.copy', el), steps: $$('[data-step]', el), at: -1, ...R[el.dataset.room] }));

if (reduced) { root.classList.add('flat'); secs.forEach(s => s.el.style.setProperty('--bg', `url(${A}${s.img ? `rooms/${s.img}.webp` : 'photos/wimbledon-cover.jpg'})`)); }
else run();

function run() {
  const stage = $('.stage'), rail = $('.rail');
  rail.innerHTML = secs.map(s => `<a href="#${s.el.id}"><span>${s.el.dataset.name}</span><i></i></a>`).join(''); const dots = $$('a', rail);
  const board = n => `<div class="wet"></div><img class="board" src="${A}v2/board-${n}.webp" alt="">`;
  const inside = {
    piccadilly: board('matt'), close: board('close'),
    living: `<div class="fire"></div><div class="pin tv">${['wimbledon-cover', 'super-bowl', 'foden-couture'].map((f, i) => `<img src="${A}photos/${f}.jpg" alt="" style="object-position:${['52% 50%', '50% 72%', '50% 26%'][i]}">`).join('')}</div>`,
    office: three.map(p => `<a class="pin art" href="${href(p)}" tabindex="-1"><img src="${A}photos/${p.img}" alt=""></a>`).join(''),
  };
  secs.forEach((s, i) => {
    const d = document.createElement('div'); d.className = 'sc'; d.dataset.k = s.k; d.style.zIndex = i;
    d.innerHTML = (s.img ? `<div class="plate"><img data-src="${A}rooms/${s.img}.webp" alt="" decoding="async">${inside[s.k] || ''}</div>` : `<img class="cover" src="${A}photos/wimbledon-cover.jpg" alt="">`) + (s.img === 'piccadilly' ? '<canvas class="rain"></canvas>' : '') + `<div class="shade ${s.side}"></div>`;
    stage.append(d); Object.assign(s, { sc: d, plate: $('.plate', d), pic: $('[data-src]', d), shade: $('.shade', d), rain: $('.rain', d) });
  });
  $('.sc[data-k=film]').style.zIndex = 9;    // the film sits over the living room while it shrinks onto the TV
  const load = i => { const p = secs[i]?.pic; if (p && !p.src) p.src = p.dataset.src; };
  load(0); addEventListener('load', () => secs.forEach((_, i) => setTimeout(() => load(i), 200 + i * 250)));

  let vw, vh, phone, s0, vis; // vis: the height of the picture's part of the screen (on a phone the words have the rest)
  // four corners onto four corners: the matrix that lays a w × h box onto a screen in the picture
  const homog = (w, h, q) => {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, a1 = x1 - x2, b1 = y1 - y2, a2 = x3 - x2, b2 = y3 - y2, a3 = x0 - x1 + x2 - x3, b3 = y0 - y1 + y2 - y3, D = a1 * b2 - a2 * b1 || 1e-9, g = (a3 * b2 - a2 * b3) / D, k = (a1 * b3 - a3 * b1) / D;
    return `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(n => +n.toPrecision(9)).join(',')})`;
  };
  const pc = q => q.map(([x, y]) => [x / 100 * PW, y / 100 * PH]);
  // a camera, settled: the picture's scale and the picture point at the middle of the view, kept inside the picture's edges
  const settle = c => { const k = phone ? { ...c, ax: .5, ay: .5, ...c.m } : { ax: .5, ay: .5, ...c }, s = s0 * k.z, hx = vw / 2 / s / PW, hy = vis / 2 / s / PH;
    return { s, x: clamp(k.x / 100 - (k.ax - .5) * vw / s / PW, hx, 1 - hx), y: clamp(k.y / 100 - (k.ay - .5) * vis / s / PH, Math.min(hy, .5), Math.max(1 - hy, .5)) }; };
  // between two cameras the way a real push-in goes: the zoom is even, and the point being pushed into stays put
  const between = (a, b, t) => { if (b.full) { const s = a.s * Math.pow(b.s / a.s, t), k = a.s / s * (1 - t); return { s, x: b.x + (a.x - b.x) * k, y: b.y + (a.y - b.y) * k }; } if (a.full) return between(b, a, 1 - t); const s = a.s * Math.pow(b.s / a.s, t), f = Math.abs(b.s / a.s - 1) < .01 ? t : (1 / s - 1 / a.s) / (1 / b.s - 1 / a.s); return { s, x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) }; };
  const into = q => { const xs = q.map(p => p[0]), ys = q.map(p => p[1]), w = (Math.max(...xs) - Math.min(...xs)) / 100 * PW, h = (Math.max(...ys) - Math.min(...ys)) / 100 * PH;
    return { s: Math.min(s0 * 13, Math.max(vw / w, vh / h) * .95), x: (Math.max(...xs) + Math.min(...xs)) / 200, y: (Math.max(...ys) + Math.min(...ys)) / 200, full: 1 }; };
  const put = (s, c, my = vis / 2) => { s.T = [vw / 2 - c.x * PW * c.s, my - c.y * PH * c.s, c.s]; s.plate.style.transform = `translate3d(${(s.T[0] + px * c.s / s0).toFixed(2)}px,${(s.T[1] + py * c.s / s0).toFixed(2)}px,0) scale(${c.s.toFixed(5)})`; };
  const on = (s, q) => pc(q).map(([x, y]) => [s.T[0] + x * s.T[2], s.T[1] + y * s.T[2]]);
  const poly = pts => `polygon(${pts.map(p => p.map(n => n.toFixed(1) + 'px').join(' ')).join(',')})`;
  const full = () => [[0, 0], [vw, 0], [vw, vh], [0, vh]], mix = (a, b, t) => a.map((p, i) => [lerp(p[0], b[i][0], t), lerp(p[1], b[i][1], t)]);

  function measure() {
    vw = innerWidth; vh = stage.clientHeight; phone = vw <= 900; vis = phone ? vh * .6 : vh; s0 = Math.max(vw / PW, vis / PH);
    secs.forEach(s => { s.top = s.el.offsetTop; s.h = s.el.offsetHeight; s.keys = s.cams.map(settle); });
    $$('.rain').forEach(c => { c.width = vw; c.height = vh; });
    const tv = $('.tv'); tv.style.transform = homog(1600, 1000, pc(TV));
    const F = [[[49.8, -1.2], [60.1, 4.3], [59.9, 26.7], [49.8, 20]], [[62.3, 5.9], [73, 12.2], [72.6, 35.4], [62.1, 28.3]], [[75.2, 14.1], [87, 21], [86.5, 45], [75, 37]]];
    $$('.art').forEach((a, i) => { a.style.transform = homog(700, 760, pc(F[i])); });
  }
  let y = scrollY, px = 0, py = 0, mx = 0, my = 0, cur = -1, last = 0;
  const camAt = (s, p) => { const n = s.keys.length - 1; if (!n) return s.keys[0]; const x = p * n, i = Math.min(n - 1, Math.floor(x)); return between(s.keys[i], s.keys[i + 1], s.steps.length > 3 ? sstep(.15, .85, x - i) : sstep(0, 1, x - i)); };
  const show = (s, v) => s.sc.classList.toggle('on', v), clear = s => { s.sc.style.transform = s.sc.style.clipPath = ''; s.sc.style.opacity = 1; };

  function draw() {
    const H = innerHeight; let i = 0; while (i < secs.length - 1 && y >= secs[i + 1].top) i++;
    const s = secs[i], n = secs[i + 1], q = n ? clamp((y - (n.top - H)) / H) : 0;
    secs.forEach((o, k) => { show(o, k === i || (k === i + 1 && q > 0)); if (k !== i && k !== i + 1) return; clear(o); load(k); load(k + 1); });
    const P = clamp((y - s.top) / Math.max(1, s.h - H)); 
    if (s.plate) put(s, camAt(s, P)); s.shade.style.opacity = 1;
    if (n && q > 0) {
      const o = s.out, e = sstep(0, 1, q), end = s.keys[s.keys.length - 1]; const slid = o.how === 'slide' && phone; s.shade.style.opacity = slid ? 1 : 1 - (phone ? sstep(.2, .62, q) : sstep(.05, .5, q)); n.shade.style.opacity = slid ? 1 : phone ? sstep(.35, .8, q) : sstep(.55, 1, q);
      if (n.plate) put(n, n.keys[0]);
      if (o.how === 'pin') { const c = into(o.q); put(s, between(end, c, e), lerp(vis / 2, vh / 2, e)); const m = sstep(.5, 1, q), to = mix(on(s, o.q), full(), m); n.sc.style.transform = homog(vw, vh, to); n.sc.style.opacity = sstep(.02, .24, q); }
      if (o.how === 'unpin') { const c = into(o.q); put(n, between(c, n.keys[0], e), lerp(vh / 2, vis / 2, e)); s.sc.style.transform = homog(vw, vh, mix(full(), on(n, o.q), sstep(0, .5, q))); s.sc.style.opacity = 1 - sstep(.82, 1, q); }
      if (o.how === 'slide') { const x = e * (vw + 40); s.sc.style.transform = `translate3d(${-x}px,0,0)`; n.sc.style.transform = `translate3d(${vw + 40 - x}px,0,0)`; }
      if (o.how === 'clip' || o.how === 'port') {
        const Q = o.q || [[o.c[0] - o.h[0], o.c[1] - o.h[1]], [o.c[0] + o.h[0], o.c[1] - o.h[1]], [o.c[0] + o.h[0], o.c[1] + o.h[1]], [o.c[0] - o.h[0], o.c[1] + o.h[1]]];
        put(s, between(end, into(Q), e), lerp(vis / 2, vh / 2, e)); const m = sstep(.55, 1, q), to = mix(on(s, Q), full(), m);
        if (o.q) n.sc.style.clipPath = m > .995 ? '' : poly(to);
        else { const cx = (to[0][0] + to[1][0]) / 2, cy = (to[0][1] + to[2][1]) / 2, a = (to[1][0] - to[0][0]) / 2, b = (to[2][1] - to[0][1]) / 2, k = 3.6 + m * m * 60; // a rounded window that squares off as it fills the screen
          n.sc.style.clipPath = m > .995 ? '' : poly([...Array(48)].map((_, j) => { const t = j / 48 * Math.PI * 2, c = Math.cos(t), d = Math.sin(t); return [cx + a * Math.sign(c) * Math.abs(c) ** (2 / k), cy + b * Math.sign(d) * Math.abs(d) ** (2 / k)]; })); }
        n.sc.style.opacity = sstep(.04, .28, q); const k0 = n.keys[0]; put(n, { ...k0, s: k0.s * (1 + .5 * (1 - e)) });
      }
    }
    // the words: gone early in the move, back as the next room settles
    secs.forEach((o, k) => { const a = k === i ? 1 - sstep(0, .22, q) : k === i + 1 ? sstep(.7, 1, q) : 0; const el = o.el.firstElementChild; el.style.opacity = a.toFixed(3); o.el.classList.toggle('off', a < .5); });
    [s, n].forEach(o => { if (!o || !o.steps.length) return; const at = o === s ? Math.min(o.steps.length - 1, Math.floor(P * o.steps.length)) : 0; if (at === o.at) return; o.at = at;
      o.steps.forEach((el, k) => { el.classList.toggle('on', k === at); el.classList.toggle('was', k < at); });
      if (o.k === 'living') $$('.tv img').forEach((im, k) => im.classList.toggle('on', k === at));
      if (o.k === 'wardrobe') $$('.prints img').forEach((im, k) => { const d = (k - at + 3) % 3; im.style.zIndex = 3 - d; im.style.transform = `translate(${d * 13}%,${d * -3}%) rotate(${[-2, 4, 9][d]}deg) scale(${1 - d * .07})`; im.style.filter = d ? 'brightness(.55)' : 'none'; });
      if (o.k === 'trophies') count(o.steps[at]); });
    if (s.k === 'film') words.forEach((w, k) => w.classList.toggle('on', k / words.length < P * 1.7 + .12));
    $$('.art').forEach((a, k) => a.classList.toggle('on', (s.k === 'office' && y > s.top - H * .1 + k * H * .06) || (n?.k === 'office' && q > .8 + k * .05)));
    rail.classList.toggle('lit', q > .15 && q < .98); const at = q > .5 ? i + 1 : i; if (at !== cur) { cur = at; dots.forEach((d, k) => k === at ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')); }
  }
  function count(step) { const el = $('.num', step); if (!el) return; const t = el.dataset.t || (el.dataset.t = el.textContent), m = t.match(/^(\D*)(\d+)(.*)$/), n = +m[2], t0 = performance.now(); el.setAttribute('aria-label', t); if (n < 20) return;
    const f = now => { const k = clamp((now - t0) / 1100), e = 1 - (1 - k) ** 4; el.textContent = m[1] + Math.round(n * e) + m[3]; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  const drops = [...Array(110)].map(() => [Math.random(), Math.random(), .5 + Math.random()]);
  function rain(dt) { const s = secs.find(o => o.rain && o.sc.classList.contains('on')); if (!s) return; const c = s.rain, g = c.getContext('2d'); g.clearRect(0, 0, vw, vh); g.strokeStyle = 'rgb(215 225 240/.4)'; g.lineWidth = 1; g.beginPath(); for (const d of drops) { d[1] += dt * d[2] * 1.5; if (d[1] > 1) { d[1] = -.05; d[0] = Math.random(); } const X = d[0] * vw, Y = d[1] * vh; g.moveTo(X, Y); g.lineTo(X - 2, Y + 16 * d[2]); } g.stroke(); }
  function tick(now) { const dt = Math.min(.1, (now - last) / 1000 || .016); last = now; const d = scrollY - y; y = Math.abs(d) < .4 || Math.abs(d) > innerHeight * 3 ? scrollY : y + d * (1 - Math.exp(-dt * 11)); px += (mx - px) * .05; py += (my - py) * .05; draw(); rain(dt); requestAnimationFrame(tick); }
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('pointermove', e => { mx = (.5 - e.clientX / vw) * 14; my = (.5 - e.clientY / vh) * 8; }, { passive: true });
  dots.forEach((d, i) => d.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: secs[i].top, behavior: Math.abs(i - cur) > 1 ? 'auto' : 'smooth' }); }));
  // tabbing to a link inside a section that isn't showing brings that part of the page to it
  document.addEventListener('focusin', e => { const s = secs.find(o => o.el.contains(e.target)); if (!s || !e.target.matches(':focus-visible')) return; const k = s.steps.findIndex(t => t.contains(e.target)); scrollTo(0, s.top + (k < 0 ? 0 : (k + .5) / s.steps.length * (s.h - innerHeight))); });
  measure(); addEventListener('resize', measure); document.fonts?.ready.then(measure); requestAnimationFrame(tick);
}
