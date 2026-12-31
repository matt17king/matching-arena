# The modelling kit for the virtual world: everything the rooms are built from. Units are metres; Z is up; +Y looks out to London.
# Big flat things (walls, floors, tables) get a baked light picture. Everything curved or detailed carries its light on its points.
import bpy, bmesh, math, os, sys, random, json
from mathutils import Vector, Matrix, noise as mnoise
from math import pi, sin, cos, radians

S = os.environ['W3']           # the folder of source models and textures (not in the repo)
LAMPS = 5.5
MATS = {}; META = {}; LIB = {}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); LIB.clear(); META.clear()
    META.update(anchors={}, solids=[], lights=[], anim=[], fires=[], screens=[])
    if not bpy.context.scene.world: bpy.context.scene.world = bpy.data.worlds.new('w')

# ---------- materials
def rgb(h):
    if not isinstance(h, str): return tuple(h)
    h = h.lstrip('#'); return tuple(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (0, 2, 4))
def img(path, data=False):
    im = bpy.data.images.load(path, check_existing=True)
    if data: im.colorspace_settings.name = 'Non-Color'
    return im
def mat(name, color='#ffffff', rough=.5, metal=0, tex=None, nor=None, rtex=None, emit=None, power=1, alpha=1, coat=0, sheen=0, image=None, nstr=1.0, scale=1.0, two=False, ior=1.5):
    """tex: a name in the texture folder; scale: metres that one tile of it covers."""
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); MATS[name] = m; m['scale'] = scale; m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb(color), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['IOR'].default_value = ior
    def t(path, data):
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = img(path, data); return n
    p = image or (f'{S}/tx/{tex}_d.jpg' if tex else None)
    if p: nt.links.new(t(p, False).outputs[0], b.inputs['Base Color'])
    if tex and nor is not False and os.path.exists(f'{S}/tx/{nor or tex}_n.jpg'):
        n = nt.nodes.new('ShaderNodeNormalMap'); n.inputs[0].default_value = nstr; nt.links.new(t(f'{S}/tx/{nor or tex}_n.jpg', True).outputs[0], n.inputs[1]); nt.links.new(n.outputs[0], b.inputs['Normal'])
    if rtex:
        sep = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(t(f'{S}/tx/{rtex}_r.jpg', True).outputs[0], sep.inputs[0]); nt.links.new(sep.outputs[1], b.inputs['Roughness'])
    if emit: b.inputs['Emission Color'].default_value = (*rgb(emit), 1); b.inputs['Emission Strength'].default_value = power
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08
    if sheen: b.inputs['Sheen Weight'].default_value = sheen
    if alpha < 1: b.inputs['Alpha'].default_value = alpha; m['glass'] = 1; m.surface_render_method = 'BLENDED'
    m.use_backface_culling = not two and alpha == 1
    return m
def std():
    """The palette every room shares."""
    return dict(
        walnut=mat('walnut', tex='walnut', rough=.42, scale=1.6, rtex='walnut'), walnut_h=mat('walnut_h', tex='walnut_warm', rough=.4, scale=1.4, rtex='walnut_warm'), walnut_d=mat('walnut_deep', tex='walnut_deep', rough=.42, scale=1.6, rtex='walnut'),
        oak=mat('floor_oak', tex='floor_oak', rough=.32, scale=2.4), floord=mat('floor_dark', tex='floor_dark', rough=.28, scale=2.4), white=mat('marble_white', tex='marble_white', rough=.12, scale=2.4), black=mat('marble_black', tex='marble_black', rough=.1, scale=1.7),
        leather=mat('leather_dark', tex='leather_dark', rough=.42, scale=.6), tan=mat('leather_tan', tex='leather_tan', rough=.45, scale=.6), cream=mat('leather_cream', tex='leather_cream', rough=.45, scale=.6),
        linen=mat('linen_grey', tex='linen_grey', rough=.95, scale=.5), linenc=mat('linen_cream', tex='linen_cream', rough=.95, scale=.5), navy=mat('linen_navy', tex='linen_navy', rough=.95, scale=.5), wool=mat('wool', tex='wool', rough=1, scale=.5),
        gold=mat('brass', '#c9a066', .26, 1), bronze=mat('bronze', '#8d6a48', .34, 1), steel=mat('steel', '#c4c4c6', .22, 1), chrome=mat('chrome', '#e8e8ea', .06, 1), iron=mat('iron', '#17181a', .42, .6), blackp=mat('black_paint', '#0c0d0f', .35), matte=mat('matte_black', '#0a0a0b', .7),
        paper=mat('paper', '#ece8df', .85), ceramic=mat('ceramic', '#d9d3c8', .55), char=mat('ceramic_dark', '#1b1a1a', .5), rubber=mat('rubber', tex='rubber', rough=.85, scale=1.0), plaster=mat('plaster', '#cfc6b8', .92), ceil=mat('ceiling', '#d8d0c4', .95),
        glass=mat('glass', '#dfe9ee', .02, 0, alpha=.08, two=True), smoke=mat('glass_smoke', '#101214', .05, 0, alpha=.45, two=True), led=mat('led', '#000000', 1, emit='#ffc98a', power=9), ledw=mat('led_white', '#000000', 1, emit='#fff1dc', power=7))

