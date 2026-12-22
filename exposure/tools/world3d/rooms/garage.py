# The garage: the car in its gold box, the helmet and the passes on the shelf, the bike, the spikes, the racket bag.
from vehicles import *
W, D, H = 10.6, 10.4, 4.4
def helmet(c, r=.15, face=0):
    q = (0, 0, face); f = Matrix.Rotation(face, 3, 'Z'); at = lambda x, y, z: tuple(Vector(c) + f @ Vector((x, y, z)))
    def shell_(u, v, g=1): a = 2 * pi * u; p = -.95 + v * 2.5; x, y, z = cos(a) * cos(p), sin(a) * cos(p), sin(p); x *= 1.12 if x > 0 else 1.05; return at(x * r * g, y * r * .92 * g, z * r * (1.0 if z > 0 else 1.05) * g + r * .95)
    grid(48, 30, shell_, 'yellow', closeu=True, smooth=80); W_ = lambda u, v, g=1.018: shell_((-.19 + .38 * u) % 1, (.95 + (.02 + .5 * v)) / 2.5, g); grid(22, 9, W_, 'glass_car', smooth=80); grid(30, 3, lambda u, v: W_(-.06 + 1.12 * u, -.12 + .1 * v, 1.012), 'black', smooth=80)
    for k, m in ((1.02, 'red'), (1.022, 'green')): grid(22, 3, lambda u, v: W_(u, k + .12 + v * .09 + (.14 if m == 'green' else 0), 1.006), m, smooth=80)
    lathe([(.0, 0), (r * .62, 0), (r * .66, .012), (r * .5, .05), (r * .7, .09)], at(0, 0, -.045), 'black', 32)
def bike(o, u, z, m='gunmetal'):  # flat against a wall. o: middle, u: direction of travel along the wall
    U = Vector(u); Z = Vector((0, 0, 1)); P = lambda a, b, c=0: Vector(o) + U * a + Z * b + U.cross(Z) * c; rr = .335; rw, fw, bb, hd, st, ht = P(-.49, 0), P(.5, 0), P(-.08, -.06), P(.36, .5), P(-.2, .47), P(.385, .38); q = Vector(U.cross(Z)).to_track_quat('Z', 'Y').to_euler()
    for c in (rw, fw):
        lathe([(rr - .05, -.012), (rr - .02, -.013), (rr, 0), (rr - .02, .013), (rr - .05, .012), (rr - .055, 0), (rr - .05, -.012)], c, 'carbon', 56, q); lathe([(0, -.03), (.02, -.03), (.02, .03), (0, .03)], c, 'silver_dk', 16, q)
        for i in range(20): a = 2 * pi * i / 20; rod(c + (U * cos(a) + Z * sin(a)) * .018, c + (U * cos(a + .25) + Z * sin(a + .25)) * (rr - .05), .0014, 'steel', 4)
    for a, b, r in ((bb, st, .017), (st + Z * -.03, hd, .016), (bb, ht, .024), (hd, ht, .02), (bb, rw, .011), (st + Z * -.05, rw, .008), (ht, fw, .014), (st, st + (st - bb).normalized() * .18, .013)): rod(a, b, r, m, 12)
    s = st + (st - bb).normalized() * .19; soft((.25, .1, .035), s, 'black', (0, 0, math.atan2(U.y, U.x)), .016, .004, 0); h = hd + Z * .05; rod(hd, h + U * .08, .013, 'black', 10); [tube(spline([h + U * .08 + U.cross(Z) * k * .0, h + U * .08 + U.cross(Z) * k * .19, h + U * .17 + U.cross(Z) * k * .2, h + U * .18 - Z * .09 + U.cross(Z) * k * .2, h + U * .09 - Z * .13 + U.cross(Z) * k * .21], 6), .013, 'black', 8) for k in (-1, 1)]
    lathe([(.075, -.002), (.088, 0), (.075, .002)], bb, 'black', 32, q); [rod(bb, bb + U * k * .12 + Z * k * -.11, .011, 'black') for k in (-1, 1)]; [tube([bb + Z * k * .085, rw + Z * k * .045], .003, 'dark', 5) for k in (-1, 1)]; lathe([(0, -.012), (.05, -.01), (.03, .012)], rw, 'steel', 24, q)
