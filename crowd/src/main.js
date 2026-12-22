import './style.css';
import { Crowd, calm, phone } from './crowd.js';
import { scenes, MOODS } from './scenes.js';
import { sound } from './sound.js';
import { poster } from './poster.js';
import { LOVES, TYPES, HAVE, play, asText, wordFor } from './brief.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fmt = n => n.toLocaleString('en-GB'), root = document.documentElement;
const EMAIL = 'matt17king@gmail.com', SITE = 'https://www.bymattking.com/';

/* ---------- words that repeat ---------- */
const STATS = [['3M+', 'FIFA+ fans brought onto DAZN'], ['+600%', 'reach at The Couture Club, with Phil Foden and Molly-Mae Hague'], ['+450%', 'fan engagement at Crewe Alexandra'], ['+400%', 'channel growth at American Golf, with Niall Horan and Judy Murray'], ['+41%', 'online sales at The Couture Club'], ['8', 'football rights portfolios led at DAZN'], ['7', 'market zones running on one plan']];
const POSTS = [
  ['porsche-business-card-sequel', 'porsche-decade-or-two-william-classroom.jpg', '21 December', 'A boy in a 2004 Porsche ad said "see you in twenty years". Porsche just kept the appointment.'],
  ['clash-royale-sir-loyalty-title', 'clash-royale-sir-king-sword.jpg', '20 December', 'Five people have played Clash Royale every day for ten years. The game just knighted them.'],
  ['barcelona-own-brand-shirts-africa', 'barcelona-own-brand-shirt-unreleased.jpg', '19 December', "Barcelona made 140,000 shirts nobody was meant to see. Now they're selling them for €20."],
  ['ikea-storage-jacket', 'ikea-storage-jacket-campaign.jpg', '18 December', "IKEA made a coat you can hang your clothes in. It's really an ad for wardrobes."],
  ['agent00-nba-cup-courtside-stream', 'agent00-nba-cup.jpg', '14 December', 'The NBA gave a streamer the best seat in the house'],
  ['drive-to-survive', 'f1-miami.jpg', '18 November', 'What Drive to Survive got right'],
];
const ROUTES = { podcast: ['A podcast', 'Podcast invite'], talk: ['A talk', 'Speaking enquiry'], panel: ['A panel', 'Panel invite'], brand: ['A collaboration', 'Brand collaboration'], press: ['A press quote', 'Press comment'], hello: ['Just hello', 'Hello'] };
const DOOR_SAY = { music: 'They came for the artist. Some of them will stay for the match.', fashion: 'They came for the fits in the tunnel.', creators: 'They came because someone they watch every day did.', gaming: 'They already knew the players. They had been playing as them for years.', film: 'They met the people first and the sport second.', food: 'They came to eat, and then there was a match on.' };
const chips = (name, o, first) => Object.entries(o).map(([k, v], i) => `<label><input type="radio" name="${name}" value="${k}"${i === first ? ' checked' : ''}><span>${Array.isArray(v) ? v[0] : v}</span></label>`).join('');
$('[data-chips=type]').innerHTML = chips('type', TYPES, 0); $('[data-chips=love]').innerHTML = chips('love', LOVES, 0); $('[data-chips=have]').innerHTML = chips('have', HAVE, 0); $('[data-chips=route]').innerHTML = chips('route', ROUTES, -1);
$('.stats').innerHTML = STATS.map(([n, t]) => `<li><button type="button"><b>${n}</b><span>${t}</span></button></li>`).join('');
$('.posts').innerHTML = POSTS.map(([s, img, d, t]) => `<li><a href="${SITE}writing/${s}/"><img src="./photos/${img}" alt="" loading="lazy" width="640" height="480"><strong>${esc(t)}</strong><time>${d}</time></a></li>`).join('');
$('.doors').innerHTML = Object.entries(LOVES).map(([k, v]) => `<button class="btn act" type="button" data-door="${k}" aria-pressed="false">${v}</button>`).join('');

