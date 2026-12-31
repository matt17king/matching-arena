# Pieces the rooms share: the penthouse shell, doors, sofas, books, shelves, plants.
from kit import *
H = 3.6; DOOR_Y = -3.2; DW, DH = 1.3, 2.6
def panels(M, name, length, height, loc, rot, m='walnut', w=1.2, h=1.8, gap=.006, skip=(), t=.03):
    """A panelled wall along local X, facing local -Y, with fine shadow gaps. skip: openings [x0, z0, x1, z1] from the wall's middle."""
    out = []; n = max(1, round(length / w)); pw = length / n; rows = max(1, round(height / h)); ph = height / rows
    def cut(r, s):
        x0, z0, x1, z1 = r; a, b, c, d = s
        if a >= x1 or c <= x0 or b >= z1 or d <= z0: return [r]
        o = []
        if a > x0: o.append((x0, z0, a, z1))
        if c < x1: o.append((c, z0, x1, z1))
        p, q = max(x0, a), min(x1, c)
        if b > z0: o.append((p, z0, q, b))
        if d < z1: o.append((p, d, q, z1))
        return o
    rs = [(-length / 2 + i * pw, j * ph, -length / 2 + (i + 1) * pw, (j + 1) * ph) for i in range(n) for j in range(rows)]
    for s in skip: rs = [q for r in rs for q in cut(r, s)]
    for i, (x0, z0, x1, z1) in enumerate(rs):
        if x1 - x0 < .02 or z1 - z0 < .02: continue
        out.append(box(f'{name}{i}', (x1 - x0 - gap, t, z1 - z0 - gap), ((x0 + x1) / 2, t / 2, z0 + gap / 2), M[m], .0025, 1, along='z', uv=False))
    back = [(-length / 2, 0, length / 2, height)]
    for s in skip: back = [q for r in back for q in cut(r, s)]
    for i, (x0, z0, x1, z1) in enumerate(back): out.append(box(f'{name}b{i}', (x1 - x0, .1, z1 - z0), ((x0 + x1) / 2, t + .05, z0), M['blackp'], 0, uv=False))
    move(out, loc, rot); [boxuv(o, along='z') for o in out]; return out
def door(M, side, W, name):
    """A sliding walnut door in a brass-edged opening on the left (-1) or right (+1) wall."""
    x = side * W / 2; out = []
    for y in (-DW / 2 - .03, DW / 2 + .03): box('jamb', (.2, .06, DH + .06), (x + side * .06, DOOR_Y + y, 0), M['bronze'], .004)
    box('head', (.2, DW + .12, .06), (x + side * .06, DOOR_Y, DH), M['bronze'], .004)
    d = [box('leaf', (.05, DW, DH), (x + side * .1, DOOR_Y, 0), M['walnut_d'], .003, along='z', kind='V')]
    d.append(box('pull', (.03, .03, 1.1), (x + side * .06, DOOR_Y + DW / 2 - .14, .75), M['gold'], .008, kind='V'))
    g = group(d, name, (x + side * .1, DOOR_Y, 0), kind='door'); return g
