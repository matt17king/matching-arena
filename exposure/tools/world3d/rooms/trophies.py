# The trophy room: eight lit bays round a corner, the old ball under glass, the bench.
from props import *
W = D = 9.4; H = 5.2; BW, GAP, Z0, Z1, DP = 1.42, .06, .22, 3.25, .8
def scroll(at, pts, r, m, seg=10): tube(spline([at(*p) for p in pts], 7), r, m, seg)
def serie_a(at, R_):
    lathe([(0, 0), (.115, 0), (.118, .018), (.105, .03), (0, .03)], at(0, 0, 0), 'blue', 48); lathe([(0, .03), (.1, .03), (.1, .14), (.092, .15), (.05, .155), (.046, .18), (.055, .2), (.05, .3), (.062, .33), (.056, .37), (.14, .56), (.172, .62), (.168, .622), (.13, .55), (.03, .4), (0, .39)], at(0, 0, 0), 'gold', 64)
    for i in range(9): a = 2 * pi * i / 9; ball(.016, at(cos(a) * .056, sin(a) * .056, .235 + .03 * (i % 2)), 'gold', 10, (1, 1, 1.7))
def laliga(at, R_):
    lathe([(0, 0), (.15, 0), (.152, .02), (.146, .05), (.13, .06), (.13, .12), (.115, .135), (0, .135)], at(0, 0, 0), 'black_gloss', 64); lathe([(.132, .07), (.134, .075), (.134, .11), (.132, .115)], at(0, 0, 0), 'silver', 64); lathe([(0, .135), (.09, .135), (.092, .15), (.05, .175), (.03, .21), (.045, .235), (.03, .26), (.06, .3), (.105, .36), (.118, .44), (.128, .56), (.133, .565), (.126, .568), (.11, .45), (.09, .36), (0, .3)], at(0, 0, 0), 'silver', 64)
    for s in (-1, 1): scroll(at, [(s * .1, 0, .33), (s * .16, 0, .4), (s * .15, 0, .5), (s * .2, 0, .6), (s * .19, 0, .545), (s * .125, 0, .52)], lambda u: .011 - .005 * u, 'silver')
    for i in range(16): a = 2 * pi * i / 16; box((.014, .002, .03), at(cos(a) * .136, sin(a) * .136, .092), 'gold', .0008, 1, (0, 0, a + pi / 2))
def sudamericana(at, R_):
    lathe([(0, 0), (.15, 0), (.15, .03), (.14, .04), (.14, .075), (.128, .085), (.128, .12), (.115, .13), (0, .13)], at(0, 0, 0), 'black_gloss', 64); [lathe([(r + .001, z), (r + .003, z + .003), (r + .003, z + .024), (r + .001, z + .027)], at(0, 0, 0), 'silver', 64) for r, z in ((.14, .044), (.128, .088))]
    lathe([(0, .13), (.08, .13), (.075, .15), (.045, .19), (.036, .27), (.05, .37), (.085, .45), (0, .45)], at(0, 0, 0), 'silver_worn', 48); lathe([(0, .27), (.03, .27)], at(0, -.047, 0), 'red', 24); ball(.018, at(0, -.044, .28), 'red_gloss', 16, (1, .4, 1))
    for i in range(6): a = 2 * pi * i / 6; scroll(at, [(cos(a) * .05, sin(a) * .05, .16), (cos(a) * .07, sin(a) * .07, .3), (cos(a) * .115, sin(a) * .115, .47)], .007, 'silver', 6)
    ball(.118, at(0, 0, .52), 'silver', 48); lathe([(.119, .5), (.15, .505), (.152, .512), (.119, .518)], at(0, 0, 0), 'gold', 64); lathe([(.0, 0), (.1195, 0)], at(0, 0, .52), 'silver_worn', 8); [tube([at(.1187 * cos(a) * cos(p), .1187 * sin(a) * cos(p), .52 + .1187 * sin(p)) for a in [2 * pi * i / 36 for i in range(36)]], .0022, 'silver_dk', 5, True) for p in (.5, .95, -.5)]
