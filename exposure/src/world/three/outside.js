// What is outside: the sky, London from forty floors up, the clouds under the jet, and water.
import * as THREE from 'three';
import { time, mirror } from './material.js';

export const NOISE = `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float a = .5, s = 0.; mat2 r = mat2(.8, -.6, .6, .8); for (int i = 0; i < 6; i++) { s += a * n2(p); p = r * p * 2.03 + 7.1; a *= .5; } return s; }
`;
// one sky for everything: a gradient, the sun and its glow, and thin cloud lit from below
export const SKY = `
uniform vec3 uZen, uHor, uSunC, uSunD; uniform float uSkyK, uCloud;
vec3 skyAt(vec3 d) {
  float y = max(d.y, 0.), s = max(dot(d, uSunD), 0.); vec3 c = mix(uHor, uZen, pow(smoothstep(0., .62, y), .62));
  c = mix(c, uSunC, exp(-y * 9.) * (.25 + .6 * pow(s, 3.)));
  if (uCloud > 0. && d.y > .005) { vec2 p = d.xz / (d.y + .16) * 1.15; float t = uTime * .004, f = fbm(p * vec2(.75, 1.5) + t), g = smoothstep(.44, .82, f) * uCloud * smoothstep(.01, .16, d.y);
    vec3 lit = mix(uHor * 1.15, uSunC * 1.6 + .1, .35 + .5 * pow(s, 2.)), shade = mix(uZen, uHor, .45) * .8; c = mix(c, mix(lit, shade, smoothstep(.55, .95, f + .16 * fbm(p * 3. - t))), g * .85); }
  c += uSunC * (pow(s, 900.) * 26. + pow(s, 60.) * .7 + pow(s, 9.) * .22); return c * uSkyK;
}`;
const c3 = h => new THREE.Color(h);
export function skyUniforms(sky, k = 1.25) {
  const a = sky.elev * Math.PI / 180, t = sky.turn * Math.PI / 180, d = new THREE.Vector3(Math.sin(t) * Math.cos(a), Math.sin(a), -Math.cos(t) * Math.cos(a));
  return { uTime: time, uZen: { value: c3(sky.zen) }, uHor: { value: c3(sky.hor) }, uSunC: { value: c3(sky.sun) }, uSunD: { value: d }, uSkyK: { value: sky.k ?? k }, uCloud: { value: sky.cloud ?? 1 } };
}
export function skyDome(u) {
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float uTime; ${NOISE}${SKY} void main() { gl_FragColor = vec4(skyAt(normalize(vD)), 1.); }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), m); o.frustumCulled = false; o.renderOrder = -10; return o;
}

