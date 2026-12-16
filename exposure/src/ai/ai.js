// The AI site. Calm, scroll-led motion: blocks rise in as you reach them, headlines arrive a word at a time, the
// statement lights up word by word while it is held on screen, and a few values follow the scroll (the reading line
// across the top, the opening portrait, the line under the four steps). Plus the night-shift log, the spreadsheet
// before-and-after, and the contact form.
import './ai.css';

const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
root.classList.add('js');

/* ---------- headlines: each word in its own slot, so it can rise into place */
$$('[data-w]').forEach(el => { let i = 0; const walk = n => [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment();
    c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) return f.append(' '); const o = document.createElement('span'); o.className = 'w'; const s = document.createElement('span'); s.textContent = t; s.style.setProperty('--i', i++); o.append(s); f.append(o); }); c.replaceWith(f); }
  else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c); }); el.setAttribute('aria-label', el.textContent.trim()); walk(el); });
/* ---------- arriving */
const arrive = $$('[data-rv], [data-w]');
if (reduced || !('IntersectionObserver' in window)) arrive.forEach(el => el.classList.add('on'));
else { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('on'); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  const rows = new Map(); arrive.forEach(el => { if (el.hasAttribute('data-rv') && !el.style.getPropertyValue('--d')) { const p = el.parentElement, n = rows.get(p) || 0; el.style.setProperty('--d', Math.min(n, 5) * 0.08 + 's'); rows.set(p, n + 1); } io.observe(el); }); }

/* ---------- the statement: words light up as the scene is scrolled through */
const say = $('[data-say]'); let sayWords = [];
if (say) { const t = $('.say-t', say); const walk = n => [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) return f.append(' '); const s = document.createElement('span'); s.className = 'sw'; s.textContent = w; f.append(s); }); c.replaceWith(f); } else if (c.nodeType === 1) walk(c); });
  walk(t); sayWords = $$('.sw', t); if (reduced) sayWords.forEach(w => w.classList.add('on')); }

/* ---------- things that follow the scroll */
const hd = $('.hd'), hero = $('.hero'), steps = $$('.steps'), mePic = $('.me-pic');
function onScroll() {
  const y = scrollY, H = innerHeight; hd.classList.toggle('solid', y > 30);
  root.style.setProperty('--read', clamp(y / Math.max(1, document.documentElement.scrollHeight - H)).toFixed(4));
  if (hero) hero.style.setProperty('--h', clamp(y / H).toFixed(3));
  if (say && !reduced) { const r = say.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - H)), n = Math.round(clamp(p * 1.25) * sayWords.length); sayWords.forEach((w, i) => w.classList.toggle('on', i < n)); }
  steps.forEach(s => { const r = s.getBoundingClientRect(); s.style.setProperty('--p', clamp((H * 0.85 - r.top) / (H * 0.5)).toFixed(3)); });
  if (mePic) { const r = mePic.getBoundingClientRect(); mePic.style.setProperty('--v', clamp((H - r.top) / (H + r.height)).toFixed(3)); }
}
let tick = false; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; onScroll(); }); } }, { passive: true }); addEventListener('resize', onScroll); onScroll();

/* ---------- agents at work: a running log of a night's work, each line lighting the agent who did it */
const ag = $('[data-agents]');
if (ag) {
  const cards = $$('[data-ag]', ag), log = $('[data-ag-log]', ag), you = $('[data-ag-you]', ag);
  const NIGHT = [[0, '02:10', 'Searching 41 sources'], [0, '02:14', 'Found 12 stories worth a look'], [1, '02:15', 'Checking the top 3 against their sources'], [1, '02:19', '2 confirmed, 1 marked as reported'], [2, '02:20', 'Drafting 640 words in your voice'], [3, '02:24', 'Cover image found, credit added'], [1, '02:26', 'Every number traced to a source'], [2, '02:27', 'Draft ready on a private link'], [-1, '07:42', 'Waiting for your approval'], [-1, '07:51', 'Approved. Published.']];
  if (reduced) { log.innerHTML = NIGHT.slice(-5).map(([, t, m]) => `<p><span>${t}</span>${m}</p>`).join(''); you.textContent = 'Approved'; }
  else { let i = 0, seen = false; new IntersectionObserver(es => (seen = es[0].isIntersecting), { threshold: 0.3 }).observe(ag);
    setInterval(() => { if (!seen || document.hidden) return; const [who, time, msg] = NIGHT[i]; if (i === 0) { log.innerHTML = ''; you.textContent = 'Asleep'; ag.classList.remove('done'); }
      const p = document.createElement('p'); p.innerHTML = `<span>${time}</span>${msg}`; p.className = who >= 0 ? 'k' + who : 'you'; log.append(p); while (log.children.length > 6) log.firstChild.remove();
      cards.forEach((c, k) => c.classList.toggle('on', k === who)); if (who < 0) { you.textContent = msg.replace(/\.$/, ''); if (i === NIGHT.length - 1) ag.classList.add('done'); }
      i = (i + 1) % NIGHT.length; }, 1200); }
}

/* ---------- before and after: drag across to turn the spreadsheet into the system */
const ba = $('[data-ba]');
if (ba) { const r = $('[data-ba-range]', ba), set = v => ba.style.setProperty('--x', v + '%'); r.addEventListener('input', () => { ba.classList.add('used'); set(r.value); });
  if (!reduced && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); const t0 = performance.now() + 700; requestAnimationFrame(function f(now) { if (ba.classList.contains('used')) return; const p = clamp((now - t0) / 1700), e = p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, v = 62 - e * 36; r.value = v; set(v); if (p < 1) requestAnimationFrame(f); }); }, { threshold: 0.6 }); io.observe(ba); } }

/* ---------- the form. It posts to Web3Forms, which forwards it by email. */
const FORM_KEY = 'f58dc9bb-2c36-479c-b51a-cfdfc011851d', form = $('[data-form]');
if (form) {
  const note = $('[data-form-note]'), done = $('[data-form-done]');
  form.addEventListener('submit', async e => {
    e.preventDefault(); const d = new FormData(form); if (d.get('botcheck')) return;
    const need = d.getAll('need').join(', ') || 'Not said', name = (d.get('name') || '').trim(), email = (d.get('email') || '').trim(), msg = (d.get('message') || '').trim();
    if (!msg || !name || !/^\S+@\S+\.\S+$/.test(email)) { note.textContent = 'Add a line about what you need, your name and an email address.'; return; }
    const btn = $('button', form); btn.disabled = true; note.textContent = 'Sending…';
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: FORM_KEY, subject: `AI project: ${need}`, from_name: name, replyto: email, Need: need, Name: name, Company: d.get('company') || '-', Email: email, message: msg }) });
      if (!r.ok) throw 0; form.hidden = true; done.hidden = false; done.scrollIntoView({ block: 'center' }); window.va?.('event', { name: 'ai-enquiry' });
    } catch { btn.disabled = false; note.textContent = 'That didn\'t send. Please try again in a moment.'; }
  });
}

/* ---------- what's slowing you down? pick a problem and its answer is shown */
const pick = $('[data-pick]');
if (pick) { const tabs = $$('[role="tab"]', pick), panes = $$('[role="tabpanel"]', pick);
  const go = (i, focus) => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; }); panes.forEach((p, k) => (p.hidden = k !== i)); if (focus) tabs[i].focus(); tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => go(i)); t.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go((i + d + tabs.length) % tabs.length, true); } }); });
}
