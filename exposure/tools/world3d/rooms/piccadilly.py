from common import *
import numpy as np
STONE = '#cfc6b6'
class Many:
    """Lots of small boxes and sheets gathered into one object."""
    def __init__(s): s.bm = bmesh.new(); s.uv = s.bm.loops.layers.uv.new('UVMap'); s.m = []; s.k = 1.0
    def i(s, m):
        if m not in s.m: s.m.append(m)
        return s.m.index(m)
    def quad(s, p, m, uv=None):
        f = s.bm.faces.new([s.bm.verts.new(q) for q in p]); f.material_index = s.i(m); f.normal_update(); n = f.normal; a = max(range(3), key=lambda i: abs(n[i])); sc = m.get('scale', 1)
        for j, l in enumerate(f.loops): c = l.vert.co; l[s.uv].uv = uv[j] if uv else (((c.y, c.z), (c.x, c.z), (c.x, c.y))[a][0] / sc, ((c.y, c.z), (c.x, c.z), (c.x, c.y))[a][1] / sc)
    def box(s, size, loc, m, nx=1):
        a, b, c = size; x, y, z = loc
        for i in range(nx):
            x0 = x - a / 2 + a * i / nx; x1 = x0 + a / nx; y0, y1, z0, z1 = y - b / 2, y + b / 2, z, z + c
            s.quad([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], m); s.quad([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], m); s.quad([(x0, y1, z0), (x1, y1, z0), (x1, y0, z0), (x0, y0, z0)], m)
            if i == 0: s.quad([(x0, y1, z0), (x0, y0, z0), (x0, y0, z1), (x0, y1, z1)], m)
            if i == nx - 1: s.quad([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], m)
    def out(s, name, kind='V', bend=None):
        if bend:
            for v in s.bm.verts: v.co = bend(v.co)
        bmesh.ops.remove_doubles(s.bm, verts=s.bm.verts, dist=.0004); me = bpy.data.meshes.new(name); s.bm.to_mesh(me); s.bm.free(); o = bpy.data.objects.new(name, me)
        for m in s.m: me.materials.append(m)
        o['k'] = kind; bpy.context.scene.collection.objects.link(o); return o
def windows():
    """What a London window looks like after dark: bars, blinds, a warm room; and the ones with nobody home."""
    if 'win0' in MATS: return [MATS[f'win{i}'] for i in range(5)], [MATS[f'wind{i}'] for i in range(2)]
    r = random.Random(3)
    def room(im, d, lit, k):
        for y in range(256): t = y / 256; c = [int(a + (b - a) * t) for a, b in zip((255, 214, 150) if lit else (30, 38, 56), (214, 138, 70) if lit else (12, 14, 20))]; d.line([(0, y), (160, y)], fill=tuple(c))
        if lit:
            if k % 2 == 0: [d.polygon([(0, 0), (34, 0), (24, 256), (0, 256)], fill=(196, 136, 84)), d.polygon([(160, 0), (126, 0), (136, 256), (160, 256)], fill=(196, 136, 84))]
            if k == 1: d.rectangle([0, 0, 160, 96], fill=(236, 204, 156))
            if k == 3: d.rectangle([0, 0, 160, 150], fill=(230, 190, 140))
            d.rectangle([60, 170, 104, 256], fill=(120, 72, 40)) if k != 3 else None; d.ellipse([70, 40, 92, 60], fill=(255, 244, 214)) if k in (0, 2) else None
        w = '#d9d2c4' if lit else '#6f7278'
        for x in (0, 76, 152): d.rectangle([x, 0, x + 7, 256], fill=w)
        for y in (0, 82, 166, 248): d.rectangle([0, y, 160, y + (12 if y == 82 else 6)], fill=w)
    L, D_ = [], []
    for k in range(5): p = art(f'win{k}', 160, 256, lambda im, d: room(im, d, True, k)); m = mat(f'win{k}', image=p, rough=.12); nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = next(x for x in nt.nodes if x.type == 'TEX_IMAGE'); nt.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.7; L.append(m)
    for k in range(2): D_.append(mat(f'wind{k}', image=art(f'wind{k}', 160, 256, lambda im, d: room(im, d, False, k)), rough=.08))
    return L, D_
