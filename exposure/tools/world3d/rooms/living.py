# The living room: leather round a marble table, the fire, the TV, London in the windows.
from props import *
W, D, H = 10.6, 9.6, 4.9
def sofa_run(x0, x1, y0, y1, back, seats, arm=(0, 0), m='leather_esp'):  # a low block sofa. back: which side the back is on ('x-','x+','y-','y+')
    ax = 0 if back[0] == 'y' else 1; L = (x1 - x0) if ax == 0 else (y1 - y0); dep = (y1 - y0) if ax == 0 else (x1 - x0); bt = .26
    slab(x0 + .03, x1 - .03, y0 + .03, y1 - .03, .0, .05, 'black_metal', .004)
    n = seats; a = 0
    for i in range(n):
        w = L / n; mid = (x0 + (i + .5) * w, (y0 + y1) / 2) if ax == 0 else ((x0 + x1) / 2, y0 + (i + .5) * w); sz = (w - .008, dep) if ax == 0 else (dep, w - .008); soft((*sz, .2), (*mid, .15), m, r=.03, crown=0, wr=.003)
        sgn = 1 if back[1] == '-' else -1; sh = bt / 2 * sgn; sd = dep - bt
        soft(((w - .012), sd, .2) if ax == 0 else (sd, (w - .012), .2), (mid[0], mid[1] + sh, .335) if ax == 0 else (mid[0] + sh, mid[1], .335), m, r=.05, crown=.03, wr=.009)
        bk = (dep / 2 - bt / 2) * -sgn; soft((w - .008, bt, .46) if ax == 0 else (bt, w - .008, .46), (mid[0], mid[1] + bk, .48) if ax == 0 else (mid[0] + bk, mid[1], .48), m, r=.055, crown=.012, wr=.007)
    for side, on in enumerate(arm):
        if on: e = (x0 + .13, x1 - .13)[side] if ax == 0 else (y0 + .13, y1 - .13)[side]; sz = (.26, dep, .46) if ax == 0 else (dep, .26, .46); soft(sz, ((e, (y0 + y1) / 2, .485) if ax == 0 else ((x0 + x1) / 2, e, .485)), m, r=.055, crown=.012, wr=.006)
def sticks(c, top, n, seed):  # a cluster of the stick chandelier
    r = random.Random(seed); rod(c, (c[0], c[1], top), .004, 'black_metal', 6)
    for i in range(n):
        d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, .8))).normalized(); o = Vector(c) + Vector([r.uniform(-.13, .13) for _ in 'xyz']); L = r.uniform(.3, .46); a, b = o - d * L, o + d * L; rod(a, b, .0085, 'bronze', 8)
        with light_by('none'): rod(b, b + d * .035, .0095, 'bulb', 8); rod(a, a - d * .035, .0095, 'bulb', 8)