def build():
    slab(0, W, 0, D + 7, -.12, 0, 'concrete', 0, grain='y'); plane(W, D, (W / 2, D / 2, H), 'black_matte', (pi, 0, 0), lmw=.3)
    slats((.0, D), (.0, 0), 0, H); panels((0, .02), (W, .02), 0, H, cols=6, rows=(.5,), m='walnut_dk'); panels((W - .02, 0), (W - .02, D), 0, H, cols=6, rows=(.5,), m='walnut_dk')
    # the back wall: marble, the glass doors with the other car behind them, then battens
    m0, g0, g1, gz = 3.35, 5.05, 8.0, 2.75; slab(0, m0, D - .02, D + .1, 0, H, 'marquina', .001, grain='z'); slab(m0 + .004, g0, D - .02, D + .1, 0, H, 'marquina', .001, grain='z'); slab(g0, g1, D - .02, D + .1, gz, H, 'marquina', .001, grain='z'); slab(m0 - .002, m0 + .006, D - .024, D, 0, H, 'black', 0)
    for x in (g0 + .03, (g0 + g1) / 2 - .05, (g0 + g1) / 2 + .05, g1 - .03): slab(x - .03, x + .03, D - .06, D + .06, 0, gz, 'alu_frame', .004)
    for z in (.03, gz - .05): slab(g0, g1, D - .06, D + .06, z - .03, z + .05, 'alu_frame', .004)
    plane(g1 - g0, gz, ((g0 + g1) / 2, D, gz / 2), 'glass_win', (pi / 2, 0, 0), smooth=None); slab(2.6, 2.7, D + .1, D + 7, 0, 3.4, 'concrete_lt', 0); slab(9.4, 9.5, D + .1, D + 7, 0, 3.4, 'concrete_lt', 0); slab(2.6, 9.5, D + 7, D + 7.1, 0, 3.4, 'concrete_lt', 0); plane(7, 7, (6, D + 3.6, 3.4), 'black_matte', (pi, 0, 0), lmw=.2)
    sports_car((6.5, D + 3.3, 0), pi / 2 + pi, 'paint_car2', 'carbon', 0); area((6.4, D + 3.2, 3.3), (6.4, D + 3.2, 0), (.4, 4), 170, '#eaf0ff'); 
    with light_by('none'): slab(6.3, 6.5, D + 1.3, D + 5.3, 3.36, 3.38, 'led_white', 0)
    for y in (D + 1.0, D + 5.6): slab(4.4, 8.6, y, y + .07, 0, .003, 'paint_gold', 0)
    slats((W, D - .0), (g1 + .02, D - .0), 0, H)
    # the car, the box round it, the long light over it
    cx, cy = 4.95, 4.75; sports_car((cx, cy, 0), pi / 2)
    b = (cx - 1.62, cx + 1.62, cy - 2.95, cy + 2.95); [slab(*q, 0, .003, 'paint_gold', 0) for q in ((b[0], b[1], b[2], b[2] + .08), (b[0], b[1], b[3] - .08, b[3]), (b[0], b[0] + .08, b[2], b[3]), (b[1] - .08, b[1], b[2], b[3]))]
    lx, lz, y0, y1 = 3.55, 3.35, 2.3, 7.5; slab(lx - .07, lx + .07, y0, y1, lz, lz + .1, 'black_metal', .006); [rod((lx, y, lz + .1), (lx, y, H), .004, 'steel', 6) for y in (y0 + .7, y1 - .7)]
    with light_by('none'): slab(lx - .055, lx + .055, y0 + .02, y1 - .02, lz - .012, lz, 'led_white', 0)
    area((lx, (y0 + y1) / 2, lz - .03), (lx + .5, (y0 + y1) / 2, 0), (.12, y1 - y0 - .1), 520, '#fff1e2')
    for x in (6.1, 8.0): area((x, 4.9, H - .1), (x - .3, 4.9, 0), (.16, 5.5), 420, '#fff3e6')
    # the shelf
    sx, sz, s0, s1 = .42, 1.5, 2.55, 6.1; slab(.03, sx, s0, s1, sz - .07, sz, 'walnut_lt', .004, grain='y'); led((sx - .06, s0 + .05, sz - .078), (sx - .06, s1 - .05, sz - .078), 'led_soft', .01, 0, energy=45, at=(.1, (s0 + s1) / 2, 0)) if 0 else area((sx - .1, (s0 + s1) / 2, sz - .08), (0, (s0 + s1) / 2, .3), (.05, s1 - s0), 26, '#ffd9b0')
    helmet((.26, 2.92, sz + .05), .165, .5)
    for y, m, card in ((3.62, 'red', ('white', 'red')), (4.24, 'blue', ('white', 'blue'))): at = frame(None, .48, .82, (.12, y, sz + .41), (0, 0, pi / 2), 'black', .03, .06); box((.42, .004, .76), (.135, y, sz + .41), 'dark', 0, rot=(0, 0, pi / 2)); lanyard((.15, y, sz + .72), m, .17, .36, (0, 0, pi / 2), card)
    frame('poster', .8, 1.12, (.13, 5.18, sz + .56), (0, 0, pi / 2), 'black', .026, .03)
    for y in (2.95, 3.95, 5.2): spot((1.5, y, H - .05), (.1, y, sz + .3), 170, 42, .8, '#ffe8cf')
    bike((.36, 7.6, 2.35), (0, 1, 0), 0); spot((1.9, 7.6, H - .05), (.1, 7.6, 2.3), 190, 55, .8, '#ffeedd'); [box((.3, .03, .03), (.18, 7.6 + k, 2.88), 'black_metal', .005) for k in (-.12, .12)]
    # the shoe rack
    x0, x1, yy = 1.7, 3.25, D - .42; [slab(x, x + .03, yy + dy, yy + dy + .03, 0, .72, 'black_metal', .004) for x in (x0, x1 - .03) for dy in (-.2, .2)]
    for z in (.2, .6): [rod((x0, yy + dy, z), (x1, yy + dy, z), .011, 'black_metal', 8) for dy in (-.19, -.09, .01, .11, .21)]
    for x, z, u, s, a in ((2.05, .612, 'cloth_grey', 'rubber_white', 'orange'), (2.75, .612, 'blue', 'rubber_white', 'cloth_navy'), (2.1, .212, 'orange', 'lime', 'red')): pair((x, yy, z), -pi / 2 - .3, up=u, sole=s, acc=a, s=1.12)
    spot((2.5, D - 1.8, H - .05), (2.5, D - .1, .9), 260, 55, .8, '#fff0de')
    # the bench on the right, and the hooks above it
    bx0, bx1 = 8.2, 10.4; by = D - .5; slab(bx0, bx1, D - .58, D - .05, .5, .57, 'walnut_lt', .004, grain='x'); slab(bx0, bx0 + .07, D - .58, D - .05, 0, .5, 'walnut_lt', .004); duffel((8.72, by + .17, .57), .54, .16, .12, 'leather_brn', False); duffel((9.45, by + .17, .57), .46, .165, -.1, 'leather_bag', False); pair((9.1, by + .1, 0), -pi / 2, up='leather_brn', sole='rubber_white')
    for x in (8.5, 9.1, 9.75): box((.05, .02, .09), (x, D - .045, 2.42), 'brass', .004); tube(spline([(x, D - .05, 2.43), (x, D - .13, 2.41), (x, D - .14, 2.47)], 5), .01, 'brass', 8)
    with dyn('racket', (9.1, D - .12, 2.44)): cutout(both([(0, 1), (.12, .99), (.2, .9), (.24, .78), (.48, .52), (.5, .3), (.4, .08), (.2, 0), (0, 0)]), .42, .86, 'cloth_blk', (9.1, D - .12, 1.46), (0, .06, 0), .075, 40, True, .003); tube(spline([(9.1, D - .12, 2.44), (8.94, D - .16, 2.1), (8.9, D - .2, 1.7), (9.0, D - .19, 1.52)], 7), .016, 'cloth_blk', 8, flat=.3); [cutout([(-.5, 0), (.5, .25), (.5, 1), (-.5, .75)], .05, .05, 'rubber_white', (9.0 + k * .062, D - .206, 1.72 + k * .03), (0, 0, 0), .001, 6) for k in range(4)]
    spot((9.2, D - 1.6, H - .05), (9.2, D - .1, 1.3), 300, 60, .8, '#ffe9d2')
    cam((9.7, .55, 3.85), (4.3, 5.75, .95), 43, (-32, 36), (4, 46), (.3, 1.05), phone=dict(at=[4.7, .9, -5.0])); probe((7.2, 3.2, 1.5), (0, 0, 0), (W, D, H))
    anchor((cx + .1, cy - .6, 1.32), (7.9, .9, 1.35), (cx, cy - .3, .7)); anchor((.26, 2.92, sz + .44), (1.7, 2.0, sz + .5), (.26, 2.95, sz + .2)); anchor((.2, 3.93, sz + .55), (2.0, 3.5, sz + .55), (.14, 3.93, sz + .42)); anchor((2.45, yy, .92), (3.3, D - 2.3, 1.35), (2.45, yy, .55)); anchor((9.1, D - .2, 1.98), (8.75, D - 2.3, 1.95), (9.1, D - .1, 1.92)); anchor((9.1, by + .1, 1.08), (8.6, D - 2.5, 1.35), (9.1, by + .15, .72))
    meta(mirror=['concrete'], outside='none', hours=False, exposure=1.35, metal=1.15, walk=dict(size=[W, D], start=[8.6, 2.6], look=[4.4, 5.4], block=[[cx - 1.05, cy - 2.4, cx + 1.05, cy + 2.45], [0, 2.4, .5, 6.2], [1.6, D - .8, 3.4, D], [8.1, D - .7, W, D]])); return dict(size=2048, layers=[('lamp', [(('lamp',), True)])])