def facade(M, w, floors, loc, rot, seed=0, bay=3.0, ground='shop', bend=None, lit=.42, roof=True, blank=None, stone=None, gh=4.6, cut=None):
    """A Regent Street front, facing local -Y: shops, tall windows, cornices, and a slate roof with dormers. blank: (x0, x1, z0, z1) left plain for the screen."""
    r = random.Random(seed); L, D_ = windows(); st = stone or mat('stone', tex='stone', rough=.85, scale=3.2); T, G = Many(), Many(); n = max(1, round(w / bay)); b = w / n; fh = [gh] + [4.1, 3.9, 3.5, 3.2, 3.0][:floors - 1]; z = 0
    inb = lambda x, z: blank and blank[0] - .2 < x < blank[1] + .2 and blank[2] - .5 < z < blank[3] + .5
    slate = mat('slate', '#2c3440', .5); ironw = M['iron']
    for f, h in enumerate(fh):
        for i in range(n):
            x0 = -w / 2 + i * b; xc = x0 + b / 2
            if inb(xc, z + h / 2):
                for j in range(3): T.quad([(x0 + b * j / 3, 0, z), (x0 + b * (j + 1) / 3, 0, z), (x0 + b * (j + 1) / 3, 0, z + h), (x0 + b * j / 3, 0, z + h)], st)
                continue
            if f == 0: a, z0, z1, dep = b / 2 - .28, .45, h - 1.05, .35
            else: a, z0, z1, dep = min(.72, b * .27), (.55 if f == 1 else .8), h - (.75 if f == 1 else .65), .28
            X_ = [x0, xc - a, xc + a, x0 + b]; Z_ = [z, z + z0, z + z1, z + h]
            for p in range(3):
                for q in range(3):
                    if p == q == 1: continue
                    T.quad([(X_[p], 0, Z_[q]), (X_[p + 1], 0, Z_[q]), (X_[p + 1], 0, Z_[q + 1]), (X_[p], 0, Z_[q + 1])], st)
            for (ax, az), (bx, bz) in (((X_[1], Z_[1]), (X_[1], Z_[2])), ((X_[2], Z_[2]), (X_[2], Z_[1])), ((X_[1], Z_[2]), (X_[2], Z_[2])), ((X_[2], Z_[1]), (X_[1], Z_[1]))): T.quad([(ax, dep, az), (ax, 0, az), (bx, 0, bz), (bx, dep, bz)], st if f else ironw)
            if f == 0:
                on = r.random() < .8; m = shopfront(r.randrange(4)) if on else D_[0]; (G if on else T).quad([(X_[1], dep, Z_[1]), (X_[2], dep, Z_[1]), (X_[2], dep, Z_[2]), (X_[1], dep, Z_[2])], m, [(0, 0), (1, 0), (1, 1), (0, 1)]) if not (cut and cut[0] < xc < cut[1]) else None
                T.box((2 * a, .1, .5), (xc, .05, h + z - 1.0), M['blackp']); [T.box((.07, .08, Z_[2] - Z_[1]), (x, dep - .05, Z_[1]), ironw) for x in (X_[1] + .04, X_[2] - .04)]; T.box((.42, .16, h - .5), (x0, -.06, 0), st)
            else:
                on = r.random() < lit; m = r.choice(L) if on else r.choice(D_); (G if on else T).quad([(X_[1], dep, Z_[1]), (X_[2], dep, Z_[1]), (X_[2], dep, Z_[2]), (X_[1], dep, Z_[2])], m, [(0, 0), (1, 0), (1, 1), (0, 1)])
                T.box((2 * a + .5, .22, .14), (xc, -.09, Z_[1] - .14), st); T.box((.16, .12, Z_[2] - Z_[1]), (X_[1] - .1, -.05, Z_[1]), st); T.box((.16, .12, Z_[2] - Z_[1]), (X_[2] + .1, -.05, Z_[1]), st); T.box((2 * a + .62, .3, .18), (xc, -.13, Z_[2] + .06), st)
                if f == 1:
                    for s in (-1, 1): T.quad([(xc, -.3, Z_[2] + .62), (xc + s * (a + .36), -.3, Z_[2] + .24), (xc + s * (a + .36), 0, Z_[2] + .24), (xc, 0, Z_[2] + .62)][::s], st)
                    T.quad([(xc - a - .36, -.28, Z_[2] + .24), (xc + a + .36, -.28, Z_[2] + .24), (xc, -.28, Z_[2] + .6), (xc, -.28, Z_[2] + .6)][:3], st)
        z += h
        if f == 0 or f == len(fh) - 2: T.box((w, .5, .3), (0, -.2, z - .15), st, n)
        elif not (blank and blank[2] < z < blank[3]): T.box((w, .16, .14), (0, -.06, z - .07), st, n)
    T.box((w, .95, .22), (0, -.4, z), st, n); T.box((w, .7, .3), (0, -.28, z - .3), st, n)
    for i in range(n * 2): T.box((.2, .5, .22), (-w / 2 + (i + .5) * b / 2, -.32, z - .5), st)
    if roof:
        z += .22; T.box((w, .25, .7), (0, .1, z), st, n); H2 = 3.4
        for i in range(n):
            x0 = -w / 2 + i * b; xc = x0 + b / 2
            for k in range(2): T.quad([(x0 + b * k / 2, .35, z + .3), (x0 + b * (k + 1) / 2, .35, z + .3), (x0 + b * (k + 1) / 2, 1.7, z + H2), (x0 + b * k / 2, 1.7, z + H2)], slate); T.quad([(x0 + b * k / 2, 1.7, z + H2), (x0 + b * (k + 1) / 2, 1.7, z + H2), (x0 + b * (k + 1) / 2, 7, z + H2 + .6), (x0 + b * k / 2, 7, z + H2 + .6)], slate)
            if i % 2 == seed % 2: on = r.random() < .5; T.box((1.3, 1.5, 1.9), (xc, 1.05, z + .55), st); (G if on else T).quad([(xc - .42, .285, z + .75), (xc + .42, .285, z + .75), (xc + .42, .285, z + 2.1), (xc - .42, .285, z + 2.1)], L[1] if on else D_[1], [(0, 0), (1, 0), (1, 1), (0, 1)]); T.box((1.55, 1.7, .14), (xc, 1.0, z + 2.45), slate)
        for i in range(max(1, n // 4)): x = -w / 2 + (i + .5) * w / max(1, n // 4) + r.uniform(-1, 1); T.box((1.5, .8, 2.4), (x, 3.2, z + H2 - .3), st); [T.box((.22, .22, .6), (x + (k - 1) * .42, 3.2, z + H2 + 2.1), mat('pot', '#9a5a3c', .8)) for k in range(3)]
    o = [T.out('front', 'V', bend)] + ([G.out('frontglow', 'E', bend)] if len(G.bm.verts) else []); move(o, loc, rot); return z
def shopfront(k):
    n = f'shop{k}'
    if n in MATS: return MATS[n]
    r = random.Random(20 + k); base = [((255, 226, 184), (226, 172, 116)), ((240, 238, 232), (208, 206, 200)), ((255, 212, 156), (198, 126, 70)), ((232, 238, 246), (176, 190, 208))][k]
    def d_(im, d):
        for y in range(300): t = y / 300; d.line([(0, y), (320, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(*base)))
        for i in range(5): d.rectangle([i * 64 + 8, 22, i * 64 + 14, 28], fill=(255, 255, 246))
        d.rectangle([0, 236, 320, 300], fill=tuple(int(c * .55) for c in base[1]))
        for i in range(4):
            x = 40 + i * 76 + r.randint(-8, 8); c = tuple(r.choice([(34, 38, 58), (238, 236, 230), (126, 30, 34), (92, 98, 78), (24, 24, 28), (196, 168, 124)]))
            d.rounded_rectangle([x - 20, 96, x + 20, 172], 9, fill=c); d.ellipse([x - 9, 74, x + 9, 96], fill=(222, 206, 184)); d.rectangle([x - 14, 170, x - 2, 240], fill=(40, 42, 52)); d.rectangle([x + 2, 170, x + 14, 240], fill=(40, 42, 52)); d.line([(x - 21, 104), (x - 30, 160)], fill=c, width=9); d.line([(x + 21, 104), (x + 30, 160)], fill=c, width=9)
    m = mat(n, image=art(n, 320, 300, d_), rough=.1); nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = next(x for x in nt.nodes if x.type == 'TEX_IMAGE'); nt.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 2.2; return m
def glowmat(name, picture, k): 
    m = mat(name, image=picture, rough=.15); nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = next(x for x in nt.nodes if x.type == 'TEX_IMAGE'); nt.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = k; return m
def wheel(M, r, w, loc, rot=0, hub='steel'):
    o = [lathe('tyre', [(r * .62, 0), (r * .94, .0), (r, .03), (r, w - .03), (r * .94, w), (r * .62, w)], (0, 0, 0), M['rubber'], 36), lathe('hub', [(0, w * .7), (r * .2, w * .72), (r * .24, w * .5), (r * .5, w * .55), (r * .6, w * .86), (r * .64, w * .9)], (0, 0, 0), M[hub], 32)]
    for q in o: q.matrix_world = Matrix.Rotation(-pi / 2, 4, 'X') @ q.matrix_world
    move(o, loc, rot); return o
def bus(M):
    """A new Routemaster: 11 metres of rounded red with a glass staircase running up its side. Faces +X; its middle is the origin."""
    red = mat('busred', '#c20f18', .16, coat=1); gl = mat('busglass', '#0a0d12', .04, coat=1); L, B, Hh = 11.0, 2.52, 4.35; o = []
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(L, B, Hh - .32), verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, .32 + (Hh - .32) / 2), verts=bm.verts); bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > 1 or e.verts[0].co.z > 4], offset=.42, segments=8, affect='EDGES', profile=.6); bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > 2], cuts=9, use_grid_fill=True); o.append(obj('busbody', bm, red)); o[-1].data.set_sharp_from_angle(angle=radians(50))
    def ins(im, d):   # the lit inside, seen through the windows
        for y in range(256): t = y / 256; d.line([(0, y), (1024, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip((255, 226, 170), (150, 92, 54))))
        r = random.Random(2); d.rectangle([0, 14, 1024, 24], fill=(255, 250, 232)); d.rectangle([0, 200, 1024, 256], fill=(74, 26, 24))
        for i in range(14): x = i * 74 + 16; d.rounded_rectangle([x, 132, x + 40, 256], 10, fill=(112, 26, 28)); d.line([(x + 50, 24), (x + 50, 256)], fill=(224, 168, 60), width=4); (d.ellipse([x + 8, 96, x + 32, 126], fill=(58, 40, 34)), d.rounded_rectangle([x + 2, 122, x + 40, 190], 9, fill=r.choice([(40, 48, 74), (96, 96, 100), (66, 86, 66)]))) if r.random() < .45 else None
        for i in range(9): d.rectangle([i * 128 - 4, 0, i * 128 + 4, 256], fill=(18, 18, 22))
    im = glowmat('businside', art('businside', 1024, 256, ins), 1.15)
    for s in (-1, 1):
        R = (pi / 2, 0, 0 if s < 0 else pi); y = s * (B / 2 + .004)
        for x0, x1, z0, z1 in ((-4.7, 4.75, 2.86, 3.72), (-3.0, 4.55, 1.32, 2.2)): o += [plane('busw', (x1 - x0, z1 - z0), ((x0 + x1) / 2, y, (z0 + z1) / 2), im, R, kind='E', fit=True)]
        q = Many(); P = [(-4.75, 2.86), (-3.6, 2.86), (-1.9, 1.32), (-3.05, 1.32)]; P = P if s > 0 else P; q.quad([(x, y + s * .002, z) for x, z in (P if s > 0 else P[::-1])], gl); o.append(q.out('busst'))
        for x0, x1, z0, z1 in ((-4.75, 4.8, 2.80, 2.86), (-4.75, 4.8, 3.72, 3.78), (-3.05, 4.6, 1.26, 1.32), (-3.05, 4.6, 2.2, 2.26)): o.append(box('busr', (x1 - x0, .012, z1 - z0), ((x0 + x1) / 2, y, z0), M['blackp'], .002, kind='V'))
        def ad(im_, d): d.rectangle([0, 0, 1400, 220], fill='#f4f1ea'); say(d, (60, 112), 'NEXT STOP: YOUR NEXT FANS', 82, '#14151a', FX, 'lm')
        o.append(plane('busad', (5.4, .46), (.7, y + s * .004, 2.53), picmat('busad', art('busad', 1400, 220, ad), .3), R, kind='V', fit=True, cuts=2))
        if s < 0: [o.append(box('busd', (.05, .014, 2.0), (x, y, .42), M['blackp'], .003, kind='V')) for x in (3.35, 4.55, .1, 1.4)]; o += [plane('busdg', (1.15, 1.9), (x, y - .006, 1.38), gl, R, kind='V') for x in (3.95, .75)]
        for x in (3.0 if s > 0 else 2.35, -3.4): o += wheel(M, .49, .3, (x, s * (B / 2 - .27) if s > 0 else -(B / 2 - .27), .49), 0 if s > 0 else pi); o.append(cyl('arch', .6, .02, (x, s * (B / 2 - .0), .5), M['blackp'], 40, (-s * pi / 2, 0, 0)))
    f = L / 2 + .004; R = (pi / 2, 0, pi / 2)
    def blind(im_, d): say(d, (150, 100), '19', 150, '#ffb52e', FX); say(d, (640, 100), 'Piccadilly Circus', 88, '#ffb52e')
    o += [plane('buswf', (2.0, 1.25), (f, 0, 1.75), gl, R, kind='V', cuts=2), plane('buswu', (2.0, .9), (f, 0, 3.32), glowmat('busupper', art('busupper', 400, 180, lambda i, d: ([d.line([(0, y), (400, y)], fill=(230 - y // 2, 180 - y // 2, 120 - y // 2)) for y in range(180)], d.rectangle([194, 0, 206, 180], fill=(20, 20, 22)))), .8), R, kind='E', fit=True), plane('busbl', (1.55, .33), (f + .002, 0, 2.6), glowmat('busblind', art('busblind', 1000, 210, blind, '#0c0c0e'), 2.6), R, kind='E', fit=True), box('busbm', (.1, 2.3, .28), (L / 2 - .02, 0, .32), M['blackp'], .03, 3, kind='V')]
    o += [cyl('bushl', .12, .02, (f - .01, s * .92, .86), M['ledw'], 28, (0, pi / 2, 0), kind='E') for s in (-1, 1)] + [box('busm', (.12, .1, .36), (L / 2 + .16, s * 1.36, 1.9), M['blackp'], .03, 3, kind='V') for s in (-1, 1)]; g = -L / 2 - .004; R = (pi / 2, 0, -pi / 2); o += [plane('busbk', (1.9, .9), (g, 0, 3.3), im, R, kind='E', fit=True), plane('busbk2', (1.7, 1.0), (g, 0, 1.8), gl, R, kind='V')] + [cyl('bustl', .07, .02, (g - .01, s * 1.0, 1.1), mat('tail', '#000000', 1, emit='#ff1a10', power=6), 20, (0, -pi / 2, 0), kind='E') for s in (-1, 1)]
    return o
def cab(M, tone='#08090b'):
    """A black cab, lofted from nose to tail. Faces +X."""
    pa, gl = mat('cabpaint' + tone, tone, .1, coat=1), mat('cabglass', '#141a22', .04, coat=1); S_ = [(2.28, .62, .64, .70, .5), (2.2, .82, .88, .80, .62), (2.0, .95, 1.02, .85, .66), (1.5, 1.0, 1.10, .88, .68), (1.0, 1.03, 1.15, .89, .70), (.86, 1.04, 1.18, .89, .70), (.36, 1.05, 1.74, .90, .64), (.1, 1.05, 1.83, .90, .67), (-.5, 1.05, 1.86, .90, .68), (-1.2, 1.05, 1.84, .90, .67), (-1.55, 1.04, 1.76, .89, .65), (-1.95, 1.02, 1.12, .87, .66), (-2.15, .95, 1.0, .83, .62), (-2.27, .74, .78, .75, .55)]
    bm = bmesh.new(); g = []
    for x, bz, rz, hw, rw in S_:
        h = [(hw * .93, .26), (hw, .42), (hw, .62), (hw * .985, bz - .03 if bz > .66 else bz - .01), (hw * .955, bz), (rw + (hw - rw) * .12, max(bz + .005, rz - .08)), (rw * .9, rz - .015), (rw * .5, rz + .012), (0, rz + .02)]; g.append([bm.verts.new((x, y, z)) for y, z in h] + [bm.verts.new((x, -y, z)) for y, z in h[-2::-1]])
    n = len(g[0]); roles = {}
    for i, (a, b) in enumerate(zip(g, g[1:])):
        for k in range(n - 1): f = bm.faces.new((a[k], a[k + 1], b[k + 1], b[k])); up = k in (4, n - 6); top = 5 <= k <= n - 7; f.material_index = 1 if (up and 5 <= i <= 10) or (top and i in (5, 10)) else 0
    bm.faces.new(g[0]); bm.faces.new(g[-1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); cl = bm.edges.layers.float.get('crease_edge') or bm.edges.layers.float.new('crease_edge')
    for e in bm.edges:
        if len(e.link_faces) == 2 and e.link_faces[0].material_index != e.link_faces[1].material_index: e[cl] = .8
    o = [obj('cabbody', bm, pa)]; o[0].data.materials.append(gl); md = o[0].modifiers.new('s', 'SUBSURF'); md.levels = 2; ids = None; o[0] = mesh_keep(o[0]); 
    for s in (-1, 1):
        for x in (1.42, -1.42): o.append(cyl('arch', .39, .02, (x, s * .885, .37), M['blackp'], 40, (-s * pi / 2, 0, 0))); o += wheel(M, .325, .2, (x, s * .72 if s > 0 else -.72, .325), 0 if s > 0 else pi, 'chrome')
        for x in (.12, -.78): o.append(box('pillar', (.05, .02, .62), (x - .1, s * .80, 1.08), pa, .006, rot=(s * .26, 0, 0), kind='V'))
        o += [box('hand', (.16, .02, .025), (x, s * .91, .93), M['chrome'], .008, kind='V') for x in (-.05, -.62)]; o += [lathe('cabhl', [(0, .05), (.07, .045), (.095, .02), (.1, 0)], (2.17, s * .6, .74), M['ledw'], 28, (0, pi / 2, 0), kind='E'), lathe('cabhr', [(.1, 0), (.118, .012), (.1, .03)], (2.17, s * .6, .74), M['chrome'], 28, (0, pi / 2, 0)), cyl('cabtl', .05, .02, (-2.26, s * .6, .72), mat('tail', '#000000', 1, emit='#ff1a10', power=6), 20, (0, -pi / 2, 0), kind='E'), box('cabmi', (.08, .16, .11), (.72, s * .98, 1.08), pa, .03, 3, kind='V')]
    o += [box('grille', (.05, .5, .3), (2.25, 0, .5), M['chrome'], .02, 3, kind='V')] + [box('grl', (.02, .44, .014), (2.275, 0, .54 + i * .036), M['blackp'], 0, kind='V') for i in range(7)] + [box('bump', (.12, 1.55, .13), (2.27, 0, .28), M['blackp'], .04, 3, kind='V'), box('bump', (.12, 1.55, .13), (-2.27, 0, .3), M['blackp'], .04, 3, kind='V'), box('taxi', (.14, .42, .13), (.2, 0, 1.83), M['blackp'], .03, 3, kind='V'), plane('taxit', (.36, .1), (.274, 0, 1.895), glowmat('taxi', art('taxi', 360, 100, lambda i, d: say(d, (180, 52), 'TAXI', 84, '#2a1602', FX), '#ff9c1e'), 4), (pi / 2, 0, pi / 2), kind='E', fit=True), box('plate', (.01, .5, .11), (2.335, 0, .29), M['paper'], .002, kind='V')]
    return o
def mesh_keep(ob):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); ob.modifiers.clear(); ob.data = me; boxuv(ob); [setattr(p, 'use_smooth', True) for p in me.polygons]; return ob
def noglass(o):
    """The lamp's thin panes break up when the model is lightened, and the glowing globe inside does the job without them."""
    bm = bmesh.new(); bm.from_mesh(o.data); g = {i for i, m in enumerate(o.data.materials) if m and 'glass' in m.name.lower()}
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in g], context='FACES'); bm.to_mesh(o.data); bm.free(); return o
def eros(M, x, y):
    br = mat('erosb', '#3d3a34', .38, .75); al = mat('erosa', '#8f938f', .34, .8); st = mat('stone', tex='stone', rough=.85, scale=3.2)
    for i in range(6): r = 4.9 - i * .46; lathe('step', [(0, .0), (r, 0), (r, .17), (0, .17)], (x, y, .12 + i * .17), mat('stepst', tex='paving', rough=.5, scale=2.0), 8, (0, 0, pi / 8)).data.set_sharp_from_angle(angle=.3)
    z = 1.14; lathe('ped', [(1.7, 0), (1.72, .25), (1.45, .4), (1.38, .75), (1.62, .95), (1.7, 1.08), (1.5, 1.12), (1.0, 1.05), (.95, 1.3), (.78, 1.55), (.82, 1.9), (1.2, 2.2), (1.28, 2.34), (1.15, 2.36), (.5, 2.28), (.42, 2.5), (.34, 2.9), (.44, 3.1), (.62, 3.26), (.62, 3.34), (.3, 3.36), (.2, 3.6), (.13, 3.75), (0, 3.78)], (x, y, z), br, 8 * 6, (0, 0, 0))
    for i in range(8): a = i * pi / 4; lathe('orn', spline([(0, 0), (.14, .05), (.2, .2), (.12, .36), (.17, .48), (.06, .6), (0, .62)], 4), (x + cos(a) * 1.32, y + sin(a) * 1.32, z + .42), br, 14); tube('fin', [(x + cos(a) * .85, y + sin(a) * .85, z + 1.2), (x + cos(a) * 1.05, y + sin(a) * 1.05, z + 1.6), (x + cos(a) * .92, y + sin(a) * .92, z + 2.0), (x + cos(a) * 1.2, y + sin(a) * 1.2, z + 2.2)], .06, br, 10, 5)
    # the winged archer, balanced on one foot
    mb = bpy.data.metaballs.new('fig'); mo = bpy.data.objects.new('fig', mb); bpy.context.scene.collection.objects.link(mo); mb.resolution = .035; mb.render_resolution = .035; mb.threshold = .1
    def limb(P, r0, r1, n=9):
        for i in range(n): t = i / (n - 1); k = t * (len(P) - 1); j = min(int(k), len(P) - 2); p = Vector(P[j]).lerp(Vector(P[j + 1]), k - j); e = mb.elements.new(type='BALL'); e.co = p; e.radius = (r0 + (r1 - r0) * t) * 1.5; e.stiffness = 2
    limb([(0, 0, 0), (.06, 0, .45), (.12, .02, .92)], .055, .125, 14); limb([(.12, -.08, .92), (-.22, -.12, .72), (-.62, -.12, .92)], .125, .05, 14); limb([(.12, -.02, .95), (.22, 0, 1.25), (.32, 0, 1.52)], .16, .17, 9); limb([(.36, 0, 1.62), (.46, 0, 1.84)], .07, .115, 5); limb([(.34, .12, 1.52), (.62, .22, 1.56), (.95, .28, 1.6)], .075, .04, 12); limb([(.32, -.14, 1.5), (.05, -.34, 1.5), (.24, -.32, 1.72)], .075, .04, 12)
    fg = mesh(mo, al); parts = [fg]
    for s in (-1, 1):
        bm = bmesh.new()
        for i in range(15):
            a = 2.45 - i * .085; Ln = 1.25 - .045 * i; b_ = Vector((.2 - .02 * i, s * .07, 1.42 - .012 * i)); d = Vector((cos(a), s * .42, sin(a))).normalized(); n_ = Vector((-sin(a), 0, cos(a))) * .062; c = [(0, .6), (.35, 1.1), (.75, 1), (1, .15)]; V_ = [(bm.verts.new(b_ + d * Ln * t + n_ * w + Vector((0, s * (.14 * t * t + .004 * i), 0))), bm.verts.new(b_ + d * Ln * t - n_ * w + Vector((0, s * (.14 * t * t + .004 * i), 0)))) for t, w in c]
            for p, q in zip(V_, V_[1:]): bm.faces.new((p[0], p[1], q[1], q[0]))
        w = obj('wing', bm, mat('erosw', '#8f938f', .34, .8, two=True)); w.modifiers.new('s', 'SOLIDIFY').thickness = .02; parts.append(mesh(w, MATS['erosw']))
    parts.append(tube('bow', [(.95 + .05, .28, 1.02), (1.12, .28, 1.25), (1.0, .28, 1.6), (1.12, .28, 1.95), (.98, .28, 2.2)], .016, al, 8, 6)); move(parts, (x, y, z + 3.76), .5)
    for q in parts: q.matrix_world = Matrix.Translation((x, y, z + 3.76)) @ Matrix.Scale(1.25, 4) @ Matrix.Translation((-x, -y, -(z + 3.76))) @ q.matrix_world
    bpy.context.view_layer.update()
def wet():
    rn = np.random.default_rng(5); n = 1024
    def nz(f): a = rn.random((f, f)); a = np.asarray(Image.fromarray((np.pad(a, ((0, 0), (0, 0))) * 255).astype('uint8')).resize((n, n), Image.BICUBIC), 'f4') / 255; return a
    h = nz(5) * .5 + nz(11) * .3 + nz(27) * .2; e = np.clip((h - .47) * 9 + .5, 0, 1); g = .06 + e * .34 + nz(200) * .08 * e; g = np.minimum(g, np.minimum(g[::-1], g)); Image.fromarray((np.stack([g * 0, np.clip(g, 0, 1), g * 0], -1) * 255).astype('uint8')).save(f'{S}/tx/wet_r.jpg', quality=92)
def build(M):
    wet(); road = mat('asphalt_wet', tex='asphalt', nor=False, rough=.2, scale=15, rtex='wet'); pv = mat('paving', tex='paving', rough=.32, scale=2.4); st = mat('stone', tex='stone', rough=.85, scale=3.2); kerb = mat('kerbst', '#8b867e', .45)
    # the road takes a big tile, so give its grit back with vertex-free colour: a plain dark wet tarmac
    box('road', (150, 170, .1), (0, 20, -.1), road, 0)
    def pave(pts, name='pave'):
        bm = bmesh.new(); a = [bm.verts.new((x, y, 0)) for x, y in pts]; b = [bm.verts.new((x, y, .12)) for x, y in pts]; bm.faces.new(b); [bm.faces.new((a[i], a[(i + 1) % len(a)], b[(i + 1) % len(a)], b[i])) for i in range(len(a))]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = obj(name, bm, pv, 'L', False); boxuv(o)
        P = pts + pts[:1]
        for (x0, y0), (x1, y1) in zip(P, P[1:]):
            l = math.dist((x0, y0), (x1, y1))
            if l > .3: box('kerb', (l, .28, .135), ((x0 + x1) / 2, (y0 + y1) / 2, 0), kerb, 0, rot=(0, 0, math.atan2(y1 - y0, x1 - x0)))
    arc = lambda cx, cy, r, a0, a1, n=14, k=1.0: [(cx + r * cos(radians(a0 + (a1 - a0) * i / n)), cy + r * k * sin(radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
    pave([(-60, -26), (60, -26), (60, -7), (18, -7)] + arc(8, -14, 12, 60, 110, 8, .92) + [(-2, -3.0), (-14, -2.6), (-17, -4.5), (-60, -4.5)]); pave([(-60, 5.5), (-19, 5.5)] + arc(-19, 11.5, 6, -90, 0, 8) + [(-13, 30)] + arc(-13 + 4, 30, 4, 180, 90, 6) + [(-6, 34.0), (-6, 95), (-60, 95)])
    C = (24, 34); R = 16; pave(arc(24, 34, R + 4.2, 180, 270, 24) + [(60, 13.8), (60, 95), (3.8, 95)]); lathe('isl', [(0, 0), (6.6, 0), (6.6, .12), (0, .12)], (-5, 11, 0), pv, 72, kind='L')
    yl = mat('yellowline', '#d9a520', .5); wl = mat('whiteline', '#d8d6d0', .5)
    def line(pts, m, w=.1, dash=None):
        for i, (p, q) in enumerate(zip(pts, pts[1:])):
            if dash and i % 2: continue
            l = math.dist(p, q); box('ln', (l + .02, w, .004), ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0), m, 0, rot=(0, 0, math.atan2(q[1] - p[1], q[0] - p[0])))
    for d in (.35, .6): line(arc(24, 34, R + 4.2 + d, 180, 270, 22), yl, .08); line(arc(-5, 11, 6.6 + d, 0, 360, 48), yl, .08); line([(-2, -3 + d), (-14, -2.6 + d)], yl, .08); line([(-13 + d, 12), (-13 + d, 30)], yl, .08)
    line([(-1.0, 40 + i * 2) for i in range(26)], wl, .12, True); line([(3 + i * 1.4, 1.5 - i * .32) for i in range(28)], wl, .12, True); line([(-16 - i * 1.6, .4) for i in range(26)], wl, .12, True); [box('stp', (.45, 2.6, .004), (-4.6 + i * .95, 31.5, 0), wl, 0) for i in range(9)]
    # the screens: one curved sheet round the corner, 23 metres of it
    zb, bh = 5.7, 12.0; ang = bh * 840 / 440 / (R + .5); a0 = 225 - math.degrees(ang) / 2; a1 = 225 + math.degrees(ang) / 2; bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); N = 48; g = [[bm.verts.new((x, y, z)) for z in (zb, zb + bh)] for x, y in arc(C[0], C[1], R + .5, a0, a1, N)]
    for i in range(N):
        f = bm.faces.new((g[i][0], g[i + 1][0], g[i + 1][1], g[i][1]))
        for l, c in zip(f.loops, ((i / N, 0), ((i + 1) / N, 0), ((i + 1) / N, 1), (i / N, 1))): l[uv].uv = c
    obj('board', bm, glowmat('boardm', art('boardglow', 210, 110, lambda im, d: (d.rectangle([0, 0, 210, 110], fill='#7fae78'), d.rectangle([0, 0, 44, 110], fill='#5a8ec2'), d.rectangle([44, 0, 92, 110], fill='#ece8e0'), d.rectangle([92, 64, 150, 110], fill='#d8a06a'), d.rectangle([150, 64, 210, 110], fill='#5a86d2'))), 5.0), 'S', True)
    for z in (zb - .25, zb + bh): P = arc(C[0], C[1], R + .38, a0 - .8, a1 + .8, N); bm = bmesh.new(); g = [[bm.verts.new((x + (C[0] - x) / R * o, y + (C[1] - y) / R * o, z + h)) for o, h in ((-.3, 0), (-.3, .25), (.4, .25), (.4, 0))] for x, y in P]; [bm.faces.new((a[k], b[k], b[(k + 1) % 4], a[(k + 1) % 4])) for a, b in zip(g, g[1:]) for k in range(4)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); obj('bframe', bm, M['blackp'])
    w = R * pi / 2; bend = lambda c: Vector((C[0] + (R - c.y) * cos(pi + (c.x + w / 2) / R), C[1] + (R - c.y) * sin(pi + (c.x + w / 2) / R), c.z)); lim = R * ang / 2 * (R + .5) / R
    facade(M, w, 5, (0, 0, 0), 0, 3, 2.8, bend=bend, blank=(-R * ang / 2 - .3, R * ang / 2 + .3, zb, zb + bh))
    facade(M, 60, 5, (8, 64, 0), -pi / 2, 5); facade(M, 36, 5, (42, 18, 0), 0, 6); facade(M, 27, 5, (-17, 18.8, 0), pi / 2, 8, cut=(-9.2, -5.5), bay=3.0); facade(M, 60, 5, (-10, 62.3, 0), pi / 2, 9); facade(M, 7, 5, (-13.5, 32.3, 0), 0, 10, 3.5); facade(M, 40, 5, (-37, 5.3 + .0, 0), 0, 12); facade(M, 120, 5, (0, -26, 0), pi, 14, 3.3); facade(M, 60, 5, (60, -4, 0), -pi / 2, 15); facade(M, 24, 5, (-60, -8, 0), pi / 2, 16); facade(M, 18, 5, (-1, 96, 0), 0, 17)
    # the shop window: three shirts under the lights. It takes one bay of the left-hand front
    sx, sy = -17, 18.8 - 7.5 + .0; box('swb', (.06, 2.7, 3.6), (sx - 1.6, sy, 0), M['walnut'], .002); box('swf', (1.6, 2.7, .45), (sx - .8, sy, 0), M['walnut_h'], .003); [box('sws', (1.6, .05, 3.6), (sx - .8, sy + s * 1.36, 0), M['walnut'], .002) for s in (-1, 1)]; box('swc', (1.6, 2.7, .05), (sx - .8, sy, 3.55), M['ceil'], 0); area('swl', (.3, 2.4), (sx - .5, sy, 3.5), (0, -.3, 0), 150, '#ffe2bc'); plane('swg', (2.44, 3.1), (sx - .34, sy, 2.0), M['glass'], (pi / 2, 0, pi / 2), kind='G')
    for i, (c, pic) in enumerate((('#26386e', 'navy'), ('#e2a7ab', 'pink'), ('#efece3', 'cream'))): y = sy - .78 + i * .78; cyl('ms', .012, 1.1, (sx - .95, y, .45), M['gold']); cyl('mb', .14, .015, (sx - .95, y, .45), M['gold'], 32); shirtmesh(M, 'sw' + pic, art('sw' + pic, 64, 64, lambda im, d: None, c), .66, (sx - .95, y, 1.42), (0, 0, pi / 2), .75); lathe('neck', [(.055, 0), (.05, .1), (.03, .14), (0, .15)], (sx - .95, y, 2.0), M['walnut_h'], 24)
    # Eros, the bus, the cab
    eros(M, -5, 11); solid(-10, 6, 0, 16); b = bus(M); move(b, (9.6, 6.6, 0), -.62); [solid(9.6 + cos(-.62) * t - 1.4, 6.6 + sin(-.62) * t - 1.4, 9.6 + cos(-.62) * t + 1.4, 6.6 + sin(-.62) * t + 1.4) for t in (-4.2, -2.1, 0, 2.1, 4.2)]; c = cab(M); move(c, (3.0, 19.5, 0), -1.05); solid(1.5, 17.4, 4.5, 21.6)
    for (hx, hy, a) in ((9.6 + cos(-.62) * 5.6, 6.6 + sin(-.62) * 5.6, -.62), (3 + cos(-1.05) * 2.4, 19.5 + sin(-1.05) * 2.4, -1.05)): [spot('hl', (hx - sin(a) * s * .8, hy + cos(a) * s * .8, .8), (hx - sin(a) * s * .8 + cos(a) * 7, hy + cos(a) * s * .8 + sin(a) * 7, .0), 60, '#fff0d4', 40) for s in (-1, 1)]
    c2 = cab(M, '#1a1d24'); g2 = group(c2, 'cab2', (0, 0, 0), kind='path', speed=5.2, loop=False, offset=.35, turn=-pi / 2, pts=[[1.8, 94, 0], [1.8, 50, 0], [2.0, 30, 0], [4.6, 12, 0], [4.9, 3, 0], [16, -3, 0], [58, -3.4, 0]]); g2.matrix_world = Matrix.Translation((1.8, 44, 0)) @ Matrix.Rotation(-pi / 2, 4, 'Z')
    # the near pavement: news stand, telephone box, the way down to the Underground, and a busker's pitch
    z = .12; gr = mat('kiosk', '#12352a', .35, coat=.6); kx, ky = -8.4, -6.8; o = [box('kb', (2.3, .06, 2.3), (0, .75, 0), gr, .004, kind='V'), box('kb', (2.3, 1.5, .8), (0, 0, 0), gr, .01, kind='V'), box('kr', (2.7, 2.1, .1), (0, -.1, 2.3), gr, .02, kind='V'), box('kc', (2.4, 1.7, .09), (0, -.0, 2.4), gr, .02, kind='V'), box('kf', (2.7, .05, .34), (0, -1.12, 2.1), gr, .006, kind='V')] + [box('ks', (.06, 1.5, 2.3), (s * 1.12, 0, 0), gr, .004, kind='V') for s in (-1, 1)] + [plane('kt', (2.4, .26), (0, -1.165, 2.27), glowmat('ksign', art('ksign', 1200, 130, lambda im, d: say(d, (600, 66), 'NEWS  ·  SPORT  ·  CULTURE', 78, '#f3e6c4', FX), '#12352a'), .9), (pi / 2, 0, 0), kind='E', fit=True)]
    ph = ['goodwood', 'tennis', 'super-bowl', 'boxing', 'track', 'padel', 'barcelona', 'f1-miami', 'wimbledon-cover', 'press-circle', 'run-10k', 'radio']; r = random.Random(4)
    for row in range(3):
        o.append(box('kst', (2.1, .3, .03), (0, -.62 + row * .34, .82 + row * .3), M['walnut_h'], .004, kind='V'))
        for i in range(8): p = r.choice(ph); q = [box('mag', (.21, .28, .012), (0, 0, 0), M['paper'], .001, 1, kind='V'), plane('magf', (.2, .27), (0, 0, .0125), mat('mag_' + p, image=f"{os.environ['PHOTOS']}/{p}.jpg", rough=.4), kind='V', fit=True)]; [setattr(e, 'matrix_world', Matrix.Translation((-.9 + i * .257, -.62 + row * .34, .86 + row * .3 + .13)) @ Matrix.Rotation(1.05, 4, 'X') @ e.matrix_world) for e in q]; o += q
    for i in range(4): p = ph[i]; o += [plane('kp', (.3, .42), (1.152, -.45 + (i % 2) * .5, 1.75 - (i // 2) * .55), mat('mag_' + p, image=f"{os.environ['PHOTOS']}/{p}.jpg", rough=.4), (pi / 2, 0, pi / 2), kind='V', fit=True)]
    for i in range(3): o += [box('stack', (.32, .4, .22), (-.75 + i * .5, -1.0, 0), M['paper'], .003, kind='V')]
    o.append(tube('kl', [(-1.0, -.7, 2.27), (1.0, -.7, 2.27)], .012, M['ledw'], 8, kind='E')); move(o, (kx, ky, z), .55); point('kl', (kx + .35, ky - .55, 2.1), 34, '#ffdca8', .2); solid(kx - 1.5, ky - 1.3, kx + 1.5, ky + 1.3)
    rd = mat('phonered', '#b00f16', .22, coat=1); px, py = -12.2, -5.2; o = [box('pb', (.92, .92, .12), (0, 0, 0), M['iron'], .006, kind='V'), box('pt', (.92, .92, .3), (0, 0, 2.12), rd, .01, kind='V'), box('pt', (1.0, 1.0, .06), (0, 0, 2.38), rd, .02, kind='V'), lathe('pd', [(.62, 0), (.6, .06), (.4, .16), (0, .2)], (0, 0, 2.42), rd, 4 * 8, (0, 0, pi / 4))] + [box('pc', (.1, .1, 2.05), (sx_ * .41, sy_ * .41, .1), rd, .01, kind='V') for sx_ in (-1, 1) for sy_ in (-1, 1)]
    for k in range(4):
        f = [box('pr', (.72, .05, .3), (0, -.42, .12), rd, .006, kind='V')] + [box('pv', (.022, .03, 1.7), (x, -.42, .42), rd, .003, kind='V') for x in (-.24, .24)] + [box('ph', (.72, .03, .022), (0, -.42, .42 + i * .213), rd, .003, kind='V') for i in range(9)] + [plane('pg', (.72, 1.7), (0, -.40, 1.27), M['glass'], (pi / 2, 0, 0), kind='G'), plane('ps', (.66, .15), (0, -.4615, 2.27), glowmat('psign', art('psign', 660, 150, lambda im, d: say(d, (330, 77), 'TELEPHONE', 104, '#17181c', FX), '#fbf4e2'), 1.6), (pi / 2, 0, 0), kind='E', fit=True)]; move(f, (0, 0, 0), k * pi / 2); o += f
    o += [box('phn', (.3, .12, .5), (0, .3, 1.1), M['blackp'], .01, kind='V'), cyl('pll', .12, .02, (0, 0, 2.09), M['ledw'], 24, kind='E')]; move(o, (px, py, z), .3); point('phl', (px, py, 1.9), 26, '#ffe6bc', .1); solid(px - .6, py - .6, px + .6, py + .6)
    ux, uy = -4.6, -5.6; ul, uw = 3.6, 2.2; box('ust', (ul, uw, .012), (ux, uy, z), M['matte'], 0); tl = mat('utile', '#e8dfc8', .25)
    for i in range(6): box('ustp', (.5, uw - .2, .02), (ux - ul / 2 + .35 + i * .5, uy, z + .012 + .0), mat('stepst', tex='paving', rough=.5, scale=2.0), .002); box('ustn', (.05, uw - .2, .022), (ux - ul / 2 + .12 + i * .5, uy, z + .012), yl if i == 0 else M['paper'], 0)
    for y in (uy - uw / 2, uy + uw / 2): [box('url', (.035, .035, .95), (ux - ul / 2 + i * .16, y, z), M['iron'], .003, kind='V') for i in range(23)]; [box('urt', (ul, .06, .05), (ux, y, z + h), M['iron'], .004, kind='V') for h in (.12, .95)]; box('utw', (ul, .1, .3), (ux, y, z), st, .01)
    [box('url', (.035, .035, .95), (ux + ul / 2, uy - uw / 2 + i * .16, z), M['iron'], .003, kind='V') for i in range(14)]; box('urt', (.06, uw, .05), (ux + ul / 2, uy, z + .95), M['iron'], .004, kind='V'); solid(ux - ul / 2, uy - uw / 2, ux + ul / 2, uy + uw / 2); area('und', (2.8, 1.6), (ux, uy, z + .06), (pi, 0, 0), 26, '#ffd49a')
    fx = ux - ul / 2; [tube('uar', [(fx, uy + s * uw / 2, z), (fx, uy + s * uw / 2, 2.9)], .045, M['iron'], 12) for s in (-1, 1)]; box('uab', (.08, uw, .1), (fx, uy, 2.75), M['iron'], .006, kind='V')
    for s in (-1, 1): lathe('ulmp', spline([(.05, 0), (.17, .1), (.19, .24), (.1, .38), (0, .4)], 4), (fx, uy + s * uw / 2, 2.92), mat('globe', '#000000', 1, emit='#ffe9c4', power=5), 24, kind='E'); point('ulp', (fx, uy + s * uw / 2, 3.1), 22, '#ffdca8', .2)
    def rnd(im, d): d.ellipse([90, 10, 670, 590], fill='#dc241f'); d.ellipse([200, 120, 560, 480], fill='#f6f4ee'); d.rectangle([0, 235, 760, 365], fill='#1c3f94'); say(d, (380, 302), 'UNDERGROUND', 92, '#ffffff', FX)
    p = Image.new('RGBA', (760, 600), (0, 0, 0, 0)); rnd(p, ImageDraw.Draw(p)); os.makedirs(f'{S}/art', exist_ok=True); p.save(f'{S}/art/roundel.png'); rm = glowmat('label_roundel', f'{S}/art/roundel.png', 1.5); nt = rm.node_tree; t = next(x for x in nt.nodes if x.type == 'TEX_IMAGE'); mt = nt.nodes.new('ShaderNodeMath'); mt.operation = 'GREATER_THAN'; mt.inputs[1].default_value = .4; nt.links.new(t.outputs[1], mt.inputs[0]); nt.links.new(mt.outputs[0], nt.nodes['Principled BSDF'].inputs['Alpha'])
    for s in (-1, 1): plane('round', (1.25, .99), (fx + s * .055, uy, 3.35), rm, (pi / 2, 0, s * pi / 2), kind='E', fit=True)
    gx, gy = 1.9, -8.6; [tube('gst', [(gx, gy + .12, z), (gx + dx, gy + dy, z + .42)], .012, M['iron']) for dx, dy in ((-.12, .1), (.12, .1))]; g = bring('guitar', height=1.02, loc=(0, 0, 0), maxf=14000); g.matrix_world = Matrix.Translation((gx, gy, z + .06)) @ Matrix.Rotation(.12, 4, 'Z') @ Matrix.Rotation(-.2, 4, 'X'); bpy.context.view_layer.update(); bring('amp', height=.42, loc=(gx + .95, gy + .25, z), rot=-.35, maxf=8000)
    gcase(M, gx + .1, gy - .75, z, .25); st_ = [tube('mst', [(gx - .55, gy - .1, z + .02), (gx - .55, gy - .1, z + 1.45)], .011, M['chrome']), cyl('msb', .15, .02, (gx - .55, gy - .1, z), M['iron']), tube('msc', [(gx - .55, gy - .1, z + 1.45), (gx - .4, gy - .12, z + 1.55)], .008, M['chrome']), lathe('msm', [(.012, 0), (.018, .1), (.026, .12), (.026, .15), (0, .175)], (gx - .4, gy - .12, z + 1.52), M['blackp'], 20, (0, .9, 0))]; spot('busk', (gx - 1.0, gy - 2.4, 5.2), (gx, gy, .3), 150, '#ffe0b4', 40); solid(gx - .7, gy - 1.1, gx + 1.2, gy + .5)
    # lamps down the streets, and signals at the crossing
    for x, y in ((-13.8, 9), (-13.8, 24), (4.4, 38), (-6.6, 48), (4.4, 58), (-6.6, 70), (12.5, 14.5), (30, 12.6), (14, -7.8), (-1.5, -4.0), (-24, -5.4), (30, -8)): l = noglass(bring('street_lamp_01', height=4.6, loc=(x, y, z), maxf=2600)); point('sl', (x, y, 4.55), 130, '#ffcf92', .16); lathe('slg', spline([(0, 0), (.1, .04), (.13, .2), (.0, .32)], 3), (x, y, 4.0), mat('globe2', '#000000', 1, emit='#ffdca8', power=8), 12, kind='E')
    for x, y, a in ((4.6, 27, 0), (-12.8, 29, 0), (-1.2, -3.6, pi)): o = [cyl('tlp', .055, 3.1, (0, 0, 0), M['iron']), box('tlb', (.32, .22, .95), (0, -.05, 2.5), M['blackp'], .03, kind='V')] + [cyl('tll', .09, .02, (0, -.165, 2.68 + i * .29), mat('tl' + c, '#000000', 1, emit=c, power=9) if i == 2 else mat('tloff' + c, c, .4), 20, (pi / 2, 0, 0), kind='E' if i == 2 else 'V') for i, c in enumerate(('#0f5a34', '#6a4a10', '#ff2a1a'))]; move(o, (x, y, z), a)
    [cyl('bol', .06, .95, (x, y, z), M['iron'], 16) for x, y in [(-12.6 + i * 1.8, -3.3) for i in range(4)] + [(8 + i * 1.9, -4.4 - i * .55) for i in range(4)]]
    # light on the stone: a warm wash up the fronts
    for lo, sz, ro in (((-15.6, 18.8, .3), (24, .3), (0, pi - .5, pi / 2)), ((6.6, 60, .3), (50, .3), (0, pi + .5, pi / 2)), ((-8.6, 62, .3), (50, .3), (0, pi - .5, pi / 2)), ((42, 16.6, .3), (34, .3), (pi - .5, 0, 0)), ((0, -24.5, .3), (100, .3), (pi + .5, 0, 0))): a = area('wash', sz, lo, (0, 0, 0), 420, '#ffc98e'); d = Vector((0, 0, 1)); tgt = {(-15.6): (-1, 0), 6.6: (1, 0), -8.6: (-1, 0), 42: (0, 1), 0: (0, -1)}[lo[0]]; v = Vector((tgt[0] * .55, tgt[1] * .55, 1)); a.rotation_euler = (v.to_track_quat('-Z', 'Y') @ __import__('mathutils').Quaternion((0, 0, 1), pi / 2 if tgt[0] else 0)).to_euler()
    sky(elev=2, turn=-6, strength=.85, sun=0, suncolor='#ff9a5c', hor='#c98d72', zen='#24407c', ground='#20242e'); META['sky'].update(cloud=1.0); META.update(size=[40, 40, 20], open=1, out='sky', walk=[[-13.5, -14.5, 14, -4.2], [-12.4, -4.2, 14, 26]], dust=0, exposure=1.15, skyK=.62, skyBoost=1, bloom=.42, mirror=.9, mirrorZ=0, lamps=1.2)
    anchor('The cab', (3.0, 19.0, 1.5), (-1.6 + 1.9, 13.2 - .5, 1.7)); anchor('The news stand', (kx + .3, ky - .55, 1.55), (kx + 1.9, ky - 3.6, 1.7)); anchor('The shop window', (sx - .6, sy, 1.95), (sx + 4.6, sy - 1.2, 1.75)); anchor('The guitar', (gx, gy, .85), (gx - .9, gy - 3.0, 1.55)); anchor('The bus', (9.0, 6.0, 2.4), (6.0, -3.6, 1.75))
    META['hero'] = dict(eye=[-1.8, -13.6, 2.1], look=[1.6, 4.0, 4.3], fov=86); META['probe'] = [2.0, -1.0, 2.2]; META['eye'] = 1.75
def gcase(M, x, y, z, rot):
    """An open guitar case, lined in red, with a few coins in it."""
    P = [(-.72, .0), (-.70, .10), (-.25, .10), (-.12, .18), (.08, .21), (.24, .17), (.36, .21), (.55, .25), (.68, .2), (.74, .0)]; P = spline(P, 5); full = P + [(a, -b) for a, b in P[::-1][1:-1]]
    def shell(h, m, inset=0, flip=False):
        bm = bmesh.new(); a = [bm.verts.new((p * (1 - inset), q * (1 - inset * 3), 0)) for p, q in full]; b = [bm.verts.new((p * (1 - inset), q * (1 - inset * 3), h)) for p, q in full]; bm.faces.new(a[::-1]); [bm.faces.new((a[i], a[(i + 1) % len(a)], b[(i + 1) % len(a)], b[i])) for i in range(len(a))]; m.use_backface_culling = False; return obj('case', bm, m)
    blk = mat('casebl', '#141416', .45, two=True); red = mat('casered', '#8c1420', 1, two=True, sheen=1); base = [shell(.11, blk), shell(.108, red, .02)]; base[1].location.z = .008; lid = [shell(.08, blk), shell(.078, red, .02)]; lid[1].location.z = .008; bpy.context.view_layer.update()
    for q in lid: q.matrix_world = Matrix.Translation((0, .26, .11)) @ Matrix.Rotation(-1.9 + pi, 4, 'X') @ Matrix.Translation((0, -.26, 0)) @ Matrix.Rotation(pi, 4, 'X') @ q.matrix_world if False else Matrix.Translation((0, .27, .1)) @ Matrix.Rotation(1.95, 4, 'X') @ Matrix.Translation((0, .25, 0)) @ q.matrix_world
    r = random.Random(1); co = [cyl('coin', .012, .002, (r.uniform(-.1, .5), r.uniform(-.1, .1), .012), M['gold'] if i % 2 else M['chrome'], 14, bevel=.0004) for i in range(16)]; move(base + lid + co, (x, y, z), rot)