def shell(M, W, D, floor='oak', skip_l=(), skip_r=(), skip_b=(), glass=True, doors=(1, 1), wall='walnut', ceil=True, plainl=False, plainr=False, back=True):
    """The penthouse box: a floor, a lit ceiling, a panelled wall each side and behind, and glass to London in front."""
    box('floor', (W + .4, D + .3, .1), (0, 0, -.1), M[floor], 0, along='x')
    dl = lambda s: [(-s * DOOR_Y - DW / 2 - .06 if s > 0 else DOOR_Y - DW / 2 - .06, 0, -s * DOOR_Y + DW / 2 + .06 if s > 0 else DOOR_Y + DW / 2 + .06, DH + .06)]
    # left wall faces +X, right wall faces -X
    if not plainl: panels(M, 'wl', D, H, (-W / 2, 0, 0), pi / 2, wall, skip=(dl(-1) if doors[0] else []) + list(skip_l))
    if not plainr: panels(M, 'wr', D, H, (W / 2, 0, 0), -pi / 2, wall, skip=(dl(1) if doors[1] else []) + list(skip_r))
    if back: panels(M, 'wb', W, H, (0, -D / 2, 0), pi, wall, skip=skip_b)
    if ceil:
        # a dropped ceiling with a warm line of light hidden round its edge
        box('ceil', (W - 1.1, D - 1.1, .12), (0, -.1, H - .16), M['ceil'], .01); box('slab', (W + .4, D + .4, .1), (0, 0, H + .12), M['ceil'], 0)
        for sx, sy, lx, ly in ((0, 1, W - 1.3, .02), (0, -1, W - 1.3, .02), (1, 0, .02, D - 1.3), (-1, 0, .02, D - 1.3)):
            box('cove', (lx, ly, .012), (sx * (W / 2 - .6), -.1 + sy * (D / 2 - .6), H - .035), M['led'], 0, kind='E')
        for sx, sy, lx, ly in ((0, 1, W, .1), (0, -1, W, .1), (1, 0, .1, D), (-1, 0, .1, D)):
            box('ledge', (lx, ly, .3), (sx * (W / 2 + .03), sy * (D / 2 + .03), H - .02), M['ceil'], 0)
        area('cove1', (W - 1.5, .12), (0, D / 2 - .62, H - .02), (pi / 2 + .5, 0, 0), 30); area('cove2', (W - 1.5, .12), (0, -D / 2 + .5, H - .02), (-pi / 2 - .5, 0, 0), 30)
        area('cove3', (.12, D - 1.5), (-W / 2 + .6, 0, H - .02), (0, pi / 2 + .5, 0), 26); area('cove4', (.12, D - 1.5), (W / 2 - .6, 0, H - .02), (0, -pi / 2 - .5, 0), 26)
    if glass: glazing(M, W, D / 2)
    for s in (-1, 1):
        if doors[(s + 1) // 2]: door(M, s, W, 'doorL' if s < 0 else 'doorR')
    META.update(size=[W, D, H], doorY=DOOR_Y)
def glazing(M, W, y, h=H, n=None):
    n = n or max(2, round(W / 2.4)); p = W / n
    for i in range(n + 1): box('mull', (.07, .16, h), (-W / 2 + i * p, y + .06, 0), M['iron'], .006)
    for z in (0, h - .1): box('rail', (W, .16, .1), (0, y + .06, z), M['iron'], .006)
    for i in range(n): plane('pane', (p - .07, h - .2), (-W / 2 + (i + .5) * p, y + .07, h / 2), M['glass'], (pi / 2, 0, 0), kind='G')
    portal(W, h, (0, y + .25, h / 2))
COVERS = ['goodwood', 'tennis', 'super-bowl', 'boxing', 'track', 'padel', 'barcelona', 'paris-marathon']
def books(M, loc, n=3, rot=0, seed=0, w=.24, d=.31, stand=False):
    r = random.Random(seed); z = 0; out = []; cols = ['#e7e2d8', '#1a1a1c', '#b8ab98', '#5b2a22', '#d9d5cc', '#2b3440', '#8c7a62', '#efece6']
    for i in range(n):
        t = r.uniform(.022, .042); a, b = w * r.uniform(.86, 1), d * r.uniform(.86, 1); c = mat('cover' + str(k := r.randrange(len(cols))), cols[k], .55); q = r.uniform(-.14, .14)
        parts = [box('bk', (a, b, .003), (0, 0, 0), c, .001, 1, kind='V'), box('bk', (a, b, .003), (0, 0, t - .003), c, .001, 1, kind='V'), box('bk', (.003, b, t), (-a / 2, 0, 0), c, .001, 1, kind='V'), box('bp', (a - .008, b - .012, t - .006), (.0, 0, .003), M['paper'], 0, kind='V')]
        if stand: move(parts, (0, 0, 0), 0); [setattr(o, 'matrix_world', Matrix.Translation((z, 0, a / 2)) @ Matrix.Rotation(pi / 2, 4, 'Y') @ o.matrix_world) for o in parts]
        else: move(parts, (0, 0, z), q)
        z += t + .001; out += parts
    if out and not stand:
        q = COVERS[seed % len(COVERS)]; out.append(plane('jacket', (w * .8, d * .8), (0, 0, z + .0015), mat('jk' + q, image=f"{os.environ['PHOTOS']}/{q}.jpg", rough=.4), kind='V', fit=True))
    move(out, loc, rot); return z
def sofa(M, length, seats, m='leather', depth=1.0, arm=(1, 1), pil=(), back=True, seed=0, hgt=.66, seat=.42):
    """A low modular sofa. Its back is at -Y; it faces +Y; its middle is at the origin."""
    o = []; L = M[m]; aw = .24; ol = length - aw * sum(arm); x0 = -length / 2 + aw * arm[0]
    o.append(box('sf_plinth', (length - .1, depth - .12, .07), (0, 0, 0), M['blackp'], .005, kind='V'))
    o.append(cushion('sf_base', (length - .01, depth, .18), (0, 0, .07), L, puff=0, r=.03, wrinkle=.0015, n=30, seams=False, seed=seed))
    for i, (s, on) in enumerate(((-1, arm[0]), (1, arm[1]))):
        if on: o.append(cushion('sf_arm', (aw, depth, hgt - .1), (s * (length / 2 - aw / 2), 0, .1), L, puff=.05, r=.05, wrinkle=.003, seed=seed + i))
    if back: o.append(cushion('sf_back', (ol, .24, hgt - .1), (x0 + ol / 2, -depth / 2 + .12, .1), L, puff=.05, r=.05, wrinkle=.003, n=30, seed=seed + 5))
    sw = ol / seats; sd = depth - (.22 if back else 0)
    for i in range(seats): o.append(cushion('sf_seat', (sw - .008, sd, .2), (x0 + (i + .5) * sw, (depth - sd) / 2 + .01, seat - .19), L, puff=.42, r=.055, wrinkle=.006, seed=seed * 7 + i))
    for j, (x, pw, mm, tl, tw) in enumerate(pil): o.append(pillow('sf_pil', pw, pw * .92, (x, -depth / 2 + .36 + .05 * (j % 2), seat + pw * .44), M[mm], (radians(90 - tl), radians(tw), radians(random.Random(j + seed).uniform(-9, 9))), .2, seed + j)) 
    return o
def frame(M, name, w, h, loc, rot, picture=None, m='blackp', t=.035, b=.022, mount=.05, glass=False):
    """A framed picture standing or hanging, facing -Y before rot."""
    o = [box(name + 'f', (w, t, b), (0, 0, 0), M[m], .002, kind='V'), box(name + 'f', (w, t, b), (0, 0, h - b), M[m], .002, kind='V'), box(name + 'f', (b, t, h), (-w / 2 + b / 2, 0, 0), M[m], .002, kind='V'), box(name + 'f', (b, t, h), (w / 2 - b / 2, 0, 0), M[m], .002, kind='V'),
         plane(name + 'm', (w - b, h - b), (0, .004, h / 2), M['paper'], (pi / 2, 0, 0), kind='V', cuts=9)]
    if picture: o.append(plane(name + 'p', (w - 2 * b - 2 * mount, h - 2 * b - 2 * mount), (0, .001, h / 2), mat('pic_' + name, image=picture, rough=.6), (pi / 2, 0, 0), kind='V', fit=True, cuts=9))
    if glass: o.append(plane(name + 'g', (w - b, h - b), (0, -.012, h / 2), M['glass'], (pi / 2, 0, 0), kind='G'))
    move(o, loc, rot); return o
def downlights(M, pts, z=H - .16, watts=26, angle=62):
    for i, (x, y) in enumerate(pts):
        cyl('dl', .045, .01, (x, y, z - .008), M['blackp'], 24, bevel=.002); cyl('dlg', .03, .004, (x, y, z - .011), M['ledw'], 20, bevel=.001, kind='E'); spot('dl', (x, y, z - .03), (x, y, 0), watts, angle=angle)
def sculpture(M, loc, s=.3, m='ceramic', seed=0):
    """A knot of stone."""
    p = [(sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), -sin(3 * t) * 1.2) for t in [i * 2 * pi / 90 for i in range(90)]]; k = s / 6.2
    return tube('sculpt', [(a * k + loc[0], c * k + loc[1], b * k + loc[2] + s * .48) for a, b, c in p], s * .105, M[m], 16, closed=True)

