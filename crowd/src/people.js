// The people: one small figure, drawn thousands of times, walked and coloured on the graphics card.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const rgb = h => new THREE.Vector3((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255);
export const hex = rgb;

// Which bit of the body a vertex belongs to
const P = { SKIN: 0, HAIR: 1, TOP: 2, HIP: 3, LEG_L: 4, LEG_R: 5, ARM_L: 6, ARM_R: 7, CARD: 8, SHOE_L: 9, SHOE_R: 10, HAND_L: 11, HAND_R: 12, COAT: 13, SCARF: 14, PHONE: 15, HAT: 16 };
// Things only some people have. 0 to 5 are what's on their head.
const S = { ALL: -1, SHORT: 0, LONG: 1, BUN: 2, AFRO: 3, CAP: 4, BEANIE: 5, COAT: 10, SCARF: 11, PHONE: 12 };

// detail 2: close enough to see their shoes. 1: across the ground. 0: the far side of a stadium.
function figure(detail) {
  const parts = [], V2 = (x, y) => new THREE.Vector2(x, y);
  const add = (g, part, x = 0, y = 0, z = 0, sty = S.ALL) => {
    g.translate(x, y, z); g.deleteAttribute('uv'); const n = g.attributes.position.count;
    g.setAttribute('part', new THREE.BufferAttribute(new Float32Array(n).fill(part), 1)); g.setAttribute('sty', new THREE.BufferAttribute(new Float32Array(n).fill(sty), 1)); parts.push(g);
  };
  const lathe = (p, n) => new THREE.LatheGeometry(p.map(q => V2(...q)), n), ball = (r, a, b, ...o) => new THREE.SphereGeometry(r, a, b, ...o), tube = (a, b, h, k, s) => new THREE.CylinderGeometry(a, b, h, k, s, true);
  {
    const n = detail ? 7 : 5;
    const t = lathe(detail ? [[.17, .82], [.19, 1.1], [.215, 1.36], [.05, 1.51]] : [[.17, .8], [.22, 1.36], [.05, 1.5]], n); t.scale(1.1, 1, .76); add(t, P.TOP);
    add(ball(.13, n, detail ? 5 : 4), P.SKIN, 0, 1.66, 0);
    const cap = ball(.146, n, detail ? 4 : 2, 0, 6.2832, 0, 1.62); cap.rotateX(-.36); add(cap, P.HAIR, 0, 1.68, -.008);
    if (detail) { const c = lathe([[.23, .5], [.18, .95]], 7); c.scale(1.1, 1, .82); add(c, P.COAT, 0, 0, 0, S.COAT); }
  }
  const k = [3, 4, 9][detail], seg = [1, 2, 6][detail];
  for (const s of [-1, 1]) {
    add(tube(.088, .055, .84, k, seg), s < 0 ? P.LEG_L : P.LEG_R, s * .092, .46, 0);
    add(tube(.058, .04, .56, k, seg), s < 0 ? P.ARM_L : P.ARM_R, s * .262, 1.12, 0);
  }
  if (detail === 1) { const c = new THREE.PlaneGeometry(1, 1); c.rotateX(-Math.PI / 2); add(c, P.CARD); }
  const g = mergeGeometries(parts), geo = new THREE.InstancedBufferGeometry(); geo.index = g.index; for (const k in g.attributes) geo.setAttribute(k, g.attributes[k]); return geo;
}

