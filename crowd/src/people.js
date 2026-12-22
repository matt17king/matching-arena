// The people: one small figure, drawn thousands of times, walked and coloured on the graphics card.
import * as THREE from 'three';

const rgb = h => new THREE.Vector3((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255);
export const hex = rgb;

// Which bit of the body a vertex belongs to
const SKIN = 0, HAIR = 1, TOP = 2, LEGS = 3, LEG_L = 4, LEG_R = 5, ARM_L = 6, ARM_R = 7, CARD = 8;

function figure(fine) {
  const parts = [];
  const add = (g, part, x = 0, y = 0, z = 0) => { g = g.index ? g.toNonIndexed() : g; g.translate(x, y, z); parts.push([g, part]); };
  const n = fine ? 9 : 5;
  const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n);
  const torso = lathe(fine ? [[.15, .8], [.19, .92], [.185, 1.1], [.225, 1.34], [.15, 1.45], [.05, 1.49]] : [[.17, .8], [.22, 1.34], [.05, 1.49]]);
  torso.scale(1.1, 1, .76); add(torso, TOP);
  add(new THREE.SphereGeometry(.125, n, fine ? 7 : 4), SKIN, 0, 1.63, 0);
  const hair = new THREE.SphereGeometry(.142, n, fine ? 5 : 3, 0, Math.PI * 2, 0, Math.PI * .52); hair.rotateX(-.32); if (fine) add(hair, HAIR, 0, 1.645, -.008);
  const k = fine ? 6 : 4;
  for (const s of [-1, 1]) {
    const leg = new THREE.CylinderGeometry(.095, .07, .86, k, 1, true); add(leg, s < 0 ? LEG_L : LEG_R, s * .095, .43, 0);
    const arm = new THREE.CylinderGeometry(.062, .05, .6, k, 1, true); add(arm, s < 0 ? ARM_L : ARM_R, s * .275, 1.1, 0);
  }
  const card = new THREE.PlaneGeometry(1, 1); card.rotateX(-Math.PI / 2); add(card, CARD, 0, 2.28, 0);

  const count = parts.reduce((a, [g]) => a + g.attributes.position.count, 0);
  const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), part = new Float32Array(count);
  let o = 0;
  for (const [g, p] of parts) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); part.fill(p, o, o + g.attributes.position.count); o += g.attributes.position.count; }
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('part', new THREE.BufferAttribute(part, 1));
  return geo;
}

const POSE = /* glsl */`
  attribute float part;
  attribute vec4 iA;   // x, z, heading, height off the ground
  attribute vec4 iB;   // awake, step phase, stride, size
  attribute vec4 iC;   // kit, card up, card colour, arms up
  mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
  void pose(out vec3 p, out vec3 n) {
    p = position; n = normal;
    float swing = sin(iB.y) * iB.z;
    if (part > 7.5) { p.xz *= iC.y * 1.06; p.y -= (1. - iC.y) * 2.; }
    else if (part > 5.5) {
      float side = part < 6.5 ? 1. : -1.;
      float a = swing * .7 * side - max(iC.w, iC.y) * 2.75;
      p.y -= 1.36; p.yz = rot(a) * p.yz; p.y += 1.36; n.yz = rot(a) * n.yz;
    } else if (part > 3.5) {
      float a = swing * .75 * (part < 4.5 ? -1. : 1.);
      p.y -= .84; p.yz = rot(a) * p.yz; p.y += .84; n.yz = rot(a) * n.yz;
    }
    float s = sin(iA.z), c = cos(iA.z);
    if (part < 7.5) { p.xz = vec2(c * p.x + s * p.z, -s * p.x + c * p.z); n.xz = vec2(c * n.x + s * n.z, -s * n.x + c * n.z); }
    p *= iB.w; p.y += iA.w + abs(swing) * .05 * iB.w; p.x += iA.x; p.z += iA.y;
  }`;

const FOG = /* glsl */`
  uniform vec2 uFog;
  float fog(vec4 view) { return smoothstep(uFog.x, uFog.y, length(view.xyz)); }`;

export const shared = {
  uGround: { value: rgb(0xEDEFEC) }, uFog: { value: new THREE.Vector2(100, 400) }, uSun: { value: new THREE.Vector2(.9, .5) },
  uTint: { value: new THREE.Vector3(.7, .78, .77) }, uDark: { value: 0 }, uYou: { value: rgb(0xFF5426) }, uKit: { value: rgb(0x08786F) },
};

