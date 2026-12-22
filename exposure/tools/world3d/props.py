# Things that turn up in more than one room.
from w3 import *
def panels(p0, p1, z0, z1, m='walnut', cols=4, rows=(.55,), gap=.006, t=.03, n=None):  # a panelled wall from p0 to p1 (x, y), facing its left hand side
    a, b = Vector((*p0, 0)), Vector((*p1, 0)); L = (b - a).length; ang = math.atan2(b.y - a.y, b.x - a.x); cuts = [0] + sorted(rows) + [1]; cs = cols if hasattr(cols, '__len__') else [1 / cols] * cols; nrm = Vector((-sin(ang), cos(ang), 0))
    box((L, .02, z1 - z0), (*((a + b) / 2 - nrm * .012)[:2], (z0 + z1) / 2), 'black_matte', 0, rot=(0, 0, ang)); x = 0
    for c in cs:
        for r0, r1 in zip(cuts, cuts[1:]):
            w, h = c * L - gap, (r1 - r0) * (z1 - z0) - gap; q = a + (b - a) * (x + c / 2) + nrm * (t / 2 - .002); box((w, t, h), (q.x, q.y, z0 + (r0 + r1) / 2 * (z1 - z0)), m, .0025, 1, rot=(0, 0, ang))
        x += c
def window(p0, p1, z0, z1, bays=2, transom=None, m='alu_frame', depth=.14, w=.09):  # glazing from p0 to p1
    a, b = Vector((*p0, 0)), Vector((*p1, 0)); L = (b - a).length; ang = math.atan2(b.y - a.y, b.x - a.x); mid = (a + b) / 2
    for z in (z0 + w / 2, z1 - w / 2) + ((transom,) if transom else ()): box((L, depth, w), (mid.x, mid.y, z), m, .006, rot=(0, 0, ang))
    for i in range(bays + 1): q = a + (b - a) * min(max(i / bays, w / 2 / L), 1 - w / 2 / L); box((w, depth + .02, z1 - z0), (q.x, q.y, (z0 + z1) / 2), m, .006, rot=(0, 0, ang))
    plane(L, z1 - z0, (mid.x, mid.y, (z0 + z1) / 2), 'glass_win', (pi / 2, 0, ang), smooth=None)
def skirting(p0, p1, m='black_metal', h=.06): a, b = Vector((*p0, 0)), Vector((*p1, 0)); box(((b - a).length, .012, h), (*((a + b) / 2)[:2], h / 2), m, .002, 1, rot=(0, 0, math.atan2(b.y - a.y, b.x - a.x)))
def shell(W, D, H, floor, wall='walnut', ceil='plaster'):  # floor and ceiling; ceilings face down so they never hide the room from above
    slab(0, W, 0, D, -.12, 0, floor, 0, grain='y'); plane(W, D, (W / 2, D / 2, H), ceil, (pi, 0, 0), lmw=.4)
def book(w, d, h, loc, cover='white', rot=0, img=None):
    x, y, z = loc; M_ = Matrix.Rotation(rot, 3, 'Z'); at = lambda a, b, c: tuple(Vector(loc) + M_ @ Vector((a, b, c)))
    box((w, d, .003), at(0, 0, .0015), cover, .001, 1, (0, 0, rot)); box((w, d, .003), at(0, 0, h - .0015), cover, .001, 1, (0, 0, rot)); box((.004, d, h), at(-w / 2 + .002, 0, h / 2), cover, .001, 1, (0, 0, rot)); box((w - .012, d - .01, h - .006), at(.001, 0, h / 2), 'paper', .001, 1, (0, 0, rot))
    if img: plane(w * .98, d * .98, at(0, 0, h + .0008), 'img:' + img, (0, 0, rot), uv=None)
def books(loc, n=3, rot=0, w=.3, d=.23, covers=('white', 'paper', 'cream', 'dark'), img=None):
    z = loc[2]
    for i in range(n): h = R.uniform(.022, .04); book(w * R.uniform(.92, 1), d * R.uniform(.92, 1), h, (loc[0] + R.uniform(-.008, .008), loc[1] + R.uniform(-.008, .008), z), R.choice(covers), rot + R.uniform(-.09, .09), img if i == n - 1 else None); z += h
    return z
def upright(loc, n, along=0, h=.24, covers=('white', 'dark', 'ceramic', 'paper')):  # books standing on a shelf
    x = 0
    for i in range(n): t = R.uniform(.018, .04); hh = h * R.uniform(.82, 1); q = Vector(loc) + Matrix.Rotation(along, 3, 'Z') @ Vector((x + t / 2, 0, hh / 2)); box((t, .17, hh), q, R.choice(covers), .002, 1, (0, 0, along)); x += t + .002
def speaker(loc, rot=0, s=1):
    f = Matrix.Rotation(rot, 3, 'Z'); at = lambda a, b, c: tuple(Vector(loc) + f @ Vector((a * s, b * s, c * s))); box((.22 * s, .26 * s, .38 * s), at(0, 0, .19), 'black', .008 * s, 3, (0, 0, rot))
    for z, r in ((.125, .078), (.295, .034)):
        lathe([(0, .004), (r * .28, .012), (r * .36, .002), (r * .82, .016), (r * .92, .022), (r, .014), (r * 1.14, .008), (r * 1.16, 0)], at(0, -.13, z), 'dark' if r > .05 else 'gunmetal', 32, (pi / 2, 0, rot), scale=s); lathe([(r * 1.16, 0), (r * 1.2, .006), (r * 1.26, 0)], at(0, -.13, z), 'gunmetal', 32, (pi / 2, 0, rot), scale=s)
