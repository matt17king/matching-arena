// The Office: a small working office of AI helpers, seen from above. Six rooms (one per service), seven helpers and Matt.
// Left alone, the helpers wander between rooms and talk about the work. Give them a job and they pass it along a relay,
// one plain-English step at a time, and Matt signs it off. Rooms, helpers, chats and jobs are the lists at the top.
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@fontsource/instrument-serif';
import '@fontsource/instrument-serif/400-italic.css';
import './office.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const $ = s => document.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms)), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const LIME = '#c8ff3e';

/* ---------- the rooms. Back row sits at the far side, front row nearest you. `word` is one bit of jargon, explained. */
const ROOMS = [
  { id: 'studio', name: 'The studio', does: 'Websites', tint: '#c8ff3e', col: 0, row: 0,
    line: 'I make your website your favourite website.', p: 'Most websites look the same. Here they get designed and built so they sound like you, and you watch it happen on a private link.',
    get: ['Design and build, start to finish', 'Fast on phones, easy to find on Google', 'Live when you say so'], word: ['Built with AI', 'I used AI to make it. Once made, it runs on its own and costs nothing to use.'],
    chat: [['Their homepage says nothing about them.', 'Then we start with who they are.'], ['Does it work on a phone?', 'Phone first. Always.']] },
  { id: 'office', name: 'The back office', does: 'Systems', tint: '#6ec8ff', col: 1, row: 0,
    line: 'Your spreadsheet, grown up.', p: 'The tracker with forty tabs. The report someone rebuilds every Monday. Here they become one clean screen that does the sums for you.',
    get: ['A one-off build, no monthly AI bill', 'Your old spreadsheets brought across', 'What needs attention, at a glance'], word: ['System', 'One screen that does a job your team used to do by hand.'],
    chat: [['Forty tabs in this spreadsheet.', 'One screen by Friday.'], ['Who rebuilds this report every Monday?', 'Nobody, from next week.']] },
  { id: 'newsroom', name: 'The newsroom', does: 'AI helpers', tint: '#ff7a59', col: 2, row: 0,
    line: 'A small team that works nights.', p: 'Each helper has one job: one finds, one checks, one writes. They work while you sleep and wait for you to approve anything that goes out.',
    get: ['A daily or weekly job that runs itself', 'Sources shown, so you can trust it', 'Nothing goes out unchecked'], word: ['AI agent', 'A helper with one job. It gets on with it without being asked each time.'],
    chat: [['Three stories found overnight.', 'Show me the sources first.'], ['Can I send it?', 'Not until a person approves it.']] },
  { id: 'photo', name: 'The photo studio', does: 'Imagery and film', tint: '#b79bff', col: 0, row: 1,
    line: 'Campaign pictures, without the shoot.', p: 'Product and campaign pictures made with AI and directed like a real shoot, so twenty pictures look like one set.',
    get: ['Pictures in your brand\'s look', 'Sets that feel like one shoot', 'Short films for social'], word: ['Prompt', 'What you type to ask for something. A good brief, basically.'],
    chat: [['Twenty pictures, one look.', 'Same light. Same lens. Every time.'], ['No studio hire?', 'No studio. No shoot day.']] },
  { id: 'board', name: 'The boardroom', does: 'Presentations', tint: '#ffc857', col: 1, row: 1,
    line: 'Beautiful decks, in a fraction of the time.', p: 'Pitch decks, board updates and proposals that look designed, because they are. Rough notes go in. A finished deck comes out.',
    get: ['Decks designed around your brand', 'A template your whole team can use', 'Numbers that are easy to read'], word: ['Automation', 'A job that runs itself. Every morning, every Monday, every time an email arrives.'],
    chat: [['Notes in. Deck out.', 'And it looks like their brand.'], ['Too many words on slide four.', 'One idea per slide.']] },
  { id: 'class', name: 'The classroom', does: 'Teaching and setup', tint: '#5ef0c0', col: 2, row: 1,
    line: 'Use AI better. Stop paying for it badly.', p: 'Most teams pay for AI and use a fraction of it. Here your team learns to use it properly, set up around your brand and your way of working.',
    get: ['Hands-on sessions on your own work', 'AI set up to know your brand', 'Clear rules on what stays human'], word: ['AI', 'Software you can talk to in normal words. It can read, write, sort, design and build.'],
    chat: [['They pay for AI and barely use it.', 'Let\'s show them what it can do.'], ['What is a prompt?', 'A good brief. That\'s all.']] },
];

