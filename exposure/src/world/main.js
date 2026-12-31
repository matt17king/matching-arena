// The virtual world: Matt's penthouse, one picture per room. Arrows (or the room names) walk between rooms; markers on
// the things in each room open a card about the work they stand for. The rooms and everything in them are listed in rooms.js.
import { root, $, $$, clamp, reduced, params, grainURL } from '../kit.js';
import '../styles/world.css'; import '../styles/world2.css'; import '../styles/world3.css';
import { LOCATIONS } from './rooms.js';
import { createSky, sunHeight, londonWeather, WEATHERS, TIMES } from './sky.js';

// Every room of every place, in one list. Each remembers the place it belongs to.
const ROOMS = LOCATIONS.flatMap(l => l.rooms.map(r => ({ ...r, loc: l })));
// This page lives at world.bymattking.com and the story at bymattking.com. On the world address, links back to the story
// are made absolute; anywhere else (a preview, a local build) the page sits in /world/ beside the story and they stay relative.
const HOME = location.hostname.startsWith('world.') ? `${location.protocol}//${location.hostname.slice(6)}/` : '../';
const out = href => (href.startsWith('../') ? HOME + href.slice(3) : href);

$$('a[href^="../"]').forEach(a => (a.href = out(a.getAttribute('href'))));
{ const g = grainURL(); $('[data-grain]').style.backgroundImage = g; root.style.setProperty('--grain', g); }

// The rooms are real 3D models where the browser can draw them (see three/engine.js). Where it can't, or with ?flat on the
// address, each room is its picture, as it was before.
let deep = false; try { deep = !params.has('flat') && !!document.createElement('canvas').getContext('webgl2'); } catch {}
let E = null, trip = Promise.resolve(); root.classList.toggle('wd-three', deep);
const IW = 2000, IH = 1116; // every room picture is this shape
const stage = $('[data-stage]');
const menu = $('[data-menu]'), explore = $('[data-explore]'), shade = $('[data-shade]'), card = $('[data-card]');
const prevBtn = $('[data-prev]'), nextBtn = $('[data-next]'), where = $('[data-where]');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- build: a plate per room (the picture and its markers), and a line in the Explore menu per room */
const rooms = ROOMS.map((r, i) => {
  const el = document.createElement('section'); el.className = 'wd-room'; el.setAttribute('aria-label', r.name); el.inert = true;
  el.innerHTML = `<div class="wd-plate"><img class="wd-day" alt="${esc(r.alt)}" decoding="async" draggable="false">${r.sky ? '<canvas class="wd-lit" aria-hidden="true"></canvas>' : ''}`
    + (r.screens || []).map((sc, k) => `<button class="wd-screen" type="button" data-screen="${k}" aria-label="Play the video on ${esc(sc.label)} full screen"><video muted loop playsinline preload="none" poster="../video/${sc.poster}"></video><i aria-hidden="true"></i></button><span class="wd-screen-hint mono" aria-hidden="true" style="left:${(sc.quad[0][0] + sc.quad[2][0]) / 2}%;top:${(sc.quad[0][1] + sc.quad[2][1]) / 2}%">Watch full screen</span>`).join('')
    + (r.board ? '<canvas class="wd-board" aria-hidden="true"></canvas>' + r.board.panels.map((pn, k) => `<button class="wd-panel" type="button" data-panel="${k}" aria-label="Open the advert on screen ${k + 1} of ${esc(r.board.label)}"></button>`).join('') : '')
    + r.things.map((t, j) => `<button class="wd-dot${t.at[0] > 78 ? ' flip' : ''}${t.spotify ? ' wd-dot-music' : ''}${t.game ? ' wd-dot-game' : ''}" type="button" data-thing="${j}" style="left:${t.at[0]}%;top:${t.at[1]}%" aria-label="${esc(t.label)}: ${esc(t.t || (t.game ? 'play' : 'open'))}"><i aria-hidden="true"></i><span aria-hidden="true">${esc(t.label)}</span></button>`).join('') + (r.glow ? `<i class="wd-glow" aria-hidden="true" style="left:${r.glow[0]}%;top:${r.glow[1]}%;width:${r.glow[2]}%"></i>` : '') + '</div>';
  stage.append(el);
  return { ...r, file: r.img, el, plate: $('.wd-plate', el), img: $('.wd-day', el), c: { x: r.focus[0] / 100, y: r.focus[1] / 100 }, loaded: null, lit: $('.wd-lit', el), maskImg: null, tvs: $$('.wd-screen', el).map((b, k) => ({ b, v: $('video', b), ...r.screens[k] })), wall: r.board ? buildBoard(deep ? { ...r.board, flat: true, wide: null, panels: r.board.panels.map(({ rect: [x, y, w, h] }) => { const [bw, bh] = r.board.size, a = x / bw * 100, b = y / bh * 100, c = (x + w) / bw * 100, d = (y + h) / bh * 100; return { rect: [x, y, w, h], quad: [[a, b], [c, b], [c, d], [a, d]] }; }) } : r.board, el) : null };
});
/* ---------- the board: a wall of advertising screens, painted onto one canvas laid over the building. Each panel is
   drawn a thin column at a time: for every column across the panel, the advert's matching column is stretched between the
   panel's top and bottom edges at that point. So the picture bends with a curved wall and there are no joins in it. */