# ---------- pictures drawn for the rooms: shirts, scarves, plates, posters
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FB = '/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf'; FX = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'; FS = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
def art(name, w, h, draw, bg='#ffffff'):
    p = f'{S}/art'; os.makedirs(p, exist_ok=True); im = Image.new('RGB', (w, h), bg); draw(im, ImageDraw.Draw(im)); q = f'{p}/{name}.png'; im.save(q); return q
def say(d, xy, s, size, fill, font=FB, anchor='mm', stroke=0, sf=None): d.text(xy, s, font=ImageFont.truetype(font, size), fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=sf)
def logo(im, name, box, white=False):
    p = f"{os.environ['PHOTOS']}/../logos/{name}.png"; l = Image.open(p).convert('RGBA'); l.thumbnail((box[2], box[3])); x, y = int(box[0] - l.width / 2), int(box[1] - l.height / 2); im.paste(l, (x, y), l)
def picmat(name, path, rough=.6, **k): return mat('art_' + name, image=path, rough=rough, **k)

def leaves(name, pts, size, m, seed=0, up=.3, centre=None):
    """Leaf cards: a little sprig on each point, turned every way, shaded as one soft crown."""
    r = random.Random(seed); bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); nn = []
    for p in pts:
        a, t, k = r.uniform(0, 2 * pi), r.uniform(-1, 1.2), size * r.uniform(.7, 1.25); M_ = Matrix.Translation(p) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(t, 4, 'X') @ Matrix.Rotation(r.uniform(-.6, .6), 4, 'Y')
        v = [bm.verts.new(M_ @ Vector(q)) for q in ((-k / 2, 0, 0), (k / 2, 0, 0), (k / 2, k * .1, k), (-k / 2, k * .1, k))]; f = bm.faces.new(v)
        for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c
        c = centre(p) if callable(centre) else centre; n = ((Vector(p) - Vector(c)).normalized() + Vector((0, 0, up))).normalized() if c else Vector((0, 0, 1)); nn += [n] * 4
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); put(ob, m); 
    for p in me.polygons: p.use_smooth = True
    me.normals_split_custom_set_from_vertices([tuple(n) for n in nn]); return ob
