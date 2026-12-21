// v2 preview: writes the redesigned inner pages from the same words the live site uses (src/content.js, src/writing.js, posts/).
import { writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import * as C from '../src/content.js'; import * as T from '../src/writing.js';
const root = new URL('../', import.meta.url).pathname, LIVE = 'https://www.bymattking.com/';
const esc = s => String(s).replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), plain = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const all = (await Promise.all(readdirSync(`${root}posts`).filter(f => /^\d{4}-\d\d-\d\d-.+\.js$/.test(f)).sort().reverse().map(async f => (await import(`${root}posts/${f}`)).default))).sort((a, b) => b.date.localeCompare(a.date));
const SIMPLE = new Set(['h', 'p', 'q', 'list', 'steps', 'img', 'callout', 'stats', 'stat']);
const demo = all.find(p => p.body.every(([k]) => SIMPLE.has(k)));   // one article is shown in the new design; the rest open on the live site
writeFileSync(`${root}src/v2/posts.json`, JSON.stringify(all.map(p => ({ slug: p.slug, date: p.date, topic: p.topic, h: plain(p.h1), dek: p.dek, img: p.photo[0], alt: p.photo[3], ...(p === demo ? { here: 1 } : {}) }))));

const go = 'Book Matt <i aria-hidden="true">→</i>';
const foot = R => `<footer class="ft"><span>© 2026 Matt King</span><a href="${R}press/index.html">Press</a><a href="${C.LINKEDIN}">LinkedIn</a><a href="${C.INSTAGRAM}">Instagram</a><a href="mailto:${C.EMAIL}">Email</a><a href="https://world.bymattking.com/">The virtual world</a></footer>`;
function page(path, { title, key, ground, js = 'inner', cls = '', body }) {
  const depth = path.split('/').length, R = '../'.repeat(depth), up = '../'.repeat(depth + 1); mkdirSync(`${root}v2/${path}`, { recursive: true });
  writeFileSync(`${root}v2/${path}/index.html`, `<!DOCTYPE html>
<!-- written by tools/v2.mjs: change the words in src/content.js, src/writing.js or posts/, not here -->
<html lang="en" data-root="${R}" data-assets="${up}" data-page="${key}" data-ground="${ground}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#0f0a07"><meta name="robots" content="noindex,nofollow"><title>${esc(title)} | Matt King v2</title></head>
<body>
<main id="main" class="${cls}">
${body(R, up)}
</main>
${foot(R)}
<script type="module" src="${up}src/v2/${js}.js"></script></body></html>
`); }
const top = (shape, ground, h, lead, more = '', pic = '') => `<section class="top" data-line="${shape}" data-ground="${ground}"><canvas aria-hidden="true"></canvas>${pic}<div class="tx"><h1>${h}</h1><p class="lead">${lead}</p>${more}</div></section>`;
const end = (R, h, second) => `<section class="end"><h2 class="huge">${h}</h2><p class="acts"><a class="btn solid" href="${R}book/index.html">${go}</a>${second}</p></section>`;

/* ---------- article blocks, shared by the ideas and the article */
const credit = c => c ? ` <span>Image: ${c[1] ? `<a href="${esc(c[1])}">${esc(c[0])}</a>` : esc(c[0])}</span>` : '';
const blocks = (list, up) => list.map(([k, v]) => k === 'h' ? `<h2>${v}</h2>` : k === 'p' ? `<p>${v}</p>` : k === 'q' ? `<blockquote>${v}</blockquote>`
  : k === 'list' ? `<ul>${v.map(x => `<li>${x}</li>`).join('')}</ul>` : k === 'steps' ? `<ol>${v.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol>`
  : k === 'callout' ? `<aside><h3>${esc(v[0])}</h3><p>${v[1]}</p></aside>` : k === 'stat' ? `<div class="stats"><div><b>${esc(v[0])}</b><span>${v[1]}</span></div></div>`
  : k === 'stats' ? `<div class="stats"><h3>${esc(v[0])}</h3>${v[2].map(([n, w]) => `<div><b>${esc(n)}</b><span>${esc(w)}</span></div>`).join('')}</div>`
  : `<figure><img src="${up}photos/${v[0]}" alt="${esc(v[2] || '')}" loading="lazy"><figcaption>${v[1]}${credit(v[3])}</figcaption></figure>`).join('\n');
