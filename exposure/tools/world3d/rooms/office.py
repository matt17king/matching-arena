# The office: three shirts on the wall, the desk, the mic, the scarf on the chair.
from props import *
W, D, H = 10.4, 9.2, 4.9
def shirt_frame(img, x, z, w=1.12, h=1.36):
    y = D - .115; at = frame(None, w, h, (x, y, z), (0, 0, 0), 'black', .034, .07); cutout(SHIRT, w * .84, h * .72, 'img:' + img, (x, y - .008, z - h * .37), depth=.016, n=64, wr=.0045)
    box((w - .05, .003, h - .05), (x, y - .034, z), 'glass', 0); spot((x, D - 1.5, H - .06), (x, D, z), 95, 34, .8, '#ffe0b8')
def chair(x, y, rot):
    f = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'); at = lambda a, b, c: tuple(f @ Vector((a, b, c))); m = 'leather_brn'; q = lambda rx: (rx, 0, rot)   # sits facing -y
    for i in range(5): a = 2 * pi * i / 5 + .3; tube([at(0, 0, .1), at(cos(a) * .3, sin(a) * .3, .055)], lambda u: .026 - .008 * u, 'black_metal', 8, flat=.7); ball(.032, at(cos(a) * .31, sin(a) * .31, .032), 'black', 12)
    cyl(.035, .36, at(0, 0, .26), 'gunmetal'); soft((.6, .58, .15), at(0, -.02, .5), m, q(-.04), .07, .035, .012); lean = -.2
    for z, w, h, y0 in ((.76, .58, .34, .29), (1.08, .56, .33, .36), (1.37, .5, .27, .42)): soft((w, .15, h), at(0, y0, z), m, q(lean), .07, 0, .014)
    grid(16, 12, lambda u, v: ((u - .5) * .64 * (1 - .2 * v ** 3) * (1 - max(0, v - .85) ** 2 * 12), .1 + .075 * cos((u - .5) * pi) + v * .2, v * .9), 'walnut_dk', at(0, .26, .54), (0, 0, rot))
    for s in (-1, 1): soft((.12, .46, .09), at(s * .37, .0, .74), m, q(0), .045, .02, .008); tube(spline([at(s * .3, .1, .46), at(s * .4, .12, .56), at(s * .38, .1, .7)], 5), .02, 'black_metal', 8)
    grid(9, 40, lambda u, v: (lambda t: ((u - .5) * .2 + .01 * sin(t * 7), *(np.interp(t, (0, .5, .58, .66, 1), (.2, .33, .42, .52, .6)), np.interp(t, (0, .5, .58, .66, 1), (.62, 1.47, 1.535, 1.49, 1.0))) ))(v) , 'img:scarf', at(-.03, 0, 0), (0, 0, rot), uv=None) if 0 else None
    P = spline([(0, .16, .72), (0, .235, 1.0), (0, .3, 1.28), (0, .345, 1.47), (0, .41, 1.535), (0, .5, 1.48), (0, .52, 1.25), (0, .52, 1.02)], 7); n = len(P)
    o = grid(9, n, lambda u, v: (lambda p: ((u - .5) * .2 + .012 * sin(v * 9), p[1] - .012 * cos((u - .5) * 6), p[2]))(P[round(v * (n - 1))]), 'img:scarf', at(.02, -.03, 0), (0, 0, rot), uv=None); thicken(o, .008)
    for i in range(22): xx = -.095 + .19 * i / 21; rod(at(.02 + xx, .125 - .012 * cos(xx * 30), .725), at(.02 + xx + R.uniform(-.006, .006), .10, .665), .0032, 'cloth_white', 5)
    return at
