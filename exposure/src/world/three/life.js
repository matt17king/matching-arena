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
};
function dusty(scene, lo, hi, n = 170, c) { const m = motes(lo, hi, n, c); scene.add(m.o); return t => m.tick(t); }
function swing(o, t, sp, k) { if (o) { o.rotation.z = Math.sin(t * sp) * k; o.rotation.x = Math.sin(t * sp * .83 + 1) * k * .6; } }
// ---- birds, wheeling a long way off
export function birds(n, at, r) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.5, -1, 0, 0, 0, 0, .22, 0, 0, -.5, 0, 0, .22, 1, 0, 0], 3)); const s = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) s[i] = rnd(); g.setAttribute('s', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: { t: { value: 0 }, c: { value: at }, r: { value: r } }, vertexShader: 'attribute vec4 s; uniform float t, r; uniform vec3 c; void main() { float a = s.x * 6.283 + t * ( .1 + .06 * s.y ), R = r * ( .5 + s.z ); vec3 p = position * ( 1. + .4 * s.w ); p.y += abs( position.x ) * sin( t * ( 6. + 3. * s.w ) + s.x * 9. ) * .5 * ( .5 + .5 * sin( t * .7 + s.y * 9. ) ); float q = -a; p.xz = mat2( cos( q ), -sin( q ), sin( q ), cos( q ) ) * p.xz; gl_Position = projectionMatrix * viewMatrix * vec4( p + c + vec3( cos( a ) * R, s.w * 12. + sin( t * .2 + s.x * 6. ) * 3., sin( a ) * R ), 1. ); }', fragmentShader: 'void main() { gl_FragColor = vec4( .05, .055, .07, .75 ); }' });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return { o, tick(t) { m.uniforms.t.value = t; } };
}