/* ---------- the helpers. `home` is the room they drift back to. Matt is the person in charge. */
const CREW = [
  { id: 'scout', name: 'Scout', job: 'finds things out', color: '#ff7a59', home: 'newsroom' },
  { id: 'checker', name: 'Checker', job: 'checks the facts', color: '#6ec8ff', home: 'newsroom' },
  { id: 'writer', name: 'Writer', job: 'writes it up', color: '#ffc857', home: 'board' },
  { id: 'designer', name: 'Designer', job: 'makes it look right', color: '#c8ff3e', home: 'studio' },
  { id: 'builder', name: 'Builder', job: 'builds it', color: '#f3f1ea', home: 'office' },
  { id: 'lens', name: 'Lens', job: 'makes the pictures', color: '#b79bff', home: 'photo' },
  { id: 'tutor', name: 'Tutor', job: 'teaches the team', color: '#5ef0c0', home: 'class' },
  { id: 'matt', name: 'Matt', job: 'the person in charge', color: LIME, home: 'board', human: true },
];

/* ---------- the jobs a visitor can hand over. Each step: who does it, where, what it's called, and what they say. */
const JOBS = [
  { id: 'site', label: 'My website looks dated', title: 'A website people remember', room: 'studio', steps: [
    ['scout', 'newsroom', 'Look at what you have', 'A helper reads your current site, and three rivals.', 'Reading their site. And three rivals.'],
    ['designer', 'studio', 'Design the new look', 'Two directions, on a private link only you can open.', 'Two looks. Both sound like them.'],
    ['builder', 'studio', 'Build it', 'Real pages. Fast on phones. Easy to find on Google.', 'Building. Phone first.'],
    ['checker', 'studio', 'Test everything', 'Every link, every page, every screen size.', 'Every link clicked. Nothing broken.'],
    ['matt', 'studio', 'A person signs it off', 'Nothing goes live until you say so.', 'Looks right. Over to you.']],
    result: 'Days, not months. A fixed price, agreed before I start.' },
  { id: 'sheet', label: 'We live in spreadsheets', title: 'A proper system', room: 'office', steps: [
    ['scout', 'office', 'Read the spreadsheet', 'All forty tabs. Nothing gets lost.', 'Forty tabs. Six of them matter.'],
    ['builder', 'office', 'Turn it into one screen', 'It does the sums and flags what needs attention.', 'One screen. It does the sums now.'],
    ['checker', 'office', 'Check the numbers', 'The new totals are matched against the old ones.', 'Old total, new total. They match.'],
    ['tutor', 'class', 'Show your team', 'Ten minutes, in plain English.', 'Click here. That\'s it.'],
    ['matt', 'office', 'A person signs it off', 'You try it before anything changes.', 'Try it for a week. Then we switch.']],
    result: 'Built once. Nothing to pay each time you use it.' },
  { id: 'brief', label: 'Brief me every morning', title: 'An AI helper that does it for you', room: 'newsroom', steps: [
    ['scout', 'newsroom', 'Find what matters', 'Overnight, a helper reads the news in your field.', 'Read two hundred. Kept three.'],
    ['checker', 'newsroom', 'Check the facts', 'Every claim gets a source you can open.', 'Checked. Sources attached.'],
    ['writer', 'board', 'Write it short', 'Three stories, a paragraph each, in your tone.', 'Three paragraphs. No waffle.'],
    ['matt', 'newsroom', 'A person approves it', 'It waits for a yes before anything is sent.', 'Approved. Send at 07:42.']],
    result: 'On your phone before breakfast. Every day, without asking.' },
  { id: 'pics', label: 'We need campaign pictures', title: 'Campaign imagery, without the shoot', room: 'photo', steps: [
    ['designer', 'studio', 'Write the shoot brief', 'The look, the light, the mood. Like a real shoot.', 'One look. Warm light. Low angle.'],
    ['lens', 'photo', 'Make the pictures', 'Dozens of options, in your brand\'s look.', 'Forty frames. Twelve are keepers.'],
    ['checker', 'photo', 'Check they match', 'Twenty pictures should feel like one set.', 'Same light in all twelve.'],
    ['matt', 'photo', 'A person picks the best', 'Taste is still a human job.', 'These six. That\'s the campaign.']],
    result: 'No studio. No shoot day. As many rounds as it takes.' },
];