def vase(loc, h=.26, r=.07, m='ceramic_dk', kind=0): lathe([[(0, 0), (.6, 0), (.95, .25), (1, .5), (.7, .78), (.36, .88), (.4, 1), (.32, 1), (.28, .88), (0, .7)], [(0, 0), (.75, 0), (.8, .1), (1, .55), (1.02, 1), (.94, 1), (.9, .5), (0, .1)], [(0, 0), (.9, 0), (1, .1), (1, .9), (.93, 1), (.85, .95), (.85, .1), (0, .08)]][kind], loc, m, 40, scale=(r, r, h))
def ring(loc, r=.13, t=.045, m='ceramic', rot=(pi / 2, 0, 0)): tube([(cos(a) * r, sin(a) * r * 1.05, 0) for a in [2 * pi * i / 40 for i in range(40)]], lambda u: t * (1 + .22 * sin(u * 2 * pi)), m, 16, True, loc, rot)
def knot(loc, s=.1, m='ceramic', t=.3): tube([Vector(((2 + cos(3 * a)) * cos(2 * a), (2 + cos(3 * a)) * sin(2 * a) * .7, sin(3 * a) + 2.4 + .4 * sin(a))) * s * .42 for a in [2 * pi * i / 90 for i in range(90)]], s * t, m, 14, True, loc, (pi / 2, 0, .4) if t > .32 else (0, 0, 0))
def pebble(loc, s=.1, m='ceramic'): [ball(s * k, (loc[0] + dx * s, loc[1], loc[2] + z * s), m, 24, (1, .8, sq)) for k, dx, z, sq in ((.62, 0, .5, .8), (.5, .25, 1.25, .75), (.36, -.1, 1.9, .8))]
def tumbler(loc, fill='whisky', r=.04, h=.09): lathe([(0, .008), (r * .9, .008), (r * .93, h), (r, h), (r * .97, 0), (0, 0)], loc, 'glass', 32, smooth=30); fill and cyl(r * .88, h * .36, (loc[0], loc[1], loc[2] + .01 + h * .18), fill)
def frame(img, w, h, loc, rot=(0, 0, 0), m='black', b=.018, d=.03, mat_=None):  # a picture frame, back at loc, facing -y before turning
    f = Matrix.Translation(loc) @ Euler_(rot).to_matrix().to_4x4(); at = lambda x, y, z: tuple(f @ Vector((x, y, z)))
    for sx in (-1, 1): box((b, d, h), at(sx * (w / 2 - b / 2), 0, 0), m, .002, 1, rot)
    for sz in (-1, 1): box((w, d, b), at(0, 0, sz * (h / 2 - b / 2)), m, .002, 1, rot)
    o = plane(w - b, h - b, at(0, d * .15, 0), 'img:' + img if img else 'white', (rot[0] + pi / 2, rot[1], rot[2]), uv=None); return at
from mathutils import Euler
def Euler_(r): return Euler(r)
def log(a, b, r, m='log'): n = 9; tube([Vector(a).lerp(Vector(b), i / n) + Vector((nz((i, 0, 0), .4, r * 90) * .012, 0, nz((0, i, 0), .4, r * 70) * .01)) for i in range(n + 1)], lambda u: r * (1 + .14 * nz((u * 5, r * 60, 0), 1)), m, 12)
def rackshelf(x0, x1, y, z, d=.3, m='walnut', t=.05): slab(x0, x1, y - d, y, z - t, z, m, .003, grain='x')
def plant(loc, h=.22, n=26, m='leaf', pot='ceramic_dk', r=.075, spread=1.0, ph=.12, w=.022):  # a pot of long arching leaves
    if pot: lathe([(0, 0), (r * .7, 0), (r * .92, ph * .4), (r, ph), (r * .9, ph), (r * .86, ph * .9), (0, ph * .9)], loc, pot, 40); cyl(r * .86, .01, (loc[0], loc[1], loc[2] + ph * .88), 'soil')
    with light_by('vert'):
        for i in range(n):
            a = i * 2.4 + R.random() * .4; k = R.uniform(.5, 1); L = h * R.uniform(.75, 1.1); out = L * .75 * k * spread; up = L * (1.15 - .5 * k); c, s = cos(a), sin(a)
            def f(u, v, a=a, c=c, s=s, out=out, up=up): q = v * out; z = up * (1 - (1 - v) ** 2) - out * .5 * v ** 3; ww = w * math.sin(min(1, v * .92 + .1) * pi) ** .7 * (u - .5) * 2; return (c * q - s * ww, s * q + c * ww, z + abs(u - .5) * w * .5)
            grid(3, 7, f, R.choice((m, m, 'leaf_dk')), (loc[0], loc[1], loc[2] + ph * .88))
def leaves(centres, n, size, mats, spread, flat=.7, long=2.6, seed=1):  # a cloud of small leaves round points: olives, box hedges
    r = random.Random(seed); by = {m: ([], []) for m in mats}
    for i in range(n):
        c = centres[i % len(centres)]; th, ph = r.random() * 2 * pi, math.acos(2 * r.random() - 1); rr = c[3] * r.random() ** .4; p = Vector((c[0] + rr * sin(ph) * cos(th), c[1] + rr * sin(ph) * sin(th), c[2] + rr * cos(ph) * flat)); ax = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(.4, 1))).normalized(); sd = ax.cross(Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1)))).normalized(); s = size * r.uniform(.7, 1.3)
        V, F = by[r.choice(mats)]; k = len(V); V += [p, p + ax * s * long * .5 + sd * s * .5, p + ax * s * long, p + ax * s * long * .5 - sd * s * .5]; F.append([k, k + 1, k + 2, k + 3])
    with light_by('vert'):
        for m, (V, F) in by.items():
            if V: me = bpy.data.meshes.new('leaves'); me.from_pydata(V, [], F); me.update(); put(me, m, uv=None, smooth=None)
# ---------- cloth cut to a shape: shirts, jackets, trousers, scarves
def _inside(P, X, Y):
    ins = np.zeros(X.shape, bool); n = len(P)
    for i in range(n):
        (x0, y0), (x1, y1) = P[i], P[(i + 1) % n]; c = (y0 > Y) != (y1 > Y); ins ^= c & (X < (x1 - x0) * (Y - y0) / ((y1 - y0) or 1e-9) + x0)
    return ins
def _near(P, X, Y):  # distance to the outline, and the nearest point on it
    best = np.full(X.shape, 1e9); qx = np.zeros(X.shape); qy = np.zeros(X.shape); n = len(P)
    for i in range(n):
        a, b = np.array(P[i], float), np.array(P[(i + 1) % n], float); d = b - a; t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1]) / max(1e-12, d @ d), 0, 1); x, y = a[0] + d[0] * t, a[1] + d[1] * t; e = np.hypot(X - x, Y - y); k = e < best; best[k], qx[k], qy[k] = e[k], x[k], y[k]
    return best, qx, qy
