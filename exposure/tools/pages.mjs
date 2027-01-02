// Writes the reading pages (about, thinking and each idea, writing and each article, work, speaking, press) as plain HTML, from the words in src/content.js.
// They are real pages, not drawn by script, so search engines and AI crawlers read everything on them.
// Run with `node tools/pages.mjs` (the build does it first). Edit the words in src/content.js, src/writing.js and posts/, not in the pages.
import { writeFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as C from '../src/content.js';
import * as W from '../src/writing.js';

const SITE = 'https://www.bymattking.com', root = fileURLToPath(new URL('..', import.meta.url));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = n => String(n).padStart(2, '0'), plain = s => s.replace(/<[^>]+>/g, '');
const PAGES = [['about', 'About'], ['thinking', 'The thinking'], ['writing', 'Writing'], ['work', 'The work'], ['speaking', 'Speaking'], ['press', 'Press']];
// The weekly writing: one file per article in posts/ (see posts/README.md), newest first
// Articles live at /writing/<slug>/. topic is Sport, Fashion, Culture or Brands (one each); idea is optional.
const POSTS = (await Promise.all(readdirSync(`${root}posts`).filter(f => /^\d{4}-\d\d-\d\d-.+\.js$/.test(f)).sort().reverse()
  .map(async f => ({ file: f, ...(await import(pathToFileURL(`${root}posts/${f}`).href)).default })))).sort((a, b) => `${b.date} ${b.time || '00:00'}`.localeCompare(`${a.date} ${a.time || '00:00'}`) || b.file.localeCompare(a.file));
const TOPICS = ['Sport', 'Fashion', 'Culture', 'Brands'];
for (const w of POSTS) {
  if (!TOPICS.includes(w.topic)) throw new Error(`posts/${w.file}: topic must be one of ${TOPICS.join(', ')}`);
}
// topic pages: W.TOPIC_PAGES, one per topic. The pills on the writing page link to them.
const TP = W.TOPIC_PAGES, topicOf = w => TP.find(t => t.key === w.topic);
for (const t of TP) if (POSTS.some(w => w.slug === t.slug)) throw new Error(`topic page ${t.slug} has the same address as an article`);
// the row of pills: All, then each topic. R is the way to /writing/ from the page; here is the topic being shown, if any.
const pills = (R, here) => `<nav class="wr-filter" aria-label="Topics" data-r="fade"><a class="mono${here ? '' : ' on'}" href="${R || './'}"${here ? '' : ' aria-current="page"'}>All</a>${TP.map(t => `<a class="mono${t === here ? ' on' : ''}" href="${R}${t.slug}/"${t === here ? ' aria-current="page"' : ''}>${esc(t.name)}</a>`).join('')}</nav>`;
const ALL = W.IDEAS, ideaName = id => ALL.find(a => a.id === id).name;

// Structured data: tells search engines and AI tools, in their own language, who Matt is and what each page is.
const ME = `${SITE}/#matt`;
const day = (d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', o);
const person = () => ({ '@type': 'Person', '@id': ME, name: C.PERSON.name, url: `${SITE}/`, image: `${SITE}/photos/portrait.jpg`, description: C.DESCRIPTOR,
  jobTitle: C.PERSON.jobTitle, worksFor: { '@type': 'Organization', name: C.PERSON.employer[0], url: C.PERSON.employer[1] },
  alumniOf: { '@type': 'CollegeOrUniversity', name: C.PERSON.alumni }, workLocation: C.PERSON.based.map(name => ({ '@type': 'Place', name: `${name}, UK` })), knowsAbout: C.PERSON.knowsAbout, sameAs: [C.LINKEDIN, C.INSTAGRAM] });
// The companies on Matt's route, with their real logos, so search engines and AI tools don't guess (80 Four's is often confused).
const ORGS = [
  { '@type': 'Organization', '@id': `${SITE}/#80-four`, name: '80 Four', description: 'A sport, health and lifestyle marketing agency, co-founded in 2025 by Matt King, James Parker-Aiken and Emily Martin. Finalist, Circle Networks Start Up of the Year 2025.',
    logo: `${SITE}/logos/80-four.png`, image: `${SITE}/logos/80-four.png`, foundingDate: '2025', sameAs: ['https://www.linkedin.com/company/80four'], founder: [{ '@id': ME }, { '@type': 'Person', name: 'James Parker-Aiken' }, { '@type': 'Person', name: 'Emily Martin' }] },
];
const ld = graph => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [...graph, ...ORGS] }).replace(/</g, '\\u003c')}</script>`;
const pageLd = (path, title, desc, extra = [], type) => ld([person(), { '@type': type || (path === 'about' ? 'ProfilePage' : 'WebPage'), '@id': `${SITE}/${path}/`, url: `${SITE}/${path}/`, name: title, description: desc,
  isPartOf: { '@id': `${SITE}/#site` }, about: { '@id': ME }, ...(path === 'about' ? { mainEntity: { '@id': ME } } : {}) }, ...extra]);
const crumbs = list => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}/${path ? path + '/' : ''}` })) });
export const SITE_LD = (title, desc, path = '') => ld([person(), { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: 'Matt King', publisher: { '@id': ME } },
  { '@type': 'WebPage', '@id': path.startsWith('http') ? path : `${SITE}/${path}`, url: path.startsWith('http') ? path : `${SITE}/${path}`, name: title, description: desc, isPartOf: { '@id': `${SITE}/#site` }, about: { '@id': ME } }]);

const top = (h2, count, note) => `<header class="v-top mono" data-r="fade"><h2>${h2}</h2><span>${count || ''}</span><span>${note || ''}</span></header>`;
const lg = (name, file) => `<span class="lg" role="img" aria-label="${esc(name)}" style="-webkit-mask-image:url(../logos/${file});mask-image:url(../logos/${file})"></span>`;

const deepen = (s, n) => n < 2 ? s : s.replace(/(href|src|data-root)="\.\.\//g, `$1="${'../'.repeat(n)}`).replace(/url\(\.\.\//g, `url(${'../'.repeat(n)}`);
function shell({ id, path = id, crumb, title, desc, h1, lead, body, next, ldExtra, ldType, image, cls = '', hero, after = '' }) {
  const url = `${SITE}/${path}/`, at = PAGES.findIndex(p => p[0] === id);
  const depth = path.split('/').length;
  return deepen(`<!DOCTYPE html>
<html lang="en" data-look="walnut" class="v2 pg${cls ? ' ' + cls : ''}" data-root="../">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0f0a07">
<title>${esc(title)} | Matt King, sports and fashion marketing</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${ldType === 'Article' ? 'article' : 'website'}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)} | Matt King">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:site_name" content="Matt King">
<meta property="og:image" content="${image ? `${SITE}/photos/${image}` : `${SITE}/og.jpg`}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="Matt King: writing" href="${SITE}/feed.xml">
${pageLd(path, title, desc, ldExtra, ldType === 'Article' ? 'WebPage' : ldType)}
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<!-- Written by tools/pages.mjs from src/content.js. Edit the words there, then run the build. -->
<canvas class="field" data-field aria-hidden="true"></canvas>
<div class="grain" data-grain aria-hidden="true"></div>
<svg class="defs" width="0" height="0" aria-hidden="true"><defs data-defs></defs></svg>

