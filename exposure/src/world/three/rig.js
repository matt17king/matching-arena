// The camera: a slow, weighty orbit round the room, a glide to anything you open, and a pair of feet to walk about with.
import * as THREE from 'three';
const { clamp, degToRad: rad } = THREE.MathUtils, V = () => new THREE.Vector3();
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export function createRig(camera, reduced) {
  const s = { cfg: null, az: 0, el: 0, d: 1, azT: 0, elT: 0, dT: 1, az0: 0, el0: 0, d0: 10, at: V(), px: 0, py: 0, pxS: 0, pyS: 0, held: false, idle: 0, t: 0, intro: 1, focus: null, f: 0, walk: false, w: 0, pos: V(), yaw: 0, pitch: 0, vel: V(), keys: new Set(), to: null, bob: 0 };
  const eye = V(), at = V(), fe = V(), fa = V(), we = V(), wa = V(), tmp = V(); let aspect = 1;
  const fovFor = (fov) => { const want = rad(aspect < 1 ? 41 : 52), v = rad(fov); return aspect >= 1.35 ? fov : clamp(THREE.MathUtils.radToDeg(Math.max(v, 2 * Math.atan(Math.tan(want / 2) / aspect))), fov, 74); };
  const rig = {
    s,
    room(meta, { arrive = 1 } = {}) {
      const c = meta.cam; s.cfg = c; s.meta = meta; s.at.fromArray(aspect < 1 && c.phone?.at ? c.phone.at : c.at); const o = V().fromArray(c.eye).sub(V().fromArray(c.at)); s.d0 = o.length(); s.az0 = Math.atan2(o.x, o.z); s.el0 = Math.asin(o.y / s.d0); s.az = s.azT = 0; s.el = s.elT = s.el0; s.d = s.dT = aspect < 1 ? Math.min(c.dist[1], c.phone?.d || 1) : 1; s.focus = null; s.f = 0; s.idle = 0; s.t = 0; s.intro = reduced ? 1 : 1 - arrive; s.walk = false; s.w = 0; s.to = null; s.keys.clear(); s.vel.set(0, 0, 0);
      const w = meta.walk; if (w) { s.pos.set(w.start[0], (w.y || 0) + 1.62, -w.start[1]); s.yaw = Math.atan2(-(w.look[0] - w.start[0]), w.look[1] - w.start[1]); s.pitch = -.05; }
    },
    size(a) { aspect = a; },
    drag(dx, dy, w) { s.idle = 0; const k = Math.PI / w * (aspect < 1 ? 1.1 : .75); if (s.walk) { s.yaw += dx * k * 1.2; s.pitch = clamp(s.pitch + dy * k * 1.2, -1.2, 1.1); s.to = s.to && s.to.look ? null : s.to; return; } if (s.focus) { s.focus.az = clamp((s.focus.az || 0) - dx * k * .6, -.5, .5); s.focus.el = clamp((s.focus.el || 0) + dy * k * .4, -.25, .3); return; } s.azT -= dx * k; s.elT += dy * k; const c = s.cfg; s.azT = clamp(s.azT, rad(c.az[0]), rad(c.az[1])); s.elT = clamp(s.elT, rad(c.el[0]), rad(c.el[1])); },
    zoom(f) { s.idle = 0; if (s.walk) return; s.dT = clamp(s.dT * f, s.cfg.dist[0], s.cfg.dist[1]); },
    point(x, y) { s.px = x; s.py = y; },
    look(a) { if (!a) { s.focus = null; return; } const e = V(), t = V().fromArray(a.look || a.at); if (a.eye) e.fromArray(a.eye); else { e.copy(eye).sub(t); e.y = Math.max(e.y, .3); e.setLength(clamp(e.length() * .42, 1.6, 9)).add(t); } s.focus = { eye: e, at: t, az: 0, el: 0 }; },
    walk(on) { if (!s.meta.walk) return; s.walk = on; s.focus = null; s.to = null; s.keys.clear(); s.idle = 0; },
    goto(p) { s.to = { p: p.clone() }; },
    free(x, z, r = .3) { const w = s.meta.walk, X = x, Y = -z; const [x0, y0, x1, y1] = w.in || [0, 0, w.size[0], w.size[1]]; if (X < x0 + r + .1 || Y < y0 + r + .1 || X > x1 - r - .1 || Y > y1 - r - .1) return false; return !w.block.some(b => X > b[0] - r && X < b[2] + r && Y > b[1] - r && Y < b[3] + r); },
    update(dt) {
      s.t += dt; s.idle += dt; const c = s.cfg; if (!c) return; if (s.intro < 1) s.intro = Math.min(1, s.intro + dt / 2.6); const k = 1 - (1 - s.intro) ** 4;
      s.az = damp(s.az, s.azT, 5, dt); s.el = damp(s.el, s.elT, 5, dt); s.d = damp(s.d, s.dT, 5, dt); s.pxS = damp(s.pxS, s.px, 2.2, dt); s.pyS = damp(s.pyS, s.py, 2.2, dt);
      const drift = reduced ? 0 : 1, az = s.az0 + s.az + (Math.sin(s.t * .13) * .022 + s.pxS * .035) * drift + (1 - k) * .2, el = s.el + (Math.sin(s.t * .1 + 1) * .009 - s.pyS * .022) * drift + (1 - k) * .1, d = s.d0 * s.d * (1 + (1 - k) * .16);
      eye.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d).add(s.at); at.copy(s.at); const h = s.meta.keep; if (h) { eye.x = clamp(eye.x, h[0], h[3]); eye.y = clamp(eye.y, h[1], h[4]); eye.z = clamp(eye.z, h[2], h[5]); }
      // to a thing, and back
      if (s.focus) { const g = s.focus; tmp.copy(g.eye).sub(g.at); const L = tmp.length(), a = Math.atan2(tmp.x, tmp.z) + g.az + (Math.sin(s.t * .2) * .03 + s.pxS * .05) * drift, e = Math.asin(tmp.y / L) + g.el + Math.sin(s.t * .16) * .012 * drift; tmp.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(L).add(g.at); if (s.f < .01) { fe.copy(tmp); fa.copy(g.at); } else { const q = 1 - Math.exp(-3 * dt); fe.lerp(tmp, reduced ? 1 : q); fa.lerp(g.at, reduced ? 1 : q); } }
      s.f = reduced ? (s.focus ? 1 : 0) : clamp(s.f + (s.focus ? dt / 1.25 : -dt / 1.1), 0, 1); s.w = reduced ? (s.walk ? 1 : 0) : clamp(s.w + (s.walk ? dt / 1.7 : -dt / 1.5), 0, 1); const E = x => x * x * x * (x * (6 * x - 15) + 10);
      if (s.w > 0) {
        const f = (s.keys.has('f') ? 1 : 0) - (s.keys.has('b') ? 1 : 0), r = (s.keys.has('r') ? 1 : 0) - (s.keys.has('l') ? 1 : 0); s.yaw += ((s.keys.has('tl') ? 1 : 0) - (s.keys.has('tr') ? 1 : 0)) * dt * 1.7; const sp = s.keys.has('run') ? 4.2 : 2.3; let vx = 0, vz = 0;
        if (f || r) { s.to = null; const n = Math.hypot(f, r), sy = Math.sin(s.yaw), cy = Math.cos(s.yaw); vx = (-sy * f + cy * r) / n * sp; vz = (-cy * f - sy * r) / n * sp; }
        else if (s.to) { const dx = s.to.p.x - s.pos.x, dz = s.to.p.z - s.pos.z, L = Math.hypot(dx, dz); if (L < .12) s.to = null; else { const v = Math.min(2.6, L * 2.6 + .3); vx = dx / L * v; vz = dz / L * v; } }
        s.vel.x = damp(s.vel.x, vx, 8, dt); s.vel.z = damp(s.vel.z, vz, 8, dt); const nx = s.pos.x + s.vel.x * dt, nz = s.pos.z + s.vel.z * dt; let ok = false; if (rig.free(nx, s.pos.z)) { s.pos.x = nx; ok = true; } if (rig.free(s.pos.x, nz)) { s.pos.z = nz; ok = true; } if (!ok) s.to = null;
        const v = Math.hypot(s.vel.x, s.vel.z); s.bob += v * dt * 4.4; we.copy(s.pos); if (!reduced) we.y += Math.sin(s.bob) * .014 * Math.min(1, v); wa.set(-Math.sin(s.yaw) * Math.cos(s.pitch), Math.sin(s.pitch), -Math.cos(s.yaw) * Math.cos(s.pitch)).multiplyScalar(3).add(we);
      }
      const a = E(s.w), b = E(s.f); eye.lerp(we, s.w ? a : 0); at.lerp(wa, s.w ? a : 0); if (s.f) { eye.lerp(fe, b); at.lerp(fa, b); }
      camera.position.copy(eye); camera.lookAt(at); const fov = THREE.MathUtils.lerp(THREE.MathUtils.lerp(fovFor(c.fov), aspect < 1 ? 74 : 62, a), aspect < 1 ? 58 : 38, b); if (Math.abs(fov - camera.fov) > .01) { camera.fov = fov; camera.updateProjectionMatrix(); }
      s.dist = eye.distanceTo(at);
    },
  };
  return rig;
}