def both(half): return half + [(-x, y) for x, y in reversed(half) if abs(x) > 1e-6]   # a left and right the same
def cutout(poly, w, h, m, loc, rot=(0, 0, 0), depth=.02, n=36, back=False, wr=.006, seed=None, folds=0, uv=None, **k):  # poly: x -.5 to .5, y 0 to 1. Bottom middle at loc, facing -y
    seed = R.random() * 99 if seed is None else seed; P = [(x * w, y * h) for x, y in poly]; nx = max(4, int(n * w / max(w, h))); ny = max(4, int(n * h / max(w, h)))
    xs = np.linspace(-w / 2, w / 2, nx + 1); ys = np.linspace(0, h, ny + 1); CX, CY = np.meshgrid((xs[1:] + xs[:-1]) / 2, (ys[1:] + ys[:-1]) / 2); on = _inside(P, CX, CY); VX, VY = np.meshgrid(xs, ys)
    cnt = np.zeros(VX.shape, int); p = np.pad(on, 1).astype(int); cnt = p[:-1, :-1] + p[1:, :-1] + p[:-1, 1:] + p[1:, 1:]; edge = (cnt > 0) & (cnt < 4); d, qx, qy = _near(P, VX, VY); X = np.where(edge, qx, VX); Y = np.where(edge, qy, VY); d = np.where(edge, 0, d)
    vs, fs, ix = [], [], {}
    def v(i, j, s):
        s = 0 if edge[j, i] else s
        if (i, j, s) not in ix:
            x, y = X[j, i], Y[j, i]; b = depth * (1 - math.exp(-d[j, i] / .035)); z = nz((x * 3, y * 1.6, s), 2.3, seed) * wr * 2 * min(1, d[j, i] / .03) + (sin(x * folds + nz((x, y, 0), 2, seed) * 3) * .5 + .5) * wr * 1.6 * (folds > 0) * (1 - y / h * .6); ix[(i, j, s)] = len(vs); vs.append((x, (-1 if s <= 0 else 1) * (b + z) if not edge[j, i] else 0, y))
        return ix[(i, j, s)]
    for s in ((-1, 1) if back else (-1,)):
        for j in range(ny):
            for i in range(nx):
                if on[j, i]: q = [v(i, j, s), v(i + 1, j, s), v(i + 1, j + 1, s), v(i, j + 1, s)]; fs.append(q if s < 0 else q[::-1])
    me = bpy.data.meshes.new('cloth'); me.from_pydata(vs, [], fs); me.update()
    if m.startswith('img:') or uv:
        l = me.uv_layers.new(name='UV0'); vi = [i for p_ in me.polygons for i in p_.vertices]
        for a, i in zip(l.data, vi): a.uv = (vs[i][0] / w + .5, vs[i][2] / h)
        k['uv'] = None
    return put(me, m, loc, rot, smooth=70, **k)
SHIRT = both([(0, .955), (.06, .962), (.1, .99), (.2, .975), (.345, .915), (.42, .8), (.5, .655), (.385, .575), (.283, .71), (.283, .35), (.29, .0)])
COAT = both([(0, .93), (.05, .985), (.1, 1), (.26, .955), (.36, .9), (.43, .7), (.47, .42), (.49, .2), (.38, .185), (.335, .42), (.3, .66), (.29, .35), (.31, .0), (.02, .015)])
TROUSERS = both([(0, 1), (.5, 1), (.49, .75), (.42, .3), (.36, 0), (.08, 0), (.055, .4), (0, .76)])
def hanger(loc, rot=0, m='bronze', rail=.12): x, y, z = loc; c, s = cos(rot), sin(rot); at = lambda u, h: (x + c * u, y + s * u, z + h); tube(spline([at(-.21, -.075), at(-.1, -.02), at(0, .0), at(.1, -.02), at(.21, -.075)], 4), .009, 'walnut_lt', 8); tube(spline([at(0, 0), at(0, rail * .55), at(.012, rail * .75), at(.004, rail), at(-.016, rail * .8)], 5), .0025, 'steel', 6)
def coat(loc, rot, m, w=.52, h=.78, shirt=None, k=COAT, n=30, stripe=None, zip_=False, depth=.05):  # hanging from loc
    x, y, z = loc; cutout(k, w, h, m, (x, y, z - h - .01), (0, 0, rot), depth, n, True, .008, folds=26); c, s = cos(rot), sin(rot); f = lambda u, d: (x + c * u - s * d, y + s * u + c * d)
    if shirt: cutout(both([(0, .55), (.02, .6), (.13, 1.0), (.05, 1.02), (0, 1)]), w * .8, h * .36, shirt, (*f(0, -depth - .006), z - h * .385), (0, 0, rot), .004, 14, False, .002)
    if stripe:
        for sx in (-1, 1):
            for o in (0, .035): tube([(*f(sx * w * (a + o - .03), -d - .002), z - h - .01 + b * h) for a, b, d in ((.33, .9, depth * .62), (.385, .7, depth * .68), (.425, .42, depth * .7), (.44, .2, depth * .6))], .006, stripe, 6, flat=.35)
    if zip_: box((.008, .004, h * .9), (*f(0, -depth - .009), z - h * .5), 'silver', .001, 1, (0, 0, rot))
