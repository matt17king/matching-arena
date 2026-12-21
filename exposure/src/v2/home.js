// The home page. Your page as it was, section for section, with the long exposure made real (light.js).
import '@fontsource-variable/inter-tight'; import '@fontsource-variable/inter-tight/wght-italic.css'; import '@fontsource-variable/geist'; import './home.css';
import Lenis from 'lenis'; import { createLight } from './light.js'; import POSTS from './posts.json';
import { IDEAS } from '../writing.js'; import { RECORD, WORKED_WITH, TALENT, STANDS, PRESS, SEATS, EMAIL, LINKEDIN, INSTAGRAM } from '../content.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], root = document.documentElement, LIVE = 'https://www.bymattking.com/', A = root.dataset.assets || '../';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches, fill = (n, h) => { $(`[data-list=${n}]`).innerHTML = h; };
const day = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });

/* ---------- the words and pictures, from the same files as the live site */
fill('nums', [0, 1, 5, 4].map(i => RECORD[i]).map(([n, w, at]) => `<li><b data-w="num">${esc(n)}</b><div class="c"><p>${esc(w.replace(/-Mae/, '\u2011Mae'))}</p><span>${esc(at)}</span></div></li>`).join(''));
const rowOf = n => /DAZN|FIFA|UEFA|Serie|LaLiga|Bundesliga|Saudi|National League/.test(n) ? 0 : /adidas|Puma|Under Armour|Couture|Gym King|American Golf/.test(n) ? 2 : 1, rows = [[], [], []]; WORKED_WITH.forEach(w => rows[rowOf(w[0])].push(w));
fill('rows', rows.map(r => { let all = [...r]; while (all.length < 14) all = all.concat(r); const li = ([n, f], h) => `<li${h ? ' aria-hidden="true"' : ''}><span class="lg"${h ? '' : ` role="img" aria-label="${esc(n)}"`} style="--l:url(${new URL(A + 'logos/' + f, location.href)})"></span></li>`; return `<div class="row"><ul style="--n:${all.length}">${all.map((w, i) => li(w, i >= r.length)).join('')}${all.map(w => li(w, 1)).join('')}</ul></div>`; }).join(''));
fill('names', ['Lamine Yamal', ...TALENT.map(t => t[0])].slice(0, 9).map(esc).join('<i aria-hidden="true">/</i> '));
const POS = { 'super-bowl.jpg': '50% 86%', 'wimbledon-cover.jpg': '56% 45%', 'foden-couture.jpg': '50% 60%' };
fill('ideas', IDEAS.map(f => `<article class="idea"><figure><img src="${A}photos/${f.photo[0]}" alt="${esc(f.photo[3])}" style="object-position:${POS[f.photo[0]] || '50% 50%'}"><figcaption>${esc(f.photo[1])}</figcaption></figure><h3 data-w="idea">${f.title.join('<br>')}</h3><div class="b"><p class="lead">${esc(f.teaser || f.intro)}</p><a class="more" href="${LIVE}thinking/${f.id}/">Read the idea <i aria-hidden="true">→</i></a></div></article>`).join(''));
fill('stands', STANDS.map(([f, t, l]) => `<figure class="shot"><img data-pic data-rad="6" src="${A}photos/${f}" alt="${esc(t)}" loading="lazy"><figcaption>${esc(t)}<span>${esc(l)}</span></figcaption></figure>`).join(''));
const [lead, ...rest] = POSTS, url = p => `${LIVE}writing/${p.slug}/`, at = p => p.pos ? ` style="object-position:${p.pos}"` : '';
fill('lead', `<article class="top1"><figure><img data-pic data-leak src="${A}photos/${lead.img}" alt="${esc(lead.alt)}" loading="lazy"${at(lead)}></figure><div class="tx"><p class="k">Latest writing. ${day(lead.date)}</p><h3 data-w>${lead.h}</h3><p class="acts"><a class="btn red" href="${url(lead)}" aria-label="Read it: ${esc(lead.h.replace(/<[^>]+>/g, ''))}">Read it <i aria-hidden="true">→</i></a><a class="btn line" href="${LIVE}writing/">All writing</a></p></div></article>`);
fill('posts', rest.slice(0, 3).map(p => `<a class="post" href="${url(p)}" data-f><figure><img src="${A}photos/${p.img}" alt="${esc(p.alt)}" loading="lazy"${at(p)}></figure><p>${esc(p.topic)}, ${day(p.date)}</p><h3>${p.h}</h3></a>`).join(''));
fill('press', PRESS.map(p => `<article class="card" data-f><figure><img src="${A}photos/${p.img}" alt="${esc(p.alt)}" loading="lazy" style="object-position:${p.pos}"></figure><p>${esc(p.source)}, ${esc(p.date)}</p><h3>${esc(p.headline)}</h3>${p.url ? `<a class="more" href="${p.url}" target="_blank" rel="noopener">Read the article <i aria-hidden="true">↗</i></a>` : ''}</article>`).join(''));
fill('routes', SEATS.map(([w, , , , k]) => `<li><a href="${LIVE}book/?for=${k}">${esc(w)}<i aria-hidden="true">→</i></a></li>`).join(''));
fill('foot', `<a href="mailto:${EMAIL}">${EMAIL}</a><a href="${LINKEDIN}">LinkedIn</a><a href="${INSTAGRAM}">Instagram</a><a href="https://world.bymattking.com/">The virtual world</a><span>© 2026 Matt King</span>`);

