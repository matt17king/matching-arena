// The stadium with the side doors: a rounded bowl of seats, a slim roof, floodlights and a pitch.
import * as THREE from 'three';
import { shared, solid, hex, AIR } from './people.js';

const A = 35, B = 22, R = 6, ROWS = 14, TREAD = 1.14, RISER = .74, LIP = 1.1;      // half the straight sides, the corner, and the steps
export const DEEP = ROWS * TREAD, W = (A + R + DEEP) * 2, H = (B + R + DEEP) * 2, TOP = LIP + ROWS * RISER;
const round = d => 4 * A + 4 * B + 2 * Math.PI * (R + d);
// a point t (0..1) of the way round the ring that sits d metres back from the pitch, and which way is out
export function ring(t, d) {
  let s = ((t % 1) + 1) % 1 * round(d); const r = R + d, q = Math.PI / 2 * r;
  for (const [len, cx, cz, nx, nz] of [[2 * A, -A, B, 0, 1], [q, A, B, 0, 1], [2 * B, A, B, 1, 0], [q, A, -B, 1, 0], [2 * A, A, -B, 0, -1], [q, -A, -B, 0, -1], [2 * B, -A, -B, -1, 0], [q, -A, B, -1, 0]]) {
    if (s > len) { s -= len; continue; }
    if (len === q) { const a = Math.atan2(nz, nx) - s / r, x = Math.cos(a), z = Math.sin(a); return [cx + x * r, cz + z * r, x, z]; }
    const dx = nz, dz = -nx; return [cx + nx * r + dx * s, cz + nz * r + dz * s, nx, nz];
  }
  return [-A, B + R + d, 0, 1];
}
// enough seats for n people, in a random order: x, z, height, and the way they face
export function seats(n) {
  const all = []; let sum = 0; for (let r = 0; r < ROWS; r++) sum += round((r + .5) * TREAD); const gap = Math.max(.62, sum / n);
  for (let r = 0; r < ROWS; r++) { const d = (r + .45) * TREAD, m = Math.floor(round(d) / gap); for (let i = 0; i < m; i++) { const [x, z, nx, nz] = ring((i + (r % 2) * .5 + (Math.random() - .5) * .3) / m, d); all.push([x, z, LIP + r * RISER, Math.atan2(-nx, -nz)]); } }
  for (let i = all.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [all[i], all[j]] = [all[j], all[i]]; } return all;
}

