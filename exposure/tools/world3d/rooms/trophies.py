from common import *
def cup(prof, m, seg=64, sm=6): return lathe('cup', prof, (0, 0, 0), m, seg, smoothprof=sm)
def handles(pts, r, m): return [tube('handle', [(s * x, 0, z) for x, z in pts], r, m, 12, 6) for s in (-1, 1)]
def trophy(M, k):
    si, go = mat('silver', '#e9e9ec', .13, 1), mat('goldt', '#f0bd55', .17, 1); bk = M['blackp']
    if k == 'World Cup': return [bring(os.environ['MODELS'] + '/world-cup.glb', height=.5, maxf=20000)]
    if k == 'Champions League': o = bring(os.environ['MODELS'] + '/ucl.glb', height=.72, maxf=20000); [m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].__setattr__('default_value', 1) or m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].__setattr__('default_value', .16) for m in o.data.materials if m.node_tree.nodes.get('Principled BSDF')]; return [o]
    if k == 'Serie A':      # a gold bowl on a waisted stem, over a blue stone base
        return [cyl('b', .13, .07, (0, 0, 0), mat('sodalite', '#1c3f8f', .15, coat=1), 64), cyl('b', .135, .02, (0, 0, .07), go, 64), cup([(.118, .09), (.115, .16), (.085, .2), (.07, .27), (.062, .33), (.075, .37), (.13, .42), (.185, .5), (.2, .56), (.193, .56), (.12, .44), (0, .4)], go)] + [tube('rib', [(cos(a) * .118, sin(a) * .118, .1), (cos(a) * .088, sin(a) * .088, .2), (cos(a + .5) * .07, sin(a + .5) * .07, .33), (cos(a + .7) * .13, sin(a + .7) * .13, .42)], .006, go, 8, 5) for a in [i * pi / 5 for i in range(10)]]
    if k == 'LaLiga':
        return [cyl('b', .13, .05, (0, 0, 0), bk, 64), cyl('b', .115, .05, (0, 0, .05), si, 64), cup([(.09, .1), (.05, .13), (.035, .17), (.05, .2), (.12, .26), (.15, .34), (.145, .42), (.13, .46), (.155, .5), (.15, .5), (.12, .46), (0, .3)], si)] + handles([(.14, .32), (.21, .34), (.225, .42), (.19, .485), (.145, .47)], .011, si) + [tube('band', [(cos(a) * .152, sin(a) * .152, .36) for a in [i * pi / 24 for i in range(48)]], .006, go, 8, closed=True)]
    if k == 'Copa Sudamericana':
        g = [cyl('b', .15, .07, (0, 0, 0), bk, 64), cyl('b', .125, .05, (0, 0, .07), si, 64), cup([(.1, .12), (.045, .15), (.03, .22), (.045, .28), (.08, .32), (.1, .335), (.02, .34), (0, .34)], si), lathe('globe', [(.135 * sin(t), .47 - .135 * cos(t)) for t in [i * pi / 24 for i in range(25)]], (0, 0, 0), mat('silverm', '#c9cace', .32, 1), 48)]
        return g + [tube('ring', [(cos(a) * .14 * cos(b), sin(a) * .14, .47 + cos(a) * .14 * sin(b)) for a in [i * pi / 24 for i in range(48)]], .005, go, 8, closed=True) for b in (.4, 1.2, 2.0, 2.8)] + [tube('arm', [(cos(a) * .07, sin(a) * .07, .3), (cos(a) * .16, sin(a) * .16, .36), (cos(a) * .165, sin(a) * .165, .46)], .01, si, 10, 6) for a in [i * pi / 2 + .4 for i in range(4)]]
    if k == 'Bundesliga':   # the shield, on a stand
        o = [lathe('dish', [(0, .012), (.075, .014), (.08, .024), (.095, .024), (.1, .012), (.2, .008), (.23, .02), (.255, .028), (.262, .02), (.25, 0), (0, 0)], (0, 0, 0), si, 72)] + [lathe('gem', [(0, .02), (.017, .017), (.022, 0), (0, 0)], (cos(a) * .225, sin(a) * .225, .018), mat('gem', '#2f7f5c', .08, coat=1), 20) for a in [i * 2 * pi / 11 for i in range(11)]] + [lathe('boss', [(0, .016), (.03, .014), (.034, 0), (0, 0)], (cos(a) * .15, sin(a) * .15, .008), go, 24) for a in [i * 2 * pi / 16 for i in range(16)]] + [lathe('gem', [(0, .03), (.04, .02), (.05, 0), (0, 0)], (0, 0, .018), go, 32)]
        for q in o: q.matrix_world = Matrix.Translation((0, 0, .29)) @ Matrix.Rotation(pi / 2 - .16, 4, 'X') @ q.matrix_world
        return o + [box('st', (.16, .12, .03), (0, .02, 0), M['walnut_h'], .004, kind='V')] + [box('st', (.02, .1, .1), (s * .06, .0, .02), M['walnut_h'], .004, kind='V') for s in (-1, 1)]
    if k == 'National League':
        return [cyl('b', .12, .08, (0, 0, 0), bk, 64), cyl('b', .123, .02, (0, 0, .045), si, 64), cup([(.09, .08), (.04, .11), (.028, .19), (.04, .23), (.07, .27), (.095, .36), (.115, .5), (.14, .58), (.135, .58), (.09, .37), (0, .28)], si)] + handles([(.075, .29), (.15, .3), (.185, .4), (.19, .52), (.16, .6), (.125, .55)], .01, si) + [tube('rb', [(s * .185, .01, .42), (s * .2, .02, .3), (s * .17, .03, .16), (s * .19, .04, .04)], .009, mat('ribbon' + str(s), '#b3131f' if s > 0 else '#f1eee8', .5), 6, 6) for s in (-1, 1)]
    # Europa League: a tall eight-sided vase that turns as it rises, no handles
    bm = bmesh.new(); R = []
    for i in range(41):
        t = i / 40; r = .085 + .075 * (t ** 1.7) - .03 * sin(pi * min(1, t * 1.6)) ** 2; R.append([bm.verts.new((r * cos(a + t * .5) * (1 + .05 * (j % 2)), r * sin(a + t * .5) * (1 + .05 * (j % 2)), .1 + t * .5)) for j, a in enumerate([q * 2 * pi / 32 for q in range(32)])])
    for a, b in zip(R, R[1:]): [bm.faces.new((a[j], a[(j + 1) % 32], b[(j + 1) % 32], b[j])) for j in range(32)]
    v = obj('vase', bm, mat('silvert', '#e9e9ec', .13, 1, two=True)); boxuv(v); return [cyl('b', .125, .06, (0, 0, 0), mat('honey', '#8a6a3c', .2, coat=1), 64), cyl('b', .11, .045, (0, 0, .06), si, 64), v]
