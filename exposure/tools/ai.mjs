// Writes the AI site: Matt's other arm, at ai.bymattking.com. It is built with the rest of the site and lives in /ai/;
// vercel.json serves that folder at the root of the ai. subdomain. Every page is listed in tools/ai.json for vite.
// Pages link to each other with relative paths (so they work at /ai/ on a preview and at / on the subdomain);
// pictures are in public/ai and are always asked for at /ai/..., which exists on both.
import { writeFileSync, mkdirSync } from 'node:fs';
import { V2_PAGES } from './ai2.mjs';

const root = new URL('../', import.meta.url).pathname;
const SITE = 'https://ai.bymattking.com', MAIN = 'https://www.bymattking.com';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = n => String(n).padStart(2, '0');

/* ---------- what Matt does. `id` is the anchor on the services page. */
const SERVICES = [
  { id: 'websites', n: '01', name: 'Websites', line: 'I make your website your favourite website.',
    p: 'I make your website your favourite website. Most look the same. I design and build ones that move, tell a story and make people want to work with you: personal brand sites, portfolios, and full business sites with articles, bookings and a shop window for your work. My own is the proof.',
    get: ['Design and build, start to finish', 'Fast on phones, easy to find on Google', 'A private link to watch it take shape', 'Yours to own, with no monthly platform fee from me'],
    good: 'Founders, personal brands, agencies, clubs and anyone whose site no longer looks like them.' },
  { id: 'systems', n: '02', name: 'Systems', line: 'Built once. Saves time every day. No monthly AI bill.',
    p: 'The tracker with forty tabs. The report someone rebuilds by hand every Monday. The banners your team resizes one by one. I turn them into a proper system: one clean screen that does the job in a click. I use AI to build it, but it doesn\'t need AI to run, so there is nothing to pay each time you use it.',
    get: ['A one-off build, with no ongoing AI costs', 'Your existing spreadsheets brought across, nothing lost', 'Dashboards that show what matters at a glance', 'Built around your brand, and how your team already works'],
    good: 'Operations, sales, marketing and finance teams running the business out of spreadsheets.' },
  { id: 'agents', n: '03', name: 'AI agents', line: 'A small team that works nights, with you in charge.',
    p: 'AI agents are assistants with one job each: one researches, one checks the facts, one writes, one finds the pictures. I build them to work together on a schedule, show their sources, and wait for a person to approve anything that goes out.',
    get: ['A daily or weekly job that runs without you', 'Sources shown, so you can trust what it found', 'Approval steps, so nothing goes out unchecked', 'A plain-words guide to what it does and why'],
    good: 'Busy leaders, small teams and anyone who starts the day by catching up.' },
  { id: 'imagery', n: '04', name: 'Imagery and film', line: 'Campaign pictures without the shoot.',
    p: 'Product and campaign imagery, e-commerce shots, headshots, 3D scenes and short films, made with AI and art-directed like a real shoot: a clear brief, a consistent look, and as many rounds as it takes to get it right.',
    get: ['Campaign and e-commerce imagery in your brand\'s look', 'Consistent sets, so twenty pictures feel like one shoot', '3D rooms and objects you can use on the web', 'Short films and moving posters for social'],
    good: 'Brands and e-commerce teams that need more pictures than a shoot budget allows.' },
  { id: 'decks', n: '05', name: 'Presentations', line: 'Beautiful decks, in a fraction of the time.',
    p: 'Pitch decks, board updates, proposals and reports that look designed, because they are. I can make them for you, or set your team up so that a rough set of notes becomes a finished, on-brand deck in minutes.',
    get: ['Decks designed around your brand', 'A master template your whole team can use', 'A set-up that turns notes into slides', 'Charts and numbers that are easy to read'],
    good: 'Founders pitching, sales teams, and anyone who loses a day a week to PowerPoint.' },
  { id: 'advice', n: '06', name: 'Teaching and setup', line: 'Use AI better, and stop paying for it badly.',
    p: 'Most teams are paying for AI and getting a fraction of what it can do. I show your team how to use it properly, and set it up around your business: saved instructions (in Claude these are called skills) that teach it your brand, your tone and your way of working, so it gets things right first time.',
    get: ['Hands-on sessions built around your own work', 'AI tools set up with your brand, tone and templates', 'A clear view of what you\'re spending, and what to cut', 'Guardrails: what to use it for, and what to keep human'],
    good: 'Teams who have the tools but aren\'t getting much from them, and leaders who want a straight answer on where to start.' },
];

/* ---------- the work. `shots` are pictures in public/ai; `mock` draws one in CSS where there is no picture to show.
   A case with `soon` has a card but no page yet. */