const POSE = /* glsl */`
  attribute float part; attribute float sty;
  attribute vec4 iA;   // x, z, heading, height off the ground
  attribute vec4 iB;   // awake, step phase, stride, size
  attribute vec4 iC;   // kit, card up, card colour, arms up
  attribute vec4 iD;   // what they're doing (1 clap, 2 cheer, 3 phone), drawn close up, height of their seat, how much
  attribute vec4 iS;   // four dice, rolled once
  uniform float uTime, uGain; uniform vec3 uCard;
  bool is(float p) { return abs(part - p) < .5; }
  void turn(inout vec3 p, inout vec3 n, float a, float y) { float s = sin(a), c = cos(a); p.y -= y; p.yz = vec2(c * p.y + s * p.z, c * p.z - s * p.y); p.y += y; n.yz = vec2(c * n.y + s * n.z, c * n.z - s * n.y); }
  // Returns false for a part this person doesn't have
  bool pose(out vec3 p, out vec3 n) {
    p = position; n = normal; float go = iB.z, ph = iB.y, e = iD.w * uGain, r = iS.x * 6.283;
    float head = floor(fract(iS.w * 37.7 + iS.z * 11.3) * 6.);
    if (sty > -.5) {
      if (sty < 5.5) { if (abs(sty - head) > .5) return false; }
      else if (sty < 10.5) { if (fract(iS.y * 91.7) < .74 || go > .9) return false; }
      else if (sty < 11.5) { if (fract(iS.x * 53.3) < .72) return false; }
      else if (abs(iD.x - 3.) > .4) return false;
    }
    float clap = abs(iD.x - 1.) < .4 ? e : 0., cheer = abs(iD.x - 2.) < .4 ? e : 0., film = abs(iD.x - 3.) < .4 ? e : 0.;
    if (is(8.)) { p.xz *= uCard.yz * iC.y; vec3 q = n; turn(p, q, -uCard.x + .1 * sin(uTime * 2.2 + r * 2. + iA.x * .16), 0.); p.y += .05 * sin(uTime * 3.1 + r * 3.); p.y += 2.2 - (1. - iC.y) * 1.6; p.z += .1; }
    else if (is(6.) || is(7.) || is(11.) || is(12.) || is(15.)) {
      float left = is(6.) || is(11.) ? 1. : -1., th = ph + (left > 0. ? 3.1416 : 0.);
      float up = max(max(iC.w, iC.y), cheer * (.86 + .14 * sin(uTime * 7. + r + left)));
      float sh = -sin(th) * go * .62 + clap * .75 + up * 2.72, el = .16 + go * .75 + clap * 1.05;
      if (left < 0.) { sh = mix(sh, 1.15, film); el = mix(el, 1.15, film); }
      if (part < 14.5 && part > 12.5) el = 0.;
      float low = clamp((1.16 - p.y) * 14., 0., 1.); vec3 q = p, m = n; turn(q, m, el * (1. - up), 1.12); p = mix(p, q, low); n = mix(n, m, low);
      float hand = clamp((1.4 - position.y) * 1.8, 0., 1.);
      turn(p, n, sh, 1.38); p.x += left * hand * (clap * (.17 + .07 * sin(uTime * 11. + r)) - up * .1 + .02);
    } else if (is(4.) || is(5.) || is(9.) || is(10.)) {
      float left = is(4.) || is(9.) ? 1. : -1., th = ph + (left > 0. ? 0. : 3.1416);
      float hipA = -sin(th) * go * .62, knee = go * (.12 + 1.05 * max(0., -cos(th))) + cheer * .1;
      float low = clamp((.5 - p.y) * 12., 0., 1.); vec3 q = p, m = n; turn(q, m, -knee, .46); p = mix(p, q, low); n = mix(n, m, low); turn(p, n, hipA, .86);
    } else if (is(13.)) { float f = (.95 - p.y) * go; p.z += -f * .28 + sin(ph) * f * .1; p.xz *= 1. + f * .25; }
    // standing still is never quite still
    float idle = (1. - go) * .012 * sin(uTime * 1.3 + r); if (!is(8.)) { float hi = max(0., p.y - .5); p.x += idle * hi; p.z += go * hi * .09; if (part < .5 || is(1.) || is(16.)) p.z += .01 * sin(uTime * .9 + r * 3.); }
    float s = sin(iA.z), c = cos(iA.z);
    p.xz = vec2(c * p.x + s * p.z, c * p.z - s * p.x); n.xz = vec2(c * n.x + s * n.z, c * n.z - s * n.x);
    p *= iB.w; p.y += iA.w + (abs(sin(ph)) * go * .05 + cheer * .26 * abs(sin(uTime * 5.2 + r))) * iB.w; p.x += iA.x; p.z += iA.y; return true;
  }
  const vec4 GONE = vec4(2., 2., 2., 1.);`;

