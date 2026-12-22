# Piccadilly Circus at dusk, just after the rain. Here +x is right and +y is up the street, away from you.
from vehicles import *
SHAFT = (-15.2, -10.4, -17.6, -13.2)   # the way down to the Underground
def wall_frame(a, b):  # along the wall, up it, and out of it. Faces the right hand side of a -> b
    a, b = Vector((*a, 0)), Vector((*b, 0)); u = (b - a).normalized(); n = Vector((u.y, -u.x, 0)); ang = math.atan2(u.y, u.x)
    def bx(x0, x1, d0, d1, z0, z1, m, bev=0): p = a + u * (x0 + x1) / 2 + n * (d0 + d1) / 2; return box((x1 - x0, abs(d1 - d0), z1 - z0), (p.x, p.y, (z0 + z1) / 2), m, bev, rot=(0, 0, ang))
    def at(x, d, z): p = a + u * x + n * d; return (p.x, p.y, z)
    return bx, at, ang, (b - a).length
Q = random.Random(12)
def lit(p=.4): return Q.choice(('win_warm', 'win_warm', 'glow_win')) if Q.random() < p else 'win_dk'
def window_(bx, at, ang, x, w, z0, z1, arch=False, glow=None, bars=(2, 4), D=.28):
    m = glow or lit(); mode = 'none' if m != 'win_dk' else None
    if mode:
        with light_by('none'): plane(w, z1 - z0, at(x, -D, (z0 + z1) / 2), m, (pi / 2, 0, ang), smooth=None)
    else: plane(w, z1 - z0, at(x, -D, (z0 + z1) / 2), m, (pi / 2, 0, ang), smooth=None)
    for i in range(bars[0] + 1): k = x - w / 2 + w * i / bars[0]; bx(k - .035, k + .035, -D, -D + .07, z0, z1, 'white')
    for i in range(bars[1] + 1): k = z0 + (z1 - z0) * i / bars[1]; bx(x - w / 2, x + w / 2, -D, -D + (.09 if i == bars[1] // 2 else .06), k - .03, k + .03, 'white')
    bx(x - w / 2 - .16, x + w / 2 + .16, 0, .2, z0 - .16, z0, 'portland'); [bx(x + s * (w / 2 + .09) - .09, x + s * (w / 2 + .09) + .09, 0, .09, z0, z1, 'portland') for s in (-1, 1)]
    if arch: tube([at(x + cos(a) * (w / 2 + .14), .06, z1 + .02 + sin(a) * (w * .3 + .12)) for a in np.linspace(0, pi, 14)], .13, 'portland', 6); prism([(cos(a) * w / 2, sin(a) * w * .3) for a in np.linspace(0, pi, 14)], .04, at(x, .02, z1), 'portland', (pi / 2, 0, ang), 0); bx(x - .14, x + .14, 0, .24, z1 + w * .3 - .1, z1 + w * .3 + .36, 'portland')
    else: bx(x - w / 2 - .2, x + w / 2 + .2, 0, .2, z1 + .05, z1 + .24, 'portland')
def facade(a, b, bays, floors, ground=4.6, top='mansard', shops=None, ends=True):  # floors: (height, window height, arched)
    bx, at, ang, L = wall_frame(a, b); w = L / bays; z = ground
    for k, (h, wh, arch) in enumerate(floors):
        ww = min(1.35, w * .46); z0 = z + .75; z1 = z0 + wh
        for i in range(bays):
            c = (i + .5) * w; bx(i * w, c - ww / 2, -.4, 0, z, z + h, 'portland'); bx(c + ww / 2, (i + 1) * w, -.4, 0, z, z + h, 'portland'); bx(c - ww / 2, c + ww / 2, -.4, 0, z, z0, 'portland'); bx(c - ww / 2, c + ww / 2, -.4, 0, z1, z + h, 'portland'); window_(bx, at, ang, c, ww, z0, z1, arch, bars=(2, 6 if wh > 2.4 else 4))
            if k == 0 and arch: [rod(at(c + d, .42, z0 - .1), at(c + d, .42, z0 + .75), .014, 'iron', 5) for d in np.linspace(-ww * .7, ww * .7, 9)]; bx(c - ww * .8, c + ww * .8, 0, .5, z0 - .22, z0 - .1, 'portland'); rod(at(c - ww * .72, .42, z0 + .76), at(c + ww * .72, .42, z0 + .76), .022, 'iron', 6)
        if k < 2: [bx(i * w - .24, i * w + .24, 0, .16, ground, z + h, 'portland', .01) for i in range(bays + 1)]
        z += h; bx(-.1, L + .1, -.1, .24, z - .2, z, 'portland'); bx(-.1, L + .1, 0, .14, z - .34, z - .2, 'portland')
    bx(-.2, L + .2, -.4, .55, z, z + .22, 'portland'); bx(-.2, L + .2, -.4, .4, z - .3, z, 'portland'); [bx(i * .5, i * .5 + .2, .2, .48, z - .24, z, 'portland') for i in range(int(L / .5))]; bx(0, L, -.4, 0, z + .22, z + 1.1, 'portland'); bx(-.05, L + .05, -.45, .08, z + 1.1, z + 1.24, 'portland')
    if top == 'mansard':
        p = [at(0, -.5, z + .9), at(L, -.5, z + .9), at(L, -2.2, z + 4.0), at(0, -2.2, z + 4.0), at(0, -9, z + 5.0), at(L, -9, z + 5.0)]; me = bpy.data.meshes.new('roof'); me.from_pydata(p, [], [[0, 1, 2, 3], [3, 2, 5, 4]]); me.update(); put(me, 'slate', smooth=None)
        for i in range(bays):
            c = (i + .5) * w; bx(c - .75, c + .75, -2.4, -.85, z + 1.1, z + 3.1, 'portland'); bx(c - .85, c + .85, -2.5, -.72, z + 3.1, z + 3.25, 'slate'); m = lit(.35)
            with light_by('none' if m != 'win_dk' else 'map'): plane(1.0, 1.4, at(c, -.84, z + 2.1), m, (pi / 2, 0, ang), smooth=None)
            [bx(c + d - .03, c + d + .03, -.85, -.79, z + 1.4, z + 2.8, 'white') for d in (-.5, 0, .5)]; [bx(c - .5, c + .5, -.85, -.79, z + q - .03, z + q + .03, 'white') for q in (1.4, 2.1, 2.8)]
        for c in (L * .12, L * .88): bx(c - .9, c + .9, -4.5, -3.3, z + 3, z + 6.6, 'brick'); [cyl(.14, .6, at(c + d, -3.9, z + 6.9), 'brick', seg=12) for d in (-.6, -.2, .2, .6)]
    # the ground floor: stone piers with shops between them
    for i in range(bays + 1): bx(max(0, i * w - .38), min(L, i * w + .38), -.5, .1, 0, ground, 'portland', .01); bx(max(-.05, i * w - .46), min(L + .05, i * w + .46), 0, .2, 0, .5, 'portland'); [bx(max(0, i * w - .385), min(L, i * w + .385), .1, .115, .9 + j * .62, .93 + j * .62, 'dark') for j in range(5)]
    bx(0, L, -.5, .12, ground - .55, ground, 'portland'); bx(-.1, L + .1, 0, .3, ground - .08, ground + .1, 'portland')
    for i in range(bays):
        kind = (shops or {}).get(i, 'dark' if Q.random() < .45 else 'lit'); shop(bx, at, ang, i * w + .38, (i + 1) * w - .38, ground - .55, kind)
def shop(bx, at, ang, x0, x1, h, kind):
    c, w = (x0 + x1) / 2, x1 - x0; bx(x0, x1, -.35, -.05, h - .55, h, 'iron' if kind != 'couture' else 'black'); bx(x0, x1, -.4, -.1, 0, .35, 'iron')
    if kind == 'dark':
        plane(w, h - .9, at(c, -.32, (h - .55 + .35) / 2), 'win_dk', (pi / 2, 0, ang), smooth=None); [bx(k - .05, k + .05, -.33, -.2, .35, h - .55, 'iron') for k in np.linspace(x0, x1, 4)]; bx(x0, x1, -.33, -.2, h - 1.35, h - 1.25, 'iron'); return
    d = 2.4; plane(w, h, at(c, -d, h / 2), 'walnut_lt' if kind == 'couture' else 'cream', (pi / 2, 0, ang), smooth=None); bx(x0, x1, -d, -.3, .3, .36, 'walnut_lt'); bx(x0 - .05, x0, -d, -.3, .3, h, 'cream'); bx(x1, x1 + .05, -d, -.3, .3, h, 'cream'); bx(x0, x1, -d, -.3, h - .5, h - .42, 'white')
    p, q = at(c, -1.1, h - .56), at(c, -1.5, 0); area(p, q, (w * .8, .5), 95 if kind == 'couture' else 60, '#ffe2bd'); [bx(k - .035, k + .035, -.3, -.18, .35, h - .55, 'iron') for k in (x0 + .035, x1 - .035)]
    plane(w, h - .9, at(c, -.24, (h - .55 + .35) / 2), 'glass_rail', (pi / 2, 0, ang), smooth=None)
    if kind == 'couture':
        o = pic('shopsign', min(w * .8, 3.4), .42, at(c, -.04, h - .28), (pi / 2, 0, ang)); rod(at(x0 + .3, -1.5, 2.75), at(x1 - .3, -1.5, 2.75), .02, 'brass', 8); bx(x0 + .3, x1 - .3, -1.9, -.9, .36, .62, 'walnut_lt', .01)
        for k, m in ((-.3, 'cloth_blue'), (0, 'cloth_beige'), (.3, 'cloth_white')):
            p = at(c + k * w, -1.35, 2.35); hanger(p, ang, 'brass', .4); cutout(SHIRT, .95, .98, m, (p[0], p[1], p[2] - .98), (0, 0, ang), .1, 26, True, .01, folds=14); rod(at(c + k * w, -1.35, .62), at(c + k * w, -1.35, 1.45), .018, 'brass', 8); cyl(.2, .03, at(c + k * w, -1.35, .64), 'brass')
    else:
        for i in range(max(2, int(w / .9))): k = x0 + (i + .5) * w / max(2, int(w / .9)); hh = Q.uniform(.7, 1.5); bx(k - .24, k + .24, -1.6, -1.1, .36, .36 + hh * .5, Q.choice(('white', 'walnut_lt', 'dark'))); (lathe([(0, 0), (.12, 0), (.17, .5), (.13, .8), (.05, .95), (0, .98)], at(k, -1.35, .36 + hh * .5), Q.choice(('cream', 'cloth_beige', 'cloth_navy', 'cloth_green')), 16) if i % 2 == 0 else bx(k - .15, k + .15, -1.5, -1.2, .36 + hh * .5, .7 + hh * .5, Q.choice(('leather_tan', 'orange', 'white'))))
def lamp_post(x, y, h=5.4):
    lathe([(0, 0), (.2, 0), (.2, .2), (.13, .35), (.11, .9), (.075, 1.0), (.055, h - .7), (.09, h - .66), (.05, h - .6), (.05, h - .45), (0, h - .45)], (x, y, .1), 'iron', 16)
    with light_by('none'): ball(.19, (x, y, h - .2), 'globe', 16)
    lathe([(.2, 0), (.21, .03), (.1, .16), (.03, .26), (0, .3)], (x, y, h - .06), 'iron', 16); point((x, y, h - .2), 420, '#ffcf90', r=.2)
def signal(x, y, rot=0):
    cyl(.05, 3.2, (x, y, 1.7), 'iron', seg=10); c, s = cos(rot), sin(rot); box((.3, .22, .92), (x, y, 3.5), 'black_matte', .02, rot=(0, 0, rot))
    for i, m in enumerate(('red_lamp', 'dark', 'dark')): 
        with light_by('none' if i == 0 else 'map'): lathe([(0, .0), (.09, 0)], (x + s * .115, y - c * .115, 3.78 - i * .28), m, 16, (pi / 2, 0, rot), smooth=None)
def bus(loc, yaw):  # a red double-decker, nose along +x
    f = Matrix.Translation(loc) @ Matrix.Rotation(yaw, 4, 'Z'); at = lambda a, b, c: tuple(f @ Vector((a, b, c))); q = f.to_euler(); L, W_, H = 10.6, 2.5, 4.35; hw = W_ / 2
    P = [(-L / 2, .38), (-L / 2, 3.9), (-L / 2 + .3, H - .1), (-L / 2 + .9, H), (L / 2 - 1.5, H), (L / 2 - .75, H - .16), (L / 2 - .32, 3.7), (L / 2 - .05, 2.3), (L / 2, 1.2), (L / 2 - .04, .38)]
    o = prism(P, W_, at(0, hw, 0), 'bus_red', (pi / 2, 0, yaw), .17, 5); prism([(a * .985, b if b > 4 else b) for a, b in P[4:7]] + [(L / 2 - 1.6, 3.6)], .001, at(0, 0, -5), 'bus_red', (pi / 2, 0, yaw), 0) if 0 else None
    dk = lambda a0, a1, z0, z1, m='win_dk', o=.012: [box((a1 - a0, .02, z1 - z0), at((a0 + a1) / 2, s * (hw + o - .004), (z0 + z1) / 2), m, .008, 1, q) for s in (-1, 1)]
    dk(-4.7, 3.9, 2.72, 3.6); dk(-4.3, 2.9, 1.35, 2.18); [box((.05, .03, .86), at(-4.7 + i * 1.23, s * (hw + .02), 3.16), 'bus_red', .004, 1, q) for i in range(8) for s in (-1, 1)]; [box((.05, .03, .82), at(-3.1 + i * 1.23, s * (hw + .02), 1.77), 'bus_red', .004, 1, q) for i in range(5) for s in (-1, 1)]
    with light_by('none'):
        for s in (-1, 1): [box((1.0, .006, .16), at(-4.1 + i * 1.23, s * (hw + .022), 3.45), 'glow_bus', 0, rot=q) for i in range(7)]; [box((1.0, .006, .14), at(-2.5 + i * 1.23, s * (hw + .022), 2.05), 'glow_bus', 0, rot=q) for i in range(4)]
    prism([(3.1, 1.3), (4.9, 1.0), (4.9, 2.25), (4.1, 2.25)], W_ + .03, at(0, hw + .015, 0), 'win_dk', (pi / 2, 0, yaw), .006)
    grid(12, 8, lambda u, v: at(L / 2 - .30 + .285 * (1 - v) + .02 + .04 * (1 - (2 * u - 1) ** 2), (u - .5) * 2.16, 2.62 + 1.0 * v), 'win_dk', smooth=80); grid(12, 8, lambda u, v: at(L / 2 - .035 + .045 * (1 - v) * 0 + .03 + .04 * (1 - (2 * u - 1) ** 2) - .06 * v, (u - .5) * 2.16, 1.02 + 1.12 * v), 'win_dk', smooth=80)
    r2 = Euler((pi / 2, 0, yaw + pi / 2)); plane(1.7, .3, at(L / 2 + .035, 0, 2.37), 'img:blind@glow', r2, uv=None, smooth=None); box((.06, 2.3, .2), at(L / 2 - .02, 0, .5), 'black_matte', .02, rot=q)
    with light_by('none'): [lathe([(0, 0), (.11, 0)], at(L / 2 + .02, s * .92, .82), 'head_lamp', 20, (pi / 2, 0, yaw + pi / 2), smooth=None) for s in (-1, 1)]; [box((.02, .12, .34), at(-L / 2 - .005, s * 1.08, 1.1), 'red_lamp', .006, rot=q) for s in (-1, 1)]
    for a in (-3.2, 3.1):
        for s in (-1, 1): lathe([(0, 0), (.6, 0)], at(a, s * (hw + .006), .5), 'black_matte', 32, (pi / 2, 0, yaw + (0 if s < 0 else pi)), smooth=None); wheel(f, a, s * (hw - .125), .48, .48, .27, s, 8, 'silver_dk', fine=0)
    [(rod(at(L / 2 - .3, s * hw, 2.3), at(L / 2 + .2, s * (hw + .22), 2.2), .018, 'black_matte', 6), box((.06, .18, .34), at(L / 2 + .2, s * (hw + .24), 2.05), 'black_matte', .02, rot=q)) for s in (-1, 1)]
def cab(loc, yaw, light=True):  # a black cab, nose along +x
    f = Matrix.Translation(loc) @ Matrix.Rotation(yaw, 4, 'Z'); at = lambda a, b, c: tuple(f @ Vector((a, b, c))); q = f.to_euler(); up = (pi / 2, 0, yaw); w = .86
    prism([(-2.25, .3), (-2.28, .72), (-2.2, 1.0), (-1.0, 1.06), (.8, 1.05), (1.75, .98), (2.15, .86), (2.25, .6), (2.22, .3)], 2 * w, at(0, w, 0), 'black_gloss', up, .1, 5); prism([(-2.1, 1.0), (-1.86, 1.55), (-1.45, 1.76), (.1, 1.79), (.42, 1.66), (.98, 1.03)], 1.52, at(0, .76, 0), 'black_gloss', up, .12, 5)
    for s in (-1, 1): cutout([(-.5, 0), (.5, 0), (.29, .9), (.2, 1), (-.32, 1), (-.45, .6)], 2.3, .52, 'win_dk', at(-.42, s * .766, 1.1), (0, 0, yaw + (0 if s < 0 else pi)), .006, 24, False, 0) if 0 else prism([(-1.72, 1.1), (.72, 1.1), (.22, 1.62), (.05, 1.67), (-1.3, 1.67), (-1.58, 1.5)], .01, at(0, s * .766 + .005, 0), 'win_dk', up, 0); [box((.06, .02, .62), at(a, s * .772, 1.38), 'black_gloss', .003, rot=q) for a in (-1.05, -.3)]; box((.14, .03, .03), at(-.5, s * (w + .012), .93), 'chrome', .006, rot=q); box((.1, .16, .12), at(.72, s * (w + .1), 1.12), 'black_gloss', .03, rot=q)
    grid(10, 6, lambda u, v: at(.98 - .53 * v + .035, (u - .5) * (1.36 - .1 * v), 1.08 + .56 * v), 'win_dk', smooth=80); grid(10, 6, lambda u, v: at(-2.07 + .25 * v - .035, (.5 - u) * 1.3, 1.08 + .5 * v), 'win_dk', smooth=80); box((.05, .62, .32), at(2.24, 0, .68), 'chrome', .02, rot=q); [box((.02, .56, .018), at(2.27, 0, .56 + i * .05), 'black_matte', 0, rot=q) for i in range(6)]; box((.16, 1.8, .16), at(2.24, 0, .38), 'black_matte', .04, rot=q); box((.16, 1.8, .16), at(-2.26, 0, .38), 'black_matte', .04, rot=q); plane(.44, .11, at(2.325, 0, .4), 'white', (pi / 2, 0, yaw + pi / 2), smooth=None)
    with light_by('none'): [lathe([(0, .02), (.07, .015), (.1, 0)], at(2.235, s * .62, .7), 'head_lamp', 24, (pi / 2, 0, yaw + pi / 2)) for s in (-1, 1)]; [box((.02, .1, .26), at(-2.29, s * .72, .8), 'red_lamp', .006, rot=q) for s in (-1, 1)]
    box((.16, .52, .15), at(.1, 0, 1.86), 'black_gloss', .03, rot=q); plane(.44, .11, at(.185, 0, 1.865), 'img:taxi@glow', (pi / 2, 0, yaw + pi / 2), uv=None, smooth=None)
    for a in (-1.42, 1.4):
        for s in (-1, 1): lathe([(0, 0), (.4, 0)], at(a, s * (w + .004), .36), 'black_matte', 28, (pi / 2, 0, yaw + (0 if s < 0 else pi)), smooth=None); wheel(f, a, s * (w - .07), .33, .33, .2, s, 10, 'silver_dk', fine=0)
def cut(o, a): k = box((a[1] - a[0], a[3] - a[2], 4), ((a[0] + a[1]) / 2, (a[2] + a[3]) / 2, 0), 'tile_cream', 0); md = o.modifiers.new('b', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = k; md.solver = 'EXACT'; applied(o); bpy.data.objects.remove(k); return o
def build():
    # the road, and the pavements round it
    g = slab(-48, 48, -40, 96, -.2, 0, 'asphalt_wet', 0, grain='y'); cut(g, SHAFT); K = .13
    def pave(pts, hole=None, line=True, edge=None):
        P = [(p.x, p.y) for p in spline([(*p, 0) for p in pts[0]], 8)] + pts[1]; o = prism(P, K, (0, 0, 0), 'paving_wet', bev=0); hole and cut(o, hole); C = [(p.x, p.y, K - .02) for p in spline([(*p, 0) for p in pts[0]], 8)]; tube(C, .09, 'stone_flat', 6, flat=.6); V = [Vector(p) for p in C]; sg = edge or 1
        for off in (.42, .62): tube([(p + Vector((d.y, -d.x, 0)) * off * sg).to_tuple()[:2] + (.004,) for p, d in zip(V, [(V[min(i + 1, len(V) - 1)] - V[max(i - 1, 0)]).normalized() for i in range(len(V))])], .055, 'line_yellow', 4, flat=.05)
    pave(([(-48, -2.5), (-34, -1.4), (-22, .6), (-14.5, 4.2), (-10.5, 9.5), (-8.8, 16), (-8.4, 30), (-8.4, 60), (-8.4, 96)], [(-48, 96)]), edge=1)
    pave(([(9.6, 96), (9.6, 60), (9.6, 30), (9.8, 20), (11.6, 12), (15.4, 5.6), (21, 1.4), (28, -1.4), (36, -2.4), (48, -2.6)], [(48, 96)]), edge=1)
    pave(([(-48, -9.6), (-30, -9.4), (-19, -9.7), (-10, -11.0), (-2, -12.0), (6, -13.2), (13, -16.4), (19, -21.5), (24, -29), (26, -40)], [(-48, -40)]), SHAFT, edge=-1); pave(([(48, -13), (36, -14), (30, -18), (28.6, -25), (31, -40)], [(48, -40)]), edge=1)
    prism([(8.1 * cos(a), 8.1 * sin(a)) for a in np.linspace(0, 2 * pi, 73)[:-1]], K, (0, 0, 0), 'paving_wet', bev=0); tube([(8.1 * cos(a), 8.1 * sin(a), K - .02) for a in np.linspace(0, 2 * pi, 73)[:-1]], .09, 'stone_flat', 6, True, flat=.6); [tube([(r * cos(a), r * sin(a), .004) for a in np.linspace(0, 2 * pi, 73)[:-1]], .055, 'line_yellow', 4, True, flat=.05) for r in (8.55, 8.75)]
    dash = lambda x, y, L_, rot, w=.13: box((L_, w, .006), (x, y, .003), 'line_white', 0, rot=(0, 0, rot)); [dash(.6, y, 2, pi / 2) for y in range(22, 92, 5)]
    for i in range(7): a = -.35 - i * .22; dash(cos(a) * 14.5 + 1.5, sin(a) * 13 + 2, 1.7, a + pi / 2)
    for i in range(6): a = 2.55 + i * .2; dash(cos(a) * 12.4, sin(a) * 9.2 - .4, 1.5, a + pi / 2)
    for (x0, y0), (x1, y1), (x2, y2) in (((-1.8, 11.4), (3.2, 11.4), (.8, 19.5)),): [dash((a + c) / 2, (b + d) / 2, math.hypot(c - a, d - b), math.atan2(d - b, c - a), .16) for a, b, c, d in ((x0, y0, x1, y1), (x1, y1, x2, y2), (x2, y2, x0, y0))]; [dash(.7 - .0 * i, 12.6 + i * 1.3, 3.2 - i * .62, .35, .16) for i in range(5)]
    [dash(-7.6 + i * .95, 20.6, .5, 0, .3) for i in range(18)]; dash(.6, 21.4, 17, 0, .25)
    # Eros on his steps
    for i in range(6): r = 5.9 - i * .42; prism([(r * cos(a), r * sin(a)) for a in [pi / 8 + pi / 4 * k for k in range(8)]], .24, (0, 0, K + i * .24), 'stone_flat', bev=.02)
    z = K + 1.44; O8 = lambda pts, zz, m='statue', rot=pi / 8: lathe(pts, (0, 0, zz), m, 8, (0, 0, rot), smooth=20)
    O8([(0, 0), (2.5, 0), (2.5, .25), (2.3, .4), (2.2, .95), (2.45, 1.1), (2.4, 1.25), (1.7, 1.35), (0, 1.35)], z); lathe([(1.7, 1.3), (1.95, 1.5), (2.0, 1.8), (1.7, 2.1), (1.45, 2.2), (1.55, 2.35), (0, 2.35)], (0, 0, z), 'statue', 64, fn=lambda a, i: 1 + .05 * sin(a * 16) * (i in (1, 2, 3)))
    O8([(1.5, 2.3), (1.65, 2.5), (1.6, 3.2), (1.75, 3.35), (1.2, 3.5), (0, 3.5)], z); lathe([(1.1, 3.45), (.8, 3.9), (.55, 4.4), (.62, 4.55), (.45, 4.7), (.36, 5.3), (.5, 5.45), (.3, 5.6), (.24, 5.9), (.34, 6.0), (0, 6.05)], (0, 0, z), 'statue', 48, fn=lambda a, i: 1 + .04 * sin(a * 12) * (i in (1, 2)))
    for i in range(8): a = pi / 4 * i; ball(.3, (cos(a) * 1.95, sin(a) * 1.95, z + 1.65), 'statue', 14, (1, 1, .8)); tube(spline([(cos(a) * 1.3, sin(a) * 1.3, z + 3.4), (cos(a) * 1.55, sin(a) * 1.55, z + 3.75), (cos(a) * 1.15, sin(a) * 1.15, z + 3.95)], 5), .08, 'statue', 8)
    e = Vector((0, 0, z + 6.05)); E_ = lambda *P, r=.07, m='alu_statue': tube(spline([e + Vector(p) for p in P], 6), r, m, 10); taper = lambda a, b: (lambda u: a + (b - a) * u)
    E_((0, 0, 0), (.02, 0, .45), (.08, .02, .85), (.12, 0, 1.0), r=lambda u: .05 + .07 * u); E_((.12, 0, 1.0), (-.12, .06, .8), (-.5, .1, .95), (-.85, .1, 1.1), r=lambda u: .115 - .07 * u); E_((.12, 0, .98), (.2, 0, 1.25), (.34, 0, 1.55), r=lambda u: .13 + .05 * sin(u * pi) + .02 * u); ball(.125, e + Vector((.5, 0, 1.85)), 'alu_statue', 18); E_((.36, 0, 1.55), (.44, 0, 1.72), r=.06); E_((.36, -.1, 1.56), (.68, -.2, 1.62), (1.02, -.2, 1.7), r=taper(.06, .035)); E_((.34, .12, 1.55), (.3, .4, 1.6), (.62, .5, 1.72), r=taper(.06, .035)); E_((1.0, -.2, 2.25), (1.2, -.2, 1.95), (1.02, -.2, 1.7), (1.18, -.2, 1.42), (.95, -.2, 1.15), r=.02)
    for s in (-1, 1): thicken(grid(14, 10, lambda u, v: tuple(e + Vector((.26 - .75 * u - .12 * v, s * (.1 + .85 * u ** .8 * (.4 + .6 * v)), 1.45 + .75 * v * (1 - .35 * u) + .45 * u - .1 * u * u * (1 - v)))), 'alu_statue', smooth=80), .03)
    for a in np.linspace(0, 2 * pi, 7)[:-1]: spot((cos(a) * 4.6, sin(a) * 4.6, K + 1.0), (0, 0, z + 3.6), 420, 60, .8, '#ffd9a8')
    # the buildings
    up = [(4.2, 2.7, True), (3.7, 2.1, False), (3.2, 1.7, False)]; facade((-46, -.2), (-34.5, 1.2), 3, up); facade((-34, 1.4), (-15.2, 8.4), 5, up, shops={3: 'couture', 2: 'dark', 1: 'lit', 0: 'lit', 4: 'lit'}); facade((-15.0, 8.7), (-12.8, 12.8), 1, up, shops={0: 'lit'}); facade((-12.6, 13.2), (-12.4, 60), 12, up); facade((-12.4, 60.4), (-12.4, 95), 8, [(4, 2.4, False)] * 3)
    facade((13.6, 95), (13.6, 60), 8, [(4, 2.4, False)] * 3); facade((13.4, 59.6), (13.4, 27.4), 8, up); facade((36, 2.0), (47, 1.7), 3, up)
    # the building that carries the lights: a curved front
    C = spline([(13.4, 27, 0), (13.5, 22, 0), (14.6, 15.8, 0), (17.6, 10.2, 0), (22.4, 5.9, 0), (28.6, 3.2, 0), (35.6, 2.1, 0)], 14); d = [0]
    for a, b in zip(C, C[1:]): d.append(d[-1] + (b - a).length)
    LL = d[-1]; cv = lambda s, o=0, zz=0: (lambda i, k: (lambda p, n: (p.x + n.x * o, p.y + n.y * o, zz))(C[i].lerp(C[i + 1], k), (lambda t: Vector((t.y, -t.x, 0)))((C[min(i + 2, len(C) - 1)] - C[max(i - 1, 0)]).normalized())))(*(lambda i: (i, (min(max(s, 0), LL) - d[i]) / (d[i + 1] - d[i])))(min(int(np.searchsorted(d, min(max(s, 0), LL), 'right')) - 1, len(C) - 2)))
    band = lambda z0, z1, o0, o1, m: grid(6, 70, lambda u, v: (lambda s: [cv(s, o0, z0), cv(s, o1, z0), cv(s, o1, z1), cv(s, o0, z1), cv(s, o0, z1), cv(s, o0, z1)][int(round(u * 5))])(v * LL), m, smooth=30, flip=True)
    g0 = 4.7; band(g0, 16.4, -.4, 0, 'portland'); [band(z0, z1, -.2, o, 'portland') for z0, z1, o in ((g0 - .1, g0 + .2, .35), (16.0, 16.3, .35), (16.3, 16.6, .6), (16.6, 17.5, .1), (17.5, 17.65, .2))]; grid(70, 2, lambda u, v: cv(u * LL, -.4 - 3.4 * v, 17.4 + 3.4 * v), 'slate', smooth=60); grid(70, 2, lambda u, v: cv(u * LL, -3.8 - 5 * v, 20.8 + .3 * v), 'slate', smooth=60); [tube([cv(s, -.42, 17.45), cv(s, -3.78, 20.8)], .035, 'slate', 4) for s in np.linspace(.4, LL - .4, 44)]
    nb = 11
    for i in range(nb):
        s0, s1 = LL * i / nb, LL * (i + 1) / nb; a, b = cv(s0), cv(s1); bx, at, ang, w = wall_frame(a[:2], b[:2]); bx(0, .4, -.5, .12, 0, g0, 'portland', .01); bx(w - .4, w, -.5, .12, 0, g0, 'portland', .01); bx(0, w, -.5, .1, g0 - .7, g0, 'portland'); kind = 'dark' if i in (1, 7) else 'lit'; shop(bx, at, ang, .4, w - .4, g0 - .7, kind)
        if i in (0, nb - 1): [window_(bx, at, ang, w / 2 + .0, 1.2, zz, zz + 2.2) for zz in (6, 9.6, 13)]
    # the wall of screens: only a glow here; the page paints the adverts
    BH, B0 = 10.2, 5.5; BW = BH * 840 / 440; s0 = (LL - BW) / 2 - .6; pts = [cv(s0 + BW * i / 48, .55) for i in range(49)]; grid(49, 2, lambda u, v: (*pts[int(round(u * 48))][:2], B0 + BH * v), 'board_glow', smooth=None)['mode'] = 'extern'
    grid(49, 6, lambda u, v: (lambda p, q, k: ((p[0], p[1], B0 - .16 + (BH + .32) * k[1]) if k[0] else (q[0], q[1], B0 - .16 + (BH + .32) * k[1])))(cv(s0 - .16 + (BW + .32) * u, .5), cv(s0 - .16 + (BW + .32) * u, .05), [(0, 0), (1, 0), (1, 1), (0, 1), (0, 1), (0, 1)][int(round(v * 5))]), 'black_matte', smooth=30)
    st.meta['points'] = dict(board=[[p[0], p[1], B0] for p in pts] + [[pts[0][0], pts[0][1], B0 + BH]])
    # what stands about: the bus, the cab, lamps and signals
    with light_by('vert'): bus((14.8, -.9, 0), -.72); cab((6.0, 13.2, 0), -1.15)
    for x, y in ((-9.6, 11.5), (-9.2, 24), (-9.2, 40), (-9.2, 58), (10.6, 24), (10.6, 40), (10.6, 58), (13.4, 11.4), (-23, 2.4), (30, -.9), (-27, -10.6), (18, -23.5)): lamp_post(x, y)
    for x, y, r in ((-8.9, 20.2, 0), (10.0, 20.2, 0), (-14.6, 5.6, .5), (23, 1.4, -.4)): signal(x, y, r)
    # the news stand, the telephone box, the way down to the trains
    nx, ny = -18.0, -16.6; nf = .42; f = Matrix.Translation((nx, ny, K)) @ Matrix.Rotation(nf, 4, 'Z'); at = lambda a, b, c: tuple(f @ Vector((a, b, c))); q = (0, 0, nf); B_ = lambda sz, p, m, bv=.01: box(sz, at(*p), m, bv, rot=q)
    B_((2.5, .08, 2.4), (0, .8, 1.2), 'kiosk'); [B_((.08, 1.6, 2.4), (s * 1.21, 0, 1.2), 'kiosk') for s in (-1, 1)]; B_((2.5, 1.6, .1), (0, 0, .05), 'kiosk'); B_((2.34, .7, .9), (0, -.42, .5), 'kiosk'); B_((2.7, 1.86, .16), (0, -.06, 2.46), 'kiosk', .03); prism([(-.95, 0), (.95, 0), (.5, .42), (-.5, .42)], 2.7, at(-1.35, -.06, 2.54), 'kiosk', (pi / 2, 0, nf + pi / 2), .02); area(at(0, -.2, 2.35), at(0, -.4, 0), (1.9, .3), 60, '#ffe2b8')
    for s in (-1, 1): box((.05, .85, 2.0), at(s * 1.42, -1.1, 1.25), 'kiosk', .01, rot=(0, 0, nf + s * .55)); [plane(.36, .5, at(s * (1.36 - .22 * j) , -1.12 - .22 * j * .0, .7 + .62 * i), ('img:cover1', 'img:news', 'img:cover2')[(i + j) % 3], (pi / 2, 0, nf + s * .55 - s * pi / 2), uv=None, smooth=None) for i in range(3) for j in range(1)]
    for i in range(6):
        for j in range(3): prism(rrect(.3, .4, .004), .07 + .03 * ((i + j) % 3), at(-.98 + i * .39, -.62 + j * .24, .96 + .11 * j), 'paper', (.35, 0, nf), .002); plane(.29, .38, at(-.98 + i * .39, -.65 + j * .24, 1.055 + .03 * ((i + j) % 3) + .11 * j), ('img:cover1', 'img:news', 'img:cover2', 'img:programme')[(i * 2 + j) % 4], (.35, 0, nf), uv=None, smooth=None)
    for i in range(7): [plane(.28, .38, at(-1.0 + i * .33, .74, 1.55 + .45 * j), ('img:news', 'img:cover2', 'img:cover1', 'img:programme')[(i + j) % 4], (pi / 2, 0, nf), uv=None, smooth=None) for j in range(2)]
    px, py = -22.6, -14.6; f = Matrix.Translation((px, py, K)) @ Matrix.Rotation(.3, 4, 'Z'); at = lambda a, b, c: tuple(f @ Vector((a, b, c))); q = (0, 0, .3); B_ = lambda sz, p, m, bv=.008: box(sz, at(*p), m, bv, rot=q)
    B_((.98, .98, .16), (0, 0, .08), 'bus_red'); [B_((.12, .12, 2.3), (a * .43, b * .43, 1.2), 'bus_red') for a in (-1, 1) for b in (-1, 1)]; B_((1.02, 1.02, .34), (0, 0, 2.42), 'bus_red', .02); lathe([(.72, 0), (.66, .12), (.42, .22), (0, .27)], at(0, 0, 2.58), 'bus_red', 4, (0, 0, .3 + pi / 4), smooth=30)
    for s in (0, 1, 2, 3):
        a = s * pi / 2; c_, s_ = cos(a), sin(a); W_ = lambda u, d, zz: at(u * c_ + d * s_, u * s_ - d * c_, zz); r = (pi / 2, 0, .3 + a); plane(.74, 2.0, W_(0, .4, 1.22), 'glass_rail', r, smooth=None); [box((.022, .03, 2.0), W_(u, .41, 1.22), 'bus_red', 0, rot=(0, 0, .3 + a)) for u in (-.24, .24)]; [box((.76, .03, .022), W_(0, .41, .3 + i * .24), 'bus_red', 0, rot=(0, 0, .3 + a)) for i in range(9)]
        with light_by('none'): plane(.7, .16, W_(0, .515, 2.42), 'glow_bus', r, smooth=None)
    point(at(0, 0, 2.1), 16, '#ffe6c0', r=.1); B_((.3, .12, .8), (0, .3, 1.4), 'black_metal')
    x0, x1, y0, y1 = SHAFT; dp = 3.4
    for a in ((x0 - .1, x0, y0, y1), (x1, x1 + .1, y0, y1), (x0, x1, y0 - .1, y0), (x0, x1, y1, y1 + .1)): slab(*a, -dp, K - .001, 'tile_cream', 0)
    for i in range(12): slab(x1 - .32 * (i + 1), x1 - .32 * i, y0, y1, -dp, -.26 * i - .05, 'concrete', .004)
    slab(x0, x1 - 3.84, y0, y1, -dp, -dp + .06, 'concrete', 0); area((x0 + .9, (y0 + y1) / 2, -.35), (x0 + 1.6, (y0 + y1) / 2, -3), (1.2, 2.5), 230, '#ffdca4'); area((x0 + .1, (y0 + y1) / 2, -1.6), (x1, (y0 + y1) / 2, -1.4), (1.6, 3), 120, '#ffdca4'); [tube([(x1 - .1, y, K + .85), (x1 - 3.8, y, -2.2)], .035, 'brass', 8) for y in (y0 + .16, y1 - .16)]
    for a, b in (((x0, y0), (x0, y1)), ((x0, y1), (x1, y1)), ((x0, y0), (x1, y0))):
        L_ = math.dist(a, b); P_ = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); [rod((*P_(t), K), (*P_(t), K + 1.05), .017, 'iron', 6) for t in np.linspace(0, 1, int(L_ / .16))]; [tube([(*P_(0), K + h_), (*P_(1), K + h_)], r_, 'iron', 6) for h_, r_ in ((1.08, .035), (.16, .02), (.86, .018))]; [tube([(P_(t)[0] + .07 * cos(k) * (b[0] - a[0]) / L_, P_(t)[1] + .07 * cos(k) * (b[1] - a[1]) / L_, K + .97 + .07 * sin(k)) for k in np.linspace(0, 2 * pi, 10)[:-1]], .012, 'iron', 4, True) for t in np.linspace(.03, .97, int(L_ / .32))]
    for y in (y0 - .02, y1 + .02):
        lathe([(0, 0), (.2, 0), (.2, .5), (.13, .62), (.1, 1.2), (.08, 3.5), (.13, 3.56), (.06, 3.7), (.1, 3.78), (0, 3.8)], (x1 + .2, y, K), 'iron', 16)
        with light_by('none'): ball(.2, (x1 + .2, y, K + 3.98), 'globe', 18)
        point((x1 + .2, y, K + 3.98), 90, '#ffdcaa', r=.2)
    box((.1, y1 - y0, .26), (x1 + .2, (y0 + y1) / 2, K + 3.2), 'iron', .02); o = prism([(cos(a) * .62, sin(a) * .62) for a in np.linspace(0, 2 * pi, 49)[:-1]], .08, (x1 + .24, (y0 + y1) / 2, K + 3.55), 'white', (pi / 2, 0, pi / 2), .01); plane(1.75, 1.4, (x1 + .33, (y0 + y1) / 2, K + 3.55), 'img:roundel', (pi / 2, 0, pi / 2), uv=None, smooth=None) if 0 else None
    cx, cy, cz = x1 + .34, (y0 + y1) / 2, K + 3.55; rt = (pi / 2, 0, pi / 2 - .95); cy_ = cy
    for m, r_, dd in (('red', .72, 0), ('white', .46, .012)): prism([(cos(a) * r_, sin(a) * r_) for a in np.linspace(0, 2 * pi, 49)[:-1]], .05, (cx + dd, cy, cz), m, rt, .004)
    prism(rrect(1.75, .34, .01), .06, (cx + .02, cy, cz), 'blue', rt, .004); d3 = Vector((cos(-.95), sin(-.95), 0)); pic_ = plane(1.7, .3, tuple(Vector((cx + .02, cy, cz)) + d3 * .064), 'img:ugtext', rt, uv=None, smooth=None)
    # someone's pitch: a guitar, its open case, an amp, and a light on them
    gx, gy = 2.2, -16.6; T_ = K; GA = Matrix.Translation((gx, gy, T_ + .1)) @ Matrix.Rotation(-.3, 4, 'Z') @ Matrix.Rotation(pi / 2 - .2, 4, 'X') @ Matrix.Scale(1.55, 4); ge = GA.to_euler(); ga = lambda a, b, c: tuple(GA @ Vector((a, b, c))); half = spline([(0, 0, 0), (.13, .01, 0), (.2, .1, 0), (.19, .2, 0), (.125, .28, 0), (.145, .38, 0), (.12, .45, 0), (.03, .48, 0)], 6); out = [(p.x * 1.55, p.y * 1.55) for p in half] + [(-p.x * 1.55, p.y * 1.55) for p in reversed(half[1:])]
    prism(out, .16, ga(0, 0, -.1), 'leather_tan', ge, .012); prism([(a * .985, b * .985 + .005) for a, b in out], .006, ga(0, 0, .004), 'spruce', ge, .002); lathe([(0, 0), (.075, 0)], ga(0, .31, .0088), 'black_matte', 32, ge, smooth=None); lathe([(.077, 0), (.095, 0)], ga(0, .31, .0088), 'walnut_dk', 32, ge, smooth=None); lathe([(0, 0), (.095, 0)], ga(.09, .26, .0084), 'black_gloss', 24, ge, smooth=None) if 0 else None
    box((.16 * 1.0, .035, .02), ga(0, .13, .012), 'walnut_dk', .004, rot=ge); box((.085, .85, .03), ga(0, .62, .014), 'walnut_dk', .006, rot=ge); box((.11, .26, .025), ga(0, .975, .008), 'walnut', .008, rot=ge); [rod(ga((i - 2.5) * .0082, .13, .021), ga((i - 2.5) * .0066, .9, .026), .0014, 'steel', 4) for i in range(6)]; [ball(.016, ga(s * .048, .92 + i * .045, .008), 'chrome', 8) for s in (-1, 1) for i in range(3)]; [tube([(gx + s * .22, gy - .18, T_), (gx + s * .16, gy + .02, T_ + .12), (gx + s * .1, gy + .2, T_ + .42), (gx, gy + .3, T_)], .013, 'black_metal', 6) for s in (-1, 1)]
    cxx, cyy = 3.7, -17.6; big = [(a * 1.18, b * 1.12) for a, b in out]; nk = [(.16, 1.0), (.16, 1.62), (-.16, 1.62), (-.16, 1.0)]; body = [(p.x * 1.82, p.y * 1.82) for p in half] + [(.13, 1.0), (.13, 1.7), (-.13, 1.7), (-.13, 1.0)] + [(-p.x * 1.82, p.y * 1.82) for p in reversed(half[1:])]
    prism(body, .2, (cxx + .8, cyy - .1, T_), 'black', (0, 0, pi / 2 + .1), .02); prism([(a * .9, b * .955 + .03) for a, b in body], .006, (cxx + .78, cyy - .1, T_ + .198), 'plum', (0, 0, pi / 2 + .1), .003); le = Euler((1.9, 0, .1)); prism(body, .1, (cxx + .8, cyy + .42, T_ + .22), 'black', (Matrix.Rotation(.1, 4, 'Z') @ Matrix.Rotation(1.15, 4, 'X') @ Matrix.Rotation(pi / 2, 4, 'Z')).to_euler(), .02); prism([(a * .9, b * .955 + .03) for a, b in body], .006, tuple(Vector((cxx + .78, cyy + .42, T_ + .22)) + (Matrix.Rotation(.1, 3, 'Z') @ Matrix.Rotation(1.15, 3, 'X') @ Vector((0, 0, .1)))), 'plum', (Matrix.Rotation(.1, 4, 'Z') @ Matrix.Rotation(1.15, 4, 'X') @ Matrix.Rotation(pi / 2, 4, 'Z')).to_euler(), .002)
    [cyl(.022, .004, (cxx - .5 + Q.uniform(-.5, .9), cyy - .1 + Q.uniform(-.16, .16), T_ + .208), Q.choice(('gold', 'silver')), seg=14) for _ in range(16)]
    ax, ay = 5.6, -16.8; box((.66, .36, .6), (ax, ay, T_ + .32), 'black', .02, rot=(0, 0, -.3)); r = (0, 0, -.3); fr = lambda u, d, zz: (ax + cos(-.3) * u + sin(-.3) * d, ay + sin(-.3) * u - cos(-.3) * d, T_ + zz); box((.58, .012, .4), fr(0, .184, .26), 'cloth_char', .002, rot=r); box((.58, .014, .08), fr(0, .185, .53), 'brass_dk', .002, rot=r); [cyl(.016, .02, fr(-.2 + i * .1, .2, .53), 'black', rot=(pi / 2, 0, -.3), seg=12) for i in range(5)]; tube(spline([fr(0, .1, .02), fr(-.3, .5, .012), (gx + 1.2, gy - .6, T_ + .012), (gx + .4, gy - .25, T_ + .012), (gx + .15, gy, T_ + .1)], 8), .008, 'black', 5)
    lx = gx - 1.05; box((.6, .42, .1), (lx, gy - .25, T_ + .05), 'black', .01, rot=(0, 0, .25)); box((.6, .03, .4), (lx - .05, gy - .02, T_ + .28), 'black', .01, rot=(-.25, 0, .25)); [plane(.13, .13, (lx - .18 + i * .16, gy - .3 + .04 * i, T_ + .104), ('img:art1', 'img:art2', 'img:cover1')[i], (0, 0, .25), uv=None, smooth=None) for i in range(3)]
    spot((3.2, -17.6, 8.5), (3.4, -17.2, 0), 3600, 46, .35, '#ffe9cc', r=.12); 
    # the light: a deep blue sky, and everything that is switched on
    sky('#7186bd', '#d6cdcb', 1.15); [area(cv(s, 1.0, 4.9), cv(s, 3.0, 0), (2.4, .3), 60, '#ffe0b8') for s in np.linspace(3, LL - 3, 9)]
    for x in range(-33, -15, 4): t = (x + 34) / 18.8; spot((x + .6, 1.4 + 7 * t - 1.0, K + 4.8), (x, 1.4 + 7 * t, 15), 520, 70, .9, '#ffc27e')
    for y in range(16, 60, 6): spot((-11.2, y, 4.9), (-12.4, y, 15), 420, 70, .9, '#ffc27e'); spot((12.2, y + 14, 4.9), (13.4, y + 14, 15), 420, 70, .9, '#ffc27e') if y < 44 else None
    cam((.6, -39.5, 26.5), (.9, -2.6, 1.6), 43, (-26, 26), (5, 58), (.25, 1.04), phone=dict(at=[5.5, 2.4, .6])); probe((4, -6, 4.5), (-14, -36, 0), (30, 26, 18)); st.meta['probe']['open'] = 1
    anchor((6.0, 13.2, 2.5), (9.8, 3.4, 3.2), (6.0, 13.2, .9)); anchor((nx, ny, K + 3.25), (-14.8, -23.4, 2.9), (nx, ny, 1.35)); wa = Vector((-34, 1.4, 0)).lerp(Vector((-15.2, 8.4, 0)), .7); anchor((wa.x + .4, wa.y - 1.0, 3.7), (wa.x + 3.0, wa.y - 9.2, 2.7), (wa.x, wa.y, 1.75)); anchor((gx + .1, gy, 1.9), (3.6, -21.6, 1.75), (gx + 1.2, gy, .55)); anchor((14.8, -.9, 5.0), (12.0, -13.4, 3.6), (15.2, -.9, 2.1))
    meta(hour='blue', hours=False, outside='street', mirror=['asphalt_wet', 'paving_wet'], exposure=1.75, warm=.45, bloom=.075, contrast=1.22, walk=dict(**{'in': [-26, -26, 27, 40]}, size=[40, 40], start=[1.2, -20.5], look=[4, 6], block=[[-5.6, -5.6, 5.6, 5.6], [10.4, -5.4, 19.2, 3.6], [4.2, 10.6, 7.8, 15.8], [-15.6, -18, -9.8, -12.8], [-19.8, -18.4, -16.2, -15.4], [-23.4, -15.4, -21.8, -13.8], [1, -18.4, 6.4, -16], [-60, .8, -21, 60], [-60, 4.8, -14.2, 60], [-60, 9, -11.6, 60], [11.8, 13, 60, 60], [15, 7, 60, 60], [21, 2.2, 60, 60]])); return dict(size=2048)