const CASES = [
  { slug: 'bymattking', name: 'bymattking.com', kind: 'Website', year: '2026', services: ['websites'], shots: ['site-home', 'site-about', 'site-article', 'site-book'], phone: 'site-phone',
    line: 'A personal site that plays like a film.',
    brief: 'A site that would make a sports marketing leader easy to find, easy to trust and easy to book, and look like nothing else in the industry.',
    did: ['Designed and built the whole thing with AI, from the first sketch to the live site.',
      'Pages that move as you scroll: a portrait that melts into the page, statements that build word by word, numbers that count up.',
      'An article system where each piece opens like a magazine spread, with its own cover, contents and share links.',
      'A booking page that works like a boarding pass, and a "steal this" list at the end of every article.',
      'Everything search engines and AI assistants look for, written in from the start.'],
    facts: [['20', 'Articles published in two weeks'], ['7', 'Sections, one design system'], ['0', 'Templates used']],
    link: [MAIN + '/', 'Visit the site'] },
  { slug: 'virtual-world', name: 'The virtual world', kind: 'Interactive', year: '2026', services: ['websites', 'imagery'], shots: ['world-living', 'world-piccadilly', 'world-trophies'],
    line: 'A CV you can walk around.',
    brief: 'A way to show a career that people would explore for fun: a penthouse, a private jet, a villa and a yacht, each object opening a piece of real work.',
    did: ['Eleven rooms across five places, every one an AI-made picture art-directed to share one look.',
      'Things you can click: trophies that turn in 3D, a television that plays, a speaker that opens a playlist.',
      'Piccadilly Circus, where the adverts on the curved screens rotate, take over the whole wall and open when tapped.',
      'Built to run smoothly on a phone, with nothing to install.'],
    facts: [['11', 'Rooms to explore'], ['5', 'Places'], ['3', '3D trophies and a match ball']],
    link: ['https://world.bymattking.com/', 'Step inside'] },
  { slug: 'story-scout', name: 'The morning story scout', kind: 'Automation', year: '2026', services: ['agents'], mock: 'scout',
    line: 'An editor that starts work at 7:42.',
    brief: 'A weekly article takes hours to research. The goal was a system that does the legwork every morning, so the only job left is choosing and approving.',
    did: ['Every morning it searches the last 72 hours across sport, marketing, fashion, music and gaming.',
      'It checks what it has already suggested, so nothing comes up twice, and scores each story for freshness and fit.',
      'It sends three ranked ideas with sources, and says plainly what is confirmed and what is only reported.',
      'Pick one, and it checks the facts, finds pictures it is allowed to use, writes the piece and puts it on a private link.',
      'Nothing goes live until a person says so.'],
    facts: [['07:42', 'Every morning'], ['3', 'Ideas, ranked, with sources'], ['1', 'Word to publish: "go"']],
    link: [MAIN + '/writing/', 'Read what it helped make'] },
  { slug: 'kitbag', name: 'Kitbag', kind: 'Asset creator', year: '2026', services: ['systems'], mock: 'kitbag',
    line: 'On-brand emails, social posts and banners in minutes, with no AI bill.',
    brief: 'A marketing team was making the same kinds of assets every week, by hand, across several markets. They needed the routine work to take minutes and come out on brand every time, without paying an AI service for every image.',
    did: ['Kitbag is an asset creator, not an AI image generator. The difference matters.',
      'An AI image generator paints a brand new picture every time you ask. It costs money each time, and it can get things wrong: a badge that\'s slightly off, a face that isn\'t quite right.',
      'Kitbag doesn\'t paint anything. It takes the team\'s real photos, logos and fonts and places them into templates that are already approved. Think of a very fast designer who only ever uses your brand kit.',
      'I used AI to build it. It doesn\'t use AI to run. So every asset is exact, on brand, and free to make.',
      'One brief in; emails, social posts and banners out, ready to check and export.'],
    facts: [['£0', 'AI cost per asset'], ['3', 'Makers: email, social, banners'], ['100%', 'Real brand assets, nothing invented']],
    note: 'Built for an in-house marketing team. Details kept private.' },
  { slug: 'the-dugout', name: 'The Dugout', kind: 'Coming soon', year: '', soon: true, line: 'Case study on its way.' },
  { slug: 'higher-highs-academy', name: 'Higher Highs Academy', kind: 'Coming soon', year: '', soon: true, line: 'Case study on its way.' },
];
const LIVE = CASES.filter(c => !c.soon);

const STEPS = [
  ['Talk', 'Half an hour. Tell me what\'s slow, missing or annoying.'],
  ['Plan', 'One page back: what I\'d build, how long, how much.'],
  ['Build', 'You get a private link and watch it take shape.'],
  ['Launch', 'It goes live when you say go. I show your team how it works.'],
];
const PRINCIPLES = [
  ['Plain English', 'If I can\'t explain it simply, it isn\'t ready.'],
  ['See it first', 'You watch it being built on a private link. Nothing goes live until you say so.'],
  ['You stay in charge', 'AI does the legwork. A person makes the call.'],
  ['Yours to keep', 'You own everything I build. No lock-in.'],
];
const FAQ = [
  ['Do I need to understand AI to work with you?', 'No. You need to know your business and what you want to be better. I handle the rest and explain it in plain words.'],
  ['How long does a project take?', 'Most take days or weeks, not months. A landing page can be live within a week; a tool or a full site usually takes two to four.'],
  ['Will my team be able to use it?', 'Yes. I build for the people who will use it, test it with them, and run a hands-on session before I hand it over.'],
  ['Is it safe to use AI with our information?', 'I set clear rules at the start about what goes into which tool, keep sensitive material out of public services, and build approval steps into anything that publishes.'],
  ['Will I be paying for AI every month?', 'Only if what you need calls for it. Much of what I build is made with AI but doesn\'t need AI to run: a website, a dashboard, an asset creator. Those are one-off builds with nothing to pay each time you use them. AI agents do have a running cost, and I\'ll tell you what it is before we start.'],
  ['What\'s the difference between "built with AI" and "runs on AI"?', 'Built with AI means I used AI to make it, the way a builder uses power tools. Once it\'s finished, it works without them. Runs on AI means it calls an AI service every time it does its job, which costs a little each time. I\'ll always recommend the first when it does the job.'],
  ['What does it cost?', 'It depends on the size of the job. After our first call you get a fixed price on one page, before any work starts.'],
  ['What if we only want advice?', 'That\'s fine. A short review and a workshop is often the best first step, and you can decide what to build afterwards.'],
];