/* ---------- the crowd ---------- */
const q = +new URLSearchParams(location.search).get('n'), N = q || (phone ? 3400 : 6500);
let C = null, S = {}, cur = null, curId = '', pins = [], statI = 0;
const ui = {
  prog() { const r = $(`#${curId}`).getBoundingClientRect(); return Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight))); },
  stage(on) { $('#tifo').classList.toggle('out', on); },
  mood(k, now) { mood(k, now); }, line(n) { root.dataset.line = n; },
  risen() { delete root.dataset.line; root.classList.remove('intro'); },
  STATS, stat: () => statI, route: () => $('[name=route]:checked')?.value, tifo: () => $('#tText').value.toUpperCase(),
  found(n, m) { with_('dormant', n); const all = n > m * .97, h = all ? 'It was never empty.' : 'This ground looks empty.'; if ($('#dormant h2').textContent !== h) $('#dormant h2').textContent = h; put('#found', n); $('#foundOf').textContent = n > m * .97 ? 'people, and they were here all along' : `of ${fmt(m)} found`; },
  inside(n, m) { with_('door', n); put('#inside', n); $('#insideOf').textContent = `in the ground, ${fmt(m - n)} still outside`; },
  cast(a, b, m, k) { with_('cast', b); put('#saw', a); put('#joined', b); if (k === 'influencer') $('#castSay').textContent = 'Everyone noticed. Hardly anyone moved. That was the menswear at The Couture Club when influencers posted it.'; if (k === 'idol') $('#castSay').textContent = 'Same shirt. This is what happened when footballers wore it: the menswear sold out. An influencer is someone you watch. An idol is someone you want to be.'; if (k === '') $('#castSay').textContent = 'I learned this at The Couture Club, where influencers sold the womenswear and the menswear sat still.'; },
  pins(at) { setPins(at && at.map((p, i) => [p, `<span class="tag">${(innerWidth < 820 ? ['Eala', 'Djokovic', 'Serena'] : ['Alex Eala', 'Novak Djokovic', 'Serena Williams'])[i]}</span>`, 'mid'])); },
  stars(at) { setPins(at && at.map((p, i) => [p, `<span class="tag">${['Influencer', 'Idol'][i]}</span>`, 'mid'])); },
  doors(at) { setPins(at && at.map(([k, x, y, z]) => [[x, y, z], innerWidth < 820 || innerWidth < innerHeight ? '' : `<button class="btn act" type="button" tabindex="-1" data-door="${k}" aria-pressed="false">${LOVES[k]}</button>`, 'mid'])); $$('[data-door]').forEach(b => b.setAttribute('aria-pressed', 'false')); if (at) $('#doorSay').textContent = "The front door is open. That's everyone who was coming anyway."; },
  briefShape() { briefShape(true); },
};
// everyone you've brought along so far, whichever way you did it
const crowdOf = {}; let along = 0; function with_(k, n) { if (n <= (crowdOf[k] || 0)) return; crowdOf[k] = n; along = Object.values(crowdOf).reduce((a, b) => a + b, 0); $('#along').hidden = false; $('#along b').textContent = fmt(along); $('#alongSay').textContent = `${fmt(along)} of them came with you.`; }
const last = {}; function put(s, n) { if (last[s] !== n) { last[s] = n; $(s).textContent = fmt(n); } }
function setPins(list) { const box = $('#pins'); box.innerHTML = ''; pins = (list || []).filter(p => p[1]).map(([at, html, how]) => { box.insertAdjacentHTML('beforeend', html); return { at, how, el: box.lastElementChild }; }); }
function drawPins() { for (const p of pins) { const [x, y] = C.screen(...p.at), w = p.w ||= p.el.offsetWidth, h = p.h ||= p.el.offsetHeight; const px = p.how === 'bar' ? x : Math.max(8, Math.min(C.w - w - 8, x - w / 2)); p.el.style.transform = `translate(${px.toFixed(1)}px,${(y - h - 2).toFixed(1)}px)`; } }