/* ============================================================ the stage */
const canvas = $('#stage');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch { document.body.classList.add('flat'); $('#intro .sub').textContent = 'Your browser can\'t draw the office. The jobs below still work.'; }
const scene = new THREE.Scene(); scene.background = new THREE.Color('#0a0a0d'); scene.fog = new THREE.Fog('#0a0a0d', 60, 95);
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
const DIR = new THREE.Vector3(1, 0.82, 1).normalize(), target = new THREE.Vector3(), want = new THREE.Vector3(); let zoom = 1, wantZoom = 1, H = 11, slide = 0;
let composer;
if (renderer) {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.42, 0.7, 0.82)); composer.addPass(new OutputPass());
}

scene.add(new THREE.HemisphereLight('#aab0d0', '#0c0c10', 0.85));
const sun = new THREE.DirectionalLight('#ffe9cf', 2.1); sun.position.set(-9, 20, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 60 }); sun.shadow.bias = -0.0004; sun.shadow.radius = 5; scene.add(sun);

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.05, ...o });
const glow = color => new THREE.MeshBasicMaterial({ color, toneMapped: false });
function box(parent, w, h, d, x, y, z, m) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'string' ? mat(m) : m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function cyl(parent, r, h, x, y, z, m, r2 = r) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 24), typeof m === 'string' ? mat(m) : m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; parent.add(c); return c; }
// a lit screen: draw on a small canvas, use it as the picture
function screen(parent, w, h, x, y, z, draw) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext('2d'); draw(g, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  box(parent, w + 0.12, h + 0.12, 0.08, x, y, z - 0.05, '#0d0d10');
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(x, y, z); parent.add(m); return m;
}
const bar = (g, x, y, w, h, c, r = 6) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

/* ---------- the slab everything stands on */
const W = 25, D = 17.4;
box(scene, W + 0.8, 0.9, D + 0.8, 0, -0.47, 0, mat('#101013', { roughness: 0.6 }));
box(scene, W, 0.06, D, 0, 0, 0, mat('#1b1b20', { roughness: 0.9 }));
const strip = new THREE.Mesh(new THREE.PlaneGeometry(W - 1.2, 0.05), glow('#2c2c33')); strip.rotation.x = -Math.PI / 2; strip.position.set(0, 0.04, 0); scene.add(strip);
// the front door, where jobs arrive
const DOOR = new THREE.Vector3(11.4, 0, 0);
box(scene, 0.14, 2.4, 0.14, 12.2, 1.2, -1.1, '#26262c'); box(scene, 0.14, 2.4, 0.14, 12.2, 1.2, 1.1, '#26262c'); box(scene, 0.14, 0.14, 2.34, 12.2, 2.4, 0, glow(LIME));
const mat0 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), mat('#232a12')); mat0.rotation.x = -Math.PI / 2; mat0.position.set(11.3, 0.04, 0); scene.add(mat0);