# ---------- adding things
def put(ob, m=None, kind='V', parent=None):
    if m is not None and ob.type == 'MESH':
        ob.data.materials.clear(); ob.data.materials.append(m)
    ob['k'] = kind; bpy.context.scene.collection.objects.link(ob) if ob.name not in bpy.context.scene.collection.objects else None
    return ob
def obj(name, bm, m, kind='V', smooth=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); put(ob, m, kind)
    if smooth:
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=radians(38))
    return ob
def boxuv(ob, scale=None, along=None):
    """Lay the material over the object at its real size. along: the axis the grain runs on ('x','y','z')."""
    me = ob.data; sc = scale or (me.materials[0].get('scale', 1) if me.materials else 1); uv = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap'); mw = ob.matrix_world; off = random.Random(ob.name).random() * 7
    R = mw.to_3x3().normalized()
    for p in me.polygons:
        n = R @ p.normal; a = max(range(3), key=lambda i: abs(n[i]) + (.0001 if i == 2 else 0))
        for li in p.loop_indices:
            c = mw @ me.vertices[me.loops[li].vertex_index].co
            u, v = ((c.y, c.z), (c.x, c.z), (c.x, c.y))[a]
            if along == 'x' and a != 0: u, v = v, u
            if along == 'y' and a != 1: u, v = (v, u) if a == 0 else (u, v)
            uv.data[li].uv = (u / sc + off, v / sc + off * .37)
    return ob
