// Instagram carousel for an article. Usage, from exposure/:  node tools/carousel/build.mjs social/<date-slug>
// Reads carousel.mjs in that folder, writes 01.jpg, 02.jpg ... (1080 x 1350) and overview.jpg beside it.
// It stops if any text runs off a slide or into other text. How to write one: .claude/skills/story-scout/carousel-style.md
import { writeFileSync, unlinkSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }

const here = dirname(fileURLToPath(import.meta.url)), dir = resolve(process.argv[2]);
const { default: C } = await import(pathToFileURL(dir + '/carousel.mjs'));
const photo = f => `../../public/photos/${f}`;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const t = s => esc(s).replace(/\*([\s\S]+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>'); // *words* are set in the serif
const paras = a => [].concat(a).map(x => `<p class="p">${t(x)}</p>`).join('');
const cr = s => s.credit ? `<p class="cr" data-t>${esc(s.credit)}</p>` : '';
const mark = '<span class="mark">Matt King<i></i></span>';

// the photo and its cut-out drawn in the same place, with the light between them. s.box = [x, y, scale] of the whole photo on the slide
const lit = s => `<canvas data-lit='${JSON.stringify({ src: photo(s.photo), cut: s.cut && pathToFileURL(dir + '/' + s.cut).href, box: s.box, trail: s.trail, veil: s.veil, fill: s.fill, bare: s.bare, flat: s.flat, beamFrom: s.beamFrom, floor: s.floor })}'></canvas>`;
const over = (s, words) => `<div class="shade" style="background:linear-gradient(0deg,rgb(9 3 3 / .78),rgb(9 3 3 / .42) 13%,transparent 30%)"></div>${words ? `<p class="in sub" data-t>${t(words)}</p>` : ''}${cr(s)}`;
const clip = s => resolve(here, '../../public/video', s.src), fit = s => `crop=${[s.crop[2], s.crop[3], s.crop[0], s.crop[1]].join(':')},scale=1080:1350:flags=lanczos,setsar=1`;
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a.map(String)]);
for (const [i, s] of C.slides.entries()) if (s.type === 'video') { s.stillFile = `${here}/.still-${process.pid}-${i}.png`; ff('-ss', s.still, '-i', clip(s), '-frames:v', 1, '-vf', fit(s), s.stillFile); }
const L = {
  // tile: ['logo.png', width] puts a small picture in the top left, headline beside it
  // the subject cut out in front of the light. Works alone (a quick update) or as slide 1
  light: s => `${lit(s)}<div class="in ${s.at === 'top' ? 'top' : 'bot'}" data-t style="${s.at === 'top' ? '' : 'bottom:122px;'}color:${s.ink ?? 'inherit'}${s.tile ? ';left:' + (100 + s.tile[1]) + 'px' : ''}"><h1 class="h"${s.size ? ` style="font-size:${s.size}px"` : ''}>${t(s.title)}</h1></div>${s.tile ? `<img src="${pathToFileURL(dir + '/' + s.tile[0]).href}" style="position:absolute;left:var(--m);top:var(--m);width:${s.tile[1]}px;border-radius:26px">` : ''}
    <p class="cr" data-t style="right:330px;color:${s.creditInk ?? s.ink ?? 'inherit'}">${esc(s.credit)}</p><div data-t style="right:var(--m);bottom:40px;color:${s.creditInk ?? s.ink ?? 'inherit'}">${mark.replace('class="mark"', 'class="mark" style="font-size:34px"')}</div>`,
  words: s => `<div class="in ${s.at === 'top' ? 'top' : 'bot'}" data-t style="color:${s.ink ?? 'inherit'}${s.sign ? ';bottom:176px' : ''}"><p class="h" style="font-size:${s.size ?? 128}px">${t(s.title)}</p>${s.text ? `<div style="margin-top:36px">${paras(s.text)}</div>` : ''}</div>${s.sign ? `<div class="in" style="bottom:var(--m);display:flex;justify-content:space-between;align-items:baseline" data-t>${mark}<span style="font-size:36px">${esc(s.cta ?? 'Full story at bymattking.com')}</span></div>` : ''}`,
  // a tall picture on one side, words on the other
  side: s => `<div class="card" style="right:0;top:var(--m);height:${s.height ?? 1222}px;width:${s.width ?? 600}px;border-radius:26px 0 0 26px"><img src="${photo(s.photo)}" style="${s.img ?? ''}"></div>
    <div class="in top" style="right:${(s.width ?? 600) + 36}px" data-t><h2 class="h" style="font-size:${s.size ?? 88}px;margin-bottom:30px">${t(s.title)}</h2>${paras(s.text)}</div>${cr(s)}`,
  // photo on top, its own colours melting into light behind the headline
  cover: s => `<canvas data-melt='${JSON.stringify({ src: photo(s.photo), y: s.photoHeight ?? 860, x: s.x ?? .5, zoom: s.zoom ?? 1, sat: s.sat ?? 1.5 })}'></canvas>
    <div class="in bot" data-t style="bottom:122px"><h1 class="h"${s.size ? ` style="font-size:${s.size}px"` : ''}>${t(s.title)}</h1></div>${cr(s)}<div data-t style="right:var(--m);bottom:40px">${mark.replace('class="mark"', 'class="mark" style="font-size:34px"')}</div>`,
  facts: s => `<div class="in top" data-t><h2 class="h" style="font-size:132px">${t(s.title)}</h2></div>
    <div class="in facts" style="bottom:44px" data-t>${s.rows.map(([a, b]) => `<div><b>${esc(a)}</b><span>${t(b)}</span></div>`).join('')}</div>`,
  split: s => { const [a, b] = s.parts, h = 1350 * a[0] / (a[0] + b[0]); return `
    <div class="split" style="top:0;height:${h}px;background:var(--raven)" data-t><span class="n" style="font-size:540px;padding-top:34px">${a[0]}%</span><span class="t" style="margin-top:66px;max-width:860px">${t(a[1])}</span></div>
    <p class="cr" data-t style="bottom:${1350 - h + 40}px">${esc(s.credit)}</p>
    <div class="split" style="top:${h}px;bottom:0;background:var(--pop);color:var(--raven);display:flex;gap:44px;align-items:center;padding-block:0" data-t><span class="n" style="font-size:236px">${b[0]}%</span><span class="t">${t(b[1])}</span></div>`; },
  photo: s => `<img class="ph" src="${photo(s.photo)}" style="object-position:${s.pos ?? 'center'};${s.img ?? ''}">
    <div class="shade" style="background:linear-gradient(${s.at === 'bottom' ? 0 : 180}deg,rgb(9 3 3 / .84),rgb(9 3 3 / .5) 28%,transparent 50%),linear-gradient(0deg,rgb(9 3 3 / .9),rgb(9 3 3 / .6) 7%,transparent 18%)"></div>
    <div class="in ${s.at === 'bottom' ? 'bot' : 'top'}" data-t><h2 class="h" style="font-size:${s.size ?? 88}px;margin-bottom:30px">${t(s.title)}</h2>${s.text ? paras(s.text) : ''}</div>${cr(s)}`,
  // several photos at once: photos is a list of [file, object-position], two across
  grid: s => `<div style="position:absolute;inset:0;background:${s.ground ?? "var(--ground)"}"></div><div style="position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:10px;top:${s.top ?? 330}px">${s.photos.map(([f, pos]) => `<img src="${photo(f)}" style="width:100%;height:100%;min-height:0;object-fit:cover;object-position:${pos ?? 'center'}">`).join('')}</div><div class="in top" data-t style="color:${s.ink ?? 'inherit'}"><h2 class="h" style="font-size:${s.size ?? 120}px">${t(s.title)}</h2></div>`,
  card: s => `<div class="card" style="left:var(--m);right:0;top:var(--m);height:${s.height ?? 690}px;border-radius:26px 0 0 26px"><img src="${photo(s.photo)}" style="object-position:${s.pos ?? 'center'};${s.img ?? ''}"></div>
    <div class="in${s.low ? ' bot' : ''}"${s.low ? '' : ` style="top:${(s.height ?? 690) + 116}px"`} data-t><h2 class="h" style="font-size:${s.size ?? 88}px;margin-bottom:30px">${t(s.title)}</h2>${paras(s.text)}</div>${cr(s)}`,
  say: s => `<div class="in top" data-t><p class="say"${s.size ? ` style="font-size:${s.size}px"` : ''}>${s.lines.map(([x, c]) => `<span style="color:${c}">${t(x)}</span>`).join(' ')}</p></div>${cr(s)}`,
  steal: s => `<div class="in top" data-t><h2 class="h" style="font-size:${s.size ?? 168}px">${t(s.title ?? 'Steal *this*')}</h2></div>
    <div class="in steal${s.steps.some(x => x[1]) ? '' : ' short'}" style="bottom:var(--m)" data-t>${s.steps.map(([a, b], i) => `<div><i>${i + 1}</i><p><b>${t(a)}</b>${b ? `<span>${t(b)}</span>` : ''}</p></div>`).join('')}</div>`,
  // a clip cropped to 4:5, with subtitles. src sits in public/video, crop is [x, y, w, h] in the clip, still is the second used for NN.jpg, subs are [from, to, words]. Also writes NN.mp4
  video: s => `<img class="ph" src="${pathToFileURL(s.stillFile).href}">${over(s, s.subs.findLast(([a]) => a <= s.still)?.[2])}`,
  end: s => `<canvas data-melt='${JSON.stringify({ src: photo(s.photo), y: 0, x: s.x ?? .5, zoom: s.zoom ?? 1, sat: s.sat ?? 1.5 })}'></canvas>
    <div class="in top" data-t><p class="h" style="font-size:${s.size ?? 92}px">${t(s.line)}</p></div>
    <div class="in" style="bottom:var(--m);display:flex;justify-content:space-between;align-items:baseline" data-t>${mark}<span style="font-size:36px">${esc(s.cta ?? 'Full story at bymattking.com')}</span></div>`,
};

