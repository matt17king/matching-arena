// Works out where people stand: inside letters, icons, blocks, a face.
const FONT = '"Mona Sans Variable", "Mona Sans", "Arial Black", sans-serif';
const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });

// Even spacing with a bit of human wobble. ink(x, y) says whether a spot (0..W, 0..H) is inside the shape.
function stand(ink, W, H, area, n, minGap, wobble = .16) {
  let gap = Math.max(minGap, Math.sqrt(area / n * 1.1547)), pts;
  for (let k = 0; k < 8; k++) {
    pts = []; const dy = gap * .866; let row = 0;
    for (let y = dy / 2; y < H; y += dy, row++) for (let x = (row % 2 ? gap : gap / 2) * .75; x < W; x += gap) if (ink(x, y)) pts.push(x - W / 2 + (Math.random() - .5) * gap * wobble * 2, y - H / 2 + (Math.random() - .5) * gap * wobble * 2);
    if (pts.length / 2 <= n) break; gap *= 1.012;
  }
  return pts;
}

function fromCanvas(W, H, n, minGap) {
  const d = cx.getImageData(0, 0, cv.width, cv.height).data, sx = cv.width / W, sy = cv.height / H;
  let on = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 127) on++;
  return stand((x, y) => d[(((y * sy) | 0) * cv.width + ((x * sx) | 0)) * 4 + 3] > 127, W, H, on / sx / sy, n, minGap);
}

const setFont = px => { cx.font = `900 ${px}px ${FONT}`; try { cx.fontStretch = 'expanded'; } catch {} cx.textAlign = 'center'; cx.textBaseline = 'alphabetic'; };

// The best way to break a phrase over lines for a given box: whichever break gives the biggest letters
function fit(text, w, h) {
  const words = text.trim().split(/\s+/), N = words.length; let best = null;
  setFont(100);
  for (let mask = 0; mask < 1 << Math.min(N - 1, 7); mask++) {
    const lines = [[]]; words.forEach((x, i) => { lines[lines.length - 1].push(x); if (i < N - 1 && mask >> i & 1) lines.push([]); });
    const L = lines.map(l => l.join(' ')), wide = Math.max(...L.map(l => cx.measureText(l).width));
    const px = Math.min(w / wide * 100, h / (L.length * .92 - .2) );
    if (!best || px > best.px) best = { px, L };
  }
  return best;
}

// tall > 1 stretches the letters away from you, so they still look right when the camera is low
export function text(str, { w, h, n, gap = .78, scale = 7, stretch = 1 }) {
  const f = fit(str, w * scale * .98, h * scale / stretch);
  setFont(f.px); const wide = Math.max(...f.L.map(l => cx.measureText(l).width)), tall = f.px * (f.L.length * .92 - .2);
  cv.width = Math.ceil(wide + 8); cv.height = Math.ceil(tall * stretch + 4); setFont(f.px); cx.setTransform(1, 0, 0, stretch, 0, 0); cx.fillStyle = '#000';
  f.L.forEach((l, i) => cx.fillText(l, cv.width / 2, f.px * .72 + i * f.px * .92 + 1)); cx.setTransform(1, 0, 0, 1, 0, 0);
  return fromCanvas(cv.width / scale, cv.height / scale, n, gap);
}

