from common import *
def build(M):
    W, D = 9.4, 9; X = W / 2; shell(M, W, D, floor='oak', doors=(1, 0), skip_r=[(-1.95, 0, .05, H)])
    rub = box('rubber', (4.6, 5.9, .02), (X - 2.3, -1.55, 0), M['rubber'], .003); [box('rj', (4.6, .006, .0205), (X - 2.3, -4.5 + i * .98, 0), M['blackp'], 0) for i in range(1, 6)]; [box('rj', (.006, 5.9, .0205), (X - 4.6 + i * .92, -1.55, 0), M['blackp'], 0) for i in range(1, 5)]
    py = .95; box('pillar', (.34, 2.0, H), (X - .1, py, 0), M['white'], .003)
    # the punch bag, on its chain
    bx, by = 3.0, -2.3; o = [lathe('bagb', [(0, 0), (.15, 0), (.19, .03), (.2, .1), (.2, 1.12), (.19, 1.2), (.15, 1.23), (0, 1.23)], (0, 0, -1.95), M['tan'], 48)] + [lathe('strap', [(.201, 0), (.205, .004), (.205, .05), (.201, .054)], (0, 0, z), M['leather'], 48) for z in (-1.78, -.9)] + [tube('chain', [(cos(a) * .17, sin(a) * .17, -.72), (0, 0, -.3)], .007, M['chrome'], 8) for a in [i * pi / 2 + .4 for i in range(4)]] + [cyl('swivel', .03, .07, (0, 0, -.32), M['gold'], 24)]
    for i in range(9): a = [(sin(t) * .011, 0, cos(t) * .02) for t in [j * 2 * pi / 12 for j in range(12)]]; c = tube('link', [(p[0] if i % 2 else 0, 0 if i % 2 else p[0], p[2] - .24 + i * .028) for p in a], .0035, M['chrome'], 6, closed=True); o.append(c)
    T_ = H - .18; move(o, (bx, by, T_), 0); group(o, 'punchbag', (bx, by, T_), kind='swing', speed=.9, by=.012); box('beam', (.12, 1.2, .1), (bx, by, H - .27), M['iron'], .006); solid(bx - .3, by - .3, bx + .3, by + .3); spot('bags', (bx - .9, by - .6, H - .2), (bx, by, 1.2), 90, angle=36)
    # the gloves on their hook
    gy = -.75; hk = [cyl('hook', .03, .015, (X - .03, gy, 2.12), M['gold'], 24, (0, -pi / 2, 0)), tube('hookp', [(X - .03, gy, 2.12), (X - .1, gy, 2.11), (X - .11, gy, 2.15)], .008, M['gold'], 10, 4)]
    for s in (-1, 1): g = bring('glove', height=.3, tilt=(0, pi * .8, 0), maxf=9000, loc=(X - .13, gy + s * .1, 1.5 - (.05 if s > 0 else 0)), rot=pi / 2 + s * .35); tube('lace', [(X - .11, gy, 2.13), (X - .12, gy + s * .05, 1.95), (X - .13, gy + s * .1, 1.78 - (.05 if s > 0 else 0))], .004, M['paper'], 6, 4)
    spot('glv', (X - 1.0, gy, H - .2), (X, gy, 1.65), 60, angle=30)
    # the dumbbells
    ry, rx = -.75, X - .42; [tube('rk', [(rx - .28, ry + s * .72, .02), (rx + .02, ry + s * .72, 1.05)], .026, M['iron'], 10) for s in (-1, 1)]; [tube('rk', [(rx + .3, ry + s * .72, .02), (rx + .02, ry + s * .72, 1.05)], .022, M['iron'], 10) for s in (-1, 1)]; [tube('rk', [(rx - .34, ry + s * .72, .025), (rx + .34, ry + s * .72, .025)], .026, M['iron'], 10) for s in (-1, 1)]
    for k, (z, ox, w, n) in enumerate(((.24, -.17, .34, 4), (.56, -.08, .29, 5), (.88, .0, .24, 6))):
        [tube('rkb', [(rx + ox + dx, ry - .74, z + dx * .25), (rx + ox + dx, ry + .74, z + dx * .25)], .014, M['iron'], 8) for dx in (-.07, .07)]
        for i in range(n): d = bring('dumb', width=w, loc=(rx + ox, ry - .6 + 1.2 * (i + .5) / n, z + .012), rot=pi / 2 + .02 * i, maxf=700); recolor(d, '#3a3b3f', .5, name='dumb')
    solid(rx - .4, ry - .8, X, ry + .8)
    # thirteen medals along a walnut rail, on the marble
    mx = X - .3; box('mrail', (.05, 1.6, .09), (mx, py, 2.25), M['walnut_h'], .006, along='y'); R = random.Random(8); cols = [('#1f4fb0', '#ffffff'), ('#c8232c', '#f4d13a'), ('#1c8a4b', '#ffffff'), ('#f08a1d', '#1f2c5c'), ('#5a2d91', '#f4d13a'), ('#0d7f97', '#ffffff'), ('#d8d23a', '#1c8a4b'), ('#c8232c', '#ffffff'), ('#1f2c5c', '#f08a1d'), ('#7fc4ea', '#1f4fb0'), ('#e25b86', '#ffffff'), ('#1f4fb0', '#c8232c'), ('#17181c', '#d8b24a')]
    for i, (a, b) in enumerate(cols):
        y = py - .69 + i * .115; l = .46 + R.uniform(-.06, .12); m = picmat('rib' + str(i), art('rib' + str(i), 64, 512, lambda im, d: (d.rectangle([22, 0, 42, 512], fill=b)), a), .7, two=True); x = mx - .028
        for s in (-1, 1):
            bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); g = []
            for k in range(9): t = k / 8; yy = y + s * .02 * (1 - t); g.append((bm.verts.new((x - .003 - .012 * t - (.002 if s > 0 else 0), yy - .015, 2.32 - .0 - t * l)), bm.verts.new((x - .003 - .012 * t - (.002 if s > 0 else 0), yy + .015, 2.32 - t * l))))
            for k, (p, q) in enumerate(zip(g, g[1:])):
                f = bm.faces.new((p[0], q[0], q[1], p[1]))
                for lp, uvv in zip(f.loops, ((0, 1 - k / 8), (0, 1 - (k + 1) / 8), (1, 1 - (k + 1) / 8), (1, 1 - k / 8))): lp[uv].uv = uvv
            obj('ribbon', bm, m)
        mt = [M['gold'], mat('silverm2', '#cfd0d4', .24, 1), M['bronze']][i % 3]; z = 2.32 - l - .035; cyl('medal', .036, .006, (x - .016, y, z), mt, 36, (0, -pi / 2, 0), bevel=.0015); lathe('medalr', [(.026, 0), (.029, .002), (.032, 0)], (x - .0222, y, z), mt, 32, (0, -pi / 2, 0)); text('medaln', ['10K', '21K', '42K'][i % 3], .02, (x - .023, y, z), mt, (pi / 2, 0, -pi / 2), .001)
    spot('med', (X - 1.5, py, H - .2), (X - .3, py, 1.9), 110, angle=42)
    # an adjustable bench
    cx, cy = 2.2, -.35; o = [cushion('bs', (.32, .42, .08), (0, -.42, .42), M['leather'], puff=.2, r=.035, wrinkle=.002)]; bk = [cushion('bb', (.32, .86, .08), (0, .46, 0), M['leather'], puff=.15, r=.035, wrinkle=.002), cushion('bh', (.26, .24, .08), (0, 1.03, 0), M['leather'], puff=.2, r=.035, wrinkle=.002)]
    for q in bk: q.matrix_world = Matrix.Translation((0, -.2, .42)) @ Matrix.Rotation(.95, 4, 'X') @ q.matrix_world
    ir = M['iron']; o += bk + [tube('bf', p, .03, ir, 8) for p in ([(0, -.75, .06), (0, -.45, .4)], [(0, -.45, .38), (0, .6, .06)], [(0, .1, .22), (0, .22, .72)], [(-.3, .6, .035), (.3, .6, .035)], [(-.28, -.78, .035), (.28, -.78, .035)])] + [cyl('roll', .05, .18, (s * .2 - .09, -.7, z), M['rubber'], 24, (0, pi / 2, 0)) for s in (-1, 1) for z in (.2, .36)]; move(o, (cx, cy, .02), 2.3); solid(cx - .5, cy - .7, cx + .5, cy + .7)
    # the running machine by the glass; a shelf with a mat and towels
    t = bring('tread', width=1.95, loc=(3.0, 3.0, 0), rot=pi + .0, maxf=16000); solid(1.95, 2.45, 4.1, 3.6); spot('trd', (2.4, 2.2, H - .2), (3, 3, .6), 60, angle=52)
    sy = 2.9; box('shf', (.36, 1.7, .06), (X - .18, sy + .1, 1.95), M['walnut_h'], .004, along='y'); area('shg', (.03, 1.5), (X - .1, sy + .1, 1.94), (0, 0, 0), 5); n = []
    for i in range(170): a = i * .24; r = .02 + a * .0021; n.append((r * cos(a), r * sin(a)))
    bm = bmesh.new(); g = [[bm.verts.new((x, p[0], p[1])) for p in n] for x in (-.33, .33)]; [bm.faces.new((g[0][i], g[0][i + 1], g[1][i + 1], g[1][i])) for i in range(len(n) - 1)]; mm = obj('matroll', bm, mat('yoga', '#cdb68f', .9, two=True)); mm.modifiers.new('s', 'SOLIDIFY').thickness = .0045; mm = mesh(mm, MATS['yoga']); mm.location = (X - .19, sy - .35, 2.01 + .108); mm.rotation_euler = (0, 0, pi / 2); bpy.context.view_layer.update(); [lathe('mstrap', [(.106, 0), (.11, 0), (.11, .03), (.106, .03)], (X - .19, sy - .35 + s * .2, 2.118), M['leather'], 32, (pi / 2, 0, 0)) for s in (-1, 1)]
    for i in range(5): z = 2.01 + (i // 3) * .1 + (0 if i < 3 else 0); tube('towelr', [(X - .32, sy + .3 + (i % 3) * .13 + (.065 if i > 2 else 0), z + .055), (X - .05, sy + .3 + (i % 3) * .13 + (.065 if i > 2 else 0), z + .055)], .055, mat('towelw', '#efece4', 1), 20)
    # the golf bag, and a tree
    bring('golf', height=1.18, loc=(-.6, 3.55, 0), rot=.5, maxf=16000); solid(-.95, 3.2, -.25, 3.9); spot('glf', (-1.4, 2.2, H - .2), (-.6, 3.5, .7), 70, angle=36)
    box('pot', (.44, .44, .46), (-X + .6, 3.6, 0), M['char'], .03, 3, kind='V'); olive(M, (-X + .6, 3.6, .44), 2.5, 6, n=700); solid(-X, 3.1, -X + 1, 4.4)
    b = [box('cred', (.45, 2.4, .42), (-X + .25, .8, .1), M['walnut_h'], .004, along='y')]; cushion('credc', (.44, 2.38, .08), (-X + .25, .8, .52), M['leather'], puff=.2, r=.03); solid(-X, -.4, -X + .5, 2); frame(M, 'gf1', 1.5, 1.0, (-X + .02, .8, 1.35), pi / 2, f"{os.environ['PHOTOS']}/paris-marathon.jpg", mount=.09); spot('gfs', (-X + 1.2, .8, H - .2), (-X, .8, 1.8), 60, angle=50); bottle(M, (-X + .3, 1.8, .6), '#e9ecee', cap='#17181c'); bring('hphone', width=.19, loc=(-X + .28, 1.5, .61), rot=.6, maxf=5000)
    downlights(M, [(-3, -2.8), (0, -3.2), (3, -2.8), (-1.2, .8), (1.4, 1.0), (0, 2.6)]); sky(elev=15, turn=-34, strength=6.5, sun=17, suncolor='#ffdcb4', hor='#ffdcc0', zen='#9dbbe2')
    anchor('The medals', (mx - .06, py, 1.95), (X - 1.9, py - .3, 1.75)); anchor('The gloves', (X - .16, gy, 1.65), (X - 1.9, gy + .1, 1.6)); anchor('The golf bag', (-.6, 3.5, .85), (-1.6, 1.7, 1.4))
    META['hero'] = dict(eye=[-3.3, -3.6, 1.75], look=[2.3, 1.1, 1.15]); META['probe'] = [-.4, .3, 1.5]; META['mirror'] = .45