function mood(k, now) { const m = MOODS[k]; root.style.setProperty('--fg', m.fg); root.style.setProperty('--bg', m.bg); root.dataset.dark = m.dark ? 1 : 0; $('meta[name=theme-color]').content = m.bg; C?.mood({ ...m, ...(cur?.sun ? { sun: cur.sun } : {}), ...(cur?.tint ? { tint: cur.tint } : {}) }, now); }
function enter(id, first) {
  if (id === curId) return; if (cur) { cur.on = false; cur.leave?.(); } curId = id; cur = S[id]; if (!cur) return; cur.on = true; root.dataset.now = id; C.path = null; C.lean = 0; sound.level(.12);
  if (id === 'door') $$('.doors [data-door]').forEach(b => b.setAttribute('aria-pressed', S.door.ask.includes(b.dataset.door)));
  mood(cur.mood, first); cur.enter(first); $$('header nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + ({ eala: 'dormant', door: 'dormant', cast: 'dormant', company: 'record' }[id] || id)));
}
const secs = $$('section[data-scene]');
function spot() {
  const mid = innerHeight * .55; let hit = secs[0]; for (const s of secs) if (s.getBoundingClientRect().top <= mid) hit = s;
  const r = $('#record').getBoundingClientRect(), t = -r.top / (r.height - innerHeight), i = Math.max(0, Math.min(STATS.length - 1, Math.floor(t * STATS.length)));
  if (i !== statI || !$('.stats [aria-current]')) { statI = i; $$('.stats button').forEach((b, k) => b.setAttribute('aria-current', k === i)); }
  return hit.dataset.scene;
}
$$('.stats button').forEach((b, i) => b.onclick = () => { const s = $('#record'); scrollTo({ top: s.offsetTop + (s.offsetHeight - innerHeight) * (i + .5) / STATS.length }); });

/* ---------- things you can do ---------- */
$('#wakeAll').onclick = () => S.dormant?.all?.();
document.addEventListener('click', e => {
  const d = e.target.closest('[data-door]'); if (d && S.door) { const k = d.dataset.door; if (S.door.on) S.door.go(k); else S.door.ask.push(k); $$(`[data-door=${k}]`).forEach(b => b.setAttribute('aria-pressed', 'true')); $('#doorSay').textContent = S.door.all() ? 'Same sport, same match. All you changed was the way in.' : DOOR_SAY[k]; }
  const c = e.target.closest('[data-cast]'); if (c && S.cast) S.cast.send(c.dataset.cast);
  if (C && !e.target.closest('a,button,input,textarea,label,dialog,#play')) { const g = C.toGround(e.clientX, e.clientY); if (g) C.wave(g[0], g[1], C.D * .75); }
});
const point = e => { if (!C) return; C.pointer = [e.clientX, e.clientY]; C.lastMove = C.t; };
addEventListener('pointermove', e => { if (e.pointerType !== 'touch' || curId === 'dormant') point(e); }, { passive: true }); addEventListener('pointerdown', point, { passive: true });
document.addEventListener('pointerleave', () => { if (C) C.lastMove = -99; });

/* the brief */
const F = $('#briefForm'), steps = [...F.querySelectorAll('[data-step]')]; let step = 0, made = false, shape = '';
const answers = () => Object.fromEntries(new FormData(F));
function briefShape(force) {
  if (curId !== 'brief' || !ui.spell) return; const a = answers(), nm = a.name.trim().toUpperCase();
  const want = made ? ['t', nm || 'GO ON THEN'] : step === 0 ? ['t', nm || 'YOU'] : step === 1 ? ['t', a.who === 'new' ? 'NEW FANS' : 'YOUR FANS'] : step === 2 ? ['i', a.love] : ['t', wordFor(a.have)];
  if (!force && shape === want.join()) return; shape = want.join(); want[0] === 'i' ? ui.sign(want[1]) : ui.spell(want[1], { box: { w: 112, h: 70 } });
}
function showStep(i, focus) { step = i; steps.forEach((s, k) => s.hidden = k !== i); $('#prog').textContent = `Question ${i + 1} of ${steps.length}`; $('#bBack').hidden = !i; $('#bNext').textContent = i === steps.length - 1 ? 'Give me the play' : 'Next'; if (focus) (steps[i].querySelector('input:checked') || steps[i].querySelector('input')).focus({ preventScroll: true }); briefShape(); }
let typing; F.addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(() => briefShape(), 260); });
F.onsubmit = e => { e.preventDefault(); if (step < steps.length - 1) return showStep(step + 1, true);
  const a = answers(), p = play(a), el = $('#play'); made = true; F.hidden = true; el.hidden = false;
  el.innerHTML = `<h3>${esc(p.title)}</h3><dl class="big"><dt>${p.rows[0][0]}</dt><dd>${p.idea}</dd><dd>${p.rows[0][1]}</dd></dl><dl>${p.rows.slice(1).map(([h, t]) => `<div><dt>${h}</dt><dd>${t}</dd></div>`).join('')}<div><dt>Somebody who has done it</dt><dd><a href="${p.proof[1]}">${p.proof[0]}</a></dd></div></dl><p class="acts"><button class="btn act" type="button" id="pCopy">Copy the play</button><a class="btn" href="#book" id="pSend">Send it to Matt</a><button class="btn" type="button" id="pPoster">Make it a poster</button><button class="btn" type="button" id="pAgain">Try another door</button></p>`;
  $('#pCopy').onclick = e => copy(asText(p, a), e.currentTarget); $('#pAgain').onclick = () => { made = false; el.hidden = true; F.hidden = false; showStep(2, true); top(); };
  $('#pPoster').onclick = () => { if (!C) return; C.draw(); const wide = innerWidth >= 820 && innerWidth > innerHeight; keep(poster(C.canvas, { crop: wide ? [.42, .1, 1, .95] : [0, .08, 1, .5], bg: '#A6DDD3', fg: '#0C1C1B', art: .42, title: p.title, lines: [[p.idea, 58, 750, 34], [p.rows[0][1], 38, 500, 14], [`Who carries it: ${p.rows[1][1]}`, 32, 500, 18]], foot: 'Made with Matt King. bymattking.com' })); };
  $('#pSend').onclick = () => { $('[name=route][value=brand]').checked = true; $('#kMsg').value = asText(p, a); mail(); };
  shape = ['t', a.name.trim().toUpperCase() || 'GO ON THEN'].join(); if (ui.launch) ui.launch(a.love, a.name.trim().toUpperCase() || 'GO ON THEN'); top(); el.focus({ preventScroll: true });
};
const top = () => scrollTo({ top: $('#brief').offsetTop + (innerWidth < 820 ? innerHeight * .12 : 0) });
$('#bBack').onclick = () => showStep(step - 1, true); showStep(0);
async function copy(t, b) { const was = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch { b.textContent = "Couldn't copy"; } setTimeout(() => b.textContent = was, 1800); }