def build(M):
    W, D = 9.4, 9; X, Y = W / 2, 3.6; box('floor', (W + .4, D + .3, .1), (0, 0, -.1), M['floord'], 0, along='x'); sk = 1.45
    # four bays across the end, two down each side, each lit from behind and above
    names = ['World Cup', 'Champions League', 'Serie A', 'LaLiga', 'Copa Sudamericana', 'Bundesliga', 'National League', 'Europa League']; labs = ['FIFA World Cup'] + names[1:]
    bays = [(-X + .1, .35, pi / 2), (-X + .1, 2.2, pi / 2)] + [(-3 + i * 2.0, Y, 0) for i in range(4)] + [(X - .1, 2.2, -pi / 2), (X - .1, .35, -pi / 2)]; bw, bh, bd = 1.5, 2.75, .8
    for i, (x, y, a) in enumerate(bays):
        o = [box('bb', (bw, .04, bh), (0, bd, .12), M['walnut_h'], 0, uv=False), box('bs', (.05, bd, bh), (-bw / 2, bd / 2, .12), M['walnut'], .003, uv=False), box('bs', (.05, bd, bh), (bw / 2, bd / 2, .12), M['walnut'], .003, uv=False), box('bt', (bw, bd, .05), (0, bd / 2, bh + .1), M['walnut'], .003, uv=False), box('bf', (bw + .05, bd, .12), (0, bd / 2, 0), M['walnut'], .003, uv=False)]
        o += [box('trim', (.018, .02, bh + .05), (s * (bw / 2 - .0), -.006, .11), M['bronze'], .002, uv=False) for s in (-1, 1)] + [box('trim', (bw, .02, .018), (0, -.006, z), M['bronze'], .002, uv=False) for z in (.12, bh + .1)]
        o += [box('bled', (.05, .012, bh - .1), (s * .42, bd - .035, .17), M['led'], 0, kind='E', uv=False) for s in ((-1, 1))]; o += [box('plinth', (.62, .5, .78), (0, .4, .12), M['black'], .006, uv=False)]
        def pl(im, dr, n=names[i]): say(dr, (400, 110), labs[i] if i else 'FIFA World Cup', 62 if len(labs[i]) < 15 else 52, '#2a1c0c', FS)
        o += [box('plate', (.36, .008, .11), (0, .146, .56), M['gold'], .001, 1, uv=False), plane('platet', (.35, .1), (0, .1405, .615), picmat('pl' + str(i), art('plate' + str(i), 800, 220, pl, '#c9a066'), .3, metal=.8), (pi / 2, 0, 0), kind='V', fit=True)]
        t = trophy(M, names[i]); move(t, (0, .4, .9), .25 if i == 1 else 0); move(o + t, (x, y, 0), a); [boxuv(q, along='z') for q in o if q.name.startswith(('bb', 'bs', 'bt', 'bf', 'plinth'))]
        c = Vector((x, y, 0)) + Matrix.Rotation(a, 3, 'Z') @ Vector((0, .4, 0)); f = Vector((x, y, 0)) + Matrix.Rotation(a, 3, 'Z') @ Vector((0, -.35, 0)); spot('tsp', (f.x, f.y, 2.85), (c.x, c.y, 1.15), 95, '#fff0dc', 40, .6, .05); spot('tsp2', (c.x, c.y, 2.8), (c.x, c.y, .9), 34, '#ffe3c0', 40)
        for s in (-1, 1): q = Vector((x, y, 0)) + Matrix.Rotation(a, 3, 'Z') @ Vector((s * .42, bd - .07, 1.5)); area('bay', (.06, bh - .3), tuple(q), (pi / 2, 0, a + pi), 17, '#ffc486')
        away = Vector((x, y, 0)) + Matrix.Rotation(a, 3, 'Z') @ Vector((.25, -1.55, 0)); anchor(labs[i], (c.x, c.y, 1.2), (away.x, away.y, 1.45))
    dl = [(DOOR_Y - DW / 2 - .06, 0, DOOR_Y + DW / 2 + .06, DH + .06)]
    panels(M, 'wl', D, H, (-X, 0, 0), pi / 2, 'walnut', skip=dl + [(.35 - bw / 2 - .02, 0, 2.2 + bw / 2 + .02, bh + .15)]); panels(M, 'wr', D, H, (X, 0, 0), -pi / 2, 'walnut', skip=[(-DOOR_Y - DW / 2 - .06, 0, -DOOR_Y + DW / 2 + .06, DH + .06), (-2.2 - bw / 2 - .02, 0, -.35 + bw / 2 + .02, bh + .15)]); panels(M, 'wb', W, H, (0, -D / 2, 0), pi, 'walnut'); panels(M, 'wf', W, H, (0, Y - .02, 0), 0, 'walnut', skip=[(-3 - bw / 2 - .02, 0, 3 + bw / 2 + .02, bh + .15)])
    for y0, z in ((1.275, 0),): [box('pier', (.35, .3, bh + .15), (s * (X + .1), y0, 0), M['walnut'], .003, along='z') for s in (-1, 1)]
    for i in range(3): box('pier', (.46, .3, bh + .15), (-2 + i * 2.0, Y + .12, 0), M['walnut'], .003, along='z')
    box('dark', (W + 3, .1, H), (0, Y + bd + .15, 0), M['blackp'], 0); [box('dark', (.1, D, H), (s * (X + bd + .15), 0, 0), M['blackp'], 0) for s in (-1, 1)]
    box('ceil', (W + 2, D + 1.4, .1), (0, 0, H), mat('ceild', '#3a302a', .9), 0)
    for s in (-1, 1): door(M, s, W, 'doorL' if s < 0 else 'doorR')
    # the bench and the ball in its case, on a dark rug
    box('rug', (5.0, 4.2, .014), (0, .3, 0), mat('carpet', tex='carpet', rough=1, scale=1.2), .004); [box('rugb', (l, w, .016), (x, y, 0), M['bronze'] if False else mat('rugedge', '#6a4a2c', .9), .002) for l, w, x, y in ((5.0, .05, 0, 2.38), (5.0, .05, 0, -1.78), (.05, 4.2, 2.48, .3), (.05, 4.2, -2.48, .3))]
    box('bench', (1.7, .5, .06), (0, -.35, .34), M['black'], .004); [box('benchl', (.12, .5, .34), (s * .78, -.35, 0), M['black'], .004) for s in (-1, 1)]; cushion('benchc', (1.66, .48, .09), (0, -.35, .4), M['tan'], puff=.3, r=.035); solid(-.85, -.6, .85, -.1)
    box('bstand', (.46, .46, .82), (0, 1.35, 0), M['walnut_h'], .004, along='z'); solid(-.23, 1.12, .23, 1.58); [plane('case', (.44, .5), (.22 * cos(a * pi / 2), 1.35 + .22 * sin(a * pi / 2), 1.07), M['glass'], (pi / 2, 0, a * pi / 2 + pi / 2), kind='G') for a in range(4)]; plane('case', (.44, .44), (0, 1.35, 1.32), M['glass'], kind='G'); cyl('bring', .06, .025, (0, 1.35, .82), M['gold'], 32)
    b = bring('football', height=.24, loc=(0, 1.35, .84), maxf=None, only=('inflated',)); group([b], 'ball', (0, 1.35, .96), kind='spin', speed=.3); spot('bsp', (0, .9, H - .1), (0, 1.35, .95), 70, angle=20)
    downlights(M, [(-2.5, -3), (2.5, -3), (0, -3)], H, 20); point('fill', (0, -1.5, 2.9), 26, '#ffcf9f', .8)
    sky(elev=20, turn=0, strength=.0, sun=0); META['out'] = 'none'; META['hero'] = dict(eye=[-.9, -3.75, 1.75], look=[.25, 3.4, 1.12], fov=82); META['probe'] = [0, -.4, 1.5]; META['mirror'] = .85; META['exposure'] = 1.15; META['dust'] = 0
    META.update(size=[W, D, H], doorY=DOOR_Y, out='none', dust=0)
