// The new AI site (preview at /ai/v2/): a small multi-page site, written out as plain HTML from the data below.
// Pages: home, work (and one page per piece of work), learn, about, contact. Every link is relative, so the same
// files work at /ai/v2/ on the preview and at the root of ai.bymattking.com later. Script and styles: src/ai/v2.js, v2.css.
import { mkdirSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url).pathname;
const arrow = '<i aria-hidden="true">→</i>';

// ---- the work. `proof` is the live demo each page plays as you scroll; `thumb` is its card on the home and work pages.
const bw = (host, imgs) => `<div class="bw"><div class="bw-bar"><i></i><i></i><i></i><span class="mono">${host}</span></div><div class="bw-view"><div class="bw-strip">${imgs.map(([s, a]) => `<img src="${s}" alt="${a}">`).join('')}</div></div></div>`;
const WORK = [
  { slug: 'imagery', name: 'Imagery and film', short: 'Imagery', play: 'looks', title: 'A campaign shoot, without the shoot.',
    lead: 'Pictures and film made with AI, directed like a real shoot, so twenty pictures look like one set.',
    steps: [['A brief, like a real shoot.', 'The look, the light and the mood, written down first.'], ['Dozens of options, cut hard.', 'AI makes the frames. Taste picks the few worth keeping.'], ['Checked as a set.', 'So the campaign feels like one shoot.']],
    thumb: '<img src="/rooms/living.webp" alt="" loading="lazy">',
    proof: `<div class="proof on p-looks"><figure><img src="/rooms/living.webp" alt="A penthouse living room, made with AI"></figure><figure><img src="/rooms/wardrobe.webp" alt="A walk-in wardrobe, made with AI in the same look"></figure><figure><img src="/rooms/monaco.webp" alt="A yacht in Monaco, made with AI in the same look"></figure><figure><img src="/rooms/rooftop.webp" alt="A rooftop terrace, made with AI in the same look"></figure><p class="chip mono"><b>11</b> rooms · <b>1</b> look · <b>0</b> shoot days</p></div>` },
  { slug: 'websites', name: 'Websites', short: 'Websites', play: 'found', title: 'A website nobody else has.',
    lead: 'No template. No platform fee. Designed around you, built in days, and yours to own.',
    steps: [['You tell me who you are.', 'I design around that, not around a theme.'], ['You watch it take shape.', 'On a private link only you can open.'], ['Live when you say so.', 'Then it\'s yours, with nothing to rent.']],
    thumb: '<img src="/ai/site-home.webp" alt="" loading="lazy">',
    proof: `<div class="proof on p-found">${bw('bymattking.com', [['/ai/site-home.webp', 'The home page of bymattking.com'], ['/ai/site-writing.webp', ''], ['/ai/site-article.webp', ''], ['/ai/site-about.webp', ''], ['/ai/site-book.webp', '']])}<div class="ph"><img src="/ai/site-phone.webp" alt="bymattking.com on a phone"></div></div>` },
  { slug: 'games', name: 'Games and launches', short: 'Games', play: 'game', title: 'A game people play, not an ad they skip.',
    lead: 'People scroll past adverts. They stop for something they can play. Go on, tap the ball.',
    steps: [['Start with the launch.', 'What is the one thing people should remember?'], ['Build a small game around it.', 'Simple enough to play in ten seconds.'], ['Put it on a link.', 'People play, share a score and remember the name.']],
    thumb: '<div class="t-game"><i></i><span class="mono">Tap to play</span></div>',
    proof: `<div class="proof on p-game" id="game"><canvas aria-label="A keepy-uppy game. Tap the ball to keep it in the air."></canvas><div class="hud mono"><span>Score <b id="score">0</b></span><span>Best <b id="best">0</b></span></div><p class="tap" id="tap">Tap the ball. Keep it up.</p><p class="chip mono">A demo, built for this page</p></div>` },
  { slug: 'tools', name: 'Tools and apps', short: 'Tools', play: 'runs', title: 'Your own tool, instead of another subscription.',
    lead: 'You don\'t need a subscription for every job. I build the tool once, around how your team already works.',
    steps: [['List what the app really does.', 'It is usually three things, not three hundred.'], ['Build only that.', 'One clean screen, in your brand.'], ['Built with AI, runs without it.', 'So there\'s nothing to pay each time.']],
    thumb: '<div class="t-tools"><s>An email tool</s><s>A social tool</s><s>A banner tool</s><b>One tool. Yours.</b></div>',
    proof: `<div class="proof on p-runs"><div class="subs"><p class="mono">Every month</p><ul><li><s>An email tool</s><span class="mono">/ month</span></li><li><s>A social tool</s><span class="mono">/ month</span></li><li><s>A banner tool</s><span class="mono">/ month</span></li></ul><p class="tot mono">Subscriptions <b data-subs>3</b></p></div><div class="kit"><p class="mono">One tool · built once</p><div class="kit-brief"><p>"Summer sale. Ends Friday. Make the email, the post and the banner."</p><span class="mono">One brief →</span></div><div class="kit-outs"><div class="o-mail"><p class="mono">Email</p><em>Ends Friday</em><i></i><i></i><i></i><u>Shop the sale</u></div><div class="o-post"><p class="mono">Social</p><b><em>Ends<br>Friday.</em></b></div><div class="o-ban"><p class="mono">Banner</p><b><em>Summer sale</em><u>Shop</u></b><b class="sm"><em>Ends Friday</em></b></div></div></div></div>` },
  { slug: 'helpers', name: 'AI helpers', short: 'Helpers', play: 'night', title: 'Helpers that work while you sleep.',
    lead: 'AI helpers with one job each. They do the legwork, show their sources and wait for a person to say yes.',
    steps: [['Give each helper one job.', 'One finds, one checks, one writes.'], ['Make them show their sources.', 'So you can trust what they found.'], ['Keep a person in charge.', 'Nothing goes out without a yes.']],
    thumb: '<div class="t-night"><b>07:42</b><span class="mono">Three stories, ready</span></div>',
    proof: `<div class="proof on p-night"><div class="sky"><i data-orb></i></div><p class="clock" data-clock>23:00</p><ol><li><b>Scout</b> reads the news across sport, fashion, music and culture.</li><li><b>Checker</b> tests every fact and keeps the source.</li><li><b>Writer</b> turns the best three into short pitches.</li><li class="on"><b>Delivered.</b> Three stories, waiting for my yes.</li></ol></div>` },
  { slug: 'business', name: 'A whole business', short: 'Business', play: 'biz', title: 'A business built and run with AI.',
    lead: 'Higher Highs Academy: a free trading course and simulator. The site, the replies and the marketing, all built with AI.',
    steps: [['The website.', 'Seventy lessons and a working simulator, designed and built with AI.'], ['The replies.', 'A tool I built answers its messages, in place of a paid subscription.'], ['The marketing.', 'The social plan, and the posts that go out.']],
    thumb: '<img src="/ai/hha-1.webp" alt="" loading="lazy">',
    proof: `<div class="proof on p-biz">${bw('higherhighsacademy.com', [['/ai/hha-1.webp', 'The home page of Higher Highs Academy'], ['/ai/hha-2.webp', ''], ['/ai/hha-3.webp', ''], ['/ai/hha-4.webp', '']])}<ul class="nums"><li><b data-n="70">70</b><span class="mono">lessons</span></li><li><b data-n="26">26</b><span class="mono">patterns</span></li><li><b data-n="130">130</b><span class="mono">terms</span></li><li><b data-n="7">7</b><span class="mono">coached trades</span></li></ul></div>` },
];
const WORDS = [
  ['AI', 'Software you can talk to in normal words. It can read, write, sort, design and build.', '"Turn these meeting notes into an email to the team."'],
  ['Prompt', 'What you type to ask for something. A good brief, basically.', '"A landing page for a padel club. Dark, premium, one button."'],
  ['AI agent', 'A helper with one job. It gets on with it without being asked each time.', 'A scout that reads the news at 7am and brings you three stories.'],
  ['Automation', 'A job that runs itself. Every morning, every Monday, every time an email arrives.', 'New enquiry in. Reply drafted, diary checked, note saved.'],
  ['Built with AI', 'I used AI to make it. Once it\'s made, it runs without AI and costs nothing to use.', 'A website, a game, a calculator for your quotes.'],
  ['Runs on AI', 'It asks an AI service every time it works. That costs a little each time.', 'A chat helper that answers customers at midnight.'],
];