<header class="hd">
  <a class="hd-name" href="../" aria-label="Matt King — home">Matt King</a>
  <nav class="hd-label hd-nav mono" aria-label="Pages">${PAGES.map(([k, n]) => `<a href="../${k}/"${k === id ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
  <div class="hd-right">
    <a class="hd-cta hd-world" href="https://world.bymattking.com/">The world</a>
    <a class="hd-cta v-cta-red" href="../book/">Book Matt</a>
  </div>
  <div class="hd-bar" aria-hidden="true"><i data-bar></i></div>
</header>

<main>
${hero || `<section class="pg-hero" data-theme="raven" data-blob=".28,.9,1,.12" data-energy=".8">
  <p class="mono pg-crumb" data-r="fade">${crumb || `<span><a href="../">Matt King</a> / ${esc(PAGES[at][1])}</span><span>${pad(at + 1)} / ${pad(PAGES.length)}</span>`}</p>
  <h1 class="pg-h1" data-r="smear" data-split data-smear="50" style="--d:.1s">${h1}</h1>
  ${after ? `<div class="pg-lead-row"><p class="pg-lead" data-r="fade" style="--d:.4s">${lead}</p>${after}</div>` : `<p class="pg-lead" data-r="fade" style="--d:.4s">${lead}</p>`}
</section>`}
%%BODY%%
<section class="pg-next" data-theme="poppy" data-blob=".5,.5,.5,.5" data-energy=".9">
  <p class="mono" data-r="fade">Next</p>
  <a class="pg-next-a" href="../${next[0]}/" data-r="fade"><span>${next[1]}</span><i aria-hidden="true">→</i></a>
  <div class="pg-next-foot" data-r="fade">
    <a class="btn" href="../book/"><span>Book Matt</span><i aria-hidden="true">→</i></a>
    <nav class="pg-all" aria-label="All pages"><a href="../">Home</a>${PAGES.map(([k, n]) => `<a href="../${k}/">${n}</a>`).join('')}<a href="https://world.bymattking.com/">The virtual world</a></nav>
    <p class="pg-contact"><a href="mailto:${C.EMAIL}">${C.EMAIL}</a><a href="${C.LINKEDIN}" rel="noopener">LinkedIn ↗</a><a href="${C.INSTAGRAM}" rel="noopener">Instagram ↗</a></p>
  </div>
</section>
</main>
<script type="module" src="/src/page.js"></script>
<!-- visitor counts: Vercel Web Analytics, no cookies -->
<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
<script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
`, depth).replace('%%BODY%%', () => body);
}


/* ---------- writing: blocks, idea cards, the sign-up */
// a credit for an image that isn't Matt's: [who, link]
const credit = c => c ? ` <span class="ar-credit">Image: ${c[1] ? `<a href="${c[1]}" target="_blank" rel="noopener">${esc(c[0])}</a>` : esc(c[0])}</span>` : '';
const slug = t => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const toc = list => `<nav class="ar-toc" aria-label="In this piece"><p class="mono">In this piece</p><ol>${list.filter(([k]) => k === 'h' || k === 'rank').map(([k, v]) => k === 'rank' ? `<li><a class="rk" data-n="${pad(v.n)}" href="#${slug(v.n + '-' + v.t)}">${v.t}</a></li>` : `<li><a href="#${slug(v)}">${v}</a></li>`).join('')}</ol></nav>`;
const XLOGO = '<svg class="f" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.2 2.3h3.4l-7.4 8.4 8.7 11.5h-6.8l-5.3-7-6.1 7H1.3l7.9-9L.9 2.3h7l4.8 6.4 5.5-6.4Zm-1.2 17.9h1.9L6.9 4.2H4.9l12.1 16Z"/></svg>';
const SOC = { x: ['X', XLOGO], tiktok: ['TikTok'], instagram: ['Instagram'], threads: ['Threads'], reddit: ['Reddit'], youtube: ['YouTube'], linkedin: ['LinkedIn'] };
// line icons drawn to look like each app's own buttons
const ico = (d, f) => `<svg viewBox="0 0 24 24" aria-hidden="true"${f ? ' class="f"' : ''}><path d="${d}"/></svg>`;
const IC = {
  reply: ico('M3.5 11.2c0-4.3 3.5-7.7 7.8-7.7h1.6c4.3 0 7.6 3.5 7.6 7.8 0 2.9-1.6 5.5-4.1 6.8l-6.6 3.4v-2.8h-.6c-3.3 0-5.7-3.2-5.7-7.5z'),
  repost: ico('M4.5 10V8.5a2.5 2.5 0 0 1 2.5-2.5h12m-3-3 3 3-3 3M19.5 14v1.5A2.5 2.5 0 0 1 17 18H5m3 3-3-3 3-3'),
  like: ico('M12 20.3s-7.6-4.6-9.3-9.3C1.5 7.6 3.6 4.2 7 4.2c2.2 0 3.6 1.3 5 3.1 1.4-1.8 2.8-3.1 5-3.1 3.4 0 5.5 3.4 4.3 6.8-1.7 4.7-9.3 9.3-9.3 9.3z'),
  views: ico('M5 20v-7M10 20V5M15 20v-10M20 20v-4'),
  save: ico('M6 3.5h12v17l-6-4.2-6 4.2z'),
  share: ico('M12 3.5v12M7 8.5l5-5 5 5M4.5 14v6h15v-6'),
  comment: ico('M20.7 16.2A9 9 0 1 0 17.3 19.6L21.5 21z'),
  send: ico('M21.5 2.5 10.3 13.7M21.5 2.5 14.5 21.5l-4.2-7.8-7.8-4.2z'),
  more: ico('M5 12h.01M12 12h.01M19 12h.01'),
  tick: ico('M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.97-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.97-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z', 1),
};
// how each platform shows its numbers under a comment
const socFoot = (on, c) => { const n = (sym, x) => x ? `<span>${sym} ${esc(x)}</span>` : '';
  const parts = on === 'reddit' ? [n('▲', c.likes), n('💬', c.replies), c.date && `<span>${esc(c.date)}</span>`]
    : on === 'youtube' ? [c.date && `<span>${esc(c.date)}</span>`, n('👍', c.likes), n('Replies', c.replies)]
    : on === 'linkedin' ? [n('👍', c.likes), n('Comments', c.replies), c.date && `<span>${esc(c.date)}</span>`]
    : [c.date && `<span>${esc(c.date)}</span>`, c.replies ? `<span>${esc(c.replies)} replies</span>` : '<span>Reply</span>', `<span class="soc-heart">${IC.like}${c.likes ? ` ${esc(c.likes)}` : ''}</span>`];
  const got = parts.filter(Boolean).join(''); return got || c.link ? `<footer>${got}${c.link ? `<a href="${c.link}" target="_blank" rel="noopener">View post</a>` : ''}</footer>` : ''; };
// real Instagram posts, embedded with Instagram's own player so the video plays on the page: ['embed', { via: ['Instagram', 'https://www.instagram.com/gustavburton/'], caption, posts: [{ on: 'instagram', url: 'https://www.instagram.com/reel/ID/' }] }]
// Use the clean post link (no ?lqvp= or other share tracking). If a post cannot be embedded, use a 'social' card instead.
const embedOne = c => c.on === 'tiktok'
  ? `<blockquote class="tiktok-embed" cite="${c.url}" data-video-id="${c.url.split('/video/')[1].split(/[/?]/)[0]}"><section><a href="${c.url}" target="_blank" rel="noopener">Watch this video on TikTok ↗</a></section></blockquote>`
  : `<blockquote class="instagram-media" data-instgrm-permalink="${c.url}?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14" data-instgrm-captioned><a href="${c.url}" target="_blank" rel="noopener">Watch this post on Instagram ↗</a></blockquote>`;