def sneaker(loc, rot=0, up='cloth_white', sole='rubber_white', acc=None, s=1.0, fine=False, foot=1):  # a trainer, toe along +x before turning. loc: under the middle
    ca, sa = cos(rot), sin(rot); T_ = lambda p: (loc[0] + (ca * p[0] - sa * p[1]) * s, loc[1] + (sa * p[0] + ca * p[1]) * s, loc[2] + p[2] * s); L = .3; nu, nv = (22, 26) if fine else (10, 11)
    W_ = lambda t: .031 + .013 * sin(min(1, t * 1.15) * pi * .9) + .012 * math.exp(-((t - .7) / .2) ** 2); taper = lambda t: (max(0, 1 - ((t - .8) / .2) ** 2) if t > .8 else 1) ** .5 * (max(0, 1 - ((.1 - t) / .1) ** 2) if t < .1 else 1) ** .4; bend = lambda t: foot * .008 * sin(t * pi)
    H_ = lambda t: np.interp(t, (0, .06, .2, .36, .55, .75, .9, 1), (.088, .105, .098, .1, .076, .05, .04, .012))
    def upper(u, v, g=0): t = v; a = pi * (u * 1.0); w = max(.004, W_(t) * max(.12, taper(t))) + g; h = H_(t) + g; return T_(((t - .5) * L, bend(t) + cos(a) * w * (1 - .28 * sin(a) ** 3 * (t < .6)), .024 + sin(a) ** .8 * h))
    grid(nu, nv, upper, up, closeu=False); o = [(((i / 30) if i <= 30 else 2 - i / 30), 1 if i <= 30 else -1) for i in range(60)] if fine else [(((i / 14) if i <= 14 else 2 - i / 14), 1 if i <= 14 else -1) for i in range(28)]
    ring_ = lambda g, z: [T_(((t - .5) * (L + g * 1.6), bend(t) + sd * (max(.0, W_(t) * taper(t)) + g), z + .008 * max(0, t - .8) * 5 * (z < .01))) for t, sd in o]; n = len(o); R_ = [ring_(-.002, 0), ring_(.005, .004), ring_(.007, .02), ring_(.003, .034)]; vs = [p for r in R_ for p in r]; fs = [[a * n + i, (a + 1) * n + i, (a + 1) * n + (i + 1) % n, a * n + (i + 1) % n] for a in range(3) for i in range(n)] + [list(range(n))]; me = bpy.data.meshes.new('sole'); me.from_pydata(vs, [], fs); me.update(); put(me, sole, smooth=50)
    e = [T_(((-.33 + .115 * cos(a)) * L, bend(.2) + .024 * sin(a), .118 - .004 * cos(a))) for a in [2 * pi * i / 12 for i in range(12)]]; tube(e, .007 * s, up if not fine else 'cloth_white', 6, True); me = bpy.data.meshes.new('in'); me.from_pydata([(p[0], p[1], p[2] + .001) for p in e], [], [list(range(12))]); me.update(); put(me, 'black_matte')
    if acc:
        band = lambda v0, v1, u0, u1, g=.0022: grid(8, 6, lambda u, v: upper(u0 + (u1 - u0) * u, v0 + (v1 - v0) * v, g), acc); band(.0, .13, .0, 1); band(.86, .99, .0, 1)
        for sd in (0, 1): grid(7, 9, lambda u, v: upper((.12 + .16 * v + u * (.03 + .11 * sin(v * pi) ** .7)) if not sd else 1 - (.12 + .16 * v + u * (.03 + .11 * sin(v * pi) ** .7)), .3 + .36 * v, .003), acc)
    for i in range(5 if fine else 3): t = .42 + i * (.055 if fine else .08); z = H_(t) + .03; w = W_(t) * .5; tube([T_(((t - .5) * L, bend(t) - w, z - .006)), T_(((t - .5) * L + .004, bend(t), z)), T_(((t - .5) * L, bend(t) + w, z - .006))], .0028 * s, 'cloth_white', 5)
