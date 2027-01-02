// How things are lit. The light in every room was worked out beforehand (tools/world3d/bake.py) and is stored either as a
// picture of the light on the big flat surfaces, or on the points of everything else. This adds it back to three.js's own
// materials, with reflections of the room itself: a captured view, bent to fit the room's walls, and a true mirror for floors.
import * as THREE from 'three';

export const time = { value: 0 }, flick = { value: 1 };
export const mirror = { tex: { value: null }, mat: { value: new THREE.Matrix4() }, on: { value: 0 }, h: { value: 0 } };
export const blank = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255]), 1, 1); blank.needsUpdate = true;

export const roomUniforms = () => ({ uLM: { value: blank }, uRange: { value: new THREE.Vector2(14, 14) }, uProbe: { value: new THREE.Vector3() }, uMin: { value: new THREE.Vector3(-1e4, -1e4, -1e4) }, uMax: { value: new THREE.Vector3(1e4, 1e4, 1e4) }, uBoxed: { value: 0 },
  uFire: { value: new THREE.Vector4(0, 0, 0, 0) }, uGloss: { value: 0 }, uOn: { value: 1 } });

const HEAD = `
varying vec3 vWP; uniform sampler2D uLM; uniform vec2 uRange; uniform vec3 uProbe, uMin, uMax; uniform float uBoxed, uGloss, uOn, uTime, uFlick; uniform vec4 uFire;
uniform sampler2D uMirT; uniform mat4 uMirM; uniform float uMirOn, uMirH;
`;
// reflections as if the captured view were painted on the room's walls, not infinitely far away
const boxed = s => s.replace('vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );',
  `if (uBoxed > .5) { vec3 a = (uMax - vWP) / reflectVec, b = (uMin - vWP) / reflectVec, m = max(a, b); float d = min(min(m.x, m.y), m.z); reflectVec = vWP + reflectVec * max(d, .001) - uProbe; }
   vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );`);
const maps = (flat, shine) => `
  vec3 bk = ${flat ? 'texture2D(uLM, vLuv).rgb' : 'vLit'}; bk = bk * bk * bk * uRange.${flat ? 'x' : 'y'} * uOn;
  { vec3 fd = vWP - uFire.xyz; float fk = uFire.w / (1. + dot(fd, fd) * 1.1); bk *= 1. + (uFlick - 1.) * fk; }
  irradiance += bk * PI; float bl = dot(bk, vec3(.3, .59, .11)), so = clamp(sqrt(bl * 1.8) + .42, 0., 1.);
  #ifdef USE_ENVMAP
    vec3 rad = getIBLRadiance(geometryViewDir, geometryNormal, material.roughness) * so;
    ${shine ? `if (uMirOn * uGloss > .001 && abs(vWP.y - uMirH) < .014) {
      vec3 wn = inverseTransformDirection(geometryNormal, viewMatrix); vec4 q = uMirM * vec4(vWP.x, uMirH, vWP.z, 1.); vec2 u = q.xy / q.w + wn.xz * vec2(.045, .06); float l = 1.2 + material.roughness * 7.; vec2 e = exp2(l) * .62 / vec2(textureSize(uMirT, 0));
      vec3 r = (textureLod(uMirT, u + e * vec2(.9, .3), l).rgb + textureLod(uMirT, u + e * vec2(-.3, .9), l).rgb + textureLod(uMirT, u + e * vec2(-.9, -.3), l).rgb + textureLod(uMirT, u + e * vec2(.3, -.9), l).rgb + textureLod(uMirT, u, l * .7).rgb) * .2;
      rad = mix(rad, min(r, vec3(9.)), uMirOn * clamp(uGloss, 0., 1.)); }` : ''}
    { vec3 rw = inverseTransformDirection(reflect(-geometryViewDir, geometryNormal), viewMatrix);   // polished metal picks up the lamp that is aimed at it, which a view from the middle of the room cannot show
      rad += bk * metalnessFactor * (1. - .5 * material.roughness) * (.35 + 2.2 * smoothstep(.25, .95, rw.y) + 1.1 * smoothstep(.72, .96, abs(rw.x)) * smoothstep(-.6, .2, rw.y)); }
    ${shine ? '' : 'rad *= smoothstep(0., .14, abs(dot(geometryNormal, geometryViewDir)));   // the hair-thin sides of things would sparkle'}
    radiance += rad;
    #ifdef USE_CLEARCOAT
      clearcoatRadiance += getIBLRadiance(geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness) * so;
    #endif
  #endif
`;
export function lit(m, u, flat, extra = {}) {
  const shine = flat && (m.roughness < 0.62 || m.roughnessMap);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, { uTime: time, uFlick: flick, uMirT: mirror.tex, uMirM: mirror.mat, uMirOn: mirror.on, uMirH: mirror.h }, extra.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; uniform float uTime; ${flat ? 'attribute vec2 uv1; varying vec2 vLuv;' : 'attribute vec3 _light; varying vec3 vLit;'}\n${extra.vhead || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${extra.vmove || ''}`).replace('#include <project_vertex>', `#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz; ${flat ? 'vLuv = uv1;' : 'vLit = _light;'}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}${flat ? 'varying vec2 vLuv;' : 'varying vec3 vLit;'}\n${extra.fhead || ''}`)
      .replace('#include <envmap_physical_pars_fragment>', boxed(THREE.ShaderChunk.envmap_physical_pars_fragment)).replace('#include <lights_fragment_maps>', maps(flat, shine))
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = clamp(gl_FragColor.rgb, 0., 7.);');   // one freak bright pixel would bloom into a square
    if (extra.color) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n${extra.color}`);
  };
  m.customProgramCacheKey = () => `lit${+flat}${+!!shine}${extra.key || ''}`; return m;
}
// glass: nothing but what it reflects, and a breath of colour
export function glass(m, u) {
  const tint = m.opacity; m.transparent = true; m.depthWrite = false; m.premultipliedAlpha = true; m.roughness = Math.max(0.03, m.roughness); m.metalness = 0; m.side = THREE.DoubleSide;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, { uTime: time, uFlick: flick, uTint: { value: tint } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD.replace(/uniform sampler2D uMirT.*\n/, '')}uniform float uTint;`).replace('#include <envmap_physical_pars_fragment>', boxed(THREE.ShaderChunk.envmap_physical_pars_fragment))
      .replace('#include <opaque_fragment>', 'vec3 sp = min(reflectedLight.indirectSpecular * .7, vec3(.9)); gl_FragColor = vec4(sp * .75 + diffuseColor.rgb * uTint * .04, clamp(uTint * .35 + max(sp.r, max(sp.g, sp.b)) * .12, 0., .9));').replace('#include <premultiplied_alpha_fragment>', '');
  };
  m.customProgramCacheKey = () => 'glass'; return m;
}