// Drawn on a 100 x 100 grid
const I = {
  music: c => { c.fillRect(34, 14, 9, 60); c.fillRect(74, 8, 9, 58); poly(c, [34, 14, 83, 4, 83, 24, 34, 34]); ell(c, 28, 76, 16, 12); ell(c, 68, 68, 16, 12); },
  fashion: c => { poly(c, [34, 10, 8, 24, 0, 48, 18, 54, 24, 44, 24, 92, 76, 92, 76, 44, 82, 54, 100, 48, 92, 24, 66, 10]); cut(c, () => ell(c, 50, 8, 14, 11)); },
  creators: c => { rr(c, 22, 2, 56, 96, 10); cut(c, () => { rr(c, 29, 12, 42, 74, 2); }); poly(c, [40, 34, 40, 64, 64, 49]); },
  gaming: c => { rr(c, 2, 28, 96, 46, 23); ell(c, 18, 70, 15, 17); ell(c, 82, 70, 15, 17); cut(c, () => { c.fillRect(17, 45, 24, 9); c.fillRect(24.5, 37.5, 9, 24); ell(c, 66, 55, 6, 6); ell(c, 79, 44, 6, 6); }); },
  film: c => { rr(c, 6, 40, 88, 52, 5); c.save(); c.translate(6, 36); c.rotate(-.2); c.fillRect(0, -16, 90, 16); cut(c, () => { for (const x of [14, 38, 62]) poly(c, [x, -16, x + 10, -16, x + 18, 0, x + 8, 0]); }); c.restore(); },
  food: c => { c.beginPath(); c.moveTo(4, 44); c.bezierCurveTo(6, 2, 94, 2, 96, 44); c.fill(); rr(c, 0, 50, 100, 11, 5); poly(c, [4, 65, 96, 65, 84, 72, 72, 65, 58, 73, 44, 65, 30, 73, 16, 65]); rr(c, 4, 76, 92, 18, 9); },
  podcast: c => { rr(c, 34, 2, 32, 56, 16); ring(c, 50, 42, 34, 8, 0, Math.PI); c.fillRect(46, 74, 8, 16); rr(c, 28, 88, 44, 9, 4); },
  talk: c => { poly(c, [6, 40, 24, 36, 78, 8, 78, 82, 24, 58, 6, 56]); poly(c, [24, 60, 42, 66, 50, 94, 34, 94]); ring(c, 76, 45, 18, 8, -1.2, 1.2); },
  panel: c => { for (const [x, y, s] of [[18, 40, 1], [82, 40, 1], [50, 30, 1.25]]) { ell(c, x, y, 9 * s, 10 * s); rr(c, x - 15 * s, y + 13 * s, 30 * s, 32 * s, 10 * s); } rr(c, 0, 80, 100, 14, 4); },
  brand: c => { ring(c, 34, 50, 26, 11, 0, 7); ring(c, 66, 50, 26, 11, 0, 7); },
  press: c => { for (const x of [4, 54]) { ell(c, x + 20, 62, 20, 22); poly(c, [x, 62, x + 2, 40, x + 14, 22, x + 32, 14, x + 34, 24, x + 22, 34, x + 18, 46]); } },
  hello: c => { rr(c, 2, 8, 96, 64, 22); poly(c, [22, 68, 22, 96, 50, 70]); cut(c, () => { for (const x of [28, 50, 72]) ell(c, x, 40, 6, 6); }); },
};
const poly = (c, p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const ell = (c, x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const ring = (c, x, y, r, w, a, b) => { c.beginPath(); c.lineWidth = w; c.arc(x, y, r, a, b); c.stroke(); };
const cut = (c, f) => { c.globalCompositeOperation = 'destination-out'; f(); c.globalCompositeOperation = 'source-over'; };

export function icon(name, { size, n, gap = .78 }) {
  cv.width = cv.height = 600; cx.save(); cx.scale(5.6, 5.6); cx.translate(3.5, 3.5); cx.fillStyle = cx.strokeStyle = '#000'; I[name](cx); cx.restore();
  return fromCanvas(size, size, n, gap);
}

// A bar of exactly `count` people, `deep` rows deep, starting at x0
export function bar(count, deep, x0, z, gap = .86) {
  const p = []; for (let i = 0; i < count; i++) p.push(x0 + (Math.floor(i / deep) + .5) * gap + (Math.random() - .5) * .2, z + (i % deep - deep / 2 + .5) * gap + (Math.random() - .5) * .2); return p;
}
export function scatter(n, w, h, power = 1) {
  const p = []; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, r = Math.pow(Math.random(), .5 * power); p.push(Math.cos(a) * r * w / 2, Math.sin(a) * r * h / 2); } return p;
}
export function around(x, z, n, inner, gap = .82) {   // packed round somebody, like seeds in a sunflower
  const p = [], off = inner * inner / (gap * gap * .318); for (let i = 0; i < n; i++) { const r = gap * .564 * Math.sqrt(i + off * 1), a = i * 2.39996; p.push(x + Math.cos(a) * r, z + Math.sin(a) * r); } return p;
}
// Card section: which seats in a cols x rows stand hold up a light card
export function cards(str, cols, rows) {
  const k = 6, f = fit(str, cols * k * .93, rows * k * .84); cv.width = cols * k; cv.height = rows * k; setFont(f.px); cx.fillStyle = '#000';
  const tall = f.px * (f.L.length * .92 - .2); f.L.forEach((l, i) => cx.fillText(l, cv.width / 2, (cv.height - tall) / 2 + f.px * .72 + i * f.px * .92));
  const d = cx.getImageData(0, 0, cv.width, cv.height).data, out = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { let s = 0; for (let y = 1; y < k; y += 2) for (let x = 1; x < k; x += 2) s += d[((r * k + y) * cv.width + c * k + x) * 4 + 3]; out[r * cols + c] = s / 9 > 118 ? 1 : 0; }
  return out;
}