// The air everything sits in. The ground changes colour from wherever you're standing, and can curl up into a planet.
export const AIR = /* glsl */`
  uniform vec2 uFog; uniform vec3 uGround, uWas, uSky, uTop, uGlow, uSunDir, uKey, uAmb, uAir; uniform vec4 uWipe; uniform float uBend; uniform mat3 uSpin;
  float fogAt(vec3 p) { return smoothstep(uFog.x, uFog.y, distance(p, cameraPosition)); }
  vec3 floorAt(vec2 p) { return mix(uGround, uWas, smoothstep(uWipe.z - uWipe.w, uWipe.z, distance(p, uWipe.xy))); }
  vec3 skyAt(vec3 d) { float s = max(dot(d, uSunDir), 0.), w = .5 + .5 * dot(normalize(d.xz + .0001), normalize(uSunDir.xz + .0001)), t = 1. - exp(-max(d.y, 0.) * 3.6); vec3 cool = mix(uTop, vec3(dot(uSky, vec3(.33))), .3), low = mix(cool, uSky, smoothstep(.86, .995, w));
    return mix(low, uTop, t) + vec3(.16, .12, .15) * t * (1. - t) * min(1., uGlow.r) * w + uGlow * (pow(s, 6.) * .22 + pow(s, 90.) * .3) + (uGlow * .6 + .55) * smoothstep(.9972, .9984, s) * uGlow.r * .6; }
  vec3 sheen() { return mix(uGlow, vec3(1., .92, .84) * uGlow.r, .62); }
  vec3 airAt(vec3 c, vec3 p) { return mix(c, skyAt(normalize(p - cameraPosition)), fogAt(p)); }
  float sunny(vec3 n) { return mix(1., .13 + 1.05 * smoothstep(-.18, .75, dot(n, uSunDir)), smoothstep(.2, 1., uBend * 34.)); }
  // b is the spot on flat ground, p a point near it. Gives back where that lands once the ground is curled up.
  void curl(inout vec3 p, inout vec3 n, vec2 b) {
    if (uBend < .00002) return; float d = length(b) + .00001, r = 1. / uBend, t = min(d * uBend, 3.14159); vec2 u = b / d; vec3 up = vec3(u.x * sin(t), cos(t), u.y * sin(t)), er = vec3(u.x * cos(t), -sin(t), u.y * cos(t)), et = vec3(-u.y, 0., u.x), o = p - vec3(b.x, 0., b.y);
    p = up * (r + o.y) + er * dot(o.xz, u) + et * dot(o.xz, vec2(-u.y, u.x)); n = up * n.y + er * dot(n.xz, u) + et * dot(n.xz, vec2(-u.y, u.x)); p = uSpin * p; n = uSpin * n; p.y -= r;
  }`;

const v3 = (...a) => ({ value: new THREE.Vector3(...a) });
export const shared = {
  uGaze: { value: new THREE.Vector4(0, 0, 0, .5) }, uMask: { value: null }, uLens2: v3(1, 1, 1),
  uTop: v3(.7, .85, .85), uGlow: v3(0, 0, 0), uSunDir: v3(-.6, .6, -.4), uKey: v3(1.1, 1.05, 1), uAmb: v3(.5, .56, .62), uAir: v3(.2, .8, .74), uBend: { value: 0 }, uSpin: { value: new THREE.Matrix3() }, uSpace: { value: 0 }, uDust: { value: 0 },
  uGround: { value: rgb(0xEDEFEC) }, uWas: { value: rgb(0xEDEFEC) }, uSky: { value: rgb(0xEDEFEC) }, uWipe: { value: new THREE.Vector4(0, 0, 9999, 1) },
  uFog: { value: new THREE.Vector2(100, 400) }, uSun: { value: new THREE.Vector2(.9, .5) }, uTime: { value: 0 }, uGain: { value: 1 }, uLit: { value: 1 }, uCard: { value: new THREE.Vector3(0, 1.06, 1.06) },
  uTint: { value: new THREE.Vector3(.7, .78, .77) }, uDark: { value: 0 }, uYou: { value: rgb(0xFF5426) }, uKit: { value: rgb(0x08786F) },
};