def sprig(name, tone, dark, slim=.16, n=15, seed=1, long=.34):
    """The picture of a sprig: a stem and its leaves, on nothing."""
    def go():
        im = Image.new('RGBA', (1024, 1024), (*[int(c) for c in dark], 0)); d = ImageDraw.Draw(im); r = random.Random(seed)
        for b, (bx, lean) in enumerate(((512, 0), (420, -.5), (610, .5))):
            hgt = 960 if b == 0 else 760; P = [(bx + lean * t * t * 420 + sin(t * 3 + b) * 26, 1010 - t * hgt) for t in [i / 30 for i in range(31)]]; d.line(P, fill=(84, 74, 56, 255), width=8)
            for i in range(n * 2):
                t = .1 + .9 * i / (n * 2); k = min(30, int(t * 30)); x, y = P[k]; s = 1 if i % 2 else -1; a = -pi / 2 + s * r.uniform(.55, 1.15) + lean * .6 * t; L = 1024 * long * .62 * (1 - .45 * t) * r.uniform(.75, 1.1); Wd = L * slim; c = tuple(int(dark[j] + (tone[j] - dark[j]) * r.random()) for j in range(3))
                q = []
                for u in [j / 12 for j in range(13)]: w = sin(pi * u ** .8) * Wd; q.append((x + cos(a) * u * L - sin(a) * w, y + sin(a) * u * L + cos(a) * w))
                for u in [1 - j / 12 for j in range(13)]: w = -sin(pi * u ** .8) * Wd; q.append((x + cos(a) * u * L - sin(a) * w, y + sin(a) * u * L + cos(a) * w))
                d.polygon(q, fill=(*c, 255)); d.line([(x, y), (x + cos(a) * L * .9, y + sin(a) * L * .9)], fill=(*[min(255, int(v * 1.25)) for v in c], 255), width=3)
        im = im.resize((512, 512), Image.LANCZOS); os.makedirs(f'{S}/art', exist_ok=True); q = f'{S}/art/{name}.png'; im.save(q); return q
    if name in MATS: return MATS[name]
    p = go(); m = mat(name, image=p, rough=.7, two=True); nt = m.node_tree; t = next(x for x in nt.nodes if x.type == 'TEX_IMAGE'); b = nt.nodes['Principled BSDF']; mt = nt.nodes.new('ShaderNodeMath'); mt.operation = 'GREATER_THAN'; mt.inputs[1].default_value = .4; nt.links.new(t.outputs[1], mt.inputs[0]); nt.links.new(mt.outputs[0], b.inputs['Alpha']); return m
def olive(M, loc, h=2.6, seed=0, crown=.95, n=900):
    r = random.Random(seed); ends = []; o = []
    def branch(p, d, l, w, k):
        P = [p]; 
        for i in range(4): d = (d + Vector((r.uniform(-.28, .28), r.uniform(-.28, .28), r.uniform(-.05, .2)))).normalized(); P.append(P[-1] + d * l / 4)
        o.append(tube('bark', [tuple(q) for q in P], w, mat('bark', '#6b6052', .95), 6, smooth=2)); 
        if k == 0: ends.extend(P[1:]); return
        for i in range(3 if k > 1 else 4): a = i * 2 * pi / 3 + r.uniform(-.5, .5); s = Vector((cos(a), sin(a), r.uniform(.35, .9))).normalized(); branch(P[-1] if i else P[3], (d * .5 + s).normalized(), l * r.uniform(.55, .75), w * .58, k - 1)
    x, y, z = loc; branch(Vector((x, y, z)), Vector((r.uniform(-.1, .1), r.uniform(-.1, .1), 1)), h * .42, h * .028, 2); c = Vector((x, y, z + h * .72)); R = h * .36 * crown; pts = []
    while len(pts) < n:
        e = r.choice(ends); q = e + Vector([r.gauss(0, R * .27) for _ in range(3)])
        if (q - c).length < R * 1.35: pts.append(q)
    o.append(leaves('olive_leaves', pts, h * .085, sprig('olive_leaf', (142, 156, 118), (62, 78, 50)), seed, .35, tuple(c))); return o
def shrub(M, loc, size, n=260, seed=0, m=None, k=.2):
    r = random.Random(seed); x, y, z = loc; a, b, c = size; pts = []
    for i in range(n): t, u = r.uniform(0, 2 * pi), r.random() ** .5; q = r.random(); pts.append(Vector((x + cos(t) * u * a / 2, y + sin(t) * u * b / 2, z + q * c * (1 - u * u * .6))))
    return leaves('shrub_leaves', pts, k, m or sprig('shrub_leaf', (108, 138, 66), (38, 62, 28), .26, 12, 3, .3), seed, .6, (x, y, z - c * .3))
def planter(M, loc, size, m='char'): return box('planter', size, loc, M[m], .012, 2)

