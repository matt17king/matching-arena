# Miami: a living room open to its pool, palms, the bay and the skyline across it.
from props import *
X1, Y0, Y1, H = 9.2, -5.4, 9.2, 4.3
def swivel(x, y, rot):  # the bar's stools: a scooped seat on a bronze stem
    f = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'); at = lambda a, b, c: tuple(f @ Vector((a, b, c))); lathe([(0, .02), (.05, .02), (.2, .012), (.21, 0), (0, 0)], (x, y, 0), 'copper', 40); rod((x, y, .01), (x, y, .72), .024, 'copper', 16); thicken(grid(14, 16, lambda u, v: at((u - .5) * .42, -.2 + .4 * min(1, v * 1.35) + .05 * max(0, v - .74), .74 + .02 * (2 * u - 1) ** 2 + .75 * max(0, v - .7) ** 1.2 - .02 * sin(min(1, v * 1.35) * pi)), 'leather_brn', smooth=80), .022); tube([at(-.17, -.17, .4), at(.17, -.17, .4)], .01, 'copper', 8); [tube([at(k * .17, -.17, .4), at(0, 0, .43)], .009, 'copper', 8) for k in (-1, 1)]
def build():
    # inside: marble underfoot, walnut on the walls and overhead
    slab(0, X1, Y0, Y1, -.3, 0, 'calacatta_fl', 0); n = 24
    for i in range(n): w = (X1 + .7) / n; slab(-.7 + i * w, -.7 + (i + 1) * w - .008, Y0, Y1 + .1, H, H + .03, 'walnut', 0, grain='y')
    slab(-.7, X1 + .2, Y0, Y1 + .2, H + .031, H + .36, 'white', .01); slab(-.74, -.7, Y0, Y1 + .2, H - .02, H + .36, 'black_metal', .003)
    panels((X1, Y1), (0, Y1), 0, H, cols=7, rows=(.42,), m='walnut'); panels((X1, Y0), (X1, Y1), 0, H, cols=8, rows=(.42,)); panels((0, Y0), (X1, Y0), 0, H, cols=6, rows=(.42,)); slab(-.12, .1, Y1 - .02, Y1 + .2, 0, H, 'white', .004)
    for x in (.03, .1, .17, .24): slab(x - .012, x + .012, Y0, Y1, .0005, .004, 'black_metal', 0)
    slab(-.02, .3, Y0, Y1, -.01, .0015, 'alu_frame', 0)
    for i, x in enumerate((.04, .11, .18)):   # the doors, slid back into a stack
        a, b = Y1 - 2.3 + i * .12, Y1 - .3 + i * .1; [slab(x - .02, x + .02, y, y + .07, 0, H, 'black_metal', .004) for y in (a, b)]; [slab(x - .02, x + .02, a, b, z, z + .07, 'black_metal', .004) for z in (.0, H - .07)]; plane(b - a, H, (x, (a + b) / 2, H / 2), 'glass_rail', (pi / 2, 0, pi / 2), smooth=None)
    grid(60, 8, lambda u, v: (.42 + .055 * sin(u * 44), Y1 - .95 + .85 * u, .02 + (H - .04) * v), 'linen_white', smooth=80)
    for x in (2.2, 5.2, 8.0):
        for y in (-2, 1.4, 4.8, 8):
            with light_by('none'): lathe([(0, 0), (.045, 0)], (x, y, H - .004), 'led_soft', 20, (pi, 0, 0), smooth=None)
            spot((x, y, H - .02), (x, y, 0), 210, 80, .9, '#ffe3c2')
    area((.15, 2.3, 2.1), (6, 2.6, 1.9), (3.9, 13), 900, '#e9f1fb', 'day'); area((4.6, 2, .25), (4.6, 2, H), (8, 12), 260, '#f3efe8', 'day')
    # the wall: pennant, photo, television
    slab(.75, 3.05, Y1 - .3, Y1 - .03, 1.98, 2.04, 'walnut_lt', .004, grain='x'); slab(.55, X1 - .05, Y1 - .46, Y1 - .03, .86, 1.0, 'walnut_lt', .004, grain='x'); area((2, Y1 - .12, 1.97), (2, Y1 - .1, 0), (2.2, .05), 12, '#ffd9b0')
    pa = frame('pennant', 1.44, .67, (1.9, Y1 - .09, 2.4), (0, 0, 0), 'white', .02, .03); gp = frame('grad', .44, .55, (1.55, Y1 - .14, 1.3), (0, 0, 0), 'black', .02, .03); z = books((2.25, Y1 - .24, 1.0), 3, .1, .3, .22, ('white', 'dark', 'cream')); knot((2.25, Y1 - .24, z), .05, 'brass')
    slab(4.3, 7.5, Y1 - .09, Y1 - .035, 1.35, 3.12, 'black', .006); slab(4.33, 7.47, Y1 - .094, Y1 - .088, 1.38, 3.09, 'black_gloss', 0); vase((3.5, Y1 - .25, 1.0), .34, .09, 'ceramic', 1); pebble((8.3, Y1 - .25, 1.0), .12)
    # the sofa facing it, and the table between
    slab(3.0, 8.9, 5.0, 8.4, .001, .014, 'linen_cream', .004); lb = light_by('vert'); lb.__enter__()
    sofa_out(3.3, 8.3, 4.6, 5.65, .0, 'y-', 4, 'walnut', 'leather_cream', None); sofa_out(3.2, 4.25, 5.7, 7.5, 0, 'x-', 2, 'walnut', 'leather_cream', None); lb.__exit__(None, None, None)
    pillow(.5, .48, .16, (3.72, 5.5, .62), 'leather_tan', (-.3, 0, pi - .6)); pillow(.46, .44, .15, (7.8, 5.2, .62), 'linen_cream', (-.3, 0, pi))
    slab(5.2, 6.6, 6.5, 7.5, .1, .36, 'calacatta', .006); slab(6.62, 7.6, 6.5, 7.5, .06, .3, 'walnut', .006); books((5.8, 7.0, .36), 3, .3, .3, .23, ('dark', 'white', 'dark'), 'cover2'); cyl(.2, .03, (7.1, 7.0, .315), 'black'); tumbler((7.15, 7.06, .33)); bottle((7.0, 6.95, .33), 'whisky', .24, .045)
    # nearest: the table with the cap, the pass, the book and the sunglasses
    x0, x1, y0, y1, tz = 2.2, 4.1, .1, 1.6, .44; slab(x0, x0 + .85, y0, y1, tz - .1, tz, 'walnut_lt', .005, grain='y'); slab(x0, x0 + .05, y0, y1, 0, tz - .1, 'walnut_lt', .005); slab(x0 + .8, x0 + .85, y0, y1, 0, tz - .1, 'walnut_lt', .005); slab(x0 + .86, x1, y0, y1, tz - .035, tz + .012, 'calacatta', .004); slab(x0 + .86, x1, y0 + .02, y1 - .02, 0, .05, 'walnut_dk', .004); slab(x1 - .05, x1, y0 + .01, y1 - .01, .05, tz - .036, 'walnut_dk', .004); slab(x0 + .86, x1 - .05, y1 - .06, y1 - .01, .05, tz - .036, 'walnut_dk', .004)
    t2 = tz + .012; cap((x0 + .5, y0 + .52, tz), .5, 'cloth_blk', 'cloth_blk', 'cloth_beige', 1.35); P = spline([(3.32, 1.14, 0), (3.2, 1.3, 0), (3.02 + .1, 1.12, 0), (3.2, .86, 0), (3.36, .72, 0), (3.3, .92, 0), (3.36, 1.06, 0)], 9); tube([(p.x, p.y, t2 + .004 + .003 * (i % 2 == 0) * 0 + .004 * sin(i * .2) ** 2) for i, p in enumerate(P[:-6])], .013, 'blue', 6, flat=.16); prism(rrect(.1, .145, .006), .003, (3.4, .62, t2), 'white', (0, 0, .5), 0); prism(rrect(.1, .04, .003), .0034, (3.378, .66, t2), 'blue', (0, 0, .5), 0)
    b2 = books((3.78, 1.24, t2), 2, .35, .34, .26, ('dark', 'white'), 'cover1'); glasses((3.62, .5, t2), 2.5)
    # an armchair with towels on it
    lb = light_by('vert'); lb.__enter__(); soft((1.15, 1.2, .26), (6.35, 1.3, .3), 'leather_cream', (0, 0, 0), .06, .04, .008); soft((.26, 1.15, .52), (7.0, 1.3, .62), 'leather_cream', (0, .22, 0), .07, 0, .01); lb.__exit__(None, None, None); slab(5.7, 7.2, .62, 1.98, .05, .18, 'walnut', .006); slab(5.7, 7.3, 1.98, 2.1, .05, .62, 'walnut_lt', .006, grain='x'); z = .44
    for i in range(3): z = folded((6.05, 1.35, z), .52, .42, .055, 'towel', .12)
    # outside: travertine, the pool with its edge, the strip of grass, the balustrade at the water
    px0, px1, py0, py1 = -6.6, -3.1, -.4, 14.2; T = 'travertine'
    for a in ((-10.6, px0, -14, 32), (px1, -.02, -14, 32), (px0, px1, -14, py0), (px0, px1, py1, 32)): slab(*a, -.3, -.012, T, 0, grain='y')
    for a in ((px0 - .34, px0, py0 - .34, py1 + .34), (px1, px1 + .34, py0 - .34, py1 + .34), (px0, px1, py0 - .34, py0), (px0, px1, py1, py1 + .34)): slab(*a, -.03, .006, 'stone_flat', .006)
    slab(px0, px1, py0, py1, -1.18, -1.1, 'pool', 0); [slab(*a, -1.1, -.03, 'pool', 0) for a in ((px0 - .05, px0, py0, py1), (px1, px1 + .05, py0, py1), (px0, px1, py0 - .05, py0), (px0, px1, py1, py1 + .05))]; [slab(px0, px1, py1 - .4 * (i + 1), py1 - .4 * i, -1.1, -.3 - .22 * i, 'pool', .005) for i in range(3)]
    slab(-13.4, -10.6, -14, 40, -.5, -.03, 'grass', 0); slab(-14, -13.4, -14, 60, -1.6, .06, 'stone_flat', .01); plane(46, .9, (-13.6, 9, .55), 'glass_rail', (pi / 2, 0, pi / 2), smooth=None); rod((-13.6, -14, 1.02), (-13.6, 32, 1.02), .018, 'steel', 8); [rod((-13.6, y, .05), (-13.6, y, 1.02), .016, 'steel', 8) for y in range(-14, 33, 2)]
    with light_by('vert'): R_ = random.Random(4); V = []; [V.append((R_.uniform(-13.3, -10.7), R_.uniform(-12, 34))) for _ in range(5200)]; me = bpy.data.meshes.new('blades'); vs = []; fs = []; [(vs.extend([(x, y, -.03), (x + .012, y + .01, -.03), (x + R_.uniform(-.04, .04), y + R_.uniform(-.04, .04), R_.uniform(.02, .07))]), fs.append([len(vs) - 3, len(vs) - 2, len(vs) - 1])) for x, y in V]; me.from_pydata(vs, [], fs); me.update(); put(me, 'leaf', uv=None, smooth=None)
    for i, (x, y, h, lx, ly) in enumerate(((-11.9, .4, 7.6, -1.5, -.5), (-11.7, 3.3, 9.2, -.7, -.7), (-12.0, 5.5, 8.0, .9, -.4), (-11.8, 13.6, 9.0, -.5, .3), (-11.8, 16.0, 7.6, 1.0, .5), (-11.9, -5.6, 8.4, 1.1, .4), (-1.3, 33.5, 8, .8, .6), (3.6, 34, 9, -.7, .5), (-9.8, 34.6, 7.8, .9, .1))): palm((x, y, -.05), h * .72, (lx * .8, ly * .8), i + 3, L=2.7)
    padel_court(-8.3, 17.4, 7.0, 14.2, -.01)
    with light_by('vert'): leaves([(-9.6 + i * .5, 32.6 + .2 * (i % 3), .7 + .25 * (i % 2), .75) for i in range(34)], 9000, .06, ('leaf', 'leaf_dk', 'leaf'), 0, .9, 1.9, 5); slab(-10, 7.4, 32.2, 33, -.05, 1, 'leaf_dk', 0)
    for y in (3.2, 5.05, 6.9, 8.75, 10.6): lounger(-1.45, y, -pi / 2)
    # the bar by the water
    slab(-3.0, -2.05, -4.1, -1.7, -.01, .92, 'walnut_lt', .005, grain='z'); slab(-3.06, -2.0, -4.15, -1.65, .92, .97, 'marquina', .004, grain='y'); slab(-3.5, -3.02, -4.2, -1.6, 1.08, 1.14, 'marquina', .004, grain='y'); slab(-3.5, -3.02, -1.66, -1.6, -.01, 1.08, 'marquina', .004, grain='z'); slab(-3.5, -3.02, -4.2, -4.14, -.01, 1.08, 'marquina', .004, grain='z'); slab(-3.1, -3.02, -4.14, -1.66, -.01, 1.08, 'marquina', .003, grain='y')
    for x, y, r in ((-3.95, -3.6, -pi / 2), (-3.95, -2.75, -pi / 2 + .2), (-3.95, -1.95, -pi / 2 - .15), (-1.6, -3.3, pi / 2 + .15), (-1.6, -2.3, pi / 2 - .1)): swivel(x, y, r + pi)
    tumbler((-3.25, -2.6, 1.14)); tumbler((-3.25, -3.4, 1.14)); bottle((-2.5, -2.2, .97), 'green', .3)
    sky('#5b95dc', '#dfeefa', 1.35); sun((.46, -.34, -.82), 6.6, '#fff1dc', .7)
    cam((5.0, -4.3, 3.7), (-.75, 4.9, .55), 50, (-20, 24), (2, 28), (.35, 1.0), phone=dict(at=[.4, .6, -4.2])); probe((4.4, 2.4, 1.5), (0, Y0, 0), (X1, Y1, H)); st.meta['probe']['open'] = 1
    anchor((1.9, Y1 - .15, 2.86), (2.7, 6.6, 2.15), (1.9, Y1, 2.3)); anchor((1.55, Y1 - .2, 1.7), (2.5, 7.0, 1.6), (1.6, Y1 - .1, 1.28)); anchor((3.3, .95, tz + .17), (4.6, -.7, 1.45), (3.25, .9, tz)); anchor((3.8, 1.28, b2 + .15), (4.9, .1, 1.4), (3.8, 1.25, tz)); anchor((-4.8, 17.4, 3.1), (-1.6, 9.8, 3.0), (-4.8, 21, .8))
    meta(hour='noon', hours=False, outside='bay', mirror=['calacatta_fl'], exposure=1.0, warm=.2, contrast=1.1, air=dict(dir=[-.46, -.34]), keep=[.9, .6, -8.6, 8.7, 4.0, 5.1], sway=dict(palm=.55, palm_dry=.3, leaf=.2, leaf_dk=.2), points=dict(pool=[[px0, py0, -.13], [px1, py1, -.13]]), walk=dict(**{'in': [-10.4, -4.4, 9, 16.8]}, size=[9, 9], start=[4.7, 2.6], look=[-3, 8], block=[[px0 - .3, py0 - .3, px1 + .3, py1 + .3], [3.1, 4.5, 8.4, 5.7], [3.1, 5.6, 4.3, 7.6], [5.1, 6.4, 7.7, 7.6], [2.1, 0, 4.2, 1.7], [5.6, .5, 7.4, 2.2], [-3.6, -4.3, -1.9, -1.5], [-2.5, 2.7, -.4, 11.1], [-.1, 6.8, .3, 9.2], [.4, 8.7, 9, 9.2]])); return dict(size=2048)