/* ---------- menu and scrolling */
const mb = $('.hd-menu'), menu = $('#menu'); const lenis = fine && !reduced ? new Lenis({ lerp: .11, wheelMultiplier: 1 }) : null;
const openMenu = o => { menu.hidden = !o; mb.setAttribute('aria-expanded', o); root.style.overflow = o ? 'hidden' : ''; o ? lenis?.stop() : lenis?.start(); };
mb.addEventListener('click', () => openMenu(menu.hidden)); addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { openMenu(false); mb.focus(); } });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip')) return; e.preventDefault(); const t = $(a.getAttribute('href')), y = t.id === 'top' ? 0 : t.getBoundingClientRect().top + scrollY; lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' }); });
const cv = $('.light'), L = createLight(cv, { reduced }); root.classList.add(L ? 'gl' : 'no-gl');

/* ---------- words. Each is a span; while it is moving the light draws it, once it is still the page does. */
const words = $$('[data-w]').map(el => { const out = []; (function walk(n) { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/([ \n\t]+)/).forEach(t => { if (!t) return; if (/^[ \n\t]+$/.test(t)) return f.append(' '); const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.append(s); out.push({ el: s, s: 1, dir: 1, vis: null }); }); c.replaceWith(f); } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c); }); })(el);
  return { el, mode: el.dataset.w || 'auto', w: out, t0: 0 }; });
const by = m => words.filter(w => w.mode === m), rgb = s => (s.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(v => v / 255);
function paint(w) { // one word, drawn once into a texture at the size it has on the page
  const c = getComputedStyle(w.el), fs = parseFloat(c.fontSize), r = w.el.getBoundingClientRect(), d = Math.min(L.D, 1.5, 1900 / Math.max(r.width, 1)), px = fs * .22, k = document.createElement('canvas'), g = k.getContext('2d'); k.width = Math.ceil((r.width + px * 2) * d); k.height = Math.ceil((r.height + px) * d); g.scale(d, d); g.font = `${c.fontStyle} ${c.fontWeight} ${fs}px ${c.fontFamily}`; if ('letterSpacing' in g) g.letterSpacing = c.letterSpacing; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
  const m = g.measureText(w.el.textContent); g.fillText(w.el.textContent, px, px / 2 + (r.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent); if (w.tex) L.drop(w.tex); w.tex = L.tex(k); w.px = px; w.col = rgb(c.color); w.fw = r.width; w.fs = fs; }
const setVis = (w, v) => { if (w.vis !== v) { w.vis = v; w.el.style.opacity = v; } };
function drawWord(w) { const s = w.s; if (s < .004) return setVis(w, 1); setVis(w, 0); if (s > .985) return; const r = w.el.getBoundingClientRect(); if (r.bottom < -50 || r.top > L.H + 50 || !r.width) return; if (!w.tex || Math.abs(w.fw - r.width) > 1.5) paint(w);
  const W = r.width + w.px * 2, b = s * Math.min(3.4, L.W * .55 / W), x = r.left - w.px + w.dir * s * s * L.W * .16; L.word(w.tex, { x, y: r.top - w.px / 2, w: W, h: r.height + w.px }, b, 1 - ss(.45, .985, s), w.col, [1, .62, .36]); }
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('on'); const w = words.find(w => w.el === e.target); if (w) w.t0 = performance.now(); } }), { rootMargin: '0px 0px -14% 0px', threshold: .05 });
$$('.world .lead,.world .acts,.routes,.press>.more,.with>.more,.names,.top1 .acts').forEach(e => { e.dataset.f = ''; }); $$('[data-f],[data-w=""]').forEach(e => io.observe(e));

