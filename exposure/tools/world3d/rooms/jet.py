# The jet: cream leather over a sunrise, the laptop, the magazines and the headphones.
from props import *
W, D = 6.4, 12.4
from scipy.interpolate import PchipInterpolator as PC
_t = np.array([0, .16, .34, .5, .66, .82, 1]); _x = np.array([.16, .0, -.04, .06, .55, 1.65, 3.2]); _z = np.array([0, .5, 1.15, 1.75, 2.5, 3.02, 3.18]); FX, FZ = PC(_t, _x), PC(_t, _z)   # half the cabin's curve, floor to crown
def wall(s): return lambda y, t: ((float(FX(t)) if s < 0 else W - float(FX(t))), y, float(FZ(t)))
def seat(*a):
    with light_by('vert'): seat_(*a)
def seat_(x, y, rot):  # faces -y before turning
    f = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'); at = lambda a, b, c: tuple(f @ Vector((a, b, c))); q = lambda rx=0: (rx, 0, rot); L, S = 'leather_cream', 'walnut'
    slab_ = box((.44, .5, .12), at(0, .02, .06), 'black_metal', .01, rot=q()); soft((.6, .62, .2), at(0, -.04, .34), L, q(), .055, .035, .007); soft((.58, .1, .24), at(0, -.35, .24), L, q(.08), .04, 0, .005)
    for z, h, y0 in ((.7, .5, .3), (1.05, .3, .37), (1.28, .2, .42)): soft((.54, .15, h), at(0, y0, z), L, q(-.2), .055, .0, .007, piping=None)
    for s in (-1, 1):
        soft((.13, .7, .1), at(s * .37, -.02, .6), L, q(), .045, .012, .004); prism([(-.36, .1), (.34, .1), (.5, .5), (.62, 1.0), (.48, 1.02), (.34, .66), (.18, .56), (-.36, .56)], .035, at(s * .43 + (.0175 if s > 0 else -.0175) * 1, 0, 0), S, (pi / 2, 0, rot + pi / 2), .006); box((.006, .05, .09), at(s * .452, -.2, .46), 'copper', .003, 1, q()); soft((.12, .16, .42), at(s * .25, .42, 1.18), L, (-.2, 0, rot + s * .45), .045, 0, .003)
    grid(18, 14, lambda u, v: at((u - .5) * .84 * (1 - .22 * v ** 2), .42 + .06 * cos((u - .5) * pi) + v * .2, .12 + v * 1.18), S, smooth=80)