// ---- shared pieces. `r` is the way back to the site's root from the page being written ('' , '../' or '../../').
const pad2 = n => String(n).padStart(2, '0');
const cards = (r, big) => `<div class="cards${big ? ' big' : ''}">${WORK.map((w, i) => `<a class="card" href="${r}work/${w.slug}/" data-r="fade" style="--d:${(i % 3) * 0.08}s"><div class="thumb">${w.thumb}</div><div class="card-t"><span class="mono">${pad2(i + 1)} · ${w.name}</span><h3>${w.title}</h3>${big ? `<p>${w.lead}</p>` : ''}<b>See how it was made ${arrow}</b></div></a>`).join('')}</div>`;
const ask = r => `<section class="s-ask" data-zone="lime" data-blob=".5,.5,.5,.5" data-energy=".9">
  <p class="mono" data-r="fade">Your turn</p>
  <h2 data-r="smear">What's yours?</h2>
  <p class="type"><span data-type>We've always wanted to…</span><i aria-hidden="true"></i></p>
  <div class="ask-foot"><p>The thing you've been told can't be done, costs too much or takes too long. Tell me in a sentence, and I'll tell you how I'd build it.</p><a class="go big" href="${r}contact/"><span>Drop me a note</span>${arrow}</a></div>
  ${foot(r)}
</section>`;
const foot = r => `<footer class="foot"><nav><a href="${r}work/">Work</a><a href="${r}learn/">Learn</a><a href="${r}about/">About</a><a href="${r}contact/">Contact</a></nav><p class="mono"><span>Matt King / AI</span><a href="https://www.bymattking.com/" rel="noopener">bymattking.com ↗</a></p></footer>`;
function page({ path, depth, title, desc, at, body }) {
  const r = '../'.repeat(depth), src = '../'.repeat(depth + 2) + 'src/ai/v2.js', nav = [['work', 'Work'], ['learn', 'Learn'], ['about', 'About']];
  return [path, `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0a0a0b">
<link rel="icon" href="/ai/favicon.svg" type="image/svg+xml">
<script type="module" src="${src}"></script>
</head>
<body data-page="${at}">
<canvas class="field" data-field aria-hidden="true"></canvas>
<div class="grain" data-grain aria-hidden="true"></div>
<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs data-defs></defs></svg>
<a class="skip" href="#main">Skip to the page</a>
<header class="hd">
  <a class="mark" href="${r || './'}">Matt King <i>/</i> AI</a>
  <nav>${nav.map(([k, t]) => `<a href="${r}${k}/"${at === k ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  <a class="cta" href="${r}contact/"><span>Drop me a note</span><span class="sm">Contact</span>${arrow}</a>
  <i class="bar" data-bar aria-hidden="true"></i>
</header>
<main id="main">
${body}
</main>
</body>
</html>
`];
}
const top = (eyebrow, h1, sub) => `<section class="s-top" data-zone="dark" data-blob=".78,.7,.18,.25" data-energy=".6">
  <p class="mono eyebrow" data-r="fade">${eyebrow}</p>
  <h1 class="h-page" data-r="smear">${h1}</h1>
  ${sub ? `<p class="sub" data-r="fade" style="--d:.15s">${sub}</p>` : ''}
</section>`;

// ---- the pages
const OUT = [];
OUT.push(page({ path: '', depth: 0, at: 'home', title: 'Matt King / AI: websites, tools and content, built with AI',
  desc: 'Matt King builds websites, tools, content and games for businesses, using AI. See what he has made, how each was built, and learn the basics for free.',
  body: `<section class="pin s-hero" data-pin="hero" data-zone="dark" data-blob=".74,.66,.16,.22" data-energy=".85" style="--len:.5">
  <div class="pin-in">
    <p class="mono eyebrow" data-r="fade">Matt King · I build things with AI</p>
    <h1 data-hero><span data-split>Nothing is</span> <em><span data-split>impossible</span><i data-strike aria-hidden="true"></i></em> <span data-split>any more.</span></h1>
    <div class="hero-foot" data-hero-foot>
      <div class="hero-say" data-r="fade" style="--d:.5s">
        <p class="sub">I'm Matt. I use AI to build websites, tools, content and games for businesses. Here's what I've made, how each one was built, and how to start yourself.</p>
        <div class="acts"><a class="go big" href="work/"><span>See what I've built</span>${arrow}</a><a class="ghost" href="learn/">New to AI? Start here</a></div>
      </div>
      <p class="mono cue" data-r="fade" style="--d:.7s"><i aria-hidden="true"></i>Scroll</p>
    </div>
  </div>
</section>
<section class="s-doors" data-zone="dark" data-blob=".2,.3,.85,.7" data-energy=".4">
  <p class="mono eyebrow" data-r="fade">Start here</p>
  <h2 data-r="smear">What brings you here?</h2>
  <div class="doors">
    <a href="work/" data-r="fade"><span class="mono">01</span><h3>I'm curious what AI can really do.</h3><p>Six real things I've built, and how each one was made.</p><b>See the work ${arrow}</b></a>
    <a href="learn/" data-r="fade" style="--d:.08s"><span class="mono">02</span><h3>I want to understand it first.</h3><p>The six words that matter, in plain English. Free.</p><b>Learn the basics ${arrow}</b></a>
    <a href="contact/" data-r="fade" style="--d:.16s"><span class="mono">03</span><h3>I need something built.</h3><p>Tell me the problem in a sentence. I'll reply with how I'd do it.</p><b>Drop me a note ${arrow}</b></a>
  </div>
</section>
<section class="s-say2" data-zone="dark" data-blob=".8,.4,.2,.7" data-energy=".5">
  <p class="mono eyebrow">What I believe</p>
  <p class="say" data-say>You can build whatever you want now. For any part of your business. No template, and no monthly app for every job.</p>
</section>
<section class="s-work" data-zone="dark" data-blob=".86,.3,.12,.8" data-energy=".5">
  <div class="sec-h"><div><p class="mono eyebrow" data-r="fade">The work</p><h2 data-r="smear">Six things I've built.</h2></div><a class="ghost" href="work/" data-r="fade">See all the work ${arrow}</a></div>
  ${cards('', false)}
</section>
<section class="s-teach" data-zone="paper" data-blob=".8,.3,.2,.8" data-energy=".5">
  <p class="mono eyebrow" data-r="fade">Learn it yourself · Free</p>
  <h2 data-r="smear">Six words. That's all the jargon you need.</h2>
  <ul class="wordrow" data-r="fade" style="--d:.1s">${WORDS.map(w => `<li>${w[0]}</li>`).join('')}</ul>
  <a class="go big" href="learn/" data-r="fade" style="--d:.2s"><span>Learn the basics</span>${arrow}</a>
</section>
${ask('')}` }));

OUT.push(page({ path: 'work', depth: 1, at: 'work', title: 'Work: what Matt King builds with AI',
  desc: 'Six real things built with AI: imagery, websites, games, tools, AI helpers and a whole business. Each one shows how it was made.',
  body: `${top('The work', 'Six things I\'ve built.', 'Each one is real. Open any of them to see it working, and the three steps it took to make.')}
<section class="s-work flush" data-zone="dark" data-blob=".2,.6,.8,.3" data-energy=".5">${cards('../', true)}</section>
${ask('../')}` }));

WORK.forEach((w, i) => { const next = WORK[(i + 1) % WORK.length];
  OUT.push(page({ path: `work/${w.slug}`, depth: 2, at: 'work', title: `${w.name}: ${w.title} Matt King / AI`, desc: w.lead,
    body: `<section class="pin s-list" data-pin="work" data-play="${w.play}" data-zone="dark" data-blob=".86,.3,.12,.8" data-energy=".7" style="--len:1.15">
  <div class="pin-in">
    <div class="l-top"><p class="mono"><a href="../">Work</a> / ${w.name}</p><p class="mono" data-count>${pad2(i + 1)} / ${pad2(WORK.length)}</p></div>
    <div class="l-body">
      <div class="l-lines"><article class="l-line on">
        <p class="mono k" data-r="fade">${w.name}</p><h1 class="h-work" data-r="smear">${w.title}</h1>
        <p class="lead" data-r="fade" style="--d:.15s">${w.lead}</p>
        <p class="mono keep" data-r="fade" style="--d:.3s"><i aria-hidden="true"></i>${w.play === 'game' ? 'Play it, then keep scrolling' : 'Keep scrolling to watch it work'}</p>
      </article></div>
      <div class="l-stage">${w.proof}</div>
    </div>
    <div class="l-prog"><i data-prog></i></div>
  </div>
</section>
<section class="s-made" data-zone="dark" data-blob=".2,.7,.8,.3" data-energy=".5">
  <p class="mono eyebrow" data-r="fade">How it was made</p>
  <h2 data-r="smear">Three steps.</h2>
  <ol class="made">${w.steps.map(([b, t], n) => `<li data-r="fade" style="--d:${n * 0.08}s"><span class="mono">${pad2(n + 1)}</span><h3>${b}</h3><p>${t}</p></li>`).join('')}</ol>
  <a class="nextup" href="../${next.slug}/" data-r="fade"><span class="mono">Next · ${next.name}</span><b>${next.title}</b>${arrow}</a>
</section>
${ask('../../')}` })); });

OUT.push(page({ path: 'learn', depth: 1, at: 'learn', title: 'Learn: AI in six plain words. Matt King / AI',
  desc: 'The six words you need to understand AI, each explained in one plain sentence with an example. Free.',
  body: `<section class="s-top" data-zone="paper" data-blob=".8,.3,.2,.8" data-energy=".5">
  <p class="mono eyebrow" data-r="fade">Learn it yourself · Free</p>
  <h1 class="h-page" data-r="smear">Six words. That's all the jargon you need.</h1>
  <p class="sub" data-r="fade" style="--d:.15s">Most of what you hear about AI is one of these six ideas with a fancier name. Learn them and you can follow any conversation about it.</p>
</section>
<section class="s-words" data-zone="paper" data-blob=".3,.6,.8,.3" data-energy=".5">
  <div class="words">${WORDS.map(([w, p, eg], i) => `<article data-r="fade" style="--d:${(i % 3) * 0.08}s"><span class="mono">${pad2(i + 1)}</span><h2>${w}</h2><p>${p}</p><blockquote><span class="mono">For example</span>${eg}</blockquote></article>`).join('')}</div>
  <div class="soon" data-r="fade"><span class="mono">Next</span><h2>Lessons are on the way.</h2><p>One for each kind of work on this site, free. <a href="../contact/">Tell me what you'd learn first ${arrow}</a></p></div>
</section>
${ask('../')}` }));

OUT.push(page({ path: 'about', depth: 1, at: 'about', title: 'About: a marketer who builds. Matt King / AI',
  desc: 'Matt King has spent his career in marketing. He uses AI to build websites, tools, content and games that get noticed, understood and used.',
  body: `<section class="s-about tall" data-zone="dark" data-blob=".15,.75,.85,.25" data-energy=".6">
  <div class="rows" aria-hidden="true">
    <p class="row"><span>Websites</span><span>Imagery</span><span>Film</span><span>Games</span><span>Systems</span><span>AI helpers</span><span>Websites</span><span>Imagery</span><span>Film</span><span>Games</span><span>Systems</span><span>AI helpers</span></p>
    <p class="row rev"><span>Presentations</span><span>Teaching</span><span>Automations</span><span>Brands</span><span>Launches</span><span>Presentations</span><span>Teaching</span><span>Automations</span><span>Brands</span><span>Launches</span></p>
  </div>
  <div class="about-in">
    <p class="mono eyebrow" data-r="fade">About</p>
    <h1 class="h-page" data-r="smear">A marketer who builds.</h1>
    <p data-r="fade" style="--d:.1s">I'm Matt King. I've spent my career in marketing, so I build things to be noticed, understood and used, not just to work.</p>
    <p data-r="fade" style="--d:.18s">This is a studio of one. You talk to me, I build it, and you own what I make.</p>
    <a class="go" data-r="fade" style="--d:.26s" href="https://www.bymattking.com/" rel="noopener"><span>See the marketing side</span>${arrow}</a>
  </div>
</section>
<section class="s-made" data-zone="dark" data-blob=".8,.3,.2,.7" data-energy=".5">
  <p class="mono eyebrow" data-r="fade">How I work</p>
  <h2 data-r="smear">Three promises.</h2>
  <ol class="made">
    <li data-r="fade"><span class="mono">01</span><h3>Plain English.</h3><p>No jargon. If I use one of the six words, I'll explain it.</p></li>
    <li data-r="fade" style="--d:.08s"><span class="mono">02</span><h3>You watch it take shape.</h3><p>On a private link, from the first day, so nothing is a surprise.</p></li>
    <li data-r="fade" style="--d:.16s"><span class="mono">03</span><h3>You own it.</h3><p>What I build is yours to keep, with nothing to rent from me.</p></li>
  </ol>
</section>
${ask('../')}` }));

OUT.push(page({ path: 'contact', depth: 1, at: 'contact', title: 'Contact: tell Matt King what you want built',
  desc: 'Tell Matt King the thing you have been told cannot be done. He replies personally, in plain English, with how he would build it.',
  body: `<section class="s-yours" data-zone="lime" data-blob=".5,.5,.5,.5" data-energy=".9">
  <p class="mono eyebrow" data-r="fade">Drop me a note</p>
  <h1 data-r="smear">What's yours?</h1>
  <form class="note" data-form novalidate data-r="fade" style="--d:.15s">
    <label class="big"><span class="mono">The thing you want built</span><textarea name="message" rows="2" required placeholder="We've always wanted to…"></textarea></label>
    <div class="row2"><label><span class="mono">Your name</span><input name="name" autocomplete="name" required></label><label><span class="mono">Your email</span><input name="email" type="email" autocomplete="email" required></label></div>
    <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" hidden>
    <div class="send"><button class="go big"><span>Send it to Matt</span>${arrow}</button><p class="fnote" data-form-note aria-live="polite">I'll reply personally, in plain English.</p></div>
  </form>
  <p class="done" data-form-done hidden>Got it. I'll come back to you personally.</p>
  ${foot('../')}
</section>` }));

for (const [path, html] of OUT) { const dir = `${root}ai/v2/${path ? path + '/' : ''}`; mkdirSync(dir, { recursive: true }); writeFileSync(dir + 'index.html', html); }
export const V2_PAGES = OUT.map(([p]) => `ai/v2/${p ? p + '/' : ''}index.html`);
console.log(`ai v2: wrote ${OUT.length} pages`);