/* ---------- furniture, room by room. Each room is drawn facing +z, then turned to face you. */
const desk = (g, x, z, w = 2.4) => { box(g, w, 0.08, 1, x, 0.76, z, '#e9e5da'); box(g, 0.08, 0.74, 0.8, x - w / 2 + 0.15, 0.37, z, '#2a2a30'); box(g, 0.08, 0.74, 0.8, x + w / 2 - 0.15, 0.37, z, '#2a2a30'); };
const stool = (g, x, z, c = '#3a3a42') => { cyl(g, 0.24, 0.08, x, 0.5, z, c); cyl(g, 0.05, 0.5, x, 0.25, z, '#222226'); };
const FURNISH = {
  studio(g, t) {
    desk(g, -0.6, -2.1, 2.8);
    screen(g, 2, 1.15, -0.6, 1.55, -2.35, (c, w, h) => { bar(c, 0, 0, w, h, '#0e0e11', 0); bar(c, 24, 22, 90, 14, t); bar(c, w - 150, 22, 126, 14, '#33333a');
      bar(c, 24, 70, 300, 34, '#f3f1ea'); bar(c, 24, 114, 220, 34, '#f3f1ea'); bar(c, 24, 170, 180, 12, '#55555e'); bar(c, 24, 204, 96, 32, t, 16); bar(c, 350, 62, 138, 190, '#24242b', 12); bar(c, 364, 76, 110, 110, t, 8); });
    box(g, 0.1, 0.5, 0.3, -0.6, 1.0, -2.35, '#2a2a30');
    cyl(g, 0.28, 0.5, 2.3, 0.25, -2.2, '#e9e5da', 0.34); const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), mat('#3f8f4f', { flatShading: true })); leaf.position.set(2.3, 1.0, -2.2); leaf.castShadow = true; g.add(leaf);
    [['#c8ff3e', 0], ['#f3f1ea', 0.42], ['#ff7a59', 0.84]].forEach(([c, o]) => box(g, 0.34, 0.34, 0.05, 1.5 + o, 1.75, -2.88, glow(c)));
  },
  office(g, t) {
    desk(g, 1.1, -2.1, 2.4);
    screen(g, 1.7, 1, 1.1, 1.5, -2.35, (c, w, h) => { bar(c, 0, 0, w, h, '#0e0e11', 0); [0, 1, 2].forEach(i => { bar(c, 22 + i * 160, 22, 146, 86, '#1d1d24', 10); bar(c, 36 + i * 160, 38, 60, 10, '#55555e'); bar(c, 36 + i * 160, 60, 90, 30, i ? '#f3f1ea' : t, 6); });
      [60, 110, 80, 150, 120, 170, 140].forEach((v, i) => bar(c, 30 + i * 66, h - 26 - v, 44, v, i === 5 ? t : '#34343c', 6)); });
    box(g, 0.1, 0.4, 0.3, 1.1, 0.98, -2.35, '#2a2a30');
    for (const sx of [-2.4, -1.2]) { box(g, 1, 2.1, 0.5, sx, 1.05, -2.5, '#24242a'); for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) box(g, 0.36, 0.42, 0.42, sx - 0.22 + k * 0.44, 0.42 + r * 0.64, -2.4, (r + k + (sx < -2 ? 1 : 0)) % 3 ? '#e9e5da' : t); }
  },
  newsroom(g, t) {
    screen(g, 4.6, 0.62, 0, 1.95, -2.9, (c, w, h) => { bar(c, 0, 0, w, h, '#0e0e11', 0); c.fillStyle = t; c.font = '600 30px monospace'; c.fillText('LIVE', 14, 44); bar(c, 100, 22, 170, 18, '#f3f1ea'); bar(c, 286, 22, 90, 18, '#55555e'); bar(c, 392, 22, 110, 18, '#f3f1ea'); });
    [-2, 0, 2].forEach((x, i) => { desk(g, x, -1.9, 1.5); screen(g, 0.9, 0.56, x, 1.22, -2.1, (c, w, h) => { bar(c, 0, 0, w, h, '#0e0e11', 0); for (let r = 0; r < 5; r++) bar(c, 30, 34 + r * 54, 200 + ((r * 97 + i * 61) % 220), 22, r === i ? t : '#3b3b44'); }); });
  },
  photo(g, t) {
    box(g, 3.4, 2.7, 0.1, -0.5, 1.35, -2.75, mat('#f3f1ea', { roughness: 1 })); box(g, 3.4, 0.04, 2.4, -0.5, 0.05, -1.6, mat('#f3f1ea', { roughness: 1 }));
    cyl(g, 0.4, 0.7, -0.5, 0.4, -1.7, '#dcd8cc'); const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 0), mat(t, { flatShading: true, roughness: 0.3, metalness: 0.4 })); gem.position.set(-0.5, 1.15, -1.7); gem.castShadow = true; g.add(gem); FURNISH.gem = gem;
    for (const sx of [-2.6, 1.6]) { cyl(g, 0.04, 2.1, sx, 1.05, -0.9, '#2a2a30'); const l = box(g, 0.6, 0.6, 0.12, sx, 2.2, -0.95, glow('#fff3d9')); l.rotation.y = sx < 0 ? 0.5 : -0.5; }
    cyl(g, 0.04, 1.2, 0.6, 0.6, 0.3, '#2a2a30'); box(g, 0.4, 0.28, 0.3, 0.6, 1.3, 0.3, '#1a1a1e'); cyl(g, 0.1, 0.2, 0.6, 1.3, 0.1, '#0c0c0e').rotation.x = Math.PI / 2;
  },
  board(g, t) {
    screen(g, 3.2, 1.6, 0, 1.75, -2.9, (c, w, h) => { bar(c, 0, 0, w, h, '#0e0e11', 0); bar(c, 30, 34, 230, 30, '#f3f1ea'); bar(c, 30, 78, 150, 14, '#55555e'); [70, 110, 150, 190].forEach((v, i) => bar(c, 300 + i * 50, h - 30 - v, 36, v, i === 3 ? t : '#3b3b44', 6)); bar(c, 30, h - 62, 110, 32, t, 16); });
    box(g, 3.6, 0.1, 1.3, 0, 0.76, -0.9, '#e9e5da'); box(g, 2.6, 0.7, 0.5, 0, 0.36, -0.9, '#2a2a30');
    [-1.2, 0, 1.2].forEach(x => { stool(g, x, -1.9); stool(g, x, 0.1); });
  },
  class(g, t) {
    screen(g, 3.4, 1.7, 0, 1.75, -2.9, (c, w, h) => { bar(c, 0, 0, w, h, '#f3f1ea', 0); c.fillStyle = '#111'; c.font = '600 44px sans-serif'; c.fillText('AI =', 30, 70); c.font = '400 30px sans-serif'; c.fillText('software you can', 30, 120); c.fillText('talk to.', 30, 158); c.strokeStyle = '#0a9a6c'; c.lineWidth = 6; c.beginPath(); c.moveTo(30, 180); c.lineTo(150, 180); c.stroke();
      c.strokeStyle = '#111'; c.lineWidth = 4; c.beginPath(); c.arc(400, 110, 46, 0, 7); c.stroke(); c.beginPath(); c.moveTo(354, 200); c.lineTo(446, 200); c.stroke(); });
    [-1.5, -0.5, 0.5, 1.5].forEach(x => stool(g, x, -0.7, t)); [-1, 0, 1].forEach(x => stool(g, x, 0.4));
  },
};

