// The AI site. Three small jobs: things arrive (the opening lines rise in, and each block is drawn as a blueprint before
// it becomes itself), the hero shows a request turning into a blueprint and then a screen, and the contact form sends.
import './ai.css';

const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.add('js');

/* ---------- the dotted sheet is brighter under the pointer */
if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => { root.style.setProperty('--mx', e.clientX + 'px'); root.style.setProperty('--my', e.clientY + 'px'); }, { passive: true });

/* ---------- the page is built in front of you. Four agents, each a coloured pointer, work through the page as it
   scrolls into view: one flies to a block, drags a selection box across it (with its size underneath, as a design tool
   shows it), guide lines run out from its edges, and the block appears. Headings are typed in a letter at a time.
   The boxes and pointers live in one fixed layer and follow their blocks every frame, so scrolling never leaves them behind. */
const blocks = $$('[data-b]');
// headings that are typed: every letter becomes its own piece, hidden until its turn
$$('[data-type]').forEach(el => { const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment();
    c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) return f.append(' '); const s = document.createElement('span'); s.className = 'wd'; [...w].forEach(ch => { const i = document.createElement('span'); i.className = 'ch'; i.textContent = ch; s.append(i); }); f.append(s); }); c.replaceWith(f); }
  else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c); }); }; el.setAttribute('aria-label', el.textContent); walk(el); });
const showAll = () => blocks.forEach(el => { el.classList.add('in'); $$('.ch', el).forEach(c => c.classList.add('on')); });
if (reduced || !('IntersectionObserver' in window)) showAll();
else {
  const layer = document.createElement('div'); layer.className = 'bld'; layer.setAttribute('aria-hidden', 'true'); document.body.append(layer);
  const small = matchMedia('(max-width: 820px)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
  const AGENTS = [['Layout', '#1f2bff'], ['Copy', '#ff2f87'], ['Design', '#0fa968'], ['Code', '#ff7a1a']].slice(0, small ? 3 : 4).map(([name, col], i) => {
    const el = document.createElement('div'); el.className = 'bld-c'; el.style.setProperty('--c', col);
    el.innerHTML = `<svg viewBox="0 0 16 20" width="16" height="20"><path d="M1 1v15.5l4.3-4 2.9 6.6 2.6-1.1-2.9-6.5H14z" fill="${col}" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg><b>${name}</b>`;
    const box = document.createElement('div'); box.className = 'bld-box'; box.style.setProperty('--c', col); box.innerHTML = '<i></i><i></i><i></i><i></i><span></span>';
    const gx = document.createElement('div'); gx.className = 'bld-g x'; const gy = document.createElement('div'); gy.className = 'bld-g y';
    layer.append(gx, gy, box, el);
    return { el, box, tag: box.lastChild, gx, gy, x: innerWidth * (0.2 + i * 0.22), y: innerHeight * 0.5, tx: 0, ty: 0, job: null, grow: 0, busy: false, home: [[0.965, 0.3], [0.03, 0.62], [0.955, 0.8], [0.04, 0.2]][i] };
  });
  const queue = [];
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); queue.push(e.target); while (queue.length > 9) { const el = queue.shift(); el.classList.add('in'); $$('.ch', el).forEach(c => c.classList.add('on')); } pump(); }), { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
  blocks.forEach(el => io.observe(el));
  async function work(a, el) {
    a.busy = true; a.job = el; a.grow = 0; a.el.classList.add('on');
    await wait(small ? 260 : 340);                                  // fly to its top left corner
    a.box.classList.add('on'); a.gx.classList.add('on'); a.gy.classList.add('on');
    const r = el.getBoundingClientRect(); a.tag.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
    const t0 = performance.now(), dur = 380; await new Promise(res => { const f = now => { a.grow = Math.min(1, (now - t0) / dur); a.grow < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });   // drag the box out
    el.classList.add('in');
    const chars = $$('.ch', el); if (chars.length) { const per = Math.min(22, 620 / chars.length); for (const c of chars) { c.classList.add('on'); await wait(per); } } else await wait(260);
    a.box.classList.add('tag'); await wait(420);
    a.box.classList.remove('on', 'tag'); a.gx.classList.remove('on'); a.gy.classList.remove('on'); a.job = null; a.busy = false; a.el.classList.remove('on'); pump();
  }
  function pump() { for (const a of AGENTS) { if (a.busy) continue; const el = queue.shift(); if (!el) return; work(a, el); } }
  // every frame: each pointer eases towards where it should be, and its box and guides sit on its block
  let last = performance.now(), t = 0;
  requestAnimationFrame(function frame(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    for (const [i, a] of AGENTS.entries()) {
      if (a.job) { const r = a.job.getBoundingClientRect(), g = 1 - (1 - a.grow) ** 3, w = r.width * g, h = r.height * g;
        a.tx = r.left + w; a.ty = r.top + h;
        a.box.style.transform = `translate3d(${r.left - 5}px,${r.top - 5}px,0)`; a.box.style.width = (w + 10) + 'px'; a.box.style.height = (h + 10) + 'px';
        a.gx.style.transform = `translate3d(0,${r.top - 5}px,0)`; a.gy.style.transform = `translate3d(${r.left - 5}px,0,0)`;
      } else { a.tx = innerWidth * (a.home[0] + Math.sin(t * 0.5 + i * 2) * 0.012); a.ty = innerHeight * (a.home[1] + Math.cos(t * 0.4 + i) * 0.05); }
      const k = 1 - Math.exp(-dt * (a.job ? 14 : 2.2)); a.x += (a.tx - a.x) * k; a.y += (a.ty - a.y) * k;
      a.el.style.transform = `translate3d(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px,0)`;
    }
    requestAnimationFrame(frame); });
  setTimeout(() => blocks.forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < 0) { el.classList.add('in'); $$('.ch', el).forEach(c => c.classList.add('on')); } }), 100);   // anything already scrolled past is simply there
}