def build():
    shell(W, D, H, 'oak')
    window((0, 0), (0, 2.6), 0, H, 1, 3.6); window((0, 4.3), (0, D - .25), 0, H, 2, 3.6)
    slab(-.3, .5, 2.6, 4.3, 0, H, 'walnut_dk', .003); panels((.5, 4.3), (.5, 2.6), 0, H, cols=1, rows=(.28, .72)); panels((0, 4.33), (.5, 4.33), 0, H, cols=1, rows=(.28, .72)); panels((.5, 2.57), (0, 2.57), 0, H, cols=1, rows=(.28, .72)); slab(-.12, .24, D - .28, D, 0, H, 'walnut_dk')
    panels((W, D - .04), (.2, D - .04), 0, H, cols=9, rows=(.26, .6)); panels((0, .04), (W, .04), 0, H, cols=7, rows=(.3, .68)); panels((W - .04, 0), (W - .04, D), 0, H, cols=6, rows=(.3, .68))
    for i, n in enumerate(('shirt_foden', 'shirt_yamal', 'shirt_bruno')): shirt_frame(n, 3.05 + i * 1.62, 2.72)
    # marble let into the floor, cut by brass
    x0, x1, y0, y1 = 1.1, 8.3, .35, 4.05; slab(x0, x1, y0, y1, -.01, .004, 'calacatta_fl', 0, grain='x'); ln = lambda a, b, w=.028: box((math.dist(a, b), w, .004), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .0045), 'brass', 0, rot=(0, 0, math.atan2(b[1] - a[1], b[0] - a[0])))
    for a, b in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0)), ((x0, 1.6), (4.3, y1)), ((2.1, y0), (3.0, 3.06)), ((x0, 2.9), (2.6, 2.72)), ((2.45, 1.55), (5.9, 2.0)), ((4.55, y1), (5.35, y0)), ((4.3, y1), (7.6, y0)), ((6.55, y1), (6.2, 1.62)), ((5.0, 2.4), (x1, 2.9)), ((7.1, 2.78), (x1, 1.2))): ln(a, b)
    # the desk
    dx0, dx1, dy0, dy1, t = 2.75, 6.15, 4.7, 5.95, .8; slab(dx0, dx1, dy0, dy1, t - .11, t, 'walnut', .005, grain='x'); s0, s1 = dy0 + .16, dy0 + .4
    slab(dx0 - .001, dx1 + .001, s0, s1, t - .1, t + .002, 'calacatta', .001, grain='x'); slab(dx1 - .001, dx1 + .002, s0, s1, .06, t, 'calacatta', .0005, grain='z')
    for y in (s0, s1): slab(dx0, dx1 + .003, y - .005, y + .005, t - .02, t + .004, 'brass', .001); slab(dx1, dx1 + .004, y - .005, y + .005, .06, t, 'brass', .001)
    slab(dx0 + .02, dx0 + .72, dy0 + .1, dy1 - .08, .05, t - .16, 'walnut', .004); slab(dx1 - .82, dx1, dy0 + .0, dy1, .05, t - .1, 'walnut', .004); slab(dx0 + .7, dx1 - .8, dy1 - .32, dy1 - .28, .3, t - .1, 'walnut_dk', .003); slab(dx1 - .8, dx1 - .06, dy0 - .003, dy0 + .01, .1, t - .16, 'walnut', .003); slab(dx0 + .06, dx1 - .06, dy0 + .14, dy1 - .12, 0, .06, 'black_metal', .003)
    # on it
    lx, ly = 3.15, 5.0; cyl(.12, .022, (lx, ly, t + .011), 'silver_dk', seg=48); tube([(lx, ly, t + .02), (lx + .02, ly, t + .34)], .011, 'silver_dk')
    A = lambda u: (2 * pi * u); f = lambda u, v: ((lambda a, w: (cos(a) * (.2 + .025 * cos(w)), sin(a) * (.15 + .02 * cos(w)), .055 * sin(w) * (1.15 + .5 * sin(a + .5)) + .055 * sin(2 * a + .8)))(A(u), A(v) * .56 - .9 + .9 * sin(A(u))))
    thicken(grid(64, 14, f, 'silver_dk', (lx + .03, ly, t + .44), (0, .18, 0), closeu=True), .012)
    with light_by('none'): tube([(lx + .03 + cos(a) * .172, ly + sin(a) * .125, t + .43 + .055 * sin(2 * a + .8)) for a in [2 * pi * i / 48 for i in range(48)]], .009, 'led_warm', 8, True)
    point((lx + .03, ly, t + .36), 14, '#ffd39c', r=.1)
    a0 = Vector((3.85, 5.6, t)); a1, a2 = a0 + Vector((-.12, .06, .52)), a0 + Vector((.55, -.02, .47)); cyl(.03, .06, a0 + Vector((0, 0, .03)), 'black')
    for d in (-.012, .012): rod(a0 + Vector((d, 0, .05)), a1 + Vector((d, 0, 0)), .006, 'black'); rod(a1 + Vector((0, 0, d)), a2 + Vector((0, 0, d)), .006, 'black')
    for q in (a1, a2, a0 + Vector((0, 0, .08))): ball(.022, q, 'black', 16)
    tube(spline([a1 + Vector((.1, 0, -.01)), a1 + Vector((.3, 0, -.09)), a2 + Vector((-.06, -.02, -.12)), a2 + Vector((.08, -.02, -.13))], 8), .0035, 'black', 6)
    mc = a2 + Vector((.08, -.03, -.06)); lathe([(0, -.09), (.024, -.09), (.027, -.08), (.027, .02), (.029, .022), (.029, .03), (.026, .035), (.027, .06), (.018, .085), (0, .092)], mc, 'gunmetal', 32); tube([(mc[0] + .05 * cos(a), mc[1] + .05 * sin(a), mc[2] + z) for z in (.0,) for a in [2 * pi * i / 24 for i in range(24)]], .004, 'black_metal', 6, True); pf = mc + Vector((.1, -.11, .0)); q = math.atan2(-.11, .1) + pi / 2
    tube([pf + Vector((cos(q) * .075 * cos(a), sin(q) * .075 * cos(a), .075 * sin(a))) for a in [2 * pi * i / 32 for i in range(32)]], .005, 'black', 8, True); lathe([(0, 0), (.074, 0)], pf, 'black_matte', 32, (pi / 2, 0, q)); lathe([(.074, 0), (0, 0)], pf, 'black_matte', 32, (pi / 2, 0, q)); tube(spline([mc + Vector((.02, 0, -.08)), mc + Vector((.08, -.06, -.12)), pf + Vector((0, 0, -.075))], 6), .004, 'black', 6)
    prism(rrect(1.0, .48, .03), .006, (4.75, 5.52, t), 'leather_tan', (0, 0, 0), .002); macbook((4.72, 5.5, t + .006), pi, s=1.12); soft((.2, .3, .03), (4.33, 5.55, t + .02), 'leather_bag', (0, 0, .05), .012, .004, .002)
    plant((5.75, 5.35, t), .23, 30, r=.075, w=.024)
    at = chair(4.85, 6.75, .12)
    # light
    for y0, y1 in ((0.1, 2.5), (4.4, D - .3)): area((-.45, (y0 + y1) / 2, H / 2), (4, (y0 + y1) / 2, .6), (H, y1 - y0), 330 * (y1 - y0), '#dfeaff', 'day')
    outside(D + 6, 9, (-1.6, D / 2, 2.5), (pi / 2, 0, pi / 2)); sun((.72, .3, -.5), 9, '#ffd9a8', 1.2)
    for x, y in ((4.4, 5.2), (6.8, 2.6), (3, 2.4)): spot((x, y, H - .05), (x, y, 0), 85, 70, .9, '#ffe2c0')
    cam((9.3, 1.0, 3.95), (4.5, 5.9, 1.1), 38, (-38, 34), (5, 52), (.3, 1.06), phone=dict(at=[4.8, .95, -6.1])); probe((4.6, 4.2, 1.8), (0, 0, 0), (W, D, H))
    for i in range(3): x = 3.05 + i * 1.62; anchor((x, D - .1, 2.78), (x + .55, D - 2.6, 2.45), (x, D - .1, 2.68))
    anchor(at(.02, .28, 1.3), (5.75, 4.55, 1.65)); anchor(tuple(mc), (4.95, 4.3, 1.55)); anchor((4.72, 5.6, t + .18), (5.5, 4.4, 1.6))
    meta(hour='golden', mirror=['calacatta_fl'], walk=dict(size=[W, D], start=[7.6, 3.4], look=[4.6, 6.4], block=[[2.6, 4.6, 6.3, 6.05], [4.4, 6.3, 5.4, 7.4], [0, 2.5, .6, 4.4]])); return dict(size=2048)
