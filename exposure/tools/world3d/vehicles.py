# The car in the garage (and, simpler, the traffic outside): a body drawn from its curves, like a clay model.
from props import *
from scipy.interpolate import PchipInterpolator as PC
def skin(P, picks, T_, mirror=True, hole=None, smooth=60, uv=False):  # P[i][j]: points along (i) and round (j). picks: [(material, fn(x, y, z) -> bool)], the last takes the rest
    P = np.asarray(P, float); ni, nj = P.shape[:2]; C = (P[:-1, :-1] + P[1:, :-1] + P[:-1, 1:] + P[1:, 1:]) / 4; left = np.ones(C.shape[:2], bool)
    if hole: left &= ~hole(C[..., 0], C[..., 1], C[..., 2])
    nrm = np.zeros_like(P); a = np.gradient(P, axis=0); b = np.gradient(P, axis=1); nrm = np.cross(a, b); nrm /= np.maximum(1e-9, np.linalg.norm(nrm, axis=2, keepdims=True))
    if (nrm[ni // 2, nj // 3, 2] < 0): nrm = -nrm; flip = True
    else: flip = False
    for m, f in picks:
        on = left & (f(C[..., 0], C[..., 1], C[..., 2]) if f else True); left &= ~on; I, J = np.nonzero(on)
        if not len(I): continue
        for s in ((1, -1) if mirror else (1,)):
            idx = {}; vs, fs, ns = [], [], []; T0 = []
            def v(i, j):
                if (i, j) not in idx: p = P[i, j] * (1, s, 1); q = nrm[i, j] * (1, s, 1); idx[(i, j)] = len(vs); vs.append(tuple(T_ @ Vector(p))); ns.append(q); T0.append((i / (ni - 1), j / (nj - 1)))
                return idx[(i, j)]
            for i, j in zip(I, J): q = [v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)]; fs.append(q if (s > 0) != flip else q[::-1])
            me = bpy.data.meshes.new('skin'); me.from_pydata(vs, [], [list(dict.fromkeys(f)) for f in fs]); me.update(); kw = {}
            if uv:
                l = me.uv_layers.new(name='UV0'); vi = [i for p_ in me.polygons for i in p_.vertices]; kw['uv'] = None
                for a_, i in zip(l.data, vi): a_.uv = T0[i]
            put(me, m, smooth=smooth, name='skin', **kw)
PAINT = dict(paint_car=(104, 104, 108), paint_car2=(188, 190, 195), carbon=(26, 26, 29), glass_car=(9, 10, 13), black_matte=(12, 12, 14))
def drawn(name, P, picks, T_, hole=None, w=2048, h=1024):  # one smooth surface with its colours drawn on: no jagged edges between paint, glass and carbon
    from PIL import Image; from scipy.ndimage import zoom; P = np.asarray(P, float); ni, nj = P.shape[:2]; k = 2; F = np.stack([zoom(P[..., c], (w * k / ni, h * k / nj), order=1, grid_mode=False) for c in range(3)], -1).astype(np.float32); left = np.ones(F.shape[:2], bool); C = np.zeros((*F.shape[:2], 3), np.float32)
    for m, f in picks: on = left & (f(F[..., 0], F[..., 1], F[..., 2]) if f else True); C[on] = PAINT[m]; left &= ~on
    C = C.reshape(C.shape[0] // k, k, C.shape[1] // k, k, 3).mean((1, 3)); im = Image.fromarray(np.swapaxes(C, 0, 1)[::-1].astype(np.uint8)); os.makedirs(IMG, exist_ok=True); im.save(f'{IMG}/{name}.webp', quality=92, method=6)
    skin(P, [('img:' + name + '@gloss', None)], T_, hole=hole, uv=True)
def wheel(T_, x, y, z, r, w, side, spokes=10, m='rim', cal='yellow', fine=1):  # axle along y; side: which way the face points
    R_ = (T_.to_3x3() @ Euler((-pi / 2 * side, 0, 0)).to_matrix()); q = R_.to_euler(); at = lambda a, b, c: tuple(T_ @ Vector((x, y, z)) + R_ @ Vector((a, b, c))); h = w / 2; n = 48 if fine else 24
    lathe([(r * .72, -h), (r * .93, -h), (r * .985, -h + .025), (r, -h + .05), (r, h - .05), (r * .985, h - .025), (r * .93, h), (r * .74, h - .006), (r * .72, h - .02)], at(0, 0, 0), 'tyre', n, q); lathe([(r * .735, h - .012), (r * .7, h - .02), (r * .67, h - .06), (r * .66, -h), (0, -h)], at(0, 0, 0), m, n, q)
    if fine: lathe([(0, h - .1), (r * .55, h - .1), (r * .55, h - .12)], at(0, 0, 0), 'silver_dk', 40, q); box((r * .16, r * .42, .05), at(r * .42, 0, h - .085), cal, .01, rot=q)
    lathe([(0, h - .035), (r * .1, h - .035), (r * .13, h - .06), (r * .14, h - .1)], at(0, 0, 0), m, 20, q)
    for i in range(spokes):
        for d in ((-.055, .055) if fine else (0,)): a = 2 * pi * i / spokes; tube([at(cos(a) * r * .08, sin(a) * r * .08, h - .05), at(cos(a + d) * r * .45, sin(a + d) * r * .45, h - .045), at(cos(a + d * 1.5) * r * .705, sin(a + d * 1.5) * r * .705, h - .022)], r * (.026 if fine else .05), m, 6)
def sports_car(*a, **k):
    with light_by('vert'): return sports_car_(*a, **k)
def sports_car_(loc, yaw, paint='paint_car', roof='carbon', fine=1):  # nose along -x of its own space; x = 0 at the front bumper, 4.56 long
    T_ = Matrix.Translation(loc) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Translation((-2.28, 0, 0)); at = lambda a, b, c: tuple(T_ @ Vector((a, b, c))); q0 = T_.to_euler()
    ni, nj = (150, 54) if fine else (60, 24); K = lambda *p: PC([a for a, _ in p], [b for _, b in p])
    hc = K((0, .47), (.12, .545), (.5, .645), (1.0, .745), (1.45, .85), (1.9, .92), (3.1, .95), (3.7, .93), (4.15, .88), (4.4, .83), (4.56, .77)); hf = K((0, .46), (.15, .60), (.45, .74), (.85, .815), (1.3, .815), (1.8, .845), (2.5, .885), (3.05, .915), (3.5, .93), (4.0, .885), (4.4, .82), (4.56, .76)); hw = K((0, .70), (.12, .79), (.35, .87), (.8, .925), (1.3, .905), (1.7, .885), (2.3, .895), (2.9, .945), (3.5, .965), (4.1, .935), (4.4, .87), (4.56, .81)); lo = K((0, .13), (.5, .12), (4.0, .13), (4.3, .2), (4.56, .3))
    wx = (.86, 3.32); wr = (.335, .35); xs = np.sort(np.concatenate([np.linspace(0, 4.56, ni)])); P = []
    u = np.linspace(0, 1, nj)
    for x in xs:
        w, c, f, b = hw(x), hc(x), hf(x), lo(x); ys = [0, .3 * w, .56 * w, .76 * w, .9 * w, .975 * w, w, .985 * w, .955 * w, .93 * w, .6 * w, 0]; zs = [c, c - .004, c * .55 + f * .45 - .006, f, f - .035, f - .12, f - .24, max(b + .16, .36), b + .08, b, b, b]; d = np.concatenate([[0], np.cumsum(np.hypot(np.diff(ys), np.diff(zs)))]); d /= d[-1]; t = np.concatenate([np.linspace(0, d[9], nj - 6), np.linspace(d[9], 1, 7)[1:]]); yy, zz = PC(d, ys)(t), PC(d, zs)(t)
        k = .32 * max(0, 1 - x / 1.0) ** 1.5; kb = .2 * max(0, 1 - (4.56 - x) / .8) ** 1.5; P.append([(x + k * (a / .8) ** 2.6 - kb * (a / .8) ** 2.6, a, z) for a, z in zip(np.clip(yy, 0, None), zz)])
    P = np.array(P); nose = [P[0].copy() for _ in range(5)]
    for i, (s, dx) in enumerate(((.0, -.075), (.45, -.072), (.8, -.056), (.93, -.03), (.985, -.009))): c = np.array([P[0][:, 0].mean() * 0, 0, .3]); q = nose[i]; q[:, 2] = c[2] + (P[0][:, 2] - c[2]) * s; q[:, 1] = P[0][:, 1] * (s * .12 + .88 if s > 0 else 1) * (1 if s > .1 else 1); q[:, 0] = P[0][:, 0] + dx
    tail = [P[-1].copy() for _ in range(4)]
    for i, (s, dx) in enumerate(((.985, .012), (.9, .035), (.5, .05), (0, .052))): q = tail[i]; q[:, 2] = .55 + (P[-1][:, 2] - .55) * s; q[:, 0] += dx
    P = np.concatenate([nose, P, tail]); 
    R2 = (wr[0] + .035, wr[1] + .035); arch = lambda x, y, z: (((x - wx[0]) ** 2 + (z - .335) ** 2 < R2[0] ** 2) | ((x - wx[1]) ** 2 + (z - .345) ** 2 < R2[1] ** 2)) & (y > .52)
    # draw the edge of each arch onto its circle
    for w_, (cx, cz, r) in enumerate(((wx[0], .335, R2[0]), (wx[1], .345, R2[1]))): dx, dz = P[..., 0] - cx, P[..., 2] - cz; d = np.hypot(dx, dz); near = (abs(d - r) < (.022 if fine else .05)) & (P[..., 1] > .55); P[..., 0] = np.where(near, cx + dx / np.maximum(d, 1e-6) * r, P[..., 0]); P[..., 2] = np.where(near, cz + dz / np.maximum(d, 1e-6) * r, P[..., 2])
    f_ = lambda *a: np.logical_and.reduce(a)
    nm = 'car_' + paint[-1] + ('' if fine else 's'); drawn(nm + 'b', P, [('black_matte', lambda x, y, z: z < .135), ('black_matte', lambda x, y, z: f_(x < .3, z < .33, z > .19, y < .44)), ('black_matte', lambda x, y, z: f_(x < .5, z < .36, z > .2, y > .5, y < .74)), ('carbon', lambda x, y, z: f_(x < .6, z < .185)), ('carbon', lambda x, y, z: f_(x > .34 + y * y * .2, x < 1.5, y < .47 + (x - .4) * .1, z > .55)), ('black_matte', lambda x, y, z: f_(x > 4.4, z < .52, z > .3, y < .6)), ('black_matte', lambda x, y, z: f_(x > 4.0, x < 4.4, y < .5, z > .8, ((x * 14) % 1) > .45)), ('carbon', lambda x, y, z: f_(x > 1.25, x < 2.95, z < .235)), (paint, None)], T_, hole=arch)
    # the cabin
    zr = K((1.28, .80), (1.45, .885), (1.8, 1.085), (2.12, 1.235), (2.4, 1.288), (2.65, 1.292), (3.0, 1.245), (3.4, 1.12), (3.8, .985), (4.05, .90)); wb = K((1.28, .52), (1.45, .665), (1.8, .745), (2.4, .775), (3.0, .77), (3.4, .7), (3.8, .58), (4.05, .46)); wt = K((1.28, .5), (1.45, .6), (1.8, .59), (2.4, .575), (3.0, .555), (3.4, .52), (3.8, .47), (4.05, .42)); ci, cj = (74, 30) if fine else (30, 14); G = []
    for x in np.linspace(1.28, 4.05, ci):
        t, wt_, wb_ = zr(x), wt(x), wb(x); base = min(hf(x), hc(x)) - .02; e = max(.02, (t - base)); ys = [0, .5 * wt_, .86 * wt_, wt_ + .012, wb_ * .97, wb_]; zs = [t, t - .012, t - .045, t - min(.11, e * .4), base + e * .18, base]; d = np.concatenate([[0], np.cumsum(np.hypot(np.diff(ys), np.diff(zs)))]); d /= d[-1]; v = np.linspace(0, 1, cj); G.append([(x - .11 * (a / .7) ** 2 * -max(0, 1 - (x - 1.28) / .9), a, z) for a, z in zip(np.clip(PC(d, ys)(v), 0, None), PC(d, zs)(v))])
    side = lambda x, z: z < np.interp(x, (1.5, 1.95, 2.3, 2.9, 3.35, 3.6), (.9, 1.09, 1.18, 1.165, 1.045, .95)); drawn(nm + 'c', G, [('glass_car', lambda x, y, z: f_(x < 2.16 + .0 * y, x > 1.42, y < np.interp(x, (1.4, 2.2), (.60, .5)))), ('glass_car', lambda x, y, z: f_(side(x, z), x > 1.72, x < 3.42, z > .915, abs(x - 2.72) > .018, y > .5)), ('glass_car', lambda x, y, z: f_(x > 3.12, x < 3.62, y < .44)), ('black_matte', lambda x, y, z: f_(x > 3.62, y < .42, ((x * 16) % 1) > .4)), (roof, lambda x, y, z: f_(x > 2.16, x < 3.12, y < .5)), (paint, None)], T_, w=1024, h=512)
    # wheels in their arches
    for (cx, r, wd, ty) in ((wx[0], wr[0], .27, .79), (wx[1], wr[1], .33, .80)):
        for s in (-1, 1):
            wheel(T_, cx, s * ty, r, r, wd, s, fine=fine); n = 28; me = bpy.data.meshes.new('well'); vs = [at(cx + cos(a) * (r + .034), s * yy, r + .0 + sin(a) * (r + .034)) for yy in (.5, .915 if cx < 2 else .955) for a in np.linspace(-.35, pi + .35, n)]; me.from_pydata(vs, [], [[i, i + 1, n + i + 1, n + i][::s] for i in range(n - 1)]); me.update(); o = put(me, 'black_matte', smooth=60); thicken(o, .004)
            if fine: tube([at(cx + cos(a) * (r + .037), s * (float(np.interp(sin(a) * r + r, (.2, .45, .72), (.0, .0, -.012))) + hw(cx + cos(a) * r) * .992 - .012 * (sin(a) > .6)), r + sin(a) * (r + .037)) for a in np.linspace(-.3, pi + .3, 30)], .008, paint, 6)
    if not fine: 
        for s in (-1, 1): box((.02, .5, .05), at(4.585, s * .38, .72), 'red_lamp', .008, rot=q0)
        prism([(0, 0), (.3, .02), (.3, .035), (.02, .03)], 1.7, at(4.3, .85, 1.22), 'carbon', (pi / 2, 0, yaw), .004); [box((.05, .02, .4), at(4.35, s * .5, 1.04), 'carbon', .004, rot=q0) for s in (-1, 1)]; return at
    for s in (-1, 1):
        # headlamps: a glass eye with four points of light, leaning back with the wing
        q = (T_.to_3x3() @ Euler((0, -.98, 0)).to_matrix() @ Euler((s * -.28, 0, 0)).to_matrix()).to_euler(); c = Vector((.405, s * .672, .672)); lathe([(0, .004), (.06, .006), (.098, .0), (.108, -.01), (.112, .004), (.118, .002), (.12, -.02)], at(*c), 'chrome', 40, q, scale=(1.12, .92, 1)); lathe([(0, .02), (.05, .018), (.094, .006), (.108, -.006)], at(*c), 'glass_car', 40, q, scale=(1.1, .9, 1)); Q = q.to_matrix()
        for a in (.8, 2.35, 3.93, 5.5): p = Vector(at(*c)) + Q @ Vector((cos(a) * .058, sin(a) * .048, .017)); lathe([(0, .008), (.012, .006), (.015, 0)], p, 'head_lamp', 14, q)
        tube([Vector(at(*c)) + Q @ Vector((cos(a) * .1, sin(a) * .081, .009)) for a in [2 * pi * i / 32 for i in range(32)]], .0035, 'head_lamp', 5, True)
        # mirrors, handles, the line of the door, the scoop behind it
        ball(.1, at(1.86, s * 1.0, 1.0), paint, 24, (.55, .95, .62), rot=q0) if 0 else None; o = ball(.1, at(1.84, s * .985, 1.0), 'carbon', 24, (.62, 1.0, .6)); o.rotation_euler = q0; tube([at(1.8, s * .7, .93), at(1.82, s * .92, .97)], .017, 'carbon', 8)
        sec = lambda x, k: P[np.abs(P[:, 0, 0] - x).argmin()][k]
        for x in (1.62, 2.74): i = np.abs(P[:, 0, 0] - x).argmin(); L = [p for p in P[i] if p[2] > .24 and p[1] > .7 and p[2] < .9]; tube([at(p[0] + (.05 * (p[2] - .5) if x > 2 else 0), s * (p[1] + .0005), p[2]) for p in L], .0038, 'black_matte', 5)
        tube([at(x, s * (float(np.interp(x, P[:, nj // 2, 0], hw(np.clip(P[:, 0, 0], 0, 4.56)))) * .965 + .003), .262) for x in np.linspace(1.62, 2.72, 10)], .0038, 'black_matte', 5)
        soft((.17, .02, .026), at(2.56, s * (hw(2.56) - .012), .74), paint, q0, .009, 0, 0); cutout([(-.5, .1), (-.2, 0), (.35, .25), (.5, .75), (.3, 1), (-.1, .85), (-.42, .45)], .3, .24, 'black_matte', at(2.98, s * (hw(2.98) + .002), .56), (0, 0, yaw + (pi if s > 0 else 0)), .004, 16); tube(spline([at(2.98 + a * .3, s * (hw(2.98) + .004), .56 + b * .24) for a, b in ((-.5, .1), (-.2, 0), (.35, .25), (.5, .75), (.3, 1), (-.1, .85), (-.42, .45))], 4, True), .009, paint, 7, True)
        box((1.25, .004, .075), at(2.15, s * (hw(2.15) + .004), .33), 'carbon', .001, 1, rot=q0) if 0 else None
        slab_ = box((1.95, .06, .05), at(2.1, s * .9, .135), 'carbon', .012, rot=q0)
        [box((.012, .17, .02), at(1.02 + i * .05, s * .72, .822), 'black_matte', .002, rot=(q0[0], q0[1], q0[2])) for i in range(4)]
        box((.02, .42, .04), at(4.592, s * .4, .72), 'red_lamp', .01, rot=(q0[0], q0[1], q0[2] - s * .1)); cyl(.045, .1, at(4.6, s * .075, .3), 'silver_dk', rot=(q0[0], pi / 2, yaw))
        # the wing on its stalks
        prism([(0, 0), (.07, 0), (.15, .32), (.12, .36), (.06, .32)], .018, at(4.16, s * .47 + .009, .88), 'carbon', (pi / 2, 0, yaw), .003); prism(rrect(.4, .15, .04), .012, at(4.38, s * .9 + .006, 1.245), 'carbon', (pi / 2, 0, yaw), .003)
        for x in (.52, ): cutout([(-.5, 0), (.5, .1), (.45, 1), (-.4, .85)], .16, .06, 'black_matte', at(.98, s * .33, .775), (-pi / 2 + .12, 0, yaw - pi / 2), .002, 10)
    fo = [(0, .008), (.03, .024), (.1, .036), (.2, .034), (.34, .012), (.34, .006), (.2, .014), (.08, .008)]; prism(fo, 1.8, at(4.2, .9, 1.225), 'carbon', (pi / 2, 0, yaw), 0)
    prism([(-.02, -.7), (-.045, -.35), (-.055, 0), (-.045, .35), (-.02, .7), (.12, .84), (.34, .88), (.34, -.88), (.12, -.84)], .02, at(-.06, 0, .098), 'carbon', q0, .005); [box((.3, .012, .12), at(4.45, y, .2), 'carbon', .003, rot=q0) for y in (-.45, -.22, 0, .22, .45)]
    lathe([(0, .004), (.03, .003), (.034, 0)], at(.2, 0, .575), 'gold', 24, (T_.to_3x3() @ Euler((0, -.35, 0)).to_matrix()).to_euler(), scale=(1.1, .85, 1)); [rod(at(1.5, s * .1 - .22, .915), at(1.62, s * .1 + .28, .985), .006, 'black_matte', 6) for s in (-1, 1)]
    return at
def f1_car(loc, yaw, m='red_gloss', acc='white'):  # nose along +x of its own space, 5.4 m long
    f = Matrix.Translation(loc) @ Matrix.Rotation(yaw, 4, 'Z'); at = lambda a, b, c: tuple(f @ Vector((a, b, c))); q = f.to_euler(); K = lambda *p: PC([a for a, _ in p], [b for _, b in p]); w, t, b = K((-2.3, .16), (-1.5, .34), (-.6, .42), (.4, .36), (1.4, .24), (2.7, .1)), K((-2.3, .5), (-1.4, .72), (-.6, .92), (-.2, .8), (.5, .56), (1.4, .5), (2.7, .3)), K((-2.3, .3), (0, .14), (1.6, .18), (2.7, .2))
    grid(16, 40, lambda u, v: (lambda x, a: at(x, cos(a) * w(x), (t(x) + b(x)) / 2 + (t(x) - b(x)) / 2 * np.sign(sin(a)) * abs(sin(a)) ** .8))(-2.3 + 5.0 * v, 2 * pi * u), m, closeu=True, smooth=80)
    prism([(-1.9, -.95), (.9, -.8), (1.5, -.3), (1.5, .3), (.9, .8), (-1.9, .95)], .05, at(0, 0, .07), 'carbon', q, .01)
    for s in (-1, 1):
        prism([(-1.7, .1), (.35, .16), (.5, .62), (.1, .62), (-1.7, .3)], .38, at(0, s * .42 + (.19 if s > 0 else .19) , 0), m, (pi / 2, 0, yaw), .06); wheel(f, -1.75, s * .8, .36, .36, .38, s, 6, 'rim', fine=0); wheel(f, 1.75, s * .8, .36, .36, .3, s, 6, 'rim', fine=0); [rod(at(1.6 + d, s * .15, .4), at(1.75, s * .68, .36), .018, 'carbon', 6) for d in (-.25, .25)]; [rod(at(-1.7 + d, s * .15, .4), at(-1.75, s * .64, .36), .02, 'carbon', 6) for d in (-.25, .2)]
        box((.62, .02, .34), at(-2.35, s * .5, .78), m, .004, rot=q); box((.6, .02, .2), at(2.65, s * .92, .2), m, .004, rot=q)
    [box((.3 - .08 * i, 1.0, .03), at(-2.3 - .12 * i, 0, .82 + .1 * i), (acc, 'carbon')[i], .006, rot=q) for i in (0, 1)]; [box((.26, 1.84, .02), at(2.75 - .16 * i, 0, .12 + .05 * i), ('carbon', m)[i], .005, rot=q) for i in (0, 1)]
    tube(spline([at(-.35, .3, .82), at(.1, .28, .92), at(.42, 0, .9), at(.1, -.28, .92), at(-.35, -.3, .82)], 6), .03, 'carbon', 8); rod(at(.42, 0, .9), at(.62, 0, .58), .025, 'carbon', 6); ball(.15, at(-.12, 0, .84), 'yellow' if m != 'yellow' else 'blue', 16)
def motor_yacht(loc, yaw, L=22, stripe='win_dk'):  # moored alongside: bow along +x, waterline at z = loc z
    f = Matrix.Translation(loc) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Translation((-L / 2, 0, 0)); at = lambda a, b, c: tuple(f @ Vector((a, b, c))); q = f.to_euler(); B = L * .125; D = L * .1; hb = lambda s: B * (1 - max(0, (s - .4) / .6) ** 2.3) + .02; dk = lambda s: D * (1 + .42 * s ** 2)
    def side(sg): return lambda u, v: (lambda s: at((s + .045 * v * s ** 2) * L, sg * hb(s) * (.74 + .26 * v ** .7) * (1 if v < 1 else .98), -.4 + (dk(s) + .4) * v))(u)
    [grid(26, 7, side(s), 'hull', smooth=70, flip=s > 0) for s in (-1, 1)]; grid(26, 3, lambda u, v: at((u + .044 * u ** 2) * L, hb(u) * (v * 2 - 1) * .98, dk(u) - .02), 'teak_far', smooth=60); grid(3, 3, lambda u, v: at(0, B * (u * 2 - 1) * (.74 + .26 * v ** .7), -.4 + (D + .4) * v), 'hull', smooth=60, flip=True)
    [grid(12, 2, lambda u, v: at((.18 + .5 * u) * L, s * (hb(.18 + .5 * u) * .965 + .03), D * (.5 + .2 * v)), stripe, smooth=60, flip=s > 0) for s in (-1, 1)]
    def tier(x0, x1, w, z, h, m, rake=.5): poly = [(x0, -w), (x1 - L * .1, -w), (x1, -w * .45), (x1, w * .45), (x1 - L * .1, w), (x0, w)]; vs = [at(a * L if 0 else a, b, z) for a, b in poly] + [at(a - (rake * h if a > (x0 + x1) / 2 else 0), b * .94, z + h) for a, b in poly]; n = 6; me = bpy.data.meshes.new('t'); me.from_pydata(vs, [], [[i, (i + 1) % n, (i + 1) % n + n, i + n] for i in range(n)] + [list(range(n, 2 * n))]); me.update(); put(me, m, smooth=None)
    z = D * 1.02; h = L * .042
    tier(.2 * L, .74 * L, B * .84, z, h * .5, 'hull', 1.2); tier(.2 * L, .725 * L, B * .83, z + h * .5, h * .9, 'win_dk', 1.6); tier(.1 * L, .7 * L, B * .9, z + h * 1.4, h * .3, 'hull', 1.6); tier(.22 * L, .56 * L, B * .66, z + h * 1.7, h * .4, 'hull', 1.4); tier(.24 * L, .545 * L, B * .64, z + h * 2.1, h * .75, 'win_dk', 1.7); tier(.16 * L, .5 * L, B * .72, z + h * 2.85, h * .22, 'hull', 1.6)
    tube([at(.24 * L, -B * .5, z + h * 3), at(.2 * L, -B * .42, z + h * 4.3), at(.2 * L, B * .42, z + h * 4.3), at(.24 * L, B * .5, z + h * 3)], L * .009, 'hull', 8); ball(L * .02, at(.2 * L, 0, z + h * 4.6), 'hull', 14); box((L * .1, B * 1.2, .35), at(.1 * L, 0, z + .1), 'linen_cream', .05, rot=q); tube([at((s + .044 * s * s) * L, hb(s) * .9, dk(s) + .75) for s in np.linspace(.62, .995, 10)] + [at((s + .044 * s * s) * L, -hb(s) * .9, dk(s) + .75) for s in np.linspace(.995, .62, 10)], .022, 'steel', 5)
