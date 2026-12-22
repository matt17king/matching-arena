// The virtual world: Matt's penthouse and the places beyond it, room by room, drawn live in 3D (see three/index.js). Arrows
// (or the room names) go between rooms; markers on the things in each room open a card about the work they stand for. The
// rooms and everything in them are listed in rooms.js. Where a browser cannot draw 3D (or with ?flat) each room is its picture.
import { root, $, $$, clamp, reduced, params, grainURL } from '../kit.js';
import '../styles/world.css';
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

// can this browser draw the world live? If not, everything below falls back to the pictures
const D3 = !params.has('flat') && (() => { try { const g = document.createElement('canvas').getContext('webgl2'); const ok = !!(g && (g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'))); g?.getExtension('WEBGL_lose_context')?.loseContext(); return ok; } catch { return false; } })();
root.classList.toggle('wd-3d', D3);
let world = null;

const IW = 2000, IH = 1116; // every room picture is this shape
const stage = $('[data-stage]');
const menu = $('[data-menu]'), explore = $('[data-explore]'), shade = $('[data-shade]'), card = $('[data-card]');
const prevBtn = $('[data-prev]'), nextBtn = $('[data-next]'), where = $('[data-where]');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- build: a plate per room (the picture and its markers), and a line in the Explore menu per room */
const rooms = ROOMS.map((r, i) => {
  const el = document.createElement('section'); el.className = 'wd-room'; el.setAttribute('aria-label', r.name); el.inert = true;
  const dots = r.things.map((t, j) => `<button class="wd-dot${!D3 && t.at[0] > 78 ? ' flip' : ''}${t.spotify ? ' wd-dot-music' : ''}${t.game ? ' wd-dot-game' : ''}" type="button" data-thing="${j}" style="left:${D3 ? 0 : t.at[0]}%;top:${D3 ? 0 : t.at[1]}%" aria-label="${esc(t.label)}: ${esc(t.t)}"><i aria-hidden="true"></i><span aria-hidden="true">${esc(t.label)}</span></button>`).join('');
  if (D3) el.innerHTML = `<p class="wd-sr">${esc(r.alt)}</p>` + dots + (r.screens || []).map((sc, k) => `<button class="wd-sr wd-key" type="button" data-screen="${k}">Play the video on ${esc(sc.label)} full screen</button>`).join('') + (r.board ? r.board.panels.map((pn, k) => `<button class="wd-sr wd-key" type="button" data-panel="${k}">Open the advert on screen ${k + 1} of ${esc(r.board.label)}</button>`).join('') : '');
  else el.innerHTML = `<div class="wd-plate"><img class="wd-day" alt="${esc(r.alt)}" decoding="async" draggable="false">${r.sky ? '<canvas class="wd-lit" aria-hidden="true"></canvas>' : ''}`
    + (r.screens || []).map((sc, k) => `<button class="wd-screen" type="button" data-screen="${k}" aria-label="Play the video on ${esc(sc.label)} full screen"><video muted loop playsinline preload="none" poster="../video/${sc.poster}"></video><i aria-hidden="true"></i></button><span class="wd-screen-hint mono" aria-hidden="true" style="left:${(sc.quad[0][0] + sc.quad[2][0]) / 2}%;top:${(sc.quad[0][1] + sc.quad[2][1]) / 2}%">Watch full screen</span>`).join('')
    + (r.board ? '<canvas class="wd-board" aria-hidden="true"></canvas>' + r.board.panels.map((pn, k) => `<button class="wd-panel" type="button" data-panel="${k}" aria-label="Open the advert on screen ${k + 1} of ${esc(r.board.label)}"></button>`).join('') : '')
    + dots + '</div>';
  stage.append(el);
  if (D3) return { ...r, file: r.img, el, dots: $$('.wd-dot', el), tvs: $$('[data-screen]', el).map((b, k) => ({ b, v: document.createElement('video'), ...r.screens[k] })), wall: null, loaded: null };
  return { ...r, file: r.img, el, plate: $('.wd-plate', el), img: $('.wd-day', el), c: { x: r.focus[0] / 100, y: r.focus[1] / 100 }, loaded: null, lit: $('.wd-lit', el), maskImg: null, tvs: $$('.wd-screen', el).map((b, k) => ({ b, v: $('video', b), ...r.screens[k] })), wall: r.board ? buildBoard(r.board, el) : null };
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
function sizeBoard(w) { // the canvas holds as many dots as the screen shows it at (a little fewer on a phone, to keep it quick)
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
  const { ctx, cv, box } = w, BW = w.size[0], kx = cv.width / (box.x1 - box.x0), ky = cv.height / (box.y1 - box.y0), STEP = 2;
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
  const free = () => { for (let k = 0; k < w.ads.length; k++) { w.next = (w.next + 1) % w.ads.length; if (!w.panels.some(p => p.ad === w.next)) return w.next; } return w.next; };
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
  if (on && !w.filled) { w.filled = true; w.imgs.forEach((im, i) => { im.decoding = 'async'; im.onload = () => { w.panels.forEach(p => (p.dirty = true)); kick(w); }; im.src = w.ads[i].img ? `../photos/${w.ads[i].img}` : `../video/${w.ads[i].poster}`; });
    w.panels.forEach((p, k) => setAd(w, p, k % w.ads.length)); w.next = w.panels.length - 1; sizeBoard(w); }
  clearTimeout(w.timer); w.on = on && !reduced; if (w.on) w.timer = setTimeout(() => boardTick(w), 2600);
}
const fetched = (img, src) => new Promise(res => { img.addEventListener('load', () => res(true), { once: true }); img.addEventListener('error', () => res(false), { once: true }); img.src = src; });
function load(r) {
  if (D3) return r.loaded || (r.loaded = making.then(() => world.load(r)).then(() => { r.ready = true; }).catch(e => { console.error(e); r.loaded = null; }));
  // the picture, and with it the room's light mask. Resolves once both are in; the room is then painted for the hour.
  if (!r.loaded) r.loaded = Promise.all([fetched(r.img, `../rooms/${r.file}`), r.sky && sky ? fetched((r.maskImg = new Image()), `../rooms/masks/${r.id}.png`) : false]).then(([a, b]) => { r.ready = a && b; r.el.style.setProperty('--bg', `url("${r.img.currentSrc || r.img.src}")`); paint(r); });
  return r.loaded;
}

/* ---------- London's light: the hour and the weather there, live, relighting each room (see sky.js) */
const coarse = matchMedia('(pointer: coarse)').matches, sky = params.has('sky') ? (D3 ? {} : createSky(coarse)) : null,   // switched off for now: it only runs when ?sky is added to the address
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
const plain = r => !D3 && !r.sky.outdoor && light.sun >= 12 && light.cloud < 0.05 && !light.rain;
const moving = r => !!(sky && r.sky && r.ready && !reduced && (light.rain > 0 || (r.sky.outdoor && light.cloud > 0.2 && light.sun > -6)));
function paint(r) {
  if (D3) { if (sky) world?.relight(light); return; }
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
function screens(r, on) { if (D3) { if (r === rooms[cur]) world?.play(on); return; } for (const t of r.tvs) { if (on && !reduced) { if (!t.v.getAttribute('src')) t.v.src = `../video/${t.video}`; t.v.play().catch(() => {}); } else t.v.pause(); } }

/* ---------- fit: the picture always covers the screen. Where it is bigger than the screen, it can be dragged. */
let W = 1, H = 1, pw = 1, ph = 1, cur = 0, entered = false;
function place(r) {
  const hx = Math.min(0.5, W / 2 / pw), hy = Math.min(0.5, H / 2 / ph); r.c.x = clamp(r.c.x, hx, 1 - hx); r.c.y = clamp(r.c.y, hy, 1 - hy);
  r.plate.style.transform = `translate3d(${(W / 2 - r.c.x * pw).toFixed(1)}px,${(H / 2 - r.c.y * ph).toFixed(1)}px,0)`;
}
function fit() {
  W = stage.clientWidth; H = stage.clientHeight;
  if (D3) { world?.size(); root.classList.add('wd-pan'); return; }
  if (W < 2 || H < 2) return;   // not laid out yet: wait for the next measure rather than size the picture to nothing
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
if (!D3) { let p = null;
  stage.addEventListener('pointerdown', e => { if (!entered || e.target.closest('button')) return; p = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e => {
    if (!p || e.pointerId !== p.id) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.moved += Math.abs(dx) + Math.abs(dy);
    if (p.moved > 4) { stage.classList.add('drag'); if (p.moved > 40) root.classList.add('wd-dragged'); } const r = rooms[cur]; r.c.x -= dx / pw; r.c.y -= dy / ph; place(r);
  });
  const lift = e => { if (!p || e.pointerId !== p.id) return; if (p.moved < 5) closeCard(); p = null; stage.classList.remove('drag'); };
  stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);
}

/* ---------- in 3D: drag to turn, scroll or pinch to come closer, and the markers follow the things they belong to */
const making = D3 ? import('./three/index.js').then(m => { const canvas = document.createElement('canvas'); canvas.className = 'wd-gl'; canvas.setAttribute('aria-hidden', 'true'); stage.prepend(canvas);
  canvas.addEventListener('webglcontextlost', () => { root.classList.add('wd-lost'); });
  return m.createWorld({ canvas, coarse, reduced, pixel: +params.get('px') || 0, hourOf: () => (sky ? m.hourFor(light.sun) : null), rain: () => (sky ? light.rain : 0) }); }).then(w => { world = w; w.onframe = follow; if (params.has('debug')) window.__world = w; return w; })
  .catch(e => { console.error(e); const u = new URL(location.href); if (!u.searchParams.has('flat')) { u.searchParams.set('flat', ''); location.replace(u); } return new Promise(() => {}); }) : Promise.resolve(null);
function follow() { // put each marker where its thing is on the screen, this frame
  const r = rooms[cur]; if (!r.dots || !world.room || world.room.id !== r.id) return; const w = stage.clientWidth, h = stage.clientHeight, feet = world.rig.s.walk;
  r.dots.forEach((d, i) => { const a = world.room.meta.anchors[i]; if (!a) return void (d.style.visibility = 'hidden'); const q = world.project(a.at), on = q.ok && q.x > -30 && q.y > -30 && q.x < w + 30 && q.y < h + 30 && (!feet || q.d < 7); d.style.visibility = on ? '' : 'hidden'; if (!on) return;
    d.style.transform = `translate3d(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px,0)`; d.classList.toggle('flip', q.x > w * .78); });
}
if (D3) { const pts = new Map(); let p = null, pinch = 0;
  stage.addEventListener('pointerdown', e => { if (!entered || e.target.closest('button')) return; pts.set(e.pointerId, [e.clientX, e.clientY]); stage.setPointerCapture(e.pointerId); if (pts.size === 1) p = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, t: performance.now() }; else { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); if (p) p.moved = 99; } });
  stage.addEventListener('pointermove', e => {
    if (world && fine_) world.rig.point(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
    if (!pts.has(e.pointerId)) { if (world && fine_ && entered) stage.classList.toggle('hit', !e.target.closest('button') && !!world.pick(e.clientX, e.clientY)); return; }
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch && d) world.rig.zoom(pinch / d); pinch = d; return; }
    if (!p || e.pointerId !== p.id) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.moved += Math.abs(dx) + Math.abs(dy);
    if (p.moved > 4) { stage.classList.add('drag'); if (p.moved > 60) root.classList.add('wd-dragged'); world.rig.drag(dx, dy, stage.clientWidth); }
  });
  const lift = e => { pts.delete(e.pointerId); if (!p || e.pointerId !== p.id) return; const tap = p.moved < 6 && e.type === 'pointerup'; p = null; stage.classList.remove('drag'); if (!tap) return;
    const hit = world.pick(e.clientX, e.clientY); if (hit) return void press(hit);
    if (root.classList.contains('wd-carded')) return closeCard(); if (world.rig.s.walk) { const to = world.floor(e.clientX, e.clientY); if (to) world.rig.goto(to); } };
  stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);
  stage.addEventListener('wheel', e => { e.preventDefault(); if (entered) world?.rig.zoom(Math.exp(clamp(e.deltaY, -120, 120) * .0011)); }, { passive: false });
}
const fine_ = matchMedia('(hover: hover) and (pointer: fine)').matches;
function press(hit) { // something in the room itself was clicked: the TV, or a screen on the lights
  const r = rooms[cur]; if (hit.name === 'tv' && r.tvs[0]) return openCinema(r.tvs[0]);
  if (hit.name.startsWith('panel')) openAdvert(+hit.name.slice(5));
}
function openAdvert(k) { const r = rooms[cur], a = r.board.ads[world.room.shows?.(k) ?? 0], b = $(`[data-panel="${k}"]`, r.el); if (a.video) return openCinema({ v: document.createElement('video'), b, video: a.video, poster: a.poster }); openCard({ k: a.k || '', t: a.t || '', p: a.p || '', link: a.link, photo: a.img ? [a.img, a.t || 'Advert'] : null }, b); }

/* ---------- on foot: down from the bird's-eye view to eye level, to walk round the room */
const walkBtn = $('[data-walk]');
function walk(on) { if (!D3 || !world?.room) return; closeCard(); world.rig.walk(on); root.classList.toggle('wd-walking', world.rig.s.walk); walkBtn.setAttribute('aria-pressed', String(world.rig.s.walk)); $('b', walkBtn).textContent = world.rig.s.walk ? 'Step back' : 'Step inside'; $('[data-hint]').textContent = world.rig.s.walk ? (coarse ? 'Tap the floor to walk · Drag to look' : 'W A S D to walk · Drag to look') : 'Drag to look around'; }
walkBtn.addEventListener('click', () => walk(!world?.rig.s.walk));
const STEPS = { w: 'f', s: 'b', a: 'l', d: 'r', q: 'tl', e: 'tr', arrowup: 'f', arrowdown: 'b', arrowleft: 'tl', arrowright: 'tr', shift: 'run' };
if (D3) { addEventListener('keyup', e => { const k = STEPS[e.key.toLowerCase()]; if (k) world?.rig.s.keys.delete(k); }); addEventListener('blur', () => world?.rig.s.keys.clear()); }

/* ---------- walking between rooms */
const wrap = i => (i + rooms.length) % rooms.length;
// the room to one side, within the place you are in: the arrows never leave it
const side = d => { const mine = rooms.map((r, i) => i).filter(i => rooms[i].loc === rooms[cur].loc); return mine[(mine.indexOf(cur) + d + mine.length) % mine.length]; };
const first = l => rooms.findIndex(r => r.loc === l), fly = $('[data-fly]');
// Explore: on the left the rooms of the penthouse, as it always was; in the bottom right corner, the other places, by name
const places = $('[data-places]'), home = LOCATIONS[0];
function buildMenu() {
  const add = (to, text, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'wd-menu-i'; b.textContent = text; if (i === cur) b.setAttribute('aria-current', 'true'); b.addEventListener('click', () => { closeMenu(); show(i); }); to.append(b); };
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
  const r = rooms[cur], a = rooms[side(-1)], b = rooms[side(1)];
  root.classList.toggle('wd-solo', r.loc.rooms.length < 2); buildMenu(); buildFly(); setLight();
  $('b', prevBtn).textContent = `Enter ${a.name}`; prevBtn.setAttribute('aria-label', `Go to the ${a.name.toLowerCase()}`);
  $('b', nextBtn).textContent = `Enter ${b.name}`; nextBtn.setAttribute('aria-label', `Go to the ${b.name.toLowerCase()}`);
  where.textContent = `${r.loc.name}, ${r.loc.place}: ${r.name}`; root.style.setProperty('--arrow-y', `${r.arrows || 50}%`);
}
function show(i, dir) {
  i = wrap(i); if (i === cur && rooms[cur].el.classList.contains('on')) return;
  closeCard(); const from = rooms[cur], to = rooms[i]; if (dir == null) dir = i > cur ? 1 : -1;
  if (D3) return go3d(from, to, i, dir);
  cur = i;
  warm(to); paint(to); load(to).then(() => load(rooms[wrap(i + 1)])); load(rooms[wrap(i - 1)]);
  to.c.x = to.focus[0] / 100; to.c.y = to.focus[1] / 100; place(to);
  from.el.classList.remove('on'); from.el.inert = true; to.el.classList.add('on'); to.el.inert = !entered; screens(from, false); screens(to, entered); board(from, false); board(to, entered);
  if (!reduced && from !== to) {
    // the old room smears away in the direction of travel; the new one arrives from the other side
    const o = { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' };
    from.el.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: `translateX(${-dir * 5}%) scale(1.03)`, filter: 'blur(22px)' }], { ...o, duration: 700 });
    to.el.animate([{ opacity: 0, transform: `translateX(${dir * 5}%) scale(1.03)`, filter: 'blur(22px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], o);
  } else { from.el.getAnimations().forEach(a => a.cancel()); to.el.getAnimations().forEach(a => a.cancel()); }
  label(); if (entered) history.replaceState(null, '', '#' + to.id);
}
let going = 0;
async function go3d(from, to, i, dir) { // the room you are in stays up until the next one is ready to walk into
  const id = ++going; from.el.inert = true; root.classList.add('wd-loading'); $('[data-wait]').textContent = `${to.loc === from.loc ? 'Entering' : 'Travelling to'} ${to.loc === from.loc ? to.name : to.loc.place === 'In the air' ? to.loc.name : to.loc.place}`; const slowly = setTimeout(() => id === going && root.classList.add('wd-slow'), 350);
  await load(to); if (id !== going) return; clearTimeout(slowly); if (!to.ready) { root.classList.remove('wd-loading', 'wd-slow'); from.el.inert = false; return; }
  from.el.classList.remove('on'); walk(false); await world.show(to, dir); cur = i; to.el.classList.add('on'); to.el.inert = !entered; root.classList.remove('wd-loading', 'wd-slow'); warm(to); label(); world.play(entered); if (entered) history.replaceState(null, '', '#' + to.id);
  setTimeout(() => { if (id === going) load(rooms[side(1)]).then(() => id === going && !coarse && load(rooms[side(-1)])); }, 1500);
}
prevBtn.addEventListener('click', () => show(side(-1), -1)); nextBtn.addEventListener('click', () => show(side(1), 1));

/* ---------- Explore: the list of rooms, over the blurred room */
function openMenu() { closeCard(); world?.rig.s.keys.clear(); root.classList.add('wd-exploring'); explore.setAttribute('aria-expanded', 'true'); menu.inert = false; places.inert = false; rooms[cur].el.inert = true; }
function closeMenu(refocus) { if (!root.classList.contains('wd-exploring')) return; root.classList.remove('wd-exploring'); explore.setAttribute('aria-expanded', 'false'); menu.inert = true; places.inert = true; rooms[cur].el.inert = false; if (refocus) explore.focus({ preventScroll: true }); }
explore.addEventListener('click', () => (root.classList.contains('wd-exploring') ? closeMenu() : openMenu()));
shade.addEventListener('click', () => closeMenu());

/* ---------- the cinema: a screen's video, full screen, with sound and controls. It picks up where the screen had got to,
   and hands the time back when it closes. */
const cinema = $('[data-cinema]'), cinemaV = $('[data-cinema-video]'); let cinemaOf = null;
function openCinema(t) {
  closeCard(); cinemaOf = t; t.v.pause(); board(rooms[cur], false); cinemaV.src = `../video/${t.video}`; cinemaV.poster = `../video/${t.poster}`;
  const at = t.v.currentTime || 0; cinemaV.addEventListener('loadedmetadata', () => { try { cinemaV.currentTime = at; } catch {} }, { once: true });
  cinema.hidden = false; cinema.getBoundingClientRect(); root.classList.add('wd-watching'); world?.pause(true); world?.play(false); cinemaV.play().catch(() => {}); $('[data-cinema-close]').focus({ preventScroll: true });
}
function closeCinema() {
  if (!cinemaOf) return; const t = cinemaOf; cinemaOf = null; world?.pause(false); if (D3) world?.play(true); root.classList.remove('wd-watching'); cinemaV.pause();
  try { if (t.v.getAttribute('src')) t.v.currentTime = cinemaV.currentTime; } catch {}
  cinemaV.removeAttribute('src'); cinemaV.load(); cinema.hidden = true; if (rooms[cur].tvs.includes(t)) screens(rooms[cur], true); board(rooms[cur], true); t.b.focus({ preventScroll: true });
}
$('[data-cinema-close]').addEventListener('click', closeCinema);
cinema.addEventListener('click', e => { if (e.target === cinema) closeCinema(); });

/* ---------- games: a marker with `game` opens a table to play at (see games.js, which is only fetched when first needed) */
function openGame(name, from) {
  closeCard(); root.classList.add('wd-gaming'); screens(rooms[cur], false);
  import('./games.js').then(m => m.open(name, () => { root.classList.remove('wd-gaming'); screens(rooms[cur], entered); from?.focus({ preventScroll: true }); }));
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
stage.addEventListener('pointerover', e => { const b = e.target.closest('.wd-dot'); const t = b && rooms[cur].things[+b.dataset.thing]; if (t?.model) ballJs().then(m => m.warmModel(`../models/${t.model[0]}`)); });
async function openCard(t, btn) {
  const [label_, href] = t.link || [], id = ++asked, dim = t.photo ? await sizeOf(t.photo[0]) : null; if (id !== asked) return;
  const tall = dim && dim[1] > dim[0] * 1.05;
  if (unmount) endShow(true);
  $('[data-card-body]', card).innerHTML = (dim ? `<figure class="wd-card-ph" style="aspect-ratio:${dim[0]} / ${dim[1]}"><img src="../photos/${t.photo[0]}" alt="${esc(t.photo[1])}" width="${dim[0]}" height="${dim[1]}"></figure>` : '')
    + `<div class="wd-card-head"><p class="mono wd-card-k">${esc(t.k)}</p><h2 class="wd-card-t" id="wd-card-t">${esc(t.t)}</h2>${t.stat ? `<p class="wd-card-stat"><b>${esc(t.stat[0])}</b><span class="mono">${esc(t.stat[1])}</span></p>` : ''}</div>`
    + `<div class="wd-card-foot"><p class="wd-card-p">${esc(t.p)}</p>${href ? `<a class="btn" href="${out(href)}"><span>${esc(label_)}</span><i aria-hidden="true">→</i></a>` : ''}</div>`;
  card.classList.toggle('tall', !!tall); card.classList.toggle('wide', !!dim && !tall); card.scrollTop = 0;
  $$('.wd-dot.open, .wd-panel.open').forEach(d => d.classList.remove('open')); btn.classList.add('open'); opener = btn;
  card.hidden = false; card.getBoundingClientRect(); root.classList.add('wd-carded'); card.focus({ preventScroll: true });
  card.classList.toggle('modelled', !!t.model); if (D3) { const j = rooms[cur].things.indexOf(t); world.focus(j < 0 ? null : j); world.dim(t.model ? .35 : 0); }
  if (t.model) {
    const box = $('[data-model]', stand); box.setAttribute('aria-label', t.model[1]); stand.hidden = false; stand.getBoundingClientRect(); root.classList.add('wd-showing');
    ballJs().then(m => m.mountModel(box, `../models/${t.model[0]}`, reduced)).then(u => { if (id === asked) unmount = u; else u(); }).catch(() => box.classList.add('failed'));
  }
}
function closeCard(refocus) {
  asked++;
  if (!root.classList.contains('wd-carded')) return; world?.focus(null); world?.dim(0); root.classList.remove('wd-carded'); $$('.wd-dot.open, .wd-panel.open').forEach(d => d.classList.remove('open'));
  endShow(); setTimeout(() => { if (!root.classList.contains('wd-carded')) card.hidden = true; }, reduced ? 0 : 500);
  if (refocus && opener) opener.focus({ preventScroll: true }); opener = null;
}
stage.addEventListener('click', e => {
  const sb = e.target.closest('.wd-screen'); if (sb) return openCinema(rooms[cur].tvs[+sb.dataset.screen]);
  if (D3) { const k = e.target.closest('.wd-key'); if (k) return k.dataset.screen ? openCinema(rooms[cur].tvs[+k.dataset.screen]) : openAdvert(+k.dataset.panel); }
  const pb = e.target.closest('.wd-panel'); if (pb) { // a screen on the board: its advert opens as a card, or plays if it is a film
    const w = rooms[cur].wall, a = w.ads[w.panels[+pb.dataset.panel].shows];
    if (a.video) return openCinema({ v: document.createElement('video'), b: pb, video: a.video, poster: a.poster });
    if (pb.classList.contains('open')) return closeCard(true);
    return openCard({ k: a.k || '', t: a.t || '', p: a.p || '', link: a.link, photo: a.img ? [a.img, a.t || 'Advert'] : null }, pb); }
  const b = e.target.closest('.wd-dot'); if (!b) return; const t = rooms[cur].things[+b.dataset.thing];
  if (t.spotify) return music.hidden ? openMusic(t.spotify) : closeMusic();
  if (t.game) return openGame(t.game, b);
  if (b.classList.contains('open')) return closeCard(true); openCard(t, b);
});
$('[data-card-close]', card).addEventListener('click', () => closeCard(true));

addEventListener('keydown', e => {
  if (!entered || e.metaKey || e.ctrlKey || e.altKey) return;
  if (root.classList.contains('wd-gaming')) return;
  if (cinemaOf) { if (e.key === 'Escape') closeCinema(); return; }
  if (world?.rig.s.walk && !root.classList.contains('wd-exploring')) { const k = STEPS[e.key.toLowerCase()]; if (k) { e.preventDefault(); closeCard(); world.rig.s.keys.add(k); return; } if (e.key === 'Escape' && !root.classList.contains('wd-carded')) return walk(false); }
  if (e.key === 'Escape') { if (root.classList.contains('wd-exploring')) closeMenu(true); else closeCard(true); } else if (root.classList.contains('wd-exploring')) return; else if (e.key === 'ArrowLeft') show(side(-1), -1); else if (e.key === 'ArrowRight') show(side(1), 1);;
});

/* ---------- the way in: the page opens straight into the first room, which comes up out of the dark once its picture has loaded */
function go() {
  if (entered) return; entered = true; root.classList.add('wd-in');
  rooms[cur].el.inert = false; history.replaceState(null, '', '#' + rooms[cur].id); screens(rooms[cur], true); board(rooms[cur], true);
  if (D3) { world.play(true); setTimeout(() => { if (!going) load(rooms[side(1)]); }, 2500); return; }
  load(rooms[wrap(cur + 1)]); load(rooms[wrap(cur - 1)]);
}

fit();
{ // start in the room the address names (#casino), or in the place it names (/miami), or at the beginning
  const byRoom = rooms.findIndex(r => r.id === location.hash.slice(1)), byPlace = rooms.findIndex(r => r.loc.id === location.pathname.split('/').filter(Boolean).pop());
  const start = byRoom >= 0 ? byRoom : Math.max(0, byPlace); cur = start; const r = rooms[start];
  r.el.classList.add('on'); label(); warm(r); if (D3) { root.classList.add('wd-loading', 'wd-first'); $('[data-wait]').textContent = `Entering ${r.loc.name.toLowerCase()}`; }
  setLight(); settled = true; load(r).then(() => D3 && world.show(r, 1, true)).then(() => { root.classList.remove('wd-loading'); go(); if (params.get('game')) openGame(params.get('game')); }); }   // ?game=blackjack opens a table straight away, for testing
