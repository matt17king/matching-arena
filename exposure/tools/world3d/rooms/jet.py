from common import *
HW = 2.45      # half the cabin's width at the floor
def side(z):
    """How far out the cabin wall is at height z: it leans out, then rolls over into the ceiling."""
    P = [(0, 2.42), (.7, 2.6), (1.15, 2.62), (1.6, 2.5), (1.95, 2.2), (2.2, 1.75), (2.36, 1.1), (2.4, .0)]
    for (a, b), (c, d) in zip(P, P[1:]):
        if z <= c: t = (z - a) / (c - a); t = max(0, t); return b + (d - b) * t
    return 0
def prof(z0, z1, n): return [(side(z0 + (z1 - z0) * i / n), z0 + (z1 - z0) * i / n) for i in range(n + 1)]
def skin(name, pts, x0, x1, m, s, cuts=1, kind='L', off=0):
    bm = bmesh.new(); g = [[bm.verts.new((x0 + (x1 - x0) * k / cuts, s * (y - off), z)) for y, z in pts] for k in range(cuts + 1)]
    for a, b in zip(g, g[1:]):
        for i in range(len(pts) - 1): f = (a[i], a[i + 1], b[i + 1], b[i]); bm.faces.new(f[::-1] if s > 0 else f)
    o = obj(name, bm, m, kind); o.data.set_sharp_from_angle(angle=pi); boxuv(o); return o
def seat(M, loc, rot):
    o = [box('sbase', (.56, .62, .16), (0, 0, .02), M['walnut_h'], .02, 3, kind='V'), cushion('sq', (.5, .6, .2), (0, .03, .27), M['cream'], puff=.45, r=.06, wrinkle=.004), cushion('sfront', (.5, .1, .26), (0, .33, .12), M['cream'], puff=.1, r=.04, wrinkle=.002)]
    bk = [cushion('sb', (.5, .17, .62), (0, 0, 0), M['cream'], puff=.05, r=.07, wrinkle=.004), cushion('sbl', (.44, .09, .3), (0, .1, .1), M['cream'], puff=.1, r=.04, wrinkle=.003), cushion('sh', (.42, .15, .24), (0, .03, .61), M['cream'], puff=.1, r=.06, wrinkle=.003), box('sbk', (.54, .05, .74), (0, -.1, -.02), M['walnut_h'], .02, 3, kind='V')]
    for q in bk: q.matrix_world = Matrix.Translation((0, -.27, .44)) @ Matrix.Rotation(-.2 * -1, 4, 'X') @ q.matrix_world
    o += bk
    for s in (-1, 1): o += [box('sarm', (.05, .66, .5), (s * .315, 0, .1), M['walnut_h'], .02, 3, along='y', kind='V'), cushion('sac', (.1, .62, .08), (s * .3, .02, .58), M['cream'], puff=.15, r=.03, seams=False, n=12)]
    move(o, loc, rot); solid(loc[0] - .4, loc[1] - .4, loc[0] + .4, loc[1] + .4)