/* the stand */
$('#tifoForm').onsubmit = e => { e.preventDefault(); S.tifo?.hold(ui.tifo()); };
let holding; $('#tText').oninput = () => { clearTimeout(holding); holding = setTimeout(() => S.tifo?.hold(ui.tifo()), 350); };
let shotURL; async function keep(made) { const b = await made; if (!b) return; if (shotURL) URL.revokeObjectURL(shotURL); shotURL = URL.createObjectURL(b); $('#shot img').src = shotURL; $('#shotSave').href = shotURL; $('#shot').showModal(); }
$('#tShot').onclick = () => { if (!C) return; C.draw(); const wide = innerWidth > innerHeight, n = along; keep(poster(C.canvas, { crop: wide ? [0, .08, 1, .8] : [0, .1, 1, .72], bg: '#050F0E', fg: '#EDF3F0', art: wide ? .62 : .7, w: wide ? 1800 : 1440, h: wide ? 1400 : 1800, title: 'The stand was mine.', lines: n ? [[`${fmt(n)} people came with me.`, 44, 600, 22]] : [], foot: 'bymattking.com' })); };
$('#shotClose').onclick = () => $('#shot').close();

/* sound, only if you ask for it */
$('#sound').onclick = e => { const on = sound.toggle(); e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.textContent = on ? 'Sound on' : 'Sound off'; if (on) sound.roar(.6, 2); };
addEventListener('pointerdown', () => curId === 'hello' && S?.hello.skip?.()); addEventListener('keydown', () => curId === 'hello' && S?.hello.skip?.());
/* turn the planet */
let grab = null; addEventListener('pointerdown', e => { if (curId === 'book' && C && !e.target.closest('.words,header')) { grab = [e.clientX, e.clientY]; C.held = true; } }); addEventListener('pointermove', e => { if (!grab) return; const dx = e.clientX - grab[0], dy = e.clientY - grab[1]; grab = [e.clientX, e.clientY]; C.spin[1] += dx * .006; C.spin[0] = Math.max(-1.2, Math.min(1.2, C.spin[0] + dy * .004)); C.spinV = [Math.max(-2, Math.min(2, dy * .1)), Math.max(-3, Math.min(3, dx * .22))]; }, { passive: true }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { grab = null; if (C) C.held = false; });
/* walk with the keyboard */
const keys = new Set(); addEventListener('keydown', e => { if (!/^(input|textarea)$/i.test(e.target.tagName) && /^[wasd]$/i.test(e.key)) keys.add(e.key.toLowerCase()); }); addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
const walk = () => { if (!keys.size || curId !== 'dormant') return; const x = keys.has('d') - keys.has('a'), y = keys.has('s') - keys.has('w'), [px, py] = C.screen(C.x[0], 0, C.z[0]); C.pointer = [px + x * innerWidth * .3, py + y * innerHeight * .22]; C.lastMove = C.t; };