const colX = [-8.2, 0, 8.2], lamps = [];
for (const r of ROOMS) {
  const back = r.row === 0; r.c = new THREE.Vector3(colX[r.col], 0, back ? -4.9 : 4.9);
  const g = new THREE.Group(); g.position.copy(r.c); if (!back) g.rotation.y = Math.PI / 2; scene.add(g);
  const tint = new THREE.Color(r.tint), rug = new THREE.Mesh(new THREE.PlaneGeometry(back ? 7.2 : 6.6, back ? 6.6 : 7.2), mat(tint.clone().lerp(new THREE.Color('#17171b'), 0.86), { roughness: 1 }));
  rug.rotation.x = -Math.PI / 2; rug.position.y = 0.035; rug.receiveShadow = true; g.add(rug);
  box(g, 6.8, 2.3, 0.14, 0, 1.15, -3.05, '#202026'); box(g, 6.8, 0.05, 0.16, 0, 2.32, -3.05, glow(r.tint));
  FURNISH[r.id](g, r.tint);
  const lamp = new THREE.PointLight(r.tint, 26, 9, 1.6); lamp.position.set(r.c.x, 3.2, r.c.z); scene.add(lamp); lamps.push(lamp); r.lamp = lamp;
  // where helpers stand, and the way in from the corridor
  r.face = back ? Math.PI : -Math.PI / 2; r.gate = new THREE.Vector3(r.c.x + (back ? 0 : 1.4), 0, back ? -0.9 : 0.9);
  r.spots = (back ? [[-1.7, 1.5], [1.7, 1.5], [0, 2.3], [0.2, 0.5]] : [[1.2, -1.7], [1.2, 1.7], [2.3, 0], [0.4, 0]]).map(([x, z]) => ({ p: new THREE.Vector3(r.c.x + x, 0, r.c.z + z), by: null }));
  r.top = new THREE.Vector3(r.c.x + (back ? 0 : -3), 3.1, r.c.z + (back ? -3 : 2.4));
}
const roomOf = id => ROOMS.find(r => r.id === id);