/* ---------- pictures the light draws. On a touch screen the ones that scroll stay ordinary pictures, so nothing lags behind a thumb. */
const posOf = e => { const [a, b] = getComputedStyle(e).objectPosition.split(' ').map(parseFloat); return [(a || 0) / 100, (isNaN(b) ? 50 : b) / 100]; };
const load = (img, max = 1800) => new Promise(ok => { const go = () => { let s = img; const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)); if (k < 1) { s = document.createElement('canvas'); s.width = img.naturalWidth * k; s.height = img.naturalHeight * k; s.getContext('2d').drawImage(img, 0, 0, s.width, s.height); } ok({ tex: L.tex(s), ar: img.naturalWidth / img.naturalHeight }); }; img.decode().then(go, () => { img.onload = go; }); });
const pics = L && fine ? $$('[data-pic]').map(e => ({ e, t0: 0, d: e.dataset })) : []; const heroImg = $('[data-hero]'), hero = {}, ideas = $$('.idea').map(e => ({ e, img: $('img', e), b: $('.b', e), cap: $('figcaption', e), w: words.find(w => w.el === $('h3', e)), p: {} }));
if (L) { load(heroImg).then(p => { Object.assign(hero, p, { t0: performance.now() }); }); ideas.forEach(i => load(i.img).then(p => Object.assign(i.p, p, { pos: posOf(i.img) })));
  const near = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; near.unobserve(e.target); const p = pics.find(p => p.e === e.target); e.target.loading = 'eager'; load(e.target, 1400).then(t => { Object.assign(p, t, { pos: posOf(p.e) }); p.e.classList.add('ok'); }); }), { rootMargin: '120% 120%' }); pics.forEach(p => near.observe(p.e)); }

/* ---------- where the light is in each section: path [height, slope, wave, width], look [spread, strength, hue, how much], and the box it stays out of */
const G = { night: [.047, .027, .018], ivory: [.925, .893, .838], red: [.80, .026, .095] };
const SC = { hero: { p: [.22, .10, .17, .27], q: [.09, 1.05, .5, 0], box: [.27, .78, .30, .16], dim: .8 }, say: { p: [.05, .16, .24, .34], q: [.12, .8, .62, .45], box: [.4, .5, .4, .2], dim: .55 }, nums: { p: [-.02, .22, .22, .24], q: [.1, 1.15, .4, .2], box: [.3, .79, .3, .11], dim: .985 }, with: { p: [.36, -.12, .16, .2], q: [.1, .55, .5, 0], box: [.5, .6, .5, .3], dim: .6 },
  ideas: { p: [.30, .06, .14, .22], q: [.09, .8, .55, .3], box: [.24, .55, .24, .26], dim: .78 }, world: { p: [.42, .1, .1, .12], q: [.05, .35, .7, .6], box: [.3, .7, .3, .2], dim: .7 }, strip: { p: [-.1, .12, .2, .3], q: [.12, .55, .62, .5], box: [.5, .5, .1, .1], dim: 0 }, writing: { p: [.3, .16, .16, .22], q: [.09, .7, .5, 0], box: [.3, .5, .3, .3], dim: .75 }, press: { p: [.1, -.14, .2, .3], q: [.12, .65, .62, .45], box: [.4, .5, .4, .3], dim: .6 }, close: { p: [.24, .12, .2, .26], q: [.1, 1, .5, 0], box: [.25, .7, .25, .2], dim: .6 } };