const edgeAt = (pts, x) => { let k = 0; while (k < pts.length - 2 && x > pts[k + 1][0]) k++; const a = pts[k], b = pts[k + 1]; return a[1] + (b[1] - a[1]) * ((x - a[0]) / (b[0] - a[0] || 1)); };
function buildBoard(bd, el) {
  const btns = $$('.wd-panel', el), cv = $('.wd-board', el), all = [];
  const panels = bd.panels.map((pn, k) => {
    const top = pn.top || [pn.quad[0], pn.quad[1]], bottom = pn.bottom || [pn.quad[3], pn.quad[2]], pts = [...top, ...[...bottom].reverse()]; all.push(...pts);
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.max(0, Math.min(...ys)), y1 = Math.max(...ys), b = btns[k];
    // the button is the panel's own shape, so a tap lands on the screen it was aimed at
    Object.assign(b.style, { left: x0 + '%', top: y0 + '%', width: (x1 - x0) + '%', height: (y1 - y0) + '%', clipPath: `polygon(${pts.map(([x, y]) => `${((x - x0) / (x1 - x0) * 100).toFixed(2)}% ${((Math.max(0, y) - y0) / (y1 - y0) * 100).toFixed(2)}%`).join(',')})` });
    return { ...pn, top, bottom, b, left: (top[0][0] + bottom[0][0]) / 2, right: (top[top.length - 1][0] + bottom[bottom.length - 1][0]) / 2, cur: null, old: null, how: '', t0: 0, dur: 1000, ad: -1, shows: 0 };
  });
  const xs = all.map(q => q[0]), ys = all.map(q => q[1]), box = { x0: Math.min(...xs), y0: Math.max(0, Math.min(...ys)), x1: Math.max(...xs), y1: Math.max(...ys) };
  Object.assign(cv.style, { left: box.x0 + '%', top: box.y0 + '%', width: (box.x1 - box.x0) + '%', height: (box.y1 - box.y0) + '%' });
  return { ...bd, panels, cv, ctx: cv.getContext('2d'), box, imgs: bd.ads.map(() => new Image()), flats: new Map(), on: false, timer: 0, step: 0, next: 0, took: -1, raf: 0 };
}
function sizeBoard(w) { if (w.flat) { const k = coarse ? 1.5 : 2.2; if (w.cv.width !== 840 * k) { w.cv.width = 840 * k; w.cv.height = 440 * k; } w.panels.forEach(p => (p.dirty = true)); return paintBoard(w, performance.now()); }   // in 3D the board is one flat sheet, wrapped round the building
  // the canvas holds as many dots as the screen shows it at (a little fewer on a phone, to keep it quick)
  const d = Math.min(coarse ? 1.5 : 2, devicePixelRatio || 1), cw = Math.max(2, Math.round((w.box.x1 - w.box.x0) / 100 * pw * d)), ch = Math.max(2, Math.round((w.box.y1 - w.box.y0) / 100 * ph * d));
  if (w.cv.width !== cw || w.cv.height !== ch) { w.cv.width = cw; w.cv.height = ch; } w.panels.forEach(p => (p.dirty = true)); paintBoard(w, performance.now());
}
// An advert is first laid out flat, once, at the size it will be shown: cropped to fill one panel, or to fill the whole
// board. Painting then only copies thin columns out of that small flat picture, which is what keeps the motion smooth.
const FLAT = matchMedia('(pointer: coarse)').matches ? 1.5 : 2;
function flat(w, L, pn) {
  const im = w.imgs[L.idx]; if (!im.naturalWidth) return null;
  const key = L.whole ? `${L.idx}w` : `${L.idx}p${pn.rect[2]}x${pn.rect[3]}`; let c = w.flats.get(key);
  if (!c) { const tw = L.whole ? w.size[0] : pn.rect[2], th = L.whole ? w.size[1] : pn.rect[3], sc = Math.max(tw / im.naturalWidth, th / im.naturalHeight);
    c = document.createElement('canvas'); c.width = tw * FLAT; c.height = th * FLAT; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    g.drawImage(im, (im.naturalWidth - tw / sc) / 2, (im.naturalHeight - th / sc) / 2, tw / sc, th / sc, 0, 0, c.width, c.height); w.flats.set(key, c); }
  return c;
}
const inOut = x => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
function paintBoard(w, now) {
  w.fresh = true; const { ctx, cv, box } = w, BW = w.size[0], kx = cv.width / (box.x1 - box.x0), ky = cv.height / (box.y1 - box.y0), STEP = 2;
  for (const pn of w.panels) {
    if (!pn.old && !pn.dirty) continue;   // a panel that is not changing keeps what is already painted
    const [rx, ry, rw, rh] = pn.rect, xa = (pn.left - box.x0) * kx, xb = (pn.right - box.x0) * kx;
    const raw = pn.old ? clamp((now - pn.t0) / pn.dur) : 1, p = inOut(raw); if (raw >= 1) pn.old = null;
    const A = pn.cur && flat(w, pn.cur, pn), B = pn.old && flat(w, pn.old, pn); if (!pn.old) pn.dirty = !A;
    const sw = rw * FLAT / (xb - xa) * STEP;
    for (let cx = Math.floor(xa); cx < xb; cx += STEP) {
      const u = clamp((cx + STEP / 2 - xa) / (xb - xa)), xp = pn.left + (pn.right - pn.left) * u, yt = (edgeAt(pn.top, xp) - box.y0) * ky, H = (edgeAt(pn.bottom, xp) - box.y0) * ky - yt;
      // where this column sits on the whole board, for an advert that is spread across every panel
      const bx = w.wide && rx >= w.wide[2] ? clamp(w.wide[2] + (xp - w.wide[0]) / (w.wide[1] - w.wide[0]) * (w.wide[3] - w.wide[2]), rx, rx + rw) : rx + u * rw;
      // one column of a layer: the part of the advert between f0 and f1 of the panel's height, drawn between d0 and d1
      const col = (c, L, f0 = 0, f1 = 1, d0 = 0, d1 = 1) => {
        if (!c || f1 <= f0) return; const sx = clamp((L.whole ? bx : u * rw) * FLAT - sw / 2, 0, c.width - sw), top = L.whole ? ry : 0;
        ctx.drawImage(c, sx, (top + f0 * rh) * FLAT, sw, (f1 - f0) * rh * FLAT, cx, yt + d0 * H, STEP + 0.6, (d1 - d0) * H + 0.6);
      };
      if (!pn.old) col(A, pn.cur);
      else if (pn.how === 'rise') { col(B, pn.old, 0, 1 - p, 0, 1 - p); col(A, pn.cur, 0, p, 1 - p, 1); }
      else if (pn.how === 'drop') { col(B, pn.old, p, 1, p, 1); col(A, pn.cur, 1 - p, 1, 0, p); }
      else if (pn.how === 'slide') { if (u < p) col(A, pn.cur); else col(B, pn.old); }
      else if (pn.how === 'fold') { col(B, pn.old); col(A, pn.cur, 0.5 - p / 2, 0.5 + p / 2, 0.5 - p / 2, 0.5 + p / 2); }
      else if (pn.how === 'sweep') { const e = inOut(clamp((raw * 1.35 - bx / BW) / 0.35)); if (e < 1) col(B, pn.old, e, 1, e, 1); col(A, pn.cur, 0, e, 0, e); }   // a wave that crosses the whole board
      else { col(B, pn.old); ctx.globalAlpha = p; col(A, pn.cur); ctx.globalAlpha = 1; }
    }
  }
}
const kick = w => { if (w.raf) return; w.raf = requestAnimationFrame(function f() { w.raf = 0; paintBoard(w, performance.now()); if (w.panels.some(p => p.old)) w.raf = requestAnimationFrame(f); }); };
// put an advert on a panel. `whole` lays it across the entire board (a takeover); otherwise it fills this panel alone.
function setAd(w, pn, idx, how, whole, delay = 0) {
  pn.old = how ? pn.cur : null; pn.cur = { idx, whole }; pn.how = how || ''; flat(w, pn.cur, pn);   // laid out before the clock starts, so the work never lands mid-move
  pn.t0 = performance.now() + delay * 1000; pn.dur = how === 'sweep' ? 1900 : 1300;
  pn.ad = whole ? -2 : idx; pn.shows = idx; pn.dirty = true; kick(w);
}
const WAYS = ['rise', 'slide', 'drop', 'fold', 'fade'];
function boardTick(w) {
  if (!w.on) return;
  const free = () => { for (let k = 0; k < w.ads.length; k++) { w.next = (w.next + 1) % w.ads.length; if (w.imgs[w.next].naturalWidth && !w.panels.some(p => p.ad === w.next)) return w.next; } return w.next; };
  w.step++;
  if (w.took >= 0) {   // a takeover is up: break it back into separate adverts, one panel after another
    w.took = -1; w.panels.forEach((p, k) => setAd(w, p, free(), 'rise', false, k * 0.14));
    w.timer = setTimeout(() => boardTick(w), 4200);
  } else if (w.step % 7 === 0) {   // one advert takes the whole board, in a wave from left to right
    const idx = free(); w.took = idx; w.panels.forEach(p => setAd(w, p, idx, 'sweep', true));
    w.timer = setTimeout(() => boardTick(w), 6500);
  } else {   // otherwise one panel changes, in turn
    const p = w.panels[(w.step * 2) % w.panels.length]; setAd(w, p, free(), WAYS[w.step % WAYS.length], false);
    w.timer = setTimeout(() => boardTick(w), 3000);
  }
}
// only the room on screen runs its board; with reduced motion it shows one advert per panel and stays put
function board(r, on) {
  const w = r.wall; if (!w) return;
  // a screen still waiting for its advert shows whichever is ready
  if (on && !w.filled) { w.filled = true; w.imgs.forEach((im, i) => { im.decoding = 'async'; im.onload = () => { w.panels.forEach(p => (p.dirty = true)); const dark = !w.panels.some(p => p.ad === i) && w.panels.find(p => p.cur && !p.cur.whole && !w.imgs[p.cur.idx].naturalWidth); if (dark) setAd(w, dark, i); else kick(w); }; im.src = w.ads[i].img ? `../photos/${w.ads[i].img}` : `../video/${w.ads[i].poster}`; });
    w.panels.forEach((p, k) => setAd(w, p, k % w.ads.length)); w.next = w.panels.length - 1; sizeBoard(w); }
  clearTimeout(w.timer); w.on = on && !reduced; if (w.on) w.timer = setTimeout(() => boardTick(w), 2600);
}
const fetched = (img, src) => new Promise(res => { img.addEventListener('load', () => res(true), { once: true }); img.addEventListener('error', () => res(false), { once: true }); img.src = src; });
function load(r) { // the picture, and with it the room's light mask. Resolves once both are in; the room is then painted for the hour.
  if (deep) return E ? E.load(r.id) : Promise.resolve();
  if (!r.loaded) r.loaded = Promise.all([fetched(r.img, `../rooms/${r.file}`), r.sky && sky ? fetched((r.maskImg = new Image()), `../rooms/masks/${r.id}.png`) : false]).then(([a, b]) => { r.ready = a && b; r.el.style.setProperty('--bg', `url("${r.img.currentSrc || r.img.src}")`); paint(r); });
  return r.loaded;
}

