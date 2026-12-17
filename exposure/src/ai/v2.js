// The AI site. Scrolling is native: pinned scenes read the scroll position and ease towards it, as on the main site.
// Each page uses a few of these: the home headline, a sentence that sharpens, a demo the scroll plays, a game, the note form.
// Behind it all is the same WebGL light field the main site uses (src/gl/field.js), in this site's colours.
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@fontsource/instrument-serif';
import '@fontsource/instrument-serif/400-italic.css';
import './v2.css';
import { createField } from '../gl/field.js';

const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t), out3 = t => 1 - (1 - t) ** 3, outExpo = t => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
const params = new URLSearchParams(location.search), pad2 = n => String(n).padStart(2, '0');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('still'), fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const canSmear = fine && !reduced && !/^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent); if (!canSmear) root.classList.add('no-smear');

/* ---------- words, the panned-blur arrival, grain */
function split(el) { let i = 0; [...el.childNodes].forEach(c => { if (c.nodeType !== 3) return; const f = document.createDocumentFragment();
  c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) return f.append(' '); const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = t; f.append(s); }); c.replaceWith(f); }); }
let fid = 0;
function smear(el) { if (!canSmear) return; const NS = 'http://www.w3.org/2000/svg', f = document.createElementNS(NS, 'filter'), b = document.createElementNS(NS, 'feGaussianBlur'), from = 38, t0 = performance.now() + (parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0) * 1000;
  f.id = `sm${fid++}`; f.setAttribute('x', '-25%'); f.setAttribute('width', '150%'); f.setAttribute('y', '-10%'); f.setAttribute('height', '120%'); b.setAttribute('stdDeviation', `${from} 0`); f.append(b); $('[data-defs]').append(f); el.style.filter = `url(#${f.id})`;
  const step = now => { const sd = from * (1 - outExpo(clamp((now - t0) / 1300))); if (sd < 0.25) { el.style.filter = ''; f.remove(); return; } b.setAttribute('stdDeviation', `${sd.toFixed(2)} 0`); requestAnimationFrame(step); }; requestAnimationFrame(step); }
{ const c = document.createElement('canvas'); c.width = c.height = 240; const g = c.getContext('2d'), im = g.createImageData(240, 240);
  for (let i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = 128 + (Math.random() - 0.5) * 150; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); $('[data-grain]').style.backgroundImage = `url(${c.toDataURL()})`; }
$$('[data-split]').forEach(split); const sayEl = $('[data-say]'); if (sayEl) split(sayEl); const sayWords = sayEl ? $$('.w', sayEl) : []; 