def pair(loc, rot, **k): c, s = cos(rot + pi / 2) * .055, sin(rot + pi / 2) * .055; sneaker((loc[0] + c, loc[1] + s, loc[2]), rot, foot=-1, **k); sneaker((loc[0] - c, loc[1] - s, loc[2]), rot + R.uniform(-.08, .08), foot=1, **k)
def shopper(loc, w=.36, d=.16, h=.42, rot=0, m='bag_blk', cord='copper'):  # a stiff paper bag
    ca, sa = cos(rot), sin(rot); T_ = lambda x, y, z: (loc[0] + ca * x - sa * y, loc[1] + sa * x + ca * y, loc[2] + z); vs = [T_(x * (w / 2), y * (d / 2) * k, z) for z, k in ((0, 1), (h, .8)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; vs += [T_(-w / 2 * .985, 0, h * .97), T_(w / 2 * .985, 0, h * .97), T_(-w / 2, 0, h * .3), T_(w / 2, 0, h * .3)]
    me = bpy.data.meshes.new('bag'); me.from_pydata(vs, [], [[0, 1, 5, 4], [2, 3, 7, 6], [0, 3, 2, 1], [1, 2, 11], [5, 1, 11, 9], [2, 6, 9, 11], [3, 0, 10], [0, 4, 8, 10], [7, 3, 10, 8]]); me.update(); thicken(put(me, m, smooth=20), .003); box((w * .96, d * .75, .004), T_(0, 0, h * .86), 'black_matte', 0, rot=(0, 0, rot))
    for y in (-1, 1): tube(spline([T_(-w * .2, y * d * .41, h * .9), T_(-w * .17, y * d * .5, h * .74), T_(0, y * d * .56, h * .62), T_(w * .17, y * d * .5, h * .74), T_(w * .2, y * d * .41, h * .9)], 6), .0045, cord, 8)
def folded(loc, w=.32, d=.26, h=.045, m='knit_grey', rot=0): soft((w, d, h), (loc[0], loc[1], loc[2] + h / 2), m, (0, 0, rot), r=h * .48, crown=.006, wr=.004, cuts=7); return loc[2] + h
def glasses(loc, rot=0):
    ca, sa = cos(rot), sin(rot); T_ = lambda x, y, z: (loc[0] + ca * x - sa * y, loc[1] + sa * x + ca * y, loc[2] + z)
    for s in (-1, 1): tube([T_(s * .034 + .026 * cos(a), 0, .024 + .021 * sin(a)) for a in [2 * pi * i / 20 for i in range(20)]], .003, 'leather_brn', 6, True); lathe([(0, 0), (.025, 0)], T_(s * .034, 0, .024), 'glass_dk', 20, (pi / 2, 0, rot)); tube(spline([T_(s * .062, 0, .034), T_(s * .066, .08, .034), T_(s * .06, .135, .01)], 4), .0025, 'leather_brn', 6)
    rod(T_(-.01, 0, .03), T_(.01, 0, .03), .0028, 'leather_brn')
def macbook(loc, rot=0, screen='screen', s=1.0, open_=1.9):  # keyboard side toward -y before turning
    M_ = Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(s, 4); e = M_.to_euler(); at = lambda x, y, z: tuple(M_ @ Vector((x, y, z)))
    prism(rrect(.33 * s, .23 * s, .012 * s), .009 * s, loc, 'brushed', (0, 0, rot), .002); plane(.28 * s, .1 * s, at(0, .045, .0096), 'black_matte', (0, 0, rot)); plane(.12 * s, .07 * s, at(0, -.06, .0096), 'grey', (0, 0, rot)); tilt = open_ - pi / 2; q = Euler((pi / 2 - tilt, 0, 0)).to_matrix(); hin = Vector((0, .112, .009)); at2 = lambda x, y, z: tuple(M_ @ (hin + q @ Vector((x, y, z))))
    r2 = (M_.to_3x3().normalized() @ q).to_euler(); prism(rrect(.33 * s, .22 * s, .012 * s), .005 * s, at2(0, .11, 0), 'brushed', r2, .0015); plane(.318 * s, .206 * s, at2(0, .111, .0056), 'img:' + screen + '@glow', r2, uv=None); lathe([(0, 0), (.014 * s, 0)], at2(0, .11, -.0006), 'chrome', 24, Euler((r2[0] + pi, r2[1], r2[2])), smooth=None)
def bottle(loc, m='glass_dk', h=.3, r=.038, cap='black'): lathe([(0, 0), (r, 0), (r, h * .6), (r * .85, h * .7), (r * .36, h * .8), (r * .36, h * .97), (0, h * .97)], loc, m, 24); cyl(r * .4, h * .1, (loc[0], loc[1], loc[2] + h * .95), cap, seg=20)
def towel_roll(loc, L=.36, r=.055, rot=0, m='towel'): tube([(loc[0] + cos(rot) * x, loc[1] + sin(rot) * x, loc[2] + r) for x in np.linspace(-L / 2, L / 2, 8)], lambda u: r * (1 - .1 * (abs(u - .5) * 2) ** 6), m, 20); [tube([(loc[0] + cos(rot) * s * L * .502 - sin(rot) * cos(a) * r * a / 14, loc[1] + sin(rot) * s * L * .502 + cos(rot) * cos(a) * r * a / 14, loc[2] + r + sin(a) * r * a / 14) for a in np.linspace(1, 12.5, 40)], .004, m, 5) for s in (-1, 1)]
def led(a, b, m='led_warm', w=.012, d=.008, energy=0, at=None, group='lamp', color='#ffcf9a'):  # a strip of light from a to b
    a, b = Vector(a), Vector(b); L = (b - a).length
    with light_by('none'): tube([a, b], w / 2, m, 6)
    if energy: mid_ = (a + b) / 2; area(mid_, at, (w * 3, L), energy, color, group) if abs((b - a).normalized().z) > .5 else area(mid_, at, (L, w * 3), energy, color, group)
def duffel(loc, L=.55, r=.17, rot=0, m='leather_bag', strap=True):  # a leather weekend bag
    c, s = cos(rot), sin(rot); T_ = lambda x, y, z: (loc[0] + c * x - s * y, loc[1] + s * x + c * y, loc[2] + z)
    def f(u, v): a = 2 * pi * u; k = max(.0, 1 - abs(2 * v - 1) ** 9) ** .5; x = (v - .5) * L; h = r * (1 + .5 * max(0, sin(a)) ** .8); return T_(x * (1 - .06 * (sin(a) > .3)), cos(a) * r * k * (1 - .28 * max(0, sin(a)) ** 2) + nz((x * 6, a, 0), 1, 3) * .006, max(0, r * .92 + sin(a) * h * (k * .25 + .75 if k > .02 else .6) * (.94 if sin(a) < 0 else 1)))
    grid(36, 26, f, m, closeu=True, smooth=80); rod(T_(-L * .44, 0, r * 2.4), T_(L * .44, 0, r * 2.4), .006, 'brass', 6)
    for y in (-1, 1): tube(spline([T_(-L * .2, y * r * .98, r * .9), T_(-L * .19, y * r * .86, r * 2.0), T_(-L * .1, y * r * .5, r * 3.0), T_(L * .1, y * r * .5, r * 3.0), T_(L * .19, y * r * .86, r * 2.0), T_(L * .2, y * r * .98, r * .9)], 7), .009, m, 8); [box((.034, .008, .1), T_(k * L * .2, y * r * 1.01, r * .95), 'leather_brn', .003, rot=(0, 0, rot)) for k in (-1, 1)]
    if strap: tube(spline([T_(-L * .49, 0, r * 1.5), T_(-L * .5, -r * .9, r * .3), T_(-L * .2, -r * 1.7, .012), T_(L * .25, -r * 1.6, .012), T_(L * .52, -r * .7, r * .5), T_(L * .49, 0, r * 1.5)], 8), .016, m, 8, flat=.3)
def lanyard(loc, m, w=.16, h=.42, rot=(0, 0, 0), card=('white', 'red')):  # a pass on its ribbon, hanging flat, facing -y. loc: top middle
    f = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4(); at = lambda x, y, z: tuple(f @ Vector((x, y, z)))
    for s in (-1, 1): tube([at(s * w * a, -.004 - .002 * s, -h * b) for a, b in ((.1, .0), (.42, .03), (.5, .1), (.42, .4), (.05, 1))], .011, m, 6, flat=.12)
    box((.012, .008, .03), at(0, -.006, -h - .01), 'steel', .002, rot=rot); box((.085, .003, .125), at(0, -.005, -h - .09), card[0], .001, 1, rot); box((.085, .0035, .035), at(0, -.0055, -h - .05), card[1], .0005, 1, rot); [box((.05, .0035, .006), at(0, -.0055, -h - .09 - k * .014), 'dark', 0, rot=rot) for k in range(3)]
def slats(p0, p1, z0, z1, m='slat', step=.075, w=.05, d=.034):  # upright battens on black, facing the left hand side
    a, b = Vector((*p0, 0)), Vector((*p1, 0)); L = (b - a).length; ang = math.atan2(b.y - a.y, b.x - a.x); u = (b - a) / L; nn = Vector((-u.y, u.x, 0)); box((L, .01, z1 - z0), (*((a + b) / 2)[:2], (z0 + z1) / 2), 'black_matte', 0, rot=(0, 0, ang)); n = int(L / step)
    for i in range(n): q = a + u * ((i + .5) * L / n) + nn * (d / 2 + .004); box((w, d, z1 - z0), (q.x, q.y, (z0 + z1) / 2), m, 0, rot=(0, 0, ang))
def olive_tree(loc, h=2.6, r=1.0, seed=1, n=3600, pot=None, mats=('olive', 'olive', 'olive_dk')):
    q = random.Random(seed); x, y, z = loc
    with light_by('vert'):
        fork = Vector((x + q.uniform(-.1, .1), y + q.uniform(-.1, .1), z + h * .36)); tube(spline([(x, y, z - .05), (x + .06, y - .04, z + h * .14), (x - .03, y + .03, z + h * .25), fork], 5), lambda u: .115 - .035 * u + .02 * sin(u * 14 + seed), 'bark', 12); C = []
        for i in range(7):
            a = 2 * pi * i / 7 + q.random(); e = Vector((x + cos(a) * r * q.uniform(.3, .62), y + sin(a) * r * q.uniform(.3, .62), z + h * q.uniform(.56, .9))); m = fork.lerp(e, .5) + Vector((0, 0, .1)); tube(spline([fork, m, e], 5), lambda u: .055 * (1 - .75 * u), 'bark', 7); C.append((*e, r * q.uniform(.44, .58)))
            for k in range(2): f = e + Vector((q.gauss(0, .3), q.gauss(0, .3), q.uniform(.0, .3))) * r; tube([m, f], lambda u: .022 * (1 - .7 * u), 'bark', 5); C.append((*f, r * q.uniform(.3, .46)))
        C += [(x, y, z + h * .84, r * .6), (x, y, z + h * 1.0, r * .42), (x, y, z + h * .62, r * .6)]
    leaves(C, n, .04, mats, 0, .95, 3.0, seed)
def planter(x, y, w, d, h, m='concrete_dk', z=0, shrubs=True, seed=2, n=1500):
    for a in ((x - w / 2, x + w / 2, y - d / 2, y - d / 2 + .05), (x - w / 2, x + w / 2, y + d / 2 - .05, y + d / 2), (x - w / 2, x - w / 2 + .05, y - d / 2, y + d / 2), (x + w / 2 - .05, x + w / 2, y - d / 2, y + d / 2)): slab(*a, z, z + h, m, .004)
    slab(x - w / 2 + .04, x + w / 2 - .04, y - d / 2 + .04, y + d / 2 - .04, z, z + h - .06, 'soil', 0)
    if shrubs: q = random.Random(seed); leaves([(x + (i % 3 - 1) * w * .32, y + (i // 3 - 1) * d * .32, z + h + .06, .2 + .06 * q.random()) for i in range(9) if i != 4], n, .024, ('leaf_dk', 'olive_dk', 'leaf'), 0, .9, 2.2, seed)
def sofa_out(x0, x1, y0, y1, z, back, n, frame_='black_metal', m='linen_grey', cush='linen_dk'):  # an outdoor sofa on a low frame
    ax = 0 if back[0] == 'y' else 1; L = (x1 - x0, y1 - y0)[ax]; dep = (y1 - y0, x1 - x0)[ax]; s = 1 if back[1] == '-' else -1; slab(x0, x1, y0, y1, z + .12, z + .2, frame_, .005); [slab(*( (a, a + .05, b, b + .05)), z, z + .12, frame_, .003) for a in (x0 + .02, x1 - .07) for b in (y0 + .02, y1 - .07)]
    b0, b1 = ((y0, y0 + .06) if s > 0 else (y1 - .06, y1)) if ax == 0 else ((x0, x0 + .06) if s > 0 else (x1 - .06, x1)); slab(*((x0, x1, b0, b1) if ax == 0 else (b0, b1, y0, y1)), z + .2, z + .62, frame_, .005)
    for i in range(n):
        w = L / n; c = (i + .5) * w; p = (x0 + c, (y0 + y1) / 2 + .05 * s) if ax == 0 else ((x0 + x1) / 2 + .05 * s, y0 + c); soft((w - .02, dep - .12, .2) if ax == 0 else (dep - .12, w - .02, .2), (*p, z + .31), m, r=.05, crown=.03, wr=.008)
        q = (p[0], (y0 + .2 if s > 0 else y1 - .2)) if ax == 0 else ((x0 + .2 if s > 0 else x1 - .2), p[1]); soft((w - .03, .2, .42) if ax == 0 else (.2, w - .03, .42), (*q, z + .58), m, ((-.16 * s, 0, 0) if ax == 0 else (0, .16 * s, 0)), .07, 0, .01)
        if cush and i % 2 == 0: g = (q[0] + (w * .22 if ax == 0 else .17 * s), q[1] + (.17 * s if ax == 0 else w * .22)); pillow(.46, .44, .15, (*g, z + .6), cush, (-.3, 0, {('y', '-'): pi, ('y', '+'): 0, ('x', '-'): pi / 2, ('x', '+'): -pi / 2}[tuple(back)]), n=14)
def stool(x, y, rot, z=0, h=.74, m='bronze', seat='leather_tan'):
    c, s = cos(rot), sin(rot); at = lambda a, b, k: (x + c * a - s * b, y + s * a + c * b, z + k)
    for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)): rod(at(a * .21, b * .2, 0), at(a * .15, b * .14, h - .02), .011, m, 8)
    tube([at(a * .195, b * .185, .26) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], .008, m, 6, True); soft((.42, .4, .06), at(0, 0, h), seat, (0, 0, rot), .028, .012, .003, cuts=8)
    P = [at(.22 * cos(t), .02 + .21 * sin(t), h + .2 + .06 * max(0, sin(t))) for t in np.linspace(-.35, pi + .35, 14)]; tube(P, .013, m, 8); [rod(at(.15 * k, .1, h), at(.2 * k, .12, h + .22), .009, m, 6) for k in (-1, 1)]; grid(14, 4, lambda u, v: at(.215 * cos(.35 + u * (pi - .7)), .02 + .205 * sin(.35 + u * (pi - .7)), h + .15 + .15 * v + .04 * sin(u * pi)), seat, smooth=80)
def racket(loc, rot=0, m='black', face='white', flat=True):
    f = Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, 'Z'); e = f.to_euler(); at = lambda x, y, z: tuple(f @ Vector((x, y, z))); out = [(.0 + .125 * cos(a) * (1 + .05 * cos(a) ** 2), .1 + .145 * sin(a)) for a in [2 * pi * i / 40 for i in range(40)]]; prism(out, .034, at(0, 0, 0), m, e, .006); prism([(x * .86, .1 + (y - .1) * .86) for x, y in out], .002, at(0, 0, .0335), face, e, 0)
    for i in range(-2, 3):
        for j in range(-2, 3):
            if abs(i) + abs(j) < 4: lathe([(0, 0), (.0075, 0)], at(i * .03, .12 + j * .032, .0362), 'black_matte', 10, e, smooth=None)
    tube([at(0, -.04, .017), at(0, -.24, .017)], .016, 'black_matte', 10); [rod(at(k * .06, -.02, .017), at(k * .012, -.09, .017), .01, m, 8) for k in (-1, 1)]
def padel_court(x0, y0, w, L, z=0, h=2.6, glass=3):  # long side along y
    slab(x0, x0 + w, y0, y0 + L, z - .02, z + .02, 'court', 0); ln = lambda a, b, c, d: slab(a, b, c, d, z + .0195, z + .0225, 'court_line', 0); xm, ym = x0 + w / 2, y0 + L / 2; k = L * .345
    for y in (ym - k, ym + k): ln(x0, x0 + w, y - .025, y + .025)
    ln(xm - .025, xm + .025, ym - k, ym + k); bk = 'black_metal'; post = lambda x, y, hh: slab(x - .035, x + .035, y - .035, y + .035, z, z + hh, bk, .005); bar = lambda a, b, r=.022: rod(a, b, r, bk, 6)
    def pane(x_0, y_0, x_1, y_1, z0, z1, m): l = math.hypot(x_1 - x_0, y_1 - y_0); plane(l, z1 - z0, ((x_0 + x_1) / 2, (y_0 + y_1) / 2, z + (z0 + z1) / 2), m, (pi / 2, 0, math.atan2(y_1 - y_0, x_1 - x_0)), smooth=None, uv='box')
    for y in (y0, y0 + L):
        for i in range(5): post(x0 + w * i / 4, y, h + .8)
        pane(x0, y, x0 + w, y, 0, h, 'glass_rail'); pane(x0, y, x0 + w, y, h, h + .8, 'wire'); [bar((x0, y, z + q), (x0 + w, y, z + q)) for q in (h, h + .8)]
    for x in (x0, x0 + w):
        n = 8
        for i in range(n + 1): post(x, y0 + L * i / n, h + .8 if i in (0, 1, 2, n - 2, n - 1, n) else h)
        for i in range(n):
            a, b = y0 + L * i / n, y0 + L * (i + 1) / n
            if i in (0, 1, n - 2, n - 1): pane(x, a, x, b, 0, h if i in (0, n - 1) else h * .75, 'glass_rail'); pane(x, a, x, b, h if i in (0, n - 1) else h * .75, h + .8, 'wire'); bar((x, a, z + h + .8), (x, b, z + h + .8)); bar((x, a, z + (h if i in (0, n - 1) else h * .75)), (x, b, z + (h if i in (0, n - 1) else h * .75)))
            elif i not in (3, 4) or x == x0: pane(x, a, x, b, 0, h, 'wire'); bar((x, a, z + h), (x, b, z + h))
            else: pane(x, a, x, b, h - .5, h, 'wire'); bar((x, a, z + h), (x, b, z + h)); bar((x, a, z + h - .5), (x, b, z + h - .5))
    for x in (x0 + .03, x0 + w - .03): slab(x - .045, x + .045, ym - .045, ym + .045, z, z + .98, bk, .006)
    pane(x0 + .06, ym, x0 + w - .06, ym, .03, .88, 'wire'); grid(24, 3, lambda u, v: (x0 + .06 + (w - .12) * u, ym - .003 + .006 * v, z + .86 + .05 * v - .04 * sin(u * pi)), 'court_line', smooth=None); o = grid(24, 2, lambda u, v: (x0 + .06 + (w - .12) * u, ym, z + .86 + .06 * v - .04 * sin(u * pi)), 'court_line', smooth=None); thicken(o, .012)
def pierced(U, V, holes, fn, m, nu=120, nv=40, **k):  # a sheet with rounded holes: holes (cu, cv, ru, rv), fn(u, v) puts it in space
    us, vs_ = np.linspace(*U, nu + 1), np.linspace(*V, nv + 1); X, Y = np.meshgrid(us, vs_); cx, cy = np.meshgrid((us[1:] + us[:-1]) / 2, (vs_[1:] + vs_[:-1]) / 2); on = np.ones(cx.shape, bool); F = lambda x, y, h: (np.abs((x - h[0]) / h[2]) ** 3.2 + np.abs((y - h[1]) / h[3]) ** 3.2) ** (1 / 3.2)
    for h in holes: on &= F(cx, cy, h) > 1
    p = np.pad(on, 1).astype(int); p[0] = p[1]; p[-1] = p[-2]; p[:, 0] = p[:, 1]; p[:, -1] = p[:, -2]; c = p[:-1, :-1] + p[1:, :-1] + p[:-1, 1:] + p[1:, 1:]; e = (c > 0) & (c < 4)
    for h in holes: d = F(X, Y, h); n = e & (d < 1.6) & (d > .3); X = np.where(n, h[0] + (X - h[0]) / d, X); Y = np.where(n, h[1] + (Y - h[1]) / d, Y)
    ix = {}; vs, fs = [], []
    def q(j, i):
        if (j, i) not in ix: ix[(j, i)] = len(vs); vs.append(fn(X[j, i], Y[j, i]))
        return ix[(j, i)]
    for j, i in zip(*np.nonzero(on)): fs.append([q(j, i), q(j, i + 1), q(j + 1, i + 1), q(j + 1, i)])
    me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], fs); me.update(); return put(me, m, smooth=60, **k)

def palm(loc, h=8, lean=(.8, 0), seed=1, n=24, L=2.9, rows=26):  # a coconut palm: a leaning trunk and a crown of long feathered leaves
    q = random.Random(seed); x, y, z = loc; T_ = lambda u: Vector((x + lean[0] * u ** 1.7, y + lean[1] * u ** 1.7, z + h * u)); tp = T_(1)
    with light_by('vert'):
        tube([T_(i / 22) for i in range(23)], lambda u: (.2 - .085 * u + .09 * max(0, 1 - u * 9)) * (1 + .05 * sin(u * 150)), 'bark', 14); tube([tp + Vector((0, 0, -.25)), tp + Vector((0, 0, .35))], lambda u: .16 - .05 * u, 'palm_dry', 10); V, F, V2, F2 = [], [], [], []
        for i in range(n):
            a = i * 2.39996 + q.uniform(-.2, .2); k = (i + .5) / n; up = 1.12 - 1.75 * k ** .85; l = L * q.uniform(.85, 1.08) * (.8 + .25 * sin(k * pi)); d = Vector((cos(a), sin(a), 0)); sd = Vector((-sin(a), cos(a), 0)); P = []; p = tp + Vector((0, 0, .15)); el = up; dry = k > .9
            for j in range(rows + 1): P.append(p.copy()); dr = d * cos(el) + Vector((0, 0, sin(el))); p += dr * l / rows; el -= (1.35 + .5 * k) / rows * (.6 + j / rows)
            tube(P[::3], lambda u: .026 * (1 - .8 * u), 'palm_dry' if dry else 'palm', 5); VV, FF = (V2, F2) if dry else (V, F)
            for j in range(3, rows + 1):
                t = j / rows; w = .62 * math.sin(min(1, t * 1.05 + .08) * pi) ** .6 + .1; dr = (P[j] - P[j - 1]).normalized(); un = sd.cross(dr).normalized()
                for s in (-1, 1):
                    for o in (0, .5): b = P[j - 1].lerp(P[j], o); e = b + (sd * s * .82 + dr * .62 + Vector((0, 0, -.42 - .25 * q.random()))) * w * q.uniform(.85, 1.1); m = b.lerp(e, .45) + Vector((0, 0, .03)); c = dr * .026; k0 = len(VV); VV += [b, m - c, e, m + c]; FF.append([k0, k0 + 1, k0 + 2, k0 + 3])
        for VV, FF, m in ((V, F, 'palm'), (V2, F2, 'palm_dry')):
            if VV: me = bpy.data.meshes.new('palm'); me.from_pydata(VV, [], FF); me.update(); put(me, m, uv=None, smooth=None)
        [ball(.1, tp + Vector((cos(a) * .2, sin(a) * .2, -.08)), 'palm_nut', 10) for a in (.4, 1.7, 3.2, 4.6)]
def lounger(x, y, rot, z=0, cush='linen_white', wood='teak', towel=None):  # feet toward -y before turning
    f = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z'); at = lambda a, b, c: tuple(f @ Vector((a, b, c))); q = lambda rx=0: (rx, 0, rot)
    for s in (-1, 1): box((.05, 1.95, .07), at(s * .33, 0, .27), wood, .006, rot=q(), grain='y'); [box((.06, .06, .27), at(s * .33, b, .135), wood, .006, rot=q()) for b in (-.8, .72)]
    [box((.62, .055, .02), at(0, -.92 + i * .082, .3), wood, .003, rot=q(), grain='x') for i in range(15)]; soft((.62, 1.26, .1), at(0, -.32, .36), cush, q(), .045, .012, .005); A_ = .62
    for s in (-1, 1): box((.045, .78, .05), at(s * .29, .3 + .39 * cos(A_), .33 + .39 * sin(A_)), wood, .005, rot=q(A_)); rod(at(s * .3, .72, .27), at(s * .29, .3 + .5 * cos(A_), .33 + .5 * sin(A_)), .013, 'black_metal', 6)
    soft((.62, .78, .1), at(0, .3 + .36 * cos(A_) - .05, .33 + .36 * sin(A_) + .07), cush, q(A_), .045, .012, .005); soft((.5, .2, .09), at(0, .3 + .62 * cos(A_) - .09, .33 + .62 * sin(A_) + .14), cush, q(A_), .044, .01, .004)
def cap(loc, rot=0, m='cloth_blk', peak='cloth_blk', front=None, s=1.0):  # a baseball cap, peak toward -y before turning
    c, k = cos(rot), sin(rot); at = lambda x, y, z: (loc[0] + s * (c * x - k * y), loc[1] + s * (k * x + c * y), loc[2] + s * z)
    dome = lambda u, v: at(cos(2 * pi * u) * .092 * cos(v * pi / 2) ** .62, sin(2 * pi * u) * .102 * cos(v * pi / 2) ** .62, .004 + .115 * sin(v * pi / 2)); grid(36, 12, dome, m, closeu=True, smooth=180)
    if front: grid(14, 9, lambda u, v: (lambda a, w: at(cos(a) * .0935 * cos(w * pi / 2) ** .62, sin(a) * .1035 * cos(w * pi / 2) ** .62, .004 + .1165 * sin(w * pi / 2)))(-pi / 2 + (u - .5) * 1.7, v * .82), front, smooth=180)
    thicken(grid(18, 6, lambda u, v: at((u - .5) * .176 * (1 - .12 * v ** 3), -.075 - .09 * v * (1 - (2 * u - 1) ** 2 * .5) + .03 * (2 * u - 1) ** 2 * (1 - v), .014 - .016 * (2 * u - 1) ** 2 - .004 * v), peak, smooth=80), .004 * s); ball(.007 * s, at(0, 0, .12), m, 10)