/* ---------- London: a few thousand buildings in one go, lit by the same low sun, with their lights coming on */
const seeded = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0), ((s ^ (s >>> 13)) >>> 0) / 4294967296);
export function london(u, down = 150, many = 3400) {
  const g = new THREE.Group(), r = seeded(77), uni = { ...u, uDown: { value: -down } };
  const mat = (inst, glassy) => new THREE.ShaderMaterial({ uniforms: uni, side: THREE.DoubleSide, defines: { ...(inst ? { INST: 1 } : {}), ...(glassy ? { GLASSY: 1 } : {}) },
    vertexShader: `varying vec3 vP, vN; varying float vS; void main() { vec4 p = vec4(position, 1.); vec3 n = normal; vS = .37;
      #ifdef INST
        p = instanceMatrix * p; vS = fract(instanceMatrix[3][0] * .137 + instanceMatrix[3][2] * .291); mat3 im = mat3(instanceMatrix); n = normalize(im * (n / vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2]))));
      #endif
      p = modelMatrix * p; vP = p.xyz; vN = normalize(mat3(modelMatrix) * n); gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `varying vec3 vP, vN; varying float vS; uniform float uTime, uDown; ${NOISE}${SKY}
      void main() { vec3 n = normalize(vN), toC = vP - cameraPosition; float dist = length(toC); vec3 v = toC / dist; if (dot(n, v) > 0.) n = -n;
        vec3 base = mix(vec3(.32, .29, .27), vec3(.55, .5, .46), fract(vS * 7.3)); if (fract(vS * 13.7) > .62) base = mix(vec3(.1, .13, .17), vec3(.2, .24, .28), vS);
        float sun = max(dot(n, uSunD), 0.); vec3 amb = mix(uHor, uZen, .5 + .5 * n.y) * .55, col = base * (amb + uSunC * sun * 2.4);
        float up = abs(n.y), across = abs(n.x) > abs(n.z) ? vP.z : vP.x, floorH = 3.6 + vS, bay = 2.6 + fract(vS * 5.) * 2.; vec2 w = vec2(across / bay, (vP.y - uDown) / floorH), id = floor(w), f = fract(w), fw = fwidth(w);
        float aa = clamp(1.2 - max(fw.x, fw.y) * 1.1, 0., 1.), pane = smoothstep(.12, .2, f.x) * smoothstep(.12, .2, 1. - f.x) * smoothstep(.2, .3, f.y) * smoothstep(.1, .18, 1. - f.y); pane = mix(.5, pane, aa) * step(up, .5);
        vec3 rf = skyAt(normalize(reflect(v, n) * vec3(1., .6, 1.) + vec3(0., .06, 0.))); float fr = .16 + .84 * pow(1. - max(dot(-v, n), 0.), 4.);
        #ifdef GLASSY
          fr = .42 + .58 * fr;
        #endif
        col = mix(col, mix(base * .1, rf, fr), pane * .85); float on = step(.8, h21(id + vS * 91.)) * (.35 + .65 * h21(id * 1.7 + vS)); on = mix(.1, on, aa); col += vec3(1., .66, .34) * on * pane * uDark();
        float hz = 1. - exp(-dist * .00062 - max(0., 60. - (vP.y - uDown)) * .004 * smoothstep(100., 900., dist)); col = mix(col, skyAt(normalize(vec3(v.x, .02, v.z))) / uSkyK, clamp(hz, 0., .97)); gl_FragColor = vec4(col * uSkyK, 1.); }`.replace('void main()', 'uniform float uLamp; float uDark() { return uLamp; } void main()') });
  uni.uLamp = u.uLamp || { value: 1.15 };
  // the river bends through the middle distance; nothing is built on it
  const river = x => -720 + Math.sin(x * .0021 + .5) * 210 + Math.sin(x * .0052) * 40, onRiver = (x, z) => Math.abs(z - river(x)) < 92;
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0); const im = new THREE.InstancedMesh(box, mat(true), many), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); let n = 0;
  while (n < many) { const a = (r() - .5) * Math.PI * 1.25, d = 75 + Math.pow(r(), 1.5) * 3400, x = Math.sin(a) * d, z = -Math.cos(a) * d; if (onRiver(x, z)) continue;
    const tall = r(), city = Math.exp(-(((x - 620) / 300) ** 2) - ((z + 1150) / 260) ** 2), wharf = Math.exp(-(((x - 2000) / 260) ** 2) - ((z + 1750) / 300) ** 2), h = 12 + r() * 22 + (tall > .93 ? 30 + r() * 60 : 0) + (city + wharf) * r() * 150, w = 14 + r() * 26, l = 14 + r() * 34;
    if (d < 260 && h > down * .72) continue; q.setFromAxisAngle(Y, Math.round(r() * 5) * .17 + (r() > .5 ? Math.PI / 2 : 0)); M.compose(new THREE.Vector3(x, -down, z), q, new THREE.Vector3(w, h, l)); im.setMatrixAt(n++, M); }
  im.frustumCulled = false; g.add(im);
  const solid = mat(false, true), put = (geo, x, z) => { const o = new THREE.Mesh(geo, solid); o.position.set(x, -down, z); g.add(o); return o; };
  const lathe = (p, s) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), s);
  { const s = new THREE.ConeGeometry(36, 312, 4, 1); s.translate(0, 156, 0); put(s.toNonIndexed(), -250, -560).geometry.computeVertexNormals(); }                                   // the Shard
  put(lathe([[24, 0], [28, 35], [28.5, 70], [26, 110], [20, 145], [11, 168], [3, 179], [0, 180]], 40), 430, -1010);                                                                                                             // the Gherkin
  { const s = new THREE.BoxGeometry(46, 160, 34, 1, 12, 1); s.translate(0, 80, 0); const p = s.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 160, k = .82 + .42 * t * t; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * (.85 + .3 * t)); if (t === 1) p.setY(i, 160 - Math.abs(p.getX(i)) * .25); } s.computeVertexNormals(); put(s, 250, -900); }   // the Walkie Talkie
  { const s = new THREE.BoxGeometry(48, 225, 50); s.translate(0, 112, 0); const p = s.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 200 && p.getZ(i) > 0) p.setZ(i, -18); s.computeVertexNormals(); put(s.toNonIndexed(), 545, -1090).geometry.computeVertexNormals(); }   // the Cheesegrater
  { const s = new THREE.BoxGeometry(50, 278, 40); s.translate(0, 139, 0); put(s, 640, -1010); const t = new THREE.BoxGeometry(44, 230, 44); t.translate(0, 115, 0); put(t, 720, -1160).rotation.y = .5; }
  { const s = lathe([[30, 0], [30, 52], [22, 54], [22, 66], [24, 68], [21, 84], [13, 97], [4, 103], [4, 112], [0, 116]], 32); put(s, -330, -1050); }                                                                                 // St Paul's
  put(lathe([[8, 0], [8, 130], [13, 132], [13, 165], [7, 168], [5, 188], [0, 190]], 24), -1300, -1650);                                                                                                                             // the BT Tower
  { const s = new THREE.TorusGeometry(66, 1.6, 6, 90); s.translate(0, 70, 0); const o = put(s, -820, -620); o.rotation.y = .7; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 16, l = new THREE.BoxGeometry(130, .5, .5); l.rotateZ(a); l.translate(0, 70, 0); const e = put(l, -820, -620); e.rotation.y = .7; } }     // the Eye
  // the ground, with streets glowing between the roofs, and the river holding the sky
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(9000, 6000, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: uni, vertexShader: 'varying vec3 vP; void main() { vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying vec3 vP; uniform float uTime; ${NOISE}${SKY} void main() { vec3 toC = vP - cameraPosition; float d = length(toC); vec3 v = toC / d; float x = vP.x, rz = -720. + sin(x * .0021 + .5) * 210. + sin(x * .0052) * 40., rv = smoothstep(84., 78., abs(vP.z - rz));
      vec2 s = abs(fract(vP.xz / vec2(74., 58.)) - .5); float road = smoothstep(.44, .47, max(s.x, s.y)), car = step(.9, h21(floor(vP.xz / 5.) + floor(uTime * .6))) * road; vec3 c = mix(vec3(.10, .11, .08), vec3(.08), road) * (uHor + uZen) * .5 + vec3(1., .55, .22) * road * .22 + vec3(1., .75, .5) * car * .8 * smoothstep(1400., 200., d);
      vec2 rp = vP.xz * .05 + uTime * .06; vec3 n = normalize(vec3(n2(rp * 3.) - .5, 7., n2(rp * 3. + 9.) - .5)); vec3 w = skyAt(normalize(reflect(v, n) * vec3(1., 1., 1.))) / uSkyK * .8; c = mix(c, w, rv);
      float hz = 1. - exp(-d * .0009); c = mix(c, skyAt(normalize(vec3(v.x, .02, v.z))) / uSkyK, clamp(hz, 0., .98)); gl_FragColor = vec4(c * uSkyK, 1.); }` })); ground.position.set(0, -down, -2400); g.add(ground);
  return g;
}