const embedJs = { instagram: 'https://www.instagram.com/embed.js', tiktok: 'https://www.tiktok.com/embed.js' };
const embed = v => `<figure class="ar-emb${v.posts.length > 1 ? ' many' : ''}"><div class="ar-emb-g">${v.posts.map(embedOne).join('')}</div>${v.caption || v.via ? `<figcaption>${v.caption || ''}${v.via ? ` <span class="ar-credit">Source: ${v.via[1] ? `<a href="${v.via[1]}" target="_blank" rel="noopener">${esc(v.via[0])}</a>` : esc(v.via[0])}</span>` : ''}</figcaption>` : ''}${[...new Set(v.posts.map(c => c.on || 'instagram'))].map(k => `<script async src="${embedJs[k]}"></script>`).join('')}</figure>`;
// social posts, shown the way they look on the app: ['social', { via: ['HuffPost UK', 'https://...'], caption, posts: [{ on: 'x', name, handle, verified, sub, text, media, date, likes, replies, reposts, views, link, avatar }] }]
// Only ever real posts, word for word, with the source they were found in. Only fill in numbers (likes, views...) you actually saw; leave them out otherwise.
// 'sub' is the line above the post (a subreddit, "Replying to @spotify", a video title). 'media' is a photo file shown in the post (an Instagram post's picture).
// 'avatar' is an optional photo file; otherwise the card shows their initial. 'verified: true' adds the blue tick, only if the account really has one.
// a post quoted inside an X post: quote: { name, handle, verified, avatar, date, text, media }
const quoted = (q, R) => `<div class="soc-quote"><header>${q.avatar ? `<img class="soc-av" src="${R}photos/${q.avatar}" alt="" loading="lazy">` : ''}<p><b>${esc(q.name || q.handle)}${q.verified ? `<i class="soc-tick">${IC.tick}</i>` : ''}</b>${q.name ? `<span>${esc(q.handle)}${q.date ? ` · ${esc(q.date)}` : ''}</span>` : ''}</p></header><p class="soc-t">${q.text}</p>${q.media ? `<img class="soc-media" src="${R}photos/${q.media}" alt="${esc(q.alt || '')}" loading="lazy">` : ''}</div>`;
const social = (v, R) => { const one = c => { const on = c.on || 'x', [plat, icon] = SOC[on] || [on], who = (c.name || c.handle || '?').replace(/^[@u/]+/, '');
    const hue = [...who].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7), tick = c.verified ? `<i class="soc-tick" title="Verified">${IC.tick}</i>` : '';
    const av = c.avatar ? `<img class="soc-av" src="${R}photos/${c.avatar}" alt="" loading="lazy">` : `<span class="soc-av" style="--h:${hue}" aria-hidden="true">${esc(who[0].toUpperCase())}</span>`;
    const n = (k, x) => `<span>${IC[k]}${x ? `<b>${esc(x)}</b>` : ''}</span>`;
    const view = c.link ? `<a class="soc-link" href="${c.link}" target="_blank" rel="noopener">View on ${esc(plat)}</a>` : '';
    if (on === 'x') return `<article class="soc soc-x soc-post" data-r="fade">${c.sub ? `<p class="soc-sub">${esc(c.sub)}</p>` : ''}<header>${av}<p class="soc-who">${c.name ? `<b>${esc(c.name)}${tick}</b><span>${esc(c.handle || '')}</span>` : `<b>${esc(c.handle)}${tick}</b>`}</p><i class="soc-on" title="X">${XLOGO}</i></header>
    <p class="soc-t">${c.text}</p>${c.media ? `<img class="soc-media" src="${R}photos/${c.media}" alt="" loading="lazy">` : ''}${c.quote ? quoted(c.quote, R) : ''}${c.date ? `<p class="soc-when">${esc(c.date)}${c.views ? ` · <b>${esc(c.views)}</b> Views` : ''}</p>` : ''}
    <footer class="soc-acts">${n('reply', c.replies)}${n('repost', c.reposts)}${n('like', c.likes)}${c.date ? '' : n('views', c.views)}${n('save', c.saves)}${n('share')}</footer>${view}</article>`;
    if (on === 'instagram' && c.media) { const u = (c.handle || who).replace(/^@/, ''); return `<article class="soc soc-instagram soc-post" data-r="fade"><header>${av}<p class="soc-who"><b>${esc(u)}${tick}</b></p><i class="soc-more">${IC.more}</i></header>
    <img class="soc-media" src="${R}photos/${c.media}" alt="" loading="lazy">
    <div class="soc-ig"><footer class="soc-acts">${n('like')}${n('comment')}${n('send')}<span class="soc-save">${IC.save}</span></footer>${c.likes ? `<p class="soc-likes">${esc(c.likes)} likes</p>` : ''}
    <p class="soc-t"><b>${esc(u)}</b> ${c.text}</p>${c.replies ? `<p class="soc-when">View all ${esc(c.replies)} comments</p>` : ''}${c.date ? `<p class="soc-when soc-date">${esc(c.date)}</p>` : ''}${view}</div></article>`; }
    return `<article class="soc soc-${esc(on)}" data-r="fade">${c.sub ? `<p class="soc-sub">${esc(c.sub)}</p>` : ''}<header>${av}<p>${c.name ? `<b>${esc(c.name)}${tick}</b>` : ''}${c.handle ? `<span>${esc(c.handle)}</span>` : ''}</p><i class="soc-on" title="${esc(plat)}">${icon || esc(plat)}</i></header>
    <p class="soc-t">${c.text}</p>${socFoot(on, c)}</article>`; };
  return `<figure class="ar-soc${v.posts.length > 1 ? ' many' : ''}">${v.posts.map(one).join('')}${v.caption || v.via ? `<figcaption>${v.caption || ''}${v.via ? ` <span class="ar-credit">Source: ${v.via[1] ? `<a href="${v.via[1]}" target="_blank" rel="noopener">${esc(v.via[0])}</a>` : esc(v.via[0])}</span>` : ''}</figcaption>` : ''}</figure>`; };
