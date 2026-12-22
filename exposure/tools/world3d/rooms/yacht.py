# Monaco: the aft deck on race day. x runs toward the stern, the quay and the circuit are off to the right (+y).
from vehicles import *
SEA, QUAY = -6.5, -4.7
def path(n=90, off=0):  # the sofa's line round the stern: in from the starboard side, round, and out again
    P = spline([(-.1, 3.3, 0), (1.6, 3.3, 0), (3.0, 3.25, 0), (4.2, 2.6, 0), (4.85, 1.3, 0), (4.95, 0, 0), (4.85, -1.3, 0), (4.2, -2.6, 0), (3.0, -3.25, 0), (1.6, -3.3, 0), (-.1, -3.3, 0)], 40); d = np.cumsum([0] + [(b - a).length for a, b in zip(P, P[1:])]); L = d[-1]
    def at(u, o, z): s = min(max(u, 0), 1) * L; i = min(int(np.searchsorted(d, s, 'right')) - 1, len(P) - 2); k = (s - d[i]) / (d[i + 1] - d[i]); p = P[i].lerp(P[i + 1], k); t = (P[min(i + 2, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); n = Vector((t.y, -t.x, 0)); return (p.x + n.x * o, p.y + n.y * o, z)   # o: toward the middle
    return at, L
def sweep(at, u0, u1, prof, m, n=16, r=.0, **k):  # a cushion that follows the line: prof is its outline (o, z)
    P = np.array(prof); c = P.mean(0); nu = n + 6; us = [u0, u0 + r * .15, u0 + r * .5] + list(np.linspace(u0 + r, u1 - r, n)) + [u1 - r * .5, u1 - r * .15, u1]; sc = [0, .9, .985] + [1] * n + [.985, .9, 0]
    grid(len(P), nu, lambda a, b: (lambda i, j: at(us[j], *(c + (P[i] - c) * sc[j])))(int(round(a * len(P))) % len(P), int(round(b * (nu - 1)))), m, closeu=True, smooth=80, **k)
def rr(o0, o1, z0, z1, r, n=5): return [((o0 + o1) / 2 + a, (z0 + z1) / 2 + b) for a, b in rrect(o1 - o0, z1 - z0, r, n)][::-1]
def outline(off=0, n=60):  # the edge of the deck, port side forward round the stern to starboard
    P = [(-12 + i * 1.0, -(4.35 + off)) for i in range(15)]; P += [(2.6 + (3.9 + off) * sin(a), -(4.35 + off) * cos(a)) for a in np.linspace(0, pi, n)]; return P + [(2 - i * 1.0, 4.35 + off) for i in range(15)]
def build():
    O_ = outline(); me = bpy.data.meshes.new('deck'); me.from_pydata([(x, y, 0) for x, y in O_], [], [list(range(len(O_)))]); me.update(); put(me, 'teak', smooth=None, grain='x')
    # the hull falling away outside the rail
    ring = [(0, 0), (.02, .1), (.08, .16), (.36, .16), (.46, .1), (.62, -.25), (1.0, -1.1), (1.15, -2.2), (.9, -4.4), (.4, -6.9)]; Q = [outline(o) for o, _ in ring]
    grid(len(O_), len(ring), lambda u, v: (lambda i, j: (*Q[j][i], ring[j][1]))(int(round(u * (len(O_) - 1))), int(round(v * (len(ring) - 1)))), 'hull', smooth=70, flip=True); s0, s1 = outline(.75), outline(.78); [tube([(x, y, z) for x, y in outline(o)], .035, m, 6) for o, z, m in ((1.03, -1.1, 'navy_gloss'), (.5, .02, 'steel'))]
    # the rail: bronze over glass
    R_ = outline(.2); keep = [p for p in R_ if p[0] > -1.6 or p[1] < 0 and p[0] > -5.4]; tube([(x, y, 1.12) for x, y in keep], .042, 'copper', 12); d = 0; last = None; cum = [0]
    for a, b in zip(keep, keep[1:]): cum.append(cum[-1] + math.dist(a, b))
    at_ = lambda s: (float(np.interp(s, cum, [p[0] for p in keep])), float(np.interp(s, cum, [p[1] for p in keep]))); n = int(cum[-1] / 1.35)
    for i in range(n + 1): x, y = at_(i * cum[-1] / n); rod((x, y, .15), (x, y, 1.1), .022, 'chrome', 10); [cyl(.034, .05, (x, y, z), 'chrome', seg=12) for z in (.32, .92)]
    grid(int(cum[-1] / .2), 2, lambda u, v: (*at_(u * cum[-1]), .26 + .72 * v), 'glass_rail', smooth=80)
    # the house: glass doors, white sides, navy wings, the roof with its domes
    slab(-12, -4.7, -3.7, -3.45, 0, 2.7, 'hull', .02); slab(-12, -4.7, 3.45, 3.7, 0, 2.7, 'hull', .02); slab(-12, -11.9, -3.7, 3.7, 0, 2.7, 'black_matte', 0); slab(-4.72, -4.66, -3.45, 3.45, 2.5, 2.7, 'black_metal', .004); slab(-4.72, -4.66, -3.45, 3.45, 0, .06, 'black_metal', .004); plane(6.9, 2.5, (-4.7, 0, 1.28), 'glass_tint', (pi / 2, 0, pi / 2), smooth=None); [slab(-4.73, -4.65, y - .035, y + .035, 0, 2.6, 'black_metal', .004) for y in (-3.4, -1.75, 0, 1.75, 3.4)]
    slab(-12, -4.75, -3.45, 3.45, .001, .012, 'carpet', 0); sofa_out(-9.4, -8.3, -2.6, 2.6, .01, 'x-', 4, 'walnut', 'linen_cream', 'linen_navy'); slab(-7.6, -6.7, -1, 1, .01, .42, 'walnut', .006); area((-8, 0, 2.6), (-8, 0, 0), (4, 4), 80, '#ffe2bc')
    P = [(-12.5, -4.3), (-2.6, -4.3), (-1.7, -3.2), (-1.55, 0), (-1.7, 3.2), (-2.6, 4.3), (-12.5, 4.3)]; prism(P, .42, (0, 0, 2.7), 'hull', bev=.12, seg=4); prism([(x * .985 - .1, y * .94) for x, y in P], .05, (0, 0, 2.66), 'white', bev=0)
    for s in (-1, 1): prism([(-6.4, 0), (-3.6, 0), (-2.2, 2.72), (-3.3, 2.72)], .16, (0, s * 4.12 + .08, .1), 'navy_gloss', (pi / 2, 0, 0), .03); prism([(-7.5, 0), (-5, 0), (-4.6, 1.0), (-7.5, 1.0)], .1, (0, s * 4.2 + .05, .12), 'hull', (pi / 2, 0, 0), .02)
    for x, y in ((-5.2, -2.9), (-5.2, 2.9)): lathe([(0, 0), (.4, 0), (.4, .2)] + [(p.x, p.y) for p in spline([(.42, .22, 0), (.72, .28, 0), (.82, .48, 0), (.84, .9, 0), (.82, 1.35, 0), (.66, 1.62, 0), (.35, 1.74, 0), (0, 1.77, 0)], 6)], (x, y, 3.1), 'navy_gloss', 56, smooth=60)
    slab(-6.6, -5.5, -.55, .55, 3.1, 4.7, 'navy_gloss', .05); [slab(-5.5, -5.47, -.4, .4, 3.7 + i * .12, 3.75 + i * .12, 'black_metal', 0) for i in range(6)]; [rod((-4.6, y, 3.1), (-4.55, y, 4.8), .012, 'steel', 6) for y in (-1.2, 1.3)]; [soft((.8, 1.6, .4), (-8.4, y, 3.35), 'linen_cream', r=.07) for y in (-2.4, 0, 2.4)]; [soft((.25, 1.6, .5), (-8.9, y, 3.75), 'linen_cream', r=.07) for y in (-2.4, 0, 2.4)]
    # the screen by the bar
    tx, ty, tz = -2.75, 3.45, 1.85; ta = .62; c_, s_ = sin(ta), cos(ta); box((1.98, .05, 1.14), (tx, ty, tz), 'black', .01, rot=(0, 0, ta)); f = Matrix.Translation((tx, ty, tz)) @ Matrix.Rotation(ta, 4, 'Z'); st.meta.setdefault('points', {})['tv'] = [list(f @ Vector((a, -.03, b))) for a, b in ((-.96, .54), (.96, .54), (.96, -.54), (-.96, -.54))]; rod((tx - .1, ty + .1, tz + .5), (tx - .2, ty + .1, 2.7), .03, 'black_metal')
    # the bar
    slab(-3.75, -2.95, -3.1, -.5, 0, 1.0, 'walnut', .01, grain='z'); slab(-3.85, -2.85, -3.2, -.4, 1.0, 1.06, 'calacatta', .008, grain='y'); [slab(-2.95, -2.944, y - .003, y + .003, 0, 1, 'black', 0) for y in (-2.45, -1.8, -1.15)]; tube(spline([(-2.95, -3.0, .24), (-2.72, -3.0, .24), (-2.7, -2.8, .24), (-2.7, -.8, .24), (-2.72, -.6, .24), (-2.95, -.6, .24)], 6), .02, 'copper', 10)
    for y in (-2.75, -1.8, -.85): lathe([(0, .02), (.05, .02), (.19, .012), (.2, 0), (0, 0)], (-2.2, y, 0), 'copper', 40); rod((-2.2, y, .01), (-2.2, y, .7), .03, 'copper', 16); lathe([(0, 0), (.19, 0), (.2, .03), (.2, .07), (.18, .1), (0, .105)], (-2.2, y, .69), 'leather_brn', 40)
    for i, m in enumerate(('glass_dk', 'steel', 'steel')): bottle((-3.5, -.75 - i * .13, 1.06), m, .3 - .04 * i)
    for i in range(4): lathe([(0, 0), (.032, .002), (.004, .008), (.004, .1), (.02, .13), (.026, .24), (.024, .24), (0, .12)], (-3.2, -1.7 - i * .1, 1.06), 'glass', 20)
    for y in (.85, 1.95): lounger(-3.15, y, pi / 2, 0, 'linen_cream', 'walnut')
    lathe([(0, .5), (.22, .5), (.22, .47), (0, .47)], (-2.7, 2.85, 0), 'walnut', 32); [rod((-2.7 + .14 * cos(a), 2.85 + .14 * sin(a), 0), (-2.7 + .16 * cos(a), 2.85 + .16 * sin(a), .48), .012, 'copper', 6) for a in (0, 2.1, 4.2)]; books((-2.7, 2.85, .5), 1, .3, .2, .15)
    # the sofa round the stern
    at, L = path(); lb = light_by('vert'); lb.__enter__(); n = 9
    for i in range(n): u0, u1 = i / n + .0012, (i + 1) / n - .0012; sweep(at, u0, u1, rr(.02, .92, .2, .47, .09), 'linen_cream', 14, .012); (sweep(at, u0, u1, [(o - .12 * (z - .4), z) for o, z in rr(-.02, .24, .42, .92, .1)], 'linen_cream', 14, .012) if 0 < i < n - 1 else None)
    for u, w in ((.052, .05), (.948, .05)):   # a navy throw over each end
        pr = spline([(.95, .16, 0), (.97, .4, 0), (.86, .5, 0), (.5, .492, 0), (.1, .5, 0), (-.03, .46, 0), (-.05, .2, 0)], 6); thicken(grid(26, len(pr), lambda a, b: (lambda p: at(u + (a - .5) * w * (1 + .06 * sin(b * 9)), p.x + .012 * sin(a * 30 + b * 4), p.y + .008 * sin(a * 24 + b * 3)))(pr[int(round(b * (len(pr) - 1)))]), 'linen_navy', smooth=80), .012)
    for u, dz, m, r in ((.40, 0, 'linen_navy', .1), (.43, 0, 'linen_cream', -.12), (.46, 0, 'linen_navy', .15), (.66, 0, 'linen_navy', 0), (.70, 0, 'linen_cream', .1), (.735, 0, 'linen_navy', -.1)): p = Vector(at(u, .36, .7)); q = Vector(at(u, 1.2, .7)) - p; pillow(.48, .46, .16, p, m, (-.32, 0, math.atan2(q.y, q.x) + pi / 2 + r))
    lb.__exit__(None, None, None); sweep(at, .1, .9, [(-.14, .03), (.9, .03), (.9, .2), (-.02, .2), (-.02, .74), (-.14, .74)][::-1], 'walnut', 80, .002); sweep(at, 0, .1, [(-.02, .03), (.9, .03), (.9, .2), (-.02, .2)][::-1], 'walnut', 10, .002); sweep(at, .9, 1, [(-.02, .03), (.9, .03), (.9, .2), (-.02, .2)][::-1], 'walnut', 10, .002)
    # the table
    x0, x1, y0, y1, h = 1.2, 2.55, -1.35, 1.35, .46; [slab(x, x + .11, y, y + .11, 0, h - .06, 'walnut', .01) for x in (x0, x1 - .11) for y in (y0, y1 - .11)]; slab(x0, x1, y0, y1, h - .1, h - .035, 'walnut', .008, grain='y'); slab(x0 + .03, x1 - .03, y0 + .03, y1 - .03, .1, .15, 'walnut', .006, grain='y'); prism(rrect(x1 - x0 + .02, y1 - y0 + .02, .06), .035, ((x0 + x1) / 2, 0, h - .035), 'calacatta', bev=.006)
    bx, by = 1.75, .98; lathe([(0, 0), (.1, 0), (.12, .02), (.15, .24), (.16, .25), (.155, .26), (.14, .24), (.11, .04), (0, .04)], (bx, by, h), 'silver', 48); [tube([(bx + s * .15, by + .03, h + .2), (bx + s * .185, by, h + .18), (bx + s * .15, by - .03, h + .2)], .008, 'silver', 8) for s in (-1, 1)]; [box((.04, .04, .04), (bx + .09 * cos(a), by + .09 * sin(a), h + .22), 'glass_edge', .006, rot=(a, a * 2, a)) for a in range(9)]
    d = Vector((.22, -.1, .95)).normalized(); q = d.to_track_quat('Z', 'Y').to_euler(); lathe([(0, 0), (.044, 0), (.046, .15), (.03, .2), (.015, .24), (.015, .28), (0, .28)], (bx, by, h + .08), 'emerald', 28, q); lathe([(.031, .195), (.017, .235), (.0175, .3), (0, .305)], (bx, by, h + .08), 'gold', 24, q)
    gx, gy = 1.6, .32; [(lathe([(0, 0), (.036, 0), (.038, .03), (.03, .07), (.024, .1), (.026, .15), (.024, .16), (0, .155)], (gx + s * .037, gy, h), 'black', 28), lathe([(0, .0005), (.03, .0005)], (gx + s * .037, gy, h + .156), 'glass_dk', 20)) for s in (-1, 1)]; box((.05, .035, .06), (gx, gy, h + .08), 'rubber_blk', .008)
    prism(rrect(.24, .33, .004), .008, (2.12, -.62, h), 'white', (0, 0, .5), .001); plane(.236, .326, (2.12, -.62, h + .0085), 'img:programme', (0, 0, .5), uv=None, smooth=None); prism(rrect(.24, .33, .004), .007, (1.86, -.74, h), 'paper', (0, 0, .75), .001)
    lp = spline([(2.2, -.02, 0), (2.02, .1, 0), (1.95, -.1, 0), (2.1, -.2, 0), (2.28, -.14, 0), (2.38, .02, 0)], 9, True); tube([(p.x, p.y, h + .005 + .003 * sin(i * .4)) for i, p in enumerate(lp)], .012, 'blue', 6, True, flat=.16); prism(rrect(.085, .125, .006), .003, (2.42, .1, h), 'white', (0, 0, -.6), 0)
    # the harbour: the quay, the road, its rails and fences, the stands, and the boats tied up along it
    Q0 = Vector((11, 20, 0)); u = Vector((-.47, .883, 0)); nn = Vector((.883, .47, 0)); W = lambda a, b, z=QUAY: tuple(Q0 + u * a + nn * b + Vector((0, 0, z))); ang = math.atan2(u.y, u.x); vt = light_by('vert'); vt.__enter__()
    sheet = lambda a0, a1, b0, b1, z, m, na=60, nb=4: grid(nb, na, lambda p, q: W(a0 + (a1 - a0) * q, b0 + (b1 - b0) * p, z), m, smooth=None); bx_ = lambda a0, a1, b0, b1, z0, z1, m: box((a1 - a0, b1 - b0, z1 - z0), W((a0 + a1) / 2, (b0 + b1) / 2, (z0 + z1) / 2), m, 0, rot=(0, 0, ang))
    sheet(-90, 215, -.6, 5, QUAY + .055, 'concrete_lt', 120, 5); sheet(-90, 215, 16, 46, QUAY + .02, 'concrete_lt', 120, 8); bx_(-90, 215, -.6, 0, SEA - 1, QUAY + .05, 'concrete'); sheet(-90, 215, 5, 16, QUAY + .02, 'track', 120, 8); [sheet(-90, 215, b, b + .18, QUAY + .035, 'line_white', 60, 2) for b in (5.2, 15.6)]; bx_(-90, 192, -150, -.6, SEA - 1, SEA - .9, 'concrete') if 0 else None
    for i in range(60): bx_(-60 + i * 4, -58 + i * 4, 4.4, 5.0, QUAY, QUAY + .06, 'kerb_red'); bx_(-58 + i * 4, -56 + i * 4, 4.4, 5.0, QUAY, QUAY + .06, 'white')
    for b in (3.4, 17.0): [bx_(-90, 200, b, b + .08, QUAY + z, QUAY + z + .24, 'armco') for z in (.2, .52, .84)]; [bx_(i * 4 - 88, i * 4 - 87.9, b, b + .1, QUAY, QUAY + 3.6, 'black_metal') for i in range(72)]
    vt.__exit__(None, None, None)
    with light_by('none'): [plane(290, 2.5, W(55, b + .05, QUAY + 2.35), 'wire', (pi / 2, 0, ang), smooth=None) for b in (3.4, 17.0)]
    vt = light_by('vert'); vt.__enter__(); S = []
    def stand(p0, along, back, length, rows, z0=QUAY + 1.6, rise=.42, tread=.8):
        p0, along, back = Vector(p0), Vector(along), Vector(back); a_ = math.atan2(along.y, along.x)
        for i in range(rows): c = p0 + along * length / 2 + back * (i + .5) * tread; box((length, tread, .5), (c.x, c.y, z0 + i * rise), 'concrete_lt', 0, rot=(0, 0, a_)); (box((length, .06, .3), (c.x + back.x * .3, c.y + back.y * .3, z0 + i * rise + .36), 'navy_gloss', 0, rot=(0, 0, a_)) if i % 1 == 0 else None)
        c = p0 + along * length / 2; box((length, .2, 1.7), (c.x, c.y, z0 - .6), 'navy_gloss', 0, rot=(0, 0, a_)); e = c + back * (rows * tread + .4); box((length, .3, rows * rise + 3), (e.x, e.y, z0 + rows * rise / 2 - .4), 'white', 0, rot=(0, 0, a_)); top = p0 + back * rows * tread; S.extend([[p0.x, p0.y, z0 + .25], [*(p0 + along * length).xy, z0 + .25], [top.x, top.y, z0 + rows * rise + .25]])
    stand(W(18, 20), u, nn, 62, 20); stand(W(86, 20), u, nn, 70, 20); stand(W(196, 6), -nn, u, 90, 20); stand(W(-60, 20), u, nn, 70, 20)
    bx_(192, 226, -170, 60, SEA - 1, QUAY + .05, 'concrete_lt'); bx_(150, 175, 40, 60, QUAY, QUAY + 12, 'cream')
    vt.__exit__(None, None, None)
    for i, (a, l) in enumerate(((40, 19), (63, 23), (88, 26), (114, 22), (141, 27))): p = W(a, -1.5 - l * .5, SEA); 
    k = 0
    for a, b, l, turn in ((36, 0, 18, pi), (57, 0, 23, pi), (80, 0, 27, pi), (104, 0, 22, pi), (128, 0, 28, pi)):
        c = Q0 + u * a + nn * (-1.6 - l / 2); y_ = math.atan2(-nn.y, -nn.x)
        with dyn(f'boat{k}', (c.x, c.y, SEA)):
            with light_by('vert'): motor_yacht((c.x, c.y, SEA), y_, l)
        k += 1
    for b, l in ((-22, 30), (-38, 26), (-54, 32), (-70, 27), (-87, 34), (-105, 28)):
        c = Q0 + u * (190 - l / 2) + nn * b
        with dyn(f'boat{k}', (c.x, c.y, SEA)):
            with light_by('vert'): motor_yacht((c.x, c.y, SEA), math.atan2(-u.y, -u.x), l)
        k += 1
    for i, (m, a) in enumerate((('red_gloss', 40), ('navy_gloss', 52), ('orange', 80))):
        p = W(a + 500, 10.5, QUAY + .03)   # out of the way, so that no still car leaves its shadow on the road
        with dyn('f1' + 'abc'[i], p):
            with light_by('vert'): f1_car(p, ang + pi, m)
    st.meta['points'].update(track=[list(W(-88, 10.5, QUAY + .03)), list(W(212, 10.5, QUAY + .03))], stands=S, lens=[list(W(12, 4.3, QUAY + 2.0)), list(W(70, 10.5, QUAY + .5))])
    sky('#5a92d8', '#e4effa', 1.3); sun((.52, .30, -.80), 6.6, '#fff1dc', .6)
    cam((9.2, -7.4, 5.3), (-1.2, 2.5, 1.15), 47, (-34, 20), (3, 44), (.3, 1.05), phone=dict(at=[1.4, .4, -.4])); probe((.8, 0, 1.7), (-12, -5, 0), (7, 5, 5)); st.meta['probe']['open'] = 1
    anchor((2.12, -.62, h + .16), (3.4, -2.2, 1.6), (2.05, -.6, h)); c = W(66, 10.5, QUAY + 4.6); anchor(c, (3.6, 3.2, 3.4), W(78, 8, QUAY + 1))
    meta(hour='noon', hours=False, outside='harbour', exposure=.95, warm=.2, contrast=1.1, air=dict(dir=[-.52, .30]), walk=dict(**{'in': [-4.6, -4.2, 5.9, 4.2]}, size=[6, 4], start=[.2, -1.9], look=[-1.5, 5], block=[[-4.6, -3.4, -2.1, -.3], [-4.6, .3, -2, 3.2], [1.1, -1.5, 2.7, 1.5], [-.3, 2.2, 6, 4.3], [-.3, -4.3, 6, -2.2], [3.8, -4, 6, 4]])); return dict(size=2048)