def bundesliga(at, R_):
    r = .27; q = Euler((pi / 2 - .2, 0, R_)); P = lambda x, y, z=0: tuple(Vector(at(0, .03, .3)) + q.to_matrix() @ Vector((x, y, z))); prof = [(0, -.012), (r * .97, -.012), (r, -.002), (r, .004), (r * .97, .012), (r * .73, .009), (r * .71, .013), (r * .66, .01), (r * .4, .008), (r * .38, .014), (r * .34, .016), (r * .22, .012), (r * .21, .03), (r * .17, .034), (0, .036)]
    lathe(prof, P(0, 0), 'silver', 72, q); lathe([(0, .037), (r * .13, .036), (r * .14, .03)], P(0, 0), 'gold', 32, q)
    for i in range(5): a = 2 * pi * i / 5 + pi / 2; x, y = r * .85 * cos(a), r * .85 * sin(a); lathe([(0, .02), (.02, .017), (.024, .01)], P(x, y), 'enamel', 24, q); lathe([(.024, .01), (.028, .016), (.031, .01)], P(x, y), 'gold', 24, q)
    for k, n in ((.55, 26), (.28, 16)):
        for i in range(n): a = 2 * pi * i / n; box((.011, .05 if k > .4 else .02, .003), P(r * k * cos(a), r * k * sin(a), .0105 if k > .4 else .0155), 'silver_worn', .001, 1, tuple((q.to_matrix() @ Euler((0, 0, a + pi / 2)).to_matrix()).to_euler()))
    for s in (-1, 1): prism([(-.07, 0), (.09, 0), (.09, .03), (.0, .035), (-.03, .11), (-.05, .11)], .02, at(s * .1 + .01, 0, 0), 'walnut_lt', (pi / 2, 0, R_ + pi / 2), .003)
    slab_ = box((.24, .02, .02), at(0, .03, .02), 'walnut_lt', .003, rot=(0, 0, R_))
def national(at, R_):
    lathe([(0, 0), (.12, 0), (.122, .012), (.1, .03), (.085, .035), (.08, .06), (.05, .08), (.038, .13), (.05, .17), (.045, .19), (.085, .34), (.14, .54), (.15, .56), (.145, .562), (.13, .53), (.06, .25), (0, .22)], at(0, 0, 0), 'silver', 64, fn=lambda a, i: 1 + (.035 * abs(cos(a * 4)) if 9 < i < 15 else 0))
    for s in (-1, 1):
        scroll(at, [(s * .05, 0, .2), (s * .12, 0, .3), (s * .17, 0, .45), (s * .185, 0, .58), (s * .16, 0, .6)], .009, 'silver'); ball(.018, at(s * .162, 0, .605), 'silver', 16)
        o = grid(5, 26, lambda u, v: (s * (.155 - .05 * v + .02 * sin(v * 5)) + (u - .5) * .034, -.02 - .012 * sin(v * 11) - .03 * v, .57 - .5 * v), 'black', at(0, 0, 0), (0, 0, R_)); thicken(o, .002); [box((.02, .002, .008), at(s * (.155 - .05 * v + .02 * sin(v * 5)), -.024 - .012 * sin(v * 11) - .03 * v, .57 - .5 * v), 'rubber_white', 0, rot=(0, 0, R_)) for v in (.3, .5, .7, .9)]
def europa(at, R_):
    oc = lambda a, i: 1 / cos(((a + pi / 8) % (pi / 4)) - pi / 8); lathe([(0, 0), (.115, 0), (.118, .01), (.112, .045), (.1, .055), (0, .055)], at(0, 0, 0), 'cream', 48); lathe([(.119, .012), (.121, .02), (.118, .034)], at(0, 0, 0), 'gold', 48)
    lathe([(0, .055), (.09, .055), (.07, .08), (.06, .16), (.075, .2), (.0, .2)], at(0, 0, 0), 'silver_worn', 32)
    for i in range(12): a = 2 * pi * i / 12; tube(spline([at(cos(a) * .085, sin(a) * .085, .06), at(cos(a + .25) * .075, sin(a + .25) * .075, .13), at(cos(a) * .068, sin(a) * .068, .18), at(cos(a + .2) * .088, sin(a + .2) * .088, .235)], 4), lambda u: .011 - .004 * u, 'silver_worn', 7); ball(.012, at(cos(a + .1) * .083, sin(a + .1) * .083, .17), 'silver', 10)
    lathe([(0, .2), (.07, .2), (.082, .3), (.128, .56), (.135, .6)], at(0, 0, 0), 'emerald', 48, fn=oc, smooth=20); lathe([(.135, .6), (.13, .604), (.12, .55), (.06, .25), (0, .24)], at(0, 0, 0), 'silver', 48, fn=oc, smooth=20)
    for i in range(0, 8, 2): a = pi / 4 * i + pi / 8 * 0; f = lambda u, v, a=a: (lambda r, b: (cos(b) * r, sin(b) * r, .2 + .4 * v))((np.interp(v, (0, .25, .9, 1), (.0705, .0828, .1288, .136))) * (1 / cos((u - .5) * pi / 4)) * 1.004, a + (u - .5) * pi / 4); grid(2, 12, f, 'silver', at(0, 0, 0), (0, 0, R_), smooth=10)