const blocks = (list, R = '../../') => list.map(([k, v]) => k === 'h' ? `<h2 class="ar-h" id="${slug(v)}" data-r="fade">${v}</h2>`
  : k === 'stat' ? `<figure class="ar-stat" data-r="fade"><b>${esc(v[0])}</b><figcaption>${v[1]}${v[2] ? `<span class="mono">${esc(v[2])}</span>` : ''}</figcaption></figure>`
  : k === 'stats' ? `<figure class="ar-stats${v[2].some(([n]) => String(n).length > 3) ? ' long' : ''}" data-r="fade"><figcaption class="mono"><span>${esc(v[0])}</span><span>${esc(v[1] || '')}</span></figcaption><dl>${v[2].map(([n, what], i) => `<div style="--i:${i}"><dt>${esc(n)}</dt><dd>${esc(what)}</dd></div>`).join('')}</dl></figure>`
  : k === 'rank' ? `<section class="ar-rank" id="${slug(v.n + '-' + v.t)}" data-r="fade"><p class="ar-rank-n" aria-hidden="true">${pad(v.n)}</p><div class="ar-rank-b"><p class="mono ar-rank-k">${esc(v.k)}</p><h2 class="ar-rank-t"><span class="sr">${v.n}. </span>${v.t}</h2>${v.img ? `<figure class="ar-rank-ph"><img src="${R}photos/${v.img[0]}" alt="${esc(v.img[1])}" loading="lazy" decoding="async"><figcaption>${credit(v.img[2]).trim()}</figcaption></figure>` : ''}${v.p.map(x => `<p>${x}</p>`).join('')}<p class="ar-rank-steal"><span class="mono">Steal this</span>${v.steal}</p>${v.link ? `<a class="mono ar-rank-go" href="${v.link[1]}">${esc(v.link[0])} <i aria-hidden="true">→</i></a>` : ''}</div></section>`
  : k === 'callout' ? `<aside class="ar-call" data-r="fade"><p class="mono">${esc(v[0])}</p><p>${v[1]}</p></aside>`
  : k === 'img' ? `<figure class="ar-ph ar-in${v[4] === 'tall' ? ' ar-tall' : ''}" data-r="fade"><img src="${R}photos/${v[0]}" alt="${esc(v[2] || '')}" loading="lazy" decoding="async"><figcaption>${v[1]}${credit(v[3])}</figcaption></figure>`
  : k === 'video' ? `<figure class="ar-ph ar-in ar-tall ar-vid" data-r="fade"><video src="${R}video/${v.file}.mp4" poster="${R}video/${v.file}.jpg" aria-label="${esc(v.alt)}" controls playsinline preload="metadata">${v.captions ? `<track kind="captions" src="${R}video/${v.file}.vtt" srclang="en" label="English" default>` : ''}</video><figcaption>${v.caption} <span class="ar-credit">Video: <a href="${v.credit[1]}" target="_blank" rel="noopener">${esc(v.credit[0])}</a></span></figcaption></figure>`
  : k === 'social' ? social(v, R)
  : k === 'embed' ? embed(v)
  : k === 'p' ? `<p data-r="fade">${v}</p>`
  : k === 'q' ? `<blockquote class="ar-q" data-r="fade"><p>${v}</p></blockquote>`
  : k === 'list' ? `<ul class="ar-list" data-r="fade">${v.map(x => `<li>${x}</li>`).join('')}</ul>`
  : k === 'faq' ? `<dl class="pg-faq ar-faq" data-r="fade">${v.map(([q, a]) => `<div><dt>${q}</dt><dd>${a}</dd></div>`).join('')}</dl>`
  : `<ol class="ar-steps">${v.map(([t, d], i) => `<li data-r="fade"><span class="mono">${pad(i + 1)}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol>`).join('\n');
const dims = f => { try { const b = readFileSync(new URL('../public/photos/' + f, import.meta.url)); let i = 2;
  while (i < b.length) { if (b[i] !== 0xFF) { i++; continue; } const m = b[i + 1]; if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } } catch {} return [4, 5]; };
const minutes = a => Math.max(2, Math.round(words(a) / 220));
const words = a => (String(a.intro || '') + ' ' + blocks(a.body)).replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
for (const a of ALL) a.read = minutes(a); // idea pages: reading time from the words, like the articles
// a card for one idea or column. R is how far up the site root is from the page the card sits on.
const card = (a, R, i = 0) => `<a class="pg-feat${a.photo ? '' : ' no-ph'}" href="${R}thinking/${a.id}/" data-r="fade" style="--d:${i * 0.08}s">
  ${a.photo ? `<figure><img src="${R}photos/${a.photo[0]}" alt="${esc(a.photo[3])}" loading="lazy" decoding="async"${a.photo[4] ? ` style="object-position:${a.photo[4]}"` : ''}></figure>` : ''}
  <div><p class="mono">${a.n ? `${a.n} · ` : ''}${esc(a.kind)}</p><h3>${a.title.join(' ')}</h3><p>${esc(a.define)}</p><span class="mono pg-feat-go">Read · ${a.read} min <i aria-hidden="true">→</i></span></div></a>`;
// a card for one piece of writing
const pcard = (w, R, i = 0) => `<a class="pg-feat" href="${R}writing/${w.slug}/" data-topic="${w.topic}" data-r="fade" style="--d:${i * 0.08}s">
  ${w.photo ? `<figure><img src="${R}photos/${w.photo[0]}" alt="${esc(w.photo[3])}" loading="lazy" decoding="async"${w.photo[4] ? ` style="object-position:${w.photo[4]}"` : ''}></figure>` : ''}
  <div><p class="mono">${day(w.date, { day: 'numeric', month: 'short', year: 'numeric' })} · ${esc(w.topic)}</p><h3>${w.h1}</h3><p>${esc(w.dek)}</p><span class="mono pg-feat-go">Read · ${minutes(w)} min <i aria-hidden="true">→</i></span></div></a>`;
const signup = R => W.SUBSTACK ? `<section class="v-sec pg-sign" data-theme="sky" data-blob=".8,.3,.2,.8" data-energy=".6">
  ${top('The newsletter', '', 'One idea a month')}
  <div class="pg-split"><div><h2 class="pg-h3" data-r="fade">New ideas, <em>first.</em></h2><p class="pg-p" data-r="fade">One essay a month on how sport finds its next fans. Free, and easy to leave.</p></div>
  <iframe class="pg-sub" src="${W.SUBSTACK}/embed" title="Sign up to the newsletter" loading="lazy" frameborder="0" scrolling="no"></iframe></div>
</section>` : '';

/* ---------- each idea: its own page */
const articles = ALL.map((a, i) => {
  const path = `thinking/${a.id}`, nx = ALL[i + 1], title = `${a.name}${a.kind === 'Column' ? '' : ': ' + a.kind.toLowerCase()}`;
  const others = ALL.filter(x => x !== a), feeds = POSTS.filter(w => w.idea === a.id).slice(0, 3);
  return [path, shell({
    id: 'thinking', path, title: a.name, desc: a.desc, image: a.photo?.[0], ldType: 'Article', cls: 'ar-page',
    crumb: `<span><a href="../">Matt King</a> / <a href="../thinking/">The thinking</a> / ${esc(a.kind)}</span><span>${a.read} min read</span>`,
    h1: a.title.join(' '), lead: esc(a.define), next: nx ? [`thinking/${nx.id}`, nx.name] : ['thinking', 'The thinking'],
    ldExtra: [{ '@type': 'Article', '@id': `${SITE}/${path}/#article`, headline: a.name, description: a.desc, author: { '@id': ME }, publisher: { '@id': ME },
      datePublished: W.PUBLISHED, dateModified: W.PUBLISHED, image: a.photo ? `${SITE}/photos/${a.photo[0]}` : undefined, mainEntityOfPage: `${SITE}/${path}/`, wordCount: words(a),
      about: { '@type': 'DefinedTerm', name: a.name, description: a.define, inDefinedTermSet: `${SITE}/thinking/` } },
      crumbs([['Matt King', ''], ['The thinking', 'thinking'], [a.name, path]])],
    body: `
<section class="v-sec ar" data-theme="raven" data-blob=".9,.6,.1,.1" data-energy=".5">
  <div class="ar-wrap">
    <aside class="ar-side" data-r="fade">
      ${toc(a.body)}
      <p class="mono ar-meta"><span>By <a href="../../about/">Matt King</a></span><span>${new Date(W.PUBLISHED).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</span><span>${a.read} min read</span></p>
    </aside>
    <article class="ar-body">
      ${a.photo ? `<figure class="ar-ph" data-r="fade"><img src="../../photos/${a.photo[0]}" alt="${esc(a.photo[3])}" decoding="async"${a.photo[4] ? ` style="object-position:${a.photo[4]}"` : ''}><figcaption><b>${esc(a.photo[1])}</b> ${esc(a.photo[2])}${credit(a.credit)}</figcaption></figure>` : ''}
      <p class="ar-intro" data-r="fade">${esc(a.intro)}</p>
      ${blocks(a.body)}
      <footer class="ar-by" data-r="fade"><img src="../../photos/portrait.jpg" alt="" loading="lazy"><div><b>Matt King</b><p>${esc(C.DESCRIPTOR)} <a href="../../about/">More about Matt</a> · <a href="../../speaking/">Talks</a></p></div></footer>
    </article>
  </div>
</section>
${feeds.length ? `<section class="v-sec" data-theme="raven" data-blob=".85,.8,.1,.3" data-energy=".6">
  ${top('Writing on this idea', pad(feeds.length), '<a href="../../writing/">All writing</a>')}
  <div class="pg-feats">${feeds.map((w, k) => pcard(w, '../../', k)).join('')}</div>
</section>` : ''}
${signup('../../')}
<section class="v-sec" data-theme="raven" data-blob=".1,.2,.92,.85" data-energy=".6">
  ${top('The other ideas', '', '<a href="../">All the thinking</a>')}
  <div class="pg-feats">${others.map((o, k) => card(o, '../../', k)).join('')}</div>
</section>`,
  })];
});

