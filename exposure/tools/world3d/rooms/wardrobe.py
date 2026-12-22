# The wardrobe: cabinets of clothes, a wall of trainers with one pair under a light, the island, the rail, the mirror.
from props import *
W, D, H = 9.8, 9.0, 4.9
CL = ('cloth_navy', 'cloth_beige', 'cloth_white', 'cloth_char', 'cloth_grey', 'cloth_green', 'cloth_blk', 'cloth_blue')
def rail(*a, **k):
    with light_by('vert'): rail_(*a, **k)
def rail_(y0, y1, x, z, n, ms=CL, h=.86, w=.5, m='black_metal', trousers=False):  # clothes along a wall rail: y runs along it
    rod((x, y0, z), (x, y1, z), .012, m)
    for i in range(n):
        y = y0 + (y1 - y0) * (i + .5) / n + R.uniform(-.012, .012); q = pi / 2 + R.uniform(-.13, .13); mm = R.choice(ms); hanger((x, y, z - .115), q); coat((x, y, z - .15), q, mm, w * R.uniform(.92, 1), h * R.uniform(.88, 1.04), 'cloth_white' if mm in ('cloth_navy', 'cloth_char', 'cloth_grey') and R.random() < .6 else None, k=COAT if not trousers else TROUSERS, n=20, depth=.034)
def drawers(x1, y0, y1, z0, z1, n, m='walnut_lt'):
    for i in range(n): a, b = z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n; slab(x1 - .5, x1, y0, y1, a + .004, b - .004, m, .003, grain='y'); slab(x1, x1 + .02, (y0 + y1) / 2 - .11, (y0 + y1) / 2 + .11, b - .06, b - .045, 'black_metal', .002)