# ---------- clothes
def shirtmesh(M, name, picture, w, loc, rot=(0, 0, 0), flat=.14, sleeves=None):
    """A real shirt, pressed nearly flat, with its picture laid on from the front."""
    ob = bring('tee', width=w, maxf=7000, name=name); co = [v.co for v in ob.data.vertices]; h = max(c.z for c in co); W2 = w / 2; m = picmat(name, picture, .75); m.use_backface_culling = False; ob.data.materials.clear(); ob.data.materials.append(m); uv = ob.data.uv_layers[0] if ob.data.uv_layers else ob.data.uv_layers.new(name='UVMap')
    for p in ob.data.polygons: p.material_index = 0
    for l in ob.data.loops: c = ob.data.vertices[l.vertex_index].co; uv.data[l.index].uv = (c.x / w + .5, c.z / h)
    # only the front is kept: pressed this flat, the back would come through it
    from mathutils.bvhtree import BVHTree
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.faces.ensure_lookup_table(); tree = BVHTree.FromBMesh(bm); d = Vector((0, 1, 0)); hide = []
    for f in bm.faces:
        c = f.calc_center_median(); hit = tree.ray_cast(Vector((c.x, -5, c.z)), d); 
        if hit[2] != f.index and (hit[0] is None or c.y - hit[0].y > .012): hide.append(f)
        elif f.normal.y > .25: hide.append(f)
    bmesh.ops.delete(bm, geom=hide, context='FACES'); lone = [v for v in bm.verts if not v.link_faces]; bmesh.ops.delete(bm, geom=lone, context='VERTS')
    for _ in range(2): bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=.5, use_axis_x=False, use_axis_y=True, use_axis_z=False)
    bm.to_mesh(ob.data); bm.free(); ob.data.normals_split_custom_set([(0, 0, 0)] * len(ob.data.loops)); [setattr(p, 'use_smooth', True) for p in ob.data.polygons]
    ob.data.transform(Matrix.Scale(flat, 4, (0, 1, 0))); ob.location = loc; ob.rotation_euler = rot; bpy.context.view_layer.update(); return ob
def hanger(M, x, y, z, along='y', w=.42):
    o = [tube('hook', [(0, 0, .0), (0, 0, .05), (.012, 0, .075), (0, 0, .095), (-.014, 0, .085)], .002, M['chrome'], 6, 2), tube('hang', [(-w / 2, 0, -.09), (0, 0, 0), (w / 2, 0, -.09)], .008, M['walnut_h'], 8)]; move(o, (x, y, z), pi / 2 if along == 'x' else 0); return o
def garment(M, x, y, z, tone, seed=0, long=.78, w=.46, m='linen_navy', turn=0):
    """Something on a hanger, seen mostly from the side: shoulders, a fall of cloth, folds."""
    r = random.Random(seed); bm = bmesh.new(); nu, nv = 30, 18; g = []
    for j in range(nv + 1):
        t = j / nv; row = []
        for i in range(nu):
            a = 2 * pi * i / nu; hw = w / 2 * (.42 + .58 * min(1, t * 5.5) ** .6) * (1 + .04 * sin(t * 5 + seed)); hd = (.035 + .05 * min(1, t * 3)) * (1 + .35 * t); f = 1 + .16 * t * sin(a * 7 + seed + t * 2.2) + .07 * sin(a * 11 + seed * 2)
            row.append(bm.verts.new((hw * math.copysign(abs(cos(a)) ** .75, cos(a)), hd * sin(a) * f, -.05 - t * long - .085 * (abs(cos(a)) ** 1.5) * max(0, 1 - t * 5.5) + .012 * sin(a * 5 + seed) * t)))
        g.append(row)
    for a, b in zip(g, g[1:]):
        for i in range(nu): bm.faces.new((a[i], b[i], b[(i + 1) % nu], a[(i + 1) % nu]))
    bm.faces.new(g[0][::-1]); bm.faces.new(g[-1]); c = mat('cloth' + tone, tone, .92, nor=False); b_ = obj('garment', bm, c); o = [b_]
    for s in (-1, 1):   # sleeves
        P = [(s * w * .44, 0, -.15), (s * w * .52, .01, -.3), (s * w * .5, .02, -.5), (s * w * .47, .0, -.05 - long * .86)]; o.append(tube('sleeve', P, .042, c, 12, 4)); o[-1].data.transform(Matrix.Scale(1, 4))
    move(o, (x, y, z), turn); o += hanger(M, x, y, z - .01, 'x' if abs(turn) > .7 else 'y', w * .8); return o
def folded(M, x, y, z, n, tones, w=.3, d=.36, seed=0, rot=0):
    r = random.Random(seed)
    for i in range(n): c = tones[(i + seed) % len(tones)]; t = r.uniform(.045, .065); cushion('fold', (w * r.uniform(.94, 1), d * r.uniform(.94, 1), t), (x, y, z), mat('cloth' + c, c, .95), (0, 0, rot + r.uniform(-.04, .04)), puff=.5, r=t * .46, wrinkle=.002, seams=False, n=9, seed=i + seed); z += t * .98
    return z
