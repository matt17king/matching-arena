// Turns a darkness map of Matt's portrait (raw 8-bit, 564 x 696) into places for people to stand: weighted Voronoi stippling.
// node tools/portrait.mjs dark.raw  ->  src/face.json  { w, h, big: [x, y, ...], small: [...] }  (0..1000 across)
import { readFileSync, writeFileSync } from 'node:fs';
import { Delaunay } from 'd3-delaunay';
const W = 564, H = 696, D = readFileSync(process.argv[2]);
function stipple(n) {
  const p = new Float64Array(n * 2);
  for (let i = 0; i < n;) { const x = Math.random() * W, y = Math.random() * H; if (Math.random() * 255 < D[(y | 0) * W + (x | 0)]) { p[i * 2] = x; p[i * 2 + 1] = y; i++; } }
  for (let k = 0; k < 60; k++) {
    const d = new Delaunay(p), s = new Float64Array(n * 3); let near = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const w = D[y * W + x]; if (!w) continue; near = d.find(x + .5, y + .5, near); s[near * 3] += w * (x + .5); s[near * 3 + 1] += w * (y + .5); s[near * 3 + 2] += w; }
    for (let i = 0; i < n; i++) if (s[i * 3 + 2]) { p[i * 2] = s[i * 3] / s[i * 3 + 2]; p[i * 2 + 1] = s[i * 3 + 1] / s[i * 3 + 2]; }
  }
  return [...p].map(v => Math.round(v / W * 1000));
}
writeFileSync(new URL('../src/face.json', import.meta.url), JSON.stringify({ w: 1000, h: Math.round(H / W * 1000), big: stipple(6400), small: stipple(3300) }));