let secs = [], vh = 1, vw = 1;
const measure = () => { vh = innerHeight; vw = innerWidth; secs = $$('main>section').map(e => { const t = e.getBoundingClientRect().top + scrollY; return { e, k: e.classList.contains('pin') ? e.classList[1] : e.classList[0], pin: e.classList.contains('pin'), top: t, len: Math.max(1, e.offsetHeight - vh), g: e.dataset.ground }; }); };
const S = k => secs.find(s => s.k === k), prog = k => { const s = S(k); return s ? (scrollY - s.top) / s.len : 0; };
const track = $('.track'), tN = $$('.nums .ticks i'), tI = $$('.ideas .ticks i'), sayP = $('[data-say]'), hTx = [$('.who'), $('.go')], heroIn = $('.hero .in'), nLi = $$('.nums li').map(e => ({ e, c: $('.c', e), w: words.find(w => w.el === $('b', e)) }));
const cur = { p: [...SC.hero.p], q: [...SC.hero.q], box: [...SC.hero.box], dim: .8 }, mouse = { x: 0, y: 0, tx: 0, ty: 0, k: 0, on: 0 };
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mouse.tx = (e.clientX / vw - .5) * vw / vh; mouse.ty = .5 - e.clientY / vh; mouse.on = 1; }, { passive: true }); root.addEventListener('pointerleave', () => { mouse.on = 0; });
const hd = $('.hd'); let hidden = false; const born = performance.now(); let last = born, T = 0, sy = scrollY, vel = 0, shift = 0;

