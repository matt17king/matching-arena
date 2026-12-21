// Shared by the v2 pages: fonts, the header and the phone menu.
import '@fontsource-variable/inter-tight'; import '@fontsource-variable/inter-tight/wght-italic.css'; import '@fontsource-variable/geist';
import './base.css';
export const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const LIVE = 'https://www.bymattking.com/';   // pages v2 hasn't redrawn yet open on the live site
export const day = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
export const params = new URLSearchParams(location.search);
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('still');
const root = document.documentElement.dataset.root || './', here = document.documentElement.dataset.page;
const nav = [['Work', 'work'], ['Writing', 'writing'], ['Ideas', 'ideas'], ['Speaking', 'speaking'], ['About', 'about']].map(([t, k]) => [t, `${root}${k}/index.html`, k]);
const li = nav.map(([t, h, k]) => `<a href="${h}"${k && k === here ? ' aria-current="page"' : ''}>${t}</a>`).join('');
document.body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#main">Skip to the page</a><header class="hd"><a class="hd-name" href="${root}index.html">Matt King</a><nav aria-label="Pages">${li}</nav><a class="btn red" href="${root}book/index.html">Book Matt</a><button class="hd-menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span></span></button></header>
<div class="menu" id="menu" hidden><a href="${root}index.html">Home</a>${li}<a href="${root}press/index.html">Press</a><a href="https://world.bymattking.com/">The world</a><p><a href="https://linkedin.com/in/mattking17">LinkedIn</a><a href="https://instagram.com/mattking.17">Instagram</a></p></div>`);
const b = $('.hd-menu'), m = $('#menu'), set = o => { m.hidden = !o; b.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; };
b.addEventListener('click', () => set(m.hidden)); addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) { set(false); b.focus(); } });
