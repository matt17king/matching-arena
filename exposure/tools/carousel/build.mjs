// Instagram carousel for an article. Usage, from exposure/:  node tools/carousel/build.mjs social/<date-slug>
// Reads carousel.mjs in that folder, writes 01.jpg, 02.jpg ... (1080 x 1350) and overview.jpg beside it.
// It stops if any text runs off a slide or into other text. How to write one: .claude/skills/story-scout/carousel-style.md
import { writeFileSync, unlinkSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }

const here = dirname(fileURLToPath(import.meta.url)), dir = resolve(process.argv[2]);
const { default: C } = await import(pathToFileURL(dir + '/carousel.mjs'));
const photo = f => `../../public/photos/${f}`;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const t = s => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>'); // *words* are set in the serif
const paras = a => [].concat(a).map(x => `<p class="p">${t(x)}</p>`).join('');
const cr = s => s.credit ? `<p class="cr" data-t>${esc(s.credit)}</p>` : '';
const mark = '<span class="mark">Matt King<i></i></span>';

const L = {
  // photo on top, its own colours melting into light behind the headline
  cover: s => `<canvas data-melt='${JSON.stringify({ src: photo(s.photo), y: s.photoHeight ?? 860, x: s.x ?? .5, zoom: s.zoom ?? 1, sat: s.sat ?? 1.5 })}'></canvas>
    <div class="in bot" data-t><h1 class="h"${s.size ? ` style="font-size:${s.size}px"` : ''}>${t(s.title)}</h1></div>${cr(s)}`,
  facts: s => `<div class="in top" data-t><h2 class="h" style="font-size:132px">${t(s.title)}</h2></div>
    <div class="in facts" style="bottom:44px" data-t>${s.rows.map(([a, b]) => `<div><b>${esc(a)}</b><span>${t(b)}</span></div>`).join('')}</div>`,
  split: s => { const [a, b] = s.parts, h = 1350 * a[0] / (a[0] + b[0]); return `
    <div class="split" style="top:0;height:${h}px;background:var(--raven)" data-t><span class="n" style="font-size:540px;padding-top:34px">${a[0]}%</span><span class="t" style="margin-top:66px;max-width:860px">${t(a[1])}</span></div>
    <p class="cr" data-t style="bottom:${1350 - h + 40}px">${esc(s.credit)}</p>
    <div class="split" style="top:${h}px;bottom:0;background:var(--pop);color:var(--raven);display:flex;gap:44px;align-items:center;padding-block:0" data-t><span class="n" style="font-size:236px">${b[0]}%</span><span class="t">${t(b[1])}</span></div>`; },
  photo: s => `<img class="ph" src="${photo(s.photo)}" style="object-position:${s.pos ?? 'center'}">
    <div class="shade" style="background:linear-gradient(${s.at === 'bottom' ? 0 : 180}deg,rgb(9 3 3 / .84),rgb(9 3 3 / .5) 28%,transparent 50%),linear-gradient(0deg,rgb(9 3 3 / .9),rgb(9 3 3 / .6) 7%,transparent 18%)"></div>
    <div class="in ${s.at === 'bottom' ? 'bot' : 'top'}" data-t><h2 class="h" style="font-size:${s.size ?? 88}px;margin-bottom:30px">${t(s.title)}</h2>${s.text ? paras(s.text) : ''}</div>${cr(s)}`,
  card: s => `<div class="card" style="left:var(--m);right:0;top:var(--m);height:${s.height ?? 690}px;border-radius:26px 0 0 26px"><img src="${photo(s.photo)}" style="object-position:${s.pos ?? 'center'}"></div>
    <div class="in" style="top:${(s.height ?? 690) + 116}px" data-t><h2 class="h" style="font-size:${s.size ?? 88}px;margin-bottom:30px">${t(s.title)}</h2>${paras(s.text)}</div>${cr(s)}`,
  say: s => `<div class="in top" data-t><p class="say"${s.size ? ` style="font-size:${s.size}px"` : ''}>${s.lines.map(([x, c]) => `<span style="color:${c}">${t(x)}</span>`).join(' ')}</p></div>${cr(s)}`,
  steal: s => `<div class="in top" data-t><h2 class="h" style="font-size:168px">${t(s.title ?? 'Steal *this*')}</h2></div>
    <div class="in steal" style="bottom:var(--m)" data-t>${s.steps.map(([a, b], i) => `<div><i>${i + 1}</i><p><b>${t(a)}</b><span>${t(b)}</span></p></div>`).join('')}</div>`,
  end: s => `<canvas data-melt='${JSON.stringify({ src: photo(s.photo), y: 0, x: s.x ?? .5, zoom: s.zoom ?? 1, sat: s.sat ?? 1.5 })}'></canvas>
    <div class="in top" data-t><p class="h" style="font-size:${s.size ?? 92}px">${t(s.line)}</p></div>
    <div class="in" style="bottom:var(--m);display:flex;justify-content:space-between;align-items:baseline" data-t>${mark}<span style="font-size:36px">${esc(s.cta ?? 'Full story at bymattking.com')}</span></div>`,
};

