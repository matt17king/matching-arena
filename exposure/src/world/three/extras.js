// Things particular rooms need that can only be made in the browser: the moving advert board, and far-off places with
// thousands of buildings in them, which are drawn from a formula instead of being sent as a file.
import { buildings, seeded, hillside } from './outside.js';

// Piccadilly: the adverts are painted on one flat canvas by main.js; here that canvas is wrapped round the corner
function piccadilly(R, { THREE, byName, board, reduced }) {
  const o = byName('board'), w = board(); if (!o || !w) return; const t = new THREE.CanvasTexture(w.cv); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.anisotropy = 8;
  o.material = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); o.material.color.setScalar(1.5);
  // fine lines between the lamps of the screen, when you are near enough to see them
  o.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n vec2 q = vMapUv * vec2(840., 440.) * .75, fq = fwidth(q); vec2 g = abs(fract(q) - .5); diffuseColor.rgb *= 1. - .3 * smoothstep(.34, .5, max(g.x, g.y)) * clamp(1.4 - max(fq.x, fq.y) * 2.2, 0., 1.);'); };
  o.board = true; R.pick.push(o); let n = 0; w.fresh = true; R.tick.push(() => { if (w.fresh || n++ < 12) { w.fresh = false; t.needsUpdate = true; } });
}
// Miami: the city across the bay
function villa(R, { small }) {
  const r = seeded(31), l = [], z = -0.95, n = small ? 120 : 230;
  for (let i = 0; i < n; i++) { const x = (r() - .46) * 2600, d = 820 + r() * 520, mid = Math.exp(-(((x - 160) / 330) ** 2)) + .55 * Math.exp(-(((x + 760) / 240) ** 2)), h = 22 + r() * 46 + mid * (50 + r() * 190), w = 20 + r() * 26; l.push([x, z, -d, w, h, 18 + r() * 22, (r() - .5) * .5]); if (h > 110 && r() > .45) l.push([x, z + h, -d, w * .6, 8 + r() * 22, 14, 0]); }
  for (let i = 0; i < n * .7; i++) l.push([(r() - .5) * 3400, z, -790 - r() * 60, 30 + r() * 50, 5 + r() * 9, 20, 0]);
  R.out.add(buildings(R.sky, l, { down: -z, tones: ['#dfe3e6', '#f3efe6', '#7f98a8', '#b9d3dc'], haze: .55, lamps: 0 }));
}
// Monaco: the harbour's hillside, the town climbing it, and the people who came to watch
function yacht(R, { THREE, small, reduced, time }) {
  const { qx, z } = R.meta.harbour, sea = z, H = hillside(R.sky, { x0: 70, sea }); R.out.add(H.mesh); const r = seeded(12), l = [], n = small ? 420 : 900;
  for (let i = 0; i < n * 4 && l.length < n; i++) { const a = r() * 1.95 - .32, d = 70 + r() ** 1.35 * 900, x = 40 + Math.cos(a) * d, y = 60 + Math.sin(a) * d, h0 = H.at(x, y); if (h0 < sea + 1.5 || h0 > 175 || x < qx + 48) continue; const t = r(), low = h0 < 60; l.push([x, h0 - 6, -y, 12 + r() * 13, 12 + r() * (low ? 15 : 9) + (t > .97 && low ? 34 : 0), 11 + r() * 10, a + (r() - .5) * .5]); }
  for (let i = 0; i < 26; i++) l.push([qx + 46 + r() * 8, sea + 1.8, -(-30 + i * 14), 13, 13 + r() * 9, 13, 0]);
  R.out.add(buildings(R.sky, l, { down: -sea, tones: ['#f0dfc2', '#e9b98f', '#f4ead9', '#d99f7c'], haze: .7, lamps: 0, roofs: '#b5583a' }));
  // stands along the far side of the track, full
  const rows = 9, len = 26, stands = [-14, 18, 50, 82, 114], g = new THREE.BoxGeometry(1, 1, 1), steel = new THREE.MeshBasicMaterial({ color: 0x8d96a3 }), steps = new THREE.InstancedMesh(g, steel, stands.length * rows), M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = (x, y, k) => new THREE.Vector3(x, y, k); let k = 0;
  for (const s of stands) for (let i = 0; i < rows; i++) { M.compose(v(qx + 22.6 + i * .85, sea + 2 + (i * .5 + .7) / 2, -(s + len / 2)), q, v(.85, i * .5 + .7, len)); steps.setMatrixAt(k, M); steps.setColorAt(k++, new THREE.Color(i % 2 ? 0x9aa5b4 : 0x7b8798)); } steps.frustumCulled = false; R.out.add(steps);
  const each = small ? 26 : 44, people = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.2, .42, 2, 6), new THREE.MeshBasicMaterial(), stands.length * rows * each), c = new THREE.Color(), tones = ['#c8232c', '#f3efe6', '#1f4fb0', '#f08a1d', '#e8d23a', '#20242c', '#f3efe6', '#7fc4ea', '#d96b9a']; let p = 0;
  for (const s of stands) for (let i = 0; i < rows; i++) for (let j = 0; j < each; j++) { if (r() < .1) continue; M.compose(v(qx + 22.7 + i * .85, sea + 2 + i * .5 + 1.12 + r() * .1, -(s + (j + .5 + (r() - .5) * .4) * len / each)), q, v(1, 1, 1)); people.setMatrixAt(p, M); people.setColorAt(p++, c.set(tones[r() * tones.length | 0]).multiplyScalar(.75 + r() * .3)); }
  people.count = p; people.frustumCulled = false; people.material.onBeforeCompile = s => { s.uniforms.uTime = time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying float vHd;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHd = position.y; float s0 = fract(instanceMatrix[3][2] * 7.31 + instanceMatrix[3][0] * 3.7); transformed.y += max(0., sin(uTime * (3. + s0 * 2.) + s0 * 40.)) * .11 * step(.55, s0) + .28 * smoothstep(.93, 1., sin(uTime * .55 + instanceMatrix[3][2] * .045));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHd;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .42, .3), step(.24, vHd));'); }; R.out.add(people);
}
export const EXTRAS = { piccadilly, villa, yacht };
