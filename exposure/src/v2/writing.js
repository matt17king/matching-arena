import { $, $$, esc, day, LIVE } from './base.js'; import './pages.css'; import POSTS from './posts.json';
const A = (document.documentElement.dataset.assets || '../../') + 'photos/', url = p => p.here ? `./${p.slug}/index.html` : `${LIVE}writing/${p.slug}/`, N = 11, lead = POSTS[0], l = $('[data-lead]');
l.href = url(lead); l.innerHTML = `<img src="${A}${lead.img}" alt="${esc(lead.alt)}" fetchpriority="high"><div><p>${lead.topic}, ${day(lead.date)}</p><h2 class="t2">${esc(lead.h)}</h2><span class="btn red">Read it <i aria-hidden="true">→</i></span></div>`;
let topic = 'All', q = '', n = N; const tops = ['All', 'Sport', 'Fashion', 'Culture', 'Brands'], chips = $('.chips');
chips.innerHTML = tops.map(t => `<button type="button" aria-pressed="${t === topic}">${t}</button>`).join('');
const more = $('[data-more]'), grid = $('.grid');
function draw() {
  const plain = topic === 'All' && !q, all = POSTS.filter(p => (!plain || p !== lead) && (topic === 'All' || p.topic === topic) && (!q || (p.h + ' ' + p.dek).toLowerCase().includes(q))), list = all.slice(0, n);
  grid.innerHTML = list.map((p, i) => `<a class="card${i % 11 < 2 ? ' big' : ''}" href="${url(p)}"><figure><img src="${A}${p.img}" alt="" loading="lazy" decoding="async"></figure><div><p class="small">${p.topic}, ${day(p.date)}</p><h3>${esc(p.h)}</h3></div></a>`).join('');
  $('.count').textContent = all.length ? `${all.length} ${all.length === 1 ? 'piece' : 'pieces'}${q ? ` for "${q}"` : ''}` : `Nothing on "${q}" yet. Try a brand, a club or a sport.`;
  more.hidden = all.length <= n; more.textContent = `Show ${Math.min(N + 1, all.length - n)} more`;
}
chips.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; topic = b.textContent; n = N; $$('button', chips).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
$('#q').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); n = N; draw(); });
more.addEventListener('click', () => { const at = n; n += N + 1; draw(); grid.children[at]?.focus(); }); draw();