/* ---------- London's light: the hour and the weather there, live, relighting each room (see sky.js) */
const coarse = matchMedia('(pointer: coarse)').matches, sky = params.has('sky') ? createSky(coarse) : null,   // switched off for now: it only runs when ?sky is added to the address
   locLabel = $('[data-loc]');
const light = { sun: 40, cloud: 0, rain: 0, label: '' }, aim = { sun: 40, cloud: 0, rain: 0 }; let liveWeather = null, clock = 0, settled = false;
// for looking at a particular moment: ?time=night (or day, golden, sunset, dusk, or 21:30) and ?weather=rain (or clear, cloudy, storm)
let forced = params.get('time'), forcedWeather = params.get('weather') in WEATHERS ? params.get('weather') : null; const londonTime = d => d.toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit' });
function setLight() {
  const now = new Date(); let when = londonTime(now);
  if (forced in TIMES) { aim.sun = TIMES[forced]; when = forced[0].toUpperCase() + forced.slice(1); }
  else if (/^\d{1,2}:\d\d$/.test(forced || '')) { // that time today, in London
    const [h, m] = forced.split(':').map(Number), [lh, lm] = londonTime(now).split(':').map(Number), off = (lh * 60 + lm) - (now.getUTCHours() * 60 + now.getUTCMinutes());
    aim.sun = sunHeight(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, h * 60 + m - off))); when = forced;
  } else aim.sun = sunHeight(now);
  const weather = forcedWeather ? WEATHERS[forcedWeather] : liveWeather;
  aim.cloud = weather ? weather.cloud : 0; aim.rain = weather ? weather.rain : 0; light.label = weather ? weather.label : '';
  if (!settled || reduced) Object.assign(light, aim);   // the first time, and for anyone who has asked for less motion, it is simply set
  if (locLabel) locLabel.textContent = [rooms[cur].loc.name, rooms[cur].loc.place, sky && when, sky && light.label].filter(Boolean).join(' · ');
  root.classList.toggle('wd-raining', !!sky && aim.rain > 0);
}
// afterwards it moves there: the sun travels, so a change of hour passes through the hours between
const easing = () => Math.abs(aim.sun - light.sun) > 0.02 || Math.abs(aim.cloud - light.cloud) > 0.004 || Math.abs(aim.rain - light.rain) > 0.004;
function ease(dt) {
  const k = 1 - Math.exp(-dt * 2.6), go = (a, b, min) => (Math.abs(b - a) < min ? b : a + (b - a) * k + Math.sign(b - a) * min * 0.5);
  light.sun = go(light.sun, clamp(aim.sun, -14, 16), 0.04); if (Math.abs(clamp(aim.sun, -14, 16) - light.sun) < 0.05) light.sun = aim.sun;
  light.cloud = go(light.cloud, aim.cloud, 0.006); light.rain = go(light.rain, aim.rain, 0.006);
}
// in clear daylight an indoor room is exactly its picture, so nothing is drawn over it
const plain = r => !r.sky.outdoor && light.sun >= 12 && light.cloud < 0.05 && !light.rain;
const moving = r => !!(sky && r.sky && r.ready && !reduced && (light.rain > 0 || (r.sky.outdoor && light.cloud > 0.2 && light.sun > -6)));
function paint(r) {
  if (!sky || !r.sky || !r.ready) return;
  if (plain(r)) return r.lit.classList.remove('on');
  if (r.lit.width !== sky.width) { r.lit.width = sky.width; r.lit.height = sky.height; }
  sky.draw(r, light, reduced ? 0 : clock, r.lit); r.lit.classList.add('on');
}
{ let last = 0; const frame = t => { requestAnimationFrame(frame); if (t - last < 33 || document.hidden) return; const r = rooms[cur]; const dt = Math.min(0.1, (t - last) / 1000), turning = easing(); if (!entered || cinemaOf || !(turning || moving(r))) { last = t; return; } if (turning) ease(dt); clock += dt; last = t; paint(r); }; requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); }); }
function relight() { setLight(); paint(rooms[cur]); }
if (sky) { setInterval(relight, 60000); const ask = () => londonWeather().then(w => { if (w) { liveWeather = w; relight(); } }); ask(); setInterval(ask, 15 * 60000); }

/* ---------- the test panel: step through every hour and every weather without waiting for London to oblige.
   It is only there on previews and local builds (or with ?test); the live addresses never show it. */