/* ---------- above the clouds: the ray is followed to the cloud tops, which are lit from the side by the sun */
export function clouds(u) {
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float uTime; ${NOISE}${SKY}
      float top(vec2 p) { return (fbm(p * .55) * 1.25 + fbm(p * 1.9 + 3.) * .42 - .55); }
      void main() { vec3 d = normalize(vD), c = skyAt(d); if (d.y < .02) { vec2 go = vec2(uTime * .10, 0.); float t = 2. / max(.02, .03 - d.y); vec3 p; for (int i = 0; i < 14; i++) { p = d * t; float h = top(p.xz * .5 + go) * 1.5 - 3.4; t += (h - p.y) / min(d.y - .12, -.12) * .5; t = clamp(t, 1., 160.); }
          vec2 q = p.xz * .5 + go; float e = .22, a = top(q), sx = top(q + normalize(uSunD.xz) * e), l = clamp((a - sx) * 2.6 + .42, 0., 1.), hz = 1. - exp(-t * .028);
          vec3 k = mix(mix(uZen, uHor, .35) * .72, uSunC * 1.35 + vec3(.06), l) + uHor * .22 * a; vec3 far = skyAt(normalize(vec3(d.x, .015, d.z))) / uSkyK; c = mix(k, far, clamp(hz, 0., 1.)) * uSkyK; }
        gl_FragColor = vec4(c, 1.); }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), m); o.frustumCulled = false; o.renderOrder = -10; return o;
}