const bodyMat = (close, own = {}) => new THREE.ShaderMaterial({
  uniforms: { ...shared, ...own },
  vertexShader: POSE + AIR + /* glsl */`
    uniform vec3 uYou, uKit; uniform float uDark, uLit; varying vec3 vC, vN, vW; varying float vAwake, vSunny, vTall; varying vec3 vSleep;
    // what people wear on a light ground, and on a dark one
    vec3 cloth(float r, float dark) {
      vec3 ink = vec3(.06,.13,.13), teal = vec3(.03,.54,.5), deep = vec3(.02,.35,.35), denim = vec3(.22,.35,.5), white = vec3(.98,.98,.96), aqua = vec3(.62,.88,.83), sand = vec3(.88,.79,.63);
      vec3 a = r < .3 ? ink : r < .56 ? teal : r < .72 ? deep : r < .81 ? denim : r < .87 ? aqua : r < .92 ? sand : white;
      vec3 b = r < .5 ? white : r < .72 ? aqua : r < .82 ? sand : r < .9 ? vec3(.8,.9,.88) : ink;
      return mix(a, b, dark);
    }
    vec3 skin(float r) { return r < .3 ? vec3(.96,.79,.67) : r < .55 ? vec3(.84,.62,.47) : r < .78 ? vec3(.6,.41,.3) : vec3(.38,.25,.18); }
    vec3 hairc(float r) { return r < .55 ? vec3(.1,.08,.08) : r < .75 ? vec3(.26,.17,.12) : r < .9 ? vec3(.55,.39,.24) : r < .96 ? vec3(.62,.3,.17) : vec3(.72,.72,.72); }
    void main() {
      vec3 p, n; ${close ? '' : 'if (iD.y > .5) { if (!is(8.)) { gl_Position = GONE; return; } }'} if (!pose(p, n)) { gl_Position = GONE; return; }
      bool top = is(2.) || is(6.) || is(7.) || is(13.), leg = is(3.) || is(4.) || is(5.), sleeve = (is(6.) || is(7.)) && fract(iS.y * 17.3) > .62 && position.y < 1.17;
      float kit = iC.x; vec3 c;
      if (is(8.)) c = mix(vec3(.02,.47,.43), iC.z > 1.5 ? uYou : vec3(.95,.97,.94), step(.5, iC.z)) * (.84 + .2 * fract(iS.x * 91.3 + iS.y * 7.));
      else if (is(0.) || is(11.) || is(12.) || sleeve) c = skin(iS.z);
      else if (is(1.)) c = hairc(iS.w);
      else if (top) c = cloth(iS.x, uDark);
      else if (is(14.) || is(16.)) c = mix(cloth(fract(iS.x * 7.7), uDark), vec3(.03,.54,.5), step(.5, fract(iS.w * 9.1)) * (1. - uDark));
      else if (is(9.) || is(10.)) c = fract(iS.z * 23.1) < .6 ? vec3(.96,.96,.94) : vec3(.08,.1,.1);
      else if (is(15.)) c = vec3(1.);
      else c = mix(iS.y < .55 ? vec3(.08,.13,.15) : iS.y < .82 ? vec3(.22,.33,.47) : vec3(.74,.7,.6), cloth(iS.y, 1.), uDark * .7);
      if (is(14.) && fract(position.x * 11. + position.y * 5.5) > .5) c = mix(c, vec3(.98), .8);
      bool wears = top || leg || is(14.) || is(16.);
      if (kit > 2.5) c = wears ? uYou * (leg ? .86 : 1.) : is(1.) ? uYou * .42 : c;
      else if (kit < -.5) { float v = fract(iS.x * 13.7); if (wears) c = mix(v < .5 ? vec3(.02,.2,.2) : v < .8 ? vec3(.02,.3,.29) : vec3(.05,.12,.13), vec3(.98,.97,.93) * (.86 + .14 * v), uDark) * (leg ? .9 : 1.); }
      else if (kit > 1.5) c = is(8.) ? c : vec3(.04,.1,.1);
      else if (kit > .5) c = top && !sleeve ? uKit : c;
      float lit = mix(uLit, 1., step(2.5, kit) * .6); if (is(15.)) lit = 1.;
      if (!is(8.)) c *= mix(.8, 1., smoothstep(0., 1.1, position.y));
      vSleep = floorAt(iA.xy); curl(p, n, iA.xy); vec3 q = vec3(0.), up = vec3(0., 1., 0.); q.xz = iA.xy; curl(q, up, iA.xy); vSunny = sunny(up);
      vec4 v = viewMatrix * vec4(p, 1.); vN = n; vW = p; vC = c * lit; vAwake = iB.x; vTall = position.y;
      if (is(8.) || is(15.)) vN = vec3(0.);
      gl_Position = projectionMatrix * v;
    }`,
  fragmentShader: AIR + /* glsl */`uniform float uDark; varying vec3 vC, vN, vW, vSleep; varying float vAwake, vSunny, vTall;
    void main() {
      float flatOne = step(length(vN), .1); vec3 n = normalize(vN + vec3(0., .0001, 0.)), e = normalize(cameraPosition - vW); if (!gl_FrontFacing) n = -n;
      float key = smoothstep(-.35, 1., dot(n, uSunDir)), fill = dot(n, e) * .5 + .5, edge = pow(1. - max(dot(n, e), 0.), 3.), back = pow(max(dot(-e, uSunDir) * .5 + .5, 0.), 2.);
      vec3 light = uAmb * (.62 + .5 * fill) + uKey * key * .82, halo = (uKey * .22 + uGlow * .75) * edge * back * (1. - flatOne);
      vec3 bounce = vSleep * .16 * max(0., -n.y + .4) * (1. - flatOne);
      vec3 c = vC * mix(light, vec3(1.), flatOne) + halo + bounce, z = vSleep * (.52 + .42 * key + .2 * fill) + halo * .55;
      c = mix(z, c, vAwake) * vSunny; gl_FragColor = vec4(airAt(c, vW), 1.);
    }`, side: THREE.DoubleSide,
});