/* ---------- agents at work: a running log of a night's work, each line lighting the agent who did it */
const ag = $('[data-agents]');
if (ag) {
  const cards = $$('[data-ag]', ag), log = $('[data-ag-log]', ag), you = $('[data-ag-you]', ag);
  const NIGHT = [[0, '02:10', 'Searching 41 sources'], [0, '02:14', 'Found 12 stories worth a look'], [1, '02:15', 'Checking the top 3 against their sources'], [1, '02:19', '2 confirmed, 1 marked as reported'], [2, '02:20', 'Drafting 640 words in your voice'], [3, '02:24', 'Cover image found, credit added'], [1, '02:26', 'Every number traced to a source'], [2, '02:27', 'Draft ready on a private link'], [-1, '07:42', 'Waiting for your approval'], [-1, '07:51', 'Approved. Published.']];
  if (reduced) { log.innerHTML = NIGHT.slice(-5).map(([, t, m]) => `<p><span>${t}</span>${m}</p>`).join(''); you.textContent = 'Approved'; }
  else { let i = 0, seen = false; new IntersectionObserver(es => (seen = es[0].isIntersecting), { threshold: 0.2 }).observe(ag);
    setInterval(() => { if (!seen || document.hidden) return; const [who, time, msg] = NIGHT[i]; if (i === 0) { log.innerHTML = ''; you.textContent = 'Asleep'; ag.classList.remove('done'); cards.forEach(c => ($('[data-ag-status]', c).textContent = 'Idle')); }
      const p = document.createElement('p'); p.innerHTML = `<span>${time}</span>${msg}`; if (who >= 0) p.className = 'k' + who; else p.className = 'you'; log.append(p); while (log.children.length > 6) log.firstChild.remove();
      cards.forEach((c, k) => c.classList.toggle('on', k === who)); if (who >= 0) $('[data-ag-status]', cards[who]).textContent = msg; else { you.textContent = msg.replace(/\.$/, ''); if (i === NIGHT.length - 1) ag.classList.add('done'); }
      i = (i + 1) % NIGHT.length; }, 1150); }
}

/* ---------- before and after: drag across to turn the spreadsheet into the system */
const ba = $('[data-ba]');
if (ba) { const r = $('[data-ba-range]', ba), set = v => ba.style.setProperty('--x', v + '%'); r.addEventListener('input', () => { ba.classList.add('used'); set(r.value); });
  if (!reduced && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); const t0 = performance.now() + 900; requestAnimationFrame(function f(now) { if (ba.classList.contains('used')) return; const p = Math.min(1, Math.max(0, (now - t0) / 1600)), e = p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, v = 62 - e * 34; r.value = v; set(v); if (p < 1) requestAnimationFrame(f); }); }, { threshold: 0.55 }); io.observe(ba); } }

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