if (sky && (params.has('test') || !/(^|\.)bymattking\.com$/.test(location.hostname))) {
  const el = document.createElement('aside'); el.className = 'wd-test'; el.setAttribute('aria-label', 'Test the light');
  const row = (name, opts, get, set) => `<div class="wd-test-row" data-row="${name}"><span class="mono">${name}</span>${opts.map(o => `<button type="button" class="mono" data-v="${o || ''}">${o || 'Live'}</button>`).join('')}</div>`;
  el.innerHTML = `<button type="button" class="wd-test-x mono" data-fold aria-expanded="true">Test · hide</button>` + row('Time', [null, ...Object.keys(TIMES)]) + row('Weather', [null, ...Object.keys(WEATHERS)]) + '<p class="mono wd-test-note">Preview only. Not shown on the live site.</p>';
  document.body.append(el);
  const mark = () => { $$('[data-row="Time"] button', el).forEach(b => b.setAttribute('aria-pressed', (b.dataset.v || null) === (forced in TIMES ? forced : null))); $$('[data-row="Weather"] button', el).forEach(b => b.setAttribute('aria-pressed', (b.dataset.v || null) === forcedWeather)); };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-fold')) { const shut = el.classList.toggle('shut'); b.textContent = shut ? 'Test' : 'Test · hide'; b.setAttribute('aria-expanded', !shut); return; }
    if (b.closest('[data-row="Time"]')) forced = b.dataset.v || null; else forcedWeather = b.dataset.v || null;
    mark(); relight();
  });
  mark();
}

/* ---------- screens: a video laid onto a screen in the picture. The video is a flat 640 × 360 box; a perspective
   transform pins its four corners to the screen's four corners, so it sits on the TV at whatever angle the TV is drawn. */
const SW = 640, SH = 360;
function pin(q) { // q: four corners in pixels, clockwise from top left. Returns the matrix3d that carries the box onto them.
  const src = [[0, 0], [SW, 0], [SW, SH], [0, SH]], A = [], B = [];
  for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = q[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(u, v); }
  for (let i = 0; i < 8; i++) { // solve the eight unknowns by elimination
    let m = i; for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    [A[i], A[m]] = [A[m], A[i]]; [B[i], B[m]] = [B[m], B[i]];
    for (let r = i + 1; r < 8; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < 8; c++) A[r][c] -= f * A[i][c]; B[r] -= f * B[i]; }
  }
  const h = new Array(8); for (let i = 7; i >= 0; i--) { let t = B[i]; for (let c = i + 1; c < 8; c++) t -= A[i][c] * h[c]; h[i] = t / A[i][i]; }
  return `matrix3d(${[h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, 1].map(n => +n.toFixed(6)).join(',')})`;
}
// only the room on screen plays; with reduced motion the still stays up and the click still opens the video
function screens(r, on) { if (deep) return; for (const t of r.tvs) { if (on && !reduced) { if (!t.v.getAttribute('src')) t.v.src = `../video/${t.video}`; t.v.play().catch(() => {}); } else t.v.pause(); } }

/* ---------- fit: the picture always covers the screen. Where it is bigger than the screen, it can be dragged. */
let W = 1, H = 1, pw = 1, ph = 1, cur = 0, entered = false;
function place(r) {
  if (deep) return;
  const hx = Math.min(0.5, W / 2 / pw), hy = Math.min(0.5, H / 2 / ph); r.c.x = clamp(r.c.x, hx, 1 - hx); r.c.y = clamp(r.c.y, hy, 1 - hy);
  r.plate.style.transform = `translate3d(${(W / 2 - r.c.x * pw).toFixed(1)}px,${(H / 2 - r.c.y * ph).toFixed(1)}px,0)`;
}
function fit() {
  W = stage.clientWidth; H = stage.clientHeight;
  if (W < 2 || H < 2) return;   // not laid out yet: wait for the next measure rather than size the picture to nothing
  if (deep) { E?.size(); rooms.forEach(r => r.wall && sizeBoard(r.wall)); return; }
  const s = Math.max(W / IW, H / IH); pw = IW * s; ph = IH * s;
  rooms.forEach(r => { r.plate.style.width = pw.toFixed(1) + 'px'; r.plate.style.height = ph.toFixed(1) + 'px'; place(r); for (const t of r.tvs) t.b.style.transform = pin(t.quad.map(([x, y]) => [x / 100 * pw, y / 100 * ph]));
    if (r.wall) sizeBoard(r.wall); });
  root.classList.toggle('wd-pan', pw - W > 24 || ph - H > 24); root.classList.toggle('wd-far', pw > W * 1.3);
}
// The picture is sized from the screen, so it has to be measured again whenever the screen's size settles. Phones do not
// always say so with a resize: a page opened inside another app, restored from the back button, or loaded while the
// address bar is still moving can report one size and end up another, which left the picture drawn too large until a
// reload. So the stage itself is watched, and the size is checked again at every moment it could have changed.
addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250)); addEventListener('pageshow', fit);
window.visualViewport?.addEventListener('resize', fit);
if ('ResizeObserver' in window) new ResizeObserver(fit).observe(stage);
addEventListener('load', () => { fit(); setTimeout(fit, 400); setTimeout(fit, 1500); });

/* ---------- drag to look around (only does anything when the picture is bigger than the screen) */
{ let p = null;
  stage.addEventListener('pointerdown', e => { if (deep || !entered || e.target.closest('button')) return; p = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e => {
    if (!p || e.pointerId !== p.id) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.moved += Math.abs(dx) + Math.abs(dy);
    if (p.moved > 4) { stage.classList.add('drag'); if (p.moved > 40) root.classList.add('wd-dragged'); } const r = rooms[cur]; r.c.x -= dx / pw; r.c.y -= dy / ph; place(r);
  });
  const lift = e => { if (!p || e.pointerId !== p.id) return; if (p.moved < 5) closeCard(); p = null; stage.classList.remove('drag'); };
  stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);
}

/* ---------- what has been found: every marker opened is remembered on this device, so the world can say how much is left */
const KEY = 'wd-found', found = new Set(); try { JSON.parse(localStorage.getItem(KEY) || '[]').forEach(k => found.add(k)); } catch {}
const TOTAL = rooms.reduce((n, r) => n + r.things.length, 0), idOf = (r, j) => `${r.id}/${r.things[j].label}`, seen = r => r.things.filter((t, j) => found.has(idOf(r, j))).length, sum = () => rooms.reduce((n, r) => n + seen(r), 0);
const ticks = r => $$('.wd-dot', r.el).forEach((b, j) => b.classList.toggle('found', found.has(idOf(r, j)))); rooms.forEach(ticks);
function find(r, j) { const k = idOf(r, j); if (found.has(k)) return; found.add(k); try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch {} ticks(r); label(); }

