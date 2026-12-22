from common import *
SHELLC = ['#f3efe7', '#e2d8c8', '#ffffff', '#c9bfb0', '#a79c8d', '#ece6da', '#d8cdbb', '#8f8a84']
CLOTH = ['#8d8a86', '#e7e2d8', '#2a2f3c', '#c7b79c', '#5d6470', '#f0ece4', '#39352f', '#a89579', '#1c2130', '#747c86']
def bay(M, w, h=2.9, d=.62, glassy=False, lit=26):
    """One wardrobe bay facing -Y, its front on the origin line: walnut sides, a lit back."""
    o = [box('cb', (w, .03, h), (0, d - .015, .1), M['walnut_h'], 0, uv=False), box('cs', (.035, d, h), (-w / 2, d / 2, .1), M['walnut'], .002, uv=False), box('cs', (.035, d, h), (w / 2, d / 2, .1), M['walnut'], .002, uv=False), box('ct', (w, d, .035), (0, d / 2, h + .065), M['walnut'], .002, uv=False), box('cp', (w, d - .05, .1), (0, d / 2 + .03, 0), M['blackp'], 0, uv=False), box('cf', (w, d, .035), (0, d / 2, .1), M['walnut'], .002, uv=False)]
    o += [box('cl', (w - .1, .012, .008), (0, .07, h + .056), M['led'], 0, kind='E', uv=False)]
    if glassy: o += [plane('cg', (w - .06, h - .06), (0, .012, h / 2 + .1), M['glass'], (pi / 2, 0, 0), kind='G')] + [box('cgf', (.022, .025, h), (s * (w / 2 - .012), 0, .1), M['iron'], .002, uv=False) for s in (-1, 1)] + [box('cgf', (w, .025, .022), (0, 0, z), M['iron'], .002, uv=False) for z in (.1, h + .08)]
    a = area('bayl', (w - .12, .04), (0, .1, h + .04), (.35, 0, 0), lit, '#ffd3a0'); return o + [a]
def shelves(M, w, zs, d=.62, glass=False, m='walnut'): return [box('sh', (w - .04, d - .06, .022 if not glass else .012), (0, d / 2 + .02, z), M[m] if not glass else mat('shelfglass', '#8fa39c', .08), .002, uv=False) for z in zs] + [box('shl', (w - .1, .008, .006), (0, d - .05, z - .008), M['led'], 0, kind='E', uv=False) for z in zs]
def drawers(M, w, z, n, dh=.26): return [q for i in range(n) for q in (box('dr', (w - .05, .03, dh - .008), (0, .03, z + i * dh), M['walnut_h'], .003, uv=False), box('drp', (.26, .014, .016), (0, .008, z + i * dh + dh * .72), M['iron'], .003, kind='V', uv=False))] + [box('drb', (w - .05, .5, .02), (0, .33, z + n * dh), M['walnut'], .002, uv=False)]
def hangers(M, w, z, seed, long=.8, tones=CLOTH, n=None, d=.31):
    r = random.Random(seed); o = [tube('rod', [(-w / 2 + .02, d, z), (w / 2 - .02, d, z)], .013, M['bronze'], 12)]; n = n or int(w / .085); k = 0
    while k < n:
        t = r.choice(tones)
        for _ in range(r.randint(1, 3)):
            if k >= n: break
            x = -w / 2 + .1 + (w - .2) * (k + .5) / n; o += garment(M, x, d, z - .09, t, seed * 31 + k, long * r.uniform(.92, 1.06), .44, turn=pi / 2 + r.uniform(-.16, .16)); k += 1
    return o
