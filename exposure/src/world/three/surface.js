// How surfaces are drawn. The light in each room was path-traced once, in Blender, and written into two textures: what comes
// from outside ("day") and everything switched on inside ("lamp"). A surface adds the two together, in whatever strength the
// hour asks for, and puts live reflections on top: the room's own panorama, corrected for where in the room the surface is.
import * as THREE from 'three';
import MATS from '../materials.json';

const BASE = '../world3d/';
const loader = new THREE.ImageBitmapLoader(); loader.setOptions({ imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
const store = new Map();
export const T = { aniso: 8, small: false };
export function tex(path, { srgb = true, repeat = true, mip = true, flip = true } = {}) { // a texture that fills itself in when its file arrives
  const k = path + srgb; if (store.has(k)) return store.get(k);
  const t = new THREE.Texture(); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = T.aniso; t.generateMipmaps = mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.flipY = false;
  t.ready = new Promise(ok => loader.load(BASE + path, im => { t.image = im; t.needsUpdate = true; ok(t); }, undefined, () => ok(null))); store.set(k, t); return t;
}
export const RELIEF = new Set(['walnut', 'oak', 'darkwood', 'greywood', 'deck', 'teak', 'travertine', 'concrete', 'paving', 'asphalt', 'stone', 'leather', 'linen', 'pile', 'rug', 'rubber', 'turf', 'grass', 'bark']);
const GLOSS = new Set(['walnut', 'oak', 'darkwood', 'greywood', 'deck', 'concrete', 'paving', 'asphalt', 'stone', 'leather']);

// one set of these per room, shared by everything in it
export const roomUniforms = () => ({ wDay: { value: null }, wLamp: { value: null }, wDayC: { value: new THREE.Color(0, 0, 0) }, wLampC: { value: new THREE.Color(0, 0, 0) }, wAt: { value: new THREE.Vector3() }, wLo: { value: new THREE.Vector3() }, wHi: { value: new THREE.Vector3() }, wReach: { value: 1 }, wRef: { value: .5 }, wBox: { value: 1 },
  wMirror: { value: null }, wMirM: { value: new THREE.Matrix4() }, wNoise: { value: tex('tex/noise.webp', { srgb: false }) }, wRain: { value: 0 }, wTime: { value: 0 } });

const V_PARS = `
uniform float wReach; varying vec3 vWp; varying vec3 vWn;
#if defined( W_MAP )
  attribute vec2 uv1; varying vec2 vLm;
#elif defined( W_VERT )
  attribute vec4 _day; attribute vec4 _lamp; varying vec3 vDayL; varying vec3 vLampL;
#endif
#ifdef W_SWAY
  uniform float wTime;
#endif
`;
const UV = THREE.ShaderChunk.uv_vertex.replace(/vec3\( (\w+_UV|MAP_UV), 1 \)/g, 'vec3( ( $1 * 2.0 - 1.0 ) * wReach, 1 )');
const V_MAIN = `
vWp = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; vWn = normalize( mat3( modelMatrix ) * objectNormal );
#if defined( W_MAP )
  vLm = uv1;
#elif defined( W_VERT )
  vDayL = _day.rgb * _day.rgb; vLampL = _lamp.rgb * _lamp.rgb;
#endif
`;
const F_PARS = `
uniform vec3 wDayC, wLampC, wAt, wLo, wHi; uniform float wRef, wBox;
#ifdef W_WET
  uniform sampler2D wNoise; uniform float wRain, wTime;
#endif
 varying vec3 vWp; varying vec3 vWn;
#if defined( W_MAP )
  uniform sampler2D wDay, wLamp; varying vec2 vLm;
#elif defined( W_VERT )
  varying vec3 vDayL; varying vec3 vLampL;
#endif
#ifdef W_MIRROR
  uniform sampler2D wMirror; uniform mat4 wMirM;
#endif
float wLum( vec3 c ) { return dot( c, vec3( .2126, .7152, .0722 ) ); }
vec3 wBoxed( vec3 r ) { // where a reflection really lands on the room's walls, seen from where the panorama was taken
  if ( wBox < .5 ) return r;
  vec3 a = ( wHi - vWp ) / r, b = ( wLo - vWp ) / r, m = max( a, b ); float d = min( min( m.x, m.y ), m.z ); return vWp + r * max( d, .0 ) - wAt;
}
`;
const ENV = THREE.ShaderChunk.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );', 'vec4 envMapColor = textureCubeUV( envMap, normalize( wBoxed( reflectVec ) ), roughness );');
const LIT = `
#if defined( W_MAP ) || defined( W_VERT )
  #ifdef W_MAP
    vec3 wA = texture2D( wDay, vLm ).rgb, wB = texture2D( wLamp, vLm ).rgb; vec3 wBaked = wA * wA * wDayC + wB * wB * wLampC;
  #else
    vec3 wBaked = vDayL * wDayC + vLampL * wLampC;
  #endif
  #if defined( USE_NORMALMAP ) && defined( USE_ENVMAP ) && defined( W_RELIEF )
    // the baked light knows nothing of the fine relief, so lean it by how the room's light changes across that relief
    float wF = wLum( getIBLIrradiance( normalize( vNormal ) * ( gl_FrontFacing ? 1. : -1. ) ) ) + .02, wG = wLum( getIBLIrradiance( geometryNormal ) ) + .02; wBaked *= clamp( mix( 1., wG / wF, 1.35 ), .45, 1.6 );
  #endif
  irradiance += wBaked;
  float wOcc = clamp( pow( wLum( wBaked ) / wRef, .75 ), .06, 1. );
#else
  float wOcc = 1.;
  #if defined( USE_ENVMAP ) && defined( RE_IndirectDiffuse )
    iblIrradiance += getIBLIrradiance( geometryNormal );
  #endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  vec3 wSpec = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * wOcc;
  #ifdef W_MIRROR
    if ( vWn.y > .9 ) { vec4 wP = wMirM * vec4( vWp, 1. ); vec2 wUv = wP.xy / wP.w; vec3 wNn = inverseTransformDirection( normal, viewMatrix ); wUv += wNn.xz * vec2( .05, .09 ); float wL = clamp( material.roughness * 11., 0., 6. ); vec4 wM = texture2D( wMirror, vec2( wUv.x, wUv.y ), wL ); wSpec = mix( wSpec, wM.rgb, wM.a * ( 1. - smoothstep( .45, .85, material.roughness ) ) ); }
  #endif
  radiance += wSpec;
  #ifdef USE_CLEARCOAT
    #ifdef W_MIRROR
      clearcoatRadiance += vWn.y > .9 ? wSpec : getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness ) * wOcc;
    #else
      clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness ) * wOcc;
    #endif
  #endif
#endif
`;
// after rain: the water lies in the low places, dark and smooth, and rings spread in it while it is still falling
const WET = `
float wPud = smoothstep( .5, .62, texture2D( wNoise, vWp.xz * .021 ).r * .62 + texture2D( wNoise, vWp.xz * .083 + .3 ).r * .38 ) * W_WET; vec2 wRip = vec2( 0. ); diffuseColor.rgb *= mix( .62, .3, wPud );
if ( wRain > 0. ) for ( int i = 0; i < 2; i++ ) { vec2 q = vWp.xz * ( 1.7 + float( i ) ), c = floor( q ), f = fract( q ) - .5; float h = fract( sin( dot( c, vec2( 127.1, 311.7 ) ) ) * 43758.5 ), t = fract( wTime * .9 + h ), d = length( f ) - t * .5; wRip += normalize( f + 1e-4 ) * sin( d * 60. ) * exp( -d * d * 260. ) * ( 1. - t ) * .22 * wRain; }
`;
export function patch(m, U, { mode = 'none', relief = false, mirror = false, glass = false, sway = 0, wet = 0 } = {}) {
  m.defines = { ...(m.defines || {}) }; if (mode === 'map') m.defines.W_MAP = ''; if (mode === 'vert') m.defines.W_VERT = ''; if (relief && !T.small) m.defines.W_RELIEF = ''; if (mirror) m.defines.W_MIRROR = ''; if (sway) m.defines.W_SWAY = sway.toFixed(3); if (wet) m.defines.W_WET = wet.toFixed(2);
  m.onBeforeCompile = s => {
    for (const k in U) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + V_PARS).replace('#include <uv_vertex>', UV).replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef W_SWAY
  { vec3 wq = ( modelMatrix * vec4( position, 1. ) ).xyz; float wh = max( 0., wq.y - .8 ), g = sin( wTime * .7 + wq.x * .18 + wq.z * .13 ) * .6 + sin( wTime * 1.9 + wq.x * .7 ) * .25; transformed.x += g * W_SWAY * wh * .12 + sin( wTime * 3.1 + wq.z * 5. + wq.y * 4. ) * W_SWAY * .035; transformed.z += cos( wTime * .9 + wq.z * .2 ) * W_SWAY * wh * .07 + cos( wTime * 2.7 + wq.x * 6. ) * W_SWAY * .03; }
#endif`).replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n' + V_MAIN);
    s.fragmentShader = s.fragmentShader.replace('#include <envmap_physical_pars_fragment>', F_PARS + ENV).replace('#include <lights_fragment_maps>', LIT);
    if (wet) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + WET).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix( roughnessFactor * .8, .06, wPud );').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize( mix( normal, nonPerturbedNormal, wPud * .94 ) + ( viewMatrix * vec4( wRip.x, 0., wRip.y, 0. ) ).xyz * wPud );');
    if (glass) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{ float wa = max( totalSpecular.r, max( totalSpecular.g, totalSpecular.b ) ); float al = clamp( diffuseColor.a + wa * ( 1. - diffuseColor.a ), 0., 1. ); outgoingLight = ( totalDiffuse * diffuseColor.a + totalSpecular ) / max( al, .001 ); diffuseColor.a = al; }\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => [mode, relief && !T.small, mirror, glass, sway, wet].join(); return m;
}
// a material by name, for one room and one way of being lit
export function surface(name, U, mode, { mirror = false, sway = 0, sided = false } = {}) {
  const img = name.startsWith('img:'), glow = name.includes('@glow'), gloss = name.includes('@gloss'), p = img ? { rough: gloss ? .2 : .55, coat: gloss ? 1 : 0, ...(glow ? { emit: '#ffffff', e: 1.6 } : {}) } : MATS[name] || {}, c = new THREE.Color(p.color || '#ffffff'); if (p.gain) c.multiplyScalar(p.gain);
  if (p.e && mode === 'none' && !img && p.color === '#000000') { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(p.emit).multiplyScalar(p.e * .42) }); m.name = name; m.userData.lamp = m.color.clone(); return m; }
  const phys = p.coat || p.sheen, m = phys ? new THREE.MeshPhysicalMaterial() : new THREE.MeshStandardMaterial(); m.name = name; m.color.copy(c); m.roughness = p.rough ?? .5; m.metalness = p.metal || 0;
  if (p.coat) { m.clearcoat = p.coat; m.clearcoatRoughness = .05; } if (p.sheen) { m.sheen = p.sheen * .55; m.sheenRoughness = .55; m.sheenColor.copy(c).lerp(new THREE.Color('#ffffff'), .35); }
  if (p.wet) m.ior = 1.75;
  if (p.e) { m.emissive.set(p.emit); m.emissiveIntensity = p.e * (glow ? .8 : .42); m.userData.glow = m.emissiveIntensity; }
  if (img) { const t = tex(`img/${name.slice(4).split('@')[0]}.webp`, { repeat: false }); m.map = t; if (glow) { m.emissiveMap = t; m.color.set('#000000'); } }
  if (p.tex) { m.map = tex(`tex/${p.tex}.webp`); if (p.n && RELIEF.has(p.tex)) { m.normalMap = tex(`tex/${p.tex}_n.webp`, { srgb: false }); m.normalScale.setScalar(p.n); } if (GLOSS.has(p.tex) && !p.flat) m.roughnessMap = tex(`tex/${p.tex}_r.webp`, { srgb: false }); }
  if (p.glass) { m.transparent = true; m.opacity = p.wire ? 1 : p.glass; m.depthWrite = false; m.side = THREE.DoubleSide; m.envMapIntensity = name === 'glass_win' ? .28 : .7; }
  if (p.ds || sided) m.side = THREE.DoubleSide;
  return patch(m, U, { mode, relief: !!m.normalMap, mirror: mirror && !p.glass, glass: !!p.glass && !p.wire, sway, wet: p.wet || 0 });
}
export { BASE, MATS };