/* ---------- walking between rooms */
const wrap = i => (i + rooms.length) % rooms.length;
// the room to one side, within the place you are in: the arrows never leave it
const side = d => { const mine = rooms.map((r, i) => i).filter(i => rooms[i].loc === rooms[cur].loc); return mine[(mine.indexOf(cur) + d + mine.length) % mine.length]; };
const first = l => rooms.findIndex(r => r.loc === l), fly = $('[data-fly]');
// Explore: on the left the rooms of the penthouse, as it always was; in the bottom right corner, the other places, by name
const places = $('[data-places]'), home = LOCATIONS[0];
const map = document.createElement('div'); map.className = 'wd-map'; map.innerHTML = '<p class="wd-map-t">The penthouse</p><p class="wd-map-t">Further afield</p>';
$('.wd-map-t', map).after(menu); map.append(places); shade.after(map);
if (deep) {   // the rooms are my own models; the things in them that other people made are credited here
  const d = document.createElement('details'); d.className = 'wd-credits'; d.innerHTML = '<summary>3D model credits</summary><p>The rooms were modelled and lit for this site. These objects were made by other artists, are used under Creative Commons Attribution 4.0, and have been resized, simplified or recoloured to fit. Other objects and surfaces are from Poly Haven, or were made here.</p><ul></ul>'; map.append(d);
  d.addEventListener('toggle', () => { const u = $('ul', d); if (d.open && !u.children.length) fetch('../world3d/credits.json').then(r => r.json()).then(l => (u.innerHTML = l.map(([t, by, at]) => `<li><a href="${esc(at)}" target="_blank" rel="noopener">${esc(t)}</a> by ${esc(by)}</li>`).join(''))).catch(() => {}); });
} map.addEventListener('click', e => { if (e.target === map) closeMenu(true); });
function buildMenu() {
  const add = (to, text, i) => { const r = rooms[i], n = seen(r), all = r.things.length, b = document.createElement('button'); b.type = 'button'; b.className = 'wd-menu-i'; b.innerHTML = `<img src="../rooms/thumbs/${r.file}" alt="" loading="lazy" decoding="async"><b>${esc(text)}</b><span>${n === all ? 'All found' : `${n} of ${all} found`}</span>`; if (i === cur) b.setAttribute('aria-current', 'true'); b.addEventListener('click', () => { closeMenu(); show(i); }); to.append(b); };
  menu.innerHTML = ''; rooms.forEach((r, i) => r.loc === home && add(menu, r.name, i));
  places.innerHTML = ''; LOCATIONS.forEach(l => l !== home && add(places, l.hub ? l.name : l.place, first(l)));
}
// travelling: on the jet, the list of places to land
function buildFly() {
  const here = rooms[cur].loc, hub = LOCATIONS.find(l => l.hub); if (!hub) return (fly.hidden = true);
  fly.classList.toggle('board', here === hub);
  fly.innerHTML = here === hub ? `<p class="mono">Where to?</p>${LOCATIONS.filter(l => l !== hub).map(l => `<button type="button" data-to="${l.id}"><b>${esc(l.place)}</b><span class="mono">${esc(l.name)}</span></button>`).join('')}`
    : '';   // off the jet there is nothing here: Explore is the way around
}
fly.addEventListener('click', e => { const b = e.target.closest('[data-to]'); if (b) show(first(LOCATIONS.find(l => l.id === b.dataset.to))); });
function label() {
  const r = rooms[cur], a = rooms[side(-1)], b = rooms[side(1)]; bar();
  root.classList.toggle('wd-solo', r.loc.rooms.length < 2); root.classList.toggle('wd-aboard', !!r.loc.hub); buildMenu(); buildFly(); setLight();
  $('b', prevBtn).textContent = a.name; prevBtn.setAttribute('aria-label', `Go to the ${a.name.toLowerCase()}`);
  $('b', nextBtn).textContent = b.name; nextBtn.setAttribute('aria-label', `Go to the ${b.name.toLowerCase()}`);
  where.textContent = `${r.loc.name}, ${r.loc.place}: ${r.name}`; root.style.setProperty('--arrow-y', `${deep ? (innerWidth < 821 ? 76 : 50) : r.arrows || 50}%`);
}
function show(i, dir) {
  i = wrap(i); if (i === cur && rooms[cur].el.classList.contains('on')) return trip;
  closeCard(); const from = rooms[cur], to = rooms[i], beside = from.loc === to.loc && Math.abs(i - cur) === 1 ? i - cur : 0; if (dir == null) dir = i > cur ? 1 : -1; cur = i;
  warm(to); paint(to); load(to).then(() => load(rooms[wrap(i + 1)])); load(rooms[wrap(i - 1)]);
  to.c.x = to.focus[0] / 100; to.c.y = to.focus[1] / 100; place(to);
  from.el.classList.remove('on'); from.el.inert = true; to.el.classList.add('on'); to.el.inert = !entered; screens(from, false); screens(to, entered); board(from, false); board(to, entered);
  if (deep) {   // walk there, or travel there; the markers wait until you arrive
    root.classList.add('wd-moving'); label(); if (entered) history.replaceState(null, '', '#' + to.id);
    const slow = setTimeout(() => root.classList.add('wd-waiting'), 1200), t = (trip = E.show(to.id, beside).catch(err => { console.error(err); fallBack(); }).then(() => { clearTimeout(slow); if (rooms[cur] !== to) return; root.classList.remove('wd-moving', 'wd-waiting'); arrive(); nearby(); }));
    return t;
  }
  if (!reduced && from !== to) {
    // the new room is drawn across the old one, in the direction of travel. Nothing blurs or zooms, so the pictures stay sharp
    from.el.getAnimations().forEach(a => a.cancel()); to.el.style.zIndex = 1; from.el.style.zIndex = 0;
    from.el.animate([{ opacity: 1, visibility: 'visible' }, { opacity: 1, visibility: 'visible' }], { duration: 850 });
    to.el.animate([{ clipPath: dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 850, easing: 'cubic-bezier(.7,0,.15,1)' });
  } else { from.el.getAnimations().forEach(a => a.cancel()); to.el.getAnimations().forEach(a => a.cancel()); }
  label(); arrive(); if (entered) history.replaceState(null, '', '#' + to.id);
}
prevBtn.addEventListener('click', () => show(side(-1), -1)); nextBtn.addEventListener('click', () => show(side(1), 1));

/* ---------- Explore: the list of rooms, over the blurred room */
function openMenu() { closeCard(); listOpen(false); explore.textContent = 'Close'; root.classList.add('wd-exploring'); explore.setAttribute('aria-expanded', 'true'); menu.inert = false; places.inert = false; rooms[cur].el.inert = true; }
function closeMenu(refocus) { if (!root.classList.contains('wd-exploring')) return; root.classList.remove('wd-exploring'); explore.textContent = 'All rooms'; explore.setAttribute('aria-expanded', 'false'); menu.inert = true; places.inert = true; rooms[cur].el.inert = false; if (refocus) explore.focus({ preventScroll: true }); }
explore.addEventListener('click', e => { if (root.classList.contains('wd-exploring')) return closeMenu(); openMenu(); if (!e.detail) setTimeout(() => $('[aria-current]', map)?.focus({ preventScroll: true }), 80); }); // opened by keyboard: start on the room you are in
shade.addEventListener('click', () => closeMenu());

/* ---------- the cinema: a screen's video, full screen, with sound and controls. It picks up where the screen had got to,
   and hands the time back when it closes. */
const cinema = $('[data-cinema]'), cinemaV = $('[data-cinema-video]'); let cinemaOf = null;
function openCinema(t) {
  closeCard(); E?.quiet(true); cinemaOf = t; t.v.pause(); board(rooms[cur], false); cinemaV.src = `../video/${t.video}`; cinemaV.poster = `../video/${t.poster}`;
  const at = t.v.currentTime || 0; cinemaV.addEventListener('loadedmetadata', () => { try { cinemaV.currentTime = at; } catch {} }, { once: true });
  cinema.hidden = false; cinema.getBoundingClientRect(); root.classList.add('wd-watching'); cinemaV.play().catch(() => {}); $('[data-cinema-close]').focus({ preventScroll: true });
}
function closeCinema() {
  if (!cinemaOf) return; const t = cinemaOf; cinemaOf = null; root.classList.remove('wd-watching'); cinemaV.pause();
  try { if (t.v.getAttribute('src')) t.v.currentTime = cinemaV.currentTime; } catch {}
  cinemaV.removeAttribute('src'); cinemaV.load(); cinema.hidden = true; E?.quiet(false); if (rooms[cur].tvs.includes(t)) screens(rooms[cur], true); board(rooms[cur], true); t.b.focus({ preventScroll: true });
}
$('[data-cinema-close]').addEventListener('click', closeCinema);
cinema.addEventListener('click', e => { if (e.target === cinema) closeCinema(); });

/* ---------- games: a marker with `game` opens a table to play at (see games.js, which is only fetched when first needed) */
function openGame(name, from) {
  closeCard(); E?.quiet(true); root.classList.add('wd-gaming'); screens(rooms[cur], false);
  import('./games.js').then(m => m.open(name, () => { root.classList.remove('wd-gaming'); E?.quiet(false); screens(rooms[cur], entered); from?.focus({ preventScroll: true }); }));
}

/* ---------- music: the speaker opens a Spotify player in the corner. Nothing is loaded from Spotify until it is asked for,
   and the player stays where it is from room to room, so whatever is playing keeps playing. */
const music = $('[data-music]'), musicFrame = $('[data-music-frame]');
function openMusic(url) {
  closeCard();
  const m = url.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]+)/); if (!m) return;
  musicFrame.innerHTML = `<iframe title="Spotify player" src="https://open.spotify.com/embed/${m[1]}/${m[2]}?theme=0" height="152" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`;
  music.hidden = false; music.getBoundingClientRect(); root.classList.add('wd-playing');
}
function closeMusic() { root.classList.remove('wd-playing'); musicFrame.innerHTML = ''; music.hidden = true; }
$('[data-music-close]').addEventListener('click', closeMusic);

