# The gym: the bag, the gloves, the medals, the weights, the treadmill, the golf bag.
from props import *
W, D, H = 10.2, 9.2, 4.9
def chain(a, b, m='steel', s=.02):
    a, b = Vector(a), Vector(b); L = (b - a).length; n = max(2, int(L / (s * 1.5))); d = (b - a) / n; q = (b - a).to_track_quat('Z', 'Y')
    for i in range(n):
        c = a + d * (i + .5); M_ = q.to_matrix() @ Matrix.Rotation(pi / 2 * (i % 2), 3, 'Z'); tube([c + M_ @ Vector((cos(t) * s * .5, 0, sin(t) * s * .95)) for t in [2 * pi * j / 8 for j in range(8)]], s * .16, m, 5, True)
def dumbbell(loc, r, L, rot=0, m='rubber_blk'):
    c, s = cos(rot), sin(rot); at = lambda x: (loc[0] + c * x, loc[1] + s * x, loc[2]); e = Euler((0, pi / 2, rot)); cyl(.014, L, loc, 'steel', rot=e, seg=12)
    for k in (-1, 1): lathe([(0, -.045), (r * .8, -.045), (r, -.03), (r, .03), (r * .8, .045), (0, .045)], at(k * (L / 2 - .045)), m, 6 if r > .055 else 20, e, smooth=30); lathe([(0, 0), (r * .5, 0), (r * .52, -.002)], at(k * (L / 2 + .002)), 'gunmetal', 16, Euler((0, pi / 2 * k, rot)))
def glove(at, flip=1):
    T_ = Matrix.Translation(at) @ Matrix.Rotation(.25 * flip, 4, 'Y') @ Matrix.Rotation(pi, 4, 'X'); g = lambda x, y, z: tuple(T_ @ Vector((x * flip, y, z)))
    grid(22, 18, lambda u, v: g(*(lambda a, w, c, z: (cos(a) * w + c, sin(a) * w * .8, z))(2 * pi * u, np.interp(v, (0, .12, .3, .42, .6, .8, .93, 1), (.052, .058, .055, .062, .09, .095, .06, .002)), .02 * sin(v * 3), v * .31)), 'leather_red', closeu=True, smooth=180); tube(spline([g(-.05, -.02, .13), g(-.105, -.03, .17), g(-.11, -.03, .23), g(-.07, -.03, .27)], 6), lambda u: .036 * (1 - .35 * u) * (1 - (2 * abs(u - .5)) ** 6 * .5), 'leather_red', 14); lathe([(.056, 0), (.061, .004), (.061, .06), (.056, .064)], g(0, 0, .02), 'cloth_white', 24, T_.to_euler(), scale=(1, .82, 1))