// sweep an outline (how far back, how high, what it's made of) round the ring
function sweep(line, N = 176) {
  const pos = [], nor = [], tag = [], idx = [], ts = []; for (let i = 0; i <= N; i++) ts.push(i / N);
  for (let k = 0; k < line.length - 1; k++) {
    const [d0, y0] = line[k], [d1, y1, mat, ao0 = 1, ao1 = 1] = line[k + 1], L = Math.hypot(d1 - d0, y1 - y0) || 1, nd = -(y1 - y0) / L, ny = (d1 - d0) / L, o = pos.length / 3;
    ts.forEach((t, i) => { for (const [d, y, ao] of [[d0, y0, ao0], [d1, y1, ao1]]) { const [x, z, nx, nz] = ring(t, d); pos.push(x, y, z); nor.push(nx * nd, ny, nz * nd); tag.push(mat, ao, t * round(DEEP)); } if (i < N) { const a = o + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('tag', new THREE.Float32BufferAttribute(tag, 3)); g.setIndex(idx); return g;
}
// 0 concrete, 1 seats, 2 the outside wall, 3 roof, 4 pitchside boards
const look = u => new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
  vertexShader: AIR + 'attribute vec3 tag; uniform float uRise; varying vec3 vN, vW, vT; void main() { vN = normal; vT = tag; vec4 w = modelMatrix * vec4(position, 1.); w.y *= uRise; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: AIR + `uniform float uFade, uLit; varying vec3 vN, vW, vT;
    void main() { vec3 n = normalize(vN), e = normalize(cameraPosition - vW); if (dot(n, e) < 0.) n = -n; float m = vT.x, ao = vT.y, s = vT.z, fine = 1. - smoothstep(.05, .5, fwidth(s)); vec3 c = vec3(.86, .87, .84);
      if (m > .5 && m < 1.5) { float seat = abs(fract(s / .62) - .5); c = mix(vec3(.05,.5,.46), vec3(.03,.36,.34), smoothstep(.36, .46, seat) * fine); float aisle = abs(fract(s / 21.) - .5) * 21.; c = mix(vec3(.88), c, smoothstep(.55, .7, aisle)); }
      else if (m > 1.5 && m < 2.5) { float f = abs(fract(s / 2.6) - .5) * 2.; float fin = smoothstep(.62, .7, f); c = mix(vec3(.07,.2,.2), vec3(.93,.935,.91), max(fin, max(step(vW.y, .9), step(${(TOP + .2).toFixed(2)}, vW.y)))); ao *= mix(.8, 1., fin) * (.72 + .28 * smoothstep(0., 3.5, vW.y)); }
      else if (m > 2.5 && m < 3.5) c = vec3(.97, .975, .955);
      else if (m > 4.5) c = vec3(1.5, 1.45, 1.3);
      else if (m > 3.5) c = mix(vec3(.02,.42,.39), vec3(.95), step(.5, fract(s / 26.)) * .0);
      float nl = dot(n, uSunDir), l = smoothstep(-.25, 1., nl); vec3 light = (uAmb * (.75 + .35 * n.y) + uKey * l * .72) * ao; vec3 col = c * light + uKey * .08 * pow(1. - max(dot(n, e), 0.), 3.) * ao;
      vec3 a = skyAt(normalize(vW - cameraPosition)); gl_FragColor = vec4(mix(col * uLit, a, max(fogAt(vW), 1. - uFade)), 1.); }` });

export function bowl() {
  const G = new THREE.Group(), u = { ...shared, uRise: { value: 0 }, uFade: { value: 0 } }; G.visible = false;
  const put = (g, shadow) => { const m = new THREE.Mesh(g, look(u)); m.frustumCulled = false; G.add(m); if (shadow) { const s = solid(g, hex(0xffffff)).children[1]; s.material.uniforms.uRise = u.uRise; s.frustumCulled = false; G.add(s); } return m; };
  const steps = [[-.3, 0, 4], [-.3, LIP + .15, 4, .8, 1], [0, LIP + .15, 0]]; for (let r = 0; r < ROWS; r++) { const y = LIP + r * RISER; steps.push([r * TREAD, y, r ? 1 : 0, 1, .55], [(r + 1) * TREAD, y, 0, 1, .62], [(r + 1) * TREAD, y + RISER, 1, .6, 1]); }
  steps.push([DEEP, TOP + 1.1, 0], [DEEP + .8, TOP + 1.1, 0], [DEEP + .8, 0, 2]); put(sweep(steps), true);
  const y = TOP + 4.2; put(sweep([[DEEP - 5.5, y], [DEEP - 5.5, y + .35, 3], [DEEP + 1.8, y + 1.3, 3], [DEEP + 1.8, y + .8, 3], [DEEP - 5.5, y, 0, .5, .75]]), true);
  // columns under the roof, and four floodlights
  const parts = [], geo = [], box = (w, h, d, x, y, z, ry = 0, mat = 3) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateY(ry); g.translate(x, y + h / 2, z); g.deleteAttribute('uv'); g.setAttribute('tag', new THREE.Float32BufferAttribute(Array(24).fill([mat, 1, 0]).flat(), 3)); geo.push(g); };
  for (let i = 0; i < 44; i++) { const [x, z, nx, nz] = ring(i / 44, DEEP + .4); box(.28, TOP + 4.6, .28, x, 0, z, Math.atan2(nx, nz)); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = a * (W / 2 - 1), z = b * (H / 2 - 1), t = Math.atan2(-a, -b * .8); box(.7, 27, .7, x, 0, z, t); box(7, 3.8, .6, x, 26, z, t); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const k = (i - 1.5) * 1.6; box(1.2, 1.2, .5, x + Math.cos(t) * k + Math.sin(t) * .4, 26.5 + j * 1.6, z - Math.sin(t) * k + Math.cos(t) * .4, t, 5); } }
  { const P = [], Nn = [], T = [], I = []; for (const g of geo) { const o = P.length / 3; P.push(...g.attributes.position.array); Nn.push(...g.attributes.normal.array); T.push(...g.attributes.tag.array); for (const i of g.index.array) I.push(i + o); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('tag', new THREE.Float32BufferAttribute(T, 3)); g.setIndex(I); put(g, true); }
  // mown stripes and white lines, drawn in the shader so they stay sharp
  const pg = new THREE.PlaneGeometry((A + R) * 2 + 2, (B + R) * 2 + 2); pg.rotateX(-Math.PI / 2); pg.translate(0, .015, 0);
  const pitch = new THREE.Mesh(pg, new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
    fragmentShader: AIR + `uniform float uFade; varying vec3 vW; float ln(float d, float w) { float a = fwidth(d) + .001; return 1. - smoothstep(w, w + a, abs(d)); }
      void main() { vec2 p = vW.xz, q = vec2(36. - abs(p.x), abs(p.y)); vec3 c = mix(vec3(.03,.47,.41), vec3(.05,.56,.48), step(.5, fract(p.x / 9. + .25))); c *= .97 + .05 * fract(sin(dot(floor(p * 5.), vec2(12.9, 78.2))) * 43758.5);
        float inside = step(-.2, q.x) * step(q.y, 23.2), l = max(max(ln(q.x, .13), ln(q.y - 23., .13)), max(ln(p.x, .13), ln(length(p) - 7., .13))); l = max(l, max(ln(q.y - 14., .13) * step(q.x, 11.6), ln(q.x - 11.5, .13) * step(q.y, 14.1))); l = max(l, max(ln(q.y - 6.4, .13) * step(q.x, 4.), ln(q.x - 3.9, .13) * step(q.y, 6.5))); l = max(l, 1. - smoothstep(.35, .45, length(p)));
        c = mix(c, vec3(.93, .98, .95), l * inside) * (uAmb * .8 + uKey * .55); vec2 f = smoothstep(0., 9., vec2(${A + R}. - abs(p.x), ${B + R}. - abs(p.y))); c *= .72 + .28 * f.x * f.y; vec3 a = skyAt(normalize(vW - cameraPosition)); gl_FragColor = vec4(mix(c, a, max(fogAt(vW), 1. - uFade)), 1.); }` })); pitch.renderOrder = -1; pitch.frustumCulled = false; G.add(pitch);
  return { group: G, u };
}