def build(M):
    W, D = 9.4, 9; X = W / 2; shell(M, W, D, floor='floord', doors=(1, 1)); at_ = []
    def set_(o, y): [q for q in o]; move(o, (X - .66, y, 0), -pi / 2); [boxuv(q, along='z') for q in o if q.type == 'MESH' and q.name.startswith(('cb', 'cs', 'ct', 'cf', 'dr', 'sh')) and not q.name.startswith('shl')]
    # the long wall of clothes, from the door to the window
    y = -2.0; w = 1.2
    o = bay(M, w) + hangers(M, w, 2.55, 1, .82) + drawers(M, w, .14, 2) + hangers(M, w, 1.62, 5, .72, ['#2a2f3c', '#1c2130', '#39352f', '#5d6470'], 11); set_(o, y + w / 2); y += w
    w = .72; o = bay(M, w, glassy=True) + shelves(M, w, [.55, 1.0, 1.45, 1.9, 2.35]) + [area('shs', (w - .14, .03), (0, .1, z - .015), (.3, 0, 0), 6, '#ffd9ac') for z in (.55, 1.0, 1.45, 1.9, 2.35)]; 
    for i, z in enumerate((.14, .572, 1.022, 1.472, 1.922, 2.372)):
        n0 = len(bpy.data.objects); b4 = set(bpy.data.objects); [folded(M, 0, .34, z, 2 + (i % 3), CLOTH, .42, .4, i * 3 + 1)] if i != 2 else bring('leatherbag', width=.42, loc=(0, .34, z)); o += [q for q in bpy.data.objects if q not in b4]
    set_(o, y + w / 2); y += w
    w = 1.2; o = bay(M, w) + hangers(M, w, 2.55, 2, .8, ['#e7e2d8', '#f0ece4', '#c7b79c', '#747c86', '#8d8a86']) + drawers(M, w, .14, 3); b4 = set(bpy.data.objects); folded(M, -.25, .33, 1.0, 3, CLOTH, .38, .4, 4); folded(M, .28, .33, 1.0, 2, CLOTH, .38, .4, 9); o += [q for q in bpy.data.objects if q not in b4]; set_(o, y + w / 2); y += w
    # the trainer wall
    r = random.Random(2)
    for k in range(2):
        w = 1.12; zs = [.52, .92, 1.32, 1.8, 2.2, 2.6]; o = bay(M, w, glassy=True, lit=30) + shelves(M, w, zs, glass=False, m='iron') + [area('shs', (w - .14, .03), (0, .1, z - .015), (.3, 0, 0), 9, '#ffd9ac') for z in zs]; hero = k == 0
        for i, z in enumerate([.135] + [q + .022 for q in zs]):
            if hero and i == 3: o += shoerow(M, 'aj1', 0, .3, z, -.6, None, 6000); continue
            for j in range(3): x = (j - 1) * .34; q = r.random(); o += shoerow(M, 'aj1' if q < .22 else 'oxford' if q > .88 else 'pegasus', x, .31, z, r.uniform(-.06, .06) + (pi if q < .22 else pi / 2 if q > .88 else 0) + (pi if .22 <= q <= .88 else 0), None if q < .22 or q > .88 else r.choice(SHELLC), 800, .27)
        set_(o, y + w / 2)
        if hero: sp = (X - .36, y + w / 2, 1.5); spot('pair', (X - 1.0, y + w / 2, 2.7), sp, 40, angle=30)
        y += w
    solid(X - .7, -2.0, X, y); box('fill', (.62, .02, 3.05), (X - .32, -2.02, 0), M['walnut'], .002, along='z'); box('head', (.66, y + 2.02, H - 3.03), (X - .33, (y - 2.02) / 2, 3.03), M['walnut'], .002, along='y')
    # the island: marble over walnut, one drawer open
    cx, cy = .9, .7; L, B, h = 2.3, 1.15, .92; box('rug', (4.6, 4.4, .018), (cx - .2, cy, 0), mat('rug', tex='rug', rough=1, scale=2.0), .004)
    box('itop', (B, L, .05), (cx, cy, h - .05), M['white'], .004); [box('iside', (B, .05, h - .05), (cx, cy + s * (L / 2 - .025), 0), M['white'], .003) for s in (-1, 1)]; box('ibody', (B - .06, L - .1, h - .12), (cx, cy, .06), M['walnut'], 0); solid(cx - B / 2, cy - L / 2, cx + B / 2, cy + L / 2)
    for i in range(3):
        for j in range(2):
            yy = cy + (j - .5) * (L - .1) / 2; z = .08 + i * .262; op = .42 if (i == 2 and j == 0) else 0; fx = cx - B / 2 + .02 - op
            box('idr', (.025, (L - .1) / 2 - .008, .254), (fx, yy, z), M['walnut_h'], .003, along='y'); box('idp', (.014, .3, .016), (fx - .018, yy, z + .19), M['iron'], .003, kind='V')
            if op: [box('ids', (op, .02, .2), (fx + op / 2, yy + s * .52, z + .02), M['walnut'], .002) for s in (-1, 1)]; box('idb', (op, 1.04, .015), (fx + op / 2, yy, z + .02), M['walnut'], 0); [folded(M, fx + .22, yy - .36 + q * .24, z + .04, 3, [['#2a2f3c', '#1c2130'], ['#5d6470', '#8d8a86'], ['#e7e2d8', '#c7b79c'], ['#1c2130', '#39352f']][q], .32, .21, q) for q in range(4)]
    def tee(im, d):
        p = Image.open(f"{os.environ['PHOTOS']}/goodwood.jpg").convert('L').resize((760, 507)).crop((130, 0, 630, 500)); mk = Image.new('L', p.size, 0); ImageDraw.Draw(mk).ellipse([10, 10, 490, 490], fill=255); im.paste(Image.merge('RGB', [p] * 3), (250, 330), mk); say(d, (500, 250), 'RACE WEEKEND', 78, '#efe9dc', FX); say(d, (500, 890), 'GOODWOOD', 60, '#efe9dc')
    shirtmesh(M, 'racetee', art('racetee', 1000, 1000, tee, '#101114'), .66, (cx - .06, cy + .02, h + .006), (-pi / 2, 0, -pi / 2 + .2), .1); s = bring('shades', width=.15, loc=(cx - .2, cy - .68, h), rot=-1.2)
    spot('isl', (cx, cy, H - .2), (cx, cy, h), 90, angle=56)
    bag(M, cx - .25, cy - L / 2 - .32, (.42, .18, .46), .15); bag(M, cx + .28, cy - L / 2 - .28, (.36, .16, .4), -.2); bag(M, cx + .02, cy - L / 2 - .62, (.32, .15, .34), .35); solid(cx - .5, cy - L / 2 - .75, cx + .5, cy - L / 2); spot('bags', (cx - 1.0, cy - L / 2 - 1.6, H - .2), (cx, cy - L / 2 - .4, .2), 60, angle=40)
    # the rail by the window, with the tracksuit on the end; a leaning mirror
    rx, ry = -2.5, 3.1; fr = [tube('rail', [(rx - .75, ry, .06), (rx - .75, ry, 1.72), (rx + .75, ry, 1.72), (rx + .75, ry, .06)], .017, M['iron'], 14)] + [tube('foot', [(rx + s * .75, ry - .27, .03), (rx + s * .75, ry + .27, .03)], .017, M['iron'], 14) for s in (-1, 1)] + [cyl('cast', .03, .025, (rx + s * .75, ry + t * .25 + .012, .03), M['rubber'], 16, (pi / 2, 0, 0)) for s in (-1, 1) for t in (-1, 1)]
    for i, t in enumerate(('#8d8a86', '#2a2f3c', '#c7b79c', '#747c86', '#e7e2d8', '#f0ece4')): garment(M, rx - .6 + i * .15, ry, 1.63, t, 60 + i, .8, .46, turn=pi / 2 + .12 * (-1) ** i)
    tx = rx + .52; garment(M, tx, ry, 1.63, '#141a2c', 77, .66, .5, turn=.35); a = .35
    ts = [tube('piping', [(s * .1, -.07, -.1), (s * .235, -.055, -.2), (s * .245, -.05, -.45), (s * .22, -.05, -.62)], .006, mat('piping', '#f3f1ec', .7), 6, 4) for s in (-1, 1)] + [tube('zip', [(0, -.068, -.1), (0, -.1, -.4), (0, -.1, -.7)], .005, mat('piping', '#f3f1ec', .7), 6, 4)]
    for s in (-1, 1): ts += [tube('leg', [(s * .07, 0, -.6), (s * .1, .0, -.9), (s * .09, .01, -1.3), (s * .085, 0, -1.5)], .075, mat('cloth#141a2c', '#141a2c', .92, nor=False), 16, 5), tube('legp', [(s * .145, -.01, -.66), (s * .176, -.01, -.9), (s * .166, 0, -1.3), (s * .161, -.01, -1.49)], .006, mat('piping', '#f3f1ec', .7), 6, 5)]
    move(ts, (tx, ry, 1.63), a); solid(rx - .85, ry - .3, rx + .85, ry + .3); spot('rail', (rx - .2, ry - 1.6, H - .2), (rx, ry, 1.1), 90, angle=46)
    mw, mh = .75, 1.95; mo = [box('mf', (mw, .04, .03), (0, 0, z), M['iron'], .003, kind='V') for z in (0, mh - .03)] + [box('mf', (.03, .04, mh), (s * (mw / 2 - .015), 0, 0), M['iron'], .003, kind='V') for s in (-1, 1)] + [plane('mirror', (mw - .05, mh - .05), (0, -.012, mh / 2), mat('mirror', '#f4f6f6', .02, 1), (pi / 2, 0, 0), kind='V', cuts=8), box('mb', (mw - .02, .01, mh - .02), (0, .012, .01), M['blackp'], 0, kind='V')]
    for q in mo: q.matrix_world = Matrix.Rotation(-.12, 4, 'X') @ q.matrix_world
    move(mo, (-X + .42, .4, 0), pi / 2); solid(-X, 0, -X + .55, .85); box('ott', (1.1, .5, .34), (-2.7, .2, 0), M['walnut_h'], .01, along='x'); cushion('ottc', (1.08, .48, .1), (-2.7, .2, .34), M['tan'], puff=.3, r=.04); solid(-3.3, -.1, -2.1, .5)
    downlights(M, [(-3, -2.8), (0, -3.2), (3, -2.8), (-1.2, .8), (2.6, .8), (2.6, 2.6)]); sky(elev=15, turn=-34, strength=6.5, sun=17, suncolor='#ffdcb4', hor='#ffdcc0', zen='#9dbbe2')
    anchor('The race-weekend tee', (cx - .06, cy + .05, h + .05), (cx - 1.5, cy - .35, 1.65)); anchor('The bags', (cx, cy - L / 2 - .45, .35), (cx - 1.4, cy - L / 2 - 1.7, 1.4)); anchor('The spotlit pair', (sp[0], sp[1], 1.45), (X - 2.0, sp[1] - .35, 1.6)); anchor('The tracksuit', (tx, ry - .1, 1.25), (tx + .2, ry - 2.0, 1.5))
    META['hero'] = dict(eye=[-3.4, -3.6, 1.75], look=[2.0, 1.3, 1.1]); META['probe'] = [-1, -.8, 1.5]; META['mirror'] = .6
