from common import *
def build(M):
    W, D, Hh = 11, 11, 3.9; X, Y = W / 2, D / 2; con = mat('concrete_dark', tex='concrete_dark', rough=.24, scale=3.0)
    box('floor', (W + .4, D + .4, .1), (0, 0, -.1), con, 0); box('ceil', (W + .4, D + .4, .1), (0, 0, Hh), mat('ceild', '#26211e', .9), 0)
    slats(M, D, Hh, (-X, 0, 0), pi / 2); slats(M, D, Hh, (X, 0, 0), -pi / 2); slats(M, W, Hh, (0, -Y, 0), pi)
    # far end: black marble, and glass doors with another car in the dark behind
    gx0, gx1, gh = .4, 4.4, 2.9; box('bm', (gx0 + X, .1, Hh), ((gx0 - X) / 2, Y + .05, 0), M['black'], .002); box('bm', (X - gx1, .1, Hh), ((X + gx1) / 2, Y + .05, 0), M['black'], .002); box('bm', (gx1 - gx0, .1, Hh - gh), ((gx0 + gx1) / 2, Y + .05, gh), M['black'], .002)
    for i in range(5): box('gdf', (.06, .08, gh), (gx0 + i, Y + .04, 0), M['iron'], .004)
    for z in (0, gh - .06): box('gdf', (gx1 - gx0, .08, .06), ((gx0 + gx1) / 2, Y + .04, z), M['iron'], .004)
    for i in range(4): plane('gdp', (.94, gh - .12), (gx0 + .5 + i, Y + .04, gh / 2), M['smoke'], (pi / 2, 0, 0), kind='G')
    box('bf', (6, 6, .1), (2.4, Y + 3.1, -.1), con, 0); box('bw', (6, .1, 3.4), (2.4, Y + 6, 0), M['blackp'], 0); [box('bw', (.1, 6, 3.4), (2.4 + s * 3, Y + 3.1, 0), M['blackp'], 0) for s in (-1, 1)]; box('bw', (6, 6, .1), (2.4, Y + 3.1, 3.4), M['blackp'], 0); c2 = bring('car', height=1.28, loc=(2.3, Y + 2.9, 0), rot=.35, maxf=12000, name='car2'); recolor(c2, '#7c1518', None, match='Material.003', plain=True, name='car2'); recolor(c2, '#7c1518', None, match='Material.013', name='car2'); [box('bl', (.04, 4, .02), (2.4 + s * 1.6, Y + 3, 3.36), M['ledw'], 0, kind='E') for s in (-1, 1)]; area('bla', (3, 4), (2.4, Y + 3, 3.3), (0, 0, 0), 26, '#ffe6c8')
    # the car, in its gold-lined bay
    cx, cy, a = .35, .4, -.22; c = bring('car', height=1.28, loc=(cx, cy, 0), rot=a, maxf=60000); recolor(c, '#c3c7cf', .2, .7, match='Material.003', plain=True, name='car1'); R = Matrix.Rotation(a, 3, 'Z')
    for s in (-1, 1): p = R @ Vector((s * 1.45, 0, 0)); box('gline', (.06, 5.6, .003), (cx + p.x, cy + p.y, 0), M['gold'], 0, rot=(0, 0, a)); p = R @ Vector((0, s * 2.77, 0)); box('gline', (2.96, .06, .003), (cx + p.x, cy + p.y, 0), M['gold'], 0, rot=(0, 0, a))
    solid(cx - 1.25, cy - 2.4, cx + 1.25, cy + 2.4)
    for dx, L in ((0, 4.6),): box('lin', (.12, L, .07), (cx + dx, cy, 2.95), M['iron'], .006, rot=(0, 0, a)); box('linl', (.09, L - .04, .008), (cx + dx, cy, 2.945), M['ledw'], 0, rot=(0, 0, a), kind='E'); area('lina', (.1, L), (cx + dx, cy, 2.93), (0, 0, a), 420, '#fff0dc'); [tube('wire', [(cx + (R @ Vector((0, s * 1.9, 0))).x, cy + (R @ Vector((0, s * 1.9, 0))).y, 3.0), (cx + (R @ Vector((0, s * 1.9, 0))).x, cy + (R @ Vector((0, s * 1.9, 0))).y, Hh)], .003, M['iron'], 6) for s in (-1, 1)]
    # the long shelf: helmet, passes, poster
    sy, sz = .1, 1.05; box('shelf', (.42, 4.4, .07), (-X + .24, sy, sz), M['walnut_h'], .005, along='y'); area('shg', (.03, 4.2), (-X + .1, sy, sz - .01), (0, 0, 0), 14); box('shl', (.02, 4.2, .008), (-X + .08, sy, sz - .008), M['led'], 0, kind='E'); z = sz + .07; solid(-X, sy - 2.2, -X + .5, sy + 2.2)
    cyl('hst', .11, .05, (-X + .27, sy - 1.8, z), M['blackp']); racehelmet(M, (-X + .27, sy - 1.8, z + .05), pi / 2 + .5)
    for i, (y, t, n) in enumerate(((sy - 1.1, '#c8232c', 'Goodwood'), (sy - .45, '#1f4fb0', 'Monaco'))): frame(M, 'pf' + n, .46, .62, (-X + .12, y, z), pi / 2 + .0, None, t=.05, b=.025); plane('pfb', (.41, .57), (-X + .125, y, z + .31), M['matte'], (pi / 2, 0, pi / 2), kind='V'); lanyard(M, (-X + .15, y, z + .27), pi / 2, t, n, flat=False, s=1.05)
    def poster(im, d):
        for y in range(1000): d.line([(0, y), (700, y)], fill=tuple(int(a + (b - a) * y / 1000) for a, b in zip((240, 208, 150), (226, 128, 76))))
        d.ellipse([420, 110, 640, 330], fill='#f6e6bd'); d.polygon([(0, 470), (180, 360), (330, 430), (520, 330), (700, 430), (700, 640), (0, 640)], fill='#5c8a5a'); d.polygon([(0, 560), (260, 480), (700, 560), (700, 760), (0, 760)], fill='#87ab62'); d.polygon([(0, 850), (700, 590), (700, 850)], fill='#4a4a52'); d.line([(30, 850), (700, 640)], fill='#f6e6bd', width=8)
        d.ellipse([150, 690, 290, 830], fill='#1c1c20'); d.ellipse([460, 640, 580, 760], fill='#1c1c20'); d.polygon([(110, 740), (230, 640), (420, 590), (600, 630), (640, 690), (460, 740), (260, 790)], fill='#c8261f'); d.ellipse([335, 550, 405, 625], fill='#f4e8cf'); d.ellipse([185, 725, 255, 795], fill='#cfc9bd'); d.ellipse([490, 670, 550, 730], fill='#cfc9bd'); d.ellipse([280, 640, 345, 705], fill='#f4e8cf'); say(d, (312, 672), '7', 52, '#1c1c20', FX)
        d.rectangle([0, 850, 700, 1000], fill='#f6e6bd'); say(d, (350, 925), 'RACE WEEKEND', 80, '#b4231c', FX)
    frame(M, 'poster', .74, 1.04, (-X + .12, sy + .75, z), pi / 2, art('poster', 700, 1000, poster), mount=.0); books(M, (-X + .25, sy + 1.6, z), 3, .1, 0); 
    for y, zt in ((sy - 1.8, 1.3), (sy - .8, 1.4), (sy + .75, 1.6)): spot('shs', (-X + 1.4, y, Hh - .1), (-X + .2, y, zt), 70, angle=34)
    # the bike on the wall beyond, and the spikes under the marble
    b = bring('bike', width=1.75, tilt=(0, 0, 0), loc=(-X + .22, 3.75, 1.5), rot=pi / 2, maxf=26000); [recolor(b, '#17181c', .3, match=k, plain=True, name='bk') for k in ('orange', 'Blue', 'wheel.orange')]; [tube('bh', [(-X + .02, 3.75 + s * .2, 2.35), (-X + .25, 3.75 + s * .2, 2.35), (-X + .27, 3.75 + s * .2, 2.4)], .012, M['iron']) for s in (-1, 1)]; spot('bks', (-X + 1.8, 3.6, Hh - .1), (-X + .2, 3.75, 1.9), 90, angle=44)
    rx, ry = -2.2, Y - .3; [box('srk', (1.7, .34, .03), (rx, ry, z), M['iron'], .003) for z in (.28, .62)]; [box('srl', (.03, .34, .66), (rx + s * .85, ry, 0), M['iron'], .003, kind='V') for s in (-1, 1)]; solid(rx - .9, ry - .25, rx + .9, Y)
    for i, (z, cs) in enumerate(((.31, ('#e8e4dc', '#e0452f', '#2b2d33')), (.65, ('#f04a6a', '#3d57e0', '#c9f04a')))): [shoerow(M, 'pegasus', rx + (j - 1) * .54, ry - .0, z, pi + .1, c, 2400) for j, c in enumerate(cs)]
    spot('spk', (rx, Y - 1.8, Hh - .1), (rx, ry, .6), 90, angle=36)
    # the bench on the right: leather bags beneath the racket bag
    by = 1.7; box('bnch', (.5, 2.4, .07), (X - .27, by, .45), M['walnut_h'], .005, along='y'); [box('bnl', (.5, .07, .45), (X - .27, by + s * 1.16, 0), M['walnut_h'], .005, along='z') for s in (-1, 1)]; solid(X - .55, by - 1.2, X, by + 1.2)
    bring('leatherbag', width=.52, loc=(X - .28, by - .42, .52), rot=-pi / 2 + .1); lb = bring('leatherbag', width=.4, loc=(X - .27, by + .3, .52), rot=-pi / 2 - .15, name='lb2'); recolor(lb, '#8a6c5c', name='lb2'); shoerow(M, 'aj1', X - .3, by - .6, .01, -pi / 2, None, 4500)
    for yy in (by - .8, by, by + .8): cyl('pg', .012, .08, (X - .03, yy, 2.05), M['gold'], 16, (0, -pi / 2, 0))
    hb = [lathe('rbag', spline([(.02, 0), (.10, .03), (.145, .16), (.15, .3), (.12, .43), (.06, .55), (.035, .72), (.03, .8), (.0, .82)], 6), (0, 0, 0), mat('rbag', '#1b1c20', .7), 40)]; hb[0].data.transform(Matrix.Scale(.42, 4, (0, 1, 0))); hb += [tube('rbs', [(-.05, .01, .74), (-.14, .03, 1.0), (0, .02, 1.12), (.02, .02, 1.12), (.09, .03, .95), (.05, .01, .4)], .012, M['rubber'], 8, 5), text('rbt', 'PADEL', .06, (0, -.066, .3), M['paper'], (pi / 2, -.0, 0), .001)]; move(hb, (X - .1, by, .96), -pi / 2); spot('rbsp', (X - 1.5, by, Hh - .1), (X - .1, by, 1.0), 110, angle=42)
    for x, y in ((-2.8, -3.6), (0, -4.2), (3, -3.4), (3.6, 4.4), (-4, 2.2)): cyl('dl', .05, .01, (x, y, Hh - .01), M['blackp'], 24); cyl('dlg', .034, .004, (x, y, Hh - .013), M['ledw'], 20, kind='E'); spot('dl', (x, y, Hh - .04), (x, y, 0), 110, angle=66)
    for x in (-4.4, -3.2, -1.0): spot('wash', (x, Y - 1.3, Hh - .05), (x, Y, 1.6), 120, angle=58)
    [area('fillc', (1.2, 4), (cx + s * 3.0, cy, Hh - .1), (0, s * .5, 0), 60, '#ffe2c0') for s in (-1, 1)]
    sky(elev=10, turn=0, strength=.05, sun=0); META.update(size=[W, D, Hh], out='none', dust=0, mirror=.85, exposure=1.75)
    anchor('The car', (cx - .3, cy - .9, .8), (cx - 2.9, cy - 3.6, 1.35)); anchor('The helmet', (-X + .27, sy - 1.8, z + .2), (-X + 1.9, sy - 2.3, 1.5)); anchor('The passes', (-X + .16, sy - .78, z + .32), (-X + 2.0, sy - .9, 1.5)); anchor('The spikes', (rx + .2, ry - .1, .75), (rx + .4, ry - 1.8, 1.4)); anchor('The racket bag', (X - .14, by, 1.35), (X - 2.0, by - .2, 1.5)); anchor('The bags', (X - .28, by - .1, .72), (X - 1.9, by - .7, 1.35))
    META['hero'] = dict(eye=[3.5, -4.7, 1.7], look=[-.9, 1.2, .95]); META['probe'] = [-1.6, -1.6, 1.2]