def box(name, size, loc, m, bevel=.004, seg=2, rot=(0, 0, 0), along=None, kind='L', scale=None, uv=True):
    """loc is the middle of the underside."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, size[2] / 2), verts=bm.verts)
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, min(size) * .45), segments=seg, affect='EDGES', profile=.5, clamp_overlap=True)
    ob = obj(name, bm, m, kind); ob.location = loc; ob.rotation_euler = rot; bpy.context.view_layer.update()
    if uv: boxuv(ob, scale, along)
    return ob
def plane(name, size, loc, m, rot=(0, 0, 0), kind='L', cuts=0, fit=False):
    """A flat sheet facing +Z before rotation. fit: the picture fills it once."""
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=cuts + 1, y_segments=cuts + 1, size=.5); bmesh.ops.scale(bm, vec=(size[0], size[1], 1), verts=bm.verts); ob = obj(name, bm, m, kind, False); ob.location = loc; ob.rotation_euler = rot; bpy.context.view_layer.update()
    if fit:
        uv = ob.data.uv_layers.new(name='UVMap')
        for l in ob.data.loops: c = ob.data.vertices[l.vertex_index].co; uv.data[l.index].uv = (c.x / size[0] + .5, c.y / size[1] + .5)
    else: boxuv(ob)
    return ob
def cyl(name, r, h, loc, m, seg=40, rot=(0, 0, 0), r2=None, bevel=.003, kind='V'):
    r2 = r if r2 is None else r2; b = min(bevel, r * .4, h * .4)
    return lathe(name, [(0, 0), (max(r - b, .0001), 0), (r, b), (r2, h - b), (max(r2 - b, .0001), h), (0, h)], loc, m, seg, rot, kind=kind)
def lathe(name, prof, loc, m, seg=48, rot=(0, 0, 0), smoothprof=0, kind='V'):
    """Turn a profile [(radius, height)] round the upright axis."""
    if smoothprof: prof = spline(prof, smoothprof)
    bm = bmesh.new(); rings = []
    for r, z in prof:
        rings.append([bm.verts.new((0, 0, z))] if r < 1e-5 else [bm.verts.new((r * cos(2 * pi * i / seg), r * sin(2 * pi * i / seg), z)) for i in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg; f = [a[i % len(a)], a[j % len(a)], b[j % len(b)], b[i % len(b)]]; f = list(dict.fromkeys(f))
            if len(f) > 2:
                try: bm.faces.new(f)
                except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); ob = obj(name, bm, m, kind); ob.location = loc; ob.rotation_euler = rot; bpy.context.view_layer.update(); boxuv(ob); return ob
def spline(pts, n):
    out = []; P = [Vector((*p, 0)[:3]) for p in pts]
    for i in range(len(P) - 1):
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for k in range(n): t = k / n; out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(P[-1]); return [tuple(p) if len(pts[0]) == 3 else (p.x, p.y) for p in out]
def tube(name, pts, r, m, seg=10, smooth=0, closed=False, kind='V'):
    if smooth: pts = spline([tuple(p) for p in pts], smooth)
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for q, p in zip(sp.points, pts): q.co = (*p, 1)
    sp.use_cyclic_u = closed; cu.bevel_depth = r; cu.bevel_resolution = max(1, seg // 4); cu.use_fill_caps = True
    ob = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(ob); return mesh(ob, m, kind)
def mesh(ob, m=None, kind='V'):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); n = bpy.data.objects.new(ob.name, me); n.matrix_world = ob.matrix_world.copy(); bpy.data.objects.remove(ob)
    put(n, m, kind)
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=radians(38)); bpy.context.view_layer.update()
    if m: boxuv(n)
    return n
def text(name, s, size, loc, m, rot=(pi / 2, 0, 0), depth=.002, font=None, align='CENTER'):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = s; cu.size = size; cu.extrude = depth; cu.align_x = align; cu.align_y = 'CENTER'
    if font: cu.font = bpy.data.fonts.load(font, check_existing=True)
    ob = bpy.data.objects.new(name, cu); ob.location = loc; ob.rotation_euler = rot; bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.update(); return mesh(ob, m)

# ---------- soft things
def cushion(name, size, loc, m, rot=(0, 0, 0), puff=.25, r=.045, wrinkle=.004, seams=True, n=22, seed=0):
    """An upholstered block: a rounded box that swells in the middle, with a piped seam and a little life in the surface."""
    w, d, h = size; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=n, use_grid_fill=True)
    for v in bm.verts:
        c = v.co * 2; p = Vector((c.x * w / 2, c.y * d / 2, c.z * h / 2)); q = Vector((max(-w / 2 + r, min(w / 2 - r, p.x)), max(-d / 2 + r, min(d / 2 - r, p.y)), max(-h / 2 + r, min(h / 2 - r, p.z)))); dd = p - q
        if dd.length > 1e-6: p = q + dd.normalized() * r
        e = (1 - c.x ** 4) * (1 - c.y ** 4); p.z += (1 if c.z > 0 else -.35) * abs(c.z) * puff * h * .3 * e; side = (1 - c.z ** 2)
        p.x += math.copysign(1, c.x) * abs(c.x) ** 6 * .012 * side; p.y += math.copysign(1, c.y) * abs(c.y) ** 6 * .012 * side
        s = Vector((p.x * 5 + seed * 3.1, p.y * 5, p.z * 5 + seed)); p += c.normalized() * (mnoise.noise(s) * wrinkle * 2 + (abs(mnoise.noise(s * 2.3)) - .3) * wrinkle)
        v.co = p + Vector((0, 0, h / 2))
    ob = obj(name, bm, m); ob.location = loc; ob.rotation_euler = rot; bpy.context.view_layer.update(); boxuv(ob)
    if seams:
        for z in (h - .008,):
            a, b = w / 2 - .004, d / 2 - .004; k = r; P = []
            for cx, cy, st in ((a - k, b - k, 0), (-a + k, b - k, pi / 2), (-a + k, -b + k, pi), (a - k, -b + k, 3 * pi / 2)): P += [(cx + k * cos(st + t * pi / 12), cy + k * sin(st + t * pi / 12), z - r * .55) for t in range(7)]
            s = tube(name + '_pipe', P, .0045, m, 6, closed=True); s.location = loc; s.rotation_euler = rot; bpy.context.view_layer.update(); ob = join([ob, s], name)
    return ob
def pillow(name, w, h, loc, m, rot=(0, 0, 0), fat=.16, seed=0):
    """A scatter cushion: pinched corners, full middle, creases running in from the seams."""
    n = 34; bm = bmesh.new(); g = {}
    for s in (1, -1):
        for i in range(n + 1):
            for j in range(n + 1):
                u, v = i / n * 2 - 1, j / n * 2 - 1; edge = i in (0, n) or j in (0, n)
                if edge and (0, i, j) in g: g[(s, i, j)] = g[(0, i, j)]; continue
                t = max(0, (1 - u ** 2) * (1 - v ** 2)) ** .42; pin = 1 - .09 * (1 - abs(u * v) ** 1.0) * (abs(u) ** 6 + abs(v) ** 6) ; a = math.atan2(v, u)
                cr = (sin(a * 9 + seed) * .5 + mnoise.noise(Vector((u * 2.4 + seed, v * 2.4, s)))) * .014 * (max(abs(u), abs(v)) ** 2) * (0 if edge else 1)
                x = bm.verts.new((u * w / 2 * pin, v * h / 2 * pin, s * (fat / 2 * t + cr + mnoise.noise(Vector((u * 1.3, v * 1.3 + seed, s * 2))) * .012 * t))); g[(s, i, j)] = x
                if edge: g[(0, i, j)] = x
        for i in range(n):
            for j in range(n):
                q = [g[(s, i, j)], g[(s, i + 1, j)], g[(s, i + 1, j + 1)], g[(s, i, j + 1)]]; bm.faces.new(q if s > 0 else q[::-1])
    ob = obj(name, bm, m); ob.data.set_sharp_from_angle(angle=pi); ob.location = loc; ob.rotation_euler = rot; bpy.context.view_layer.update(); boxuv(ob); return ob
def drape(name, size, loc, m, hits, rot=0, n=70, frames=42, seed=1, thick=.006):
    """A cloth dropped onto the things under it, and left to fall. Real folds."""
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=n, y_segments=int(n * size[1] / size[0]), size=.5); bmesh.ops.scale(bm, vec=(size[0], size[1], 1), verts=bm.verts); rn = random.Random(seed)
    for v in bm.verts: v.co.z += mnoise.noise(v.co * 4 + Vector((seed, 0, 0))) * .03; v.co.x *= 1 - .22 * abs(sin(v.co.y * 9 + seed)) * .5
    ob = obj(name, bm, m); ob.location = loc; ob.rotation_euler = (0, 0, rot); tmp = []
    for h in hits: h.modifiers.new('hit', 'COLLISION'); h.collision.thickness_outer = .008; h.collision.cloth_friction = 25; tmp.append(h)
    c = ob.modifiers.new('cloth', 'CLOTH'); c.settings.quality = 6; c.settings.mass = .25; c.settings.bending_stiffness = .35; c.settings.tension_stiffness = 12; c.collision_settings.use_self_collision = True; c.collision_settings.self_distance_min = .006; c.collision_settings.distance_min = .008
    sc = bpy.context.scene; c.point_cache.frame_end = frames
    for f in range(1, frames + 1): sc.frame_set(f)
    if thick: s = ob.modifiers.new('thick', 'SOLIDIFY'); s.thickness = thick
    out = mesh(ob, m); sc.frame_set(1)
    for h in tmp: h.modifiers.remove(h.modifiers['hit'])
    out.data.set_sharp_from_angle(angle=pi); return out

# ---------- things from the library
def bring(key, height=None, width=None, loc=(0, 0, 0), rot=0, keep=1.0, m=None, tilt=(0, 0, 0), only=None, name=None, tex=None, maxf=6000):
    """A model from the library, sized, stood on `loc`, and joined into one. keep: the share of its faces to keep. tilt: turned before it is stood up."""
    k = (key, only, tilt, maxf, keep)
    cf = f"{S}/cache/{''.join(c if c.isalnum() else '_' for c in str(k))[-90:]}.blend"
    if k not in LIB and os.path.exists(cf):
        with bpy.data.libraries.load(cf) as (a, b): b.meshes = a.meshes[:1]
        LIB[k] = b.meshes[0]
    if k not in LIB:
        before = set(bpy.data.objects); p = f'{S}/obj/{key}.glb'; p = p if os.path.exists(p) else f'{S}/ph/{key}/{key}.gltf'; p = p if os.path.exists(p) else os.path.join(S, key)
        bpy.ops.import_scene.gltf(filepath=p); new = [o for o in bpy.data.objects if o not in before]; ms = [o for o in new if o.type == 'MESH' and (not only or any(s in o.name for s in only))]; bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get(); parts = []
        for o in ms:
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); me.transform(o.matrix_world)
            if o.matrix_world.determinant() < 0: me.flip_normals()
            while len(me.uv_layers) > 1: me.uv_layers.remove(me.uv_layers[-1])
            if me.uv_layers: me.uv_layers[0].name = 'UVMap'
            for a in list(me.color_attributes): me.color_attributes.remove(a)
            parts.append(bpy.data.objects.new(key, me)); bpy.context.scene.collection.objects.link(parts[-1])
        for o in new: bpy.data.objects.remove(o)
        ob = join(parts, key); 
        if any(tilt): ob.data.transform(Matrix.Rotation(tilt[2], 4, 'Z') @ Matrix.Rotation(tilt[1], 4, 'Y') @ Matrix.Rotation(tilt[0], 4, 'X'))
        f = len(ob.data.polygons); kp = min(keep, (maxf / f) if maxf else 1)
        if kp < .98:
            bm = bmesh.new(); bm.from_mesh(ob.data); d = max((v.co.length for v in bm.verts), default=1); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=d * 1e-5); bm.to_mesh(ob.data); bm.free(); f2 = len(ob.data.polygons); kp = min(1, kp * f / max(f2, 1))
            d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = kp; dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); ob.modifiers.clear(); ob.data = me
        vs = [v.co for v in ob.data.vertices]; lo = Vector([min(v[i] for v in vs) for i in range(3)]); hi = Vector([max(v[i] for v in vs) for i in range(3)])
        ob.data.transform(Matrix.Translation(-Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z)))); ob.data['dim'] = list(hi - lo); bpy.context.scene.collection.objects.unlink(ob); LIB[k] = ob.data; print('  lib', key, f, '->', len(ob.data.polygons), [round(x, 3) for x in hi - lo], flush=True)
        bpy.data.objects.remove(ob); os.makedirs(f'{S}/cache', exist_ok=True); bpy.data.libraries.write(cf, {LIB[k]}, fake_user=True, compress=True)
    src = LIB[k]; dim = src['dim']; s = height / dim[2] if height else width / max(dim[0], dim[1]) if width else 1
    ob = bpy.data.objects.new(name or key, src.copy()); put(ob); ob.data.transform(Matrix.Scale(s, 4)); ob.location = loc; ob.rotation_euler = rot if isinstance(rot, tuple) else (0, 0, rot); bpy.context.view_layer.update()
    if m: ob.data.materials.clear(); ob.data.materials.append(m); [setattr(p, 'material_index', 0) for p in ob.data.polygons]; boxuv(ob)
    return ob
def recolor(ob, color=None, rough=None, metal=None, match=None, plain=False, name=None):
    """Give one placed model its own colours without touching the others."""
    for i, m in enumerate(ob.data.materials):
        if m is None or (match and match.lower() not in m.name.lower()): continue
        key = f'{name or ob.name}|{m.name}|{color}'; c = bpy.data.materials.get(key[:60])
        if not c:
            c = m.copy(); c.name = key[:60]; b = next(n for n in c.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
            if color:
                i_ = b.inputs['Base Color']
                if i_.is_linked and not plain:
                    l = i_.links[0]; mx = c.node_tree.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; c.node_tree.links.new(l.from_socket, mx.inputs[6]); mx.inputs[7].default_value = (*rgb(color), 1); c.node_tree.links.new(mx.outputs[2], i_)
                else:
                    for l in list(i_.links): c.node_tree.links.remove(l)
                    i_.default_value = (*rgb(color), 1)
            for nm, v in (('Roughness', rough), ('Metallic', metal)):
                if v is not None:
                    for l in list(b.inputs[nm].links): c.node_tree.links.remove(l)
                    b.inputs[nm].default_value = v
        ob.data.materials[i] = c
    return ob
def fullnormal(ob):
    """Some models leave out the third part of the bump picture, which turns every surface inside out. Work it out from the other two."""
    import numpy as np
    for m in ob.data.materials:
        for n in m.node_tree.nodes:
            if n.type == 'NORMAL_MAP' and n.inputs['Color'].is_linked:
                t = n.inputs['Color'].links[0].from_node; im = getattr(t, 'image', None)
                if not im or im.get('full'): continue
                a = np.empty(im.size[0] * im.size[1] * 4, 'f4'); im.pixels.foreach_get(a); a = a.reshape(-1, 4)
                if a[:, 2].mean() < .2: q = a[:, :2] * 2 - 1; a[:, 2] = np.sqrt(np.clip(1 - (q ** 2).sum(1), 0, 1)) * .5 + .5; im.pixels.foreach_set(a.ravel()); im.update(); im.pack()
                im['full'] = 1
    return ob
def join(obs, name=None):
    obs = [o for o in obs if o]; 
    if len(obs) > 1:
        with bpy.context.temp_override(active_object=obs[0], selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
    if name: obs[0].name = name
    return obs[0]
def group(obs, name, origin=(0, 0, 0), **anim):
    """Things that move together in the browser. origin: the point they turn about."""
    ob = join(obs, name); bpy.context.view_layer.update(); mw = ob.matrix_world.copy(); ob.data.transform(Matrix.Translation(-Vector(origin)) @ mw); ob.matrix_world = Matrix.Translation(origin); ob['k'] = 'V'; ob['move'] = 1; META['anim'].append(dict(name=name, **anim)); bpy.context.view_layer.update(); return ob
def move(obs, loc=(0, 0, 0), rot=0):
    M = Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, 'Z'); bpy.context.view_layer.update()
    for o in (obs if isinstance(obs, (list, tuple)) else [obs]): o.matrix_world = M @ o.matrix_world
    bpy.context.view_layer.update(); return obs

# ---------- what the browser needs to know
def anchor(label, p, frm=None): META['anchors'][label] = dict(p=list(p), **({'from': list(frm)} if frm else {}))
def solid(x0, y0, x1, y1): META['solids'].append([min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)])

# ---------- light
def area(name, size, loc, rot, watts, color='#ffd2a0', shape='RECTANGLE', spread=pi):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = watts * LAMPS; l.color = rgb(color); l.shape = shape; l.size, l.size_y = size; l.spread = spread; o = bpy.data.objects.new(name, l); o.location = loc; o.rotation_euler = rot; bpy.context.scene.collection.objects.link(o); return o
def spot(name, loc, to, watts, color='#ffdcb4', angle=50, blend=.7, r=.03):
    l = bpy.data.lights.new(name, 'SPOT'); l.energy = watts * LAMPS; l.color = rgb(color); l.spot_size = radians(angle); l.spot_blend = blend; l.shadow_soft_size = r; o = bpy.data.objects.new(name, l); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def point(name, loc, watts, color='#ffc78a', r=.05):
    l = bpy.data.lights.new(name, 'POINT'); l.energy = watts * LAMPS; l.color = rgb(color); l.shadow_soft_size = r; o = bpy.data.objects.new(name, l); o.location = loc; bpy.context.scene.collection.objects.link(o); return o
def sky(elev=6, turn=60, strength=.25, sun=2.2, suncolor='#ffb070', soft=1.2, zen='#5f7fb4', hor='#ffb98a', ground='#4a4038'):
    """The sky as light: a gradient from the horizon up, and a sun. turn: degrees clockwise from straight ahead (+Y)."""
    w = bpy.context.scene.world; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new
    tc, sp, rp, bg, o = N('ShaderNodeTexCoord'), N('ShaderNodeSeparateXYZ'), N('ShaderNodeValToRGB'), N('ShaderNodeBackground'), N('ShaderNodeOutputWorld'); mr = N('ShaderNodeMapRange'); mr.inputs[1].default_value = -1
    L(tc.outputs['Generated'], sp.inputs[0]); L(sp.outputs[2], mr.inputs[0]); L(mr.outputs[0], rp.inputs[0]); e = rp.color_ramp.elements; e[0].position = .47; e[0].color = (*rgb(ground), 1); e[1].position = .5; e[1].color = (*rgb(hor), 1); z = e.new(.72); z.color = (*rgb(zen), 1)
    L(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength; L(bg.outputs[0], o.inputs[0]); META['sky'] = dict(elev=elev, turn=turn, zen=zen, hor=hor, sun=suncolor)
    if sun:
        l = bpy.data.lights.new('sun', 'SUN'); l.energy = sun; l.color = rgb(suncolor); l.angle = radians(soft); s = bpy.data.objects.new('sun', l); a, t = radians(elev), radians(turn); d = Vector((sin(t) * cos(a), cos(t) * cos(a), sin(a))); s.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(s)
    return w
def portal(w, h, loc, rot=(-pi / 2, 0, 0)):
    o = area('portal', (w, h), loc, rot, 0); o.data.cycles.is_portal = True; return o