def build():
    shell(W, D, H, 'oak')
    # the window wall, x = 0
    window((0, 0), (0, 2.3), 0, H, 1, 3.6); window((0, 4.0), (0, D - .25), 0, H, 2, 3.6)
    slab(-.3, .5, 2.3, 4.0, 0, H, 'walnut_dk', .003); panels((.5, 4.0), (.5, 2.3), 0, H, cols=1, rows=(.28, .72)); panels((.0, 4.0 + .03), (.5, 4.0 + .03), 0, H, cols=1, rows=(.28, .72)); panels((.5, 2.3 - .03), (0, 2.3 - .03), 0, H, cols=1, rows=(.28, .72)); slab(-.12, .24, D - .28, D, 0, H, 'walnut_dk')
    # the fire wall, y = D
    fx0, fx1, fy = 5.0, 7.7, D - .55
    panels((fx0, D - .04), (0.2, D - .04), 0, H, cols=4, rows=(.3, .68)); panels((W, D - .04), (fx1, D - .04), 0, H, cols=3, rows=(.3, .68))
    ox0, ox1, oz0, oz1 = 5.55, 7.15, .42, 1.22
    for a, b, z0, z1 in ((fx0, ox0, 0, H), (ox1, fx1, 0, H), (ox0, ox1, oz1, H), (ox0, ox1, 0, oz0)): slab(a, b, fy, D, z0, z1, 'calacatta', .001, grain='z')
    s = .24   # the surround stands proud of the wall
    for a, b, z0, z1 in ((fx0 + .1, ox0, 0, 1.62), (ox1, fx1 - .1, 0, 1.62), (ox0, ox1, oz1, 1.62), (ox0, ox1, .1, oz0)): slab(a, b, fy - s, fy, z0, z1, 'calacatta', .003, grain='x')
    slab(fx0 - .12, fx1 + .12, fy - s - .42, fy - s + .02, 0, .1, 'marquina', .006, grain='x')
    slab(ox0, ox1, D - .1, D, oz0, oz1, 'black_matte', 0); [slab(x - .01, x + .01, fy - s + .02, D, oz0, oz1, 'black_matte', 0) for x in (ox0 + .01, ox1 - .01)]; slab(ox0, ox1, fy - s, D, oz0, oz0 + .04, 'black_metal', .002); slab(ox0, ox1, fy - s, D, oz1 - .012, oz1, 'black_matte', 0)
    for x in (ox0 + .012, ox1 - .012): slab(x - .012, x + .012, fy - s - .012, fy - s + .03, oz0, oz1, 'brass_dk', .002)
    for z in (oz0 + .012, oz1 - .012): slab(ox0, ox1, fy - s - .012, fy - s + .03, z - .012, z + .012, 'brass_dk', .002)
    fcy = fy + .0; fz = oz0 + .05
    for a, b, r in (((5.95, fcy - .06, fz + .05), (6.78, fcy + .05, fz + .06), .055), ((6.0, fcy + .13, fz + .05), (6.72, fcy + .1, fz + .05), .06), ((6.05, fcy - .03, fz + .15), (6.62, fcy + .16, fz + .19), .05), ((6.7, fcy - .06, fz + .14), (6.28, fcy + .12, fz + .24), .045)): log(a, b, r)
    with light_by('vert'):
        for i in range(46): ball(R.uniform(.016, .034), (R.uniform(5.95, 6.76), fcy + R.uniform(-.1, .17), fz + .008), R.choice(('ember', 'log', 'log')), 8, (1, 1, .7))
    meta(points=dict(fire=[[6.36, fcy + .03, fz + .06]], tv=[[5.45, fy - .058, 3.02], [7.25, fy - .058, 3.02], [7.25, fy - .058, 2.0075], [5.45, fy - .058, 2.0075]], glow=[[6.36, fy - s - .12, .75]]))
    box((1.84, .045, 1.05), (6.35, fy - .032, 2.514), 'black', .006); area((6.36, fcy - .1, .75), (6.2, 5, .1), (.9, .35), 34, '#ff8a3c')
    # shelves each side, and what is on them
    L = (2.75, 4.55); y = D - .07
    for x0, x1, z in ((L[0], L[1], 3.35), (L[0], L[1], 2.72), (L[0], L[1], 1.62), (8.05, 9.5, 2.3), (8.05, 9.5, 1.74), (8.05, 9.5, 1.0)): rackshelf(x0, x1, y, z, .36)
    Y = D - .25
    ring((3.35, Y, 3.52), .13, .042); vase((3.98, Y, 3.35), .3, .06, 'black', 0); vase((4.2, Y - .03, 3.35), .2, .055, 'black_matte', 0)
    z = books((3.2, Y, 2.72), 3, .02, covers=('dark', 'black', 'dark')); pebble((3.2, Y, z), .06, 'gunmetal'); z = books((4.05, Y, 2.72), 3, .04, covers=('white', 'paper')); cyl(.045, .1, (4.05, Y, z + .05), 'copper')
    speaker((3.05, Y - .02, 1.62), .0, 1.25); slab(3.55, 4.05, Y - .17, Y + .13, 1.62, 1.71, 'black', .008); cyl(.14, .012, (3.76, Y - .02, 1.722), 'black_gloss', seg=48); cyl(.045, .004, (3.76, Y - .02, 1.73), 'red', seg=24); tube([(3.98, Y + .08, 1.74), (3.98, Y + .05, 1.76), (3.93, Y - .06, 1.752), (3.86, Y - .08, 1.745)], .005, 'steel', 8); cyl(.02, .04, (3.98, Y + .08, 1.735), 'steel')
    frame('art1', .34, .46, (8.35, Y + .06, 2.53), (-.12, 0, .05)); frame('art2', .36, .52, (8.72, Y + .1, 2.56), (-.1, 0, -.04)); vase((9.18, Y, 2.3), .34, .06, 'ceramic', 2); pebble((8.55, Y - .1, 2.3), .06, 'black')
    upright((8.15, Y, 1.74), 5); vase((8.65, Y, 1.74), .16, .08, 'ceramic', 1); z = books((9.1, Y, 1.74), 3); ball(.05, (9.1, Y, z + .035), 'copper', 20, (1, 1, .8))
    z = books((8.45, Y - .02, 1.0), 4, .08); ring((8.45, Y - .02, z + .03), .06, .015, 'black', (0, 0, 0)); speaker((9.12, Y - .02, 1.0), .0, 1.25)
    # the rug, the sofas
    slab(1.35, 8.75, 1.5, 7.55, 0, .016, 'rug', .006)
    with light_by('map', 1.1):
        sofa_run(1.75, 2.95, 3.16, 7.0, 'x-', 3, (0, 1)); sofa_run(1.75, 6.1, 1.95, 3.15, 'y-', 3, (1, 0)); sofa_run(7.35, 8.5, 2.2, 5.0, 'x+', 2, (0, 1))
    with light_by('map', .8):
        P = lambda w, x, y, z, rz, t=.17, m='linen_grey', lean=-.32: pillow(w, w * .92, t, (x, y, z), m, (lean, 0, rz))
        P(.64, 2.2, 6.35, .74, pi / 2); P(.6, 2.2, 4.95, .74, pi / 2 + .1); P(.46, 2.42, 4.62, .66, pi / 2 - .15); P(.6, 2.22, 3.55, .74, pi / 2 + .05); P(.52, 2.3, 2.62, .72, pi * .78, m='linen_dk'); P(.44, 2.62, 2.5, .66, pi * .9, m='linen_dk')
        P(.56, 3.6, 2.38, .73, pi - .06); P(.5, 4.0, 2.45, .7, pi + .1); P(.5, 5.15, 2.42, .7, pi, m='linen_dk'); P(.48, 5.58, 2.46, .69, pi + .12, m='linen_dk')
        P(.62, 8.05, 4.3, .74, -pi / 2); P(.52, 8.0, 3.1, .7, -pi / 2 + .1); P(.48, 7.82, 2.75, .68, -pi / 2 - .14)
    seat = [o for o in bpy.data.objects if o.get('mat') == 'leather_esp']
    drape((.75, 1.5), (2.75, 5.95, .95), [o for o in seat if o.location.x < 3.2 and o.location.y > 4.5], 'knit_grey', pi / 2 + .12, seed=4); drape((.6, 1.1), (4.55, 2.98, .9), [o for o in seat if o.location.y < 3.2 and o.location.x < 6], 'knit_grey', .2, seed=8); drape((.6, 1.2), (7.75, 4.62, .95), [o for o in seat if o.location.x > 7], 'knit_grey', 1.3, seed=11)
    # the table, and the ball in its case
    tx, ty, tz = 5.15, 5.25, .44; slab(tx - 1, tx + 1, ty - .95, ty + .95, .016, tz, 'marquina', .006, grain='x')
    bx, by = tx - .5, ty + .12; slab(bx - .23, bx + .23, by - .23, by + .23, tz, tz + .06, 'black', .006); g = .22; zc = tz + .06
    for a in ((bx - g, by, 0), (bx + g, by, 0), (bx, by - g, 1), (bx, by + g, 1)): box((.005, g * 2, .46) if not a[2] else (g * 2, .005, .46), (a[0], a[1], zc + .23), 'glass', 0)
    box((g * 2, g * 2, .005), (bx, by, zc + .46), 'glass', 0)
    for sx in (-1, 1):
        for sy in (-1, 1): box((.004, .004, .46), (bx + sx * g, by + sy * g, zc + .23), 'glass_edge', 0)
        rod((bx - g, by + sx * g, zc + .46), (bx + g, by + sx * g, zc + .46), .003, 'glass_edge', 4); rod((bx + sx * g, by - g, zc + .46), (bx + sx * g, by + g, zc + .46), .003, 'glass_edge', 4)
    lathe([(.06, 0), (.062, .012), (.05, .03), (.044, .03)], (bx, by, zc), 'black_metal', 32); load('trionda.glb', (bx, by, zc + .022), .3); st.meta['models'][-1].update(id='ball', spin=.35)
    slab(tx + .12, tx + .34, ty + .42, ty + .62, tz, tz + .05, 'black', .004); pebble((tx + .23, ty + .52, tz + .05), .13)
    z = books((tx + .02, ty - .38, tz), 3, .5, .34, .26, ('white', 'paper'), 'cover1'); z = books((tx + .55, ty + .1, tz), 3, .35, .36, .28, ('white', 'cream')); pebble((tx + .55, ty + .1, z), .05, 'black_gloss'); tumbler((tx + .5, ty - .58, tz))
    slab(6.35, 7.15, 2.2, 3.1, .016, .36, 'marquina', .006); z = books((6.6, 2.85, .36), 3, .3, .32, .25, ('white', 'dark'), 'cover2'); knot((6.88, 2.5, .36), .1, 'ceramic')
    for i, (c, n) in enumerate((((3.3, 7.6, 2.75), 9), ((4.35, 7.2, 2.35), 10), ((5.3, 7.0, 2.15), 9))): sticks(c, H, n, 5 + i); point((c[0], c[1], c[2]), 22, '#ffd3a0', r=.3)
    # the two walls behind you
    panels((0, .04), (W, .04), 0, H, cols=7, rows=(.3, .68), m='walnut'); panels((W - .04, 0), (W - .04, D), 0, H, cols=6, rows=(.3, .68))
    # light: the sky through the glass, a low soft sun, and picture lights on the walls
    for y0, y1 in ((0.1, 2.2), (4.1, D - .3)): area((-.45, (y0 + y1) / 2, H / 2), (4, (y0 + y1) / 2, .6), (H, y1 - y0), 330 * (y1 - y0), '#dfeaff', 'day')
    outside(D + 6, 9, (-1.6, D / 2, 2.5), (pi / 2, 0, pi / 2))
    sun((.72, .3, -.5), 9, '#ffd9a8', 1.2)
    for x, z in ((3.6, 4.7), (8.8, 4.7), (6.35, 4.75)): spot((x, D - 1.3, H - .05), (x, D - .1, 1.8), 120, 62, .8, '#ffdcb4')
    for x, y in ((5.1, 5.2), (2.6, 3.0), (8, 3.6)): spot((x, y, H - .05), (x, y, 0), 90, 70, .9, '#ffe2c0')
    cam((9.75, .7, 4.05), (4.75, 5.55, .75), 45, (-38, 34), (5, 52), (.3, 1.06), phone=dict(at=[5.2, .7, -5.6])); probe((5.1, 5, 1.7), (0, 0, 0), (W, D, H))
    anchor((bx, by, zc + .54), (6.05, 3.9, 1.3), (bx, by, zc + .14)); anchor((3.05, Y - .2, 1.86), (3.9, 6.5, 2.15)); anchor((tx + .02, ty - .38, tz + .12), (6.2, 3.7, 1.5))
    meta(hour='golden', walk=dict(size=[W, D], start=[7.0, 6.9], look=[3.4, 4.8], block=[[1.7, 1.9, 6.2, 3.2], [1.7, 3.1, 3.0, 7.1], [7.3, 2.1, 8.6, 5.1], [4.1, 4.25, 6.2, 6.25], [6.3, 2.2, 7.2, 3.1], [4.9, 8.3, 7.9, 9.6], [2.7, 9.1, 4.6, 9.6], [8, 9.1, 9.6, 9.6], [0, 2.2, .6, 4.1]]))
    return dict(size=2048)
