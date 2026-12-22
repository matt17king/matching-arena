from common import *
def palm(M, loc, h=7, seed=0, lean=(.6, .2)):
    """A coconut palm: a ringed, leaning trunk and a crown of feathered fronds."""
    r = random.Random(seed); x, y, z = loc; P = [(x + lean[0] * (t ** 1.6) * h * .22, y + lean[1] * (t ** 1.6) * h * .22, z + t * h) for t in [i / 40 for i in range(41)]]; bm = bmesh.new(); g = []
    for i, p in enumerate(P):
        t = i / 40; w = (.17 - .07 * t + .12 * max(0, .08 - t) / .08) * (1.0 + .06 * (i % 2)); g.append([bm.verts.new((p[0] + cos(a) * w, p[1] + sin(a) * w, p[2])) for a in [j * 2 * pi / 14 for j in range(14)]])
    for a, b in zip(g, g[1:]): [bm.faces.new((a[j], a[(j + 1) % 14], b[(j + 1) % 14], b[j])) for j in range(14)]
    boxuv(obj('ptrunk', bm, mat('ptrunk', '#8d7f6b', .95))); T = Vector(P[-1]); fm = frondmat(); bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    for i in range(24):
        a = i * 2.39996; up = 1.15 - 1.75 * (i / 24) + r.uniform(-.1, .1); L = r.uniform(2.3, 3.0); d = Vector((cos(a), sin(a), 0)); pts = []; p = T.copy(); e = up; nseg = 9
        for k in range(nseg + 1): pts.append(p.copy()); v = d * cos(e) + Vector((0, 0, sin(e))); p = p + v * L / nseg; e -= .17 + .06 * k / nseg
        sd = Vector((-d.y, d.x, 0)); W = .62
        for s in (-1, 1):
            q = [(bm.verts.new(p_), bm.verts.new(p_ + sd * s * W * (.55 + .45 * sin(pi * min(1, .15 + k / nseg))) + Vector((0, 0, -.30 - .1 * k / nseg)))) for k, p_ in enumerate(pts)]
            for k in range(nseg):
                f = bm.faces.new((q[k][0], q[k + 1][0], q[k + 1][1], q[k][1]))
                for l, c in zip(f.loops, ((.5, k / nseg), (.5, (k + 1) / nseg), (.5 + s * .5, (k + 1) / nseg), (.5 + s * .5, k / nseg))): l[uv].uv = c
    o = obj('fronds', bm, fm); [lathe('coco', [(0, 0), (.09, .04), (.12, .13), (.08, .22), (0, .25)], tuple(T + Vector((cos(a) * .2, sin(a) * .2, -.32))), mat('coco', '#7c6a38', .7), 14) for a in (0, 1.9, 3.6)]; return o
def frondmat():
    if 'palm_frond' in MATS: return MATS['palm_frond']
    im = Image.new('RGBA', (1024, 1024), (70, 98, 44, 0)); d = ImageDraw.Draw(im); r = random.Random(4)
    for i in range(62):
        y = 1010 - i * 16; L = 500 * min(1, .35 + (62 - i) / 30, .5 + i / 20); 
        for s in (-1, 1):
            c = tuple(int(a + (b - a) * r.random()) for a, b in zip((62, 92, 36), (134, 158, 74))); yy = y + r.uniform(-4, 4); d.polygon([(512, yy + 9), (512 + s * L * .5, yy - 26 + 8), (512 + s * L, yy - 78), (512 + s * L * .5, yy - 26 - 9), (512, yy - 5)], fill=(*c, 255))
    d.rectangle([505, 0, 519, 1024], fill=(150, 150, 90, 255)); im = im.resize((512, 512), Image.LANCZOS); os.makedirs(f'{S}/art', exist_ok=True); p = f'{S}/art/frond.png'; im.save(p); m = mat('palm_frond', image=p, rough=.55, two=True); nt = m.node_tree; t = next(x for x in nt.nodes if x.type == 'TEX_IMAGE'); mt = nt.nodes.new('ShaderNodeMath'); mt.operation = 'GREATER_THAN'; mt.inputs[1].default_value = .4; nt.links.new(t.outputs[1], mt.inputs[0]); nt.links.new(mt.outputs[0], nt.nodes['Principled BSDF'].inputs['Alpha']); return m