const bodyMat = () => new THREE.ShaderMaterial({
  uniforms: shared,
  vertexShader: POSE + FOG + /* glsl */`
    attribute vec4 iS; uniform vec3 uGround, uYou, uKit; uniform float uDark; varying vec3 vC; varying float vFog;
    // what people wear on a light ground, and on a dark one
    vec3 cloth(float r, float dark) {
      vec3 ink = vec3(.05,.12,.12), teal = vec3(.03,.52,.48), deep = vec3(.02,.33,.33), denim = vec3(.2,.32,.45), white = vec3(.97,.98,.96), aqua = vec3(.62,.87,.82), sand = vec3(.87,.78,.62);
      vec3 a = r < .32 ? ink : r < .6 ? teal : r < .78 ? deep : r < .88 ? denim : r < .93 ? aqua : white;
      vec3 b = r < .5 ? white : r < .72 ? aqua : r < .82 ? sand : r < .9 ? vec3(.8,.9,.88) : ink;
      return mix(a, b, dark);
    }
    vec3 skin(float r) { return r < .3 ? vec3(.95,.78,.66) : r < .55 ? vec3(.82,.6,.45) : r < .78 ? vec3(.58,.39,.28) : vec3(.36,.23,.17); }
    vec3 hairc(float r) { return r < .55 ? vec3(.1,.08,.08) : r < .75 ? vec3(.26,.17,.12) : r < .9 ? vec3(.55,.39,.24) : r < .96 ? vec3(.62,.3,.17) : vec3(.72,.72,.72); }
    void main() {
      vec3 p, n; pose(p, n);
      float kit = iC.x; vec3 c;
      if (part > 7.5) c = mix(vec3(.02,.47,.43), iC.z > 1.5 ? uYou : vec3(.95,.97,.94), step(.5, iC.z));
      else if (part < .5) c = skin(iS.z);
      else if (part < 1.5) c = hairc(iS.w);
      else if (part < 2.5 || part > 5.5) c = cloth(iS.x, uDark);
      else c = mix(iS.y < .6 ? vec3(.07,.12,.14) : iS.y < .85 ? vec3(.2,.3,.42) : vec3(.72,.68,.58), cloth(iS.y, 1.), uDark * .7);
      if (kit > 2.5) c = part < 7.5 ? (part > .5 && part < 1.5 ? uYou * .55 : part < .5 ? c : uYou) : c;
      else if (kit > 1.5) c = part < 7.5 ? vec3(.04,.1,.1) : c;
      else if (kit > .5) c = (part > 1.5 && part < 2.5) || (part > 5.5 && part < 7.5) ? uKit : c;
      float l = dot(normalize(n), normalize(vec3(-.55,.75,.45))) * .5 + .5;
      if (part > 7.5) l = 1.;
      vec3 sleep = uGround * (.86 + .19 * l);
      c *= .55 + .55 * l;
      vec4 v = viewMatrix * vec4(p, 1.);
      vC = mix(mix(sleep, c, iB.x), uGround, fog(v));
      gl_Position = projectionMatrix * v;
    }`,
  fragmentShader: `varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.); }`, side: THREE.DoubleSide,
});

// Flat shadows, laid on the ground along the light. The stencil stops overlapping shadows from getting darker.
const shadowOpts = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 0, stencilZPass: THREE.IncrementStencilOp, side: THREE.DoubleSide };
const shadowFrag = `uniform vec3 uTint; varying float vFog; void main() { gl_FragColor = vec4(mix(uTint, vec3(1.), vFog), 1.); }`;
const shadowMat = () => new THREE.ShaderMaterial({ ...shadowOpts, uniforms: shared, fragmentShader: shadowFrag,
  vertexShader: POSE + FOG + /* glsl */`uniform vec2 uSun; varying float vFog;
    void main() { vec3 p, n; pose(p, n); p.xz += uSun * p.y; p.y = .03; vec4 v = viewMatrix * vec4(p, 1.); vFog = fog(v); gl_Position = projectionMatrix * v; }` });

// Buildings, pitches and doors share the same light, fog and shadow
export function solid(geo, color, { shadow = true, flat = false } = {}) {
  const u = { ...shared, uColor: { value: color.clone() }, uRise: { value: 1 }, uFade: { value: 1 } };
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
    vertexShader: FOG + `uniform float uRise; varying vec3 vN; varying float vFog; void main() { vN = normal; vec4 w = modelMatrix * vec4(position, 1.); w.y *= uRise; vec4 v = viewMatrix * w; vFog = fog(v); gl_Position = projectionMatrix * v; }`,
    fragmentShader: `uniform vec3 uColor, uGround; uniform float uFade; varying vec3 vN; varying float vFog; void main() { float l = dot(vN, normalize(vec3(-.55,.75,.45))) * .5 + .5; vec3 c = uColor * ${flat ? '1.' : '(.62 + .44 * l)'}; gl_FragColor = vec4(mix(c, uGround, max(vFog, 1. - uFade)), 1.); }` }));
  if (flat) m.renderOrder = -1;
  g.add(m);
  if (shadow) { const s = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...shadowOpts, uniforms: u, fragmentShader: shadowFrag,
    vertexShader: FOG + `uniform vec2 uSun; uniform float uRise; varying float vFog; void main() { vec4 w = modelMatrix * vec4(position, 1.); w.y = max(0., w.y * uRise); w.xz += uSun * w.y; w.y = .03; vec4 v = viewMatrix * w; vFog = fog(v); gl_Position = projectionMatrix * v; }` })); s.renderOrder = 2; g.add(s); }
  g.traverse(o => { o.frustumCulled = false; });
  g.u = u; return g;
}

export function people(n) {
  const fine = figure(true), rough = figure(false);
  const attr = {};
  for (const k of ['iA', 'iB', 'iC', 'iS']) { attr[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); if (k !== 'iS') attr[k].setUsage(THREE.DynamicDrawUsage); }
  const s = attr.iS.array; for (let i = 0; i < s.length; i++) s[i] = Math.random();
  for (const g of [fine, rough]) { for (const k in attr) g.setAttribute(k, attr[k]); g.instanceCount = n; }
  const body = new THREE.Mesh(fine, bodyMat()), shade = new THREE.Mesh(rough, shadowMat());
  body.frustumCulled = shade.frustumCulled = false; shade.renderOrder = 2;
  const group = new THREE.Group(); group.add(body, shade);
  return { group, attr, count: v => { fine.instanceCount = rough.instanceCount = v; } };
}