const page$ = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="style.css"><style>:root{--ground:${C.ground};--pop:${C.pop}}</style>
${C.slides.map(s => `<section class="s"${s.ground ? ` style="background:${s.ground}"` : ''}>${L[s.type](s)}<svg class="grain" width="1080" height="1350"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg></section>`).join('\n')}`;
const tmp = here + '/.page.html'; writeFileSync(tmp, page$);
const browser = await pw.chromium.launch({ args: ['--allow-file-access-from-files'] });
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('requestfailed', r => errs.push('missing ' + r.url()));
  await page.goto(pathToFileURL(tmp).href); await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async ground => {
    const rgb = ground.match(/\w\w/g).map(x => parseInt(x, 16)), G = a => `rgb(${rgb.join(' ')} / ${a})`;
    for (const c of document.querySelectorAll('[data-melt]')) {
      const o = JSON.parse(c.dataset.melt), im = new Image(); im.src = o.src; await im.decode();
      c.width = 1080; c.height = 1350; const g = c.getContext('2d'), W = 1080, H = o.y || 1350;
      const k = Math.max(W / im.width, (o.y || 900) / im.height) * o.zoom, sw = W / k, sh = (o.y || 900) / k, sx = (im.width - sw) * o.x, sy = 0;
      // light: each strip of columns drags its own row of the photo down the slide
      const row = f => sy + sh * f; g.filter = `saturate(${o.sat}) contrast(1.08)`;
      const top = o.y ? o.y - 330 : 0, S = document.createElement('canvas'); S.width = W; S.height = 1350; const q = S.getContext('2d');
      q.filter = g.filter;
      for (let x = 0; x < W; x += 3) { // slow waves decide where every strip starts, so the edge is uneven like light trails
        const w = .5 + .28 * Math.sin(x / 97) + .16 * Math.sin(x / 31 + 2) + .06 * Math.sin(x / 7);
        q.drawImage(im, sx + x / k, row(o.y ? .74 + .2 * w : .25 + .5 * w), 3 / k, 2, x, top + (o.y ? 210 * w : 0), 3.6, 1350);
      }
      if (o.y) { g.drawImage(im, sx, sy, sw, sh, 0, 0, W, o.y);
        q.globalCompositeOperation = 'destination-in'; q.filter = 'none'; const m = q.createLinearGradient(0, top, 0, o.y - 20); m.addColorStop(0, 'transparent'); m.addColorStop(1, '#000'); q.fillStyle = m; q.fillRect(0, 0, W, 1350); }
      g.filter = 'blur(1.2px)'; g.drawImage(S, 0, 0); g.filter = 'none';
      const v = g.createLinearGradient(0, o.y ? o.y - 260 : 0, 0, 1350);
      (o.y ? [[0, 0], [.34, .62], [.62, .84], [1, .96]] : [[0, .9], [.45, .74], [.8, .3], [1, .72]]).forEach(([p, a]) => v.addColorStop(p, G(a))); g.fillStyle = v; g.fillRect(0, 0, W, 1350);
    }
    await Promise.all([...document.images].map(i => i.decode()));
  }, C.ground);
  const bad = await page.evaluate(() => [...document.querySelectorAll('.s')].flatMap((s, i) => {
    const o = s.getBoundingClientRect(), b = [...s.querySelectorAll('[data-t]')].map(e => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return { l: q.left - o.left, r: q.right - o.left, t: q.top - o.top, b: q.bottom - o.top, w: e.textContent.trim().slice(0, 30) }; });
    const out = b.filter(x => x.l < 40 || x.r > 1040 || x.t < -40 || x.b > 1350).map(x => `slide ${i + 1}: "${x.w}" runs off the slide (left ${x.l | 0}, right ${x.r | 0}, top ${x.t | 0}, bottom ${x.b | 0})`);
    b.forEach((x, j) => b.slice(j + 1).forEach(y => { if (x.b > y.t + 4 && y.b > x.t + 4 && x.r > y.l && y.r > x.l) out.push(`slide ${i + 1}: "${x.w}" overlaps "${y.w}"`); }));
    return out; }));
  const els = await page.$$('.s'); let n = 0;
  for (const e of els) await e.screenshot({ path: `${dir}/${String(++n).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 93 });
  await page.setViewportSize({ width: 2250, height: 1400 });
  await page.addStyleTag({ content: 'body{zoom:.5;display:grid;grid-template-columns:repeat(4,1080px);gap:28px;padding:28px;width:max-content;background:#ddd}' });
  await (await page.$('body')).screenshot({ path: `${dir}/overview.jpg`, type: 'jpeg', quality: 88 });
  if (bad.length || errs.length) { console.error([...bad, ...errs].join('\n')); process.exitCode = 1; } else console.log(`${n} slides in ${dir}`);
} finally { await browser.close(); unlinkSync(tmp); }