def gbox(loc, s, m='black'): box(s, (loc[0], loc[1], loc[2] + s[2] / 2), m, .006); box((s[0] + .012, s[1] + .012, .05), (loc[0], loc[1], loc[2] + s[2] - .02), m, .005); box((.004, .05, .03), (loc[0] + s[0] / 2 + .004, loc[1], loc[2] + s[2] * .5), 'brass', .001, 1)
def build():
    shell(W, D, H, 'darkwood'); X = .72
    # the clothes wall (x = 0)
    slab(0, .03, 0, D, 0, H, 'walnut_lt', 0, grain='z'); bays = [(.1, 1.55), (1.6, 3.05), (3.1, 4.55), (4.6, 5.62), (5.67, 7.0), (7.05, 8.4)]
    for y in [.05] + [b for _, b in bays]: slab(0, X, y, y + .05, 0, H, 'walnut', .003)
    slab(0, X, 0, D, 0, .12, 'walnut_dk', .003); slab(0, X, 0, D, 3.55, H, 'walnut', .003); shelf = lambda y0, y1, z, x=X - .02, m='walnut': slab(.03, x, y0, y1, z - .045, z, m, .003, grain='y')
    for i, (y0, y1) in enumerate(bays):
        c = (y0 + y1) / 2
        with light_by('none'): slab(.62, .635, y0 + .02, y1 - .02, 3.53, 3.545, 'led_warm', 0)
        area((.6, c, 3.5), (.35, c, 0), (.1, y1 - y0), 30, '#ffe0bd'); shelf(y0, y1, .16)
        if i in (0, 1, 2, 4):
            shelf(y0, y1, 3.0); shelf(y0, y1, 1.75); [gbox((.36, c + dy, 3.0), (.42, .46, .3), 'black') for dy in (-.32, .32)]
            with light_by('none'): slab(.6, .615, y0 + .02, y1 - .02, 2.94, 2.953, 'led_warm', 0)
            area((.58, c, 2.92), (.3, c, 1.8), (.06, y1 - y0), 17, '#ffdcb4'); rail(y0 + .06, y1 - .06, .37, 2.85, 7, h=.82 if i != 4 else .72, ms=CL if i != 4 else ('cloth_white', 'cloth_grey', 'cloth_blue', 'cloth_char'))
        if i in (0, 2): drawers(X - .02, y0, y1, 1.05, 1.7, 2); shopper((.4, c - .25, .16), .5, .24, .56, pi / 2); shopper((.38, c + .38, .16), .36, .18, .42, pi / 2)
        if i == 1: shelf(y0, y1, 1.42); z = 1.42; [folded((.36, c + dy, 1.42), .4, .3, .05, m, .05) for dy, m in ((-.4, 'cloth_navy'), (0, 'cloth_grey'), (.4, 'cloth_white'))]; rail(y0 + .08, y1 - .08, .37, 1.33, 8, ('cloth_char', 'cloth_navy', 'cloth_beige', 'cloth_grey'), .78, .3, trousers=True)
        if i == 4: drawers(X - .02, y0, y1, 1.0, 1.7, 2); [pair((.42, y0 + .25 + k * .28, .16), 0, up='leather_brn' if k % 2 else 'cloth_white', sole='dark') for k in range(4)]
        if i == 3:   # glass shelves
            for z in (.75, 1.3, 1.85, 2.4, 2.95): slab(.03, X - .05, y0, y1, z - .012, z, 'glass_edge', 0, mode='none')
            for z, ms in ((1.85, ('cloth_white', 'knit_grey', 'cloth_beige')), (1.3, ('cloth_grey', 'cloth_char', 'cloth_navy')), (2.4, ('cloth_blue', 'cloth_grey'))):
                q = z
                for m in ms: q = folded((.36, c + R.uniform(-.02, .02), q), .42, .5, .085, m, R.uniform(-.04, .04))
            gbox((.36, c, .75), (.4, .5, .2), 'leather_brn'); gbox((.36, c, .16), (.42, .6, .34), 'dark'); gbox((.36, c - .2, 2.95), (.3, .3, .2), 'black'); ring((.36, c + .22, 3.0), .06, .016, 'brass', (0, 0, 0)); box((.006, y1 - y0 - .02, 3.36), (X, c, .16 + 1.68), 'glass_tint', 0)
        if i == 5: rail(y0 + .1, y1 - .1, .37, 3.35, 5, ('cloth_char', 'cloth_grey', 'cloth_navy', 'cloth_beige'), 1.35); [pair((.42, y0 + .3 + k * .33, .16), 0, up=u, sole='dark') for k, u in enumerate(('cloth_white', 'leather_brn', 'leather_brn'))]
    # the trainers (y = D)
    x0, x1, z0, z1, dp = 1.35, 5.75, .3, 3.75, .5; slab(0, x0, D - .72, D, 0, H, 'walnut', .003); slab(x0, x1 + .05, D - .72, D, z1, H, 'walnut', .003); slab(x0, x1 + .05, D - .72, D, 0, z0, 'walnut_dk', .003); slab(x1 + .05, 6.75, D - .72, D, 0, H, 'walnut', .003); slab(x0, x1, D - .04, D, z0, z1, 'walnut_lt', 0, grain='z')
    ups = ('cloth_white', 'cloth_white', 'linen_cream', 'cloth_grey', 'cloth_beige', 'cloth_navy', 'cloth_blk', 'cloth_green', 'cloth_char', 'knit_grey'); acc = (None, None, 'cloth_grey', 'leather_brn', 'cloth_navy', 'cloth_beige'); n = 0
    for k in range(3):
        a = x0 + (x1 - x0) * k / 3; b = x0 + (x1 - x0) * (k + 1) / 3; [slab(q - .02, q + .02, D - .7, D - .02, z0, z1, 'black_metal', .002) for q in (a, b)]; cols = 3; cx = (a + b) / 2
        for yy in (D - .68,): led((a + .03, yy, z0 + .03), (a + .03, yy, z1 - .03), 'led_soft', .008)
        area(((a + b) / 2, D - .62, z1 - .03), ((a + b) / 2, D - .2, 0), (b - a, .08), 34, '#ffe4c6')
        for r in range(7):
            z = z0 + .01 + r * .49; big = k == 2 and r == 4
            if r: slab(a + .02, b - .02, D - .62, D - .04, z - .012, z, 'glass_edge', 0, mode='none')
            if k == 2 and r == 5: continue
            if not big: area((cx, D - .36, z + .46), (cx, D - .36, 0), (b - a - .1, .3), 4.2, '#ffe2c2')
            if big: st.star = (cx, D - .38, z + .1); continue
            for c in range(cols): u = R.choice(ups); ac = R.choice(acc); pair((a + .28 + c * (b - a - .56) / (cols - 1), D - .36, z), -pi / 2 - .32, up=u, acc=ac if ac != u else None, sole='rubber_white' if R.random() < .8 else 'tan')
    slab(x0, x1, D - .7, D - .69, z0, z1, 'glass', 0)
    sx, sy, sz = st.star; spot((sx, sy - .1, sz + 1.0), (sx, sy, sz), 60, 46, .5, '#fff2e0', r=.02); area((sx, sy - .2, sz + .85), (sx, sy, sz), (.4, .2), 9, '#ffeeda')
    with dyn('star', (sx, sy, sz)): sneaker((sx, sy, sz), .35, 'linen_cream', 'rubber_white', 'leather_brn', 1.5, True); lathe([(0, -.012), (.3, -.012), (.3, -.003), (0, -.003)], (sx, sy, sz), 'brass', 48)
    # the window slit, and the wall beside it
    window((6.75, D), (7.75, D), 0, H, 1, 3.6); slab(7.75, W, D - .3, D, 0, H, 'walnut', .003); panels((W, D - .33), (7.75, D - .33), 0, H, cols=2, rows=(.3, .68)); area((7.25, D + .45, H / 2), (6.8, 4, .6), (1.0, H), 420, '#dfeaff', 'day'); outside(6, 9, (7.25, D + 1.6, 2.5), (pi / 2, 0, 0)); sun((-.38, -.62, -.46), 10, '#ffd9a8', 1.2)
    panels((0, .04), (W, .04), 0, H, cols=7, rows=(.3, .68)); panels((W - .04, 0), (W - .04, D), 0, H, cols=6, rows=(.3, .68))
    # the rug and the island
    slab(1.9, 7.9, 1.85, 6.85, 0, .016, 'rug', .006); ix0, ix1, iy0, iy1, t = 2.75, 5.65, 3.85, 5.35, 1.0; slab(ix0, ix1, iy0, iy1, t - .06, t, 'calacatta', .003, grain='x'); slab(ix0, ix0 + .06, iy0, iy1, .016, t - .06, 'calacatta', .003, grain='z'); slab(ix1 - .06, ix1, iy0, iy1, .016, t - .06, 'calacatta', .003, grain='z')
    slab(ix0 + .06, ix1 - .06, iy0 + .72, iy1 - .03, .05, t - .06, 'walnut_lt', .003); mid_ = (ix0 + ix1) / 2; zs = (.05, .345, .64, .935)
    for c, (a, b) in enumerate(((ix0 + .065, mid_ - .004), (mid_ + .004, ix1 - .065))):
        for r in range(3):
            if c == 1 and r == 2: continue
            slab(a, b, iy0 + .03, iy0 + .75, zs[r] + .004, zs[r + 1] - .004, 'walnut_lt', .003, grain='x'); slab((a + b) / 2 - .13, (a + b) / 2 + .13, iy0 + .015, iy0 + .032, zs[r + 1] - .05, zs[r + 1] - .035, 'black_metal', .002)
    a, b, o = mid_ + .012, ix1 - .072, .62; y = iy0 + .03 - o; [slab(p, q, c, d, zs[2] + .01, zs[3] - .012, 'walnut_lt', .003, grain=g) for p, q, c, d, g in ((a, b, y, y + .02, 'x'), (a, a + .016, y, iy0 + .7, 'y'), (b - .016, b, y, iy0 + .7, 'y'))]; slab(a, b, y, iy0 + .7, zs[2] + .01, zs[2] + .025, 'walnut_lt', 0); slab((a + b) / 2 - .13, (a + b) / 2 + .13, y - .016, y, zs[3] - .06, zs[3] - .045, 'black_metal', .002)
    for q, (m, dx) in enumerate((('cloth_char', .3), ('cloth_grey', .66), ('cloth_navy', 1.02))): z = zs[2] + .025; [folded((a + dx, y + .3, z + k * .06), .33, .42, .06, m, R.uniform(-.05, .05)) for k in range(3 if q else 2)]
    tee = both([(0, .95), (.07, .965), (.11, .995), (.22, .97), (.36, .9), (.5, .66), (.38, .58), (.29, .68), (.285, .3), (.29, 0)]); cutout(tee, .82, .72, 'img:tee', (3.72, 4.16, t + .004), (-pi / 2, 0, .42), .016, 44, wr=.007); cutout(tee, .82, .72, 'cloth_blk', (3.72, 4.16, t + .003), (-pi / 2, 0, .42), .012, 30); glasses((4.55, 4.35, t), .5)
    for x, y_, w, h, r in ((6.15, 4.15, .5, .62, .55), (6.72, 4.85, .44, .56, .5), (6.8, 4.1, .42, .5, .62)): shopper((x, y_, .016), w, w * .46, h, r)
    # the rail
    p, q = Vector((6.35, 6.35, 0)), Vector((7.75, 5.65, 0)); u = (q - p).normalized(); v = Vector((-u.y, u.x, 0)); zt = 1.86
    for e in (p, q): tube(spline([e - v * .3, e + Vector((0, 0, .03)), e + v * .3], 6), .017, 'black_metal', 10); rod(e + Vector((0, 0, .03)), e + Vector((0, 0, zt - .06)), .017, 'black_metal')
    tube(spline([p + Vector((0, 0, zt - .08)), p + Vector((0, 0, zt - .02)) + u * .03, p + u * .1 + Vector((0, 0, zt)), q - u * .1 + Vector((0, 0, zt)), q + Vector((0, 0, zt - .02)) - u * .03, q + Vector((0, 0, zt - .08))], 6), .017, 'black_metal', 10); rod(p + Vector((0, 0, .2)), q + Vector((0, 0, .2)), .014, 'black_metal'); rz = math.atan2(u.y, u.x) + pi / 2
    with light_by('vert'):
     for i, m in enumerate(('cloth_grey', 'cloth_navy', 'cloth_beige', 'cloth_char', 'cloth_grey', 'cloth_white')): e = p + u * (.15 + i * .165); hanger((e.x, e.y, zt - .115), rz); coat((e.x, e.y, zt - .15), rz, m, .54, .88, 'cloth_white' if i < 4 else None, n=34)
    # the tracksuit turns gently on its hanger
    e = p + u * (1.36)
    with dyn('track', (e.x, e.y, zt)): hanger((e.x, e.y, zt - .115), rz - .75); coat((e.x, e.y, zt - .15), rz - .75, 'cloth_navy', .56, .72, n=44, stripe='rubber_white', zip_=True); cutout(TROUSERS, .36, .86, 'cloth_navy', (e.x, e.y, zt - 1.7), (0, 0, rz - .75), .035, 40, True, folds=20); c_, s_ = cos(rz - .75), sin(rz - .75); [tube([(e.x + c_ * sx * .36 * a - s_ * -.022, e.y + s_ * sx * .36 * a + c_ * -.022, zt - 1.7 + .86 * b) for a, b in ((.47, .96), (.455, .72), (.4, .3), (.35, .02))], .006, 'rubber_white', 6, flat=.5) for sx in (-1, 1)]
    ta = (e.x, e.y, zt - .5)
    # the mirror
    mx, my, r = 8.75, 6.75, -pi * .72 + pi; lean = .1; f = Matrix.Translation((mx, my, 0)) @ Matrix.Rotation(r + pi, 4, 'Z') @ Matrix.Rotation(-lean, 4, 'X'); at = lambda a, b, c: tuple(f @ Vector((a, b, c))); e_ = f.to_euler()
    for a, b, c, d, z0_, z1_ in ((-.37, -.34, -.015, .015, .05, 2.05), (.34, .37, -.015, .015, .05, 2.05), (-.37, .37, -.015, .015, .05, .08), (-.37, .37, -.015, .015, 2.02, 2.05)): box((b - a, d - c, z1_ - z0_), at((a + b) / 2, 0, (z0_ + z1_) / 2), 'black_metal', .003, rot=e_)
    plane(.68, 1.94, at(0, -.004, 1.05), 'chrome', (Matrix.Rotation(r + pi, 4, 'Z') @ Matrix.Rotation(-lean + pi / 2, 4, 'X')).to_euler(), smooth=None); [rod(at(s * .33, .01, 1.6), (Vector(at(s * .33, .62, 0)) * Vector((1, 1, 0))), .012, 'black_metal') for s in (-1, 1)]
    for x, y in ((3.4, 4.6), (5.0, 4.6)): area((x, y, H - .1), (x, y, 0), (1.3, .12), 75, '#fff0dc')
    for x, y in ((6.8, 5.6), (2, 2.4), (7.5, 2.8)): spot((x, y, H - .05), (x, y, 0), 110, 75, .9, '#ffe6c8')
    cam((9.05, .75, 3.95), (4.45, 5.4, .95), 42, (-32, 34), (5, 50), (.3, 1.05), phone=dict(at=[4.7, .95, -5.4])); probe((4.6, 3.4, 1.8), (.6, 0, 0), (W, D - .6, H))
    anchor((3.72, 4.5, t + .06), (4.9, 3.1, 2.0)); anchor((6.55, 4.3, .55), (8.1, 2.9, 1.35)); anchor((sx, sy, sz + .16), (sx + .25, sy - 1.7, sz + .35)); anchor(ta, (8.2, 4.1, 1.55), (ta[0], ta[1], ta[2] - .1))
    meta(hour='golden', walk=dict(size=[W, D], start=[7.3, 2.0], look=[4, 6], block=[[0, 0, .8, D], [0, 8.2, 6.8, D], [2.7, 3.2, 5.75, 5.4], [5.75, 3.7, 7.1, 5.2], [6.2, 5.4, 7.95, 6.6], [8.3, 6.3, 9.3, 7.3]])); return dict(size=2048)
