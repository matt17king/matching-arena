# The rooftop: the padel court over London, the bar, olive trees and a fire, with the sun going down.
from props import *
def build():
    dk = 'deck'; P = .22   # the raised part
    slab(-11, 13.5, -9, 22, -.3, 0, dk, 0, grain='y'); slab(-9.2, 2.9, -2.0, 18.2, 0, P, dk, .01, grain='y'); slab(2.9, 13.5, 9.6, 18.2, 0, P, dk, .01, grain='y')
    for a, b, at in (((2.915, -2.0), (2.915, 9.58), (5, 4)), ((-9.2, -2.015), (2.915, -2.015), (-3, -5)), ((2.93, 9.585), (13.5, 9.585), (8, 6))):
        with light_by('none'): tube([(*a, .07), (*b, .07)], .012, 'led_warm', 6)
        area(((a[0] + b[0]) / 2 + (.05 if a[0] == b[0] else 0), (a[1] + b[1]) / 2 - (.05 if a[0] != b[0] else 0), .12), (*at, 0), ((.06, abs(b[1] - a[1])) if a[0] == b[0] else (abs(b[0] - a[0]), .06)), 13 * math.dist(a, b), '#ffc583')
    padel_court(-7.4, -.2, 7.2, 15.0, P)
    for y in (3.5, 11): 
        for x in (-7.3, -.3): spot((x, y, P + 5.0 if 0 else 3.4), (-3.8, y, P), 60, 120, 1, '#eaf2ff')
    # the parapet
    slab(-11, -10.7, -9, 22, 0, .5, 'concrete_dk', .01); slab(-11, 13.5, 21.7, 22, 0, .5, 'concrete_dk', .01); plane(31, .8, (-10.85, 6.5, .9), 'glass_rail', (pi / 2, 0, pi / 2), smooth=None); plane(24.5, .8, (1.25, 21.85, .9), 'glass_rail', (pi / 2, 0, 0), smooth=None); rod((-10.85, -9, 1.31), (-10.85, 21.85, 1.31), .02, 'black_metal', 8); rod((-10.85, 21.85, 1.31), (13.5, 21.85, 1.31), .02, 'black_metal', 8)
    # the bench by the court
    bx, b0, b1, z = 1.15, 1.0, 4.5, P; [slab(bx - .32, bx + .32, a, b, z, z + .46, 'black', .008) for a, b in ((b0, b0 + .55), (b1 - .55, b1))]; [slab(bx - .3 + i * .1, bx - .3 + i * .1 + .085, b0 + .5, b1 - .5, z + .39, z + .455, 'teak', .006, grain='y') for i in range(6)]; slab(bx - .28, bx + .28, b0 + .5, b1 - .5, z + .33, z + .39, 'black_metal', 0)
    T = z + .458; racket((bx - .02, b0 + .8, T), 2.0, 'black', 'white'); racket((bx + .02, b0 + 1.35, T), 1.45, 'white', 'cloth_navy'); [ball(.033, (bx + dx, b0 + dy, T + .033), 'lime', 20) for dx, dy in ((.17, 1.7), (-.12, 1.86))]; cyl(.038, .2, (bx - .14, b0 + 1.7, T + .1), 'lime', seg=28); cyl(.039, .02, (bx - .14, b0 + 1.7, T + .2), 'black', seg=28); zz = T
    for i in range(3): zz = folded((bx, b0 + 2.35, zz), .42, .34, .045, 'towel', .1)
    # the bar and its stools
    x0, x1, y0, y1, h = 5.0, 5.8, 1.1, 5.9, 1.08; slab(x0, x1, y0, y1, h - .07, h, 'marquina', .005, grain='y'); slab(x0, x1, y0, y0 + .08, 0, h - .07, 'marquina', .005, grain='z'); slab(x0, x1, y1 - .08, y1, 0, h - .07, 'marquina', .005, grain='z'); slab(x0, x0 + .04, y0 + .08, y1 - .08, 0, h - .07, 'marquina', .003, grain='y'); slab(x0 + .3, x0 + .36, y0 + .08, y1 - .08, .03, h - .07, 'walnut_lt', .002, grain='z')
    for zc in (.04, h - .085):
        with light_by('none'): tube([(x0 + .4, y0 + .1, zc), (x0 + .4, y1 - .1, zc)], .01, 'led_warm', 6)
    area((x0 + .55, (y0 + y1) / 2, h - .1), (x0 + .4, (y0 + y1) / 2, 0), (.2, y1 - y0 - .2), 85, '#ffb870'); area((x0 + .42, (y0 + y1) / 2, .06), (x1 + 1.2, (y0 + y1) / 2, .1), (.06, y1 - y0 - .2), 50, '#ffb870')
    for i in range(4): stool(6.15 + .05 * (i % 2), y0 + .75 + i * 1.12, -pi / 2 + (.12 if i % 2 else -.1), 0, .76)
    tumbler((5.4, 2.2, h)); tumbler((5.3, 3.4, h)); bottle((5.15, 2.6, h), 'glass_dk'); [lathe([(.0, 0), (.036, .002), (.004, .008), (.004, .09), (.03, .12), (.036, .17), (.032, .21), (.03, .21), (.034, .17), (.026, .12), (0, .1)], (5.35, 4.6 + k * .14, h), 'glass', 24) for k in range(3)]
    # olive trees in their boxes
    for x, y, zz, r, s in ((1.75, 7.6, P, 1.25, 1), (4.1, 17.0, P, 1.25, 2), (-5.4, -4.6, 0, 1.35, 3), (12.2, 17.2, P, 1.1, 5)): planter(x, y, 1.35, 1.35, .82, 'concrete_dk', zz, True, s); olive_tree((x, y, zz + .76), 3.15, r * .92, s, 9000)
    planter(8.6, 20.6, 9.4, .7, .75, 'concrete_dk', 0, False); leaves([(4.4 + i * .42, 20.6 + .1 * (i % 3 - 1), .95, .3) for i in range(21)], 3600, .026, ('leaf_dk', 'leaf_dk', 'leaf'), 0, .95, 2.0, 9)
    # the fire and the sofas round it
    sofa_out(4.4, 5.35, 11.0, 14.2, P, 'x-', 3); sofa_out(6.2, 10.0, 16.0, 16.95, P, 'y+', 4); sofa_out(10.6, 11.55, 11.3, 14.2, P, 'x+', 3); fx, fy, fh = 7.9, 13.0, .44; s = .75
    for a in ((-s, s, -s * .62, -s * .32), (-s, s, s * .32, s * .62), (-s, -s * .55, -s * .4, s * .4), (s * .55, s, -s * .4, s * .4)): slab(fx + a[0], fx + a[1], fy + a[2], fy + a[3], P, P + fh, 'concrete_lt', .006)
    slab(fx - s * .56, fx + s * .56, fy - s * .33, fy + s * .33, P, P + fh - .08, 'black_matte', 0)
    with light_by('vert'): [ball(R.uniform(.02, .04), (fx + R.uniform(-.36, .36), fy + R.uniform(-.2, .2), P + fh - .06), R.choice(('dark', 'black', 'ember')), 8) for _ in range(70)]
    point((fx, fy, P + fh + .2), 190, '#ff8a3c', r=.16); lathe([(0, 0), (.12, 0), (.1, .04), (.05, .2), (.1, .38), (.17, .42), (.17, .45), (0, .45)], (3.75, 11.6, P), 'walnut_lt', 28)
    # the outdoor kitchen, nearest you
    slab(8.9, 9.9, -1.6, 6.6, 0, .92, 'black', .006); slab(8.82, 9.98, -1.7, 6.7, .92, .98, 'marquina', .005, grain='y'); slab(9.1, 9.75, 3.4, 4.25, .98, 1.05, 'steel', .01); grid(16, 14, lambda u, v: (9.1 + .65 * u, 3.4 + .85 * v, 1.05 + .2 * sin(min(1, u * 1.25) * pi * .8) ** .6 if 0 < u < 1 else 1.05), 'brushed', smooth=60); rod((9.06, 3.55, 1.16), (9.06, 4.1, 1.16), .012, 'chrome', 10); slab(9.15, 9.7, .3, 1.1, .981, .985, 'steel', 0); tube(spline([(9.78, .7, .98), (9.78, .7, 1.3), (9.68, .7, 1.38), (9.55, .7, 1.3)], 7), .014, 'brass', 10)
    for i in range(3): bottle((9.7, 1.6 + i * .12, .98), ('glass_dk', 'green', 'glass_dk')[i], .3)
    # the hour: a low sun over the city, off to the left behind the court
    sky('#9ab6e0', '#ffe0c0', 1.25); sun((.70, -.52, -.30), 6.5, '#ffc387', 1.4)
    cam((10.8, -7.4, 6.2), (-.2, 6.6, 1.0), 42, (-26, 42), (4, 40), (.22, 1.08), phone=dict(at=[2.2, .8, -4.6])); probe((4.0, 4.5, 2.2), (-11, -9, 0), (13.5, 22, 9)); st.meta['probe']['open'] = 1
    anchor((bx, b0 + 1.1, T + .25), (3.0, -.7, 1.9), (bx, b0 + 1.35, T)); anchor((-3.6, 6.2, P + 1.1), (3.4, .9, 3.4), (-3.6, 7.4, P + .4)); anchor((5.4, 3.2, 1.35), (8.6, .2, 2.0), (5.6, 3.5, .85))
    meta(hour='roof', high=1, exposure=1.35, warm=.25, points=dict(fire=[[fx, fy, P + fh - .06]]), air=dict(dir=[-.80, -.60]), sway=dict(olive=.7, olive_dk=.7, leaf=.35, leaf_dk=.35), walk=dict(**{'in': [-10.4, -8.6, 13, 21]}, size=[24, 31], start=[7.6, 7.6], look=[0, 5], block=[[-9.2, -2, .1, 15.2], [.7, .8, 1.6, 4.7], [4.9, 1, 6.5, 6], [1, 6.9, 2.5, 8.3], [4.3, 10.9, 5.4, 14.3], [6.1, 15.9, 10.1, 17], [10.5, 11.2, 11.6, 14.3], [7, 12.4, 8.8, 13.6], [8.8, -1.8, 10, 6.8], [3.3, 16.2, 4.9, 17.8], [-6.2, -5.4, -4.6, -3.8]])); return dict(size=2048)