/* ---------- the helpers */
const bubbles = $('#bubbles');
for (const a of CREW) {
  const g = new THREE.Group(), s = a.human ? 1.16 : 1;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.27 * s, 0.42 * s, 6, 16), mat(a.human ? '#15151a' : '#ebe8df', { roughness: 0.55 })); body.position.y = 0.62 * s; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25 * s, 24, 18), mat(a.human ? '#e7c3a4' : '#ebe8df', { roughness: 0.5 })); head.position.y = 1.28 * s; head.castShadow = true; g.add(head);
  if (a.human) { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.262 * s, 24, 12, 0, 7, 0, 1.45), glow(LIME)); cap.position.y = 1.3 * s; g.add(cap); box(g, 0.3, 0.03, 0.2, 0, 1.33 * s, 0.24 * s, glow(LIME)); }
  else { const v = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.2, 4, 10), glow(a.color)); v.rotation.z = Math.PI / 2; v.position.set(0, 1.29, 0.21); g.add(v);
    cyl(g, 0.012, 0.2, 0, 1.6, 0, '#55555e'); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), glow(a.color)); tip.position.y = 1.72; g.add(tip);
    box(g, 0.3, 0.09, 0.04, 0, 0.72, 0.27, glow(a.color)); }
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.42, 32), new THREE.MeshBasicMaterial({ color: a.color, toneMapped: false, transparent: true, opacity: a.human ? 0.9 : 0.35 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring);
  const parcel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), glow(LIME)); parcel.position.y = 2.05 * s; parcel.visible = false; g.add(parcel);
  const home = roomOf(a.home), sp = home.spots.find(x => !x.by) || home.spots[0]; sp.by = a; g.position.copy(sp.p); g.rotation.y = home.face; scene.add(g);
  const el = document.createElement('div'); el.className = 'bub'; bubbles.append(el);
  Object.assign(a, { g, body, head, parcel, el, at: home, spot: sp, path: [], speed: 2, busy: false, done: null, phase: Math.random() * 6, turn: home.face, saying: 0, tall: 1.75 * s });
}
const who = id => CREW.find(a => a.id === id);

// send a helper somewhere; resolves true on arrival, false if they were sent elsewhere first
function go(a, to, speed = 2) {
  a.done?.(false); if (a.spot) { a.spot.by = null; a.spot = null; }
  const path = []; if (a.at && a.at.gate) path.push(a.at.gate.clone());
  if (to === 'door') { path.push(new THREE.Vector3(10, 0, 0), DOOR.clone()); a.next = { face: Math.PI / 2 }; }
  else { const free = to.spots.filter(s => !s.by), sp = free.length ? pick(free) : pick(to.spots); sp.by = a; a.spot = sp; path.push(to.gate.clone(), sp.p.clone()); a.next = to; }
  a.at = null; a.path = path; a.speed = speed; return new Promise(r => { a.done = r; });
}
function say(a, text, ms = 2600, cls = '') { a.el.className = 'bub ' + cls; a.el.innerHTML = `<i>${a.name}</i>${text}`; pin(a); a.el.classList.add('show'); const k = ++a.saying; return sleep(ms).then(() => { if (a.saying === k) a.el.classList.remove('show'); }); }

