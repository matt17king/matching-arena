// The sculpted people. Six outfits, nine heads, two levels of detail; whoever is close to the camera is drawn with these.
import * as THREE from 'three';
import { AIR, shared } from './people.js';
export const FITS = 6, HEADS = 9, fract = v => v - Math.floor(v);
const ROW = 20;

function unpack({ index, data }) {
  const s = atob(data), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); const out = {};
  for (const k in index) { const [v, f, p, n, t, x] = index[k], pos = new Int16Array(b.buffer, p, v * 3), q = new Float32Array(v * 3); for (let i = 0; i < q.length; i++) q[i] = pos[i] / 16000; out[k] = { p: q, n: new Int8Array(b.buffer, n, v * 4), t: new Uint8Array(b.buffer, t, v * 4), x: new Uint16Array(b.buffer, x, f) }; }
  return out;
}

const BODY = /* glsl */`
  attribute vec4 nao; attribute vec4 tag;
  attribute vec4 iA, iB, iC, iD, iS; uniform float uTime, uGain; uniform vec4 uGaze;
  void bend(inout vec3 p, inout vec3 n, float a, float y) { float s = sin(a), c = cos(a); p.y -= y; p.yz = vec2(c * p.y + s * p.z, c * p.z - s * p.y); p.y += y; n.yz = vec2(c * n.y + s * n.z, c * n.z - s * n.y); }
  void pose(out vec3 p, out vec3 n) {
    p = position; n = nao.xyz; float limb = tag.y, w = tag.z / 255., go = iB.z, ph = iB.y, e = iD.w * uGain, r = iS.x * 6.283;
    float clap = abs(iD.x - 1.) < .4 ? e : 0., cheer = abs(iD.x - 2.) < .4 ? e : 0., film = abs(iD.x - 3.) < .4 ? e : 0.;
    if (limb > 2.5 && limb < 4.5) {
      float left = limb < 3.5 ? -1. : 1., th = ph + (left > 0. ? 3.1416 : 0.), up = max(max(iC.w, iC.y), cheer * (.86 + .14 * sin(uTime * 7. + r + left)));
      float sh = -sin(th) * go * .58 + clap * .75 + up * 2.72, el = .14 + go * .85 + clap * 1.05 + .12 * fract(iS.y * 7.3); if (left < 0.) { sh = mix(sh, 1.15, film); el = mix(el, 1.15, film); }
      { float a = -left * .34 * w, s = sin(a), c = cos(a); vec2 v = p.xy - vec2(-left * .178, 1.385); p.xy = vec2(c * v.x + s * v.y, c * v.y - s * v.x) + vec2(-left * .178, 1.385); n.xy = vec2(c * n.x + s * n.y, c * n.y - s * n.x); } float py = p.y; p.x -= left * .022 * w * smoothstep(1.3, 1., py) * (1. - up);
      bend(p, n, el * (1. - up) * smoothstep(1.19, 1.07, py) * w, 1.13); bend(p, n, sh * w, 1.385);
      float hand = clamp((1.4 - py) * 1.8, 0., 1.) * w; p.x += left * hand * (clap * (.2 + .07 * sin(uTime * 11. + r)) - up * .06 + go * .03);
    } else if (limb > .5 && limb < 2.5) {
      float left = limb > 1.5 ? 1. : -1., th = ph + (left > 0. ? 0. : 3.1416), hipA = -sin(th) * go * .6, knee = go * (.12 + 1.05 * max(0., -cos(th))) + cheer * .1;
      bend(p, n, -knee * smoothstep(.55, .4, position.y) * w, .47); bend(p, n, hipA * w, .86); p.x -= left * w * go * .02 * smoothstep(.8, .2, position.y);
      p.x += -left * w * .02 * (fract(iS.z * 5.1) - .3) * (1. - go) * smoothstep(.86, .1, position.y) * 1.5;
    } else if (limb > 4.5) { p.z += w * go * (-.1 + .06 * sin(ph * 2.)); p.z *= 1. + w * go * .5; p.x += w * .012 * sin(uTime * 1.1 + r); }
    // weight on one hip, a look to one side, and never quite still
    float hi = smoothstep(.3, 1.4, position.y), lean = (fract(iS.w * 13.7) - .5) * (1. - go); p.x += hi * lean * .045 + (1. - go) * .01 * hi * sin(uTime * 1.3 + r); p.z += go * hi * .1;
    float hd = smoothstep(1.47, 1.56, position.y) * step(limb, .5), lk = hd * ((fract(iS.x * 31.7) - .5) * .7 * (1. - go * .6) + .12 * sin(uTime * .5 + r)) * iB.x, nod = hd * (1. - iB.x) * .3; if (uGaze.z > .001) { float a = atan(uGaze.x - iA.x, uGaze.y - iA.y) - iA.z; a -= 6.28319 * floor(a / 6.28319 + .5); lk = mix(lk, hd * clamp(a, -1., 1.) * .85 * iB.x, uGaze.z * (1. - go)); nod += hd * iB.x * uGaze.z * (uGaze.w - .55) * .5; }
    { float s = sin(lk), c = cos(lk); p.xz = vec2(c * p.x + s * p.z, c * p.z - s * p.x); n.xz = vec2(c * n.x + s * n.z, c * n.z - s * n.x); } bend(p, n, -nod, 1.53);
    float s = sin(iA.z), c = cos(iA.z); p.xz = vec2(c * p.x + s * p.z, c * p.z - s * p.x); n.xz = vec2(c * n.x + s * n.z, c * n.z - s * n.x);
    p *= iB.w; p.y += iA.w + (abs(sin(ph)) * go * .04 + cheer * .26 * abs(sin(uTime * 5.2 + r))) * iB.w; p.x += iA.x; p.z += iA.y;
  }`;

