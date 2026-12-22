// The last scene: a tunnel, a pitch and a stadium at night.
import * as THREE from 'three';
import { shared, solid, seated, hex } from './people.js';

export const RISE = 1, DEEP = .76, GAP = .96;          // the wall: how steep it is, and how close people stand
export const seatAt = (c, r, cols, rows) => [(c - cols / 2 + .5) * GAP, 2.4 + (rows - r) * RISE, -3 - (rows - r) * DEEP];

export function stadium(cols, rows, extra) {
  const G = new THREE.Group(), W = cols * GAP, H = rows * RISE + 2.4, Z = -3 - rows * DEEP, u = { ...shared, uOn: { value: 0 } }; G.visible = false;
  const box = (w, h, d, x, y, z, col, rx = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); const m = solid(g, hex(col), { shadow: false }); G.add(m); return m; };
  const glow = (geo, frag, order = 6) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', fragmentShader: `uniform float uOn, uTime; varying vec2 vU; void main() { ${frag} }` })); m.frustumCulled = false; m.renderOrder = order; G.add(m); return m; };

  // the wall, its edges and the roof
  const slope = Math.hypot(rows * RISE, rows * DEEP), tilt = Math.atan2(RISE, DEEP);
  box(W + 3, .4, slope + 2, 0, H / 2 + .8, Z / 2 - 1.8, 0x0F2A28, tilt);
  box(W + 3, 2.4, .5, 0, 1.2, -2.6, 0x08786F);
  box(W + 60, .8, 20, 0, H + 11, Z + 2, 0x0C1F1D, .12);
  for (const x of [-W / 2 - 16, W / 2 + 16]) box(1.2, H + 12, 1.2, x, H / 2 + 5, Z - 3, 0x17302D);

  // the pitch: mown stripes and white lines, drawn in the shader so they stay sharp
  const pg = new THREE.PlaneGeometry(76, 118); pg.rotateX(-Math.PI / 2); pg.translate(0, .01, 62);
  const pitch = new THREE.Mesh(pg, new THREE.ShaderMaterial({ uniforms: shared, vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uLit; varying vec3 vP;
      float ln(float d, float w) { float a = fwidth(d) + .001; return 1. - smoothstep(w, w + a, abs(d)); }
      void main() { vec2 p = vP.xz - vec2(0., 58.); float s = step(.5, fract(p.y / 13.)); vec3 c = mix(vec3(.02,.43,.36), vec3(.03,.5,.42), s);
        c *= .93 + .07 * fract(sin(dot(floor(vP.xz * 7.), vec2(12.9, 78.2))) * 43758.5);
        float inside = step(abs(p.x), 34.1) * step(abs(p.y), 52.6), l = max(max(ln(abs(p.x) - 34., .09), ln(abs(p.y) - 52.5, .09)), max(ln(p.y, .09), ln(length(p) - 9.15, .09)));
        vec2 q = vec2(abs(p.x), 52.5 - abs(p.y)); l = max(l, max(ln(q.x - 20.15, .09) * step(q.y, 16.5), ln(q.y - 16.5, .09) * step(q.x, 20.15))); l = max(l, max(ln(q.x - 9.16, .09) * step(q.y, 5.5), ln(q.y - 5.5, .09) * step(q.x, 9.16)));
        l = max(l, 1. - smoothstep(.25, .3, length(p))); c = mix(c, vec3(.9, .97, .94), l * inside);
        c *= 1.15 - .5 * smoothstep(20., 85., length(p * vec2(1.4, 1.))); gl_FragColor = vec4(c * mix(.12, 1., uLit), 1.); }` })); pitch.renderOrder = -1; pitch.frustumCulled = false; G.add(pitch);
  // a goal
  for (const [w, h, x, y] of [[.14, 2.44, -3.66, 1.22], [.14, 2.44, 3.66, 1.22], [7.46, .14, 0, 2.44]]) box(w, h, .14, x, y, 5.5, 0xF4FAF7);

  // the other stands, full of people who were always going to come
  const list = [], side = Math.floor(Math.min(1, extra / 5200) * 24);
  for (const s of [-1, 1]) for (let r = 0; r < side; r++) for (let z = -2; z < 112; z += 1.02) if (Math.random() < .95) list.push([s * (43 + r * .86), 1.6 + r * .72, z + Math.random() * .3, -s * Math.PI / 2]);
  let rest = null; if (list.length) { rest = seated(list); G.add(rest); }
  for (const s of [-1, 1]) { box(26, .3, 116, s * 53.4, 8.9, 55, 0x0F2A28, 0, s * .697); box(.4, 1.6, 116, s * 42.2, .8, 55, 0x08786F); box(16, .6, 118, s * 60, 27, 55, 0x0C1F1D, 0, s * .1); }

  // floodlights
  const lamps = [], beams = [], quad = (cx, cy, cz, w, h) => { const g = new THREE.PlaneGeometry(w, h); g.translate(cx, cy, cz); return g; };
  const heads = []; for (const s of [-1, 1]) { heads.push([s * (W / 2 + 16), H + 14, Z + 6]); heads.push([s * (W / 6), H + 9.6, Z + 12.4]); }
  for (const [x, y, z] of heads) {
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) lamps.push(quad(x + (i - 2) * 1.9, y + j * 1.9, z + .8, 1.5, 1.5));
    glow(quad(x, y + .9, z + 1, 62, 40), 'float d = length((vU - .5) * 2.); gl_FragColor = vec4(vec3(.75,1.,.94) * pow(max(0., 1. - d), 2.6) * uOn * .75, 1.);');
    const b = new THREE.BufferGeometry(), tx = x * .15, tz = 60; b.setAttribute('position', new THREE.Float32BufferAttribute([x - 5, y, z + 1, x + 5, y, z + 1, tx - 26, 0, tz, tx + 26, 0, tz], 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); b.setIndex([0, 2, 1, 1, 2, 3]); beams.push(b);
  }
  for (const g of lamps) glow(g, 'float d = length((vU - .5) * 2.); gl_FragColor = vec4(vec3(1.) * smoothstep(1., .55, d) * uOn, 1.);', 7);
  for (const b of beams) glow(b, 'float e = smoothstep(0., .35, vU.x) * smoothstep(1., .65, vU.x); gl_FragColor = vec4(vec3(.5,.95,.86) * e * pow(vU.y, 1.5) * uOn * .1, 1.);');

  // the tunnel you walk out of
  const T = new THREE.Group(); G.add(T);
  const wall = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: 'varying vec3 vP, vN; void main() { vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uOn; varying vec3 vP, vN; void main() { float l = 0.; for (int i = 0; i < 4; i++) { vec3 d = vec3(clamp(vP.x, -2.6, 2.6), 4.3, 128. + float(i) * 8.) - vP; float q = dot(d, d); l += max(.12, dot(normalize(d), vN)) * 9. / (3. + q); }
      vec3 c = abs(vN.x) > .5 ? mix(vec3(.03,.45,.41), vec3(.86,.93,.9), smoothstep(1.28, 1.3, vP.y)) : vec3(.3,.42,.4); if (abs(vN.x) > .5) c *= .8 + .2 * smoothstep(.0, .03, abs(fract(vP.z * .5) - .5)) * smoothstep(0., .03, abs(fract(vP.y * 1.4) - .5));
      float mouth = 1. / (1. + pow(max(0., vP.z - 124.) * .22, 2.)); gl_FragColor = vec4(c * (l * .62 + mouth * (.12 + uOn * .55)), 1.); }` });
  const tun = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); const m = new THREE.Mesh(g, wall); m.frustumCulled = false; T.add(m); };
  tun(40, 14, 38, -24.2, 7, 143, 0x0D2522); tun(40, 14, 38, 24.2, 7, 143, 0x0D2522); tun(12, 10, 38, 0, 9.4, 143, 0x0A1C1A); tun(8.6, .06, 38, 0, .03, 143, 0x17302D);
  for (let i = 0; i < 4; i++) { const g = new THREE.BoxGeometry(5.2, .07, .35); g.translate(0, 4.32, 128 + i * 8); T.add(glow(g, 'gl_FragColor = vec4(vec3(.62,.95,.88), 1.);')); }

  // phone lights in the side stands
  const pts = new THREE.BufferGeometry(), pp = [], pr = []; for (const [x, y, z] of list) if (Math.random() < .2) { pp.push(x, y + 2.1, z); pr.push(Math.random()); }
  if (pp.length) { pts.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); pts.setAttribute('r', new THREE.Float32BufferAttribute(pr, 1));
    const m = new THREE.Points(pts, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float r; uniform float uTime, uOn; varying float a; void main() { a = (.35 + .65 * pow(.5 + .5 * sin(uTime * (1. + r * 2.) + r * 40.), 3.)) * uOn; vec4 v = viewMatrix * vec4(position, 1.); gl_PointSize = clamp(420. / -v.z, 2., 14.); gl_Position = projectionMatrix * v; }', fragmentShader: 'varying float a; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.9,1.,.97) * pow(max(0., 1. - d), 2.) * a, 1.); }' })); m.frustumCulled = false; m.renderOrder = 7; G.add(m); }
  return { group: G, on: u.uOn, gain: rest ? rest.gain : { value: 0 }, H, W, Z };
}