def build(M):
    L = 12.6; X = L / 2; hd = mat('headliner', '#e9e0d0', .75); hd2 = mat('sidewall', '#efe7d9', .6); cp = mat('carpet', tex='carpet', rough=1, scale=1.2)
    box('floor', (L, 5.0, .06), (0, 0, -.06), cp, 0); box('run', (L, .02, .003), (0, -.32, 0), M['gold'], 0); box('run', (L, .02, .003), (0, .42, 0), M['gold'], 0)
    n = 10; w = L / n; z0, z1 = .78, 1.56
    for s in (-1, 1):
        for i in range(n):
            x0 = -X + i * w; g = .004
            skin('dado', prof(0, .66, 4), x0 + g, x0 + w - g, M['walnut'], s); skin('roofp', prof(1.72, 2.4, 14), x0 + g, x0 + w - g, hd, s, off=.0)
            # the window panel: a real oval hole, with a deep pale reveal
            bm = bmesh.new(); N = 48; cxx = x0 + w / 2; zc = 1.17; rx, rz = .165, .235; ring = []; outer = []
            ca = math.atan2((z1 - z0) / 2 + .045, w / 2 - g); an = sorted([2 * pi * k / (N - 4) + .001 for k in range(N - 4)] + [ca, pi - ca, pi + ca, 2 * pi - ca])
            for k in range(N):
                a = an[k]; c, q = cos(a), sin(a); e = .62; px, pz = math.copysign(abs(c) ** e, c) * rx, math.copysign(abs(q) ** e, q) * rz; t = 1 / max(abs(c) / (w / 2 - g), abs(q) / ((z1 - z0) / 2 + .045)); ring.append((cxx + px, zc + pz)); outer.append((cxx + c * t, zc + q * t))
            R = [[bm.verts.new((x, s * side(z), z)) for x, z in [(o[0] + (r[0] - o[0]) * f, o[1] + (r[1] - o[1]) * f) for o, r in zip(outer, ring)]] for f in (0, .35, .7, .93, 1)]; R.append([bm.verts.new((cxx + (x - cxx) * .97, s * (side(z) + .02), zc + (z - zc) * .97)) for x, z in ring]); R.append([bm.verts.new((cxx + (x - cxx) * .8, s * (side(z) + .14), zc + (z - zc) * .82)) for x, z in ring])
            for a, b in zip(R, R[1:]):
                for k in range(N): f = (a[k], a[(k + 1) % N], b[(k + 1) % N], b[k]); bm.faces.new(f[::-1] if s > 0 else f)
            pn = obj('winp', bm, hd2, 'V'); bmesh_fix(pn, s); q = lathe_ring(cxx, s, zc, rx * 1.12, rz * 1.09, M)
            area('win', (.3, .42), (cxx, s * (side(zc) - .02), zc), (s * pi / 2, 0, 0), 15 if s > 0 else 8, '#ffe8cc', 'ELLIPSE')
        skin('band', [(side(.66) - .02, .66), (side(.66) - .05, .69), (side(.75) - .05, .735), (side(.75), .745)], -X, X, M['walnut_h'], s); skin('band2', [(side(1.6), 1.6), (side(1.6) - .045, 1.61), (side(1.7) - .05, 1.70), (side(1.72), 1.72)], -X, X, M['walnut_h'], s)
        skin('gapd', prof(0, .88, 6), -X, X, M['blackp'], s, off=-.012); skin('gapd', prof(1.46, 2.15, 10), -X, X, M['blackp'], s, off=-.012); [skin('gapd', prof(.8, 1.56, 6), -X + i * w - .012, -X + i * w + .012, M['blackp'], s, off=-.008) for i in range(n + 1)]; box('cove', (L, .02, .012), (0, s * (side(1.73) - .07), 1.725), M['led'], 0, kind='E'); area('covl', (L, .05), (0, s * (side(1.73) - .16), 1.76), (pi + s * .75, 0, 0), 30, '#ffe9d2'); area('flr', (L, .04), (0, s * 2.36, .1), (s * .9, 0, 0), 14, '#ffbf80')
    [cyl('dlg', .025, .004, (x, 0, 2.392), M['ledw'], 20, kind='E') or spot('dl', (x, 0, 2.37), (x, 0, 0), 26, '#ffeedd', 80) for x in (-4.5, -2.2, 0, 2.2)]
    # bulkheads: walnut fore and aft, with the galley let into the far one
    def bulk(x, face, hole=None):
        bm = bmesh.new(); P = [(-y, z) for y, z in prof(0, 2.4, 24)] + [(y, z) for y, z in prof(0, 2.4, 24)[::-1]]; f = bm.faces.new([bm.verts.new((x, y, z)) for y, z in P]); f.normal_update()
        if f.normal.x * face < 0: f.normal_flip()
        o = obj('bulk', bm, M['walnut'], 'L', False); boxuv(o, along='z')
    bulk(-X, 1); bulk(X, -1); gx = X - 1.75
    # galley: a tall walnut block on the window side with a lit marble niche
    yb = side(0) ; box('gal', (1.75, .06, 2.3), (X - .875, .75, 0), M['walnut'], .002, along='z') if False else None
    for (sx, sy, sz, lx, ly, lz) in ((.06, 1.6, 2.36, gx, 1.55, 0), (1.7, 1.55, .92, X - .85, 1.62, 0), (1.7, 1.55, .5, X - .85, 1.62, 1.85)): box('gal', (sx, sy, sz), (lx, ly, lz), M['walnut_h'], .003, along='z')
    box('galt', (1.7, .75, .04), (X - .85, 1.2, .92), M['white'], .003); box('galb', (1.7, .03, .93), (X - .85, 1.95, .93), M['white'], .002); box('gall', (1.6, .012, .01), (X - .85, .95, 1.843), M['led'], 0, kind='E'); area('galg', (1.5, .1), (X - .85, 1.2, 1.83), (0, 0, 0), 26, '#ffd9ac')
    for z in (1.3, 1.58): box('gsh', (1.1, .22, .02), (X - .75, 1.82, z), M['walnut_h'], .003); [lathe('gg', [(0, 0), (.028, 0), (.032, .1)], (X - 1.2 + i * .085, 1.82, z + .02), M['glass'], 20, kind='G') for i in range(9)]
    box('cofm', (.2, .28, .32), (X - 1.35, 1.35, .96), M['blackp'], .02, 3, kind='V'); box('cofm', (.21, .1, .03), (X - 1.35, 1.17, 1.2), M['chrome'], .006, kind='V'); tube('tap', [(X - .5, 1.5, .96), (X - .5, 1.5, 1.2), (X - .5, 1.36, 1.24), (X - .5, 1.3, 1.17)], .011, M['bronze'], 10, 5); solid(gx, .75, X, 3); solid(X - 1.8, -3, X, -1.1)
    dr = [box('djm', (.05, .05, 2.05), (X - .03, y, 0), M['bronze'], .003) for y in (-.95, .1)] + [box('djm', (.05, 1.1, .05), (X - .03, -.425, 2.05), M['bronze'], .003), box('ddr', (.04, 1.0, 2.03), (X - .01, -.425, 0), M['walnut_d'], .003, along='z'), tube('dh', [(X - .04, -.05, 1.0), (X - .1, -.05, 1.0), (X - .1, -.2, 1.0)], .009, M['gold'], 10)]
    # two tables, eight seats
    for tx in (-3.35, .55):
        cushion('tbl', (.95, 1.45, .045), (tx, 1.72, .70), M['black'], puff=0, r=.02, wrinkle=0, seams=False, n=10); cyl('tl', .06, .7, (tx, 1.55, 0), M['iron'], 32); cyl('tlb', .2, .02, (tx, 1.55, 0), M['iron'], 40); solid(tx - .5, 1.0, tx + .5, 2.6)
        for yy in (2.0, 1.22):
            seat(M, (tx - 1.0, yy, 0), -pi / 2); seat(M, (tx + 1.0, yy, 0), pi / 2)
    T = .748; tx = -3.35; laptop(M, (tx - .16, 1.55, T), -pi / 2 + .06 + pi, lcd_art(), 1.9); books(M, (tx + .22, 1.28, T), 1, .2, 3, .2, .26); cushion('nb', (.16, .22, .018), (tx + .2, 1.75, T), M['tan'], (0, 0, .3), puff=0, r=.008, wrinkle=0, seams=False, n=8); lathe('gl', [(0, 0), (.03, 0), (.034, .12), (.031, .12), (.028, .01), (0, .01)], (tx - .22, 1.12, T), M['glass'], 28, kind='G'); cyl('wat', .029, .07, (tx - .22, 1.12, T + .01), M['glass'], 24, kind='G'); spot('ts', (tx, .9, 2.3), (tx, 1.5, T), 26, angle=50); spot('ts', (.55, .9, 2.3), (.55, 1.5, T), 22, angle=50)
    cb = bring('cap', width=.27, loc=(tx + 1.0, 1.2, .5), rot=-.6 + pi / 2, maxf=7000); recolor(cb, '#2a3350', name='cap'); folded(M, tx + 1.0, 1.24, .47, 1, ['#1c2130'], .34, .34, 3)
    bring('leatherbag', width=.46, loc=(-1.6, .72, 0), rot=.25); shoerow(M, 'aj1', -1.0, .62, 0, .5, None, 5000)
    # the long cream sofa opposite, and the credenza with the lamp, the magazines and the headphones
    move(sofa(M, 3.6, 4, m='cream', depth=.95, arm=(1, 1), seed=5, pil=((-1.35, .46, 'linenc', 18, 5), (1.3, .46, 'linenc', 18, -5)), hgt=.68), (-2.6, -1.85, 0), 0); solid(-4.5, -2.6, -.7, -1.32)
    kx = 1.65; box('cred', (2.4, .55, .62), (kx, -2.02, 0), M['walnut_h'], .004, along='x'); [box('crg', (.005, .004, .5), (kx - .6 + i * .6, -1.743, .06), M['blackp'], 0) for i in range(3)]; box('crt', (2.44, .58, .03), (kx, -2.02, .62), M['walnut_h'], .003, along='x'); solid(kx - 1.25, -2.6, kx + 1.25, -1.7); z = .65
    for i, p in enumerate(('portrait', 'tennis', 'barcelona', 'goodwood')):
        q = [box('mag', (.21, .285, .006), (0, 0, 0), M['paper'], .001, 1, kind='V'), plane('magc', (.21, .285), (0, 0, .0066), mat('mag_' + p, image=f"{os.environ['PHOTOS']}/{p}.jpg", rough=.25), kind='V', fit=True)]; move(q, (kx - .75 + i * .075, -1.98, z + i * .0072), .35 - i * .26)
    bring('hphone', width=.2, loc=(kx + .05, -1.96, z), rot=2.6, maxf=9000); lx = kx + .8; cyl('lb', .09, .02, (lx, -2.02, z), M['bronze']); cyl('ls', .022, .28, (lx, -2.02, z), M['bronze']); lathe('lsh', [(.0, .1), (.13, .09), (.155, .05), (.155, 0), (.145, 0), (.12, .07), (0, .08)], (lx, -2.02, z + .27), M['bronze'], 48); cyl('lbu', .1, .008, (lx, -2.02, z + .325), M['ledw'], 32, kind='E'); point('lmp', (lx, -2.02, z + .25), 11, '#ffc98a', .05); spot('mgs', (kx - .4, -1.0, 2.3), (kx - .4, -2.0, z), 24, angle=42)
    sky(elev=9, turn=-52, strength=1.7, sun=7, suncolor='#ffb876', hor='#ffd3ad', zen='#6f95cf'); META.update(size=[L, 4.9, 2.42], out='clouds', dust=.0, exposure=1.1, bloom=.1, walk=[[-X + .5, -1.2, X - .5, .7]], eye=1.55, skyK=1.7)
    anchor('The laptop', (tx - .1, 1.55, T + .13), (tx + .35, .15, 1.45)); anchor('The magazines', (kx - .62, -1.95, z + .05), (kx - .75, -.6, 1.4)); anchor('The headphones', (kx + .05, -1.95, z + .06), (kx + .1, -.65, 1.35))
    META['hero'] = dict(eye=[-5.7, -.85, 1.6], look=[1.2, .65, .98], fov=80); META['probe'] = [-1.2, 0, 1.35]; META['mirror'] = 0
def bmesh_fix(o, s):
    bm = bmesh.new(); bm.from_mesh(o.data); c = Vector((0, 0, 1.2))
    bm.normal_update(); k = sum((c - f.calc_center_median()).dot(f.normal) * f.calc_area() for f in list(bm.faces)[:96])
    if k < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free(); o.data.set_sharp_from_angle(angle=radians(50)); boxuv(o)
def lathe_ring(cx, s, zc, rx, rz, M):
    P = []; e = .62
    for k in range(48): a = 2 * pi * k / 48; c, q = cos(a), sin(a); z = zc + math.copysign(abs(q) ** e, q) * rz; P.append((cx + math.copysign(abs(c) ** e, c) * rx, s * (side(z) - .004), z))
    return tube('wring', P, .012, mat('sidewall', '#efe7d9', .6), 10, closed=True)