/* ---------- water: what it reflects, what lies under it, and the sun breaking up on it */
export function water(u, o = {}) {
  return new THREE.ShaderMaterial({ transparent: !!o.clear, uniforms: { ...u, uDeep: { value: c3(o.deep || '#0b3d56') }, uShal: { value: c3(o.shallow || '#1f8fa6') }, uAmp: { value: o.amp ?? 1 }, uSize: { value: o.size ?? 1 }, uAl: { value: o.clear || 1 }, uMirT: mirror.tex, uMirM: mirror.mat, uMirOn: mirror.on, uMirH: mirror.h },
    vertexShader: 'varying vec3 vP; void main() { vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying vec3 vP; uniform float uTime, uAmp, uSize, uAl, uMirOn, uMirH; uniform vec3 uDeep, uShal; uniform sampler2D uMirT; uniform mat4 uMirM; ${NOISE}${SKY}
      float hgt(vec2 p) { float t = uTime * .55; return n2(p * 1.3 + vec2(t, t * .4)) * .6 + n2(p * 2.7 - vec2(t * .7, -t)) * .32 + n2(p * 6.1 + vec2(-t, t * 1.3)) * .13; }
      void main() { vec3 toC = vP - cameraPosition; float d = length(toC); vec3 v = toC / d; vec2 p = vP.xz * uSize; float e = .06, fl = uAmp * exp(-d * .010), h = hgt(p); vec3 n = normalize(vec3((h - hgt(p + vec2(e, 0.))) * fl * 1.5, e * 4., (h - hgt(p + vec2(0., e))) * fl * 1.5));
        float f = .02 + .98 * pow(1. - max(dot(-v, n), 0.), 5.); vec3 r = reflect(v, n); r.y = abs(r.y) + .01; vec3 rf = skyAt(normalize(r));
        if (uMirOn > .5 && abs(vP.y - uMirH) < .02) { vec4 q = uMirM * vec4(vP, 1.); vec3 m = textureLod(uMirT, q.xy / q.w + n.xz * .22, 1.5).rgb; rf = m; }
        vec3 deep = mix(uDeep, uShal, clamp(.35 + h * .5 + .3 * exp(-d * .02), 0., 1.)); float ca = pow(1. - abs(n2(p * 1.6 + h * 1.4 + uTime * .2) * 2. - 1.), 7.) * exp(-d * .05); vec3 c = mix(deep * (1. + ca * .9) * uSkyK, rf, clamp(f * 1.05, 0., 1.)); c += uSunC * pow(max(dot(normalize(reflect(v, n)), uSunD), 0.), 420.) * 18. * uSkyK;
        float hz = 1. - exp(-d * .0011); c = mix(c, skyAt(normalize(vec3(v.x, .02, v.z))), clamp(hz, 0., .95)); gl_FragColor = vec4(c, uAl); }` });
}

/* ---------- a fire, on a sheet that always faces you */
export function fire([x, z, y], w, h) {
  const m = new THREE.ShaderMaterial({ uniforms: { uTime: time, uSeed: { value: x * 3.1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vU; uniform float uTime; void main() { vU = uv; vec3 c = (modelMatrix * vec4(0., 0., 0., 1.)).xyz, r = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0])); vec3 p = c + r * position.x + vec3(0., position.y, 0.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec2 vU; uniform float uTime, uSeed; ${NOISE}
      void main() { vec2 u = vec2(vU.x * 2. - 1., vU.y); float t = uTime * 1.15 + uSeed; vec2 q = vec2(u.x * 2.1, u.y * 1.5 - t); float w = fbm(q * 1.4) - .5; u.x += w * .75 * u.y; float n = fbm(vec2(u.x * 3.4, u.y * 1.9 - t * 1.5) + w);
        float tongues = .45 + .5 * n2(vec2(u.x * 2.4 + uSeed, t * .55)), body = (1. - pow(abs(u.x) * 1.08, 2.4)) * smoothstep(0., .08, u.y); float f = body * smoothstep(0., .55, n * 1.35 + .22 - u.y / tongues * .78); f *= smoothstep(1., .72, u.y);
        vec3 c = mix(vec3(1., .16, .02), vec3(1., .5, .1), smoothstep(.1, .6, f)); c = mix(c, vec3(1., .86, .5), smoothstep(.55, 1., f)); gl_FragColor = vec4(c * f * 4.2, 1.); }` });
  const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); const o = new THREE.Group();
  for (const [dx, k] of [[0, 1], [.06, .72]]) { const s = new THREE.Mesh(g, m.clone()); s.material.uniforms.uTime = time; s.material.uniforms.uSeed.value = x + dx * 60; s.position.set(x, y, -z + dx); s.scale.set(k, k, 1); s.renderOrder = 5; s.frustumCulled = false; o.add(s); } return o;
}
// specks of dust, only where they catch the light
export function dust(size, n = 220) {
  const p = new Float32Array(n * 3), r = seeded(5); for (let i = 0; i < n; i++) { p[i * 3] = (r() - .5) * size[0]; p[i * 3 + 1] = r() * 3; p[i * 3 + 2] = -(r() - .15) * size[1] * .55; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({ uniforms: { uTime: time, uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying float vA; uniform float uTime, uPx; void main() { vec3 p = position; float s = fract(p.x * 7.1 + p.z * 3.3); p += vec3(sin(uTime * .11 + s * 40.), sin(uTime * .07 + s * 80.) * .6, cos(uTime * .09 + s * 60.)) * .4; vec4 v = modelViewMatrix * vec4(p, 1.); vA = (.35 + .65 * sin(uTime * .8 + s * 90.)) * smoothstep(.3, 1.4, -v.z); gl_PointSize = uPx * (2.2 + s * 3.) / max(.6, -v.z); gl_Position = projectionMatrix * v; }', fragmentShader: 'varying float vA; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .82, .58) * smoothstep(.5, .1, d) * vA * .42, 1.); }' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; return o;
}
