// What moves. Shared effects first (fire, dust, screens), then a function per room that sets its things going.
import * as THREE from 'three';
import { tex } from './surface.js';
import * as O from './outside.js';
const V3 = (...a) => new THREE.Vector3(...a);
export const rnd = O.seeded(99);

// ---- fire: a few tongues of flame that always turn to face you, and the sparks they throw
export function fire(at, w, h, { sheets = 5, depth = .16, blue = 0 } = {}) {
  const g = new THREE.Group(); g.position.copy(at); const mats = [];
  for (let i = 0; i < sheets; i++) {
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, n: { value: tex('tex/noise.webp', { srgb: false }) }, id: { value: i * 1.37 }, wh: { value: new THREE.Vector2(w * (i % 2 ? .72 : 1), h * (1 - (i % 3) * .16)) } },
      vertexShader: 'uniform vec2 wh; varying vec2 u; void main() { u = uv; vec3 c = ( modelMatrix * vec4( 0., 0., 0., 1. ) ).xyz, e = cameraPosition - c; e.y = 0.; e = normalize( e ); vec3 x = vec3( e.z, 0., -e.x ); vec3 p = c + x * position.x * wh.x + vec3( 0., uv.y * wh.y, 0. ); gl_Position = projectionMatrix * viewMatrix * vec4( p, 1. ); }',
      fragmentShader: `uniform float t, id; uniform sampler2D n; varying vec2 u; float N( vec2 p ) { return texture2D( n, p ).r; } void main() { vec2 p = vec2( ( u.x - .5 ) * 2., u.y ); float q = N( vec2( u.x * .30 + id, u.y * .22 - t * .34 ) ) - .5, r = N( vec2( u.x * .62 - id, u.y * .4 - t * .62 ) ) - .5; p.x += ( q * 1.3 + r * .7 ) * smoothstep( 0., .7, u.y );
        float tongues = .5 + .5 * N( vec2( u.x * .55 + id * .3, t * .07 + id ) ); float top = tongues * ( 1. - p.x * p.x * .85 ) * ( .8 + .35 * N( vec2( t * .23, id ) ) ); float d = top - u.y * ( .92 + q * .8 ); float k = smoothstep( .0, .42, d ) * smoothstep( 1., .62, abs( p.x ) ) * smoothstep( 0., .06, u.y + .02 ); float core = smoothstep( .16, .62, d );
        vec3 c = mix( vec3( 1., .13, .015 ), vec3( 1., .42, .06 ), smoothstep( .05, .4, k ) ); c = mix( c, vec3( 1., .83, .42 ), core ); gl_FragColor = vec4( c * k * ( .75 + core * 1.7 ), k ); }` });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); s.position.set((rnd() - .5) * w * .5, 0, (rnd() - .5) * depth); s.frustumCulled = false; s.renderOrder = 3; mats.push(m); g.add(s);
  }
  const N = 26, pg = new THREE.BufferGeometry(), sd = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) sd[i] = rnd(); pg.setAttribute('position', new THREE.BufferAttribute(sd, 3));
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, wh: { value: new THREE.Vector2(w, h) } }, vertexShader: 'uniform float t; uniform vec2 wh; varying float a; void main() { float f = fract( position.y + t * ( .22 + .2 * position.z ) ); vec3 p = vec3( ( position.x - .5 ) * wh.x * .7 + sin( t * 2. + position.z * 40. ) * .03 * f, f * wh.y * 1.35, ( position.z - .5 ) * .12 ); a = ( 1. - f ) * smoothstep( 0., .1, f ); vec4 m = viewMatrix * modelMatrix * vec4( p, 1. ); gl_Position = projectionMatrix * m; gl_PointSize = 22. * wh.y / -m.z * ( 1. - f * .5 ); }', fragmentShader: 'varying float a; void main() { float d = length( gl_PointCoord - .5 ); gl_FragColor = vec4( vec3( 1., .5, .14 ) * 3., a * smoothstep( .5, .1, d ) ); }' }); const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; g.add(pts);
  const light = new THREE.PointLight('#ff8a3a', 1, 6, 2); light.position.y = h * .6; g.add(light); let base = 3;
  return { group: g, light, set power(v) { base = v; }, tick(t) { for (const m of mats) m.uniforms.t.value = t; pm.uniforms.t.value = t; light.intensity = base * (.86 + .1 * Math.sin(t * 11.3) + .08 * Math.sin(t * 7.1 + 1) + .07 * Math.sin(t * 23.7)); light.position.x = Math.sin(t * 5.1) * .03; } };
}
// ---- dust in the light
export function motes(lo, hi, n = 160, color = '#ffe9cc', size = 1) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = rnd(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, lo: { value: V3(...lo) }, hi: { value: V3(...hi) }, c: { value: new THREE.Color(color) }, s: { value: size }, k: { value: 1 } }, vertexShader: 'uniform float t, s; uniform vec3 lo, hi; varying float a; void main() { vec3 q = fract( position + vec3( sin( t * .05 + position.y * 9. ) * .04 + t * .003, -t * .0045 * ( .5 + position.x ), cos( t * .04 + position.x * 7. ) * .04 ) ); vec4 m = viewMatrix * vec4( mix( lo, hi, q ), 1. ); gl_Position = projectionMatrix * m; gl_PointSize = clamp( s * 13. / -m.z, 1., 9. ); a = ( .35 + .65 * sin( t * .7 * ( .4 + position.z ) + position.x * 50. ) ) * smoothstep( 0., .1, q.y ) * smoothstep( 1., .9, q.y ); }', fragmentShader: 'uniform vec3 c; uniform float k; varying float a; void main() { float d = length( gl_PointCoord - .5 ); gl_FragColor = vec4( c, max( a, 0. ) * .3 * k * smoothstep( .5, .0, d ) ); }' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 4; return { o, m, tick(t) { m.uniforms.t.value = t; } };
}
// ---- a screen: a video or a picture on four corners [top left, top right, bottom right, bottom left]
export function screen(q, map, { bright = 1.1, gloss = true } = {}) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]); g.computeVertexNormals();
  const m = new THREE.MeshBasicMaterial({ map, color: new THREE.Color(bright, bright, bright) }); return new THREE.Mesh(g, m);
}
export function video(src, poster) { const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', crossOrigin: 'anonymous', poster }); v.setAttribute('playsinline', ''); v.dataset.src = src; const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false;
  const still = new THREE.Texture(); still.colorSpace = THREE.SRGBColorSpace; const im = new Image(); im.onload = () => { still.image = im; still.needsUpdate = true; }; im.src = poster; return { v, t, still }; }