/* ---------- colour: three rooms (dark, paper, lime), eased between as sections pass the middle of the screen */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), a = (h, al = 1) => [...hex(h), al];
const INK = '#f4f2ec', NIGHT = '#0a0a0b', LIME = '#c8ff3e', PAPER = '#ecebe3';
const THEMES = {
  dark: { css: { bg: a(NIGHT), ink: a(INK), body: a(INK, 0.92), mute: a(INK, 0.62), line: a(INK, 0.14), 'line-strong': a(INK, 0.4), acc: a(LIME), card: a('#16161a', 0.72), 'btn-bg': a(LIME), 'btn-ink': a(NIGHT) },
    gl: { bg: hex(NIGHT), a: hex('#41590c'), b: hex('#0a4a40'), halo: hex(LIME), core: hex(INK), mix: [0.72, 0.5, 0.7, 0.9] } },
  paper: { css: { bg: a(PAPER), ink: a(NIGHT), body: a(NIGHT, 0.86), mute: a(NIGHT, 0.56), line: a(NIGHT, 0.14), 'line-strong': a(NIGHT, 0.42), acc: a('#4a6800'), card: a('#ffffff', 0.55), 'btn-bg': a(NIGHT), 'btn-ink': a(LIME) },
    gl: { bg: hex(PAPER), a: hex('#ffffff'), b: hex(LIME), halo: hex(LIME), core: hex(NIGHT), mix: [0.9, 0.8, 0.6, 0.6] } },
  lime: { css: { bg: a(LIME), ink: a(NIGHT), body: a(NIGHT, 0.88), mute: a(NIGHT, 0.6), line: a(NIGHT, 0.2), 'line-strong': a(NIGHT, 0.5), acc: a(NIGHT), card: a(NIGHT, 0.08), 'btn-bg': a(NIGHT), 'btn-ink': a(LIME) },
    gl: { bg: hex(LIME), a: hex('#eaffa8'), b: hex('#7fb800'), halo: hex(NIGHT), core: hex(INK), mix: [0.7, 0.7, 0.5, 0.9] } },
};
const clone = t => ({ css: Object.fromEntries(Object.entries(t.css).map(([k, v]) => [k, [...v]])), gl: Object.fromEntries(Object.entries(t.gl).map(([k, v]) => [k, [...v]])) });
const theme = { name: 'dark', cur: clone(THEMES.dark), moving: true,
  write() { for (const [k, v] of Object.entries(this.cur.css)) root.style.setProperty(`--${k}`, `rgba(${Math.round(v[0] * 255)},${Math.round(v[1] * 255)},${Math.round(v[2] * 255)},${v[3].toFixed(3)})`); },
  to(n) { if (n !== this.name && THEMES[n]) { this.name = n; this.moving = true; } },
  ease(k) { if (!this.moving) return; const to = THEMES[this.name]; let d = 0;
    for (const g of ['css', 'gl']) for (const key in to[g]) { const c = this.cur[g][key], t = to[g][key]; for (let i = 0; i < c.length; i++) { const n = lerp(c[i], t[i], k); d = Math.max(d, Math.abs(t[i] - n)); c[i] = d < 0.002 ? t[i] : n; } }
    this.write(); this.moving = d >= 0.002; } };
theme.write();

/* ---------- the field */
const canvas = $('[data-field]'); let field = params.has('nogl') ? null : createField(canvas, { reduced });
if (!field) root.classList.add('no-gl'); else field.lost(() => { field = null; root.classList.add('no-gl'); });

/* ---------- the work: what each demo does with the scroll (t runs 0 to 1 while its page is held on screen) */
const OFF = [[-34, -26], [40, -34], [38, 36], [-36, 40]], ROT = [-7, 6, -5, 8];
const strip = el => { const s = $('.bw-strip', el), v = $('.bw-view', el); return t => { s.style.transform = `translate3d(0,${(-Math.max(0, s.offsetHeight - v.clientHeight) * smooth(clamp((t - 0.06) / 0.86))).toFixed(1)}px,0)`; }; };
const PLAYS = {
  looks: () => { const figs = $$('.p-looks figure'); return t => figs.forEach((f, i) => { const k = out3(clamp(t * 2.4 - i * 0.24)); f.style.opacity = clamp(k * 1.8).toFixed(3);
    f.style.transform = `translate(${(OFF[i][0] * (1 - k)).toFixed(2)}%, ${(OFF[i][1] * (1 - k)).toFixed(2)}%) rotate(${(ROT[i] * (1 - k)).toFixed(2)}deg) scale(${(0.82 + 0.18 * k).toFixed(3)})`;
    f.firstElementChild.style.transform = `scale(${(1.28 - 0.28 * clamp(t * 1.25)).toFixed(3)})`; }); },
  found: () => { const s = strip($('.p-found')), ph = $('.ph img'); return t => { s(t); ph.style.objectPosition = `50% ${(smooth(clamp((t - 0.06) / 0.86)) * 100).toFixed(1)}%`; }; },
  game: () => () => {},
  runs: () => { const subs = $$('.subs s'), cnt = $('[data-subs]'), outs = $$('.kit-outs > div'); return t => { let left = 3;
    subs.forEach((s, i) => { const k = clamp((t - 0.1 - i * 0.13) / 0.13); s.style.setProperty('--k', k.toFixed(3)); s.parentElement.style.opacity = lerp(1, 0.4, k).toFixed(2); if (k >= 1) left--; }); cnt.textContent = left;
    outs.forEach((o, i) => { const k = out3(clamp((t - 0.5 - i * 0.1) / 0.16)); o.style.opacity = lerp(0.12, 1, k).toFixed(3); o.style.transform = `translateY(${((1 - k) * 22).toFixed(1)}px)`; }); }; },
  night: () => { const el = $('.p-night'), clock = $('[data-clock]'), lis = $$('.p-night li'), AT = [0.1, 0.36, 0.62, 0.97]; return t => { const u = smooth(clamp(t / 0.8)), m = 23 * 60 + Math.round(522 * u);
    clock.textContent = `${pad2(Math.floor(m / 60) % 24)}:${pad2(m % 60)}`; el.style.setProperty('--x', `${(8 + u * 84).toFixed(1)}%`); el.style.setProperty('--y', `${(82 - Math.sin(Math.PI * (0.12 + u * 0.76)) * 58).toFixed(1)}%`); el.style.setProperty('--day', clamp((u - 0.62) / 0.38).toFixed(3));
    lis.forEach((li, i) => li.classList.toggle('lit', u >= AT[i])); }; },
  biz: () => { const s = strip($('.p-biz')), ns = $$('.nums b'); return t => { s(t); const k = out3(clamp((t - 0.08) / 0.5)); ns.forEach(b => { b.textContent = Math.round(+b.dataset.n * k); }); }; },
};
const workPin = $('[data-play]'), playName = workPin?.dataset.play, play = playName ? PLAYS[playName]() : null, progEl = $('[data-prog]');