def bag(M, x, y, size=(.42, .18, .46), rot=0, text_=None):
    """A stiff paper shopping bag with rope handles."""
    w, d, h = size; m = mat('bagpaper', '#111214', .5); o = []
    for yy in (-d / 2, d / 2): o.append(box('bagp', (w, .004, h), (0, yy, 0), m, .001, 1, kind='V'))
    for xx in (-w / 2, w / 2): o.append(box('bagp', (.004, d, h), (xx, 0, 0), m, .001, 1, kind='V'))
    o.append(box('bagb', (w, d, .004), (0, 0, 0), m, 0, kind='V')); o.append(cushion('tissue', (w * .86, d * .8, .1), (0, 0, h - .1), M['paper'], puff=.8, r=.03, wrinkle=.014, seams=False, n=10))
    for yy in (-d / 2 - .004, d / 2 + .004): o.append(tube('rope', [(-w * .2, yy, h - .05), (-w * .19, yy, h + .06), (0, yy, h + .13), (w * .19, yy, h + .06), (w * .2, yy, h - .05)], .005, mat('rope', '#b08d62', .8), 8, 5))
    if text_: o.append(plane('baglogo', (w * .5, w * .5 * .3), (0, -d / 2 - .0035, h * .5), picmat('bag' + text_, art('bag' + text_, 600, 180, lambda im, dd: say(dd, (300, 90), text_, 60, '#d8c7a4'), '#111214'), .5), (pi / 2, 0, 0), kind='V', fit=True))
    move(o, (x, y, 0), rot); return o
def laptop(M, loc, rot=0, screen=None, open_=1.95):
    al = mat('alu', '#b9babd', .32, .9); o = [box('lap', (.31, .22, .012), (0, 0, 0), al, .005, 3, kind='V'), plane('keys', (.27, .1), (0, .03, .0125), mat('keys', '#121316', .6), kind='V'), plane('pad', (.11, .065), (0, -.06, .0125), mat('trackpad', '#a5a6a9', .25, .7), kind='V')]
    for r in range(5): o += [box('key', (.015, .014, .001), (-.127 + c * .0195, .072 - r * .0195, .0125), mat('key', '#1d1e22', .55), .001, 1, kind='V') for c in range(14)]
    lid = [box('lid', (.31, .008, .21), (0, 0, 0), al, .004, 3, kind='V'), plane('lcd', (.294, .19), (0, -.0045, .107), mat('lcd', image=screen, rough=.2) if screen else M['blackp'], (pi / 2, 0, 0), kind='V', fit=True)]
    if screen: b = MATS['lcd'].node_tree; n = b.nodes['Principled BSDF']; t = next(x for x in b.nodes if x.type == 'TEX_IMAGE'); b.links.new(t.outputs[0], n.inputs['Emission Color']); n.inputs['Emission Strength'].default_value = 1.6
    for q in lid: q.matrix_world = Matrix.Translation((0, .108, .01)) @ Matrix.Rotation(-(open_ - pi / 2), 4, 'X') @ q.matrix_world
    o += lid; move(o, loc, rot); return o
def lcd_art():
    def d(im, dr):
        for y in range(640): dr.line([(0, y), (1000, y)], fill=tuple(int(a + (b - a) * y / 640) for a, b in zip((38, 16, 20), (190, 60, 40))))
        say(dr, (60, 250), 'Book Matt', 118, '#f4f6fb', anchor='lm'); say(dr, (64, 350), 'Podcasts, talks, press', 42, '#f4f6fb', anchor='lm'); dr.rounded_rectangle([60, 420, 330, 500], 40, fill='#f4f6fb'); say(dr, (195, 460), 'Get in touch', 32, '#241014')
    return art('lcd', 1000, 640, d)
def lounger(M, loc, rot=0, cloth='linenc', wood='walnut_h'):
    o = []
    for s in (-1, 1): o.append(box('lgr', (.05, 2.0, .06), (s * .33, 0, .24), M[wood], .006, along='y', kind='V')); o += [box('lgl', (.05, .06, .25), (s * .33, y, 0), M[wood], .006, kind='V') for y in (-.85, .75)]
    o += [box('slat', (.62, .06, .02), (0, -.95 + i * .1, .3), M[wood], .004, along='x', kind='V') for i in range(13)]; a = .62
    o.append(cushion('lgc', (.64, 1.28, .09), (0, -.33, .32), M[cloth], puff=.4, r=.035, wrinkle=.003)); bk = [cushion('lgb', (.64, .76, .09), (0, .38, 0), M[cloth], puff=.4, r=.035, wrinkle=.003), box('lgbf', (.62, .72, .02), (0, .38, -.025), M[wood], .004, kind='V'), pillow('lgp', .46, .26, (0, .6, .12), M[cloth], fat=.1)]
    for q in bk: q.matrix_world = Matrix.Translation((0, .3, .33)) @ Matrix.Rotation(a, 4, 'X') @ q.matrix_world
    o += bk; o.append(box('lgs', (.5, .03, .3), (0, .72, .28), M[wood], .004, rot=(-.3, 0, 0), kind='V')); move(o, loc, rot); return o
def shoes(M, key, loc, rot=0, w=.3, color=None, name=None):
    o = bring(key, width=w, loc=loc, rot=rot, maxf=3500, name=name or key)
    if color: recolor(o, color, name=(name or key) + color)
    return o