const spin = (o, sp, t) => { if (o) o.rotation.y = t * sp; };

// ---- the rooms. Each gets what it needs (its parts, its points, the scene) and hands back a function called every frame
export const LIFE = {
  living({ scene, meta, tv }) {
    const p = meta.points, f = fire(V3(...p.fire[0]), .78, .5); f.power = 5; f.light.position.set(0, .3, .55); scene.add(f.group); const s = tv(p.tv); const m = motes([.3, .3, -9], [9.5, 4.2, -.6], 190); scene.add(m.o);
    return t => { f.tick(t); m.tick(t); s.tick(t); };
  },
  office: ({ scene }) => dusty(scene, [.3, .3, -9], [10, 4.4, -.4]),
  trophies: ({ scene }) => dusty(scene, [.6, .3, -9], [8.8, 4.6, -.4], 150, '#ffe0b8'),
  wardrobe({ scene, parts, reduced }) { const d = dusty(scene, [.8, .3, -8], [9, 4.4, -.4], 130); return t => { d(t); if (reduced) return; parts.star.rotation.y = t * .3; swing(parts.track, t, .9, .02); parts.track.rotation.y = Math.sin(t * .35) * .13; }; },
  gym({ scene, parts, reduced }) { // the bag still swinging from the last punch, the belt still running
    const d = dusty(scene, [.3, .3, -9], [9.6, 4.4, -.4], 130); return t => { d(t); if (reduced) return; const hit = t % 9, k = .012 + .075 * Math.exp(-hit * .42) * Math.min(1, hit * 6); parts.bag.rotation.z = Math.sin(hit * 2.15) * k; parts.bag.rotation.x = Math.sin(hit * 2.0 + 1) * k * .35; parts.bag.rotation.y = Math.sin(t * .4) * .12; swing(parts.gloves, t, 1.7, .018); parts.belt.position.z = parts.belt.userData.home.z + (t * 1.1) % .46; };
  },
  garage({ scene, parts, reduced }) { const d = dusty(scene, [.3, .2, -10], [10, 4, -.4], 120, '#fff2e2'); return t => { d(t); if (!reduced) swing(parts.racket, t, 1.3, .012); }; },
  rooftop({ scene, meta }) { const p = meta.points, f = fire(V3(...p.fire[0]), .85, .62, { sheets: 6, depth: .3 }); f.power = 9; scene.add(f.group); const m = motes([-9, .4, -19], [12, 5, 7], 220, '#ffd9a0', 1.6); scene.add(m.o); const b = birds(9, V3(-60, 26, -90), 46); scene.add(b.o); return t => { f.tick(t); m.tick(t); b.tick(t); }; },
  jet({ scene, A, O }) { scene.add(O.cloudDeck(A)); const m = motes([.4, .4, -11], [6, 2.8, -.5], 130, '#ffe2bb'); scene.add(m.o); return t => m.tick(t); },
  villa({ THREE, scene, meta, A, O }) { // the pool, the bay, gulls over it, and the far shore
    const [[x0, y, z0], [x1, , z1]] = meta.points.pool, sh = new THREE.Shape([[x0, -z0], [x1, -z0], [x1, -z1], [x0, -z1]].map(p => new THREE.Vector2(...p)));
    scene.add(O.sea(A, { shape: new THREE.ShapeGeometry(sh), y, deep: '#0d4a68', shallow: '#1f8fa8', scale: .3, chop: .5, clear: .55 }), O.sea(A, { y: -1.3, size: 9000, deep: '#0b6f8c', shallow: '#3fd0cf', near: 420, scale: .05, chop: .8 }), O.shore(A, { at: [-1250, -500], along: [-.35, -.94], n: 80, tall: 120 }), O.shore(A, { at: [-700, -1900], along: [.96, -.26], n: 60, seed: 8, tall: 170 }));
    const b = birds(7, V3(-70, 16, -60), 40); scene.add(b.o); return t => b.tick(t);
  },
  yacht({ THREE, scene, meta, parts, A, O, renderer, coarse, reduced }) { // race day: cars on the quay, the stands full, boats lifting on the swell, and the race on the screen by the bar
    const p = meta.points, v = a => V3(...a), S = []; for (let i = 0; i < p.stands.length; i += 3) S.push([v(p.stands[i]), v(p.stands[i + 1]), v(p.stands[i + 2])]);
    const cr = O.crowd(A, coarse ? S.slice(0, 2) : S, { step: coarse ? 1 : .62 }); scene.add(O.sea(A, { y: -6.5, size: 7000, deep: '#07466b', shallow: '#1f9cbd', near: 160, scale: .055, chop: .9 }), O.hillTown(A), cr); const b = birds(6, V3(-30, 14, -50), 34); scene.add(b.o);
    const a = v(p.track[0]), z = v(p.track[1]), L = a.distanceTo(z), cars = ['f1a', 'f1b', 'f1c'].map(k => parts[k]).filter(Boolean), boats = Object.keys(parts).filter(k => k.startsWith('boat')).map(k => parts[k]);
    const rt = new THREE.WebGLRenderTarget(coarse ? 384 : 640, coarse ? 216 : 360, { type: THREE.HalfFloatType }), cam = new THREE.PerspectiveCamera(30, 16 / 9, .5, 1500), tv = screen(p.tv, rt.texture, { bright: 1 }); scene.add(tv); cam.position.copy(v(p.lens[0])); const look = v(p.lens[1]), aim = V3(); let n = 0;
    return t => {
      cars.forEach((c, i) => { const lap = 13, k = ((t + [0, .55, 5.4][i]) % lap) / 5.2, on = reduced ? .35 + i * .12 : k; c.visible = on < 1; c.position.lerpVectors(z, a, on); c.position.addScaledVector(V3(a.z - z.z, 0, z.x - a.x).normalize(), Math.sin(on * 5 + i) * 1.6); }); b.tick(t);
      if (!reduced) boats.forEach((o, i) => { o.position.y = o.userData.home.y + Math.sin(t * .7 + i * 1.9) * .11; o.rotation.x = Math.sin(t * .6 + i) * .008; o.rotation.z = Math.sin(t * .5 + i * 2.3) * .012; });
      if (n++ % (coarse ? 40 : 3) === 0) { const lead = cars.find(c => c.visible); aim.lerp(lead ? lead.position : look, n < 2 ? 1 : .35); cam.lookAt(aim); tv.visible = false; const was = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(was); tv.visible = true; }
    };
  },
  piccadilly({ THREE, scene, meta, A, O, U, r, def, reduced, coarse, parts }) { // the lights: every panel changes its advert in its own time, and now and then one takes the whole wall
    const P = meta.points.board.map(p => V3(...p)), top = P.pop().y, n = P.length, pos = [], uv = [], ix = []; P.forEach((p, i) => { pos.push(p.x, p.y, p.z, p.x, top, p.z); uv.push(i / (n - 1), 0, i / (n - 1), 1); if (i) { const a = i * 2 - 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const w = wall(def.board, { scale: coarse ? 1.4 : 2.4, reduced });
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: w.t }, px: { value: new THREE.Vector2(840, 440) } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }', fragmentShader: 'uniform sampler2D map; uniform vec2 px; varying vec2 u; void main() { vec3 c = texture2D( map, u ).rgb; vec2 q = u * px * .9, w = fwidth( q ), f = abs( fract( q ) - .5 ); float dots = smoothstep( .5, .25, length( f ) ) * 1.6; c *= mix( dots, 1., clamp( max( w.x, w.y ) * 2.2, 0., 1. ) ); gl_FragColor = vec4( c * 2.1 + .004, 1. ); }' }));
    scene.add(m); r.picks.push({ o: m, name: q => 'panel' + w.at(q.x, 1 - q.y) }); r.shows = k => w.shows(k); (r.videos ||= []).push(w.video);
    const L = [], R = O.seeded(17); for (let i = 0; i < 420; i++) { const a = R() * Math.PI * 2, d = 70 + 520 * R() ** .7; if (Math.abs(Math.cos(a) * d) < 26 && Math.sin(a) < 0) continue; if (d < 100 && Math.sin(a) > -.2) continue; L.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, w: 16 + 22 * R(), d: 14 + 20 * R(), h: 15 + 14 * R() + (R() < .06 ? 40 : 0), r: Math.round(R() * 4) * .39, tone: .8 + .2 * R(), shade: .5 + .5 * R(), kind: 1 }); } scene.add(O.blocks(A, L, { ground: -.3, hazeK: 2.6e-6 }));
    return (t, dt) => { w.tick(t, dt); };
  },
};
// ---- a wall of screens, painted as one picture: `rect`s on a board, each showing an advert
function wall(B, { scale = 2, reduced }) {
  const [BW, BH] = B.size, cv = document.createElement('canvas'); cv.width = BW * scale; cv.height = BH * scale; const c = cv.getContext('2d'); c.scale(scale, scale); c.fillStyle = '#05070b'; c.fillRect(0, 0, BW, BH); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8;
  const ads = B.ads.map(a => { if (a.video) { const v = video(`../video/${a.video}`, `../video/${a.poster}`); return { v, get im() { return v.v.readyState > 1 && !v.v.paused ? v.v : v.still.image; } }; } const im = new Image(), o = { im: null }; im.onload = () => { o.im = im; dirty = true; }; im.src = `../photos/${a.img}`; return o; }), vid = ads.find(a => a.v)?.v || { v: document.createElement('video'), t: { dispose() {} } };
  let dirty = true, next = 3.2, step = 0, last = -1; const P = B.panels.map((p, i) => ({ r: p.rect, a: i % ads.length, b: -1, k: 1, how: 0 })), full = { a: -1, k: 1, out: false }; const E = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const put = (ad, [x, y, w, h], z = 1) => { const im = ads[ad]?.im; if (!im) { c.fillStyle = '#0b1220'; c.fillRect(x, y, w, h); return; } const W = im.videoWidth || im.naturalWidth, H = im.videoHeight || im.naturalHeight; if (!W) return; const s = Math.max(w / W, h / H) * z, sw = w / s, sh = h / s; c.drawImage(im, (W - sw) / 2, (H - sh) * .36, sw, sh, x, y, w, h); };
  const paint = time => { for (const p of P) { const [x, y, w, h] = p.r, k = E(Math.min(1, p.k)); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const z = 1.04 + .04 * Math.sin(time * .12 + x);
      if (k >= 1 || p.b < 0) put(p.a, p.r, z); else if (p.how === 0) { put(p.b, [x - w * k, y, w, h], z); put(p.a, [x + w * (1 - k), y, w, h], z); } else if (p.how === 1) { put(p.b, [x, y - h * k, w, h], z); put(p.a, [x, y + h * (1 - k), w, h], z); } else if (p.how === 2) { put(p.b, p.r, z); c.globalAlpha = k; put(p.a, p.r, z + .1 * (1 - k)); } else { put(p.b, p.r, z); const n = 7; for (let i = 0; i < n; i++) { const e = E(Math.max(0, Math.min(1, k * 1.8 - i / n * .8))); c.save(); c.beginPath(); c.rect(x, y + h * i / n, w * e, h / n + .5); c.clip(); put(p.a, p.r, z); c.restore(); } } c.restore(); }
    if (full.a >= 0) { const k = E(Math.min(1, full.k)); c.save(); c.beginPath(); full.out ? c.rect(BW * k, 0, BW * (1 - k), BH) : c.rect(0, 0, BW * k, BH); c.clip(); put(full.a, [0, 0, BW, BH], 1.03 + .02 * Math.sin(time * .2)); c.restore(); }
    c.fillStyle = '#04060a'; for (const { r: [x, y, w, h] } of P) { if (full.a >= 0 && full.k >= 1 && !full.out) break; if (x > 0) c.fillRect(x - .9, y, 1.8, h); if (y > 0) c.fillRect(x, y - .9, w, 1.8); } };
  return { t, video: vid, at: (u, v) => { const x = u * BW, y = v * BH; return Math.max(0, P.findIndex(({ r }) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3])); }, shows: k => (full.a >= 0 && !full.out ? full.a : P[k].a),
    tick(time, dt) {
      let busy = dirty; for (const p of P) if (p.k < 1) { p.k += dt / 1.1; busy = true; } if (full.a >= 0) { busy = true; if (full.k < 1) full.k += dt / 1.5; else if (full.out) full.a = -1; }
      if (!reduced && (next -= dt) < 0) { step++; if (full.a >= 0 && !full.out) { full.out = true; full.k = 0; next = 3; } else if (step % 6 === 0) { const q = ads.map((a, i) => i).filter(i => !ads[i].v); full.a = q[(step / 6 - 1) % q.length]; full.k = 0; full.out = false; next = 6; } else { const p = P[step % P.length], used = P.map(q => q.a); let a = p.a; for (let i = 1; i <= ads.length; i++) { const q = (p.a + i) % ads.length; if (!used.includes(q)) { a = q; break; } } p.b = p.a; p.a = a; p.k = 0; p.how = step % 4; next = 2.4; } }
      const film = P.some(p => ads[p.a].v); if (time - last > (busy || film ? .03 : .12) || dirty) { last = time; dirty = false; paint(time); t.needsUpdate = true; }
    } };
}
function dusty(scene, lo, hi, n = 170, c) { const m = motes(lo, hi, n, c); scene.add(m.o); return t => m.tick(t); }
function swing(o, t, sp, k) { if (o) { o.rotation.z = Math.sin(t * sp) * k; o.rotation.x = Math.sin(t * sp * .83 + 1) * k * .6; } }
// ---- birds, wheeling a long way off
export function birds(n, at, r) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.5, -1, 0, 0, 0, 0, .22, 0, 0, -.5, 0, 0, .22, 1, 0, 0], 3)); const s = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) s[i] = rnd(); g.setAttribute('s', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: { t: { value: 0 }, c: { value: at }, r: { value: r } }, vertexShader: 'attribute vec4 s; uniform float t, r; uniform vec3 c; void main() { float a = s.x * 6.283 + t * ( .1 + .06 * s.y ), R = r * ( .5 + s.z ); vec3 p = position * ( 1. + .4 * s.w ); p.y += abs( position.x ) * sin( t * ( 6. + 3. * s.w ) + s.x * 9. ) * .5 * ( .5 + .5 * sin( t * .7 + s.y * 9. ) ); float q = -a; p.xz = mat2( cos( q ), -sin( q ), sin( q ), cos( q ) ) * p.xz; gl_Position = projectionMatrix * viewMatrix * vec4( p + c + vec3( cos( a ) * R, s.w * 12. + sin( t * .2 + s.x * 6. ) * 3., sin( a ) * R ), 1. ); }', fragmentShader: 'void main() { gl_FragColor = vec4( .05, .055, .07, .75 ); }' });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return { o, tick(t) { m.uniforms.t.value = t; } };
}