/* ---------- life in the office when nobody is asking for anything */
let job = null, talking = 0; const small = matchMedia('(max-width: 760px)');
async function drift(a) {
  await sleep(rnd(400, 5000));
  for (;;) {
    if (a.busy) { await sleep(600); continue; }
    const to = a.human ? pick(ROOMS) : Math.random() < 0.45 ? roomOf(a.home) : pick(ROOMS);
    if (to === a.at) { await sleep(rnd(1500, 4000)); continue; }
    if (!(await go(a, to, rnd(1.5, 2.1))) || a.busy) continue;
    const mate = CREW.find(b => b !== a && b.at === to && !b.busy && !b.human);
    if (!job && talking < (small.matches ? 1 : 2) && Math.random() < 0.75) { talking++; const [q, r] = pick(to.chat);
      await say(a, q, 2800); if (mate && mate.at === to && !mate.busy && !job) await say(mate, r, 2800); talking--; }
    await sleep(rnd(2500, 6500));
  }
}
CREW.forEach(a => { drift(a); });

/* ---------- the words on top: room names, the card, the jobs */
const labels = $('#labels'), panel = $('#panel'), intro = $('#intro'), jobsEl = $('#jobs');
ROOMS.forEach((r, i) => { const b = document.createElement('button'); b.className = 'lab'; b.innerHTML = `<b>0${i + 1}</b>${r.does}`; b.onclick = () => openRoom(r); labels.append(b); r.lab = b; });
JOBS.forEach((j, i) => { const b = document.createElement('button'); b.className = 'job'; b.innerHTML = `<span>0${i + 1}</span>${j.label}`; b.onclick = () => run(j); $('#jobsRow').append(b); });
function focus(r) { ROOMS.forEach(x => x.lab.classList.toggle('on', x === r)); if (r) { want.copy(r.c).multiplyScalar(0.5); wantZoom = small.matches ? 1.5 : 1.22; } else { want.set(0, 0, 0); wantZoom = 1; } intro.classList.toggle('away', !!r); }
function close() { panel.hidden = true; panel.innerHTML = ''; focus(null); jobsEl.classList.remove('away'); }
function openRoom(r) {
  if (job) return; focus(r); if (small.matches) jobsEl.classList.add('away');
  panel.innerHTML = `<button class="x" aria-label="Close">×</button><p class="k">Room 0${ROOMS.indexOf(r) + 1} · ${r.does}</p><h2>${r.line}</h2><p>${r.p}</p><ul>${r.get.map(x => `<li>${x}</li>`).join('')}</ul>
    <p class="word"><b>${r.word[0]}:</b> ${r.word[1]}</p><a class="go" href="../contact/">Talk to me about this →</a>`;
  panel.hidden = false; panel.querySelector('.x').onclick = close;
}
async function run(j) {
  if (job) return; job = j; jobsEl.classList.add('away'); intro.classList.add('away'); CREW.forEach(a => a.el.classList.remove('show'));
  const team = [...new Set(j.steps.map(s => s[0]))].map(who); team.forEach(a => { a.busy = true; });
  panel.innerHTML = `<p class="k">Job in progress</p><h2>${j.title}</h2><ol class="steps">${j.steps.map(s => `<li><strong>${s[2]}</strong><small>${s[3]}</small></li>`).join('')}</ol>
    <div class="result"><p class="word"><b>Done.</b> ${j.result}</p><a class="go" href="../contact/">Talk to me about this →</a><button class="again">Give them another</button></div>`;
  panel.hidden = false; const lis = [...panel.querySelectorAll('.steps li')]; focus(roomOf(j.room)); intro.classList.add('away');
  // the job comes in at the door, then passes from hand to hand
  const first = who(j.steps[0][0]); await go(first, 'door', 4.2); first.parcel.visible = true; say(first, 'A new job. On it.', 1500, 'job'); await sleep(700);
  let holder = first;
  for (let i = 0; i < j.steps.length; i++) {
    const [id, room, , , line] = j.steps[i], a = who(id), r = roomOf(room); lis[i].classList.add('now'); ROOMS.forEach(x => x.lab.classList.toggle('on', x === r)); want.copy(r.c).multiplyScalar(0.5);
    if (a !== holder) { await Promise.all([go(a, r, 4.2), holder.at === r ? 0 : go(holder, r, 4.2)]); holder.parcel.visible = false; a.parcel.visible = true; const old = holder; holder = a; old.busy = false; a.busy = true; }
    else await go(a, r, 4.2);
    r.lamp.userData.boost = 1; await say(a, line, 2600, 'job'); lis[i].classList.replace('now', 'done');
  }
  holder.parcel.visible = false; team.forEach(a => { a.busy = false; }); panel.querySelector('.result').classList.add('show');
  panel.querySelector('.again').onclick = () => { job = null; close(); }; panel.scrollTo({ top: 9999, behavior: 'smooth' });
}