const lookMat = head => new THREE.ShaderMaterial({ uniforms: shared, side: THREE.DoubleSide,
  vertexShader: BODY + AIR + /* glsl */`
    varying vec3 vR, vN, vW, vSleep; varying float vAo, vSunny; varying vec4 vI; flat varying vec4 vS; flat varying float vM, vF, vK;
    void main() { vec3 p, n; pose(p, n); vSleep = floorAt(iA.xy); curl(p, n, iA.xy); vec3 q = vec3(iA.x, 0., iA.y), up = vec3(0., 1., 0.); curl(q, up, iA.xy); vSunny = sunny(up); vR = position; vN = n; vW = p; vAo = nao.w; vM = tag.x; vF = tag.w; vS = iS; vK = iC.x; vI = vec4(iB.x, iB.z, iB.w, iC.w); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
  fragmentShader: AIR + /* glsl */`
    uniform vec3 uYou, uKit; uniform float uDark, uLit, uTime; varying vec3 vR, vN, vW, vSleep; varying float vAo, vSunny; varying vec4 vI; flat varying vec4 vS; flat varying float vM, vF, vK;
    bool is(float m) { return abs(vM - m) < .5; } float die(float a) { return fract(a); }
    float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5); }
    vec3 cloth(float r, float dark) {
      vec3 ink = vec3(.055,.105,.11), teal = vec3(.02,.5,.47), deep = vec3(.02,.3,.31), slate = vec3(.3,.41,.47), white = vec3(.95,.945,.92), aqua = vec3(.6,.84,.8), sand = vec3(.83,.74,.6), clay = vec3(.62,.5,.4);
      vec3 a = r < .22 ? ink : r < .44 ? teal : r < .58 ? deep : r < .68 ? slate : r < .76 ? aqua : r < .84 ? sand : r < .88 ? clay : white, b = r < .4 ? white : r < .6 ? aqua : r < .74 ? sand : r < .84 ? vec3(.72,.84,.82) : r < .92 ? teal * 1.15 : ink * 1.6; return mix(a, b, dark); }
    vec3 skin(float r) { return r < .28 ? vec3(.95,.76,.65) : r < .5 ? vec3(.85,.62,.48) : r < .72 ? vec3(.64,.43,.31) : r < .88 ? vec3(.46,.3,.215) : vec3(.33,.215,.16); }
    vec3 hairc(float r) { return r < .58 ? vec3(.085,.068,.068) : r < .76 ? vec3(.23,.145,.1) : r < .89 ? vec3(.56,.4,.24) : r < .95 ? vec3(.58,.27,.14) : vec3(.72,.71,.7); }
    float line(float d, float w) { float f = fwidth(d) + .0004; return 1. - smoothstep(w - f, w + f, abs(d)); }
    void main() {
      vec3 n = normalize(vN + 1e-5), e = normalize(cameraPosition - vW); if (!gl_FrontFacing) n = -n; float k = vK, awake = vI.x, fine = 1. - smoothstep(.0012, .005, fwidth(vR.y));
      float top = cloth(vS.x, 0.).x * 0. + vS.x, gloss = 0., soft = 0., flesh = 0.; vec3 c, T = cloth(vS.x, uDark), L = mix(vS.y < .5 ? vec3(.06,.1,.11) : vS.y < .7 ? vec3(.2,.29,.38) : vS.y < .86 ? vec3(.74,.68,.57) : vec3(.9,.9,.87), cloth(vS.y, 1.), uDark * .6); if (k > .5 && k < 1.5) T = uKit;
      if (k < -.5) { float v = fract(vS.x * 13.7); T = mix(v < .5 ? vec3(.02,.2,.2) : v < .8 ? vec3(.02,.3,.29) : vec3(.05,.12,.13), vec3(.98,.97,.93) * (.86 + .14 * v), uDark); L = T * mix(.8, .94, uDark); } bool you = k > 2.5; if (you) { T = uYou; L = uYou * .8; }
      if (is(0.)) { c = skin(vS.z); flesh = 1.; gloss = .16;
        ${head ? `vec2 f = vec2(abs(vR.x), vR.y); float front = smoothstep(.06, .085, vR.z);
        c = mix(c, c * vec3(1.06, .74, .68), front * .5 * exp(-dot((f - vec2(.05, 1.635)) / vec2(.022, .02), (f - vec2(.05, 1.635)) / vec2(.022, .02)))); c = mix(c, c * vec3(.86, .55, .52), front * .45 * smoothstep(1.15, .85, length(vec2(vR.x / .02, (vR.y - 1.6085 - f.x * .12) / .0085)))); float grin = line(vR.y - 1.6075 - vR.x * vR.x * (9. + 9. * fract(vS.x * 17.3)) * awake, .0013 + .0007 * fract(vS.y * 11.)) * smoothstep(.029, .023, f.x); c = mix(c, c * vec3(.38, .22, .22), front * grin);
        vec3 dark = vec3(.07, .055, .055); float bx = f.x - .04; c = mix(c, hairc(vS.w) * .8, front * .9 * line(f.y - 1.7175 + .16 * bx + bx * bx * 10., .003) * smoothstep(.0215, .017, abs(bx)));
        float blink = step(.985, fract(uTime * .23 + vS.x * 9.)), open = smoothstep(.45, .6, awake) * (1. - blink); vec2 q = f - vec2(.0385, 1.684);
        float eye = length(q / vec2(.0086, .0118)); float af = fwidth(eye) + .02; float shut = line(q.y + .002 - q.x * q.x * 16., .0014) * smoothstep(.0145, .012, abs(q.x));
        c = mix(c, dark, front * mix(shut, 1. - smoothstep(1. - af, 1. + af, eye), open)); float spark = 1. - smoothstep(.7, 1.1, length((vec2(vR.x < 0. ? -q.x : q.x, q.y) - vec2(-.0027, .0042)) / .003)); c += front * open * spark * .85;` : ''} }
      else if (is(1.)) { c = you ? uYou * .3 : hairc(vS.w); gloss = .3; soft = .35; }
      else if (is(2.)) { c = T; soft = .5; float d = die(vS.x * 57.3 + vS.y * 3.1), aa = fwidth(vR.x) + .001;
        if (vF > .5 && vF < 1.5) { gloss = .12; vec3 alt = mix(cloth(die(vS.y * 5.7), uDark), vec3(.95), step(.45, d)); if (you) alt = vec3(1., .93, .88); float s = d < .34 ? smoothstep(-aa, aa, sin(vR.x * 52.) * .02) : d < .52 ? smoothstep(-aa, aa, sin(vR.y * 40.) * .02) : d < .68 ? smoothstep(.045 + aa, .045 - aa, abs(vR.x * .74 + (vR.y - 1.18) * .67)) : d < .8 ? smoothstep(-aa, aa, vR.x) : 0.; c = mix(c, alt, s * .94); }
        else if (vF > 1.5 && vF < 2.5) { gloss = .5; soft = 0.; }
        else if (vF > 3.5 && vF < 4.5) { if (d < .4 && vR.z > 0.) c = mix(c, dot(c, vec3(.33)) > .5 ? vec3(.06,.12,.13) : vec3(.94), smoothstep(.052 + aa, .052 - aa, length(vec2(vR.x, vR.y - 1.24))) * step(.5, d * 2.5)); }
        else if (vF > 4.5) { if (d < .45 && !you) c = mix(c, vec3(.94, .93, .9), smoothstep(-.002, .002, sin(vR.y * 105.) * .01 - .003) * step(vR.y, 1.36)); c *= 1. - fine * .09 * (sin(vR.y * 620.) * sin(atan(vR.z, vR.x) * 90.)); soft = .8; }
        c *= 1. - fine * .05 * hash(floor(vR * 900.)); }
      else if (is(3.)) { c = vF > .5 && vF < 1.5 ? mix(T * .82, vec3(.94), step(.55, die(vS.y * 9.))) : vF > 4.5 ? mix(L, T * .7, .3) : L; if (you) c = L; soft = .35; if (vF < .5 && die(vS.w * 5.) < .5) c = mix(c, vec3(.94), line(abs(vR.z) - .012, .0035) * step(.08, abs(vR.x))); if (vF > 3.5 && vF < 4.5 && !you) { c = mix(vec3(.2,.3,.42), vec3(.45,.56,.66), die(vS.y * 3.7)) * (1. - .12 * fine * hash(floor(vR * 700.))); } }
      else if (is(4.)) { c = die(vS.z * 23.1) < .5 ? vec3(.93,.93,.91) : die(vS.z * 23.1) < .75 ? vec3(.07,.09,.1) : cloth(die(vS.z * 41.), 0.); if (you) c = vec3(.97, .95, .93); gloss = .25; }
      else if (is(5.)) { c = vec3(.92, .91, .88); gloss = .1; }
      else if (is(6.)) { c = vF < .5 ? T * .86 : vF < 1.5 ? mix(vec3(.94), T, .12) : vF < 2.5 ? vec3(.07,.1,.11) : vF < 3.5 ? mix(cloth(die(vS.x * 7.7), uDark), vec3(.02,.5,.47), step(.5, die(vS.w * 9.1)) * (1. - uDark)) : vF < 4.5 ? vec3(.08,.11,.12) : vec3(.93,.92,.9); if (you) c = uYou * .82; if (vF > 2.5 && vF < 3.5) { c = mix(c, vec3(.95), smoothstep(-.003, .003, sin(vR.y * 75.) * .012) * step(vR.y, 1.41) * .85); soft = 1.; } }
      else { c = you ? uYou : mix(cloth(die(vS.x * 7.7), uDark), vec3(.02,.5,.47), step(.5, die(vS.w * 9.1)) * (1. - uDark)); soft = .6; if (you && vR.y > 1.86) c = vec3(1., .93, .88); }
      if (k > 1.5 && k < 2.5) c = vec3(.04,.1,.1);
      float ao = vAo * vAo * .35 + vAo * .65; ao *= mix(.72, 1., smoothstep(0., .5, vR.y * vI.z));
      // sun, sky and what bounces back off the ground
      float nl = dot(n, uSunDir), face = max(dot(n, e), 0.), wrap = mix(.28, .45, flesh), key = smoothstep(-wrap, 1., nl); key *= key * (3. - 2. * key) * .35 + .65; key *= mix(.35, 1., ao); float view = max(dot(n, e), 0.), fre = pow(1. - view, 3.2), into = pow(max(dot(-e, uSunDir) * .5 + .5, 0.), 2.);
      vec3 sky = (mix(vSleep * 1.05 + .04, uAmb * 1.32, n.y * .5 + .5) + (uAmb + uKey) * .17 * face) * ao, light = sky * .86 + uKey * key * .86; light += flesh * uKey * vec3(.24, .07, .03) * smoothstep(.45, 0., abs(nl)) * ao;
      vec3 h = normalize(e + uSunDir); float spec = pow(max(dot(n, h), 0.), mix(18., 60., gloss)) * gloss * ao; vec3 rim = (uKey * .3 + uGlow * .9) * fre * into * mix(.4, 1., ao), fuzz = (c * .5 + .12) * fre * soft * (.4 + key) * ao;
      float lit = mix(uLit, 1., step(2.5, k) * .6); vec3 col = c * light * lit + (uKey * spec * .7 + fuzz * .7) * lit + rim * max(lit, .5);
      vec3 clay = vSleep * (vec3(.3, .295, .29) + uKey * .62 * key + .5 * ao * (n.y * .25 + .75) + .1 * face) * mix(.48, 1.04, ao) + rim * .6 + uKey * .05 * fre * ao;
      col = min(mix(clay, col, awake) * vSunny, vec3(1.08)); gl_FragColor = vec4(airAt(col, vW), 1.);
    }` });

// Everything that casts a shadow draws itself flat on the ground into a picture: how dark, how tall, how close to touching.
export const CAST = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide };
const castMat = new THREE.ShaderMaterial({ ...CAST, uniforms: shared, fragmentShader: 'varying float vH; void main() { gl_FragColor = vec4(1., vH, 0., 1.); }',
  vertexShader: BODY + AIR + `uniform vec2 uSun; varying float vH; void main() { vec3 p, n; pose(p, n); if (iD.z > .3) { gl_Position = vec4(2., 2., 2., 1.); return; } vH = clamp(p.y / 3., 0., 1.); p.xz += uSun * p.y * mix(1., .25, smoothstep(.002, .02, uBend)); p.y = .02 + min(.09, uBend * 4.); curl(p, n, iA.xy); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }` });

export class Figures {
  constructor(world, cast, caps) { this.world = world; this.cast = cast; this.caps = caps; this.tiers = [null, null]; this.count = [0, 0]; }
  add(tier, raw) {   // tier 0 is close up, 1 is mid distance
    const d = unpack(raw), cap = this.caps[tier], T = this.tiers[tier] = { b: [], h: [] };
    for (const kind of ['b', 'h']) for (let k = 0; k < (kind === 'b' ? FITS : HEADS); k++) {
      const m = d[kind + k], g = new THREE.InstancedBufferGeometry(), a = new Float32Array(cap * ROW), ib = new THREE.InstancedInterleavedBuffer(a, ROW, 1).setUsage(THREE.DynamicDrawUsage);
      g.setIndex(new THREE.BufferAttribute(m.x, 1)); g.setAttribute('position', new THREE.BufferAttribute(m.p, 3)); g.setAttribute('nao', new THREE.BufferAttribute(m.n, 4, true)); g.setAttribute('tag', new THREE.BufferAttribute(m.t, 4)); ['iA', 'iB', 'iC', 'iD', 'iS'].forEach((q, i) => g.setAttribute(q, new THREE.InterleavedBufferAttribute(ib, 4, i * 4)));
      const mesh = (mat, to) => { const x = new THREE.Mesh(g, mat); x.frustumCulled = false; x.visible = false; to.add(x); return x; };
      T[kind].push({ g, a, ib, n: 0, on: [mesh(kind === 'h' ? (this.hm ??= lookMat(true)) : (this.bm ??= lookMat(false)), this.world), mesh(castMat, this.cast)] });
    }
  }
  begin() { this.count = [0, 0]; for (const T of this.tiers) if (T) for (const k of ['b', 'h']) for (const o of T[k]) o.n = 0; }
  room(t) { return this.tiers[t] && this.count[t] < this.caps[t]; }
  put(t, fit, head, j, A, B, C, D, S) { this.count[t]++; const T = this.tiers[t]; for (const o of [T.b[fit], T.h[head]]) { let w = o.n++ * ROW; const a = o.a; for (const M of [A, B, C, D, S]) for (let q = 0; q < 4; q++) a[w++] = M[j + q]; } }
  end() { for (const T of this.tiers) if (T) for (const k of ['b', 'h']) for (const o of T[k]) { o.g.instanceCount = o.n; o.on[0].visible = o.on[1].visible = o.n > 0; if (o.n) { o.ib.clearUpdateRanges(); o.ib.addUpdateRange(0, o.n * ROW); o.ib.needsUpdate = true; } } }
}
