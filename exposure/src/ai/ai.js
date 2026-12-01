// The AI site. Three small jobs: things arrive (the opening lines rise in, and each block is drawn as a blueprint before
// it becomes itself), the hero shows a request turning into a blueprint and then a screen, and the contact form sends.
import './ai.css';

const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.add('js');

/* ---------- the dotted sheet is brighter under the pointer */
if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => { root.style.setProperty('--mx', e.clientX + 'px'); root.style.setProperty('--my', e.clientY + 'px'); }, { passive: true });

/* ---------- arriving */
requestAnimationFrame(() => $$('[data-r]').forEach(el => el.classList.add('on')));
if ('IntersectionObserver' in window && !reduced) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target);
    const wait = (+e.target.dataset.i || 0) * 90; setTimeout(() => e.target.classList.add('bp'), wait); setTimeout(() => e.target.classList.add('in'), wait + 520); }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  // blocks that share a row are drawn one after another
  const rows = new Map(); $$('[data-b]').forEach(el => { const p = el.parentElement, n = rows.get(p) || 0; el.dataset.i = Math.min(n, 4); rows.set(p, n + 1); io.observe(el); });
} else $$('[data-b]').forEach(el => el.classList.add('in'));

/* ---------- the demo. Each scene is a request and the blocks of the screen it becomes: [left, top, width, height] in
   percentages, a kind (how it looks once built) and the label it carries while it is still a blueprint. */
const SCENES = [
  { ask: 'a website that gets me booked', blocks: [
    [0, 0, 100, 9, 'bar', 'nav'], [6, 17, 46, 20, 'h', 'headline'], [6, 41, 38, 12, 'txt', 'intro'], [6, 58, 20, 8, 'btn', 'book'], [58, 15, 36, 52, 'img', 'photo'],
    [6, 74, 27, 20, 'card', 'proof'], [36.5, 74, 27, 20, 'card', 'work'], [67, 74, 27, 20, 'card', 'press']] },
  { ask: 'a tool that writes our emails on brand', blocks: [
    [0, 0, 20, 100, 'side', 'menu'], [25, 8, 34, 8, 'h', 'brief'], [25, 20, 34, 44, 'card', 'what to say'], [25, 70, 16, 8, 'btn lime', 'make it'],
    [64, 8, 31, 26, 'card', 'email'], [64, 38, 31, 26, 'card', 'social'], [64, 68, 31, 24, 'img', 'banner']] },
  { ask: 'a briefing on my desk every morning', blocks: [
    [5, 12, 18, 16, 'node', 'search'], [23, 19.5, 9, 1.2, 'wire', ''], [32, 12, 18, 16, 'node', 'check facts'], [50, 19.5, 9, 1.2, 'wire', ''], [59, 12, 18, 16, 'node go', 'rank'], [77, 19.5, 6, 1.2, 'wire', ''], [83, 12, 12, 16, 'ok', '07:42'],
    [5, 40, 90, 14, 'card', 'story 1'], [5, 58, 90, 14, 'card', 'story 2'], [5, 76, 90, 14, 'card', 'story 3']] },
];
const demo = $('[data-demo]');
if (demo) {
  const stage = $('[data-demo-stage]', demo), text = $('[data-demo-text]', demo), state = $('[data-demo-state]', demo), marks = $$('[data-s]', demo);
  const wait = ms => new Promise(r => setTimeout(r, ms)), mark = n => marks.forEach((m, i) => m.classList.toggle('on', i <= n));
  const draw = sc => { stage.classList.remove('built'); stage.innerHTML = sc.blocks.map(([x, y, w, h, k, l]) => `<div class="bk ${k}" data-l="${l}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></div>`).join(''); return $$('.bk', stage); };
  if (reduced) { const sc = SCENES[0]; text.textContent = sc.ask; draw(sc).forEach(b => b.classList.add('on')); stage.classList.add('built'); state.textContent = 'Built'; mark(2); }
  else (async () => { let seen = true; if ('IntersectionObserver' in window) new IntersectionObserver(es => (seen = es[0].isIntersecting)).observe(demo);
    for (let i = 0; ; i = (i + 1) % SCENES.length) {
      const sc = SCENES[i]; while (!seen || document.hidden) await wait(400);
      text.textContent = ''; state.textContent = 'Listening'; mark(0); stage.innerHTML = '';
      for (const ch of sc.ask) { text.textContent += ch; await wait(26 + Math.random() * 30); }
      await wait(450); state.textContent = 'Blueprint'; mark(1);
      for (const b of draw(sc)) { b.classList.add('on'); await wait(110); }
      await wait(900); state.textContent = 'Built'; mark(2); stage.classList.add('built');
      await wait(3200); $$('.bk', stage).forEach(b => b.classList.remove('on')); await wait(500);
    } })();
}

/* ---------- the form. It posts to Web3Forms, which forwards it by email; if that fails, it opens an email instead. */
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
    } catch { btn.disabled = false; note.innerHTML = 'That didn\'t send. Please try again in a moment.'; }
  });
}
