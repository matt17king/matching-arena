// The world in three dimensions: loads each room, draws it, and moves you about in it. The rooms are modelled and lit by
// tools/world3d and live in public/world3d. main.js still owns the words, cards, tour and menus; it asks this for the view.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { lit, glass, roomUniforms, time, flick, mirror } from './material.js';
import { NOISE as NOISE_, skyUniforms, skyDome, london, clouds, water, fire, dust } from './outside.js';
import { EXTRAS } from './extras.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), at = p => V(p[0], p[2], -p[1]);   // the rooms are built with Z up; the browser has Y up
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), soft = t => t * t * (3 - 2 * t), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), cl = THREE.MathUtils.clamp, EYE = 1.6;

export function createEngine({ host, reduced, coarse, base, onFrame, onPick, small, board }) {
  const canvas = document.createElement('canvas'); canvas.className = 'wd-3d'; canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }); if (!gl) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: false }); renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = true; renderer.info.autoReset = true; host.prepend(canvas);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.05, 6000); scene.background = new THREE.Color(0x070505);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), tl = new THREE.TextureLoader(), pmrem = new THREE.PMREMGenerator(renderer), aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const dim = pmrem.fromScene(Object.assign(new THREE.Scene(), { background: new THREE.Color(0.35, 0.3, 0.26) })).texture;

  /* ---- the picture's finish: glow round bright things, film-like tones, a little grain and a darker edge */
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: coarse ? 2 : 4 }), composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.13, 0.5, 1.6); composer.addPass(bloom);
  const last = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uE: { value: 1 }, uT: time, uFade: { value: 1 }, uFadeC: { value: new THREE.Color(0) }, toneMappingExposure: { value: 1 }, uSat: { value: 1.0 }, uCon: { value: .5 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uE, uT, uFade, uSat, uCon; uniform vec3 uFadeC; varying vec2 vUv;
      ${THREE.ShaderChunk.tonemapping_pars_fragment.replace('uniform float toneMappingExposure;', 'const float toneMappingExposure = 1.;')}
      void main() { vec2 c = vUv - .5; vec3 x = max(texture2D(tDiffuse, vUv).rgb, 0.) * uE; x *= 1. - .36 * smoothstep(.12, .62, dot(c, c) * 1.25); x = AgXToneMapping(x);
        x = pow(clamp(x, 0., 1.), vec3(1. / 2.2)); x = mix(vec3(dot(x, vec3(.2126, .7152, .0722))), x, uSat); x = clamp(x, 0., 1.); x = mix(x, x * x * (3. - 2. * x), uCon); x = mix(x, x * vec3(.985, 1., 1.03), .6); x = mix(uFadeC, x, uFade);
        float g = fract(sin(dot(gl_FragCoord.xy + fract(uT) * 61., vec2(12.9898, 78.233))) * 43758.5453); gl_FragColor = vec4(x + (g - .5) * .016, 1.); }` }); last.material.toneMapped = false; composer.addPass(last); const fin = last.uniforms;

  /* ---- loading a room */
  const rooms = new Map(), bytes = new Map(); let progress = () => {};
  const get = async (url, type, id) => { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); if (type === 'json') return r.json(); const all = +r.headers.get('content-length') || 5e6, rd = r.body.getReader(), out = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; out.push(value); n += value.length; bytes.set(id, Math.min(0.97, n / all)); progress(id, bytes.get(id)); } return new Blob(out).arrayBuffer(); };
  const shared = new Map();   // the walnut is the same walnut in every room: one copy of each texture is kept
  const share = t => { if (!t) return t; const n = t.name; if (!n || !/^(walnut|floor|marble|leather|linen|wool|rug|rubber|concrete|deck|travertine|carpet|paving|asphalt|stone)/.test(n)) return t; const k = n + t.colorSpace; if (shared.has(k)) return shared.get(k); t.keep = true; shared.set(k, t); return t; };
  // on a phone the surfaces are kept at half size: two rooms at once must fit in its memory
  const lighten = async root => { const all = new Set(); root.traverse(o => { if (o.material) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) if (o.material[k]) all.add(o.material[k]); }); const done = new Map();
    for (const t of all) { const i = t.image; if (!i || i.width <= 600) continue; if (!done.has(i)) done.set(i, createImageBitmap(i, { resizeWidth: i.width >> 1, resizeHeight: i.height >> 1, resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => i)); const s = await done.get(i); t.source = new THREE.Source(s); t.needsUpdate = true; } };
  function load(id) { if (rooms.has(id)) return rooms.get(id).ready; const R = { id, group: new THREE.Group(), u: roomUniforms(), doors: {}, tick: [], pick: [], alive: true }; rooms.set(id, R); R.group.visible = false; scene.add(R.group);
    R.ready = (async () => {
      const [meta, buf, lm] = await Promise.all([get(`${base}${id}.json`, 'json'), get(`${base}${id}.glb`, 'bin', id), tl.loadAsync(`${base}${id}.webp`)]); R.meta = meta;
      const g = await loader.parseAsync(buf, ''); if (small) await lighten(g.scene); if (!R.alive) return null; lm.flipY = false; lm.colorSpace = THREE.NoColorSpace; lm.generateMipmaps = false; lm.minFilter = THREE.LinearFilter; R.u.uLM.value = lm; R.lm = lm; dress(R, g.scene); await capture(R); bytes.set(id, 1); progress(id, 1); return R;
    })(); R.ready.catch(() => rooms.delete(id)); return R.ready; }
  function dress(R, root) {
    const { meta, u } = R, sk = (meta.out || 'london') === 'london' && !meta.open ? { ...meta.sky, hor: '#ffc896', zen: '#5f8fd6', sun: '#ffcf9a' } : meta.sky; R.sky = skyUniforms(sk, meta.skyK); if (meta.lamps != null) R.sky.uLamp = { value: meta.lamps }; u.uRange.value.fromArray(meta.range); u.uGloss.value = meta.mirror ?? 0;
    if (meta.fires?.length) { const f = meta.fires[0]; u.uFire.value.set(f[0], f[2] + 0.2, -f[1], meta.firek ?? 1.1); R.fire0 = u.uFire.value.clone(); }
    root.updateMatrixWorld(true); const seen = new Map();
    root.traverse(o => { if (!o.isMesh) return; const nm = topName(o, root), flat = !!o.geometry.attributes.uv1, m0 = o.material, key = m0.uuid + flat + (/^(screen|water|glass|board)/.test(nm) ? nm : ''); let m = seen.get(key);
      if (!m) { m = m0.clone(); for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) if (m[k]) { m[k] = share(m[k]); m[k].anisotropy = aniso; } if (m.roughnessMap !== m.metalnessMap && m.metalnessMap) m.metalnessMap = m.roughnessMap;
        if (nm.startsWith('screen')) m = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); else if (nm === 'glass') glass(m, u); else if (nm.startsWith('water')) m = water(R.sky, meta.water?.[nm] || meta.water?.water); else if (o.geometry.attributes._light || flat) { m.vertexColors = false; const mesh = /_mesh/.test(m.name); if (mesh) { m.transparent = true; m.depthWrite = false; m.alphaTest = 0; m.side = THREE.DoubleSide; } else if (m.alphaTest === 0 && m.transparent) { m.transparent = false; m.alphaTest = 0.45; m.side = THREE.DoubleSide; } const leaf = !mesh && (/leaf|leaves|frond|palm|grass_|shrub|foliage|olive/i.test(m.name) && !/lawn/.test(m.name) || (m.alphaTest > 0 && !/label/i.test(m.name))); lit(m, u, flat, leaf ? { key: 'leaf', vmove: 'vec3 wp0 = (modelMatrix * vec4(position, 1.)).xyz; float sw = sin(uTime * .9 + wp0.x * .7 + wp0.z * .9) * .6 + sin(uTime * 2.3 + wp0.y * 2.1 + wp0.x * 1.7) * .4; transformed.xz += sw * .012 * smoothstep(.2, 2.6, wp0.y) * (1. + wp0.y * .22);' } : {}); }
        if ('envMap' in m && m.isMeshStandardMaterial) m.envMap = dim; seen.set(key, m); }
      o.material = m; o.frustumCulled = !nm.startsWith('props') && nm !== 'flat'; if (nm === 'glass') o.renderOrder = 3; });
    R.mats = [...seen.values()]; R.root = root; R.group.add(root); const byName = n => root.children.find(o => o.name === n);
    for (const a of meta.anim || []) { const o = byName(a.name); if (!o) continue; o.rest = o.position.clone(); if (a.kind === 'door') { R.doors[a.name] = { o, open: 0, want: 0 }; continue; } (R.things ||= {})[a.name] = o;
      if (a.kind === 'spin') R.tick.push((t, dt) => { if (o.held) return; o.rotation.y += (o.spin ?? a.speed) * dt * (reduced ? 0 : 1); if (o.spin != null) o.spin = damp(o.spin, a.speed, 1.2, dt); });
      if (a.kind === 'swing') R.tick.push(t => { o.rotation.z = Math.sin(t * a.speed) * a.by; o.rotation.x = Math.cos(t * a.speed * 0.83) * a.by * 0.7; });
      if (a.kind === 'bob') R.tick.push(t => { o.rotation.z = Math.sin(t * 0.5 + o.rest.x) * 0.012; o.position.y = o.rest.y + Math.sin(t * 0.7 + o.rest.z) * a.by; });
      if (a.kind === 'path') { const c = new THREE.CatmullRomCurve3(a.pts.map(at), !!a.loop, 'centripetal'), L = c.getLength(), d = V(); R.tick.push(t => { const k = ((t * a.speed / L + (a.offset || 0)) % 1 + 1) % 1; c.getPointAt(k, o.position); c.getTangentAt(k, d); o.rotation.y = Math.atan2(d.x, d.z) + (a.turn || 0); }); } }
    for (const s of meta.screens || []) { const o = byName(s.name); if (!o) continue; o.screen = s; R.pick.push(o); (R.screens ||= []).push({ o, s }); o.material.map = tl.load(`../video/${s.poster}`, t => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; o.material.needsUpdate = true; }); o.material.color.setScalar(s.bright || 1.25); }
    for (const f of meta.fires || []) R.group.add(fire(f.slice(0, 3), f[3], f[4]));
    // outside
    const out = new THREE.Group(); R.out = out; const kind = meta.out || 'london'; if (kind === 'clouds') out.add(clouds(R.sky)); else if (kind !== 'none') out.add(skyDome(R.sky)); if (kind === 'london') { R.city = london(R.sky, meta.down || 150, small ? 1700 : 3400); out.add(R.city); } R.group.add(out);
    if (meta.dust !== 0 && meta.size && !reduced) { const d = dust(meta.size, small ? 90 : 220); R.dust = d; R.group.add(d); }
    EXTRAS[R.id]?.(R, { THREE, water, at, reduced, time, tl, small, byName, lit, board, noise: NOISE_ });
    if (meta.size && !meta.open) { const [w, d, h] = meta.size; R.box = [V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2)]; u.uBoxed.value = 1; }
  }
  const topName = (o, root) => { let q = o; while (q.parent && q.parent !== root) q = q.parent; return q.name; };
  function offset(R, x) { R.group.position.x = x; R.group.updateMatrixWorld(true); if (R.box) { R.u.uMin.value.copy(R.box[0]).x += x; R.u.uMax.value.copy(R.box[1]).x += x; } R.u.uProbe.value.copy(at(R.meta.probe)).x += x; if (R.fire0) R.u.uFire.value.copy(R.fire0).x += x; }
  // what the room looks like from its middle: shiny things reflect this
  async function capture(R) {
    offset(R, 0); const was = [...rooms.values()].map(r => [r, r.group.visible]); for (const [r] of was) r.group.visible = r === R; const px = R.group.position.y; const c = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cam = new THREE.CubeCamera(0.05, 6000, c); cam.position.copy(R.u.uProbe.value); scene.add(cam);
    try { await renderer.compileAsync(R.group, camera, scene); } catch {} const m = mirror.on.value; mirror.on.value = 0; if (R.dust) R.dust.visible = false; for (const [r] of was) r.group.visible = r === R; const sk = R.sky.uSkyK.value; R.sky.uSkyK.value = sk * (R.meta.skyBoost ?? 2.6); cam.update(renderer, scene); R.sky.uSkyK.value = sk; if (R.dust) R.dust.visible = true; mirror.on.value = m; scene.remove(cam);
    R.env = pmrem.fromCubemap(c.texture); c.dispose(); for (const mt of R.mats) if (mt.envMap) mt.envMap = R.env.texture; for (const [r, v] of was) r.group.visible = v;
  }
  function drop(R) { R.alive = false; rooms.delete(R.id); scene.remove(R.group); R.group.traverse(o => { o.geometry?.dispose(); }); R.mats?.forEach(m => { for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) if (m[k] && !m[k].keep) m[k].dispose(); m.dispose(); }); R.env?.dispose(); R.lm?.dispose(); R.screens?.forEach(s => { s.video?.pause(); s.video?.removeAttribute('src'); }); }
  const tidy = keep => { for (const R of [...rooms.values()]) if (R !== cur && R !== next && R.root && !keep.includes(R.id)) drop(R); };

  /* ---- the mirror: the room again, upside down under the floor, blurred by how rough the floor is */
  const mrt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 0 }), mcam = new THREE.PerspectiveCamera(), clip = new THREE.Plane(), cp = new THREE.Vector4(), qv = new THREE.Vector4(); let mirrors = !coarse;
  function reflect() {
    const h = mirror.h.value; camera.updateMatrixWorld(); const p = V().setFromMatrixPosition(camera.matrixWorld), f = V(0, 0, -1).transformDirection(camera.matrixWorld), up = V(0, 1, 0).transformDirection(camera.matrixWorld); mcam.position.set(p.x, 2 * h - p.y, p.z); const t = V(p.x + f.x, 2 * h - p.y - f.y, p.z + f.z); mcam.up.set(up.x, -up.y, up.z); mcam.lookAt(t); mcam.near = camera.near; mcam.far = camera.far; mcam.updateMatrixWorld(); mcam.projectionMatrix.copy(camera.projectionMatrix);
    mirror.mat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse);
    clip.setFromNormalAndCoplanarPoint(V(0, 1, 0), V(0, h + 0.004, 0)).applyMatrix4(mcam.matrixWorldInverse); cp.set(clip.normal.x, clip.normal.y, clip.normal.z, clip.constant); const P = mcam.projectionMatrix, e = P.elements; qv.x = (Math.sign(cp.x) + e[8]) / e[0]; qv.y = (Math.sign(cp.y) + e[9]) / e[5]; qv.z = -1; qv.w = (1 + e[10]) / e[14]; cp.multiplyScalar(2 / cp.dot(qv)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w; mcam.projectionMatrixInverse.copy(P).invert();
    mirror.on.value = 0; mirror.tex.value = null; renderer.setRenderTarget(mrt); renderer.clear(); renderer.render(scene, mcam); renderer.setRenderTarget(null); mirror.tex.value = mrt.texture; mirror.on.value = 1;
  }

  /* ---- where you are, and how you move */
  let W = 1, H = 1, px = 1, cur = null, next = null, running = false, quiet = false, scale = 1, slow = 0, frames = 0;
  const pos = V(0, EYE, 0), look = { yaw: 0, pitch: 0 }, want = { yaw: 0, pitch: 0, pos: null, fov: 1 }, home = { pos: V(), yaw: 0, pitch: 0 }, shift = { x: 0, y: 0, tx: 0, ty: 0 }, keys = new Set(), ptr = { x: 0, y: 0, sx: 0, sy: 0 }; let move = null, focused = null, back = null, zoom = 1, zoomTo = 1;
  const aim = (from, to) => { const d = to.clone().sub(from); return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) }; }, near = (a, b) => a + ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  const fovs = () => { const a = W / H, hf = Math.tan((cur?.meta.hero.fov || 74) * Math.PI / 360); return cl(2 * Math.atan(hf / Math.max(a, 0.62)) * 180 / Math.PI, 38, 74); };
  function size() { W = Math.max(2, host.clientWidth); H = Math.max(2, host.clientHeight); px = Math.min(devicePixelRatio || 1, coarse ? 1.6 : 2, Math.sqrt((coarse ? 1.6e6 : 4.2e6) / (W * H))) * scale; renderer.setPixelRatio(px); renderer.setSize(W, H, false); composer.setPixelRatio(px); composer.setSize(W, H); bloom.setSize(W * px / 2, H * px / 2); const k = coarse ? 0.3 : 0.5; mrt.setSize(Math.max(8, W * px * k | 0), Math.max(8, H * px * k | 0)); camera.aspect = W / H; }
  // keep out of the furniture and inside the walls
  function hold(p, R, r = 0.32) { const g = R.group.position.x, b = R.meta.walk || [[-R.meta.size[0] / 2 + 0.45, -R.meta.size[1] / 2 + 0.45, R.meta.size[0] / 2 - 0.45, R.meta.size[1] / 2 - 0.45]]; let x = p.x - g, y = -p.z;
    if (!b.some(q => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3])) { let best = 1e9, bx = x, by = y; for (const q of b) { const cx = cl(x, q[0], q[2]), cy = cl(y, q[1], q[3]), d = (cx - x) ** 2 + (cy - y) ** 2; if (d < best) { best = d; bx = cx; by = cy; } } x = bx; y = by; }
    for (const s of R.meta.solids || []) { const cx = cl(x, s[0], s[2]), cy = cl(y, s[1], s[3]), dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d >= r) continue; if (d > 1e-4) { x = cx + dx / d * r; y = cy + dy / d * r; } else { const e = [[x - s[0], -1, 0], [s[2] - x, 1, 0], [y - s[1], 0, -1], [s[3] - y, 0, 1]].sort((a, c) => a[0] - c[0])[0]; x += e[1] * (e[0] + r); y += e[2] * (e[0] + r); } }
    p.x = x + g; p.z = -y; return p; }
  const eyeH = () => cur?.meta.eye || EYE;
  // a move: from here to there along a curve, looking where you are told. Everything the camera does by itself is one of these
  function glide({ pts, to, dur, via, done, fade, easeBy = ease }) { const c = new THREE.CatmullRomCurve3([pos.clone(), ...pts], false, 'centripetal', 0.5), y0 = look.yaw, p0 = look.pitch, y1 = near(y0, to.yaw), v = via && { yaw: near(y0, via.yaw), pitch: via.pitch, at: via.at }; if (v) to = { ...to, yaw: near(v.yaw, to.yaw) }; const yEnd = v ? to.yaw : y1;
    return new Promise(res => { move?.res(); move = { t: 0, dur: reduced ? 0.001 : dur, res, step(k) { const e = easeBy(k); c.getPointAt(Math.min(1, e), pos); if (v) { if (k < v.at) { const q = soft(cl(k / v.at, 0, 1)); look.yaw = y0 + (v.yaw - y0) * q; look.pitch = p0 + (v.pitch - p0) * q; } else { const q = soft((k - v.at) / (1 - v.at)); look.yaw = v.yaw + (yEnd - v.yaw) * q; look.pitch = v.pitch + (to.pitch - v.pitch) * q; } } else { const q = easeBy(k); look.yaw = y0 + (yEnd - y0) * q; look.pitch = p0 + (to.pitch - p0) * q; } want.yaw = look.yaw; want.pitch = look.pitch; fade?.(k); done?.(k); } }; if (move.dur < 0.01) { move.step(1); const m = move; move = null; m.res(); } }); }
  const hero = R => { const e = at(R.meta.hero.eye), l = at(R.meta.hero.look); if (W / H < 0.8 && R.meta.hero.phone) { e.copy(at(R.meta.hero.phone.eye)); l.copy(at(R.meta.hero.phone.look)); } e.x += R.group.position.x; l.x += R.group.position.x; return { e, ...aim(e, l) }; };
  const only = (...rs) => { for (const R of rooms.values()) R.group.visible = rs.includes(R); }, expose = R => (fin.uE.value = R.meta.exposure ?? 1);
  function enter(R) { cur = R; only(R); mirror.h.value = R.meta.mirrorZ || 0; scene.fog = null; expose(R); bloom.strength = R.meta.bloom ?? 0.13; films(R); }
  function films(R) { for (const S of rooms.values()) for (const s of S.screens || []) { if (S === R && !reduced && !quiet) { if (!s.video && s.s.video) { const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.src = `../video/${s.s.video}`; s.video = v; v.addEventListener('playing', () => { const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; s.o.material.map = t; s.o.material.needsUpdate = true; }, { once: true }); } s.video?.play().catch(() => {}); } else s.video?.pause(); } }
  async function first(id) { const R = await load(id); enter(R); const h = hero(R); pos.copy(h.e); look.yaw = want.yaw = h.yaw; look.pitch = want.pitch = h.pitch; size(); running = true; fin.uFade.value = 0; loop(); }
  function reveal() { const h = hero(cur), b = V(Math.sin(h.yaw), 0, Math.cos(h.yaw)); fin.uFadeC.value.set(0.035, 0.012, 0.012); if (reduced) { fin.uFade.value = 1; return Promise.resolve(); } pos.copy(h.e).addScaledVector(b, -0.0).add(V(0, 0.28, 0)); hold(pos, cur); pos.y = h.e.y + 0.28; look.yaw = h.yaw + 0.3; look.pitch = h.pitch - 0.05; return glide({ pts: [h.e], to: h, dur: 3.4, easeBy: t => 1 - (1 - t) ** 3, fade: k => (fin.uFade.value = Math.min(1, k * 2.2)) }); }
  let going = 0;
  async function show(id, dir) { const my = ++going; focused = back = null; if (cur) cur.held = null; want.go = null; shift.tx = shift.ty = 0; zoomTo = 1; const from = cur, was = rooms.get(id)?.env, wait = load(id); const dn = dir > 0 ? 'doorR' : 'doorL', dt = dir > 0 ? 'doorL' : 'doorR';
    if (!was && !reduced) { await Promise.race([wait, new Promise(r => setTimeout(r, 2500))]); }   // a neighbour that is nearly here is worth waiting for
    if (my !== going) return; const R = rooms.get(id)?.env ? await wait : null;
    if (R && dir && from.doors[dn] && R.doors[dt] && !reduced) {   // through the door
      next = R; const gx = from.group.position.x + dir * (from.meta.size[0] / 2 + R.meta.size[0] / 2 + 0.32); offset(R, gx); only(from, R); const dy = -from.meta.doorY, dx = from.group.position.x + dir * from.meta.size[0] / 2, h = hero(R), e = eyeH(); const a = V(dx - dir * 1.5, e, dy), b = V(dx + dir * 1.3, e, dy), start = hold(pos.clone(), from), dist = start.distanceTo(a) + 2.8 + b.distanceTo(h.e); from.doors[dn].want = R.doors[dt].want = 1; const E0 = fin.uE.value, E1 = R.meta.exposure ?? 1; let sw = false;
      const way = hold(start.clone().lerp(a, 0.5), from, 0.5); way.y = e; await glide({ pts: [way, a, b, h.e], to: h, via: { yaw: -dir * Math.PI / 2, pitch: -0.02, at: 0.42 }, dur: cl(1.6 + dist * 0.27, 3, 5.2), easeBy: t => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2), done: () => { const f = cl((pos.x - dx) * dir * 0.5 + 0.5, 0, 1); fin.uE.value = E0 + (E1 - E0) * f; if (!sw && f > 0.5) { sw = true; cur = R; films(R); } } });
      if (my === going) { from.doors[dn].want = R.doors[dt].want = 0; next = null; setTimeout(() => { if (cur === R && !next && my === going) enter(R); }, 900); } return; }
    // anywhere else: the light goes, and comes up again there
    const white = /jet/.test(id) || from.id === 'jet', col = white ? [0.93, 0.86, 0.79] : [0.035, 0.012, 0.012]; fin.uFadeC.value.set(...col); const f = V(-Math.sin(look.yaw), 0, -Math.cos(look.yaw)); const p1 = hold(pos.clone().addScaledVector(f, 0.7), from); p1.y = pos.y;
    if (fin.uFade.value > 0) await glide({ pts: [p1], to: { yaw: look.yaw, pitch: look.pitch }, dur: 0.75, easeBy: t => t * t, fade: k => (fin.uFade.value = 1 - k) }); if (my !== going) return; const T = await wait; if (my !== going || !T) return; offset(T, 0); enter(T); fin.uFade.value = 0; await reveal(); }

  const spotOf = (R, label) => { const a = R.meta.anchors[label]; if (!a) return null; const p = at(a.p); if (a.move && R.things?.[a.move]) { const o = R.things[a.move]; p.copy(o.localToWorld(at(a.local))); return p; } p.x += R.group.position.x; return p; };
  function focus(label) { const R = cur, a = R?.meta.anchors[label]; if (!a) return; if (!back) back = { pos: pos.clone(), yaw: look.yaw, pitch: look.pitch }; const p = spotOf(R, label); let e; if (a.from) { e = at(a.from); e.x += R.group.position.x; } else { const d = pos.clone().sub(p); d.y = 0; e = p.clone().add(d.setLength(Math.min(d.length(), 2.2))); hold(e, R); e.y = eyeH(); }
    const tall = W < 821; if (tall) e.lerp(p, -0.18); focused = { label, p }; shift.tx = tall ? 0 : 0.17; shift.ty = tall ? 0.2 : 0; zoomTo = 1; const d = pos.distanceTo(e); glide({ pts: [e], to: aim(e, p), dur: cl(0.9 + d * 0.16, 1, 2.1) }); R.held = a.turns ? R.things?.[a.turns] : null; }
  function release() { if (!focused) return; focused = null; if (cur) cur.held = null; shift.tx = shift.ty = 0; const b = back; back = null; if (b && !next) { const e = b.pos.clone(); glide({ pts: [e], to: b, dur: cl(0.8 + pos.distanceTo(e) * 0.14, 0.9, 1.8) }); } }
  // walk to a spot on the floor
  const ray = new THREE.Raycaster(), nd = new THREE.Vector2(); function cast(x, y) { nd.set(x / W * 2 - 1, 1 - y / H * 2); camera.updateMatrixWorld(); ray.setFromCamera(nd, camera); return ray; }
  function pickAt(x, y) { if (!cur) return null; const h = cast(x, y).intersectObjects(cur.pick, false)[0]; if (!h || h.distance > 200) return null; return { screen: h.object.screen, board: h.object.board, uv: h.uv }; }
  function nearThing(x, y, labels) { let best = null, bd = 60; for (const l of labels) { const q = project(l); if (!q) continue; const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = l; } } return best; }
  function tap(x, y) { if (move || focused || next) return; const o = pickAt(x, y); if (o) return onPick(o); const r = cast(x, y).ray, h = cur.meta.floorZ || 0; if (r.direction.y > -0.03) return; const t = (h - r.origin.y) / r.direction.y, p = r.at(Math.min(t, 9), V()); hold(p, cur); p.y = eyeH(); const d = pos.distanceTo(p); if (d < 0.4) return; const to = aim(pos, V(p.x, pos.y, p.z)); glide({ pts: [p], to: { yaw: d > 1.2 ? near(look.yaw, look.yaw + (near(look.yaw, to.yaw) - look.yaw) * 0.6) : look.yaw, pitch: look.pitch * 0.5 - 0.04 }, dur: cl(0.6 + d * 0.3, 0.8, 2.8) }); }
  function drag(dx, dy) { if (cur?.held) { const o = cur.held; o.rotation.y += dx * 0.009; o.spin = cl(dx * 0.4, -7, 7); return; } if (next) return; if (move && !focused) { move.res(); move = null; } const k = camera.fov / H * Math.PI / 180 * (coarse ? 1.5 : 1.25); want.yaw += dx * k; want.pitch = cl(want.pitch + dy * k, -1.1, 0.9); if (focused) { const y = near(aim(pos, focused.p).yaw, want.yaw), c = aim(pos, focused.p).yaw; want.yaw = cl(y, c - 0.35, c + 0.35); } }
  const wheel = d => { if (focused) { zoomTo = cl(zoomTo * Math.exp(d * 0.001), 0.55, 1.15); return; } if (move || next || !cur) return; const f = V(-Math.sin(look.yaw), 0, -Math.cos(look.yaw)); (want.go ||= V()).addScaledVector(f, -d * 0.0035); };
  const pinch = k => { zoomTo = cl(zoomTo / k, 0.5, 1.2); };

  const tmp = V(); function project(label) { const p = cur && spotOf(cur, label); if (!p) return null; tmp.copy(p).applyMatrix4(camera.matrixWorldInverse); if (tmp.z > -0.15) return null; const far = -tmp.z; tmp.applyMatrix4(camera.projectionMatrix); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H, far]; }

  /* ---- each frame */
  let lastT = 0; const clock = () => performance.now() / 1000;
  function frame(dt) {
    time.value += reduced ? 0 : dt; const t = time.value; flick.value = reduced ? 1 : 1 + 0.16 * Math.sin(t * 9.1) * Math.sin(t * 4.3 + 1) + 0.12 * Math.sin(t * 14.7 + Math.sin(t * 3.1) * 2) + 0.08 * Math.sin(t * 23.3);
    if (move) { move.t += dt; const k = Math.min(1, move.t / move.dur), m = move; m.step(k); if (k >= 1 && move === m) { move = null; m.res(); } }
    else if (cur) { const v = V(), s = Math.sin(look.yaw), c = Math.cos(look.yaw), f = +keys.has('w') - +keys.has('s'), r = +keys.has('d') - +keys.has('a'); if ((f || r) && !focused) { v.set(-s * f + c * r, 0, -c * f - s * r).normalize().multiplyScalar(2.3 * dt); (want.go ||= V()).add(v); } if (want.go) { const g = want.go.clone().multiplyScalar(1 - Math.exp(-7 * dt)); want.go.sub(g); pos.add(g); hold(pos, cur); if (want.go.length() < 0.002) want.go = null; } if (!focused) pos.y = damp(pos.y, eyeH(), 2.5, dt); look.yaw = damp(look.yaw, want.yaw, 10, dt); look.pitch = damp(look.pitch, want.pitch, 10, dt); }
    ptr.sx = damp(ptr.sx, ptr.x, 2.2, dt); ptr.sy = damp(ptr.sy, ptr.y, 2.2, dt); shift.x = damp(shift.x, shift.tx, 3.2, dt); shift.y = damp(shift.y, shift.ty, 3.2, dt); zoom = damp(zoom, zoomTo, 5, dt);
    const sway = reduced ? 0 : 1; camera.position.copy(pos); camera.position.y += Math.sin(t * 0.62) * 0.006 * sway; camera.rotation.set(look.pitch + (Math.sin(t * 0.41) * 0.0018 - ptr.sy * 0.022) * sway, look.yaw + (Math.sin(t * 0.33) * 0.0024 - ptr.sx * 0.036) * sway, 0, 'YXZ'); camera.fov = fovs() * zoom; camera.aspect = W / H;
    if (Math.abs(shift.x) + Math.abs(shift.y) > 0.002) camera.setViewOffset(W, H, shift.x * W, shift.y * H, W, H); else if (camera.view) camera.clearViewOffset(); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    for (const R of rooms.values()) { if (!R.group.visible || !R.root) continue; for (const f of R.tick) f(t, dt); for (const d of Object.values(R.doors)) { d.open = damp(d.open, d.want, 3.4, dt); d.o.position.z = d.o.rest.z - d.open * 1.34; } if (R.dust) R.dust.material.uniforms.uPx.value = H * px * 0.0035 * 1.6; if (R.city) R.out.position.set(0, 0, 0); }
    const rm = next && Math.abs(pos.x - next.group.position.x) < next.meta.size[0] / 2 ? next : cur; if (mirrors && (rm?.meta.mirror || rm?.meta.water)) reflect(); else mirror.on.value = 0;
    composer.render(dt); onFrame?.(project, { moving: !!move, focused: focused?.label });
  }
  function loop() { requestAnimationFrame(loop); const n = clock(), dt = Math.min(0.05, n - lastT), real = n - lastT; if (document.hidden || quiet || !cur) { lastT = n; return; } lastT = n; frame(dt);
    // if the machine is struggling, draw a little less until it isn't
    if (real < 0.5 && !window.__still) { slow = slow * 0.94 + real * 0.06; if (++frames > 70 && slow > 0.027) { frames = 0; if (scale > 0.62) { scale *= 0.84; size(); } else if (mirrors) mirrors = false; } } }
  return { canvas, load, first, reveal, show, focus, release, tap, drag, wheel, pinch, project, pickAt, nearThing, size, prefetch: load, tidy, keys, ptr, onProgress: f => (progress = f), quiet: q => { quiet = q; films(q ? null : cur); }, get room() { return cur; }, get busy() { return !!(move || next); },
    test: { frame: (n = 1, dt = 0.016) => { for (let i = 0; i < n; i++) frame(dt); }, info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, tex: renderer.info.memory.textures, scale, px, slow }), place: (e, l) => { move?.res(); move = null; pos.copy(at(e)); pos.x += cur.group.position.x; const q = aim(at(e), at(l)); Object.assign(look, q); Object.assign(want, q); fin.uFade.value = 1; }, mirrors: v => (mirrors = v), scene, fin, renderer } };
}