def racehelmet(M, loc, rot):
    """A full-face racing helmet: a yellow shell with a black band, a dark visor, vents and a trimmed neck. Faces local -Y."""
    ye, bk, vz, gd = mat('helm_y', '#f0b90f', .1, coat=1), mat('helm_k', '#0b0b0d', .12, coat=1), mat('helm_v', '#1a1208', .04, .6, coat=1), M['gold']; n, k = 72, 44; parts = []
    def sh(u, v):   # u goes round from the back, v from neck to crown
        a = u * 2 * pi; f = cos(a - pi); e = -1.12 + v * (pi / 2 + 1.12); r = cos(e) if e > -.35 else cos(e) * (1 + .10 * max(0, f) * min(1, (-.35 - e) * 2.2)); x = .122 * r * sin(a - pi); y = -(.150 if f > 0 else .152) * r * f; zz = .148 + .148 * sin(e) + (.012 * max(0, -f) * (1 - v)); chin = max(0, f) ** 3 * math.exp(-((e + .72) / .32) ** 2) * .022
        return Vector((x, y - chin, max(zz, .012)))
    def patch(name, m, test, lift=0):
        bm = bmesh.new(); vs = {}; g = lambda i, j: vs.setdefault((i % n, j), bm.verts.new(sh((i % n) / n, j / k))) if (i % n, j) not in vs else vs[(i % n, j)]
        for i in range(n):
            for j in range(k):
                if not test((i + .5) / n, (j + .5) / k): continue
                q = [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)]
                if j == k - 1: q = q[:3]
                try: bm.faces.new(q)
                except ValueError: pass
        bm.normal_update()
        if lift:
            c = Vector((0, 0, .15))
            for v in bm.verts: v.co += (v.co - c).normalized() * lift
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = obj(name, bm, m); md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = .004; md.offset = -1; parts.append(mesh(o, m)); return o
    fr = lambda u: abs(u - .5); vis = lambda u, v: fr(u) < .215 and .40 < v < .64; band = lambda u, v: v > .5 and (fr(u) < .045 or fr(u) > .455); low = lambda u, v: v < .1
    patch('hshell', ye, lambda u, v: not vis(u, v) and not band(u, v) and not low(u, v)); patch('hband', bk, lambda u, v: (band(u, v) or low(u, v)) and not vis(u, v)); patch('hvis', vz, lambda u, v: fr(u) < .225 and .385 < v < .655, .003)
    for s in (-1, 1): parts.append(cyl('hpiv', .016, .008, (s * .121, -.018, .16), gd, 32, (0, s * pi / 2, 0)))
    for i in range(5): parts.append(box('hvent', (.05, .006, .0045), (0, -.166 + abs(i - 2) * .0005, .052 + i * .008), bk, .001, kind='V'))
    for s in (-1, 1): parts.append(box('hvt', (.022, .03, .007), (s * .045, -.07, .272), bk, .003, kind='V'))
    parts.append(lathe('hneck', [(.092, .0), (.108, .004), (.11, .014), (.1, .02)], (0, .0, .0), bk, 48)); parts[-1].scale = (1, 1.2, 1); bpy.context.view_layer.update()
    for a in range(1): parts.append(plane('hnum', (.05, .05), (0, .1565, .15), picmat('hnum', art('hnum', 200, 200, lambda im, d: (d.ellipse([4, 4, 196, 196], fill='#f4f1ea'), say(d, (100, 104), '1', 170, '#0b0b0d', FX)), '#f0b90f'), .2), (pi / 2, 0, pi), kind='V', fit=True))
    for q in parts: q.matrix_world = Matrix.Scale(1.02, 4) @ q.matrix_world
    move(parts, loc, rot)
