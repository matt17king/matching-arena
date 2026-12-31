from common import *
def shirt(name, base, number, who, col, stripes=None, sleeve=None, crest=None, trim=None):
    def d(im, dr):
        if stripes: [dr.rectangle([i * 100, 0, i * 100 + 50, 1000], fill=stripes) for i in range(11)]
        if sleeve: dr.rectangle([0, 0, 215, 1000], fill=sleeve); dr.rectangle([785, 0, 1000, 1000], fill=sleeve)
        if trim: dr.rectangle([0, 985, 1000, 1000], fill=trim)
        say(dr, (500, 300), who, 74 if len(who) < 9 else 56, col, FX, stroke=1, sf=col); say(dr, (500, 560), number, 400, col, FX)
    return art('shirt_' + name, 1000, 1000, d, base)
def build(M):
    W, D = 9.4, 9; X = W / 2; shell(M, W, D, floor='oak')
    # a marble floor let into the oak, with brass between the slabs
    cx, cy = -1.2, .5; box('mfl', (3.6, 5.0, .006), (cx, cy, 0), M['white'], 0)
    for a, b in (((-1.8, -2.5), (1.8, -2.5)), ((1.8, -2.5), (1.8, 2.5)), ((1.8, 2.5), (-1.8, 2.5)), ((-1.8, 2.5), (-1.8, -2.5)), ((-1.8, -1.2), (1.8, .4)), ((-.4, -.58), (-1.0, 2.5)), ((-.72, 1.0), (1.8, 1.9)), ((.5, -.18), (1.2, -2.5)), ((-1.8, .6), (-.6, .55))):
        p, q = Vector(a), Vector(b); m = (p + q) / 2; box('inlay', ((q - p).length, .022, .0085), (cx + m.x, cy + m.y, 0), M['gold'], 0, rot=(0, 0, math.atan2(q.y - p.y, q.x - p.x)))
    # the desk: walnut, with a band of marble and brass down it
    dx, dy = 1.35, .7; L, B = 2.7, 1.05
    box('desk', (B, L, .09), (dx, dy, .68), M['walnut'], .004, along='y'); box('band', (.24, L + .004, .094), (dx - .3, dy, .679), M['white'], .001)
    for s in (-1, 1): box('bband', (.012, L + .005, .095), (dx - .3 + s * .126, dy, .6785), M['gold'], 0)
    for s in (-1, 1): box('ped', (B - .12, .62, .56), (dx, dy + s * (L / 2 - .38), .1), M['walnut_h'], .004, along='z'); box('pedb', (B - .2, .54, .1), (dx, dy + s * (L / 2 - .38), 0), M['blackp'], 0); [box('pg', (.004, .6, .006), (dx + B / 2 - .058, dy + s * (L / 2 - .38), z), M['blackp'], 0) for z in (.29, .47)]
    box('modesty', (.03, L - 1.4, .34), (dx - .3, dy, .34), M['walnut_h'], .003, along='y'); solid(dx - B / 2, dy - L / 2, dx + B / 2, dy + L / 2); T = .7735
    cushion('mat', (.5, .95, .006), (dx + .2, dy, T), M['tan'], puff=0, r=.0028, wrinkle=0, seams=False, n=8)
    laptop(M, (dx + .16, dy + .02, T + .006), -pi / 2, lcd_art()); spot('desk', (dx, dy, H - .2), (dx, dy, T), 70, angle=52)
    b = bring('mic', height=.24, loc=(0, 0, 0), maxf=9000); b.matrix_world = Matrix.Translation((dx + .2, dy + .62, T + .3)) @ Matrix.Rotation(1.0, 4, 'Z'); recolor(b, '#1a1a1c', .4)
    arm = [(dx - .42, dy + 1.05, T), (dx - .42, dy + 1.05, T + .1), (dx - .3, dy + 1.0, T + .62), (dx + .2, dy + .66, T + .66), (dx + .2, dy + .62, T + .55)]
    tube('boom', arm[:2], .016, M['iron']); tube('boom', arm[1:3], .01, M['iron']); tube('boom', arm[2:4], .01, M['iron']); tube('boom', arm[3:], .008, M['iron']); tube('cable', [arm[4], (dx + .1, dy + .74, T + .5), (dx - .1, dy + .86, T + .56), arm[2]], .004, M['rubber'], 6, 6); cyl('clamp', .035, .05, (dx - .42, dy + 1.05, T), M['iron'])
    for q in arm[1:4]: cyl('knuckle', .017, .04, (q[0], q[1] - .02, q[2]), M['iron'], 16, (-pi / 2, 0, 0))
    # the lamp: a ribbon of bronze with the light inside it
    lx, ly = dx - .02, dy + 1.12; cyl('lbase', .085, .018, (lx, ly, T), M['bronze']); tube('lstem', [(lx, ly, T), (lx, ly, T + .24)], .008, M['bronze'])
    bm = bmesh.new(); R = []
    for i in range(65): a = 2 * pi * i / 64; tw = a / 2; c = Vector((cos(a) * .15, sin(a) * .15, .33 + .03 * sin(2 * a))); u = Vector((cos(a) * cos(tw), sin(a) * cos(tw), sin(tw))) * .055; R.append((bm.verts.new(c - u), bm.verts.new(c + u)))
    for a, b_ in zip(R, R[1:]): bm.faces.new((a[0], b_[0], b_[1], a[1]))
    o = obj('ribbon', bm, mat('ribbon', '#b9a58c', .35, .7, two=True)); o.location = (lx, ly, T); boxuv(o); tube('lglow', [(lx + cos(t) * .148, ly + sin(t) * .148, T + .33 + .03 * sin(2 * t)) for t in [i * 2 * pi / 40 for i in range(40)]], .007, M['ledw'], 8, closed=True, kind='E'); point('lamp', (lx, ly, T + .33), 9, '#ffd6a2', .1)
    bring('potted_plant_04', height=.27, loc=(dx - .1, dy - 1.12, T), maxf=9000); books(M, (dx + .25, dy - .85, T), 3, 1.4, 7, .2, .27)
    # the chair, with the scarf over it
    chx, chy = dx + 1.05, dy; o = [cushion('ch', (.56, .54, .11), (0, 0, .42), M['tan'], puff=.5, r=.045), cushion('chb', (.54, .11, .66), (0, -.27, .52), M['tan'], (-.16, 0, 0), puff=.1, r=.045), cushion('chh', (.38, .1, .22), (0, -.385, 1.16), M['tan'], (-.2, 0, 0), puff=.1, r=.045)]
    for s in (-1, 1): o += [tube('charm', [(s * .27, .18, .47), (s * .33, .2, .62), (s * .33, -.12, .66), (s * .27, -.26, .62)], .02, M['bronze'], 10, 5), cushion('chp', (.07, .3, .035), (s * .33, .04, .655), M['tan'], puff=.2, r=.016, seams=False, n=9)]
    o += [cyl('chs', .03, .36, (0, 0, .08), M['bronze'])] + [tube('chf', [(0, 0, .1), (cos(a) * .3, sin(a) * .3, .045)], .017, M['bronze']) for a in [i * 2 * pi / 5 for i in range(5)]] + [cyl('cas', .028, .03, (cos(a) * .3, sin(a) * .3 - .0, .028), M['rubber'], 16, (pi / 2, 0, a)) for a in [i * 2 * pi / 5 for i in range(5)]]
    def sc(im, dr):
        for x in (18, 52, 330, 364): dr.rectangle([x, 0, x + 18, 1600], fill='#f3efe9')
        for y in range(6): dr.rectangle([0, y * 9 + 4, 400, y * 9 + 7], fill='#f3efe9'); dr.rectangle([0, 1590 - y * 9, 400, 1593 - y * 9], fill='#f3efe9')
        t = Image.new('RGBA', (1000, 230), (0, 0, 0, 0)); say(ImageDraw.Draw(t), (500, 115), 'CREWE', 215, '#f3efe9', FX); t = t.rotate(-90, expand=True); im.paste(t, (85, 540), t); logo(im, 'crewe-alexandra', (200, 270, 230, 230)); logo(im, 'crewe-alexandra', (200, 1330, 230, 230))
    sm = picmat('scarf', art('scarf', 400, 1600, sc, '#c01522'), .95); sm.use_backface_culling = False; bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); G = []; n = 48   # it goes up the back, over the top and down the front
    from mathutils.bvhtree import BVHTree
    bpy.context.view_layer.update(); hit = [q for q in o if q.name.startswith(('chb', 'chh'))]; trees = []
    for q in hit: e = bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); e.transform(q.matrix_world); trees.append(BVHTree.FromPolygons([v.co.copy() for v in e.vertices], [tuple(f.vertices) for f in e.polygons]))
    def skin(z, side, x=0):   # where the outside of the chair's back is, at this height
        r = [h[0].y for h in (t.ray_cast(Vector((x, side * 2, z)), Vector((0, -side, 0))) for t in trees) if h[0]]; return (max(r) if side > 0 else min(r)) + side * .012 if r else None
    top = max((h[0].z for h in (t.ray_cast(Vector((0, y / 100, 3)), Vector((0, 0, -1))) for t in trees for y in range(-60, 20)) if h[0])); P = []; last = None
    for side, zs in ((-1, [.66 + (top - .03 - .66) * i / 24 for i in range(25)]), (1, [top - .03 - (top - .03 - .62) * i / 26 for i in range(27)])):
        run = []; prev = None
        for z in zs: y = skin(z, side); y = prev if y is None else y; run.append([y, z]); prev = y
        f = next(q[0] for q in run if q[0] is not None); [q.__setitem__(0, f) for q in run if q[0] is None]
        for _ in range(3): run = [[run[i][0] if i in (0, len(run) - 1) else max(side * run[i][0], side * (run[i - 1][0] + run[i + 1][0]) / 2) * side, run[i][1]] for i in range(len(run))]
        if side > 0: ya = P[-1][0]; yb = run[0][0]; P += [[(ya + yb) / 2 - (yb - ya) / 2 * cos(a), top - .03 + .045 * sin(a)] for a in [k * pi / 7 for k in range(1, 7)]]
        P += run
    n = len(P) - 1
    for i, (y, z) in enumerate(P): G.append([bm.verts.new((-.085 + .17 * j / 6 + .004 * sin(i * .35), y + (.004 * sin(j * 1.9 + i * .3) + .004) * (1 if i > n / 2 else -1), z)) for j in range(7)])
    for i in range(n):
        for j in range(6):
            f = bm.faces.new((G[i][j], G[i][j + 1], G[i + 1][j + 1], G[i + 1][j]))
            for l, (a, b_) in zip(f.loops, ((j, i), (j + 1, i), (j + 1, i + 1), (j, i + 1))): l[uv].uv = (1 - a / 6 if False else a / 6, 1 - b_ / n if False else (b_ / n))
    o.append(obj('scarf', bm, sm)); move(o, (chx, chy, 0), pi / 2 + .22); solid(chx - .3, chy - .3, chx + .3, chy + .3)
    # three framed shirts
    for i, (nm, y, pic) in enumerate((('foden', 2.75, shirt('foden', '#8fc3e8', '47', 'FODEN', '#ffffff', trim='#ffffff')), ('yamal', 1.1, shirt('yamal', '#1b3a86', '10', 'LAMINE YAMAL', '#f7c531', stripes='#a01c3b')), ('arsenal', -.55, shirt('arsenal', '#d1121f', '39', 'BRUNO G.', '#ffffff', sleeve='#f5f2ee')))):
        f = frame(M, 'fs' + nm, 1.05, 1.32, (X - .02, y, 1.35), -pi / 2, None, t=.1, b=.03); shirtmesh(M, 'sh_' + nm, pic, .8, (X - .078, y, 1.62), (0, 0, -pi / 2), .09); spot('sspot', (X - 1.1, y, H - .2), (X, y, 1.95), 60, angle=46); cyl('dl', .045, .01, (X - 1.1, y, H - .168), M['blackp'], 24)
    # shelves on the left wall, a reading chair, a tree
    box('cred', (.45, 2.8, .6), (-X + .25, .9, .12), M['walnut_h'], .004, along='y'); box('credt', (.47, 2.84, .03), (-X + .25, .9, .72), M['black'], .003); solid(-X, -.5, -X + .5, 2.3); books(M, (-X + .25, 1.9, .75), 4, .2, 3); bring('Camera_01', width=.18, loc=(-X + .27, 1.4, .75), rot=pi / 2 + .3); bring('brass_vase_01', height=.36, loc=(-X + .25, -.1, .75)); sculpture(M, (-X + .25, .5, .75), .3, 'ceramic')
    for i, (y, p, w, h) in enumerate(((1.75, 'working', 1.0, .8), (.35, 'tennis', .8, 1.0))): frame(M, 'of' + p, w, h, (-X + .02, y, 1.3), pi / 2, f"{os.environ['PHOTOS']}/{p}.jpg", mount=.08); spot('ofs', (-X + 1.1, y, H - .2), (-X, y, 1.8), 40, angle=48)
    box('pot', (.44, .44, .46), (-X + .6, 3.6, 0), M['char'], .03, 3, kind='V'); olive(M, (-X + .6, 3.6, .44), 2.5, 3, n=700); solid(-X, 3.1, -X + 1, 4.4)
    downlights(M, [(-3, -2.8), (0, -3.2), (3, -2.8), (-1.2, 1.4), (-1.2, -1)])
    sky(elev=15, turn=-34, strength=6.5, sun=17, suncolor='#ffdcb4', hor='#ffdcc0', zen='#9dbbe2')
    for lab, y in (('Foden, 47', 2.75), ('Lamine Yamal, 10', 1.1), ('Arsenal', -.55)): anchor(lab, (X - .08, y, 2.02), (X - 2.2, y - .3, 1.85))
    anchor('The Crewe scarf', (chx + .32, chy + .06, 1.02), (dx - .75, dy - .75, 1.55)); anchor('The mic', (dx + .2, dy + .62, T + .42), (dx - .55, dy - .2, 1.42)); anchor('The MacBook', (dx + .1, dy + .02, T + .12), (dx + 1.0, dy - .55, 1.4))
    META['hero'] = dict(eye=[-3.5, -3.5, 1.75], look=[1.9, 1.25, 1.2]); META['probe'] = [-.8, -.6, 1.5]; META['mirror'] = .7