/* ---------- the clock: it really is this time in the office */
function tick() { const d = new Date(), h = d.getHours(); $('#clock').textContent = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); $('#shift').textContent = h >= 22 || h < 6 ? 'Night shift' : h < 9 ? 'Morning run' : 'Day shift'; }
tick(); setInterval(tick, 20000);

/* ---------- every frame */
function fit() {
  const w = innerWidth, h = innerHeight, asp = w / h; H = Math.max(11, 14.6 / asp) * (small.matches ? 0.74 : 1);
  if (renderer) { renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); composer.setSize(w, h); }
}
addEventListener('resize', fit); fit();
const mouse = { x: 0, y: 0 }; addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; });
const v = new THREE.Vector3(), clock = new THREE.Clock(), right = new THREE.Vector3(1, 0, -1).normalize();
function pin(a) { const p = a.g.position; place(a.el, new THREE.Vector3(p.x, a.tall + (a.parcel.visible ? 0.55 : 0.1), p.z), '8px', '-100%'); }
function place(el, p, ax, ay) { v.copy(p).project(camera); el.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(${ax}, ${ay})`; }
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  for (const a of CREW) {
    const p = a.g.position; let moving = false;
    if (a.path.length) { const to = a.path[0], dx = to.x - p.x, dz = to.z - p.z, d = Math.hypot(dx, dz), step = a.speed * dt; moving = true;
      if (d <= step) { p.x = to.x; p.z = to.z; a.path.shift(); if (!a.path.length) { a.at = a.next.gate ? a.next : 'door'; a.turn = a.next.face; const f = a.done; a.done = null; f?.(true); } }
      else { p.x += dx / d * step; p.z += dz / d * step; a.turn = Math.atan2(dx, dz); } }
    let dr = a.turn - a.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); a.g.rotation.y += dr * Math.min(1, dt * 9);
    a.phase += dt * (moving ? 11 : 2.4); p.y = moving ? Math.abs(Math.sin(a.phase)) * 0.09 : 0; a.body.rotation.x = moving ? 0.14 : 0; a.head.position.y += ((moving ? 0 : Math.sin(a.phase) * 0.012)); a.head.position.y += ((a.human ? 1.485 : 1.28) - a.head.position.y) * 0.2;
    if (a.parcel.visible) { a.parcel.rotation.y += dt * 2.4; a.parcel.rotation.x += dt * 1.1; }
    if (a.el.classList.contains('show')) pin(a);
  }
  for (const l of lamps) { const b = l.userData.boost || 0; l.intensity = 26 + b * 60 + Math.sin(t * 1.3 + l.position.x) * 2; l.userData.boost = Math.max(0, b - dt * 0.5); }
  if (FURNISH.gem) FURNISH.gem.rotation.y = t * 0.6;
  // the camera eases towards the room in focus, and leans a little with the pointer
  target.lerp(want, 1 - Math.pow(0.02, dt)); zoom += (wantZoom - zoom) * (1 - Math.pow(0.02, dt));
  const asp = innerWidth / innerHeight, hh = H / zoom; Object.assign(camera, { left: -hh * asp, right: hh * asp, top: hh, bottom: -hh }); camera.updateProjectionMatrix();
  const lift = small.matches ? 0.5 : 2; slide += ((small.matches ? 0 : panel.hidden ? -1.7 : 2.6) - slide) * (1 - Math.pow(0.02, dt));
  camera.position.copy(target).addScaledVector(DIR, 50).addScaledVector(right, mouse.x * 0.8 + slide); camera.position.y += lift - mouse.y * 0.5;
  v.copy(target).addScaledVector(right, slide); v.y += lift; camera.lookAt(v);
  for (const r of ROOMS) place(r.lab, r.top.clone(), '-50%', '-50%');
  composer?.render(); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
