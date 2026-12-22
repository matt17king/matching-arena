// The crowd you can hear. Nothing is recorded: it's all made here from noise, so there's nothing to download.
let A = null, out, bed, roarGain, noise, chat = [], on = false;
const rnd = (a, b) => a + Math.random() * (b - a);
function build() {
  A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createGain(); out.gain.value = 0;
  const squash = A.createDynamicsCompressor(); out.connect(squash); squash.connect(A.destination);
  noise = A.createBuffer(1, A.sampleRate * 4, A.sampleRate); const d = noise.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) { p = .97 * p + (Math.random() * 2 - 1) * .24; d[i] = p; }
  const loop = (f, q, to, type = 'bandpass') => { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; s.loop = true; s.playbackRate.value = rnd(.85, 1.15); b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(g); g.connect(to); s.start(0, rnd(0, 3)); return g; };
  bed = A.createGain(); bed.gain.value = .25; bed.connect(out);
  // a murmur: voices rising and falling over each other
  for (const f of [260, 340, 430, 560, 720, 930, 1250, 1700]) { const g = loop(f, 5, bed); g.gain.value = .2; chat.push([g, f]); }
  loop(180, .6, bed, 'lowpass').gain.value = .35;
  roarGain = A.createGain(); roarGain.gain.value = 0; roarGain.connect(out);
  for (const [f, v] of [[420, .8], [780, 1], [1150, .8], [2300, .3]]) loop(f, 1.1, roarGain).gain.value = v;
  setInterval(() => { if (!on || document.hidden) return; for (const [g, f] of chat) g.gain.setTargetAtTime(Math.random() < .4 ? .04 : rnd(.12, .7) * (f < 1000 ? 1 : .4), A.currentTime, rnd(.04, .12)); }, 130);
  document.addEventListener('visibilitychange', () => out.gain.setTargetAtTime(on && !document.hidden ? .8 : 0, A.currentTime, .15));
}
const burst = (f, q, v, len, at = 0, pan = 0) => { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(), t = A.currentTime + at; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(b); b.connect(g); if (A.createStereoPanner) { const n = A.createStereoPanner(); n.pan.value = pan; g.connect(n); n.connect(out); } else g.connect(out); s.start(t, rnd(0, 3), len + .05); };
const ok = () => on && A;
export const sound = {
  toggle() { if (!A) build(); on = !on; A.resume(); out.gain.setTargetAtTime(on ? .8 : 0, A.currentTime, .2); return on; },
  level(v) { if (ok()) bed.gain.setTargetAtTime(v, A.currentTime, .7); },
  roar(v = 1, len = 1.6) { if (!ok()) return; const t = A.currentTime, g = roarGain.gain; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, .16); g.setTargetAtTime(0, t + .3 + len * .3, len * .6); },
  hum(v) { if (ok()) roarGain.gain.setTargetAtTime(v, A.currentTime, .9); },
  pop() { if (!ok()) return; const o = A.createOscillator(), g = A.createGain(), t = A.currentTime, f = [392, 440, 523, 587, 659, 784][Math.random() * 6 | 0]; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.05, t + .012); g.gain.exponentialRampToValueAtTime(.0005, t + .28); o.connect(g); g.connect(out); o.start(t); o.stop(t + .3); },
  step() { if (ok()) burst(rnd(170, 260), 1.2, .28, .07); },
  clap(n = 30, spread = .05, at = 0) { if (ok()) for (let i = 0; i < n; i++) burst(rnd(900, 2200), 1.6, .16, .05, at + Math.random() * spread, rnd(-.9, .9)); },
  drum(at = 0) { if (!ok()) return; const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + at; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(48, t + .16); g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(.001, t + .4); o.connect(g); g.connect(out); o.start(t); o.stop(t + .42); },
  // boom, boom, clap
  chant(bars = 4) { for (let i = 0; i < bars; i++) { const t = i * 1.5; this.drum(t); this.drum(t + .375); this.clap(34, .05, t + .75); } },
  thunk() { if (ok()) { this.drum(); burst(320, .8, .5, .3); burst(90, .7, .9, .5); } },
};
