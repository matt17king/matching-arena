// The home page: one line, from the pitch to everything round it. The line itself is in line.js; this file says what it
// should be at each point of the page, and brings the words in and out with it.
import { $, $$, clamp, esc, day, reduced, sstep, LIVE } from './base.js'; import './home.css'; import { createLine } from './line.js'; import { WORKED_WITH } from '../content.js'; import POSTS from './posts.json';
const A = document.documentElement.dataset.assets || '../';
$('.logos').innerHTML = WORKED_WITH.map(([n, f]) => `<li role="img" aria-label="${esc(n)}" style="--m:url(${new URL(A + 'logos/' + f, document.baseURI)})"></li>`).join('');
const url = p => p.here ? `./writing/${p.slug}/index.html` : `${LIVE}writing/${p.slug}/`;
$('.latest').innerHTML = POSTS.slice(0, 5).map((p, i) => `<a href="${url(p)}"${i ? '' : ' class="first"'}><figure${i ? '' : ' data-frame'}><img src="${A}photos/${p.img}" alt="${esc(p.alt)}" loading="lazy" decoding="async"></figure><div><p class="small">${p.topic}, ${day(p.date)}</p><h3>${esc(p.h)}</h3></div></a>`).join('');
const secs = $$('main>section'), tabs = $('.tabs'), side = $('#side-door'), sideSteps = $$('[data-at]', side);
tabs.innerHTML = sideSteps.map(s => `<button type="button">${$('.huge', s).textContent.replace('.', '')}</button>`).join('');
const top = el => el.getBoundingClientRect().top + scrollY, spots = s => { const n = $$('[data-at]', s).length, h = s.offsetHeight - innerHeight; return { n, h, at: i => top(s) + h * (i + .5) / n }; };
$$('button', tabs).forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: spots(side).at(i), behavior: reduced ? 'auto' : 'smooth' })));

const line = createLine($('.line'), H => { // the keyframes: what the line is, on what ground, and between which two scroll positions it changes
  const out = []; for (const s of secs) { const y = top(s), gr = s.dataset.ground, st = $$('article[data-shape]', s);
    if (st.length) { const { h, n } = spots(s); st.forEach((a, i) => { const mid = y + h * i / n; out.push({ shape: a.dataset.shape, ground: gr, fill: +a.dataset.fill || 0, a: i ? mid - H * .26 : y - H * .8, b: i ? mid + H * .26 : y }); }); }
    else if (s.id === 'start') out.push({ shape: 'hero', ground: gr, a: -1, b: 0 });
    else out.push({ shape: s.dataset.shape, ground: gr, a: y - H * (s.classList.contains('flow') ? 1 : .85), b: y - (s.classList.contains('flow') ? H * .5 : 0), ball: s.id === 'idea' ? pass(s) : null }); }
  return out; });
// on the pitch the ball is played about, side to side, then straight out over the touchline: that is the whole argument
function pass(s) { const pts = [[0, 0], [-.62, .3], [-.3, -.38], [.24, .1], [.7, -.34], [.5, .3], [.06, -.2], [0, .05], [.1, 1.5]]; return (ball, p, local, cam, t) => { if (p < 1) return; const L = (s.offsetHeight - innerHeight) * .93, k = clamp(local / L) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)), f = sstep(0, 1, k - i), a = pts[i], b = pts[i + 1], q = cam('pitch', t)(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0); ball[0] = q[0]; ball[1] = q[1]; }; }

const me = $('.me'); let q = 0;
function words() { q = 0; const H = innerHeight;
  const hy = clamp(scrollY / H); if (!reduced) { me.style.transform = `translate3d(0,${(hy * 38).toFixed(1)}%,0) scale(${(1 - hy * .12).toFixed(3)})`; $('.hero .tx').style.opacity = clamp(1.25 - hy * 2.2); }
  for (const s of $$('.sc[style]')) { const its = $$('[data-at]', s), n = its.length, y = -s.getBoundingClientRect().top, h = s.offsetHeight - H, w = h / n; if (y < -H || y > h + H) continue;
    its.forEach((el, i) => { const a = i * w, b = a + w, e = Math.min(H * .2, w * .3), inn = i ? sstep(a - e * .1, a + e, y) : sstep(-H * .3, 0, y), out = i < n - 1 ? 1 - sstep(b - e, b - e * .1, y) : 1 - sstep(h + H * .08, h + H * .5, y), o = inn * out; el.style.opacity = o.toFixed(3); el.style.transform = reduced ? '' : `translate3d(0,${((1 - inn) * 46 - (1 - out) * 46).toFixed(1)}px,0)`; el.inert = o < .4; }); }
  const { h, n } = spots(side), yy = scrollY - top(side), cur = clamp(Math.floor(yy / h * n), 0, n - 1); $$('button', tabs).forEach((b, i) => { b.setAttribute('aria-current', i === cur); b.style.setProperty('--p', clamp(yy / h * n - i)); });
}
const go = () => { if (!q) q = requestAnimationFrame(words); }; addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); words();
// the pictures and rows arrive as they come up the page
if (!reduced) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 }); $$('.hang figure,.latest a').forEach(el => { el.classList.add('wait'); io.observe(el); }); }
