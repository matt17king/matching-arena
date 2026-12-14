// The AI site, second version. The list crosses itself off as you arrive, each line reveals its proof as you reach it,
// "How it was made" opens the lesson under each one, line 03 is a game you can play, and the last line is the form.
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@fontsource/instrument-serif';
import '@fontsource/instrument-serif/400-italic.css';
import './v2.css';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- the list at the top: crossed off one line at a time (all but the last, which is yours) */
$$('#index li:not(.open)').forEach((li, i) => setTimeout(() => li.classList.add('x'), 1300 + i * 260));

/* ---------- each line shows its proof as you reach it */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.18 });
$$('.item').forEach(s => io.observe(s));

/* ---------- how it was made */
$$('.how').forEach(b => b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', open); b.nextElementSibling.hidden = !open; }));

/* ---------- line 03: keepy-uppy. Tap the ball to kick it; it must not touch the floor. */
{
  const box = $('#game'), c = $('canvas', box), g = c.getContext('2d'), scoreEl = $('#score'), bestEl = $('#best'), tap = $('#tap');
  let W = 0, H = 0, R = 30, ball, score = 0, best = 0, live = false, seen = false, sparks = [], last = 0;
  try { best = +localStorage.getItem('mk-keepy') || 0; } catch { /* private window */ } bestEl.textContent = best;
  const size = () => { const r = box.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); W = r.width; H = r.height; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); R = Math.max(22, Math.min(W, H) * 0.075); if (!live) rest(); };
  const rest = () => { ball = { x: W / 2, y: H - R - 96, vx: 0, vy: 0, spin: 0, a: 0 }; };
  function kick(e) {
    const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (Math.hypot(x - ball.x, y - ball.y) > R * 1.9) return;
    if (!live) { live = true; score = 0; tap.classList.add('off'); }
    score++; scoreEl.textContent = score; ball.vy = -Math.max(560, H * 1.5); ball.vx = (ball.x - x) * 9 + (Math.random() - 0.5) * 60; ball.spin = ball.vx * 0.02;
    for (let i = 0; i < 9; i++) sparks.push({ x: ball.x, y: ball.y + R, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 220, t: 1 });
  }
  function over() { live = false; if (score > best) { best = score; bestEl.textContent = best; try { localStorage.setItem('mk-keepy', best); } catch { /* fine */ } }
    tap.textContent = score > 1 ? `${score} in a row. Go again.` : 'Tap the ball. Keep it up.'; tap.classList.remove('off'); rest(); }
  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0, 0.033); last = now;
    if (live) { ball.vy += H * 3.1 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.a += ball.spin * dt * 6;
      if (ball.x < R) { ball.x = R; ball.vx *= -0.8; } if (ball.x > W - R) { ball.x = W - R; ball.vx *= -0.8; } if (ball.y < R) { ball.y = R; ball.vy *= -0.5; }
      if (ball.y > H - R) over(); }
    g.clearRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, H - 0.5); g.lineTo(W, H - 0.5); g.stroke();
    const sh = Math.max(0.15, 1 - (H - ball.y) / H); g.fillStyle = `rgba(0,0,0,${0.5 * sh})`; g.beginPath(); g.ellipse(ball.x, H - 8, R * sh * 1.1, R * 0.16 * sh, 0, 0, 7); g.fill();
    sparks = sparks.filter(s => (s.t -= dt * 2.2) > 0); for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; g.fillStyle = `rgba(200,255,62,${s.t})`; g.fillRect(s.x, s.y, 3, 3); }
    g.save(); g.translate(ball.x, ball.y); g.rotate(ball.a); const gr = g.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R); gr.addColorStop(0, '#f1ffc4'); gr.addColorStop(0.55, '#c8ff3e'); gr.addColorStop(1, '#7da317');
    g.fillStyle = gr; g.shadowColor = 'rgba(200,255,62,.55)'; g.shadowBlur = R * 0.9; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.shadowBlur = 0;
    g.fillStyle = '#0a0a0b'; g.font = `600 ${R * 0.62}px 'Geist Variable', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MK', 0, R * 0.04); g.restore();
    if (seen) requestAnimationFrame(frame);
  }
  box.addEventListener('pointerdown', kick); addEventListener('resize', size);
  new IntersectionObserver(es => { const on = es[0].isIntersecting; if (on && !seen) { seen = true; size(); last = 0; requestAnimationFrame(frame); } else if (!on) seen = false; }).observe(box);
}

/* ---------- the last line: the note goes to Matt by email (Web3Forms forwards it) */
{
  const KEY = 'f58dc9bb-2c36-479c-b51a-cfdfc011851d', form = $('[data-form]'), note = $('[data-form-note]'), done = $('[data-form-done]');
  form.addEventListener('submit', async e => {
    e.preventDefault(); const d = new FormData(form); if (d.get('botcheck')) return;
    if (!form.checkValidity()) { note.textContent = 'Add the idea, your name and an email I can reply to.'; return; }
    const btn = $('button', form); btn.disabled = true; note.textContent = 'Sending…';
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: KEY, subject: 'AI site: an impossible thing', from_name: d.get('name'), name: d.get('name'), email: d.get('email'), message: d.get('message') }) });
      if (!r.ok) throw 0; form.hidden = true; done.hidden = false; window.va?.('event', { name: 'ai-enquiry' });
    } catch { btn.disabled = false; note.textContent = 'That didn\'t send. Try again, or email me directly.'; }
  });
}