/* get in touch */
function letter() { const r = ui.route(), n = $('#kName').value.trim(), m = $('#kMsg').value.trim(); return { subject: `${r ? ROUTES[r][1] : 'Hello'}${n ? ` from ${n}` : ''}`, body: `Hi Matt,\n\n${m || 'I want to reach...'}\n\n${n}` }; }
function mail() { const l = letter(); $('#kSend').href = `mailto:${EMAIL}?subject=${encodeURIComponent(l.subject)}&body=${encodeURIComponent(l.body)}`; }
$('#bookForm').addEventListener('input', e => { mail(); if (e.target.name === 'route' && curId === 'book') S.book.show(); });
$('#bookForm').onsubmit = e => e.preventDefault();
$('#kCopy').onclick = e => { const l = letter(); copy(`To: ${EMAIL}\nSubject: ${l.subject}\n\n${l.body}`, e.currentTarget); }; mail();

/* ---------- go ---------- */
async function start() {
  try { await Promise.race([document.fonts.load('900 100px "Mona Sans Variable"', 'MATT KING'), new Promise(r => setTimeout(r, 2500))]); } catch {}
  try { const mid = await import('./sculpt-mid.js'); C = new Crowd($('#crowd'), N); C.fig.add(1, mid); } catch (e) { console.warn('No WebGL, showing the words on their own', e); root.classList.remove('js', 'intro'); $('#crowd').remove(); $$('.stage button[data-cast],.doors,#wakeAll,#tifo,.count').forEach(x => x.remove()); return; }
  S = scenes(C, ui); if (location.hash) document.querySelector(CSS.supports('selector(' + location.hash + ')') ? location.hash : 'x-none')?.scrollIntoView({ behavior: 'instant' });
  clearTimeout(window.introEnds); if (spot() !== 'hello') ui.risen(); enter(spot(), true);
  let then = performance.now(), slow = 0, frames = 0, w = innerWidth, h = innerHeight, youSeen = 0;
  const you = $('#you');
  const frame = now => {
    const raw = (now - then) / 1000, dt = Math.min(.05, raw); then = now; enter(spot()); C.scroll = ui.prog(); walk(); cur.tick?.(dt); S.sweep(dt); C.step(dt); C.draw(); drawPins();
    const [x, y] = C.screen(C.x[0], C.size[0] * (curId === 'hello' ? 2.04 : 2.12), C.z[0]); youSeen += dt; you.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; you.style.opacity = (curId === 'hello' && !root.classList.contains('intro') || curId === 'dormant' && S.dormant.found < 60) ? 1 : 0;
    if (raw < .25 && ++frames > 40) { slow = slow * .95 + raw * .05; if (slow > .03 && frames > 160) { C.slower(); frames = 40; } }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame); root.classList.add('ready'); import('./sculpt-near.js').then(m => C.fig.add(0, m)).catch(() => {});
  addEventListener('resize', () => { C.resize(); if (innerWidth !== w || Math.abs(innerHeight - h) > 140) { w = innerWidth; h = innerHeight; const id = curId; curId = ''; if (cur) { cur.on = false; cur.leave?.(); cur = null; } enter(id); } });
  window.__crowd = { C, S, ui, get id() { return curId; } };
}
start();