const fix = (html, R) => html.replace(/href="\.\.\/((?:dormant|the-side|idols)[^"]*?)\/"/g, `href="${R}ideas/$1/index.html"`).replace(/href="(\.\.\/)+(#?[^"]*)"/g, (m, _, p) => /^(ideas|writing|book|index)/.test(p) && m.includes('index.html') ? m : `href="${LIVE}${p}"`);
const day = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const read = (R, up, { k, h, dek, photo, cr, intro, body, next }) => `<article class="read"><header><p>${k}</p><h1>${h}</h1><p class="lead">${dek}</p></header>
<figure class="cover"><img src="${up}photos/${photo[0]}" alt="${esc(photo[3])}" fetchpriority="high"${photo[4] ? ` style="object-position:${photo[4]}"` : ''}><figcaption>${esc(photo[1])}. ${esc(photo[2])}${credit(cr)}</figcaption></figure>
<div class="body"><p class="first">${intro}</p>
${fix(blocks(body, up), R)}</div><div class="prog" aria-hidden="true"><i></i></div></article>${next}`;

/* ---------- the pages */
const shapes = { 'dormant-demand': 'Nobody has ever sold them anything.', 'the-side-door': 'Nobody walks in the front.', 'idols-sell-influencers-inform': 'Who wears it decides who buys it.' };
page('ideas', { title: 'Ideas', key: 'ideas', ground: 'red', body: (R, up) => top('door', 'red', plain(T.CLAIM.h), `${T.CLAIM.sub} ${T.CLAIM.p}`)
  + T.IDEAS.map((a, i) => `<a class="idea" href="./${a.id}/index.html"><figure><img src="${up}photos/${a.photo[0]}" alt="${esc(a.photo[3])}" loading="lazy" style="object-position:${a.photo[4] || 'center 30%'}"></figure><div><p>${esc(a.kind)}</p><h2 class="t1">${plain(a.title.join(' '))}</h2><p class="lead">${a.define}</p><span class="more">Read it, ${a.read} minutes <i aria-hidden="true">→</i></span></div></a>`).join('')
  + `<section class="band"><h2 class="t1">How a fan is made.</h2><p class="lead">Seven steps, from someone else's feed to part of who they are.</p><ol class="path">${C.JOURNEY.map(j => `<li><h3>${j.name}</h3><p><b>${esc(j.role)}.</b> ${j.detail}</p></li>`).join('')}</ol></section>`
  + `<section class="band night"><h2 class="t1">Eleven rules for casting talent.</h2><div class="rules">${C.RULES.map(([a, b]) => `<details><summary>${a}</summary><p>${b}</p></details>`).join('')}</div></section>` + end(R, 'Want these in the room?', `<a class="btn line-b" href="${R}speaking/index.html">See the talks</a>`) });
T.IDEAS.forEach((a, i) => page(`ideas/${a.id}`, { title: a.name, key: 'ideas', ground: 'ivory', js: 'read', cls: 'paper', body: (R, up) => { const n = T.IDEAS[(i + 1) % 3]; return read(R, up, { k: `${a.kind}, ${a.read} minute read`, h: plain(a.title.join(' ')), dek: a.define, photo: a.photo, intro: a.intro, body: a.body, next: `<a class="next" href="${R}ideas/${n.id}/index.html"><span>Next idea</span><b>${plain(n.title.join(' '))} <i aria-hidden="true">→</i></b></a>` }); } }));
page('speaking', { title: 'Speaking', key: 'speaking', ground: 'night', body: (R, up) => top('wave', 'night', 'I talk about how sport finds its next fans.', 'For stages, podcasts, panels and classrooms. Pick a talk, or ask for something else.', `<p class="acts"><a class="btn red" href="${R}book/index.html?for=talk">Book a talk <i aria-hidden="true">→</i></a></p>`)
  + `<section class="band ivory"><h2 class="t1">Three talks.</h2><div class="tlist">${T.TALKS.map(t => `<div><h3 class="t2">${t.h}</h3><p class="lead">${t.p}</p><p>For ${t.for[0].toLowerCase() + t.for.slice(1)}.</p><p class="acts"><a class="btn dark" href="${R}book/index.html?for=talk">Book this talk <i aria-hidden="true">→</i></a><a class="more" href="${R}ideas/${t.idea}/index.html">Read the idea</a></p></div>`).join('')}</div></section>`
  + `<section class="band red two"><div><h2 class="t1">On air.</h2><p class="lead">${T.HEARD[0][0]}, ${T.HEARD[0][1]}. ${T.HEARD[0][2]}</p><p class="acts"><a class="btn solid" href="${R}book/index.html?for=podcast">Invite me on your show <i aria-hidden="true">→</i></a></p></div><figure><img src="${up}photos/radio.jpg" alt="Matt in a cap and headphones at a radio station microphone" loading="lazy"></figure></section>`
  + `<section class="band"><h2 class="t1">Whatever the format.</h2><dl class="fmt">${T.FORMATS_SPEAK.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="acts"><a class="btn line-b" href="${R}about/index.html#bios">Bios to copy</a><a class="btn line-b" href="${up}photos/portrait.jpg" download>Download a photo</a></p></section>` });
const bios = `<section class="band ivory" id="bios"><h2 class="t1">Bios to copy.</h2><div class="bios">${C.BIOS.map(([n, b]) => `<div><h3>${n}</h3><p>${esc(b)}</p><button class="btn dark" type="button" data-copy>Copy</button></div>`).join('')}</div></section>`;
page('about', { title: 'About', key: 'about', ground: 'red', cls: 'about', body: (R, up) => top('hero', 'red', "I'm Matt. I help sport find new fans.", 'Through music, fashion, creators and games. From Cheshire, by way of four years playing college soccer in Florida. Now between London and Manchester.', '', `<img class="me" src="${up}photos/about-portrait.webp" width="1600" height="1600" alt="Matt King, in a black hoodie, looking straight at the camera">`)
  + `<section class="band night"><h2 class="t1">How I got here.</h2><ol class="route">${C.CAREER.map(([y, w, d]) => `<li><b>${y}</b><div><h3 class="t2">${w}</h3><p>${d}</p></div></li>`).join('')}</ol></section>`
  + `<section class="reel"><h2 class="t1">Out in it.</h2><div class="strip" tabindex="0" role="region" aria-label="Photos">${C.STANDS.map(([f, t, l]) => `<figure><img src="${up}photos/${f}" alt="${esc(t)}" loading="lazy"><figcaption><b>${esc(t)}</b> ${esc(l)}</figcaption></figure>`).join('')}</div></section>` + bios
  + `<section class="band night"><h2 class="t1">Asked a lot.</h2><div class="rules">${C.FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>` + end(R, "Let's talk.", `<a class="btn line-b" href="mailto:${C.EMAIL}">Email me</a>`) });
page('press', { title: 'Press', key: 'press', ground: 'ivory', body: (R, up) => top('record', 'ivory', 'On the record.', "Need a quote on sport or fashion? Send the question and your deadline, and I'll come back with a clear answer you can use word for word.", `<p class="acts"><a class="btn red" href="${R}book/index.html?for=press">Ask for a quote <i aria-hidden="true">→</i></a><a class="btn line-b" href="mailto:${C.EMAIL}?subject=Press%20comment">Email me</a></p><p class="small">Comments are my own views, not my employer's.</p>`)
  + `<section class="band night"><h2 class="t1">What's been written.</h2><div class="cuts">${C.PRESS.map(p => `<${p.url ? `a href="${p.url}"` : 'div'}><figure><img src="${up}photos/${p.img}" alt="${esc(p.alt)}" loading="lazy" style="object-position:${p.pos}"></figure><p class="small">${p.source}, ${p.date}</p><h3>${p.headline}</h3><p>${p.line}</p></${p.url ? 'a' : 'div'}>`).join('')}</div></section>` + bios });
page('book', { title: 'Book Matt', key: 'book', ground: 'night', js: 'book', cls: 'bk', body: () => `<form novalidate><h1 class="vh">Book Matt</h1>
<p class="say">Hi Matt, I'm <span class="nb"><label><span class="vh">Your name</span><input name="name" id="bk-name" autocomplete="name" placeholder="your name" required></label>.</span> I'd like to book you for <span class="nb"><label><span class="vh">What for</span><select name="for" id="bk-for"></select></label>,</span> <span class="nb"><label><span class="vh">When</span><select name="when" id="bk-when"><option>as soon as possible</option><option>in the next month</option><option>in the next few months</option><option selected>whenever suits</option></select></label>.</span> You can reach me on <span class="nb"><label><span class="vh">Your email or phone number</span><input name="reach" id="bk-reach" autocomplete="email" placeholder="email or phone" required></label>.</span></p>
<label class="note"><span>Anything else? A line or two is plenty.</span><textarea name="note" id="bk-note" rows="2"></textarea></label>
<input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" class="vh">
<p class="acts"><button class="btn red" type="submit">Send to Matt <i aria-hidden="true">→</i></button><span class="msg" role="status">Or email <a href="mailto:${C.EMAIL}">${C.EMAIL}</a></span></p></form><canvas aria-hidden="true"></canvas>` });
{ const i = all.indexOf(demo), n = all[i + 1]; page(`writing/${demo.slug}`, { title: demo.title, key: 'writing', ground: 'ivory', js: 'read', cls: 'paper', body: (R, up) => read(R, up, { k: `${demo.topic}, ${day(demo.date)}`, h: plain(demo.h1), dek: demo.dek, photo: demo.photo, cr: demo.credit, intro: demo.intro, body: demo.body, next: `<a class="next" href="${LIVE}writing/${n.slug}/"><span>Read next</span><b>${plain(n.h1)} <i aria-hidden="true">→</i></b></a>` }) }); }
console.log(`v2: ${all.length} articles, 9 pages`);