/* ---------- writing: the hub */
const [lead, ...rest] = POSTS, shown = TOPICS.filter(t => rest.some(w => w.topic === t));
const writingHub = shell({
  id: 'writing', title: 'Writing on sport, fashion and culture',
  desc: "Weekly writing by Matt King on what's going on in sport, fashion, marketing and culture, and the plays worth stealing from it.",
  h1: 'The <em class="hi">writing.</em>', lead: "What's going on in sport, fashion, marketing and culture, and what's worth stealing from it. A new piece every week.", next: ['work', 'The work'],
  ldExtra: [{ '@type': 'Blog', '@id': `${SITE}/writing/#blog`, name: 'Matt King: writing', url: `${SITE}/writing/`, author: { '@id': ME }, publisher: { '@id': ME },
    blogPost: POSTS.map(w => ({ '@type': 'BlogPosting', headline: w.title, url: `${SITE}/writing/${w.slug}/`, datePublished: w.date, author: { '@id': ME } })) }],
  body: `
${lead ? `<section class="v-sec" id="latest" data-theme="raven" data-blob=".9,.6,.1,.1" data-energy=".6">
  ${top('Latest', day(lead.date, { day: 'numeric', month: 'short', year: 'numeric' }), esc(lead.topic))}
  <a class="wr-lead" href="../writing/${lead.slug}/" data-r="fade">
    ${lead.photo ? `<figure><img src="../photos/${lead.photo[0]}" alt="${esc(lead.photo[3])}" decoding="async"${lead.photo[4] ? ` style="object-position:${lead.photo[4]}"` : ''}></figure>` : ''}
    <div><p class="mono">${day(lead.date)} · ${esc(lead.topic)} · ${minutes(lead)} min read</p><h2>${lead.h1}</h2><p>${esc(lead.dek)}</p><span class="btn"><span>Read it</span><i aria-hidden="true">→</i></span></div>
  </a>
</section>` : ''}
${rest.length ? `<section class="v-sec" id="all" data-theme="raven" data-blob=".1,.2,.92,.85" data-energy=".6">
  ${top('More writing', pad(rest.length), 'Newest first')}
  ${pills('')}
  <div class="pg-feats" data-feed>${rest.map((w, i) => pcard(w, '../', i % 3)).join('')}</div>
</section>` : ''}
${signup('../')}`,
});

/* ---------- each article: its own page */
const postPages = POSTS.map((w, i) => {
  const path = `writing/${w.slug}`, older = POSTS[i + 1], idea = w.idea && ALL.find(a => a.id === w.idea), url = `${SITE}/${path}/`;
  // keep reading: the same topic first, then the same idea, newest first within each
  const tp = topicOf(w), near = x => (x.topic === w.topic ? 2 : 0) + (w.idea && x.idea === w.idea ? 1 : 0);
  const more = POSTS.filter(x => x !== w).map((x, k) => [x, near(x), k]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).slice(0, 3).map(([x]) => x), fill = more.length < 3 ? ALL.filter(a => a !== idea).slice(0, 3 - more.length) : [];
  const share = [['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`], ['X', `https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(w.title)}`]];
  const [pw, ph] = w.photo ? dims(w.photo[0]) : [0, 0], wide = pw > ph;
  const hero = `<section class="pg-hero wr-hero${w.photo ? (wide ? (pw >= 1000 ? ' cine' : ' wide') : ' tall') : ' bare'}" data-theme="raven" data-blob=".28,.9,1,.12" data-energy=".8">
  <p class="mono pg-crumb" data-r="fade"><span><a href="../">Matt King</a> / <a href="../writing/">Writing</a> / <a href="../writing/${tp.slug}/">${esc(w.topic)}</a></span><span>N<sup>o</sup> ${pad(POSTS.length - i)}</span></p>
  ${w.photo ? `<img class="wr-glow" src="../photos/${w.photo[0]}" alt="" aria-hidden="true" decoding="async">` : ''}
  <div class="wr-words">
    <p class="mono wr-kick" data-r="fade"><i aria-hidden="true"></i><a href="../writing/${tp.slug}/">${esc(w.topic)}</a></p>
    <h1 class="pg-h1" data-r="smear" data-split data-smear="50" style="--d:.1s">${w.h1}</h1>
    <p class="pg-lead" data-r="fade" style="--d:.4s">${esc(w.dek)}</p>
    <p class="mono wr-by" data-r="fade" style="--d:.55s"><span>By <a href="../about/" rel="author">Matt King</a></span><time datetime="${w.date}">${day(w.date)}</time><span>${minutes(w)} min read</span></p>
  </div>
  ${w.photo ? `<figure class="wr-cover" data-tilt><div><img src="../photos/${w.photo[0]}" alt="${esc(w.photo[3])}" width="${pw}" height="${ph}" decoding="async" fetchpriority="high"${w.photo[4] ? ` style="object-position:${w.photo[4]}"` : ''}></div><figcaption><b>${esc(w.photo[1])}</b> ${esc(w.photo[2])}${credit(w.credit)}</figcaption></figure>` : ''}
</section>`;
  return [path, shell({
    hero,
    id: 'writing', path, title: w.title, desc: w.dek, image: w.photo?.[0], ldType: 'Article', cls: 'ar-page wr-page',
    crumb: `<span><a href="../">Matt King</a> / <a href="../writing/">Writing</a> / ${esc(w.topic)}</span><span>${day(w.date)}</span>`,
    h1: w.h1, lead: esc(w.dek), next: older ? [`writing/${older.slug}`, plain(older.h1).replace(/\.$/, '')] : ['writing', 'All the writing'],
    ldExtra: [{ '@type': 'BlogPosting', '@id': `${url}#article`, headline: w.title, description: w.dek, author: { '@id': ME }, publisher: { '@id': ME }, datePublished: w.date, dateModified: w.updated || w.date,
      image: w.photo ? `${SITE}/photos/${w.photo[0]}` : undefined, mainEntityOfPage: url, wordCount: words(w), isPartOf: { '@id': `${SITE}/writing/#blog` }, articleSection: w.topic,
      about: idea ? { '@type': 'DefinedTerm', name: idea.name, description: idea.define, url: `${SITE}/thinking/${idea.id}/` } : undefined },
      crumbs([['Matt King', ''], ['Writing', 'writing'], [w.title, path]]),
      ...w.body.filter(([k]) => k === 'faq').map(([, v]) => ({ '@type': 'FAQPage', mainEntity: v.map(([q, a]) => ({ '@type': 'Question', name: plain(q), acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) }))],
    body: `
<section class="v-sec ar" data-theme="raven" data-blob=".9,.6,.1,.1" data-energy=".5">
  <div class="ar-wrap">
    <aside class="ar-side" data-r="fade">
      ${idea ? `<a class="ar-part" href="../../thinking/${idea.id}/"><span class="mono">Connects to the idea</span><b>${esc(idea.name)}</b><i aria-hidden="true">→</i></a>` : ''}
      ${toc(w.body)}
      <p class="mono ar-share ar-topics"><span>Topic</span><a href="../${tp.slug}/">${esc(tp.name)}</a></p>
      <p class="mono ar-share"><span>Share</span>${share.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n} ↗</a>`).join('')}<button type="button" class="mono" data-copy-link="${url}">Copy link</button></p>
    </aside>
    <article class="ar-body">
      ${w.intro ? `<p class="ar-intro" data-r="fade">${w.intro}</p>` : ''}
      ${blocks(w.body)}
      ${idea ? `<a class="ar-idea" href="../../thinking/${idea.id}/" data-r="fade"><span class="mono">${idea.n} · The idea behind it</span><b>${idea.title.join(' ')}</b><span>${esc(idea.define)}</span><span class="mono pg-feat-go">Read the idea <i aria-hidden="true">→</i></span></a>` : ''}
      <footer class="ar-by" data-r="fade"><img src="../../photos/portrait.jpg" alt="" loading="lazy"><div><b>Matt King</b><p>${esc(C.DESCRIPTOR)} <a href="../../about/">More about Matt</a> · <a href="../../speaking/">Talks</a></p></div></footer>
    </article>
  </div>
</section>
${signup('../../')}
<section class="v-sec" data-theme="raven" data-blob=".1,.2,.92,.85" data-energy=".6">
  ${top('Keep reading', '', `<a href="../${tp.slug}/">More on ${esc(tp.name)}</a>`)}
  <div class="pg-feats">${more.map((x, k) => pcard(x, '../../', k)).join('')}${fill.map((a, k) => card(a, '../../', more.length + k)).join('')}</div>
</section>`,
  })];
});

/* ---------- topic pages: every article on one topic, at /writing/<slug>/ */
const topicPages = TP.map((t, i) => {
  const path = `writing/${t.slug}`, url = `${SITE}/${path}/`, list = POSTS.filter(w => w.topic === t.key), nx = TP[(i + 1) % TP.length];
  return [path, shell({
    id: 'writing', path, title: t.title, desc: t.desc, ldType: 'CollectionPage', image: list[0]?.photo?.[0],
    crumb: `<span><a href="../">Matt King</a> / <a href="../writing/">Writing</a> / ${esc(t.name)}</span><span>${list.length} pieces</span>`,
    h1: t.h1, lead: esc(t.lead), next: [`writing/${nx.slug}`, nx.name],
    ldExtra: [{ '@type': 'ItemList', '@id': `${url}#list`, name: t.title, numberOfItems: list.length,
      itemListElement: list.map((w, k) => ({ '@type': 'ListItem', position: k + 1, url: `${SITE}/writing/${w.slug}/`, name: w.title })) },
      crumbs([['Matt King', ''], ['Writing', 'writing'], [t.name, path]])],
    body: `
<section class="v-sec" id="all" data-theme="raven" data-blob=".9,.6,.1,.1" data-energy=".6">
  ${top(esc(t.name), pad(list.length), 'Newest first')}
  ${pills('../', t)}
  <p class="wr-tp-intro" data-r="fade">${esc(t.intro)}</p>
  <div class="pg-feats">${list.map((w, k) => pcard(w, '../../', k % 3)).join('')}</div>
</section>
${signup('../../')}`,
  })];
});

