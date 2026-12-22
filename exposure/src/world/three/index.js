// The virtual world, drawn live. This owns the canvas: it loads a room when it is needed, lights it for the hour, moves the
// camera, and tells main.js where each marker should sit on the screen. main.js keeps the words, the cards and the menus.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { surface, patch, roomUniforms, tex, T, BASE } from './surface.js';
import { createPost } from './post.js';
import { createRig } from './rig.js';
import * as O from './outside.js';
import { LIFE, screen, video } from './life.js';

export const hourFor = O.hourFor;
const gltf = new GLTFLoader(); gltf.setMeshoptDecoder(MeshoptDecoder);
export async function createWorld({ canvas, coarse, reduced, hourOf, pixel, rain }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false }); const gl = renderer.getContext(); if (!renderer.capabilities.isWebGL2) throw new Error('no webgl2');
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('no float targets');
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.info.autoReset = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  T.aniso = Math.min(coarse ? 4 : 12, renderer.capabilities.getMaxAnisotropy()); T.small = coarse;
  const camera = new THREE.PerspectiveCamera(45, 1, .05, 3000), rig = createRig(camera, reduced), post = createPost(renderer, { samples: coarse ? 2 : 4, levels: coarse ? 4 : 6, lens: true }), pmrem = new THREE.PMREMGenerator(renderer), rooms = new Map(), A = O.air();
  let cur = null, W = 1, H = 1, dpr = 1, live = false, time = 0, last = 0, fade = 1, onframe = () => {}, focusD = 6, lensT = 0, dim = 0, dimT = 0, paused = false, slow = 0, scale = 1, still = null;
  const mirrorRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 0 });

  // ---------- light: the panoramas for the two layers, added together and prepared for every roughness
  const mixQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, uniforms: { a: { value: null }, b: { value: null }, ac: { value: new THREE.Color() }, bc: { value: new THREE.Color() } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4( position.xy, 0., 1. ); }', fragmentShader: 'varying vec2 v; uniform sampler2D a, b; uniform vec3 ac, bc; void main() { vec3 p = texture2D( a, vec2( v.x, 1. - v.y ) ).rgb, q = texture2D( b, vec2( v.x, 1. - v.y ) ).rgb; gl_FragColor = vec4( p * p * ac + q * q * bc, 1. ); }' })), mixS = new THREE.Scene(); mixQ.frustumCulled = false; mixS.add(mixQ); const flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  function light(r) { // set a room to the hour it should be showing
    const h = r.hour(), me = r.meta, L = me.light, U = r.U, day = h.day, lamp = h.lamp, x = me.exposure || 1.22;
    U.wDayC.value.copy(day).multiplyScalar((L.day || 0) * Math.PI); U.wLampC.value.copy(lamp).multiplyScalar((L.lamp || 0) * Math.PI); O.setAir(r.A, h, me.air?.dir || [-.75, -.5]);
    const dc = day.clone().multiplyScalar(me.probe.day || 0), lc = lamp.clone().multiplyScalar(me.probe.lamp || 0); const rt = new THREE.WebGLRenderTarget(768, 384, { type: THREE.HalfFloatType, wrapS: THREE.RepeatWrapping, depthBuffer: false }); rt.texture.mapping = THREE.EquirectangularReflectionMapping;
    const u = mixQ.material.uniforms; u.a.value = r.env.day || r.env.lamp; u.b.value = r.env.lamp || r.env.day; u.ac.value.copy(dc); u.bc.value.copy(lc); if (!r.env.day) u.ac.value.set(0, 0, 0); if (!r.env.lamp) u.bc.value.set(0, 0, 0); renderer.setRenderTarget(rt); renderer.render(mixS, flatCam); renderer.setRenderTarget(null);
    r.pm?.dispose(); r.pm = pmrem.fromEquirectangular(rt.texture); rt.dispose(); r.scene.environment = r.pm.texture;
    const lum = c => c.r * .2126 + c.g * .7152 + c.b * .0722, m = r.mean; U.wRef.value = Math.max(.02, (lum(U.wDayC.value) * m.day + lum(U.wLampC.value) * m.lamp) * .8); r.exposure = x * (h.expose || 1);
    if (r.sun) { r.sun.intensity = me.sun.e * lum(day); } r.onlight?.(h); wet(r);
  }
  // rain falls only where there is open sky. Piccadilly always has a little of it
  const OPEN = { rooftop: [44, 24, 44, -1], yacht: [50, 26, 50, -5], piccadilly: [52, 30, 52, 0] };
  function wet(r) { const o = OPEN[r.id]; if (!o || reduced) return; const k = Math.max(r.id === 'piccadilly' ? .3 : 0, Math.min(1, rain?.() || 0)); r.U.wRain.value = k; if (!k && !r.rain) return; if (!r.rain) { r.rain = O.rain(coarse ? 400 : 1100, o.slice(0, 3), o[3]); r.rain.frustumCulled = false; r.scene.add(r.rain); } r.rain.visible = k > 0; r.rain.material.uniforms.k.value = k * .9; }
  const meanOf = async t => { const im = (await t.ready)?.image; if (!im) return .2; const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; let s = 0; for (let i = 0; i < d.length; i += 4) { const v = (d[i] * .2126 + d[i + 1] * .7152 + d[i + 2] * .0722) / 255; s += v * v; } return s / 256; };

  // ---------- a room: its shape, its light, its surfaces, and whatever lives in it
  async function build(def) {
    const id = def.id, [g, meta] = await Promise.all([gltf.loadAsync(`${BASE}${id}.glb`), fetch(`${BASE}${id}.json`).then(r => r.json())]), U = roomUniforms(), scene = new THREE.Scene(), RA = O.air(); RA.aTime = A.aTime; U.wTime = A.aTime;
    const r = { id, def, meta, U, scene, A: RA, parts: {}, env: {}, mean: { day: 0, lamp: 0 }, picks: [], used: performance.now(), textures: [] }; U.wReach.value = g.asset?.extras?.uv || g.parser.json.asset.extras?.uv || 1;
    const wait = []; for (const k of ['day', 'lamp']) if (meta.light[k]) {
      if (meta.map !== false) { const t = tex(`${id}.${k}.webp`, { srgb: false, repeat: false, mip: !coarse }); U[k === 'day' ? 'wDay' : 'wLamp'].value = t; r.textures.push(t); wait.push(meanOf(t).then(v => (r.mean[k] = v))); } if (meta.probe[k]) { const e = tex(`${id}.${k}.env.webp`, { srgb: false, mip: false }); r.env[k] = e; r.textures.push(e); wait.push(e.ready); }
    } if (!U.wDay.value) U.wDay.value = U.wLamp.value; if (!U.wLamp.value) U.wLamp.value = U.wDay.value;
    const P = meta.probe; U.wAt.value.fromArray(P.at); U.wLo.value.fromArray(P.lo); U.wHi.value.fromArray(P.hi); U.wBox.value = P.open ? 0 : 1;
    const mirrors = new Set(coarse ? [] : meta.mirror || []), sway = meta.sway || {}, mats = new Map(); r.mirrored = [];
    g.scene.updateMatrixWorld(true); const nodes = []; g.scene.traverse(o => { if (o.isMesh) nodes.push(o); });
    for (const o of nodes) { let n = o; while (n && !n.name.includes('static') && !Object.keys(meta.dyn).some(k => clean(n.name).startsWith(clean(k)))) n = n.parent; const full = clean(n?.name || ''), isStatic = full.startsWith('static'), dynName = isStatic ? null : Object.keys(meta.dyn).sort((a, b) => b.length - a.length).find(k => full.startsWith(clean(k))), mode = /none/.test(full.replace(clean(dynName || 'static'), '')) ? 'none' : o.geometry.attributes._day || o.geometry.attributes._lamp ? 'vert' : o.geometry.attributes.uv1 ? 'map' : 'none', ge = o.geometry;
      if (mode === 'vert') { if (!ge.attributes._day) ge.setAttribute('_day', ge.attributes._lamp); if (!ge.attributes._lamp) ge.setAttribute('_lamp', ge.attributes._day); }
      const name = o.material.name, key = [name, mode, dynName && meta.sided?.includes(dynName)].join(); if (!mats.has(key)) mats.set(key, surface(name, U, mode, { mirror: mirrors.has(name) && mode === 'map', sway: sway[name] || 0, sided: meta.sided?.includes(dynName) })); o.material = mats.get(key); o.castShadow = !!meta.sun?.live && !o.material.transparent; o.receiveShadow = !!meta.sun?.live && mode !== 'none'; if (o.material.transparent) o.renderOrder = 2; if (mirrors.has(name) && mode === 'map') r.mirrored.push(o);
      if (dynName) (r.parts[dynName] ||= []).push(o); }
    // anything that moves hangs from its own pivot
    for (const k of Object.keys(r.parts)) { const piv = new THREE.Group(); piv.name = k; piv.position.fromArray(meta.dyn[k]); piv.userData.home = piv.position.clone(); scene.add(piv); for (const o of r.parts[k]) piv.attach(o); r.parts[k] = piv; }
    if (meta.metal) for (const m of mats.values()) if (m.metalness > .6) m.envMapIntensity = meta.metal;
    scene.add(g.scene); r.mats = mats;
    for (const m of meta.models || []) { const slot = new THREE.Group(); slot.position.fromArray(m.at); slot.rotation.y = m.rot || 0; scene.add(slot); r.parts[m.id || m.file] = slot; wait.push(gltf.loadAsync(`../models/${m.file}`).then(x => { const o = x.scene; o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), s = m.h / (b.max.y - b.min.y), c = b.getCenter(new THREE.Vector3()), w = new THREE.Group(); o.position.sub(m.spin ? c : new THREE.Vector3(c.x, b.min.y, c.z)); w.add(o); w.scale.setScalar(s); if (m.spin) w.position.y = m.h / 2; o.traverse(q => { if (!q.isMesh) return; q.material = q.material.clone(); q.material.envMapIntensity = m.env || 1; patch(q.material, U, { mode: 'none' }); undoReach(q.geometry, U.wReach.value); q.material.needsUpdate = true; }); slot.add(w); slot.userData.model = w; }).catch(() => {})); }
    if (meta.sun?.live) { const s = r.sun = new THREE.DirectionalLight(meta.sun.color, meta.sun.e), q = meta.sun, d = new THREE.Vector3().fromArray(q.dir), c = new THREE.Vector3().fromArray(q.at || meta.cam.at); s.position.copy(c).addScaledVector(d, -(q.far || 60) * .5); s.target.position.copy(c); s.castShadow = true; s.shadow.mapSize.setScalar(coarse ? 2048 : 4096); Object.assign(s.shadow.camera, { left: -q.reach, right: q.reach, top: q.reach, bottom: -q.reach, near: 1, far: q.far || 60 }); s.shadow.bias = -.0004; s.shadow.normalBias = .02; s.shadow.radius = 2.2; scene.add(s, s.target); }
    r.hour = () => { const H_ = hourOf?.(def); const base = H_ && meta.hours !== false ? H_ : O.mixHours(meta.hour || 'day', meta.hour || 'day', 0); return base; };
    for (const m of mats.values()) for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap']) if (m[k]?.ready) wait.push(m[k].ready);   // a room is only shown once its surfaces are all here
    await Promise.all(wait);
    const ctx = { THREE, scene, meta, parts: r.parts, A: RA, U, O, coarse, reduced, renderer, r, def, camera, mats, tv: (q, o) => makeScreen(r, q, o) };
    if (meta.outside !== 'none') { if (meta.outside !== 'jet') scene.add(O.sky(RA)); if (!meta.outside) scene.add(O.london(RA, meta.high)); }
    r.tick = LIFE[id]?.(ctx) || (() => {}); light(r);
    scene.updateMatrixWorld(true); camera.updateProjectionMatrix(); try { await renderer.compileAsync(scene, camera); } catch { /* compiled on first sight instead */ }
    return r;
  }
  const clean = s => s.replace(/[^a-z0-9]/gi, '').toLowerCase();
  // the site's own models keep ordinary texture coordinates, so give them the form the rooms' surfaces expect
  function undoReach(ge, k) { if (ge.userData.reached) return; ge.userData.reached = 1; for (const n of ['uv']) { const a = ge.attributes[n]; if (!a) continue; const b = new Float32Array(a.count * 2); for (let i = 0; i < a.count; i++) { b[i * 2] = (a.getX(i) / k + 1) / 2; b[i * 2 + 1] = (a.getY(i) / k + 1) / 2; } ge.setAttribute(n, new THREE.BufferAttribute(b, 2)); } }
  function makeScreen(r, q, { src = '../video/tv.mp4', poster = '../video/tv.jpg', bright = 1.15, name = 'tv' } = {}) {
    const v = video(src, poster), m = screen(q, v.still, { bright }); r.scene.add(m); (r.videos ||= []).push(v); r.picks.push({ o: m, name }); v.mesh = m; v.v.addEventListener('playing', () => { m.material.map = v.t; m.material.needsUpdate = true; }); return { mesh: m, v, tick() {} };
  }
  const need = def => { if (!rooms.has(def.id)) rooms.set(def.id, build(def).catch(e => { rooms.delete(def.id); throw e; })); return rooms.get(def.id); };
  async function thin() { const keep = coarse ? 2 : 4, all = []; for (const [id, p] of rooms) { const r = await Promise.race([p, null]); if (r) all.push(r); } all.sort((a, b) => b.used - a.used).slice(keep).forEach(r => { if (r === cur) return; rooms.delete(r.id); r.scene.traverse(o => { o.geometry?.dispose?.(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); }); r.textures.forEach(t => t.dispose()); r.pm?.dispose(); r.sun?.shadow.map?.dispose(); (r.videos || []).forEach(v => { v.v.pause(); v.v.removeAttribute('src'); v.t.dispose(); }); }); }

  // ---------- a polished floor shows the room upside down: the room is drawn once more from below it, small, and blurred by how rough the floor is
  const mc = new THREE.PerspectiveCamera(), plane = new THREE.Plane(), N = new THREE.Vector3(0, 1, 0), v4 = new THREE.Vector4(), qv = new THREE.Vector4(), black = new THREE.Color(0);
  function mirror(r) {
    const y = r.meta.mirrorY || 0; if (camera.position.y <= y + .01) return; const cw = camera.matrixWorld, p = new THREE.Vector3().setFromMatrixPosition(cw), e = p.clone(); e.y = 2 * y - p.y; const look = new THREE.Vector3(0, 0, -1).transformDirection(cw).add(p); look.y = 2 * y - look.y; mc.position.copy(e); mc.up.set(0, 1, 0).transformDirection(cw); mc.up.y *= -1; mc.up.negate(); mc.up.set(0, 1, 0).applyMatrix4(new THREE.Matrix4().extractRotation(cw)).reflect(N); mc.lookAt(look); mc.near = camera.near; mc.far = camera.far; mc.updateMatrixWorld(); mc.projectionMatrix.copy(camera.projectionMatrix);
    r.U.wMirM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
    plane.setFromNormalAndCoplanarPoint(N, new THREE.Vector3(0, y, 0)).applyMatrix4(mc.matrixWorldInverse); v4.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const pm = mc.projectionMatrix; qv.x = (Math.sign(v4.x) + pm.elements[8]) / pm.elements[0]; qv.y = (Math.sign(v4.y) + pm.elements[9]) / pm.elements[5]; qv.z = -1; qv.w = (1 + pm.elements[10]) / pm.elements[14]; v4.multiplyScalar(2 / v4.dot(qv)); pm.elements[2] = v4.x; pm.elements[6] = v4.y; pm.elements[10] = v4.z + 1; pm.elements[14] = v4.w; mc.projectionMatrixInverse.copy(pm).invert();
    r.U.wMirror.value = null; r.mirrored.forEach(o => (o.visible = false)); renderer.setRenderTarget(mirrorRT); renderer.setClearColor(black, 0); renderer.clear(); renderer.render(r.scene, mc); r.mirrored.forEach(o => (o.visible = true)); r.U.wMirror.value = mirrorRT.texture;
  }
  function size() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; if (W < 2 || H < 2) return; dpr = pixel || Math.min(devicePixelRatio || 1, coarse ? 1.75 : 2) * scale; const cap = Math.sqrt((coarse ? 2.6e6 : 6.4e6) / (W * H)); dpr = Math.min(dpr, cap); renderer.setPixelRatio(1); const w = Math.round(W * dpr), h = Math.round(H * dpr); renderer.setSize(w, h, false); post.size(w, h); mirrorRT.setSize(w >> 1, h >> 1); camera.aspect = W / H; rig.size(W / H); camera.updateProjectionMatrix();
  }
  function draw(dt) {
    const r = cur; if (!r) return; time += dt; A.aTime.value = time; rig.update(dt); r.tick(time, dt); if (r.rain) r.rain.material.uniforms.time.value = time; for (const m of r.meta.models || []) if (m.spin && !reduced) r.parts[m.id || m.file].rotation.y = (m.rot || 0) + time * m.spin; camera.updateMatrixWorld(); renderer.info.reset();
    if (r.sun) { r.frames = (r.frames || 0) + 1; renderer.shadowMap.needsUpdate = r.frames < 4 || (!coarse && r.meta.sun.moving && r.frames % 2 === 0); }
    if (r.mirrored.length) mirror(r); renderer.setClearColor(black, 1); renderer.setRenderTarget(post.main); renderer.clear(); renderer.render(r.scene, camera);
    if (fade < 1) fade = Math.min(1, fade + dt / (reduced ? .01 : 1.25)); const u = post.u, foc = rig.s.f; focusD += (rig.s.dist - focusD) * Math.min(1, dt * 5); lensT = foc * (rig.s.focus || foc > .01 ? 1 : 0) * Math.min(1, 9 / Math.max(1, focusD)) ; dim += (dimT - dim) * Math.min(1, dt * 4); u.fade.value = fade; u.time.value = time % 100; u.exposure.value = r.exposure; u.focus.value = focusD; u.lens.value = lensT * .85; u.near.value = camera.near; u.far.value = camera.far; u.dim.value = dim; u.amt.value = r.meta.bloom || .05; u.contrast.value = r.meta.contrast || 1.12; u.sat.value = r.meta.sat || 1.04; u.warm.value = r.meta.warm ?? .5; post.finish(null); onframe();
  }
  // ---------- the clock. If frames come slowly for a while the picture is drawn a little smaller, never the other way about mid-look
  function loop(t) { if (!live) return; requestAnimationFrame(loop); if (paused || document.hidden) { last = t; return; } const dt = Math.min(.05, (t - last) / 1000 || .016); const raw = t - last; last = t; draw(dt); if (raw > 26 && raw < 400) slow++; else slow = Math.max(0, slow - 1); if (slow > 50 && scale > .5 && !pixel) { slow = 0; scale *= .82; size(); } }
  const P3 = new THREE.Vector3(), ray = new THREE.Raycaster();
  return {
    rig, renderer, A, get room() { return cur; }, camera, load: need, size, set onframe(f) { onframe = f; }, relight() { if (cur) light(cur); },
    async show(def, dir = 1, first = false) {
      const r = await need(def); r.used = performance.now(); if (cur && !first) { post.keep(); fade = 0; post.u.dir.value = dir; } (cur?.videos || []).forEach(v => v.v.pause()); cur = r; r.frames = 0; light(r); rig.room(r.meta, { arrive: first ? 1 : .55 }); focusD = 8; dimT = 0; if (!live) { live = true; size(); requestAnimationFrame(t => { last = t; requestAnimationFrame(loop); }); } thin(); return r;
    },
    play(on) { (cur?.videos || []).forEach(v => { if (on && !reduced) { if (!v.v.getAttribute('src')) v.v.src = v.v.dataset.src; v.v.play().catch(() => {}); } else v.v.pause(); }); },
    project(a) { P3.fromArray(a); const d = P3.distanceTo(camera.position); P3.project(camera); return { x: (P3.x + 1) / 2 * W, y: (1 - P3.y) / 2 * H, ok: P3.z < 1 && P3.z > -1, d }; },
    pick(x, y) { if (!cur) return null; ray.setFromCamera(new THREE.Vector2(x / W * 2 - 1, 1 - y / H * 2), camera); const h = ray.intersectObjects(cur.picks.map(p => p.o), false)[0]; if (h) { const p = cur.picks.find(q => q.o === h.object); return { ...p, name: typeof p.name === 'function' ? p.name(h.uv) : p.name, uv: h.uv }; } return null; },
    floor(x, y) { ray.setFromCamera(new THREE.Vector2(x / W * 2 - 1, 1 - y / H * 2), camera); const o = ray.ray, fy = cur.meta.walk?.y || 0; if (o.direction.y > -.02) return null; const t = (fy - o.origin.y) / o.direction.y; const p = o.origin.clone().addScaledVector(o.direction, t); return t < 30 && rig.free(p.x, p.z) ? p : null; },
    focus(i) { const a = i == null ? null : cur?.meta.anchors[i]; rig.look(a); }, focusOn(a) { rig.look(a); }, dim(v) { dimT = v; }, pause(v) { paused = v; }, step(dt, n = 1) { for (let i = 0; i < n; i++) draw(dt); }, stop() { live = false; }, O,
  };
}