def build():
    shell(W, D, H, 'oak')
    panels((.04, D), (.04, 0), 0, H, cols=7, rows=(.32, .74))
    # left wall x = 0: bag, gloves, rack, then the marble with the medals
    mz0, mz1 = 4.55, 6.75; slab(0, .22, mz0, mz1, 0, H, 'calacatta', .002, grain='z')
    # the back wall y = D: a stretch of walnut, then glass
    panels((3.4, D - .04), (.02, D - .04), 0, H, cols=3, rows=(.32, .74)); slab(0, .02, mz1, D, 0, H, 'walnut', 0); window((3.55, D), (8.3, D), 0, H, 2, 3.7); slab(3.35, 3.6, D - .3, D + .1, 0, H, 'walnut_dk', .003); slab(8.3, W, D - .5, D, 0, H, 'walnut_dk', .003); panels((W, D - .5), (8.3, D - .5), 0, H, cols=2, rows=(.32, .74)); area((5.95, D + .45, H / 2), (5.6, 4, .6), (4.7, H), 1500, '#dfeaff', 'day'); outside(D + 6, 9, (5.9, D + 1.6, 2.5), (pi / 2, 0, 0)); sun((-.5, -.66, -.5), 9, '#ffd9a8', 1.2)
    panels((0, .04), (W, .04), 0, H, cols=7, rows=(.32, .74)); panels((W - .04, 0), (W - .04, D), 0, H, cols=6, rows=(.32, .74))
    slab(0, 5.2, 0, 5.75, 0, .022, 'rubber', .006, grain='x')
    # the bag, on its chains
    bx, by, top = 1.05, 1.95, 2.62; cyl(.09, .03, (bx, by, H - .015), 'black_metal'); r = .29
    with dyn('bag', (bx, by, H - .03)):
        chain((bx, by, H - .03), (bx, by, 3.42), s=.032); lathe([(0, -.05), (.035, -.04), (.028, .05), (0, .06)], (bx, by, 3.38), 'brass', 20)
        lathe([(0, 0), (r * .86, 0), (r * .97, .02), (r, .06), (r * 1.01, .5), (r * .985, 1.0), (r, 1.5), (r * 1.01, 1.9), (r * .97, 1.98), (r * .82, 2.0), (0, 1.985)], (bx, by, top - 2.0), 'leather_bag', 40, fn=lambda a, i: 1 + .012 * sin(a * 3 + i)); [lathe([(r * 1.012, 0), (r * 1.024, .006), (r * 1.024, .05), (r * 1.012, .056)], (bx, by, top - z), 'leather_brn', 40) for z in (.16, 1.9)]
        for i in range(4): a = pi / 2 * i + .5; e = (bx + cos(a) * r * 1.03, by + sin(a) * r * 1.03, top - .06); chain(e, (bx, by, 3.34), s=.028); box((.012, .075, .26), (bx + cos(a) * r * 1.02, by + sin(a) * r * 1.02, top - .16), 'leather_brn', .004, rot=(0, 0, a)); ring(e, .022, .005, 'brass', (pi / 2, 0, a))
    # gloves on their hook
    gx, gy, gz = .1, 3.32, 3.02; box((.02, .07, .16), (gx - .01, gy, gz), 'brass', .006); tube(spline([(gx, gy, gz + .02), (gx + .1, gy, gz - .01), (gx + .13, gy, gz + .05)], 6), .011, 'brass', 10)
    with dyn('gloves', (gx + .1, gy, gz)):
        for s in (-1, 1): glove((gx + .14, gy + s * .14, gz - .42 - .06 * (s > 0)), s); [tube(spline([(gx + .1, gy + .01 * k, gz), (gx + .1, gy + s * .07 + .015 * k, gz - .22), (gx + .14, gy + s * .14 + .02 * k, gz - .43)], 6), .004, 'cloth_white', 5) for k in (-1, 1)]
    # the dumbbells
    ry0, ry1 = 2.95, 4.45
    for y in (ry0, ry1): tube([(1.12, y, .05), (.3, y, 1.42)], .032, 'black_metal', 4); tube([(.3, y, .05), (.42, y, 1.2)], .028, 'black_metal', 4); slab(.18, 1.24, y - .04, y + .04, .022, .07, 'black_metal', .006)
    for z, x, r_, n in ((.42, .92, .078, 4), (.84, .68, .066, 5), (1.24, .44, .052, 6)):
        for dx in (-.09, .07): box((.045, ry1 - ry0, .03), (x + dx, (ry0 + ry1) / 2, z + dx * -.35), 'black_metal', .004)
        for i in range(n): y = ry0 + (ry1 - ry0) * (i + .5) / n; dumbbell((x, y, z + .07), r_, .3 + r_, .06 * (i % 2))
    # medals
    rz, ra, rb = 3.05, mz0 + .3, mz1 - .3; slab(.22, .27, ra, rb, rz - .06, rz + .06, 'walnut', .004, grain='y'); cs = ('blue', 'red', 'orange', 'green', 'red', 'cloth_blue', 'rubber_white', 'blue', 'lime', 'yellow', 'red', 'cloth_blue', 'orange', 'red', 'blue')
    for i, m in enumerate(cs):
        y = ra + .06 + (rb - ra - .12) * i / (len(cs) - 1); L = R.uniform(.44, .62); rod((.27, y, rz), (.315, y, rz + .008), .006, 'brass', 8); z1 = rz - L
        for d, dz in ((.3, 0), (.308, .012)): o = grid(3, 12, lambda u, v, d=d: (d + .006 * sin(v * 5 + i), y + (u - .5) * .036 * (1 - .5 * max(0, v - .8) * 5) + .006 * sin(v * 4 + i), rz + .01 - v * L), m, smooth=80); thicken(o, .0015)
        lathe([(0, -.004), (.04, -.004), (.044, 0), (.044, .004), (.038, .003), (.034, .005), (.012, .008), (0, .008)], (.312, y + .006 * sin(4 + i), z1 - .04), ('gold', 'silver', 'copper', 'gold')[i % 4], 36, (0, pi / 2, 0)); ring((.31, y + .006 * sin(4 + i), z1 + .006), .008, .002, 'gold', (pi / 2, 0, pi / 2))
    # the shelf
    sz = 1.95; slab(1.1, 3.3, D - .46, D - .05, sz - .05, sz, 'walnut', .003, grain='x'); towel_roll((1.72, D - .27, sz), .72, .095, .0, 'cloth_beige'); [lathe([(.096, -.012), (.099, 0), (.096, .012)], (1.72 + k, D - .27, sz + .095), 'black_matte', 32, (0, pi / 2, 0)) for k in (-.2, .2)]
    z = sz; 
    for k in range(3): z = folded((2.72, D - .26, z), .52, .33, .06, 'towel')
    for dx, dz in ((-.1, 0), (.1, 0), (0, .09)): towel_roll((2.72 + dx, D - .26, z + dz), .32, .052, pi / 2)
    # the bench
    ox, oy = 3.45, 3.75; f = Matrix.Translation((ox, oy, .022)) @ Matrix.Rotation(-.12, 4, 'Z'); at = lambda a, b, c: tuple(f @ Vector((a, b, c))); m = 'gunmetal'   # head toward -x
    def pad(c, s, tilt): soft(s, at(*c), 'leather_blk', (f @ Matrix.Rotation(tilt, 4, 'Y')).to_euler(), .03, .012, .004, piping='black')
    pad((.36, 0, .5), (.42, .3, .085), -.1); pad((-.13, 0, .84), (.86, .3, .085), .98); pad((-.47, 0, 1.36), (.36, .3, .085), .98)
    for a, b, r_ in (((-.85, 0, .05), (.78, 0, .05), .03), ((.62, 0, .05), (.3, 0, .44), .028), ((-.45, 0, .06), (-.2, 0, .62), .022), ((-.1, 0, .06), (.12, 0, .46), .026), ((-.42, 0, 1.18), (.12, 0, .46), .024), ((.55, 0, .44), (.92, 0, .24), .024)): tube([at(*a), at(*b)], r_, m, 4)
    for x, w in ((-.85, .34), (.78, .24)): tube([at(x, -w, .04), at(x, w, .04)], .032, m, 4); [box((.08, .05, .08), at(x, s * w, .04), 'rubber_blk', .008) for s in (-1, 1)]
    for p, x, z_ in ((0, .92, .24), (1, .6, .4)): cyl(.052, .2, at(x, .16, z_), 'leather_blk', rot=(pi / 2, 0, -.12)); cyl(.052, .2, at(x, -.16, z_), 'leather_blk', rot=(pi / 2, 0, -.12)); rod(at(x, -.28, z_), at(x, .28, z_), .014, 'steel')
    [box((.03, .05, .06), at(-.36 + k * .07, 0, .1), m, .003) for k in range(5)]; rod(at(-.2, 0, .55), at(-.2, -.13, .55), .009, 'brass'); ball(.02, at(-.2, -.14, .55), 'brass', 12)
    # the treadmill, facing the city
    tx, ty = 5.0, 6.6; Lx, wy = .47, 1.0; slab(tx - Lx, tx + Lx, ty - wy, ty + wy, .1, .2, 'black', .02, 3); [slab(tx + s * Lx - (.09 if s > 0 else 0), tx + s * Lx + (0 if s > 0 else .09), ty - wy, ty + wy * .72, .2, .235, 'dark', .012, 3) for s in (-1, 1)]; [slab(tx + s * (Lx + .0) - .02, tx + s * Lx + .02, ty - wy, ty + wy, .06, .13, 'silver_dk', .008) for s in (-1, 1)]
    with light_by('vert'): pass
    slab(tx - Lx + .09, tx + Lx - .09, ty - wy + .02, ty + wy * .72, .19, .212, 'rubber_blk', .002); cyl(.045, .76, (tx, ty - wy + .03, .165), 'gunmetal', rot=(0, pi / 2, 0)); soft((.98, .56, .2), (tx, ty + wy * .86, .27), 'black', r=.07, crown=.03, wr=0)
    with dyn('belt', (tx, ty, .2135)): [box((.16, .012, .0012), (tx + dx, ty - .75 + i * .46, .2135), 'grey', 0) for i in range(4) for dx in (-.14, .14)]
    for s in (-1, 1): tube(spline([(tx + s * .45, ty + .72, .16), (tx + s * .45, ty + .78, .8), (tx + s * .43, ty + .72, 1.24)], 8), .036, 'silver_dk', 8, flat=1.5); tube(spline([(tx + s * .43, ty + .74, 1.2), (tx + s * .44, ty + .45, 1.16), (tx + s * .44, ty + .1, 1.1)], 8), .03, 'black', 12)
    soft((.98, .3, .11), (tx, ty + .76, 1.24), 'black', (-.35, 0, 0), .045, .01, 0); lathe([(0, 0), (.03, 0), (.032, .012), (0, .014)], (tx, ty + .62, 1.292), 'red_gloss', 24, (-.35, 0, 0)); prism(rrect(.82, .5, .03), .035, (tx, ty + .885, 1.58), 'black', (pi / 2 - .28, 0, pi), .006); q = Euler((pi / 2 - .28, 0, 0)); plane(.76, .44, (tx, ty + .842, 1.568), 'img:run@glow', q, uv=None)
    [cyl(.03, .5, (tx + s * .22, ty + .7, 1.31), 'dark', rot=(0, pi / 2, 0), seg=16) for s in (0,)]; [cyl(.03, .04, (tx + s * .4, ty - wy + .1, .03), 'rubber_blk', rot=(0, pi / 2, 0), seg=20) for s in (-1, 1)]; [cyl(.035, .04, (tx + s * .4, ty + wy - .06, .036), 'rubber_blk', rot=(0, pi / 2, 0), seg=20) for s in (-1, 1)]
    # the golf bag
    gx, gy = 7.1, 6.05; m = 'leather_blk'; tilt = (.05, .1, 0); lathe([(0, 0), (.17, 0), (.178, .02), (.178, .09), (.165, .11), (.17, .2), (.2, .45), (.195, .7), (.165, .85), (.17, .95), (.178, 1.02), (.165, 1.05), (.15, 1.03), (.14, .8), (0, .8)], (gx, gy, 0), m, 40, tilt, fn=lambda a, i: 1 + .05 * cos(2 * a) * (3 < i < 9))
    for dx, dy, dz, s in ((-.17, -.1, .36, (.17, .24, .44)), (.12, -.17, .42, (.24, .16, .5)), (.02, -.19, .74, (.22, .11, .17)), (.19, .06, .33, (.14, .22, .36))): soft(s, (gx + dx, gy + dy, dz), m, (0, .06, math.atan2(dy, dx) * .0), .06, .02, .012); tube([(gx + dx - s[0] * .3, gy + dy - s[1] * .52, dz + s[2] * .2), (gx + dx + s[0] * .3, gy + dy - s[1] * .52, dz + s[2] * .25)], .004, 'brass', 5)
    tube(spline([(gx + .19, gy + .02, .95), (gx + .34, gy - .02, .75), (gx + .33, gy - .02, .45), (gx + .2, gy, .28)], 8), .026, m, 8, flat=.35); lathe([(.171, 0), (.182, .01), (.182, .05), (.171, .06)], (gx + .09, gy - .045, .93), 'gunmetal', 40, tilt)
    for i in range(9):
        a = 2 * pi * i / 9 + .3; rr = .1 if i < 8 else .02; b = (gx + .08 + rr * cos(a), gy - .04 + rr * sin(a), .8); L = R.uniform(.42, .72); t = (b[0] + .1 * cos(a) * L + .06 * L, b[1] + .1 * sin(a) * L - .03, b[2] + L); rod(b, t, .0055, 'chrome', 8); q = Euler((0, 0, a + 1.2))
        if i % 3 == 0: ball(.052, (t[0] + .03 * cos(a), t[1] + .03 * sin(a), t[2] + .01), 'black_gloss' if i else 'chrome', 20, (1.1, .8, .62))
        else: prism([(0, 0), (.075, .012), (.09, .055), (.06, .062), (0, .022)], .012, t, 'chrome', (pi / 2, 0, a + 1.2), .003)
    for x, y in ((2.6, 2.6), (5, 6.2), (3.4, 4.6), (8, 5), (7, 2.4)): area((x, y, H - .1), (x, y, 0), (.9, .9), 60, '#ffeedb')
    for y in (3.3, mz0 + 1.1): spot((1.5, y, H - .05), (.1, y, 2.6), 150, 60, .8, '#ffe4c4')
    spot((2.6, D - 1.4, H - .05), (2.4, D, 2), 90, 60, .8, '#ffe4c4')
    cam((9.2, .85, 3.9), (4.0, 5.35, 1.05), 42, (-34, 34), (5, 50), (.3, 1.05), phone=dict(at=[3.4, 1.2, -5.0])); probe((4.8, 4.6, 1.8), (0, 0, 0), (W, D, H))
    anchor((.34, (ra + rb) / 2, 2.72), (2.5, 4.9, 2.5), (.3, (ra + rb) / 2, 2.62)); anchor((gx * 0 + .24, 3.32, 2.55), (1.75, 2.75, 2.55), (.24, 3.32, 2.56)); anchor((gx, gy, 1.05), (7.7, 3.9, 1.6), (gx, gy, .85))
    meta(hour='golden', walk=dict(size=[W, D], start=[7.4, 2.6], look=[2.6, 5.6], block=[[.6, 1.5, 1.5, 2.4], [0, 2.8, 1.35, 4.6], [2.4, 3.3, 4.7, 4.2], [4.35, 5.45, 5.65, 7.8], [6.7, 5.65, 7.5, 6.45]])); return dict(size=2048)