/* ---------- speaking */
const speaking = shell({
  id: 'speaking', title: 'Speaking: talks, podcasts and panels',
  desc: 'Book Matt King to speak. Three talks on how sport finds its next fans: dormant demand, culture as the side door, and idols sell, influencers inform. For keynotes, panels, podcasts and guest lectures.',
  h1: 'Talks, podcasts and <em class="hi">panels.</em>', lead: 'I talk about how sport finds its next fans. Three talks, each built on one idea, for stages, podcasts, panels and classrooms.', next: ['press', 'Press'],
  body: `
<section class="v-sec" id="talks" data-theme="raven" data-blob=".9,.6,.1,.1" data-energy=".6">
  ${top('Three talks', '01', 'One idea each')}
  <div class="pg-talks">${W.TALKS.map((t, i) => `<article data-r="fade" style="--d:${i * 0.08}s"><span class="mono">${t.n} · ${esc(ideaName(t.idea))}</span><h3>${esc(t.h)}</h3><p>${esc(t.p)}</p><p class="mono pg-for">For: ${esc(t.for)}</p>
    <div class="pg-talk-go"><a class="btn" href="../book/?for=talk"><span>Book this talk</span><i aria-hidden="true">→</i></a><a class="v-more" href="../thinking/${t.idea}/"><span>Read the idea</span><i aria-hidden="true">→</i></a></div></article>`).join('')}</div>
  <div class="pg-also" data-r="fade"><p class="mono">Also happy to talk about</p><p class="pg-chips">${W.ALSO.map(a => `<i>${esc(a)}</i>`).join('')}</p></div>
</section>

<section class="v-sec" id="heard" data-theme="sky" data-blob=".8,.3,.2,.8" data-energy=".6">
  ${top('Heard on', pad(W.HEARD.length), 'Radio and podcasts')}
  ${W.HEARD.map(([w, y, what, ph]) => `<article class="pg-story"><figure data-r="fade"><img src="../photos/${ph}" alt="Matt King on air at ${esc(w)}" loading="lazy" decoding="async" style="aspect-ratio:4/3"></figure>
    <div><p class="mono" data-r="fade"><b>${esc(w)}</b><span>${esc(y)}</span></p><h3 class="pg-h3" data-r="fade">${esc(w)}</h3><p class="pg-p" data-r="fade">${esc(what)}</p>
    <a class="btn btn-line" href="../book/?for=podcast" data-r="fade"><span>Invite me on your show</span><i aria-hidden="true">→</i></a></div></article>`).join('')}
</section>

<section class="v-sec" id="formats" data-theme="raven" data-blob=".1,.2,.92,.85" data-energy=".6">
  ${top('Formats', '03', 'Where I can help')}
  <div class="pg-split"><div><h2 class="pg-h3" data-r="fade">For organisers.</h2><p class="pg-p" data-r="fade">Bios in three lengths are ready to copy on the <a href="../about/#bios">About page</a>, and the press photo is below. Four quick questions on the booking page build the brief and send it straight to me.</p>
  <p data-r="fade"><a class="btn btn-line" href="../photos/radio.jpg" download="matt-king-press-photo.jpg"><span>Download the press photo</span><i aria-hidden="true">↓</i></a></p></div>
  <ol class="pg-rows">${W.FORMATS_SPEAK.map(([h, d], i) => `<li data-r="fade"><span class="mono">${pad(i + 1)}</span><h4>${esc(h)}</h4><p>${esc(d)}</p></li>`).join('')}</ol></div>
</section>`,
});