/* ---------- the card a marker opens */
let opener = null, asked = 0, unmount = null;
const ballJs = () => import('./ball.js');
// the stage a 3D model rises onto: the room dims behind it, the ball sits in the space beside the card
const stand = document.createElement('div'); stand.className = 'wd-show'; stand.hidden = true;
stand.innerHTML = '<div class="wd-show-bg" data-show-bg></div><div class="wd-show-ball" data-model role="img"></div><p class="mono wd-show-hint">Drag to spin · <span class="wd-fine">Scroll</span><span class="wd-coarse">Pinch</span> to zoom</p>';
card.before(stand);   // beside the card, so the card stays on top
$('[data-show-bg]', stand).addEventListener('click', () => closeCard(true));
function endShow(now) { root.classList.remove('wd-showing'); const u = unmount; unmount = null; if (!u) return; setTimeout(() => { u(); if (!root.classList.contains('wd-showing')) stand.hidden = true; }, now || reduced ? 0 : 500); }
// photos are shown whole, at their own shape; their size is read once, ahead of the click where possible
const sizes = new Map();
const sizeOf = f => { if (!sizes.has(f)) sizes.set(f, new Promise(res => { const im = new Image(); im.onload = () => res([im.naturalWidth, im.naturalHeight]); im.onerror = () => res(null); im.src = `../photos/${f}`; })); return sizes.get(f); };
const warm = r => r.things.forEach(t => { if (t.photo) sizeOf(t.photo[0]); });
// a 3D model is fetched when the pointer first comes near its marker, so it is usually ready by the click
stage.addEventListener('pointerover', e => { const b = e.target.closest('.wd-dot'); const t = b && rooms[cur].things[+b.dataset.thing]; if (t?.model && !deep) ballJs().then(m => m.warmModel(`../models/${t.model[0]}`)); });
async function openCard(t, btn) {
  const [label_, href] = t.link || [], id = ++asked, dim = t.photo ? await sizeOf(t.photo[0]) : null; if (id !== asked) return;
  const tall = dim && dim[1] > dim[0] * 1.05;
  if (unmount) endShow(true);
  $('[data-card-body]', card).innerHTML = (dim ? `<figure class="wd-card-ph" style="aspect-ratio:${dim[0]} / ${dim[1]}"><img src="../photos/${t.photo[0]}" alt="${esc(t.photo[1])}" width="${dim[0]}" height="${dim[1]}"></figure>` : '')
    + `<div class="wd-card-head"><p class="mono wd-card-k">${esc(t.k)}</p><h2 class="wd-card-t" id="wd-card-t">${esc(t.t)}</h2>${t.stat ? `<p class="wd-card-stat"><b>${esc(t.stat[0])}</b><span class="mono">${esc(t.stat[1])}</span></p>` : ''}</div>`
    + `<div class="wd-card-foot"><p class="wd-card-p">${esc(t.p)}</p>${href ? `<a class="btn" href="${out(href)}"><span>${esc(label_)}</span><i aria-hidden="true">→</i></a>` : ''}</div>`;
  card.classList.toggle('tall', !!tall); card.classList.toggle('wide', !!dim && !tall); card.scrollTop = 0;
  $$('.wd-dot.open, .wd-panel.open').forEach(d => d.classList.remove('open')); btn.classList.add('open'); opener = btn;
  nextRow(btn); card.hidden = false; card.getBoundingClientRect(); root.classList.add('wd-carded'); bringIn(btn); card.focus({ preventScroll: true });
  card.classList.toggle('modelled', !!t.model); root.classList.toggle('wd-turning', !!t.model && deep);
  if (t.model && !deep) {
    const box = $('[data-model]', stand); box.setAttribute('aria-label', t.model[1]); stand.hidden = false; stand.getBoundingClientRect(); root.classList.add('wd-showing');
    ballJs().then(m => m.mountModel(box, `../models/${t.model[0]}`, reduced)).then(u => { if (id === asked) unmount = u; else u(); }).catch(() => box.classList.add('failed'));
  }
}
function closeCard(refocus) {
  asked++;
  if (!root.classList.contains('wd-carded')) return; root.classList.remove('wd-carded', 'wd-turning'); E?.release(); $$('.wd-dot.open, .wd-panel.open').forEach(d => d.classList.remove('open'));
  endShow(); setTimeout(() => { if (!root.classList.contains('wd-carded')) card.hidden = true; }, reduced ? 0 : 500);
  if (refocus && opener) opener.focus({ preventScroll: true }); opener = null;
}
stage.addEventListener('click', e => {
  const sb = e.target.closest('.wd-screen'); if (sb) return openCinema(rooms[cur].tvs[+sb.dataset.screen]);
  const pb = e.target.closest('.wd-panel'); if (pb) { // a screen on the board: its advert opens as a card, or plays if it is a film
    const w = rooms[cur].wall, a = w.ads[w.panels[+pb.dataset.panel].shows];
    if (a.video) return openCinema({ v: document.createElement('video'), b: pb, video: a.video, poster: a.poster });
    if (pb.classList.contains('open')) return closeCard(true);
    return openCard({ k: a.k || '', t: a.t || '', p: a.p || '', link: a.link, photo: a.img ? [a.img, a.t || 'Advert'] : null }, pb); }
  const b = e.target.closest('.wd-dot'); if (!b) return; const t = rooms[cur].things[+b.dataset.thing]; find(rooms[cur], +b.dataset.thing);
  if (t.spotify) return music.hidden ? openMusic(t.spotify) : closeMusic();
  if (t.game) return openGame(t.game, b);
  if (b.classList.contains('open')) return closeCard(true); openCard(t, b);
});
$('[data-card-close]', card).addEventListener('click', () => closeCard(true));