def rail(M, pts, h=1.0, m='chrome', every=1.2, glass=True, r=.02):
    """A glass balustrade along a line of points."""
    P = [Vector((*p, 0)) for p in pts]
    for a, b in zip(P, P[1:]):
        L = (b - a).length; n = max(1, round(L / every))
        for i in range(n + (b == P[-1])): q = a.lerp(b, i / n); cyl('post', .018, h, tuple(q), M[m], 12, bevel=.002)
        if glass: c = (a + b) / 2; plane('bal', (L - .06, h - .14), (c.x, c.y, h / 2 + .01), M['glass'], (pi / 2, 0, math.atan2(b.y - a.y, b.x - a.x)), kind='G')
    tube('handrail', [(p.x, p.y, h) for p in P], r, M[m], 12)
def slats(M, length, height, loc, rot, m='walnut', pitch=.09, w=.052, t=.035, skip=()):
    """A wall of upright battens over black, facing local -Y."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); n = int(length / pitch); K = 12; sc = 1.6
    for i in range(n):
        x = -length / 2 + (i + .5) * length / n
        for z0, z1 in [(0, height)] if not any(a <= x <= b for a, _, b, _ in skip) else [(c1, height) for a, _, b, c1 in skip if a <= x <= b]:
            P = [(x - w / 2, t), (x - w / 2, 0), (x + w / 2, 0), (x + w / 2, t)]; g = [[bm.verts.new((px, py, z0 + (z1 - z0) * k / K)) for px, py in P] for k in range(K + 1)]; off = (i * .37) % 1
            for k in range(K):
                for j in range(3):
                    f = bm.faces.new((g[k][j], g[k][j + 1], g[k + 1][j + 1], g[k + 1][j]))
                    for l, (a, b) in zip(f.loops, ((j, k), (j + 1, k), (j + 1, k + 1), (j, k + 1))): l[uv].uv = (off + a * .05 / sc, b * (height / K) / sc + off * 3)
    ob = obj(f'slats', bm, M[m], 'V', False); ob.location = loc; ob.rotation_euler = (0, 0, rot); bk = [(-length / 2, 0, length / 2, height)]; o = []
    for a, z0, b, z1 in skip: bk = [(-length / 2, 0, a, height), (b, 0, length / 2, height), (a, z1, b, height)]
    for a, z0, b, z1 in bk: o.append(box('slatb', (b - a, .08, z1 - z0), ((a + b) / 2, t + .04, z0), mat('slatback', '#120d0a', .8), 0))
    move(o, loc, rot); return ob
def shoerow(M, key, x, y, z, rot, color=None, maxf=900, w=.29, gap=.055):
    """A pair, side by side, toes the same way."""
    if key in ('aj1', 'fila'): o = bring(key, width=.33, loc=(x, y, z), rot=rot, maxf=maxf * 2, name=key); [recolor(o, color, name=key + str(color)) if color else None]; return [o]
    r = []
    for s in (-1, 1): d = Matrix.Rotation(rot, 3, 'Z') @ Vector((s * gap, 0, 0)); o = bring(key, width=w, loc=(x + d.x, y + d.y, z), rot=rot, maxf=maxf, name=key); r.append(o); [recolor(o, color, name=key + str(color)) if color else None]
    return r
def net(name='net_mesh', color=(16, 18, 20), cells=8, line=5):
    """Wire mesh: a picture of the wires, see-through between them. One tile is .4 m."""
    if name in MATS: return MATS[name]
    os.makedirs(f'{S}/art', exist_ok=True); im = Image.new('RGBA', (256, 256), (*color, 0)); d = ImageDraw.Draw(im); st = 256 // cells
    for i in range(cells): d.rectangle([i * st, 0, i * st + line, 255], fill=(*color, 255)); d.rectangle([0, i * st, 255, i * st + line], fill=(*color, 255))
    p = f'{S}/art/{name}.png'; im.save(p); m = mat(name, image=p, rough=.5, two=True, scale=.4); nt = m.node_tree; t = next(x for x in nt.nodes if x.type == 'TEX_IMAGE'); nt.links.new(t.outputs[1], nt.nodes['Principled BSDF'].inputs['Alpha']); return m
def fence(M, a, b, h0, h1, kind, post=True, n=None, pm='blackp'):
    """One stretch of court wall from a to b: glass or mesh between posts."""
    A, B = Vector((*a, 0)), Vector((*b, 0)); L = (B - A).length; n = n or max(1, round(L / 2)); r = math.atan2((B - A).y, (B - A).x)
    if post:
        for i in range(n + 1): q = A.lerp(B, i / n); box('cpost', (.06, .06, h1), (q.x, q.y, 0), M[pm], .004, rot=(0, 0, r), kind='V')
    for i in range(n):
        c = A.lerp(B, (i + .5) / n)
        if kind == 'glass': plane('cglass', (L / n - .06, h1 - h0), (c.x, c.y, (h0 + h1) / 2), M['glass'], (pi / 2, 0, r), kind='G')
        else: plane('cnet', (L / n - .04, h1 - h0), (c.x, c.y, (h0 + h1) / 2), net(), (pi / 2, 0, r), kind='V', cuts=1)
    for z in (h0, h1): box('crail', (L, .045, .045), ((A.x + B.x) / 2, (A.y + B.y) / 2, z - .02), M[pm], .003, rot=(0, 0, r), kind='V')
def lanyard(M, loc, rot, tone, badge, flat=True, s=1):
    """A race pass: a loop of ribbon with a card on the end, lying flat or hanging."""
    m = mat('lan' + tone, tone, .7, two=True); P = [(.02, 0), (.05, .09), (.075, .19), (.05, .27), (0, .295), (-.05, .27), (-.075, .19), (-.05, .09), (-.02, 0)]; P = spline(P, 5); bm = bmesh.new(); g = []
    for i, p in enumerate(P):
        a, b = P[max(i - 1, 0)], P[min(i + 1, len(P) - 1)]; d = Vector((b[0] - a[0], b[1] - a[1])).normalized(); n = Vector((-d.y, d.x)) * .008; z = .003 + .004 * abs(sin(i * .5)); g.append((bm.verts.new((p[0] - n.x, p[1] - n.y, z)), bm.verts.new((p[0] + n.x, p[1] + n.y, z))))
    for a, b in zip(g, g[1:]): bm.faces.new((a[0], a[1], b[1], b[0]))
    o = [obj('lan', bm, m), box('clip', (.014, .03, .006), (0, -.012, 0), M['chrome'], .002, kind='V'), box('pass', (.085, .125, .003), (0, -.09, .002), M['blackp'], .001, 1, kind='V'), plane('passf', (.083, .123), (0, -.09, .0056), picmat('pass' + badge, art('pass' + badge, 500, 740, lambda im, d: (d.rectangle([0, 0, 500, 190], fill=tone), say(d, (250, 95), 'RACE', 100, '#ffffff', FX), say(d, (250, 330), badge, 74 if len(badge) < 8 else 58, '#14151a', FX), say(d, (250, 440), 'WEEKEND', 54, '#14151a'), d.rectangle([60, 540, 440, 640], fill='#14151a')), '#f3f1ec'), .3), kind='V', fit=True)]
    T_ = Matrix.Translation(loc) @ (Matrix.Rotation(rot, 4, 'Z') if flat else Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(pi / 2, 4, 'X')) @ Matrix.Scale(s, 4)
    bpy.context.view_layer.update()
    for q in o: q.matrix_world = T_ @ q.matrix_world
    bpy.context.view_layer.update(); return o
def rackets(M, loc, rot, tone='#d8dbe0', face='#15171b', name='p'):
    """A padel bat: a thick round face with holes, a frame and a gripped handle, lying flat."""
    im = art('bat' + name, 512, 512, lambda i, d: [d.ellipse([256 + x * 44 - 11, 256 + y * 44 - 11, 256 + x * 44 + 11, 256 + y * 44 + 11], fill='#050506') for x in range(-3, 4) for y in range(-3, 4) if x * x + y * y < 12] + [d.arc([30, 30, 482, 482], 200, 340, fill=tone, width=26)], face)
    o = [lathe('bat', [(0, 0), (.112, 0), (.125, .006), (.128, .019), (.125, .032), (.112, .038), (0, .038)], (0, 0, 0), mat('batf' + name, tone, .3), 48), plane('batp', (.226, .226), (0, 0, .0385), picmat('bat' + name, im, .35), kind='V', fit=True)]
    bm = o[1].data; o.append(tube('neck', [(-.07, -.1, .019), (-.018, -.19, .019)], .012, MATS['batf' + name])); o.append(tube('neck', [(.07, -.1, .019), (.018, -.19, .019)], .012, MATS['batf' + name])); o.append(tube('grip', [(0, -.17, .019), (0, -.31, .019)], .0175, M['rubber'], 14)); o.append(cyl('butt', .02, .012, (0, -.318, .019), M['rubber'], 20, (pi / 2, 0, 0)))
    # the picture is square: trim it to the round of the bat
    b = bmesh.new(); b.from_mesh(bm); bmesh.ops.subdivide_edges(b, edges=b.edges[:], cuts=22, use_grid_fill=True)
    for v in b.verts:
        r = max(abs(v.co.x), abs(v.co.y)); d = v.co.length
        if d > 1e-6: v.co *= r / d
    uv = b.loops.layers.uv.active
    for f in b.faces:
        for l in f.loops: l[uv].uv = (l.vert.co.x / .226 + .5, l.vert.co.y / .226 + .5)
    b.to_mesh(bm); b.free(); move(o, loc, rot); return o
def ball(M, loc, r=.033, tone='#d3e03a'): return lathe('tball', [(r * sin(i * pi / 14), r - r * cos(i * pi / 14)) for i in range(15)], loc, mat('tball', tone, .95), 24)
def bottle(M, loc, tone='#d9e6ea', h=.24, r=.033, cap='#c7d93a'): return [lathe('bottle', [(0, 0), (r, 0), (r, h * .72), (r * .55, h * .86), (r * .5, h * .9), (0, h * .9)], loc, mat('bot' + tone, tone, .2), 28), cyl('cap', r * .58, h * .12, (loc[0], loc[1], loc[2] + h * .88), mat('cap' + cap, cap, .4), 24)]