/* ---------- about */
const about = shell({
  id: 'about', title: 'About',
  desc: `${C.DESCRIPTOR} Matt King leads marketing across eight football rights portfolios at DAZN, has grown fashion brands including The Couture Club, and works where sport and fashion meet.`,
  h1: 'Matt <em class="hi">King.</em>', lead: esc(C.DESCRIPTOR), next: ['thinking', 'The thinking'],
  hero: `<section class="pin ab-hero" id="top" style="--len:1.15" data-pin="ab" data-theme="raven" data-blob=".72,.62,.9,.2" data-energy=".8">
  <div class="pin-in">
    <img class="ab-pic" src="../photos/about-portrait.webp" srcset="../photos/about-portrait-sm.webp 900w, ../photos/about-portrait.webp 1600w" sizes="(max-width: 820px) 90vw, 70vw" width="1600" height="1600" alt="Matt King, in black and white" decoding="async" fetchpriority="high">
    <p class="mono pg-crumb ab-crumb"><span><a href="../">Matt King</a> / About</span><span>01 / ${pad(PAGES.length)}</span></p>
    <div class="ab-intro">
      <h1 class="ab-name" data-r="smear" data-split data-smear="50" style="--d:.15s">Matt <em class="hi">King.</em></h1>
      <p class="ab-desc" data-r="fade" style="--d:.45s">${esc(C.DESCRIPTOR)}</p>
    </div>
    <div class="ab-say">
      <p class="ab-q" data-ab-say>I help sport find <em class="hi">new fans.</em></p>
      <p class="ab-via" aria-label="Through music, fashion, creators and games."><span class="mono">Through</span><span class="ab-words" aria-hidden="true"><b>music.</b><b>fashion.</b><b>creators.</b><b>games.</b></span></p>
      <ul class="ab-nums ab-facts">
        <li><span class="mono">Hometown</span><b>Cheshire</b><i>Where it all started</i></li>
        <li><span class="mono">Studied</span><b>Webber International University, Florida</b><i>Four years on a scholarship</i></li>
        <li><span class="mono">Based</span><b>London &amp; Manchester</b><i>And wherever the match is</i></li>
      </ul>
    </div>
    <p class="mono ab-cue" aria-hidden="true"><i></i>Scroll</p>
  </div>
</section>`,
  ldExtra: [{ '@type': 'FAQPage', mainEntity: C.FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
  body: `
<section class="v-sec" id="route" data-theme="sky" data-blob=".8,.3,.2,.8" data-energy=".6">
  ${top('The route', '01', 'Newest first')}
  <ol class="pg-steps pg-career">${C.CAREER.map(([y, n, d]) => `<li data-r="fade"><span class="mono">${esc(y)}</span><h4>${esc(n)}</h4><p>${esc(d)}</p></li>`).join('')}</ol>
</section>

<section class="v-sec" id="bios" data-theme="raven" data-blob=".1,.2,.92,.85" data-energy=".7">
  ${top('Bios to copy', '02', 'For organisers, hosts and press')}
  <div class="pg-bios">${C.BIOS.map(([k, b]) => `<article data-r="fade"><header><span class="mono">${esc(k)} · ${b.split(/\s+/).length} words</span><button class="mono pg-copy" type="button" data-copy>Copy</button></header><p>${esc(b)}</p></article>`).join('')}</div>
</section>

<section class="v-sec" id="faq" data-theme="raven" data-blob=".85,.8,.1,.3" data-energy=".6">
  ${top('Questions people ask', '03', '')}
  <dl class="pg-faq">${C.FAQ.map(([q, a]) => `<div data-r="fade"><dt>${esc(q)}</dt><dd>${esc(a)}</dd></div>`).join('')}</dl>
</section>`,
});

/* ---------- the thinking */
const thinking = shell({
  id: 'thinking', title: "The thinking: sport's next fans already exist",
  desc: "Matt King's thinking on sports marketing: sport's next fans already exist, they're just not watching yet. Three ideas (dormant demand, the side door, idols sell, influencers inform) and the toolkit behind them.",
  h1: W.CLAIM.h, lead: `${esc(W.CLAIM.sub)} ${esc(W.CLAIM.p)}`, next: [`thinking/${W.IDEAS[0].id}`, W.IDEAS[0].name],
  ldExtra: [{ '@type': 'DefinedTermSet', '@id': `${SITE}/thinking/`, name: "Matt King's ideas", hasDefinedTerm: ALL.map(a => ({ '@type': 'DefinedTerm', name: a.name, description: a.define, url: `${SITE}/thinking/${a.id}/` })) }],
  body: `
<section class="v-sec" id="ideas" data-theme="raven" data-blob=".9,.6,.1,.1" data-energy=".6">
  ${top('Three ideas', '01', 'The problem, the way in, who carries it')}
  <div class="pg-feats pg-feats-big">${W.IDEAS.map((a, i) => card(a, '../', i)).join('')}</div>
</section>

${signup('../')}
<section class="v-sec pg-journey" id="journey" data-theme="sky" data-blob=".8,.3,.2,.8" data-energy=".6">
  ${top('The toolkit · How a fan is made', '02', 'Seven steps')}
  <h3 class="pg-big" data-r="smear" data-split>From a stranger to <em class="hi">a fan.</em></h3>
  <ol class="pg-steps">${C.JOURNEY.map((j, i) => `<li data-r="fade" style="--d:${(i % 4) * 0.05}s"><span class="mono">${pad(i + 1)}</span><h4>${esc(j.name)}</h4><p class="pg-role">${esc(j.role)}</p><p>${esc(j.detail)}</p></li>`).join('')}</ol>
</section>

<section class="v-sec pg-rules" id="rules" data-theme="raven" data-blob=".1,.2,.92,.85" data-energy=".7">
  ${top('The toolkit · Working with talent', '03', 'Eleven rules')}
  <h3 class="pg-big" data-r="smear" data-split>Fit beats <em class="hi">size.</em></h3>
  <ol class="pg-cards">${C.RULES.map(([t, d], i) => `<li data-r="fade" style="--d:${(i % 3) * 0.06}s"><span class="mono">${pad(i + 1)}</span><h4>${esc(t)}</h4><p>${esc(d)}</p></li>`).join('')}</ol>
</section>

<section class="v-sec pg-brief" id="brief" data-theme="raven" data-blob=".85,.8,.1,.3" data-energy=".6">
  ${top('The toolkit · The brief', '04', 'Four questions')}
  <div class="pg-split"><div><h3 class="pg-h3" data-r="fade">${esc(C.BRIEF.h)}</h3><p class="pg-p" data-r="fade" style="--d:.1s">${esc(C.BRIEF.p)}</p></div>
  <ol class="pg-rows">${C.BRIEF.steps.map(([n, label, chips, hot]) => `<li${hot ? ' class="hot"' : ''} data-r="fade"><span class="mono">${n}</span><h4>${esc(label)}</h4><p class="pg-chips">${chips.map(c => `<i>${esc(c)}</i>`).join('')}</p></li>`).join('')}</ol></div>
</section>

<section class="v-sec pg-formats" id="formats" data-theme="raven" data-blob=".2,.8,.8,.2" data-energy=".6">
  ${top('The toolkit · Formats', '05', 'The format is the product')}
  <div class="pg-trio">${C.FORMATS.map((f, i) => `<article data-r="fade" style="--d:${i * 0.08}s"><b>${esc(f.stat)}</b><span class="mono">${esc(f.unit)}</span><h4>${esc(f.h)}</h4><p>${esc(f.p)}</p></article>`).join('')}</div>
</section>`,
});

/* ---------- the work */
const work = shell({
  id: 'work', title: 'The work: results, rights, brands and talent',
  desc: 'Matt King\'s record in sport and fashion marketing: 3M+ fans brought onto DAZN, eight football rights portfolios, seven market zones, and work with Manchester City, FC Barcelona, adidas, Phil Foden and more.',
  h1: 'A track <em class="hi">record.</em>', lead: 'The numbers, the rights, the brands and the people. Where the thinking has been put to work.', next: ['speaking', 'Speaking'],
  body: `
<section class="v-sec" id="record" data-theme="raven" data-blob=".1,.2,.92,.85" data-energy=".7">
  ${top('The record', '01', 'Eight numbers')}
  <div class="pg-stats">${C.RECORD.map(([v, what, where], i) => `<div class="v-stat" data-r="fade" style="--d:${(i % 4) * 0.07}s"><b>${esc(v)}</b><p>${esc(what)}</p><span class="mono">${esc(where)}</span></div>`).join('')}</div>
</section>

<section class="v-sec" id="rights" data-theme="raven" data-blob=".9,.6,.1,.1" data-energy=".6">
  ${top('At DAZN', '02', 'Football rights')}
  <p class="pg-names" data-r="fade">${C.RIGHTS.map(esc).join('<i aria-hidden="true"> · </i>')}</p>
  <div class="pg-split pg-markets"><div><h3 class="pg-h3" data-r="fade">${esc(C.MARKETS.h)}</h3><p class="pg-p" data-r="fade" style="--d:.1s">${esc(C.MARKETS.p)}</p></div>
  <ol class="pg-list">${C.MARKETS.list.map((m, i) => `<li data-r="fade" style="--d:${i * 0.04}s"><span class="mono">${pad(i + 1)}</span>${esc(m)}</li>`).join('')}</ol></div>
</section>

<section class="v-sec" id="company" data-theme="raven" data-blob=".5,.5,.5,.5" data-energy=".5">
  ${top('The company I keep', '03', 'Clubs, leagues, brands, people')}
  <ul class="pg-logos">${C.WORKED_WITH.map(([n, f]) => `<li data-r="fade">${lg(n, f)}<span class="mono">${esc(n)}</span></li>`).join('')}</ul>
  <ul class="pg-talent">${C.TALENT.map(([n, w]) => `<li data-r="fade"><b>${esc(n)}</b><span class="mono">${esc(w)}</span></li>`).join('')}</ul>
</section>

<section class="v-sec" id="route" data-theme="sky" data-blob=".8,.3,.2,.8" data-energy=".6">
  ${top('The route here', '04', '2021 to now')}
  <ol class="pg-route">${C.ROUTE.map(([y, n, f], i) => `<li data-r="fade" style="--d:${i * 0.06}s"><span class="mono">${y}</span>${lg(n, f)}<h4>${esc(n)}</h4></li>`).join('')}</ol>
  <article class="pg-case" data-r="fade"><p class="mono">${esc(C.RUNWAY.stat[2])}</p><b>${esc(C.RUNWAY.stat[0])}</b><div><h4>${esc(C.RUNWAY.h)}</h4><p>${esc(C.RUNWAY.p)}</p></div></article>
</section>

<section class="v-sec" id="kit" data-theme="raven" data-blob=".1,.2,.92,.85" data-energy=".7">
  ${top('How I work', '05', 'AI is the pit crew, not the driver')}
  <div class="pg-trio pg-kit">${C.KIT.map((k, i) => `<article data-r="fade" style="--d:${i * 0.08}s"><span class="mono">${esc(k.tag)}</span><h4>${esc(k.title)}</h4><p>${esc(k.detail)}</p><span class="mono pg-tools">${esc(k.tools)}</span></article>`).join('')}</div>
</section>`,
});

/* ---------- press */
const press = shell({
  id: 'press', title: 'Press: Matt King in the news',
  desc: 'Press coverage of Matt King, plus quotes, bios and photos for journalists. Matt comments on sport, fashion and marketing: kits, collabs, athletes, creators and fan growth.',
  h1: 'In the <em class="hi">press.</em>', lead: 'What has been written, and where. Journalists: quotes, bios and photos are right below.', next: ['about', 'About'],
  body: `
<section class="v-sec pg-journo" id="journalists" data-theme="sky" data-blob=".8,.3,.2,.8" data-energy=".6">
  ${top('For journalists', '', 'Quotes, bios and photos')}
  <div class="pg-split">
    <div>
      <h2 class="pg-h3" data-r="fade">Need a quote on sport or <em>fashion?</em></h2>
      <p class="pg-p" data-r="fade">I comment on sport, fashion and marketing for news, trade and broadcast. Send the question and your deadline, and I'll come back with a clear answer you can use word for word.</p>
      <p class="pg-go" data-r="fade"><a class="btn" href="mailto:${C.EMAIL}?subject=${encodeURIComponent('Press comment')}"><span>Email me</span><i aria-hidden="true">→</i></a><a class="btn btn-line" href="../book/?for=press"><span>Send a request</span><i aria-hidden="true">→</i></a></p>
      <p class="mono pg-journo-mail" data-r="fade"><a href="mailto:${C.EMAIL}">${C.EMAIL}</a><span>Comments are my own views, not my employer's.</span></p>
    </div>
    <div class="pg-journo-kit">
      <div data-r="fade"><p class="mono">I can comment on</p><p class="pg-chips">${W.PRESS_TOPICS.map(t => `<i>${esc(t)}</i>`).join('')}</p></div>
      <div class="pg-bios" data-r="fade"><article><header><span class="mono">Short bio · ${C.BIOS[1][1].split(/\s+/).length} words</span><button class="mono pg-copy" type="button" data-copy>Copy</button></header><p>${esc(C.BIOS[1][1])}</p></article></div>
      <p class="mono pg-journo-more" data-r="fade"><a href="../about/#bios">More bios: one line and full</a></p>
      <div class="pg-journo-pics" data-r="fade">
        <a href="../photos/portrait.jpg" download="matt-king-headshot.jpg"><img src="../photos/portrait.jpg" alt="Matt King, headshot" loading="lazy" decoding="async"><span class="mono">Headshot ↓</span></a>
        <a href="../photos/radio.jpg" download="matt-king-press-photo.jpg"><img src="../photos/radio.jpg" alt="Matt King on air" loading="lazy" decoding="async"><span class="mono">Press photo ↓</span></a>
      </div>
    </div>
  </div>
</section>
<section class="v-sec pg-press" data-theme="raven" data-blob=".9,.6,.1,.1" data-energy=".6">
  ${top('On the record', pad(C.PRESS.length), 'Newest first')}
  ${C.PRESS.map((p, i) => `<article class="pg-story${i % 2 ? ' flip' : ''}">
    <figure data-r="fade"><img src="../photos/${p.img}" alt="${esc(p.alt)}" loading="lazy" decoding="async" style="aspect-ratio:${p.ar}"></figure>
    <div><p class="mono" data-r="fade"><b>${esc(p.source)}</b><span>${esc(p.date)}</span></p><h3 class="pg-h3" data-r="fade">${esc(p.headline)}</h3><p class="pg-p" data-r="fade" style="--d:.1s">${esc(p.line)}</p>${p.url ? `<a class="btn btn-line" href="${p.url}" target="_blank" rel="noopener" data-r="fade"><span>Read the article</span><i aria-hidden="true">↗</i></a>` : ''}</div>
  </article>`).join('')}
</section>`,
});

const OUT = [['about', about], ['thinking', thinking], ['writing', writingHub], ['work', work], ['speaking', speaking], ['press', press], ...articles, ...postPages, ...topicPages];
for (const [path, html] of OUT) { mkdirSync(`${root}${path}`, { recursive: true }); writeFileSync(`${root}${path}/index.html`, html); }
writeFileSync(`${root}tools/pages.json`, JSON.stringify(OUT.map(([path]) => `${path}/index.html`), null, 1) + '\n');
writeFileSync(`${root}public/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...OUT.map(([path]) => path + '/'), 'book/'].map(u => `  <url><loc>${SITE}/${u}</loc><lastmod>${POSTS.find(w => u === `writing/${w.slug}/`)?.date || (['', 'writing/'].includes(u) && POSTS[0]?.date > W.PUBLISHED ? POSTS[0].date : W.PUBLISHED)}</lastmod></url>`).join('\n')}\n  <url><loc>https://world.bymattking.com/</loc></url>\n</urlset>\n`);
const xml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
writeFileSync(`${root}public/feed.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Matt King: writing</title><link>${SITE}/writing/</link><atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
<description>Weekly writing on what is going on in sport, marketing and culture.</description><language>en-gb</language>
${POSTS.map(w => `<item><title>${xml(w.title)}</title><link>${SITE}/writing/${w.slug}/</link><guid>${SITE}/writing/${w.slug}/</guid><category>${w.topic}</category><pubDate>${new Date(w.date + 'T09:00:00Z').toUTCString()}</pubDate><description>${xml(w.dek)}</description></item>`).join('\n')}
</channel></rss>
`);
// the home page shows the three newest pieces, written into its HTML so they can be crawled
{
  let s = readFileSync(`${root}index.html`, 'utf8');
  const block = `<!-- writing: written by tools/pages.mjs -->
<section class="v-sec v-writing" id="writing" data-theme="raven" data-blob=".85,.8,.1,.3" data-energy=".6">
  <header class="v-top mono" data-r="fade"><h2>Latest writing</h2><span>Every week</span><a class="v-more" href="./writing/"><span>All writing</span><i aria-hidden="true">→</i></a></header>
  <div class="pg-feats">${POSTS.slice(0, 3).map((w, i) => pcard(w, './', i)).join('')}</div>
</section>
<!-- /writing -->`;
  s = s.includes('<!-- writing: written') ? s.replace(/<!-- writing: written[\s\S]*?<!-- \/writing -->/, () => block) : s.replace('<!-- 7. press -->', () => `${block}\n\n<!-- 7. press -->`);
  s = s.includes('application/rss+xml') ? s : s.replace('<link rel="icon"', `<link rel="alternate" type="application/rss+xml" title="Matt King: writing" href="${SITE}/feed.xml">\n<link rel="icon"`);
  writeFileSync(`${root}index.html`, s);
}

// llms.txt: a plain-language summary of who Matt is and what's on the site, for AI tools to read (llmstxt.org)
writeFileSync(`${root}public/llms.txt`, `# Matt King

> ${C.BIOS[1][1]}

${C.BIOS[2][1]}

## About
- [About Matt King](${SITE}/about/): bio, career, bios to copy, and common questions
- [The work](${SITE}/work/): results, football rights, brands and talent
- [Speaking](${SITE}/speaking/): talks, podcasts and panels
- [Press](${SITE}/press/): press coverage
- [Book Matt](${SITE}/book/): podcasts, talks, panels, brand work and press comment

## Ideas
${ALL.map(a => `- [${a.name}](${SITE}/thinking/${a.id}/): ${a.define}`).join('\n')}

## Writing
${POSTS.map(w => `- [${w.title}](${SITE}/writing/${w.slug}/) (${w.date}, ${w.topic}): ${w.dek}`).join('\n')}

## Contact
- Email: ${C.EMAIL}
- LinkedIn: ${C.LINKEDIN}
- Instagram: ${C.INSTAGRAM}
`);
writeFileSync(`${root}public/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
for (const [f, title, desc, path] of [['index.html', 'Matt King | Global marketing leader in sport and fashion', '', ''], ['book/index.html', 'Book Matt King', '', 'book/'], ['world/index.html', 'Matt King — The virtual world', '', 'https://world.bymattking.com/']]) {
  let s = readFileSync(`${root}${f}`, 'utf8'); const d = (s.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const block = `<!-- ld -->${SITE_LD(title, d, path)}<!-- /ld -->`;
  s = s.includes('<!-- ld -->') ? s.replace(/<!-- ld -->[\s\S]*?<!-- \/ld -->/, block) : s.replace('</head>', `${block}\n</head>`);
  writeFileSync(`${root}${f}`, s);
}
console.log('pages written:', OUT.length);