addEventListener('keydown', e => {
  if (!entered || e.metaKey || e.ctrlKey || e.altKey) return;
  if (root.classList.contains('wd-gaming')) return;
  if (cinemaOf) { if (e.key === 'Escape') closeCinema(); return; }
  if (e.key === 'Escape') { if (root.classList.contains('wd-exploring')) closeMenu(true); else closeCard(true); } else if (root.classList.contains('wd-exploring')) return; else if (root.classList.contains('wd-carded') && opener?.classList.contains('wd-dot') && /^Arrow(Left|Right)$/.test(e.key)) step(e.key === 'ArrowRight' ? 1 : -1); else if (e.key === 'ArrowLeft') show(side(-1), -1); else if (e.key === 'ArrowRight') show(side(1), 1);;
});

/* ---------- the way in: the page opens straight into the first room, which comes up out of the dark once its picture has loaded */
function go() {
  if (entered) return; entered = true; root.classList.add('wd-in');
  rooms[cur].el.inert = false; history.replaceState(null, '', '#' + rooms[cur].id); screens(rooms[cur], true); board(rooms[cur], true);
  if (deep) { E.reveal(); nearby(); } else { load(rooms[wrap(cur + 1)]); load(rooms[wrap(cur - 1)]); } hello() || arrive();
}

/* ---------- the bar along the bottom: the room you are in, what is in it, and a way to be shown round */
const panel = document.createElement('div'); panel.className = 'wd-list'; panel.id = 'wd-list'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'In this room');
const barEl = document.createElement('div'); barEl.className = 'wd-bar'; explore.textContent = 'All rooms';
barEl.innerHTML = '<button type="button" class="wd-pill" data-inroom aria-expanded="false" aria-controls="wd-list"><b></b><span></span></button><button type="button" class="wd-pill solid" data-tour>Show me round</button>';
$('.wd-ex').append(barEl); barEl.prepend(explore); document.querySelector('main').append(panel);
const placeName = r => (r.loc.rooms.length > 1 ? r.name : r.loc.hub ? r.loc.name : r.loc.place);
const inroom = $('[data-inroom]', barEl), nameEl = document.createElement('p'); nameEl.className = 'wd-name'; nameEl.setAttribute('aria-hidden', 'true'); stage.after(nameEl);
function bar() {
  const r = rooms[cur], n = seen(r); $('b', inroom).textContent = placeName(r); $('span', inroom).textContent = `${n} of ${r.things.length} found`;
  panel.innerHTML = `<p class="wd-list-t">${esc(r.name)}<span>${sum()} of ${TOTAL} found in all</span></p><ul>${r.things.map((t, j) => `<li><button type="button" data-j="${j}"${found.has(idOf(r, j)) ? ' class="found"' : ''}><i aria-hidden="true"></i><b>${esc(t.label)}</b><span>${esc(t.game ? 'Play' : t.spotify ? 'Listen' : t.t || '')}</span></button></li>`).join('')}</ul><p><button type="button" class="wd-pill solid wd-list-go">Show me round</button></p>`;
}
const listOpen = o => { panel.hidden = !o; inroom.setAttribute('aria-expanded', o); root.classList.toggle('wd-listing', o); };
inroom.addEventListener('click', () => { closeCard(); listOpen(panel.hidden); if (!panel.hidden) $('button', panel)?.focus({ preventScroll: true }); });
panel.addEventListener('click', e => { if (e.target.closest('.wd-list-go')) return $('[data-tour]', barEl).click(); const b = e.target.closest('[data-j]'); if (!b) return; listOpen(false); $$('.wd-dot', rooms[cur].el)[+b.dataset.j].click(); });
addEventListener('pointerdown', e => { if (!panel.hidden && !e.target.closest('.wd-list,[data-inroom]')) listOpen(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { listOpen(false); inroom.focus({ preventScroll: true }); } });
// being shown round is the cards, one after another: every card has a way on to the next thing, then the next room
const cards = r => r.things.map((t, j) => j).filter(j => !r.things[j].spotify && !r.things[j].game), after = i => (rooms[i].loc.rooms.length > 1 && rooms[wrap(i + 1)].loc === rooms[i].loc ? wrap(i + 1) : wrap(i + 1));
const press = j => { const b = $$('.wd-dot', rooms[cur].el)[j]; if (b && !b.classList.contains('open')) b.click(); };
function step(d) { const js = cards(rooms[cur]), at = js.indexOf(+opener?.dataset.thing), k = at + d; if (js[k] != null) return press(js[k]); const i = d > 0 ? after(cur) : wrap(cur - 1); const gone = show(i, d), n = cards(rooms[i]), then = () => { if (cur === i) press(d > 0 ? n[0] : n[n.length - 1]); }; if (deep) gone.then(() => setTimeout(then, reduced ? 0 : 500)); else setTimeout(then, reduced ? 0 : 1000); }
function nextRow(btn) { if (!btn.classList.contains('wd-dot')) return; const r = rooms[cur], js = cards(r), at = js.indexOf(+btn.dataset.thing), last = at === js.length - 1, nr = rooms[after(cur)], row = document.createElement('div'); row.className = 'wd-step';
  row.innerHTML = `<button type="button" data-d="-1" aria-label="Back one">←</button><button type="button" data-d="1"><span>Next: ${esc(last ? (placeName(nr)) : r.things[js[at + 1]].label)}</span> <i aria-hidden="true">→</i></button>`; row.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) step(+b.dataset.d); }); $('[data-card-body]', card).append(row); }
