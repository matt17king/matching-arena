// The picture after the scene is drawn: light that blooms, a lens that focuses, film-like tone, and the move between rooms.
import * as THREE from 'three';
const VS = 'varying vec2 v; void main() { v = uv; gl_Position = vec4( position.xy, 0., 1. ); }';
const pass = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false, toneMapped: false });
export function createPost(renderer, { samples = 4, levels = 5, lens = true }) {
  const HF = THREE.HalfFloatType, opt = { type: HF, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  const main = new THREE.WebGLRenderTarget(4, 4, { type: HF, samples, depthBuffer: true, depthTexture: lens ? new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) : null }), mips = Array.from({ length: levels }, () => [new THREE.WebGLRenderTarget(2, 2, opt), new THREE.WebGLRenderTarget(2, 2, opt)]), old = new THREE.WebGLRenderTarget(4, 4, { ...opt });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(); quad.frustumCulled = false; sc.add(quad);
  const down = pass(`varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float first; vec3 s( float x, float y ) { return min( texture2D( t, v + px * vec2( x, y ) ).rgb, vec3( 40. ) ); } float w( vec3 c ) { return first > .5 ? 1. / ( 1. + max( c.r, max( c.g, c.b ) ) ) : 1.; }
    void main() { vec3 a = s( -1., -1. ), b = s( 1., -1. ), c = s( -1., 1. ), d = s( 1., 1. ), m = ( a + b + c + d ) * .25, e = ( s( -2., -2. ) + s( 0., -2. ) + s( -2., 0. ) + s( 0., 0. ) ) * .25, f = ( s( 2., -2. ) + s( 0., -2. ) + s( 2., 0. ) + s( 0., 0. ) ) * .25, g = ( s( -2., 2. ) + s( 0., 2. ) + s( -2., 0. ) + s( 0., 0. ) ) * .25, h = ( s( 2., 2. ) + s( 0., 2. ) + s( 2., 0. ) + s( 0., 0. ) ) * .25;
      float wm = .5 * w( m ), we = .125 * w( e ), wf = .125 * w( f ), wg = .125 * w( g ), wh = .125 * w( h ); gl_FragColor = vec4( ( m * wm + e * we + f * wf + g * wg + h * wh ) / ( wm + we + wf + wg + wh ), 1. ); }`, { t: null, px: new THREE.Vector2(), first: 0 });
  const up = pass(`varying vec2 v; uniform sampler2D t, b; uniform vec2 px; uniform float k; void main() { vec3 c = vec3( 0. ); for ( int i = -1; i <= 1; i++ ) for ( int j = -1; j <= 1; j++ ) c += texture2D( t, v + px * vec2( i, j ) ).rgb * ( i == 0 ? 2. : 1. ) * ( j == 0 ? 2. : 1. ); gl_FragColor = vec4( mix( texture2D( b, v ).rgb, c / 16., k ), 1. ); }`, { t: null, b: null, px: new THREE.Vector2(), k: .6 });
  const fin = pass(`varying vec2 v; uniform sampler2D t, bloom, soft, depth, old; uniform vec2 res; uniform float time, amt, exposure, focus, lens, near, far, fade, dir, warm, dim, contrast, sat;
    vec3 agxC( vec3 x ) { vec3 x2 = x * x, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + .4298 * x2 + .1191 * x - .00232; }
    vec3 agx( vec3 c ) { c = mat3( .6274, .0691, .0164, .3293, .9195, .0880, .0433, .0113, .8956 ) * c; c = mat3( .856627153, .137318973, .111898213, .095121241, .761241991, .076799419, .048251606, .101439036, .811302368 ) * c; c = clamp( ( log2( max( c, 1e-10 ) ) + 12.47393 ) / 16.5, 0., 1. ); c = agxC( c );
      float l = dot( c, vec3( .2126, .7152, .0722 ) ); c = pow( max( c, 0. ), vec3( contrast ) ); c = max( vec3( 0. ), l + ( c - l ) * sat ) ;
      c = mat3( 1.12710058, -.14132976, -.14132976, -.11060664, 1.1578237, -.11060664, -.01649394, -.01649394, 1.25193641 ) * c; c = pow( max( c, 0. ), vec3( 2.2 ) ); return mat3( 1.6605, -.1246, -.0182, -.5876, 1.1329, -.1006, -.0728, -.0083, 1.1187 ) * c; }
    vec3 toS( vec3 c ) { c = clamp( c, 0., 1. ); return mix( c * 12.92, 1.055 * pow( c, vec3( 1. / 2.4 ) ) - .055, step( .0031308, c ) ); }
    float rnd( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
    float dist( vec2 p ) { float z = texture2D( depth, p ).x; return near * far / ( far - z * ( far - near ) ); }
    void main() {
      vec2 q = v, c = v - .5; float f = fade < 1. ? 1. - pow( 1. - fade, 3. ) : 1.;
      vec3 col; vec3 now;
      if ( fade < 1. ) { // walking: the room you leave streams past, the next one settles
        float s = ( 1. - f ); vec3 a = vec3( 0. ), b = vec3( 0. ); float j = rnd( v * res + time ) - .5; for ( int i = 0; i < 9; i++ ) { float k = ( float( i ) + j ) / 8.; vec2 o = vec2( dir * k * .10, 0. ); a += texture2D( t, clamp( .5 + c * ( 1. - .10 * s * k ) + o * s, 0., 1. ) ).rgb; b += texture2D( old, clamp( .5 + c * ( 1. - .22 * f * k - .06 * f ) + o * f * 1.6, 0., 1. ) ).rgb; } now = mix( b / 9., a / 9., smoothstep( .08, .62, fade ) );
      } else {
        now = texture2D( t, q ).rgb;
        if ( lens > .001 ) { float z = dist( q ), k = clamp( abs( z - focus ) / max( z, .01 ) * 1.7 - .22, 0., 1. ) * lens; vec3 s1 = texture2D( bloom, q ).rgb, s2 = texture2D( soft, q ).rgb; now = mix( now, mix( s1, s2, smoothstep( .35, 1., k ) ), smoothstep( 0., .5, k ) * step( .02, k ) ); }
      }
      col = mix( now, texture2D( bloom, q ).rgb, amt ) * exposure * ( 1. - dim );
      col *= 1. - dot( c, c ) * .62; col *= mix( vec3( 1. ), vec3( 1.045, 1., .95 ), warm );
      col = toS( agx( col ) ); float g = rnd( v * res + fract( time ) * 61. ) - .5; col += g * .022 * ( 1. - .6 * dot( col, vec3( .33 ) ) ); gl_FragColor = vec4( col, 1. ); }`,
    { t: null, bloom: null, soft: null, depth: null, old: null, res: new THREE.Vector2(), time: 0, amt: .055, exposure: 1, focus: 5, lens: 0, near: .05, far: 3000, fade: 1, dir: 1, warm: .5, dim: 0, contrast: 1.16, sat: 1.14 });
  const draw = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(sc, cam); }; let W = 4, H = 4;
  const copy = pass('varying vec2 v; uniform sampler2D t; void main() { gl_FragColor = texture2D( t, v ); }', { t: null });
  return {
    main, u: fin.uniforms,
    size(w, h) { W = w; H = h; main.setSize(w, h); old.setSize(w >> 1, h >> 1); let a = w, b = h; for (const [x, y] of mips) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); x.setSize(a, b); y.setSize(a, b); } fin.uniforms.res.value.set(w, h); },
    keep() { copy.uniforms.t.value = main.texture; draw(copy, old); renderer.setRenderTarget(null); },   // hold on to this frame, to leave it behind
    finish(to = null) {
      let src = main.texture, w = W, h = H;
      mips.forEach(([x], i) => { down.uniforms.t.value = src; down.uniforms.px.value.set(1 / w, 1 / h); down.uniforms.first.value = i ? 0 : 1; draw(down, x); src = x.texture; w = x.width; h = x.height; });
      for (let i = mips.length - 2; i >= 0; i--) { const below = i === mips.length - 2 ? mips[i + 1][0] : mips[i + 1][1]; up.uniforms.t.value = below.texture; up.uniforms.b.value = mips[i][0].texture; up.uniforms.px.value.set(1 / below.width, 1 / below.height); up.uniforms.k.value = .62; draw(up, mips[i][1]); }
      const u = fin.uniforms; u.t.value = main.texture; u.bloom.value = mips[0][1].texture; u.soft.value = mips[1][1].texture; u.depth.value = main.depthTexture; u.old.value = old.texture; draw(fin, to);
    },
  };
}