const page$ = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="style.css"><style>:root{--ground:${C.ground};--pop:${C.pop}${C.ink ? `;--ink:${C.ink}` : ''}}</style>
${C.slides.map((s, i) => `<section class="s"${s.ground ? ` style="background:${s.ground};--ink:${s.ink ?? 'var(--ice)'}"` : ''}>${C.beam && i ? `<canvas data-beam="${i}"></canvas>` : ''}${L[s.type](s)}<svg class="grain" width="1080" height="1350"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg></section>`).join('\n')}`;
const tmp = here + '/.page-' + process.pid + '.html'; writeFileSync(tmp, page$);
const browser = await pw.chromium.launch({ args: ['--allow-file-access-from-files'] });
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('requestfailed', r => errs.push('missing ' + r.url()));
  await page.goto(pathToFileURL(tmp).href); await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async ([ground, B]) => {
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
      (o.y ? [[0, 0], [.34, .42], [.62, .66], [1, .9]] : [[0, .9], [.45, .74], [.8, .3], [1, .72]]).forEach(([p, a]) => v.addColorStop(p, G(a))); g.fillStyle = v; g.fillRect(0, 0, W, 1350);
    }
    const load = async s => { const i = new Image(); i.src = s; await i.decode(); return i; };
    const wave = i => .5 + .27 * Math.sin(i / 97) + .16 * Math.sin(i / 31 + 2) + .07 * Math.sin(i / 7);
    // the beam: one column of the photo pulled sideways through every slide. path[i] is [top, height] at the edge after slide i+1, so the swipe joins up
    let strip; if (B) { const im = await load(B.src), [x, y0, y1] = B.column; strip = document.createElement('canvas'); strip.width = 1; strip.height = 1350; const q = strip.getContext('2d');
      q.filter = `saturate(${B.sat ?? 1.3}) contrast(1.1)`; q.drawImage(im, x, y0, 2, y1 - y0, 0, 0, 1, 1350); q.filter = 'none';
      for (let y = 0; y < 1350; y += 2) { const n = Math.sin(y * 12.9898) * 43758.5453 % 1, k = Math.sin(y / 23) * .5 + n * .5; q.fillStyle = k > 0 ? `rgb(255 255 255 / ${k * .2})` : `rgb(0 0 0 / ${-k * .3})`; q.fillRect(0, y, 1, 2); } }
    const beam = (out, [ya, ha], [yb, hb], from = 0) => { const S = document.createElement('canvas'); S.width = 1080; S.height = 1350; const g = S.getContext('2d'); for (let x = from; x < 1080; x++) { const u = Math.max(0, (x - from) / (1080 - from)), e = u * u * (3 - 2 * u); g.drawImage(strip, 0, 0, 1, 1350, x, ya + (yb - ya) * e, 1.5, ha + (hb - ha) * e); } out.drawImage(S, 0, 0); out.globalAlpha = .6; out.filter = 'blur(1px)'; out.drawImage(S, 0, 0); out.filter = 'none'; out.globalAlpha = 1; };
    for (const c of document.querySelectorAll('[data-beam]')) { c.width = 1080; c.height = 1350; const i = +c.dataset.beam; beam(c.getContext('2d'), B.path[i - 1], B.path[i]); }
    for (const c of document.querySelectorAll('[data-lit]')) {
      const o = JSON.parse(c.dataset.lit), im = await load(o.src), cut = o.cut && await load(o.cut), [bx, by, k] = o.box, g = c.getContext('2d'); c.width = 1080; c.height = 1350;
      const put = i => g.drawImage(i, bx, by, im.width * k, im.height * k);
      if (o.fill) { g.fillStyle = o.fill; g.fillRect(0, 0, 1080, 1350); }
      if (!o.bare) { put(im); const e = by + im.height * k; if (by > 0 && !o.flat) g.drawImage(im, 0, 0, im.width, 3, bx, 0, im.width * k, by + 1); if (e < 1350) g.drawImage(im, 0, im.height - 4, im.width, 3, bx, e - 1, im.width * k, 1351 - e); }
      for (const T of [].concat(o.trail ?? [])) { // every strip of the picture is dragged up, down, left or right from its own starting point
        const { dir, at, jit = 160, src = at, sj = 40, from = 0, to = 1e4, sat = 1.4 } = T, was = document.createElement('canvas'), S = document.createElement('canvas');
        for (const x of [was, S]) { x.width = 1080; x.height = 1350; } was.getContext('2d').drawImage(c, 0, 0);
        const q = S.getContext('2d'), v = 'ud'.includes(dir), n = v ? 1080 : 1350, E = v ? 1350 : 1080, f = 'dr'.includes(dir); q.filter = `saturate(${sat})`;
        for (let i = from; i < Math.min(n, to); i += 3) { const w = wave(i), a = Math.max(0, at + jit * (w - .5)), s = src + sj * (w - .5), p = f ? a : 0, l = f ? E - a : a; v ? q.drawImage(was, i, s, 3, 2, i, p, 3.6, l) : q.drawImage(was, s, i, 2, 3, p, i, l, 3.6); }
        q.filter = 'none'; q.globalCompositeOperation = 'destination-in'; const a = at - jit / 2 * (f ? 1 : -1), b = at + jit * .9 * (f ? 1 : -1), m = v ? q.createLinearGradient(0, a, 0, b) : q.createLinearGradient(a, 0, b, 0); m.addColorStop(0, 'transparent'); m.addColorStop(1, '#000'); q.fillStyle = m; q.fillRect(0, 0, 1080, 1350);
        g.filter = 'blur(1.1px)'; g.drawImage(S, 0, 0); g.filter = 'none';
      }
      if (B && o.beamFrom) beam(g, o.beamFrom.at, B.path[0], o.beamFrom.x);
      for (const [y0, y1, rgb, a0, a1] of o.veil ?? []) { const m = g.createLinearGradient(0, y0, 0, y1); m.addColorStop(0, `rgb(${rgb} / ${a0})`); m.addColorStop(1, `rgb(${rgb} / ${a1})`); g.fillStyle = m; g.fillRect(0, Math.min(y0, a0 ? 0 : y0), 1080, 1350); }
      if (cut) put(cut);
      if (o.floor) { const m = g.createLinearGradient(0, 1080, 0, 1290); m.addColorStop(0, `rgb(${o.floor} / 0)`); m.addColorStop(1, `rgb(${o.floor} / .94)`); g.fillStyle = m; g.fillRect(0, 1080, 1080, 270); } // keeps the credit readable
    }
    await Promise.all([...document.images].map(i => i.decode()));
  }, [C.ground, C.beam && { ...C.beam, src: photo(C.beam.photo) }]);
  const bad = await page.evaluate(() => [...document.querySelectorAll('.s')].flatMap((s, i) => {
    const o = s.getBoundingClientRect(), b = [...s.querySelectorAll('[data-t]')].map(e => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return { l: q.left - o.left, r: q.right - o.left, t: q.top - o.top, b: q.bottom - o.top, w: e.textContent.trim().slice(0, 30) }; });
    const out = b.filter(x => x.l < 40 || x.r > 1040 || x.t < -40 || x.b > 1350).map(x => `slide ${i + 1}: "${x.w}" runs off the slide (left ${x.l | 0}, right ${x.r | 0}, top ${x.t | 0}, bottom ${x.b | 0})`);
    b.forEach((x, j) => b.slice(j + 1).forEach(y => { if (x.b > y.t + 4 && y.b > x.t + 4 && x.r > y.l && y.r > x.l) out.push(`slide ${i + 1}: "${x.w}" overlaps "${y.w}"`); }));
    return out; }));
  const els = await page.$$('.s'); let n = 0;
  for (const e of els) await e.screenshot({ path: `${dir}/${String(++n).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 93 });
  for (const [i, s] of C.slides.entries()) if (s.type === 'video') { // lay each subtitle over the cropped clip
    const o = await browser.newPage({ viewport: { width: 1080, height: 1350 } }), f = [];
    for (const [j, x] of [[0, 0, ''], ...s.subs].entries()) {
      writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="style.css"><style>body,.s{background:none!important}</style><section class="s">${over(s, x[2])}</section>`);
      await o.goto(pathToFileURL(tmp).href); await o.evaluate(() => document.fonts.ready);
      f.push(`${here}/.sub-${process.pid}-${i}-${j}.png`); await o.screenshot({ path: f[j], omitBackground: true }); }
    // the first layer shows whenever nobody is talking
    const talk = s.subs.map(([a, b]) => `between(t,${a},${b})`), g = [`[0:v]${fit(s)}[v0]`, ...f.map((_, j) => `[v${j}][${j + 1}:v]overlay=enable='${j ? talk[j - 1] : `not(${talk.join('+')})`}'[v${j + 1}]`)].join(';');
    ff('-i', clip(s), ...f.flatMap(x => ['-i', x]), '-filter_complex', g, '-map', `[v${f.length}]`, '-map', '0:a?', '-c:v', 'libx264', '-profile:v', 'high', '-crf', 18, '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', 30, '-c:a', 'aac', '-b:a', '128k', '-ar', 48000, '-movflags', '+faststart', '-map_metadata', -1, `${dir}/${String(i + 1).padStart(2, '0')}.mp4`);
    f.forEach(x => unlinkSync(x)); await o.close(); }
  await page.setViewportSize({ width: 2250, height: 1400 });
  await page.addStyleTag({ content: 'body{zoom:.5;display:grid;grid-template-columns:repeat(4,1080px);gap:28px;padding:28px;width:max-content;background:#ddd}' });
  await (await page.$('body')).screenshot({ path: `${dir}/overview.jpg`, type: 'jpeg', quality: 88 });
  if (bad.length || errs.length) { console.error([...bad, ...errs].join('\n')); process.exitCode = 1; } else console.log(`${n} slides in ${dir}`);
} finally { await browser.close(); unlinkSync(tmp); C.slides.forEach(s => s.stillFile && unlinkSync(s.stillFile)); }