def table(x0, x1, y, w=.92, z=.72): prism([(a, b) for a, b in rrect(x1 - x0, w, .16, 8)], .045, ((x0 + x1) / 2, y, z - .045), 'marquina', bev=.008); cyl(.06, z - .05, (x1 - .32, y, (z - .05) / 2), 'black_metal'); cyl(.2, .02, (x1 - .32, y, .01), 'black_metal'); return z
def build():
    slab(-.1, W + .1, -.1, D + .1, -.1, 0, 'carpet_jet', 0); ys = [1.0 + 1.45 * i for i in range(8)]; T0 = .36
    for s in (-1, 1):
        o = pierced((0, D), (.17, .56), [(y, T0, .25, .092) for y in ys], wall(s), 'cream_wall', 220, 26); grid(80, 24, lambda u, v: wall(s)(u * D, .575 + v * .425), 'cream_wall', smooth=80); grid(60, 6, lambda u, v: wall(s)(u * D, v * .17), 'dark', smooth=80)
        for y in [.28 + 1.45 * i for i in range(9)]: P = [wall(s)(y, t) for t in np.linspace(.18, 1, 22)]; tube([(p[0] + (.002 if s < 0 else -.002), p[1], p[2]) for p in P], .004, 'grey', 5)
        rail = [wall(s)(0, t) for t in (.555, .58)]; e = 1 if s < 0 else -1; slab(min(rail[0][0], rail[0][0] + e * .05), max(rail[0][0], rail[0][0] + e * .05), 0, D, rail[0][2] - .01, rail[0][2] + .09, 'walnut', .006, grain='y')
        a, b = (0, .3) if s < 0 else (W - .3, W); slab(a, b, 0, D, .5, .55, 'walnut', .01, grain='y'); slab(a, b - .04 if s < 0 else b, 0, D, 0, .5, 'dark', .004) if s < 0 else slab(a + .04, b, 0, D, 0, .5, 'dark', .004); [tube([(((a + b) / 2) + .045 * cos(q), y + .72, .552) for y_ in (0,) for q in [2 * pi * i / 20 for i in range(20)] for q in (q,)] if 0 else [(((a + b) / 2) + .045 * cos(2 * pi * i / 20), y + .72 + .045 * sin(2 * pi * i / 20), .552) for i in range(20)], .005, 'copper', 6, True) for y in ys[:-1]]
        for y in ys:
            R_ = lambda k, off: [(lambda p: (p[0] - e * off, p[1], p[2]))(wall(s)(y + .25 * k * np.sign(cos(q)) * abs(cos(q)) ** .62, T0 + .092 * k * np.sign(sin(q)) * abs(sin(q)) ** .62)) for q in [2 * pi * i / 40 for i in range(40)]]
            rr = [R_(1.0, 0), R_(.97, -.012), R_(.93, .0), R_(.84, .07), R_(.8, .11), R_(.74, .12)]; n = 40; vs = [p for r in rr for p in r]; me = bpy.data.meshes.new('w'); me.from_pydata(vs, [], [[a_ * n + i, a_ * n + (i + 1) % n, (a_ + 1) * n + (i + 1) % n, (a_ + 1) * n + i] for a_ in range(5) for i in range(n)]); me.update(); put(me, 'white', smooth=60)
            me = bpy.data.meshes.new('g'); me.from_pydata(R_(.75, .118), [], [list(range(n))]); me.update(); put(me, 'glass_win', smooth=None)
            p = wall(s)(y, T0); area((p[0] - e * .2, y, p[2] + .02), (W / 2, y, .9), (.36, .48), 95 if s < 0 else 60, '#ffe6cc' if s < 0 else '#dce8ff', 'day'); o = plane(.6, .8, (p[0] - e * .5, y, p[2]), 'skycard_dawn' if s < 0 else 'skycard', (pi / 2, 0, pi / 2), uv=None, smooth=None); o['mode'] = 'extern'
        for y in np.linspace(1, D - 1, 6): p = wall(s)(y, .93); area((p[0], y, p[2] - .06), (W / 2, y, 0), (.1, 1.9), 17, '#ffe6c8')
    grid(80, 4, lambda u, v: (2.95 + .5 * v, u * D, 3.165), 'cream', smooth=80)
    with light_by('none'): [slab(2.98 + k * .4, 2.995 + k * .4, .2, D - .2, 3.15, 3.158, 'led_soft', 0) for k in (0, 1)]
    # the two ends
    def bulkhead(y, sgn, m='walnut'):
        P = [(float(FX(t)), float(FZ(t))) for t in np.linspace(0, 1, 40)]; poly = P + [(W - x, z) for x, z in reversed(P)][1:]; me = bpy.data.meshes.new('b'); me.from_pydata([(x, y, z) for x, z in poly], [], [list(range(len(poly)))[::-sgn]]); me.update(); put(me, m, smooth=None)
    bulkhead(D, 1); bulkhead(.02, -1); yb = D - 1.75; seg = lambda a, b, c, d, z0, z1, m, **k: slab(a, b, c, d, z0, z1, m, .004, **k)
    P = [(float(FX(t)), float(FZ(t))) for t in np.linspace(0, .985, 40)]; poly = P + [(2.95, 0)]; me = bpy.data.meshes.new('b2'); me.from_pydata([(x, yb, z) for x, z in poly] + [(x, yb + .06, z) for x, z in poly], [], [list(range(len(poly)))[::-1], list(range(len(poly), 2 * len(poly)))]); me.update(); put(me, 'walnut', smooth=None); seg(2.9, 2.96, yb, yb + .1, 0, 3.12, 'walnut'); slab(2.945, 2.965, yb - .012, yb, 0, 3.12, 'copper', .002); [slab(.5, 2.9, yb - .004, yb + .002, z, z + .004, 'black', 0) for z in (.9, 2.1)]
    # the galley: marble, glasses, the machine
    seg(2.9, 2.96, yb + .1, D, 0, 3.1, 'walnut'); gx0, gx1 = 2.98, 4.5; slab(gx0, gx1, D - .7, D, 0, .92, 'walnut', .004); slab(gx0, gx1, D - .74, D, .92, .97, 'calacatta', .004, grain='x'); slab(gx0, gx1, D - .03, D - .01, .97, 2.4, 'calacatta', 0, grain='x'); slab(gx0, gx1, D - .7, D, 2.4, 3.1, 'walnut', .003); slab(gx1, gx1 + .06, D - .75, D, 0, 3.1, 'walnut', .003); [slab(gx0 + .3 + k * .02, gx0 + .75, D - .712, D - .7, .16 + k * .25, .38 + k * .25, 'walnut_dk', .003) for k in range(3)]
    for z in (1.5, 1.95): slab(gx0, gx1, D - .36, D - .02, z - .03, z, 'walnut_lt', .003, grain='x'); [lathe([(0, .004), (.03, .004), (.034, .1), (.036, .13), (.034, .13), (.028, .012), (0, .012)] if i % 2 else [(0, 0), (.03, .002), (.004, .008), (.004, .09), (.03, .12), (.034, .19), (.032, .19), (.026, .12), (0, .1)], (gx0 + .15 + i * .105, D - .2 + .05 * (i % 2), z), 'glass', 18) for i in range(12)]
    area(((gx0 + gx1) / 2, D - .4, 2.38), ((gx0 + gx1) / 2, D - .2, 0), (1.3, .1), 34, '#ffe3c0'); mx = gx0 + .32; box((.2, .3, .36), (mx, D - .35, 1.15), 'black', .016); box((.2, .14, .06), (mx, D - .55, 1.29), 'black_metal', .012); cyl(.032, .07, (mx, D - .56, 1.02), 'white', r2=.038, seg=24); tube(spline([(4.1, D - .16, .97), (4.1, D - .16, 1.24), (4.1, D - .28, 1.3), (4.1, D - .36, 1.2)], 7), .012, 'brass', 10); slab(3.9, 4.3, D - .5, D - .22, .971, .974, 'steel', 0)
    slab(4.62, 5.5, D - .05, D - .02, 0, 2.25, 'walnut', .004); [slab(a, b, D - .07, D - .02, 0, 2.3, 'walnut_dk', .003) for a, b in ((4.57, 4.62), (5.5, 5.55))]; slab(4.57, 5.55, D - .07, D - .02, 2.25, 2.3, 'walnut_dk', .003); rod((4.74, D - .1, 1.02), (4.88, D - .1, 1.02), .011, 'copper', 10)
    # seats and tables
    y1, y2 = 3.55, 7.7; z = table(.32, 2.05, y1); table(.32, 2.05, y2)
    for y in (y1, y2):
        for x in (.82, 1.74): seat(x, y - 1.02, pi); seat(x, y + 1.02, 0)
    macbook((.86, y1 + .0, z), pi - .35, s=1.05); prism(rrect(.2, .27, .015), .025, (1.18, y1 - .2, z), 'leather_brn', (0, 0, .2), .006); slab(1.05, 1.3, y1 - .21, y1 - .2, z + .025, z + .027, 'copper', 0) if 0 else None
    for s in (-1, 1): grid(8, 4, lambda u, v: (1.58 + s * (.012 + .12 * u), y1 - .2 + (v - .5) * .19, z + .008 + .014 * sin(u * pi) ** .7 * (1 - u * .4)), 'paper', smooth=80)
    slab(1.44, 1.72, y1 - .3, y1 - .1, z, z + .007, 'leather_brn', .002); rod((1.76, y1 - .3, z + .006), (1.8, y1 - .16, z + .006), .005, 'black', 8); tumbler((1.72, y1 + .16, z), None, .036, .13); lathe([(0, .009), (.033, .009), (.034, .09), (0, .09)], (1.72, y1 + .16, z), 'glass', 24); cyl(.045, .006, (1.72, y1 + .16, z + .002), 'copper')
    q = .46
    for m in ('cloth_white', 'cloth_navy', 'cloth_navy'): q = folded((1.74, y1 + .98, q), .36, .3, .035, m, .08)
    grid(28, 10, lambda u, v: (1.74 + cos(2 * pi * u) * .092 * cos(v * pi / 2) ** .7, y1 + .98 + sin(2 * pi * u) * .1 * cos(v * pi / 2) ** .7, q + .012 + .1 * sin(v * pi / 2)), 'cloth_navy', closeu=True, smooth=180); thicken(grid(14, 5, lambda u, v: (1.74 + (u - .5) * .17, y1 + .98 - .08 - .085 * v * (1 - (2 * u - 1) ** 2 * .45), q + .014 + .012 * (2 * u - 1) ** 2 * -1 + .012), 'leather_brn', smooth=80), .004)
    duffel((2.62, y1 + 1.0, 0), .56, .165, .35, 'leather_tan'); sneaker((2.72, y1 + .22, 0), .5, 'cloth_white', s=1.05, fine=True); sneaker((2.88, y1 + .36, 0), .75, 'cloth_white', s=1.05, fine=True)
    slab(2.32, 2.345, .3, yb - .1, 0, .004, 'copper', 0); slab(2.32, 2.92, yb - .125, yb - .1, 0, .004, 'copper', 0)
    # the credenza, and the sofa along the other side
    cx0, cx1, cy0, cy1 = 5.35, 6.05, 7.6, 10.4; slab(cx0 + .04, cx1, cy0 + .04, cy1 - .04, .05, .66, 'walnut_lt', .004, grain='y'); slab(cx0, cx1 + .1, cy0, cy1, .66, .71, 'walnut', .005, grain='y'); [slab(cx0 + .022, cx0 + .04, cy0 + .05 + i * .69, cy0 + .05 + (i + 1) * .69 - .01, .1, .6, 'walnut_lt', .003, grain='y') for i in range(4)]
    z2 = .71; z3 = books((5.66, 9.3, z2), 5, 1.45, .3, .23, ('white', 'dark', 'paper'), 'cover2'); hx, hy = 5.66, 8.6; tube(spline([(hx + .085 * cos(a), hy + .1 * sin(a), z2 + .022 + .012 * sin(a)) for a in np.linspace(-.1, pi + .1, 9)], 5), .012, 'dark', 10); [(ball(.044, (hx + s * .085, hy - .035, z2 + .034), 'dark', 20, (.62, 1, .78)), lathe([(.026, -.01), (.036, 0), (.026, .01)], (hx + s * .06, hy - .035, z2 + .034), 'leather_blk', 24, (0, pi / 2, 0))) for s in (-1, 1)]
    lx, ly = 5.7, 7.95; cyl(.1, .015, (lx, ly, z2 + .008), 'copper'); cyl(.032, .36, (lx, ly, z2 + .19), 'copper'); lathe([(0, .5), (.15, .49), (.17, .46), (.17, .38), (.16, .38), (.15, .46), (0, .47)], (lx, ly, z2), 'copper', 48); point((lx, ly, z2 + .37), 22, '#ffcf98', r=.08); lathe([(0, .384), (.15, .384)], (lx, ly, z2), 'led_soft', 32, smooth=None)
    lb = light_by('vert'); lb.__enter__()
    for i in range(3): y = 3.0 + i * 1.25; soft((.82, 1.23, .24), (5.4, y, .34), 'leather_cream', r=.05, crown=.04, wr=.01); soft((.24, 1.23, .56), (5.82, y, .7), 'leather_cream', (0, .16, 0), .07, 0, .01); soft((.2, 1.2, .2), (5.9, y, 1.02), 'leather_cream', (0, .16, 0), .07, 0, .006)
    [soft((.95, .2, .58), (5.5, y, .4), 'leather_cream', r=.06, crown=.01, wr=.005) for y in (2.27, 6.23)]; lb.__exit__(None, None, None); slab(5.0, 6.0, 2.2, 6.3, .02, .22, 'walnut', .008)
    sun((.86, -.12, -.5), 10, '#ffc78a', 1.4)
    cam((5.35, .55, 2.55), (1.75, 5.6, .75), 50, (-16, 20), (2, 38), (.3, 1.0), phone=dict(at=[1.7, .75, -4.6])); probe((3.3, 5.2, 1.5), (0, 0, 0), (W, D, 3.15))
    anchor((.86, y1, z + .26), (2.3, y1 - 1.2, 1.5), (1.0, y1, z + .06)); anchor((5.66, 9.3, z3 + .16), (4.3, 8.0, 1.5), (5.66, 9.2, z2 + .04)); anchor((hx, hy, z2 + .2), (4.5, 7.6, 1.4), (hx, hy, z2 + .02))
    meta(outside='jet', hour='rise', hours=False, exposure=1.05, air=dict(dir=[-.86, -.12]), keep=[.7, .5, -11.5, 5.75, 2.75, -.35], walk=dict(size=[W, D], start=[3.8, 1.6], look=[2.6, 8], block=[[0, 0, 2.35, 5.25], [0, 6, 2.35, 9.4], [0, yb - .1, 3.1, D], [2.9, D - .9, 4.6, D], [4.9, 2.1, W, 6.4], [5.2, 7.5, W, 10.5], [2.4, 4.0, 3.1, 4.9]])); return dict(size=2048)