function step(now) {
  lenis?.raf(now); const dt = Math.min(.1, (now - last) / 1000); last = now; const y = scrollY, d = y - sy; sy = y; if (!reduced) T += dt; vel = mix(vel, clamp(d / vh / Math.max(dt, .004) * .12, -1, 1), 1 - Math.exp(-dt * 9)); shift += reduced ? 0 : d / vh * .55;
  // which section, and how far the ground has turned into the next
  let i = 0, m = 0; for (let n = 1; n < secs.length; n++) { const s = secs[n], a = s.top - vh * (s.pin && secs[n - 1].pin ? .5 : .78), b = s.top - vh * (s.pin && secs[n - 1].pin ? .0 : .34); if (y >= b) i = n; else if (y > a) { i = n - 1; m = (y - a) / (b - a); break; } else break; }
  const A0 = secs[i], A1 = secs[Math.min(secs.length - 1, i + 1)], s0 = SC[A0.k], s1 = SC[A1.k], e = ss(0, 1, m); for (const k of ['p', 'q', 'box']) for (let n = 0; n < 4; n++) cur[k][n] = mix(s0[k][n], s1[k][n], e); cur.dim = mix(s0.dim, s1.dim, e) * (1 - Math.sin(e * Math.PI) * .9);
  const gr = m > .55 ? A1.g : A0.g; if (root.dataset.ground !== gr) root.dataset.ground = gr;
  const phone = vw < 820; if (phone) { cur.p[2] *= .55; cur.p[3] *= .72; if (A0.k === 'hero') cur.p[0] = mix(.3, s1.p[0], e); if (A0.k === 'nums') { cur.p[0] += .17 * (1 - e); cur.box[1] = mix(.63, cur.box[1], e); } }

  if (Math.abs(d) > 1) { const off = d > 0 && y > vh * .6 && !A0.pin && menu.hidden && !hd.contains(document.activeElement); if (off !== hidden) { hidden = off; root.classList.toggle('hd-off', off); } } if (A0.pin && hidden) { hidden = false; root.classList.remove('hd-off'); } root.classList.toggle('hd-bg', !A0.pin);
  // scenes
  const hp = clamp(prog('hero')), out = reduced ? 0 : ss(.2, 1, hp), hw = by('hero')[0]; hw.w.forEach((w, n) => { const t = reduced ? 1 : clamp((now - born - 250 - n * 75) / 1250), inn = Math.pow(1 - t, 4), o = clamp(out * 1.6 - (hw.w.length - n) * .05); w.s = Math.max(inn, o * o); w.dir = o > inn ? -1 : 1; });
  const hf = String((ss(700, 1500, now - born) || (reduced ? 1 : 0)) * (1 - ss(.0, .45, out))); hTx.forEach(e => { e.style.opacity = hf; e.style.pointerEvents = hf < .3 ? 'none' : ''; });
  const sp = prog('say'), line = (w, a, b, x, y) => w.w.forEach((q, n) => { const k = n / w.w.length; const inn = 1 - ss(a + k * (b - a) * .6, a + (b - a) * (.4 + k * .6), sp), o = reduced ? 0 : ss(x + k * .06, y + k * .06, sp); q.s = reduced ? 0 : Math.max(inn * inn, o * o); q.dir = o > inn ? -1 : 1; });
  line(by('say1')[0], -.27, .08, .84, .96); line(by('say2')[0], .16, .46, .86, .98); sayP.style.opacity = reduced ? 1 : ss(.52, .66, sp) * (1 - ss(.84, .92, sp));
  const np = prog('nums') * 4; nLi.forEach((o, n) => { const t = np - n, first = n === 0 ? -.35 : -.02, last = n === 3 ? 9 : .84, inn = 1 - ss(first, first + .3, t), ex = ss(last, last + .2, t); o.w.w.forEach(q => { q.s = reduced ? (t >= 0 && t < 1 || n === 3 && t >= 1 || n === 0 && t < 0 ? 0 : 1) : Math.max(inn * inn, ex * ex); q.dir = ex > inn ? -1 : 1; }); o.c.style.setProperty('--o', reduced ? 1 - o.w.w[0].s : ss(first + .16, first + .34, t) * (1 - ss(last - .02, last + .1, t))); }); tN.forEach((e, n) => e.style.setProperty('--f', clamp(np - n)));
  const ip = prog('ideas') * 3; ideas.forEach((o, n) => { const t = ip - n, a0 = n ? -.19 : -.32, z0 = n < 2 ? .9 : 9, inn = 1 - ss(a0, a0 + .32, t), ex = ss(z0 - .1, z0 + .1, t); o.s = Math.max(inn, ex); o.in = inn; o.ex = ex; const show = reduced ? (n === 0 ? t < 1 : n === 2 ? t >= 0 : t >= 0 && t < 1) : o.s < .999; o.e.style.visibility = show ? 'visible' : 'hidden'; o.show = show;
    o.w.w.forEach((q, j) => { const v = reduced ? 0 : Math.max(clamp(inn * 1.25 - j * .06), ex); q.s = show ? v * v : 1; q.dir = ex > inn ? -1 : 1; }); const op = reduced ? 1 : (1 - ss(0, .35, o.s)); o.b.style.setProperty('--o', op); o.cap.style.opacity = op; }); tI.forEach((e, n) => e.style.setProperty('--f', clamp(ip - n)));
  track.style.transform = `translate3d(${-clamp(prog('strip')) * (track.scrollWidth - vw)}px,0,0)`;
  for (const w of words) if (w.mode === 'auto') w.w.forEach((q, n) => { q.s = !L || reduced ? 0 : w.t0 ? Math.pow(1 - clamp((now - w.t0 - n * 70) / 1150), 4) : 1; });

  if (!L) for (const w of words) for (const q of w.w) setVis(q, q.s < .5 ? 1 : 0);
  else {
    mouse.x = mix(mouse.x, mouse.tx, 1 - Math.exp(-dt * 5)); mouse.y = mix(mouse.y, mouse.ty, 1 - Math.exp(-dt * 5)); mouse.k = mix(mouse.k, mouse.on, 1 - Math.exp(-dt * 2));
    const flash = A0.k === 'hero' ? 1 + out * .9 + (reduced ? 0 : 1.6 * Math.pow(1 - clamp((now - born) / 2200), 3)) : 1; cur.q[1] *= flash; if (A0.k === 'hero' && !m) cur.p[3] *= 1 + out * .5;
    L.begin({ t: 8 + T, dt, shift: shift + (reduced ? 0 : -.9 * Math.pow(1 - clamp((now - born) / 2600), 3)), v: vel, m: A0.g === A1.g ? 0 : m, g0: G[A0.g], g1: G[A1.g], p: cur.p, q: cur.q, mouse: [mouse.x, mouse.y, mouse.k], n: phone ? 3 : 4, ink: .8, box: cur.box, dim: cur.dim });
    const lamp = r => mouse.k > .05 ? [mix(.2, ((mouse.x / (vw / vh) + .5) * vw - r.x) / r.w, mouse.k), mix(.34, ((.5 - mouse.y) * vh - r.y) / r.h, mouse.k)] : [.2, .34];
    // the pictures that travel with the page
    for (const p of pics) { if (!p.tex) continue; const r = p.e.getBoundingClientRect(); if (r.bottom < -40 || r.top > vh + 40 || r.right < -vw * .2 || r.left > vw * 1.2) continue; if (!p.t0) p.t0 = now; const k = reduced ? 0 : Math.pow(1 - clamp((now - p.t0) / 1300), 3), run = p.e.closest('.track') ? vel * vel * .45 : 0, R = { x: r.left, y: r.top, w: r.width, h: r.height };
      if ('portrait' in p.d) L.pic(p.tex, R, { ar: p.ar, portrait: 1, light: lamp(R), tint: [1, .5, .34], b: k, a: 1 - k * .6 }); else L.pic(p.tex, R, { ar: p.ar, pos: p.pos, b: k * 1.1 + run, a: 1 - k * .7, leak: 'leak' in p.d ? +(p.d.leak || 1) : 0, pl: 'leak' in p.d ? .8 : 0, rad: +p.d.rad || 0, dk: +p.d.fade || 0, mul: +p.d.mul || 1 }); }
    // the hero portrait
    if (hero.tex && hp < 1) { const r = heroImg.getBoundingClientRect(), k = reduced ? 0 : Math.pow(1 - clamp((now - hero.t0) / 1900), 3), R = { x: r.left, y: r.top, w: r.width, h: r.height }; L.pic(hero.tex, R, { ar: 1, portrait: 1, light: lamp(R), tint: [1, .46, .22], b: k * .9 + out * out * 2.2, a: (1 - k) * (1 - ss(.55, 1, out)), dk: phone ? .5 : 1 }); }
    // three ideas: one photograph smears into the next
    const inn = S('ideas'); if (inn && y > inn.top - vh * .6 && y < inn.top + inn.len + vh) { const off = Math.max(0, y - inn.top - inn.len); [...ideas].sort((a, b) => b.s - a.s).forEach(o => { if (!o.p.tex || !o.show) return; const f = o.img.parentNode.getBoundingClientRect(), s = reduced ? 0 : o.s, z = 1.09 - .07 * clamp(1 - o.in); L.pic(o.p.tex, { x: f.left, y: -off, w: f.width, h: f.height }, { ar: o.p.ar, pos: o.p.pos, zoom: z, leak: phone ? 0 : 1, pl: phone ? 0 : 1, b: s * s * 1.7 + Math.abs(vel) * .03, a: 1 - ss(.62, 1, s), rise: s * (1 - s) * .5, dk: phone ? 2 : 0 }); }); }
    for (const w of words) for (const q of w.w) drawWord(q);
  }
  requestAnimationFrame(step);
}
L?.lost(() => { let n = 0; try { n = +sessionStorage.lost || 0; sessionStorage.lost = n + 1; } catch {} if (n < 2) location.reload(); }); addEventListener('resize', measure); new ResizeObserver(measure).observe($('main')); measure();
(document.fonts ? Promise.all(['600 80px "Inter Tight Variable"', 'italic 600 80px "Inter Tight Variable"', '650 80px "Inter Tight Variable"'].map(f => document.fonts.load(f))) : Promise.resolve()).finally(() => requestAnimationFrame(step));