// Flat shadows, laid on the ground along the light. The stencil stops overlapping shadows from getting darker.
const shadowOpts = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 0, stencilZPass: THREE.IncrementStencilOp, side: THREE.DoubleSide };
const shadowFrag = `uniform vec3 uTint; varying float vFog; void main() { gl_FragColor = vec4(mix(uTint, vec3(1.), vFog), 1.); }`;
const castMat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide, uniforms: shared, fragmentShader: 'varying float vH; void main() { gl_FragColor = vec4(1., vH, 0., 1.); }',
  vertexShader: POSE + AIR + `uniform vec2 uSun; varying float vH; void main() { vec3 p, n; if (iD.y > .5 || iD.z > .3 || !pose(p, n)) { gl_Position = GONE; return; } vH = clamp(p.y / 3., 0., 1.); p.xz += uSun * p.y * mix(1., .25, smoothstep(.002, .02, uBend)); p.y = .02 + min(.09, uBend * 4.); curl(p, n, iA.xy); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }` });
// where feet touch the floor
const feetMat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide, uniforms: shared, fragmentShader: 'varying vec2 vQ; varying float vO; void main() { gl_FragColor = vec4(0., 0., pow(max(0., 1. - length(vQ)), 1.4) * vO, 1.); }',
  vertexShader: 'attribute vec4 iA, iB, iD;' + AIR + `varying vec2 vQ; varying float vO; void main() { vQ = position.xy; vO = step(iD.z, .3) * clamp(1. - iA.w * 1.5, 0., 1.); vec3 p = vec3(iA.x + position.x * .42 * iB.w, .02 + min(.09, uBend * 4.), iA.y + position.y * .42 * iB.w), n = vec3(0., 1., 0.); curl(p, n, iA.xy); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }` });