// the closing question types what people say
{ const el = $('[data-type]'), SAY = ['We\'ve always wanted to…', 'It would take us months to…', 'We pay every month for…', 'Nobody here knows how to…']; let i = 0, n = SAY[0].length, dir = -1, wait = 40;
  if (el && !reduced) setInterval(() => { if (wait-- > 0) return; n += dir; el.textContent = SAY[i].slice(0, n);
    if (n >= SAY[i].length) { dir = -1; wait = 26; } else if (n <= 0) { dir = 1; i = (i + 1) % SAY.length; wait = 6; } }, 55); }

/* ---------- the game page: keepy-uppy. Tap the ball to kick it; it must not touch the floor. */
const game = $('#game') && (() => {
  const box = $('#game'), c = $('canvas', box), g = c.getContext('2d'), scoreEl = $('#score'), bestEl = $('#best'), tap = $('#tap');
  let W = 0, H = 0, R = 30, ball = { x: 0, y: 0, vx: 0, vy: 0, spin: 0, a: 0 }, score = 0, best = 0, live = false, sparks = [], last = 0, idle = 0;
  try { best = +localStorage.getItem('mk-keepy') || 0; } catch { /* private window */ } bestEl.textContent = best;
  const rest = () => { ball = { x: W / 2, y: H - R - 30, vx: 0, vy: 0, spin: 0, a: 0 }; };
  const size = () => { const r = box.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); if (!r.width) return; W = r.width; H = r.height; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); R = Math.max(24, Math.min(W, H) * 0.085); if (!live) rest(); };
  function over() { live = false; if (score > best) { best = score; bestEl.textContent = best; try { localStorage.setItem('mk-keepy', best); } catch { /* fine */ } } tap.textContent = score > 1 ? `${score} in a row. Go again.` : 'Tap the ball. Keep it up.'; tap.classList.remove('off'); rest(); }
  box.addEventListener('pointerdown', e => { const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (Math.hypot(x - ball.x, y - ball.y) > R * 2) return;
    if (!live) { live = true; score = 0; tap.classList.add('off'); } score++; scoreEl.textContent = score; ball.vy = -Math.max(520, H * 1.45); ball.vx = (ball.x - x) * 8 + (Math.random() - 0.5) * 70; ball.spin = ball.vx * 0.02;
    for (let i = 0; i < 10; i++) sparks.push({ x: ball.x, y: ball.y + R, vx: (Math.random() - 0.5) * 300, vy: -Math.random() * 240, t: 1 }); field?.burst?.((r.left + ball.x) / innerWidth, 1 - (r.top + ball.y) / innerHeight, 0.8); });
  return { size, frame(now) { if (!W) size(); const dt = Math.min((now - last) / 1000 || 0, 0.033); last = now; idle += dt;
    if (live) { ball.vy += H * 3 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.a += ball.spin * dt * 6; if (ball.x < R) { ball.x = R; ball.vx *= -0.8; } if (ball.x > W - R) { ball.x = W - R; ball.vx *= -0.8; } if (ball.y < R) { ball.y = R; ball.vy *= -0.5; } if (ball.y > H - R) over(); }
    const by = live || reduced ? ball.y : ball.y - Math.abs(Math.sin(idle * 3.2)) * R * 0.7;   // it bounces on the spot until you start
    g.clearRect(0, 0, W, H); const sh = Math.max(0.2, 1 - (H - by) / H); g.fillStyle = `rgba(0,0,0,${0.5 * sh})`; g.beginPath(); g.ellipse(ball.x, H - 9, R * sh * 1.1, R * 0.16 * sh, 0, 0, 7); g.fill();
    sparks = sparks.filter(s => (s.t -= dt * 2.2) > 0); for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; g.fillStyle = `rgba(200,255,62,${s.t})`; g.fillRect(s.x, s.y, 3, 3); }
    g.save(); g.translate(ball.x, by); g.rotate(ball.a); const gr = g.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R); gr.addColorStop(0, '#f4ffcf'); gr.addColorStop(0.55, LIME); gr.addColorStop(1, '#7da317');
    g.fillStyle = gr; g.shadowColor = 'rgba(200,255,62,.6)'; g.shadowBlur = R; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.shadowBlur = 0; g.fillStyle = NIGHT; g.font = `600 ${R * 0.6}px 'Geist Variable', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MK', 0, R * 0.04); g.restore(); } };
})();

/* ---------- measuring */
let vw = innerWidth, vh = innerHeight, zones = [], pins = {}, about = null;
const top = el => el.getBoundingClientRect().top + scrollY;
function measure() { vw = innerWidth; vh = innerHeight;
  zones = $$('[data-zone]').map(el => ({ top: top(el), bottom: top(el) + el.offsetHeight, name: el.dataset.zone, blob: el.dataset.blob.split(',').map(Number), energy: +el.dataset.energy }));
  pins = Object.fromEntries($$('[data-pin]').map(el => [el.dataset.pin, { top: top(el), len: Math.max(1, el.offsetHeight - vh) }]));
  const ab = $('.s-about'); about = ab ? { el: ab, top: top(ab), h: ab.offsetHeight } : null; game?.size(); }
const prog = p => (p ? clamp((scrollY - p.top) / p.len) : 0);

/* ---------- arrivals */
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const el = e.target; io.unobserve(el); el.classList.add('in'); if (el.dataset.r === 'smear') smear(el); }), { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });
$$('[data-r]').forEach(el => io.observe(el));
const h1 = $('[data-hero]'), strike = $('[data-strike]'), heroFoot = $('[data-hero-foot]'), gameBox = $('#game'); let t0 = 0;
(document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(() => { h1?.classList.add('in'); t0 = performance.now(); measure(); }));

/* ---------- the scenes. Each page has only some of these, so each one checks it is there. */
const bar = $('[data-bar]');
function scenes(now) {
  // home: "impossible" is struck out once the words have landed; the headline pans out of focus as you leave
  if (h1) { const s = reduced ? 1 : out3(clamp((now - t0 - 1500) / 900)) * (t0 ? 1 : 0); strike.style.setProperty('--s', s.toFixed(3));
    const hp = prog(pins.hero); if (!reduced) { h1.style.transform = `translate3d(0,${(-hp * vh * 0.1).toFixed(1)}px,0) scale(${(1 - hp * 0.1).toFixed(4)})`; h1.style.opacity = (1 - clamp((hp - 0.35) / 0.55)).toFixed(3); h1.style.filter = hp > 0.02 ? `blur(${(hp * 16).toFixed(1)}px)` : ''; }
    heroFoot.style.opacity = (1 - clamp(hp * 2.2)).toFixed(3); }
  // home: the belief sharpens a word at a time as it rises through the screen
  if (sayEl) { const r = sayEl.getBoundingClientRect(), p = clamp((vh * 0.92 - r.top) / (vh * 0.6)), n = sayWords.length;
    sayWords.forEach((w, i) => { const t = reduced ? 1 : clamp(p * 1.25 * n - i); w.style.opacity = lerp(0.14, 1, t).toFixed(3); w.style.filter = t > 0.99 ? 'none' : `blur(${((1 - t) * 0.07).toFixed(3)}em)`; }); }
  // a work page: the scroll plays the demo while the page is held
  if (play) { const t = prog(pins.work); play(reduced && playName !== 'found' && playName !== 'biz' ? 1 : t); if (progEl) progEl.style.transform = `scaleX(${t.toFixed(4)})`; }
  if (game) { const r = gameBox.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) game.frame(now); }
  // about: the two rows of words drift past each other
  if (about) about.el.style.setProperty('--p', clamp((scrollY + vh - about.top) / (about.h + vh)).toFixed(4));
  bar.style.transform = `scaleX(${clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - vh)).toFixed(4)})`;
}

let lastSy = scrollY, vel = 0, last = performance.now(), time = 0; const scene = { blob: [0.74, 0.66, 0.16, 0.22], energy: 0.85 };
{ const z0 = $('[data-zone]'); if (z0 && THEMES[z0.dataset.zone]) { theme.name = z0.dataset.zone; theme.cur = clone(THEMES[theme.name]); theme.write(); scene.blob = z0.dataset.blob.split(',').map(Number); } }
function tick(now) {
  const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000)); last = now; time += dt;
  const sy = scrollY, d = sy - lastSy; lastSy = sy; vel = lerp(vel, clamp(Math.abs(d) / (vh * 0.07)), 0.18);
  const z = zones.find(z => sy + vh * 0.55 >= z.top && sy + vh * 0.55 < z.bottom);
  if (z) { theme.to(z.name); const k = 1 - Math.exp(-dt * 2.2); for (let i = 0; i < 4; i++) scene.blob[i] = lerp(scene.blob[i], z.blob[i], k); scene.energy = lerp(scene.energy, z.energy, k); }
  theme.ease(reduced ? 1 : 1 - Math.exp(-dt * 5.5)); scenes(now);
  if (field) field.frame({ time, dt, scroll: sy / vh, flow: d / (canvas.clientHeight || vh), vel, grain: 0.02, theme: theme.cur.gl, blob: scene.blob, energy: scene.energy, quads: [], duoLo: hex(NIGHT), duoHi: hex(INK), accent: hex(LIME) });
  requestAnimationFrame(tick);
}
addEventListener('pointermove', e => { if (field && e.pointerType !== 'touch') field.point(e.clientX / vw, 1 - e.clientY / (canvas.clientHeight || vh)); }, { passive: true });
addEventListener('resize', () => { field?.resize?.(); measure(); }); addEventListener('load', measure); if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
measure(); requestAnimationFrame(tick);

/* ---------- the note goes to Matt by email (Web3Forms forwards it) */
{ const KEY = 'f58dc9bb-2c36-479c-b51a-cfdfc011851d', form = $('[data-form]'), note = $('[data-form-note]'), done = $('[data-form-done]');
  form?.addEventListener('submit', async e => { e.preventDefault(); const d = new FormData(form); if (d.get('botcheck')) return;
    if (!form.checkValidity()) { note.textContent = 'Add the idea, your name and an email I can reply to.'; return; }
    const btn = $('button', form); btn.disabled = true; note.textContent = 'Sending…';
    try { const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: KEY, subject: 'AI site: an impossible thing', from_name: d.get('name'), name: d.get('name'), email: d.get('email'), message: d.get('message') }) });
      if (!r.ok) throw 0; form.hidden = true; done.hidden = false; window.va?.('event', { name: 'ai-enquiry' });
    } catch { btn.disabled = false; note.textContent = 'That didn\'t send. Try again in a moment.'; } }); }