$('[data-tour]', barEl).addEventListener('click', () => { listOpen(false); const r = rooms[cur], js = cards(r); press(js.find(j => !found.has(idOf(r, j))) ?? js[0]); });
// where the picture is bigger than the screen, it slides along until the open marker can be seen beside its card
let gliding = 0; function bringIn(btn) { if (deep) { if (btn.classList.contains('wd-dot')) E?.focus(rooms[cur].things[+btn.dataset.thing].label); return; } if (!btn.classList.contains('wd-dot') || !root.classList.contains('wd-pan')) return; const r = rooms[cur], x = parseFloat(btn.style.left) / 100, y = parseFloat(btn.style.top) / 100, phone = W < 821, tx = phone ? x : x + W * .18 / pw, ty = phone ? y + H * .3 / ph : y, fx = r.c.x, fy = r.c.y, t0 = performance.now(), id = ++gliding;
  const f = now => { if (id !== gliding || rooms[cur] !== r) return; const p = reduced ? 1 : Math.min(1, (now - t0) / 700), e = 1 - (1 - p) ** 3; r.c.x = fx + (tx - fx) * e; r.c.y = fy + (ty - fy) * e; place(r); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
stage.addEventListener('pointerdown', () => gliding++);
// on the way in, the room says its name and every marker says what it is, for a moment
let naming = 0; function arrive() { if (!entered) return; const r = rooms[cur]; nameEl.textContent = placeName(r); root.classList.remove('wd-naming'); void nameEl.offsetWidth; root.classList.add('wd-naming'); clearTimeout(naming); naming = setTimeout(() => root.classList.remove('wd-naming'), 3600); }
// the first visit starts with a hello
function hello() { let been = found.size > 0; try { been = been || localStorage.getItem('wd-hello') === '1'; } catch {} if (been || params.get('game') || location.search.includes('quiet')) return false;
  const el = document.createElement('div'); el.className = 'wd-hello'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'wd-hello-t'); el.innerHTML = `<div><h2 id="wd-hello-t">Come in. Have a look round.</h2><p>This is my career as a place. There are ${TOTAL} things to find in ${rooms.length} rooms, and each one opens a story.</p><div><button type="button" class="wd-pill solid" data-a="tour">Show me round</button><button type="button" class="wd-pill" data-a="go">I'll explore</button></div></div>`;
  document.body.append(el); root.classList.add('wd-greeting'); const shut = a => { try { localStorage.setItem('wd-hello', '1'); } catch {} el.remove(); root.classList.remove('wd-greeting'); if (a === 'tour') $('[data-tour]', barEl).click(); else arrive(); };
  el.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) shut(b.dataset.a); else if (e.target === el) shut(); }); el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } }); $('button', el).focus({ preventScroll: true }); return true; }

/* ---------- in 3D: the engine draws the room; this ties it to the markers, the pointer and the keys */
function fallBack() { const u = new URL(location.href); u.searchParams.set('flat', '1'); location.replace(u); }   // if a room will not load, the pictures still will
// the rooms either side are fetched quietly while you look round this one; ones further off are let go
function nearby() { const a = side(1), b = side(-1), keep = (coarse ? [a] : [a, b]).filter(i => i !== cur).map(i => rooms[i].id); E.tidy(keep); const idle = window.requestIdleCallback || (f => setTimeout(f, 400)); keep.reduce((p, id) => p.then(() => new Promise(r => idle(() => E.prefetch(id).then(r, r)))), new Promise(r => setTimeout(r, reduced ? 200 : 3600))); }
async function startDeep(r) {
  const wait = document.createElement('div'); wait.className = 'wd-load'; wait.innerHTML = '<p>Opening the door</p><i><b></b></i>'; wait.setAttribute('role', 'status'); document.body.append(wait);
  const { createEngine } = await import('./three/engine.js'); const dots = rooms.map(q => $$('.wd-dot', q.el));
  E = createEngine({ host: stage, reduced, coarse, small: coarse || innerWidth < 821, base: '../world3d/', board: () => rooms[cur].wall || rooms.find(q => q.wall)?.wall, onPick: o => {
    if (o.screen) return openCinema(rooms[cur].tvs.find(t => t.label === o.screen.label) || rooms[cur].tvs[0]);
    if (o.board) { const w = rooms[cur].wall, x = o.uv.x * w.size[0], y = o.uv.y * w.size[1], k = w.panels.findIndex(({ rect: [a, b, c, d] }) => x >= a && x < a + c && y >= b && y < b + d); if (k >= 0) w.panels[k].b.click(); } },
    onFrame: project => { const q = rooms[cur], D = dots[cur]; q.things.forEach((t, j) => { const a = project(t.label), d = D[j]; if (!a || a[0] < -40 || a[1] < -40 || a[0] > W + 40 || a[1] > H + 40) { d.style.visibility = 'hidden'; return; } d.style.visibility = ''; d.style.transform = `translate3d(${a[0].toFixed(1)}px,${a[1].toFixed(1)}px,0)`; d.classList.toggle('flip', a[0] > W * 0.76); }); } });
  if (!E) return fallBack(); window.__world = E; W = stage.clientWidth; H = stage.clientHeight; E.onProgress((id, p) => { if (id === r.id) $('b', wait).style.transform = `scaleX(${p})`; });
  await E.first(r.id); wait.classList.add('gone'); setTimeout(() => wait.remove(), 900);
  const pts = new Map(); let moved = 0, pinch = 0;
  stage.addEventListener('pointerdown', e => { if (!entered || e.target.closest('button')) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; try { stage.setPointerCapture(e.pointerId); } catch {} if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  stage.addEventListener('pointermove', e => { const was = pts.get(e.pointerId); if (!was) { if (e.pointerType === 'mouse') { E.ptr.x = e.clientX / W * 2 - 1; E.ptr.y = e.clientY / H * 2 - 1; if (!E.busy) stage.classList.toggle('point', !e.target.closest('button') && !!E.pickAt(e.clientX, e.clientY)); } return; }
    const dx = e.clientX - was[0], dy = e.clientY - was[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) E.pinch(d / pinch); pinch = d; moved = 99; return; }
    moved += Math.abs(dx) + Math.abs(dy); if (moved > 5) { stage.classList.add('drag'); if (moved > 40) root.classList.add('wd-dragged'); E.drag(dx, dy); } });
  const up = e => { if (!pts.delete(e.pointerId) || pts.size) return; stage.classList.remove('drag'); if (e.type === 'pointerup' && moved < 6) { if (root.classList.contains('wd-carded')) return closeCard(); const l = E.nearThing(e.clientX, e.clientY, rooms[cur].things.map(t => t.label)); if (l) return dots[cur][rooms[cur].things.findIndex(t => t.label === l)].click(); E.tap(e.clientX, e.clientY); } };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); stage.addEventListener('wheel', e => { e.preventDefault(); if (entered) E.wheel(e.deltaY); }, { passive: false });
  addEventListener('keydown', e => { const k = e.key.toLowerCase(); if ('wasd'.includes(k) && k.length === 1 && entered && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(input|textarea|select)$/i.test(e.target.tagName) && !root.classList.contains('wd-gaming')) E.keys.add(k); }); addEventListener('keyup', e => E.keys.delete(e.key.toLowerCase())); addEventListener('blur', () => E.keys.clear());
  $('.wd-hint').textContent = coarse ? 'Drag to look. Tap the floor to walk.' : 'Drag to look. Click the floor to walk.'; root.classList.add('wd-far');
}

fit();
{ // start in the room the address names (#casino), or in the place it names (/miami), or at the beginning
  const byRoom = rooms.findIndex(r => r.id === location.hash.slice(1)), byPlace = rooms.findIndex(r => r.loc.id === location.pathname.split('/').filter(Boolean).pop());
  const start = byRoom >= 0 ? byRoom : Math.max(0, byPlace); cur = start; const r = rooms[start];
  r.el.classList.add('on'); label(); warm(r);
  setLight(); settled = true; (deep ? startDeep(r).catch(err => { console.error(err); fallBack(); return new Promise(() => {}); }) : load(r)).then(() => { go(); if (params.get('game')) openGame(params.get('game')); }); }   // ?game=blackjack opens a table straight away, for testing