let disc; const discGeo = () => {
  if (disc) return disc; const A = 144, Q = 150, pos = [], idx = []; for (let i = 0; i <= Q; i++) { const r = Math.pow(i / Q, 3.2) * 9000; for (let j = 0; j < A; j++) { const a = j / A * Math.PI * 2; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); if (i < Q) { const p = i * A + j, q = i * A + (j + 1) % A; idx.push(p, q, p + A, q, q + A, p + A); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return disc = g;
};
const discVert = (y = '0.') => AIR + `varying vec3 vP, vW, vN; void main() { vP = position; vec3 p = position, n = vec3(0., 1., 0.); if (uBend > .0001) { float d = length(p.xz), l = 3.14159 / uBend; if (d > l) p.xz *= l / d; vP = p; } p.y = ${y}; curl(p, n, p.xz); vW = p; vN = n; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
export function ground() {
  const m = new THREE.Mesh(discGeo(), new THREE.ShaderMaterial({ uniforms: shared, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 40,
    vertexShader: discVert(),
    fragmentShader: AIR + `uniform float uDark; varying vec3 vP, vW, vN;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
      void main() { vec3 n = normalize(vN), e = normalize(cameraPosition - vW), c = floorAt(vP.xz); float D = distance(cameraPosition, vW);
        // light falls across the ground from where the sun is, and skims off it when you look towards the sun
        float across = dot(vP.xz - cameraPosition.xz, normalize(uSunDir.xz + .0001)) / (cameraPosition.y * 1.2 + 14.); float flatly = 1. - smoothstep(.2, 1., uBend * 34.);
        c *= 1. + flatly * .1 * clamp(across, -1.1, 1.); c += sheen() * flatly * .11 * smoothstep(-.6, 1.5, across); float sk = pow(max(dot(reflect(-e, n), uSunDir), 0.), 7.); c += (sheen() * .5 + uKey * .04) * sk * flatly;
        c *= .97 + .06 * ns(vP.xz * .09) + .02 * ns(vP.xz * 1.7); 
        float day = sunny(n); c = c * day + uAir * pow(1. - max(dot(n, e), 0.), 2.2) * (1. - flatly) * day * 1.25; gl_FragColor = vec4(airAt(c, vW), 1.); }` }));
  m.frustumCulled = false; m.renderOrder = -5; return m;
}

// The shadows, laid over the ground: soft where whoever casts them is tall, crisp where their feet are
export function veil() {
  const m = new THREE.Mesh(discGeo(), new THREE.ShaderMaterial({ uniforms: shared, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor,
    vertexShader: discVert('.035 + min(.06, uBend * 2.)'), fragmentShader: AIR + `uniform sampler2D uMask; uniform vec3 uTint, uLens2; varying vec3 vP, vW, vN;
      void main() { vec2 u = gl_FragCoord.xy * uLens2.xy; float D = distance(cameraPosition, vW), m = uLens2.z / D, a = 6.283 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))), asp = uLens2.x / uLens2.y; vec2 k = vec2(asp, 1.);
        float hs = 0., hw = 0.001; for (int i = 0; i < 6; i++) { float f = float(i); vec2 o = vec2(cos(a + f * 2.4), sin(a + f * 2.4)) * sqrt((f + .5) / 6.); vec4 q = texture2D(uMask, u + o * k * max(.2 * m, 3. * uLens2.y)); hs += q.g * q.r; hw += q.r; }
        float r = max((.012 + hs / hw * .34) * m, 1.6 * uLens2.y), s = 0., c = 0., rc = max(.07 * m, 1.6 * uLens2.y); for (int i = 0; i < 14; i++) { float f = float(i); vec2 o = vec2(cos(a + f * 2.4), sin(a + f * 2.4)) * sqrt((f + .5) / 14.) * k; s += texture2D(uMask, u + o * r).r; c += texture2D(uMask, u + o * rc).b; }
        float fog = 1. - fogAt(vW); vec3 t = mix(vec3(1.), uTint, s / 14. * fog); gl_FragColor = vec4(t * (1. - .5 * c / 14. * fog), 1.); }` }));
  m.frustumCulled = false; m.renderOrder = 1; return m;
}

// Buildings, pitches and doors share the same light, fog and shadow
export function solid(geo, color, { shadow = true, flat = false } = {}) {
  const u = { ...shared, uColor: { value: color.clone() }, uRise: { value: 1 }, uFade: { value: 1 } };
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
    vertexShader: AIR + `uniform float uRise; varying vec3 vN, vW; void main() { vN = normal; vec4 w = modelMatrix * vec4(position, 1.); w.y *= uRise; vec4 v = viewMatrix * w; vW = w.xyz; gl_Position = projectionMatrix * v; }`,
    fragmentShader: AIR + `uniform vec3 uColor; uniform float uFade, uLit; varying vec3 vN, vW; void main() { float l = smoothstep(-.5, 1., dot(vN, uSunDir)); vec3 c = uColor * ${flat ? '1.' : '(uAmb * .95 + uKey * l * .6)'}; vec3 a = skyAt(normalize(vW - cameraPosition)); gl_FragColor = vec4(mix(c * uLit, a, max(fogAt(vW), 1. - uFade)), 1.); }` }));
  if (flat) m.renderOrder = -1;
  g.add(m);
  if (shadow) { const s = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...shadowOpts, uniforms: u, fragmentShader: shadowFrag,
    vertexShader: AIR + `uniform vec2 uSun; uniform float uRise; varying float vFog; void main() { vec4 w = modelMatrix * vec4(position, 1.); w.y = max(0., w.y * uRise); w.xz += uSun * w.y; w.y = .03; vec4 v = viewMatrix * w; vFog = fogAt(w.xyz); gl_Position = projectionMatrix * v; }` })); s.renderOrder = 2; g.add(s); }
  g.traverse(o => { o.frustumCulled = false; });
  g.u = u; return g;
}

const KEYS = ['iA', 'iB', 'iC', 'iD', 'iS'];
const buffers = n => Object.fromEntries(KEYS.map(k => [k, new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)]));
// dice is for looks: what someone wears and what's on their head
export function people(n, cast) {
  const all = buffers(n), far = figure(1), feet = new THREE.InstancedBufferGeometry(); feet.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); feet.setIndex([0, 1, 2, 0, 2, 3]);
  for (const k of KEYS) { if (k !== 'iS') all[k].setUsage(THREE.DynamicDrawUsage); far.setAttribute(k, all[k]); if (k !== 'iC' && k !== 'iS') feet.setAttribute(k, all[k]); }
  const s = all.iS.array; for (let i = 0; i < s.length; i++) s[i] = Math.random(); far.instanceCount = feet.instanceCount = n;
  const fit = new Uint8Array(n), head = new Uint8Array(n), f = v => v - Math.floor(v); for (let i = 0; i < n; i++) { fit[i] = f(s[i * 4 + 1] * 91.7) * 6; head[i] = f(s[i * 4 + 3] * 37.7 + s[i * 4 + 2] * 11.3) * 9; if (fit[i] === 5 && (head[i] === 8 || head[i] === 0)) head[i] = 6; }
  fit[0] = 0; head[0] = 5; s[1] = .4; s[2] = .4;   // you always wear the same thing: a hoodie and a bobble hat
  const mesh = (g, m, to) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; to.add(x); return x; };
  const body = mesh(far, bodyMat(false), new THREE.Group()); mesh(far, castMat, cast); mesh(feet, feetMat, cast);
  return { body, attr: all, fit, head };
}
// People who never leave their seat: the rest of a full stadium. gain is how excited they are.
export function seated(list) {
  const n = list.length, b = buffers(n), g = figure(0), gain = { value: 0 }; for (const k of KEYS) g.setAttribute(k, b[k]); g.instanceCount = n;
  list.forEach(([x, y, z, h], i) => { b.iA.array.set([x, z, h, y], i * 4); b.iB.array.set([1, 0, 0, .95 + Math.random() * .15], i * 4); b.iD.array.set([Math.random() < .3 ? 1 : 2, 0, y, .35 + Math.random() * .65], i * 4); b.iS.array.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); });
  const m = new THREE.Mesh(g, bodyMat(false, { uGain: gain })); m.frustumCulled = false; m.gain = gain; return m;
}