/* ---------- the page around every page */
const NAV = [['work', 'Work'], ['services', 'Services'], ['about', 'About']];
function shell({ path = '', title, desc, body, cls = '', ld }) {
  const depth = path ? path.split('/').length : 0, up = '../'.repeat(depth), url = `${SITE}/${path ? path + '/' : ''}`, at = path.split('/')[0];
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#070708">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Matt King / AI">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/ai/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/ai/favicon.svg" type="image/svg+xml">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'ProfessionalService', '@id': `${SITE}/#service`, name: 'Matt King / AI', url: SITE + '/', description: 'AI partner for businesses: websites, tools, automations, imagery and training.', founder: { '@type': 'Person', name: 'Matt King', url: MAIN + '/' }, areaServed: 'Worldwide', serviceType: SERVICES.map(s => s.name) },
    ...(ld || [])] })}</script>
<script type="module" src="${up}../src/ai/ai.js"></script>
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to the content</a>
<div class="bar" aria-hidden="true"></div>
<header class="hd">
  <a class="hd-logo" href="${up || './'}" aria-label="Matt King, AI: home"><b>Matt King</b><span class="mono">/ AI</span></a>
  <nav class="hd-nav" aria-label="Main">${NAV.map(([k, n]) => `<a href="${up}${k}/"${at === k ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
  <a class="btn sm acc" href="${up}contact/"><span>Start a project</span><i aria-hidden="true">→</i></a>
</header>
<main id="main">
${body.replaceAll('%UP%', up)}
</main>
<footer class="ft">
  <div class="ft-top">
    <p class="ft-big" data-w>Let's build<br>the thing you <em>wish existed.</em></p>
    <a class="btn lg acc" href="${up}contact/"><span>Start a project</span><i aria-hidden="true">→</i></a>
  </div>
  <div class="ft-cols">
    <div><p class="mono">This site</p>${[['', 'Home'], ...NAV, ['contact', 'Contact']].map(([k, n]) => `<a href="${up}${k ? k + '/' : ''}">${n}</a>`).join('')}</div>
    <div><p class="mono">Services</p>${SERVICES.map(s => `<a href="${up}services/#${s.id}">${s.name}</a>`).join('')}</div>
    <div><p class="mono">The other arm</p><a href="${MAIN}/">bymattking.com</a><a href="https://world.bymattking.com/">The virtual world</a><a href="${MAIN}/writing/">Writing</a><a href="https://www.linkedin.com/in/matt17king/" rel="me noopener">LinkedIn</a></div>
  </div>
  <p class="mono ft-end"><span>© ${new Date().getFullYear()} Matt King</span><span>Designed and built with AI, checked by a person.</span></p>
</footer>
<script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
`;
}

/* ---------- pieces shared between pages */
const pic = (name, alt, cls = '') => `<img class="${cls}" src="/ai/${name}.webp" alt="${esc(alt)}" loading="lazy" decoding="async">`;
const frame = (inner, label = '') => `<div class="fr"><div class="fr-bar" aria-hidden="true"><i></i><i></i><i></i>${label ? `<span class="mono">${esc(label)}</span>` : ''}</div><div class="fr-in">${inner}</div></div>`;
const MOCKS = {
  scout: `<div class="mk mk-scout" role="img" aria-label="A morning message listing three ranked story ideas, each with a confidence note, and a reply box"><p class="mono mk-t"><b>07:42</b> Morning. Three stories for today's piece.</p>${[['1', 'A rapper takes over El Clásico', 'Confirmed · 3 sources'], ['2', 'The shirt you can buy isn\'t the one they wore', 'Reported · 2 sources'], ['3', 'What sport can learn from Wrapped', 'Confirmed · launches tomorrow']].map(([n, t, c]) => `<div class="mk-row"><b>${n}</b><span>${t}<em class="mono">${c}</em></span></div>`).join('')}<p class="mk-reply mono"><span>Reply with 1, 2 or 3</span><i>go</i></p></div>`,
  kitbag: `<div class="mk mk-kit" role="img" aria-label="A brief on the left feeding three outputs on the right: an email, a social post and a banner"><div class="mk-brief"><p class="mono">Brief</p><i></i><i></i><i style="width:60%"></i><span class="mono">Make it →</span></div><div class="mk-outs">${[['Email', 'e'], ['Social', 's'], ['Banner', 'b']].map(([n, k]) => `<div class="mk-out ${k}"><p class="mono">${n}</p><div><i></i><i></i><i></i></div></div>`).join('')}</div></div>`,
};
const caseArt = c => c.mock ? frame(MOCKS[c.mock], c.name) : c.shots ? frame(pic(c.shots[0], `${c.name}: a screenshot`), c.link ? new URL(c.link[0]).hostname.replace('www.', '') : c.name) : `<div class="fr soon"><p class="mono">Case study on its way</p></div>`;
const caseCard = (c, up, i = 0) => c.soon
  ? `<div class="cs soon" data-rv><div class="cs-art">${caseArt(c)}</div><p class="mono cs-k"><span>${esc(c.kind)}</span></p><h3 class="cs-n">${esc(c.name)}</h3><p class="cs-l">${esc(c.line)}</p></div>`
  : `<a class="cs" href="${up}work/${c.slug}/" data-rv><div class="cs-art">${caseArt(c)}</div><p class="mono cs-k"><span>${esc(c.kind)}</span><span>${c.year}</span></p><h3 class="cs-n">${esc(c.name)}</h3><p class="cs-l">${esc(c.line)}</p><span class="mono cs-go">Read the case study <i aria-hidden="true">→</i></span></a>`;
const head = (k, h, p = '') => `<div class="sec-h"><p class="mono kick" data-rv><i aria-hidden="true"></i>${esc(k)}</p><h2 class="h2" data-w>${h}</h2>${p ? `<p class="lead" data-rv>${p}</p>` : ''}</div>`;
const steps = () => `<ol class="steps">${STEPS.map(([t, d], i) => `<li data-rv><span class="mono">${pad(i + 1)}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>`;

const VISUAL = {
  websites: `<div class="duo">${frame(pic('site-home', 'The home page of bymattking.com'), 'bymattking.com')}${frame(pic('site-article', 'An article on bymattking.com'))}</div>`,
  systems: `<div class="ba" data-ba><div class="ba-a" aria-hidden="true"><p class="mono ba-l">Before</p><div class="sheet"><div class="r"><span>Client</span><span>Status</span><span>Owner</span><span>Due</span><span>Value</span><span>Notes</span></div><div class="r"><span>ACME ltd</span><span>in prog??</span><span>JB</span><span>12/3</span><span>4200</span><span>see email</span></div><div class="r"><span>Northfield</span><span>DONE</span><span></span><span></span><span>1,850.00</span><span>chase inv</span></div><div class="r"><span>Halden & Co</span><span>waiting</span><span>Sam?</span><span>asap</span><span>tbc</span><span>call back!!</span></div><div class="r"><span>acme (new)</span><span>In Progress</span><span>JB</span><span>3/12</span><span>£4,200</span><span>duplicate?</span></div><div class="r"><span>Rivermill</span><span>at risk</span><span>MK</span><span>Fri</span><span>9000</span><span>- - -</span></div><div class="r"><span>Oakline</span><span></span><span></span><span>#REF!</span><span>#REF!</span><span>old tab</span></div><div class="r"><span>Brightside</span><span>done</span><span>SL</span><span>01/04</span><span>2,300</span><span>v2 FINAL</span></div></div></div>
    <div class="ba-b" aria-hidden="true"><p class="mono ba-l">After</p><div class="dash"><div class="dash-top">${[['14', 'Open projects'], ['5', 'Due this week'], ['£48k', 'In progress']].map(([n, l]) => `<div><b>${n}</b><span class="mono">${l}</span></div>`).join('')}</div>
      <div class="dash-list">${[['Acme', 'On track', 'ok', 72], ['Halden & Co', 'Needs a call', 'warn', 40], ['Rivermill', 'At risk', 'bad', 24], ['Brightside', 'Done', 'ok', 100]].map(([n, st, k, w]) => `<div><b>${n}</b><span class="pill ${k}">${st}</span><i><u style="width:${w}%"></u></i></div>`).join('')}</div>
      <div class="dash-chart">${[38, 52, 44, 70, 62, 88, 76].map(h => `<i style="height:${h}%"></i>`).join('')}</div></div></div>
    <span class="ba-h" aria-hidden="true"><i>↔</i></span><input type="range" min="4" max="96" value="62" aria-label="Drag to compare the spreadsheet with the system" data-ba-range></div><p class="mono ba-note">Drag to compare. An example, not a client's data.</p>`,
  agents: `<div class="ag" data-agents><div class="ag-team">${[['Researcher', 'a'], ['Checker', 'b'], ['Writer', 'c'], ['Designer', 'd']].map(([n, k], i) => `<div class="ag-c ${k}" data-ag="${i}"><p class="mono"><i aria-hidden="true"></i>${n}</p></div>`).join('')}</div>
    <div class="ag-side"><div class="ag-log mono" data-ag-log aria-hidden="true"></div><p class="ag-you"><span class="mono">You</span><b data-ag-you>Asleep</b></p></div></div>`,
  imagery: `<div class="duo">${frame(pic('world-living', 'An AI-made penthouse living room'), 'Made with AI')}${frame(pic('world-piccadilly', 'An AI-made Piccadilly Circus at dusk'))}</div>`,
  decks: `<div class="deck" role="img" aria-label="Three presentation slides fanned out: a title slide, a chart and a big number">
    <div class="sl s3"><p class="mono">Results</p><b>+41%</b><span>Online sales</span></div>
    <div class="sl s2"><p class="mono">Growth</p><div class="bars">${[30, 46, 40, 64, 58, 86].map(h => `<i style="height:${h}%"></i>`).join('')}</div></div>
    <div class="sl s1"><p class="mono">Q4 review</p><b>The year<br>in <em>numbers.</em></b><span>Prepared for the board</span></div></div>`,
  advice: `<div class="plan" role="img" aria-label="A one-page plan listing three places AI will pay off first"><p class="mono">One page · your business</p><h4>Where AI pays off first</h4>${[['1', 'The Monday report, built by hand', '6 hrs a week'], ['2', 'First drafts of every campaign email', '2 days faster'], ['3', 'Answering the same ten questions', 'Always on']].map(([n, t, v]) => `<div><b>${n}</b><span>${t}</span><span>${v}</span></div>`).join('')}</div>`,
};
/* ---------- the home page's small pieces */
// what's slowing you down? -> what you need, in plain English, with a real example. [problem, answer, what it is, example, service id, link]
const PICK = [
  ['My website doesn\'t look like us', 'A website people remember', 'I design it and build it. You watch it take shape on a private link, and it goes live when you say so.', 'bymattking.com, my own site. Designed and built with AI, start to finish.', 'websites', 'work/bymattking/', 'See the case study'],
  ['We run everything on spreadsheets', 'A proper system', 'Your spreadsheet becomes one clean screen. It does the sums and flags what needs attention. Built once, with nothing to pay each time you use it.', 'Kitbag. A marketing team\'s weekly emails, posts and banners, made in minutes.', 'systems', 'work/kitbag/', 'See the case study'],
  ['We do the same task every week', 'An AI helper that does it for you', 'A helper with one job. It does the legwork overnight, shows you where it got its facts, and waits for you to approve it.', 'The story scout. Every morning at 07:42 it finds three stories and checks its own facts.', 'agents', 'work/story-scout/', 'See the case study'],
  ['We need more pictures and content', 'Campaign imagery, without the shoot', 'Product and campaign pictures made with AI, directed like a real shoot, so twenty pictures look like one set.', 'The virtual world. Eleven rooms, all made with AI, all in one look.', 'imagery', 'work/virtual-world/', 'See the case study'],
  ['We pay for AI and barely use it', 'Teaching and setup', 'I show your team how to use it properly, then set it up to know your brand and your way of working, so it gets things right first time.', 'It\'s how I work myself, and how one person does the work of a team.', 'advice', 'services/#advice', 'How it works'],
  ['Honestly? I don\'t know', 'A half-hour chat', 'Tell me what\'s slow, annoying or missing. I\'ll tell you, in plain English, whether AI can help and what I\'d build. No jargon. No pressure.', 'Most people start here.', null, 'contact/', 'Start the conversation'],
];
// the words people are afraid to ask about
const WORDS = [
  ['AI', 'Software you can talk to in normal words. It can read, write, sort, design and build.'],
  ['AI agent', 'A helper with one job. It gets on with it without being asked each time.'],
  ['Prompt', 'What you type to ask for something. A good brief, basically.'],
  ['Automation', 'A job that runs itself. Every morning, every Monday, every time an email arrives.'],
  ['Built with AI', 'I used AI to make it. Once it\'s made, it runs without AI and costs nothing to use.'],
  ['Runs on AI', 'It asks an AI service every time it works. That costs a little each time.'],
];
// things actually built, small and specific
const BUILT = [
  ['Website', 'A personal site with scroll-led pages and 20 articles'], ['3D', 'Trophies and a match ball you can spin in your browser'], ['Interactive', 'Piccadilly Circus, with adverts that rotate and open when tapped'],
  ['AI helper', 'A morning scout that finds stories and checks its own facts'], ['System', 'An asset creator for emails, social posts and banners'], ['Booking', 'A booking form designed like a boarding pass'],
  ['Imagery', 'Eleven rooms: a penthouse, a jet, a villa and a yacht'], ['Layout', 'A top-ten article format with a takeaway on every entry'], ['Design', 'A CV, social banners and share images'], ['Film', 'Screen-recorded walk-throughs for social'],
];
const OUT = [];
/* ---------- home */
OUT.push(['', shell({
  title: 'Matt King / AI: websites, tools and automations built with AI',
  desc: 'Matt King is an AI partner for businesses. Personal brand websites, systems that replace spreadsheets, AI agents and campaign imagery, built in days and explained in plain words.',
  cls: 'home',
  body: `<section class="hero">
  <img class="hero-pic" src="/photos/about-portrait.webp" srcset="/photos/about-portrait-sm.webp 900w, /photos/about-portrait.webp 1600w" sizes="(max-width: 820px) 120vw, 60vw" width="1600" height="1600" alt="Matt King, in black and white" fetchpriority="high" decoding="async">
  <p class="mono kick" data-rv><i aria-hidden="true"></i>Matt King · AI partner for businesses</p>
  <h1 class="h1" data-w>I build what your business is <em>missing.</em></h1>
  <p class="lead" data-rv style="--d:.5s">Websites, systems and AI helpers. Built in days. Explained in plain English.</p>
  <p class="hero-cta" data-rv style="--d:.6s"><a class="btn lg acc" href="contact/"><span>Start a project</span><i aria-hidden="true">→</i></a><a class="btn lg ghost" href="#start"><span>Not sure what you need?</span></a></p>
  <ul class="hero-facts" data-rv style="--d:.7s">${[['Days, not months', 'From first call to live'], ['A fixed price', 'Agreed before I start'], ['No jargon', 'Ever']].map(([t, d]) => `<li><b>${t}</b><span class="mono">${d}</span></li>`).join('')}</ul>
</section>

<section class="say" data-say aria-label="In short">
  <div class="say-in">
    <p class="mono kick"><i aria-hidden="true"></i>First things first</p>
    <p class="say-t">You don't need to understand AI. You need someone who does, and who'll explain it like a <em>normal person.</em></p>
  </div>
</section>

<section class="sec" id="start">
  ${head('Start here', 'What\'s slowing <em>you down?</em>', 'Pick the one that sounds like you.')}
  <div class="pick" data-pick data-rv>
    <div class="pick-q" role="tablist" aria-label="What's slowing you down?">${PICK.map(([q], i) => `<button type="button" role="tab" id="pq-${i}" aria-controls="pa-${i}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}><span class="mono">${pad(i + 1)}</span>${esc(q)}</button>`).join('')}</div>
    <div class="pick-a">${PICK.map(([, ans, what, eg, , href, go], i) => `<div role="tabpanel" id="pa-${i}" aria-labelledby="pq-${i}"${i ? ' hidden' : ''}>
      <p class="mono">You need</p><h3>${esc(ans)}</h3><p class="pick-w">${esc(what)}</p>
      <p class="pick-e"><span class="mono">One I made earlier</span>${esc(eg)}</p>
      <p class="pick-go"><a class="btn acc" href="contact/"><span>Talk to me about this</span><i aria-hidden="true">→</i></a><a class="btn ghost" href="${href}"><span>${go}</span></a></p>
    </div>`).join('')}</div>
  </div>
</section>

<section class="sec dark" id="words">
  ${head('AI in plain English', 'Six words, <em>explained.</em>', 'Nobody was born knowing this. If a word isn\'t here, ask me. There are no silly questions.')}
  <dl class="words">${WORDS.map(([w, d]) => `<div data-rv><dt>${w}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>
</section>

<section class="sec" id="what">
  ${head('What I build', 'Six things. Or the one <em>you invent.</em>', 'If it lives on a screen, I can probably build it.')}
  <div class="tiles">${SERVICES.map(s => `<a class="tile" href="services/#${s.id}" data-rv><span class="tile-n" aria-hidden="true">${s.n}</span><h3>${s.name}</h3><p>${esc(s.line)}</p><i aria-hidden="true">→</i></a>`).join('')}</div>
  <div class="see">
    <div class="see-c" data-rv><p class="mono">See it · Systems</p><h3>Your spreadsheet, <em>grown up.</em></h3>${VISUAL.systems}</div>
    <div class="see-c" data-rv><p class="mono">See it · AI helpers</p><h3>A night's work, <em>while you sleep.</em></h3>${VISUAL.agents}</div>
  </div>
</section>

<section class="sec" id="cost">
  ${head('Good to know', 'Built with AI. Not <em>billed by AI.</em>', 'Two kinds of build. Knowing the difference saves you money.')}
  <div class="two">
    <div class="two-c a" data-rv><p class="mono">One-off builds</p><h3>Made with AI. Runs without it.</h3><p>Like a builder using power tools. Once it's built, the tools go home.</p><ul>${['Websites', 'Systems', 'Asset creators', 'Decks'].map(t => `<li>${t}</li>`).join('')}</ul><p class="two-f"><b>£0</b><span class="mono">in AI costs to run</span></p></div>
    <div class="two-c b" data-rv><p class="mono">AI helpers</p><h3>Thinks for itself, every time.</h3><p>For jobs that need judgement: reading, researching, writing. A small cost each time, agreed up front.</p><ul>${['Research', 'First drafts', 'Sorting', 'Answering'].map(t => `<li>${t}</li>`).join('')}</ul><p class="two-f"><b>Pennies</b><span class="mono">per job</span></p></div>
  </div>
</section>

<section class="sec" id="work">
  ${head('Proof', 'Things I\'ve <em>actually built.</em>', 'Not ideas. Not mock-ups. Live, working, in use.')}
  <div class="strip" data-rv><div>${BUILT.map(([k, t], i) => `<article><span class="mono">${pad(i + 1)} · ${k}</span><p>${esc(t)}</p></article>`).join('')}</div></div>
  <div class="cases lead-1">${LIVE.slice(0, 3).map((c, i) => caseCard(c, '', i)).join('')}</div>
  <p class="more"><a class="btn ghost" href="work/"><span>All the work</span><i aria-hidden="true">→</i></a></p>
</section>

<section class="sec dark" id="how">
  ${head('How it works', 'Four steps. <em>That\'s it.</em>')}
  ${steps()}
</section>

<section class="sec" id="me">
  <div class="me">
    <div class="me-pic" data-rv><img src="/photos/about-portrait.webp" alt="Matt King" loading="lazy" decoding="async"><p class="mono">Matt King · London & Manchester</p></div>
    <div class="me-t">
      <p class="mono kick" data-rv><i aria-hidden="true"></i>About me</p>
      <h2 class="h2" data-w>A marketer who <em>builds.</em></h2>
      <p class="big" data-rv>I spent years writing the brief and waiting six weeks for someone to make it. So I learned to build it myself.</p>
      <ul class="me-pts" data-rv>${['I\'ve been the client. I know what you actually need.', 'I build with AI every day, not just talk about it.', 'I explain things the way I\'d want them explained to me.'].map(t => `<li>${t}</li>`).join('')}</ul>
      <p class="me-cta" data-rv><a class="btn" href="about/"><span>More about me</span><i aria-hidden="true">→</i></a><a class="btn ghost" href="${MAIN}/"><span>See my other site</span><i aria-hidden="true">↗</i></a></p>
    </div>
  </div>
</section>

<section class="sec" id="rules">
  ${head('You\'re in good hands', 'Four <em>promises.</em>')}
  <div class="rules">${PRINCIPLES.map(([t, d]) => `<div data-rv><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
</section>`,
})]);

/* ---------- work */
OUT.push(['work', shell({
  path: 'work', title: 'Work: websites, tools and automations by Matt King', desc: 'Case studies of websites, internal tools, automations and interactive experiences Matt King has built with AI.',
  body: `<section class="pg-hero"><p class="mono kick" data-rv><i aria-hidden="true"></i>Work</p><h1 class="h1" data-w>Things I've <em>built.</em></h1><p class="lead" data-rv>Websites, tools, automations and an entire virtual world. Each one started as a sentence.</p></section>
<section class="sec tight"><div class="cases lead-1">${CASES.map((c, i) => caseCard(c, '../', i)).join('')}</div></section>`,
})]);
LIVE.forEach((c, i) => {
  const next = LIVE[(i + 1) % LIVE.length], svc = SERVICES.filter(s => c.services.includes(s.id));
  OUT.push([`work/${c.slug}`, shell({
    path: `work/${c.slug}`, title: `${c.name}: ${c.line} | Matt King / AI`, desc: `${c.brief}`,
    ld: [{ '@type': 'CreativeWork', name: c.name, description: c.line, creator: { '@type': 'Person', name: 'Matt King' }, url: `${SITE}/work/${c.slug}/` }],
    body: `<section class="pg-hero case">
  <p class="mono kick" data-rv><i aria-hidden="true"></i><a href="../">Work</a> / ${esc(c.kind)}${c.year ? ' / ' + c.year : ''}</p>
  <h1 class="h1" data-w>${esc(c.name)}</h1>
  <p class="lead" data-rv>${esc(c.line)}</p>
</section>
<section class="sec tight">
  <div class="case-art" data-rv>${caseArt(c)}</div>
  <div class="case-grid">
    <aside class="case-side">
      <dl>${c.facts.map(([n, w]) => `<div><dt>${esc(n)}</dt><dd class="mono">${esc(w)}</dd></div>`).join('')}</dl>
      <p class="mono case-tags">${svc.map(s => `<a href="../../services/#${s.id}">${s.name}</a>`).join('')}</p>
      ${c.link ? `<a class="btn" href="${c.link[0]}"><span>${esc(c.link[1])}</span><i aria-hidden="true">↗</i></a>` : ''}
      ${c.note ? `<p class="case-note">${esc(c.note)}</p>` : ''}
    </aside>
    <div class="case-body">
      <h2 class="h3">The brief</h2><p class="big">${esc(c.brief)}</p>
      <h2 class="h3">What I built</h2><ul class="ticks">${c.did.map(d => `<li>${esc(d)}</li>`).join('')}</ul>
    </div>
  </div>
  ${c.shots && c.shots.length > 1 ? `<div class="case-shots${c.phone ? ' with-phone' : ''}">${c.shots.slice(1).map(s => `<div data-rv>${frame(pic(s, `${c.name}: another screen`))}</div>`).join('')}${c.phone ? `<div class="ph" data-rv>${pic(c.phone, `${c.name} on a phone`)}</div>` : ''}</div>` : ''}
</section>
<section class="sec next"><a href="../${next.slug}/"><span class="mono">Next case study</span><b>${esc(next.name)} <i aria-hidden="true">→</i></b></a></section>`,
  })]);
});

/* ---------- services */
OUT.push(['services', shell({
  path: 'services', title: 'Services: what Matt King builds with AI', desc: 'Websites, internal tools, automations, AI imagery and film, and advice and training for businesses, from Matt King.',
  body: `<section class="pg-hero"><p class="mono kick" data-rv><i aria-hidden="true"></i>Services</p><h1 class="h1" data-w>What I can <em>build for you.</em></h1><p class="lead" data-rv>Six things, done properly. Pick one, or tell me the problem and I'll tell you which fits.</p>
  <nav class="jump mono" aria-label="Services" data-rv>${SERVICES.map(s => `<a href="#${s.id}">${s.n} ${s.name}</a>`).join('')}</nav></section>
${SERVICES.map((s, i) => `<section class="sec svc-d${i % 2 ? ' alt' : ''}" id="${s.id}">
  <div class="svc-d-l"><p class="svc-d-n" aria-hidden="true">${s.n}</p><h2 class="h2">${s.name}</h2><p class="lead">${esc(s.line)}</p></div>
  <div class="svc-d-r" data-rv>
    <p class="big">${esc(s.p)}</p>
    <h3 class="mono">What you get</h3><ul class="ticks">${s.get.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
    <h3 class="mono">Good for</h3><p>${esc(s.good)}</p>
    ${LIVE.some(c => c.services.includes(s.id)) ? `<p class="svc-d-see mono">See it in action: ${LIVE.filter(c => c.services.includes(s.id)).map(c => `<a href="../work/${c.slug}/">${esc(c.name)}</a>`).join('')}</p>` : ''}
  </div>
</section>`).join('\n')}
<section class="sec dark">${head('How it works', 'The same four steps, <em>every time.</em>')}${steps()}</section>`,
})]);

/* ---------- about */
OUT.push(['about', shell({
  path: 'about', title: 'About Matt King: marketer by day, builder by night', desc: 'Matt King is a global sports marketing leader who designs and builds websites, tools and automations with AI.',
  ld: [{ '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
  body: `<section class="pg-hero face"><img class="hero-pic" src="/photos/about-portrait.webp" width="1600" height="1600" alt="Matt King, in black and white" fetchpriority="high" decoding="async"><p class="mono kick" data-rv><i aria-hidden="true"></i>About</p><h1 class="h1" data-w>A marketer who <em>builds.</em></h1><p class="lead" data-rv>I've spent my career in sport and fashion marketing. I build with AI because I got tired of waiting for things to be made.</p></section>
<section class="sec tight about">
  <div class="about-txt" data-rv>
    <p class="big">I'm Matt King. By day I'm a global sports marketing leader, working across football, fashion and culture. That work has its own home at <a href="${MAIN}/">bymattking.com</a>.</p>
    <p>This is the other arm. Over the last few years I've taught myself to design and build with AI: first small tools to speed up my own work, then full websites, a virtual world, and systems that research and draft while I sleep.</p>
    <p>I don't come at this as an engineer. I come at it as the person who used to write the brief and wait six weeks. I know what a marketing team, a founder or a busy leader needs, because I've been all three. That's why what I build is simple to use, looks the part, and gets explained in plain words.</p>
    <p>I work with a small number of businesses at a time, so each one gets my full attention.</p>
  </div>
  <div class="about-facts">${[['Based', 'London and Manchester'], ['Works with', 'Founders, brands, agencies, clubs and in-house teams'], ['Builds', 'Websites, tools, automations, imagery'], ['Believes', 'AI is the pit crew, not the driver']].map(([k, v], i) => `<div data-rv><p class="mono">${k}</p><p>${v}</p></div>`).join('')}</div>
</section>
<section class="sec">${head('How I work', 'Four promises.')}<div class="rules">${PRINCIPLES.map(([t, d], i) => `<div data-rv><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></section>
<section class="sec faq">${head('Questions people ask', 'Straight <em>answers.</em>')}<div class="faq-l">${FAQ.map(([q, a]) => `<details data-rv><summary>${esc(q)}<i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join('')}</div></section>`,
})]);

/* ---------- contact */
OUT.push(['contact', shell({
  path: 'contact', title: 'Start a project with Matt King', desc: 'Tell Matt King what you want built. A website, a tool, an automation, campaign imagery or a straight answer on where AI fits.',
  body: `<section class="pg-hero contact"><p class="mono kick" data-rv><i aria-hidden="true"></i>Start a project</p><h1 class="h1" data-w>Tell me what you <em>wish existed.</em></h1><p class="lead" data-rv>A sentence is enough. I'll reply within two working days with a few questions or a time to talk.</p></section>
<section class="sec tight">
  <form class="form" data-form novalidate>
    <fieldset class="f-chips"><legend class="mono">What do you need?</legend>${[...SERVICES.map(s => s.name), 'Not sure yet'].map((n, i) => `<label><input type="checkbox" name="need" value="${n}"><span>${n}</span></label>`).join('')}</fieldset>
    <label class="f"><span class="mono">Describe it</span><textarea name="message" rows="4" required placeholder="We spend every Monday building the same report by hand…"></textarea></label>
    <div class="f-row"><label class="f"><span class="mono">Your name</span><input name="name" type="text" autocomplete="name" required></label><label class="f"><span class="mono">Company</span><input name="company" type="text" autocomplete="organization"></label></div>
    <label class="f"><span class="mono">Email</span><input name="email" type="email" autocomplete="email" required></label>
    <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p class="f-send"><button class="btn lg" type="submit"><span>Send it</span><i aria-hidden="true">→</i></button><span class="f-note" data-form-note role="status" aria-live="polite"></span></p>
  </form>
  <div class="form-done" data-form-done hidden><p class="mono kick"><i aria-hidden="true"></i>Sent</p><h2 class="h2">Got it. <em>Thank you.</em></h2><p class="lead">I'll be in touch within two working days.</p><p><a class="btn ghost" href="../work/"><span>See the work while you wait</span><i aria-hidden="true">→</i></a></p></div>
</section>`,
})]);

for (const [path, html] of OUT) { const dir = `${root}ai/${path ? path + '/' : ''}`; mkdirSync(dir, { recursive: true }); writeFileSync(dir + 'index.html', html); }
// the new multi-page site under ai/v2 is written by tools/ai2.mjs; ai/office is written by hand. Both are added to the list here
writeFileSync(`${root}tools/ai.json`, JSON.stringify([...OUT.map(([p]) => `ai/${p ? p + '/' : ''}index.html`), 'ai/office/index.html', ...V2_PAGES], null, 1));
writeFileSync(`${root}public/ai/favicon.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#070708"/><path d="M16 46V18h6l10 16 10-16h6v28h-6V29l-8 13h-4l-8-13v17z" fill="#c8ff3e"/></svg>`);
console.log(`ai: wrote ${OUT.length} pages`);
