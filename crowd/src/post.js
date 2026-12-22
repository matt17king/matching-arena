// The camera's glass: shallow focus, glow, a little grain. Everything on screen goes through this once.
import * as THREE from 'three';
import { shared } from './people.js';
const V = 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export class Lens {
  constructor(gl) {
    this.gl = gl; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.quad);
    const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    this.a = rt({ depthBuffer: true, stencilBuffer: true, samples: matchMedia('(pointer: coarse)').matches ? 2 : 4 }); this.a.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedInt248Type); this.a.depthTexture.format = THREE.DepthStencilFormat;
    this.half = rt(); this.mask = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); shared.uMask.value = this.mask.texture; this.b = [rt(), rt(), rt(), rt()];
    const m = (fragmentShader, u) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader, uniforms: u, depthTest: false, depthWrite: false });
    const t = v => ({ value: v });
    this.soft = m(`uniform sampler2D t; uniform vec2 px; varying vec2 vU; void main() { vec3 c = vec3(0.); float w = 0.; for (int i = 0; i < 22; i++) { float f = float(i), r = sqrt((f + .5) / 22.), a = f * 2.39996; c += min(texture2D(t, vU + vec2(cos(a), sin(a)) * r * px).rgb, vec3(2.2)); w += 1.; } gl_FragColor = vec4(c / w, 1.); }`, { t: t(null), px: t(new THREE.Vector2()) });
    this.bright = m('uniform sampler2D t; uniform float cut; varying vec2 vU; void main() { vec3 c = texture2D(t, vU).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(min(c * smoothstep(cut, cut + .5, l), vec3(3.)), 1.); }', { t: t(null), cut: t(1) });
    this.blur = m('uniform sampler2D t; uniform vec2 px; varying vec2 vU; void main() { vec3 c = texture2D(t, vU).rgb * .2; for (int i = 1; i < 7; i++) { float f = float(i), w = .16 * exp(-f * f * .07); c += (texture2D(t, vU + px * f).rgb + texture2D(t, vU - px * f).rgb) * w * .72; } gl_FragColor = vec4(c, 1.); }', { t: t(null), px: t(new THREE.Vector2()) });
    this.out = m(`uniform sampler2D t, s, b1, b2, d; uniform vec4 lens; uniform vec2 nf; uniform float glow, time, dip, night; varying vec2 vU;
      float far(vec2 u) { float z = texture2D(d, u).r * 2. - 1.; return 2. * nf.x * nf.y / (nf.y + nf.x - z * (nf.y - nf.x)); }
      void main() { float z = far(vU), c = clamp(abs(1. - lens.x / z) * lens.y - lens.z, 0., 1.) * lens.w; vec3 k = mix(texture2D(t, vU).rgb, texture2D(s, vU).rgb, smoothstep(0., 1., c));
        k += (texture2D(b1, vU).rgb * .55 + texture2D(b2, vU).rgb * .75) * glow; vec2 q = vU - .5; k *= 1. - dot(q, q) * mix(.16, .55, night);
        k = mix(k, k * k * (3. - 2. * min(k, vec3(1.))), .16); float g = fract(sin(dot(gl_FragCoord.xy + fract(time) * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5; k += g * mix(.018, .03, night); float m = max(k.r, max(k.g, k.b)); if (m > .8) k *= (.8 + .2 * (1. - exp(-(m - .8) / .32))) / m; gl_FragColor = vec4(k * (1. - dip), 1.); }`,
      { t: t(this.a.texture), s: t(this.half.texture), b1: t(this.b[0].texture), b2: t(this.b[2].texture), d: t(this.a.depthTexture), lens: t(new THREE.Vector4(60, 1, .2, 1)), nf: t(new THREE.Vector2(1, 100)), glow: t(1), time: t(0), dip: t(0), night: t(0) });
    this.dip = 0; this.simple = false;
  }
  size(w, h) { w = Math.max(4, w | 0); h = Math.max(4, h | 0); this.w = w; this.h = h; this.a.setSize(w, h); const s = (r, k) => r.setSize(Math.max(2, w / k | 0), Math.max(2, h / k | 0)); s(this.half, 2); s(this.mask, h > 1100 ? 2 : 1.34); s(this.b[0], 5); s(this.b[1], 5); s(this.b[2], 16); s(this.b[3], 16); }
  pass(mat, to) { this.quad.material = mat; this.gl.setRenderTarget(to); this.gl.render(this.sc, this.cam); }
  draw(world, cam, cast) {
    const { gl, b } = this; shared.uLens2.value.set(1 / this.w, 1 / this.h, .5 / Math.tan(cam.fov * Math.PI / 360)); gl.setRenderTarget(this.mask); gl.clear(); gl.render(cast, cam); gl.setRenderTarget(this.a); gl.clear(); gl.render(world, cam); const k = this.h / 860;
    this.soft.uniforms.t.value = this.a.texture; this.soft.uniforms.px.value.set(7.5 * k / this.w, 7.5 * k / this.h); this.pass(this.soft, this.half);
    const go = (x, y, w, h) => { for (const [i, o, dx, dy] of [[x, y, 1 / w, 0], [y, x, 0, 1 / h]]) { this.blur.uniforms.t.value = i.texture; this.blur.uniforms.px.value.set(dx, dy); this.pass(this.blur, o); } };
    this.bright.uniforms.t.value = this.half.texture; this.pass(this.bright, b[0]); go(b[0], b[1], b[0].width, b[0].height); this.bright.uniforms.t.value = b[0].texture; const c = this.bright.uniforms.cut.value; this.bright.uniforms.cut.value = -1; this.pass(this.bright, b[2]); this.bright.uniforms.cut.value = c; go(b[2], b[3], b[2].width, b[2].height);
    this.out.uniforms.nf.value.set(cam.near, cam.far); this.out.uniforms.dip.value = this.dip; this.pass(this.out, null);
  }
}