def build():
    slab(0, W, 0, D, -.12, 0, 'greywood', 0, grain='x'); plane(W, D, (W / 2, D / 2, H), 'black_matte', (pi, 0, 0), lmw=.2)
    n = 4; run = n * BW + (n + 1) * GAP; T0 = W - run - .0; st.pl = []
    for side in (0, 1):   # 0: the left wall (x = 0), bays running back to front · 1: the back wall (y = D), corner outward
        def F(s, o, z): return (o, D - s, z) if side == 0 else (s, D - o, z)   # s: along from the corner, o: out from the wall
        def B(s0, s1, o0, o1, z0, z1, m, bev=.003, **k): a, b = F(s0, o0, z0), F(s1, o1, z1); return slab(min(a[0], b[0]), max(a[0], b[0]), min(a[1], b[1]), max(a[1], b[1]), z0, z1, m, bev, **k)
        off = DP; ang = -pi / 2 if side == 0 else 0
        B(off, W, 0, DP, 0, Z0 - .04, 'walnut_dk', .004); B(off, W, 0, DP + .04, Z0 - .04, Z0, 'walnut', .004); B(off, W, 0, DP, Z1, Z1 + .03, 'bronze', .002)
        a, b = F(W, DP, 0), F(DP, DP, 0); (panels(a[:2], b[:2], Z1 + .03, H, cols=6, rows=(.55,)) if side else panels(b[:2], a[:2], Z1 + .03, H, cols=6, rows=(.55,))) if 0 else None
        for i in range(6): B(DP + i * (W - DP) / 6 + .004, DP + (i + 1) * (W - DP) / 6 - .004, DP - .04, DP, Z1 + .034, 4.2, 'walnut_dk', .003); B(DP + i * (W - DP) / 6 + .004, DP + (i + 1) * (W - DP) / 6 - .004, DP - .04, DP, 4.208, H, 'walnut_dk', .003)
        for i in range(2): B(off + run + i * 1.4 + .004, min(W, off + run + (i + 1) * 1.4 - .004), DP - .04, DP, Z0, Z1, 'walnut_dk', .003)
        for i in range(n + 1): s = off + i * (BW + GAP); B(s, s + GAP, .0, DP, Z0, Z1, 'walnut'); B(s + .012, s + GAP - .012, DP, DP + .012, Z0, Z1, 'bronze', .002)
        for i in range(n):
            s = off + GAP + i * (BW + GAP); c = s + BW / 2; g = c + (.0 if side == 0 else .0)
            B(s, g - .035, 0, .05, Z0, Z1, 'walnut_lt', 0, grain='z'); B(g + .035, s + BW, 0, .05, Z0, Z1, 'walnut_lt', 0, grain='z'); B(g - .04, g + .04, 0, .03, Z0, Z1, 'black_matte', 0)
            with light_by('none'): B(g - .02, g + .02, .028, .04, Z0 + .02, Z1 - .02, 'led_warm', 0)
            m0 = F(g, .07, (Z0 + Z1) / 2); area(m0, F(g, 3, 1.6), (.05, 2.9), 95, '#ffdfbd'); ts = F(c, .5, Z1 - .05); spot(ts, F(c, .42, 1.2), 190, 80, .9, '#fff0dc', r=.06)
            pw, ph = .72, (.74, .8, .86, .92)[3 - i]; B(c - pw / 2, c + pw / 2, .1, .1 + .62, Z0, Z0 + ph, 'marquina', .004); q = F(c, .725, Z0 + ph * .72); box((.24, .006, .11), q, 'brass_dk', .002, 1, (0, 0, ang if side else pi / 2))
            st.pl.append((side, i, F(c, .4, Z0 + ph)))
    left = [p for s, i, p in sorted((q for q in st.pl if q[0] == 0), key=lambda q: -q[1])]; right = [p for s, i, p in sorted((q for q in st.pl if q[0] == 1), key=lambda q: q[1])]; P = left + right; K = 1.3
    ROT = [pi / 2] * 4 + [0] * 4
    def put_at(i, fn):
        p, r = P[i], ROT[i]; at = lambda x, y, z: (p[0] + (cos(r) * x - sin(r) * y) * K, p[1] + (sin(r) * x + cos(r) * y) * K, p[2] + z * K); before = set(bpy.data.objects); s0 = st.scale; fn(lambda x, y, z: (x, y, z), 0); new = [o for o in bpy.data.objects if o not in before]; bpy.context.view_layer.update(); T = Matrix.Translation(p) @ Matrix.Rotation(r, 4, 'Z') @ Matrix.Scale(K, 4)
        for o in new: o.matrix_world = T @ o.matrix_world
    st.scale = 1
    load('world-cup.glb', P[0], .62, rot=pi / 2); st.meta['models'][-1].update(id='wc', spin=.22, env=1.15); load('ucl.glb', P[1], .92, rot=pi / 2); st.meta['models'][-1].update(id='ucl', spin=.18, env=1.15)
    for i, f, h in ((2, serie_a, .62), (3, laliga, .6), (4, sudamericana, .64), (5, bundesliga, .58), (6, national, .6), (7, europa, .6)):
        with light_by('vert'): put_at(i, f)
    # the ball under glass, the bench, the rug
    slab(1.75, 7.6, 1.8, 7.65, 0, .02, 'carpet', .006); [slab(a, b, c, d, .018, .024, 'brass_dk', .001) for a, b, c, d in ((1.75, 7.6, 1.8, 1.84), (1.75, 7.6, 7.61, 7.65), (1.75, 1.79, 1.8, 7.65), (7.56, 7.6, 1.8, 7.65))]
    bx, by, bz, g = 4.25, 5.1, 1.02, .36; slab(bx - g, bx + g, by - g, by + g, .02, bz, 'walnut', .004)
    for a in ((bx - g, by, 0), (bx + g, by, 0), (bx, by - g, 1), (bx, by + g, 1)): box((.006, g * 2, .66) if not a[2] else (g * 2, .006, .66), (a[0], a[1], bz + .33), 'glass', 0)
    box((g * 2, g * 2, .006), (bx, by, bz + .66), 'glass', 0)
    for sx in (-1, 1):
        for sy in (-1, 1): box((.006, .006, .66), (bx + sx * g, by + sy * g, bz + .33), 'glass_edge', 0)
        for z in (bz + .66, bz + .004): rod((bx - g, by + sx * g, z), (bx + g, by + sx * g, z), .004, 'glass_edge', 4); rod((bx + sx * g, by - g, z), (bx + sx * g, by + g, z), .004, 'glass_edge', 4)
    r = .165; o = ball(r, (bx, by, bz + r), 'wood_ball', 64)
    for v in o.data.vertices:   # the old eighteen panels: seams pressed in
        p = v.co.normalized(); ax = max(range(3), key=lambda i: abs(p[i])); q = [p[(ax + 1) % 3], p[(ax + 2) % 3]]; w = abs(p[ax]); e = min(abs(abs(q[1]) / w - .33), 1 - max(abs(q[0]), abs(q[1])) / w); v.co *= 1 - .028 * math.exp(-(e / .035) ** 2)
    spot((bx, by, H - .05), (bx, by, 1), 420, 24, .7, '#ffe6c6'); lathe([(.07, 0), (.075, .012), (.066, .016)], (bx, by, bz), 'brass', 32)
    x0, x1, y0, y1 = 3.75, 4.45, 2.35, 4.3; [slab(x0, x1, a, b, .02, .46, 'marquina', .005) for a, b in ((y0, y0 + .2), (y1 - .2, y1))]; slab(x0, x1, y0, y1, .36, .48, 'marquina', .005, grain='y'); soft((x1 - x0 - .06, y1 - y0 - .06, .12), ((x0 + x1) / 2, (y0 + y1) / 2, .53), 'leather_tan', r=.045, crown=.025, wr=.006, piping='leather_tan')
    panels((0, .04), (W, .04), 0, H, cols=6, rows=(.35, .7), m='walnut_dk'); panels((W - .04, 0), (W - .04, D), 0, H, cols=6, rows=(.35, .7), m='walnut_dk'); area((W - .8, .8, H - .3), (4, 5, 0), (3, 3), 330, '#ffe9d2'); spot((4.1, 3.3, H - .05), (4.1, 3.3, 0), 420, 66, .9, '#ffe9d2')
    cam((8.35, 1.05, 3.9), (3.3, 6.1, 1.3), 43, (-34, 34), (6, 48), (.28, 1.05), phone=dict(at=[3.1, 1.3, -6.3])); probe((4.6, 4.8, 1.9), (0, 0, 0), (W, D, H))
    hs = (.62, .92, .8, .78, .82, .75, .79, .79)
    for i in range(8): p = P[i]; h = hs[i]; e = (p[0] + 2.1, p[1] - .5, p[2] + .55) if i < 4 else (p[0] + .5, p[1] - 2.1, p[2] + .55); anchor((p[0], p[1], p[2] + h * .62), e, (p[0], p[1], p[2] + h * .46))
    meta(mirror=['greywood'], outside='none', hours=False, exposure=1.9, metal=2.1, walk=dict(size=[W, D], start=[6.6, 2.9], look=[3, 6.2], block=[[0, 0, .85, D], [0, D - .85, W, D], [3.8, 4.65, 4.7, 5.55], [3.7, 2.3, 4.5, 4.35]])); return dict(size=2048, layers=[('lamp', [(('lamp',), True)])])