def build(M):
    tr = mat('travertine', tex='travertine', rough=.55, scale=2.2); X, Yb, Hh = 7.5, -6.0, 3.3
    # inside: marble floor, walnut wall on the right and behind, walnut ceiling; the whole front slides away
    box('floor', (15, 6.1, .1), (0, Yb / 2, -.1), M['white'], 0); box('ceil', (15.6, 7.6, .14), (0, Yb / 2 + .75, Hh), M['walnut_h'], .004, along='x', scale=2); [box('cgap', (15.5, .008, .004), (0, Yb + .3 + i * .3, Hh - .003), M['blackp'], 0) for i in range(24)]; box('fascia', (15.8, .2, .4), (0, 1.62, Hh - .05), M['paper'], .005)
    panels(M, 'wr', 6, Hh, (X, Yb / 2, 0), -pi / 2, 'walnut'); panels(M, 'wb', 15, Hh, (0, Yb, 0), pi, 'walnut'); [box('col', (.35, .35, Hh), (s * (X - .1), .0, 0), M['iron'], .004) for s in (-1, 1)]
    box('track', (15, .3, .004), (0, .1, 0), M['iron'], 0); [box('trk', (15, .012, .012), (0, .02 + i * .055, 0), M['steel'], 0) for i in range(4)]
    for i in range(3): x = X - .8 - i * .16; plane('slide', (1.5, Hh - .1), (x - .1, .03 + i * .055, Hh / 2), M['glass'], (pi / 2, 0, 0), kind='G'); [box('slf', (.05, .05, Hh), (x - .1 + s * .76, .03 + i * .055, 0), M['iron'], .003) for s in (-1, 1)]
    bm = bmesh.new(); g = [[bm.verts.new((X - .18 - .055 * sin(i * .9), -.35 - i * .035, z)) for i in range(26)] for z in (0, 1.1, 2.2, Hh - .02)]; [bm.faces.new((g[a][i], g[a][i + 1], g[a + 1][i + 1], g[a + 1][i])) for a in range(3) for i in range(25)]; boxuv(obj('curtain', bm, mat('curtain', '#efe8da', .9, two=True)))
    # the wall: a pennant, a photograph, a television, a long shelf
    sx = X - .19; [box('shelf', (.36, l, .05), (sx, y, z), M['walnut_h'], .004, along='y') for l, y, z in ((1.7, -1.75, 1.72), (1.7, -1.75, 1.05), (5.2, -3.2, .42))]; [area('shg', (.03, l), (X - .06, y, z - .01), (0, 0, 0), 5) for l, y, z in ((1.6, -1.75, 1.72), (1.6, -1.75, 1.05))]; solid(X - .5, -5.9, X, -.7)
    def pen(im, d): d.polygon([(70, 110), (70, 390), (930, 250)], fill='#0f5a3a'); d.rectangle([70, 110, 100, 390], fill='#f1eee4'); say(d, (200, 250), 'W', 190, '#f1eee4', FS); say(d, (490, 250), 'WEBBER', 100, '#f1eee4', FS)
    frame(M, 'pennant', 1.1, .55, (sx + .1, -1.7, 1.77), -pi / 2, art('pennant', 1000, 500, pen, '#f4f1e8'), mount=.0); frame(M, 'photo', .4, .52, (sx + .06, -1.5, 1.10), -pi / 2 + .1, f"{os.environ['PHOTOS']}/press-webber.jpg", mount=.04); books(M, (sx, -2.2, 1.10), 3, 1.5, 3); bring('ceramic_vase_01', height=.3, loc=(sx, -1.05, 1.1)); spot('pns', (X - 1.6, -1.7, Hh - .05), (X, -1.7, 1.75), 60, angle=44)
    box('tv', (.05, 2.1, 1.2), (X - .05, -3.95, 1.0), M['blackp'], .006); plane('screen_tv', (2.06, 1.16), (X - .0775, -3.95, 1.6), mat('screen', '#050506', .2), (pi / 2, 0, -pi / 2), kind='S', fit=True); META['screens'].append(dict(name='screen_tv', video='tv.mp4', poster='tv.jpg', label='the TV', bright=1.1)); books(M, (sx, -4.6, .47), 3, 1.4, 6); bring('potted_plant_04', height=.3, loc=(sx, -2.7, .47))
    # cream sofas, and the low table with the cap, the glasses, the race pass and the book
    move(sofa(M, 3.9, 4, m='cream', arm=(1, 1), seed=11, pil=((-1.4, .5, 'linenc', 18, 4), (1.4, .5, 'linenc', 18, -5)), hgt=.68), (3.9, -3.3, 0), -pi / 2); solid(3.35, -5.3, 4.45, -1.3)
    box('ct2', (1.0, 1.7, .32), (5.7, -3.3, .02), M['white'], .006); solid(5.2, -4.2, 6.2, -2.4); books(M, (5.7, -3.6, .34), 2, .3, 5)
    tx, ty = -.4, -2.7; box('ctw', (.95, 1.9, .06), (tx, ty, .34), M['walnut_h'], .004, along='y'); box('ctm', (.62, 1.2, .012), (tx + .1, ty - .2, .40), M['white'], .003); [box('ctl', (.95, .06, .34), (tx, ty + s * .92, 0), M['walnut_h'], .004, along='z') for s in (-1, 1)]; box('cts', (.9, 1.8, .03), (tx, ty, .1), M['walnut_h'], .003, along='y'); solid(tx - .5, ty - 1, tx + .5, ty + 1); T = .413
    c = bring('cap', width=.27, loc=(tx - .22, ty + .62, .40), rot=2.2, maxf=9000); recolor(c, '#4a4038', name='capv'); bring('shades', width=.15, loc=(tx + .12, ty - .62, T), rot=.9); lanyard(M, (tx + .12, ty + .06, T), .5, '#1f4fb0', 'Miami', s=.95)
    def bk(im, d): p = Image.open(f"{os.environ['PHOTOS']}/f1-miami.jpg").convert('RGB'); k = max(700 / p.width, 1000 / p.height); p = p.resize((int(p.width * k) + 1, int(p.height * k) + 1)); im.paste(p, ((700 - p.width) // 2, 0)); d.rectangle([0, 0, 700, 210], fill='#f2efe8'); say(d, (350, 105), 'RACE WEEK', 100, '#17181c', FX)
    o = [box('rbk', (.21, .29, .032), (0, 0, 0), M['paper'], .002, 1, kind='V'), box('rbs', (.215, .3, .004), (0, 0, .031), mat('cov', '#17181c', .4), .001, 1, kind='V'), plane('rbc', (.213, .298), (0, 0, .0355), picmat('rbook', art('rbook', 700, 1000, bk), .3), kind='V', fit=True)]; move(o, (tx + .16, ty - .28, T), -.35)
    move(sofa(M, 2.3, 2, m='cream', arm=(1, 1), seed=21, pil=((.65, .5, 'linenc', 18, 6),), hgt=.68), (-2.3, -2.9, 0), -pi / 2); solid(-2.85, -4.1, -1.7, -1.7); folded(M, -2.1, -3.4, .43, 3, ['#f4f1ea', '#e9e4d8'], .42, .34, 2); box('rugv', (6.2, 4.4, .012), (-.3, -3.0, 0), M['linenc'], .003)
    [cyl('dlg', .04, .004, (x, y, Hh - .008), M['ledw'], 20, kind='E') or spot('dl', (x, y, Hh - .03), (x, y, 0), 18, angle=70) for x in (-5, -1.5, 2, 5.5) for y in (-1.5, -4.5)]
    # outside: travertine terrace, the pool, loungers, a marble bar
    px0, px1, py0, py1 = -6.5, 3.6, 3.1, 7.2
    for sz, lo in (((15 + 7, py0, .1), (-1, py0 / 2, -.1)), ((22, 1.2, .1), (-1, py1 + .6, -.1)), ((px0 + 12, py1 - py0, .1), ((px0 - 12) / 2, (py0 + py1) / 2, -.1)), ((10 - px1, py1 - py0, .1), ((px1 + 10) / 2, (py0 + py1) / 2, -.1))): box('ter', sz, lo, tr, 0)
    pb = mat('pooltile', '#23627a', .4); box('pooln', (px1 - px0, py1 - py0, .05), ((px0 + px1) / 2, (py0 + py1) / 2, -1.5), pb, 0); [box('poolw', sz, lo, pb, 0) for sz, lo in (((px1 - px0, .05, 1.42), ((px0 + px1) / 2, py0 - .02, -1.5)), ((px1 - px0, .05, 1.42), ((px0 + px1) / 2, py1 + .02, -1.5)), ((.05, py1 - py0, 1.42), (px0 - .02, (py0 + py1) / 2, -1.5)), ((.05, py1 - py0, 1.42), (px1 + .02, (py0 + py1) / 2, -1.5)))]
    plane('water_pool', (px1 - px0, py1 - py0), ((px0 + px1) / 2, (py0 + py1) / 2, -.07), M['blackp'], kind='S'); 
    for i in range(4): lounger(M, (-2.2 + i * 1.55, 1.75, 0), pi + 0, 'linenc'); solid(-2.6 + i * 1.55, .8, -1.8 + i * 1.55, 2.8)
    ax, ay = -5.6, 1.5; box('vb', (.75, 1.9, 1.0), (ax, ay, 0), M['walnut_h'], .004, along='z'); box('vbt', (.8, 1.95, .06), (ax, ay, 1.0), M['black'], .004); box('vbw', (.12, 1.95, 1.0), (ax + .46, ay, 0), M['black'], .004); solid(ax - .5, ay - 1, ax + .55, ay + 1); [bring('stool', height=1.02, loc=(ax + 1.0, ay - .6 + i * .62, 0), rot=pi / 2 + .1, maxf=4500) for i in range(3)]; bring('bucket', height=.2, loc=(ax, ay + .4, 1.06), maxf=4000); bring('wine_bottles_01', height=.33, loc=(ax - .05, ay - .4, 1.06), rot=pi / 2, maxf=6000)
    # lawn, sea wall, palms, and the blue court beyond
    gm = mat('grass_lawn', tex='grass', rough=1, scale=2.0); box('lawn', (44, 3.6, .1), (0, py1 + 3.0, -.12), gm, 0); box('seawall', (60, .5, .9), (0, py1 + 5.0, -.85), tr, .01); box('lawn2', (13, 13, .1), (16.4, 3.4, -.12), gm, 0); box('lawn3', (11, 14, .1), (-17.5, 2.4, -.12), gm, 0); rail(M, [(-22, py1 + 4.9), (22, py1 + 4.9)], 1.0, 'steel', 2.75)
    for i, (x, y, h, l) in enumerate(((-9.2, 9.6, 6.4, (.9, .2)), (-6.0, 10.0, 7.6, (-.7, .3)), (-3.6, 9.5, 6.6, (.5, .2)), (2.8, 10.1, 7.2, (.4, .2)), (4.6, 9.7, 6.0, (1.0, .1)), (-13.0, 6.2, 7.0, (.7, .3)), (8.6, 10.0, 6.6, (-.6, .2)), (18, 9.6, 7.2, (.5, .1)))): palm(M, (x, y, -.05), h, i, l)
    c0, c1, d0, d1 = 9.2, 17.2, -2.6, 9.4; plane('court', (c1 - c0, d1 - d0), ((c0 + c1) / 2, (d0 + d1) / 2, .02), mat('court', '#14459c', .85)); cmx = (c0 + c1) / 2; [box('ln', s, (cmx, y, .021), M['paper'], 0) for s, y in (((c1 - c0, .05, .002), d0 + 2), ((c1 - c0, .05, .002), d1 - 2), ((.05, d1 - d0 - 4, .002), (d0 + d1) / 2))]
    for y in (d0, d1): fence(M, (c0, y), (c1, y), .05, 3.0, 'glass', n=4); fence(M, (c0, y), (c1, y), 3.0, 3.9, 'net', n=4, post=False)
    for x in (c0, c1): fence(M, (x, d0), (x, d0 + 3), .05, 3.0, 'glass', n=1); fence(M, (x, d1), (x, d1 - 3), .05, 3.0, 'glass', n=1); fence(M, (x, d0 + 3), (x, d1 - 3), .05, 3.0, 'net', n=3)
    plane('cn', (c1 - c0, .8), (cmx, (d0 + d1) / 2, .46), net('courtnet_mesh', (20, 22, 26), 10, 4), (pi / 2, 0, 0), kind='V', cuts=2); box('nt', (c1 - c0, .012, .06), (cmx, (d0 + d1) / 2, .85), M['paper'], .002, kind='V'); [shrub(M, (x, y, 0), s, 260, k, k=.34) for k, (x, y, s) in enumerate(((8.6, 6.6, (.9, 3.0, 1.3)), (-10.6, 3.6, (1.0, 4.0, 1.2))))]
    plane('water_sea', (6000, 6000), (0, 3012.4, -.95), M['blackp'], kind='S')
    sky(elev=38, turn=-42, strength=5.2, sun=30, suncolor='#fff0d8', hor='#e6eff2', zen='#86b1dc'); META['sky'].update(cloud=.75, hor='#bfe2f6', zen='#1c6ad2'); META.update(size=[15, 12, 3.3], open=1, out='sky', walk=[[-7, -5.6, 7, 2.75], [-8.5, .2, 8.2, 2.75]], dust=0, exposure=.72, skyK=2.5, skyBoost=1, bloom=.05, water=dict(water_sea=dict(deep='#0c6f86', shallow='#28b4bd', amp=1.1, size=.5), water_pool=dict(deep='#0d4a66', shallow='#2a93ab', amp=.55, size=1.6, clear=.9)))
    anchor('The pennant', (sx + .06, -1.7, 2.04), (X - 2.3, -1.5, 1.7)); anchor('The photo', (sx + .02, -1.5, 1.36), (X - 2.0, -1.35, 1.5)); anchor('The race pass', (tx + .1, ty + .0, T + .02), (tx - .85, ty + .75, 1.4)); anchor('The book', (tx + .16, ty - .28, T + .05), (tx - .8, ty - 1.0, 1.35)); anchor('The court', (9.2, 4.4, 1.6), (4.8, 1.2, 1.7))
    META['hero'] = dict(eye=[-4.9, -4.9, 1.75], look=[1.6, 2.2, 1.05], fov=84); META['probe'] = [1.5, -1.4, 1.5]; META['mirror'] = .55
