# The workshop for the 3D world: shapes, materials, lights, then baking (path-traced light, written into textures the page
# can draw instantly) and export. Each room is a file in rooms/ that calls these. Run through build.py.
import bpy, bmesh, math, json, os, random, ctypes, glob, sys, time
import numpy as np
from mathutils import Vector, Matrix, noise
from materials import M
HERE = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(HERE, '../../public'); OUT = os.path.join(PUB, 'world3d'); TEX = OUT + '/tex'; IMG = OUT + '/img'
pi, sin, cos, rad = math.pi, math.sin, math.cos, math.radians
R = random.Random(7)
class S: pass
st = S()
def reset(name):
    bpy.ops.wm.read_factory_settings(use_empty=True); st.name = name; st.meta = dict(anchors=[], cam={}, dyn={}); st.mats = {}; st.bmats = {}; st.lights = []; st.noshadow = set(); st.mode = 'map'; st.dyn = None; st.lmw = 1.0
    st.world = None; st.sky = ('#ffffff', 0); R.seed(7); bpy.context.scene.render.engine = 'CYCLES'
def col(h): c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]

# ---------- materials: the full one (for previews and reflections) and a matte twin the light is baked with
def _img(path, data=False):
    im = bpy.data.images.load(path, check_existing=True); im.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; return im
def spec(name):
    if name.startswith('img:'): return {'img': name[4:].split('@')[0], 'rough': .2 if '@gloss' in name else .55, **({'emit': '#ffffff', 'e': 1.6} if '@glow' in name else {}), **({'coat': 1} if '@gloss' in name else {})}
    return M[name]
def mat(name):
    if name in st.mats: return st.mats[name]
    p = spec(name)
    for twin in (0, 1):
        m = bpy.data.materials.new(name if not twin else '~' + name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links; N = nt.nodes.new
        out = N('ShaderNodeOutputMaterial'); c = col(p.get('color', '#ffffff')); g = p.get('gain', 1); c = [x * g for x in c]; csock = None
        uv = N('ShaderNodeUVMap'); uv.uv_map = 'UV0'
        f = (TEX + '/' + p['tex'] + '.webp') if 'tex' in p else (IMG + '/' + p['img'] + '.webp') if 'img' in p else None
        if f:
            t = N('ShaderNodeTexImage'); t.image = _img(f); L.new(uv.outputs[0], t.inputs[0]); mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
            L.new(t.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*c, 1); csock = mx.outputs[2]
        e = p.get('e', 0)
        if twin:
            if 'glass' in p:
                b = N('ShaderNodeBsdfTransparent'); b.inputs[0].default_value = (*[1 - p['glass'] * (1 - x * .6) for x in c], 1); L.new(b.outputs[0], out.inputs[0])
            else:
                b = N('ShaderNodeBsdfDiffuse'); hs = N('ShaderNodeMix'); hs.data_type = 'RGBA'; hs.blend_type = 'MULTIPLY'; hs.inputs[0].default_value = 1; hs.inputs[7].default_value = (.92, .92, .92, 1)
                if csock: L.new(csock, hs.inputs[6])
                else: hs.inputs[6].default_value = (*[min(x, .9) for x in c], 1)
                L.new(hs.outputs[2], b.inputs[0]); last = b.outputs[0]
                if e:
                    em = N('ShaderNodeEmission'); em.name = 'EMIT'; em['e'] = e; em.inputs[1].default_value = e; ad = N('ShaderNodeAddShader'); L.new(last, ad.inputs[0]); L.new(em.outputs[0], ad.inputs[1]); last = ad.outputs[0]
                    if 'img' in p and csock: L.new(csock, em.inputs[0])
                    else: em.inputs[0].default_value = (*col(p['emit']), 1)
                L.new(last, out.inputs[0])
            bk = N('ShaderNodeTexImage'); bk.name = 'BAKE'; nt.nodes.active = bk; st.bmats[name] = m
        else:
            b = N('ShaderNodeBsdfPrincipled'); L.new(b.outputs[0], out.inputs[0]); I = b.inputs; I['Base Color'].default_value = (*c, 1); I['Roughness'].default_value = p.get('rough', .5); I['Metallic'].default_value = p.get('metal', 0); I['Coat Weight'].default_value = p.get('coat', 0); I['Coat Roughness'].default_value = .06; I['Sheen Weight'].default_value = p.get('sheen', 0) * .3
            if csock: L.new(csock, I['Base Color'])
            if 'tex' in p and os.path.exists(f"{TEX}/{p['tex']}_n.webp") and p.get('n'):
                t = N('ShaderNodeTexImage'); t.image = _img(f"{TEX}/{p['tex']}_n.webp", 1); L.new(uv.outputs[0], t.inputs[0]); nm = N('ShaderNodeNormalMap'); nm.uv_map = 'UV0'; nm.inputs[0].default_value = p['n']; L.new(t.outputs[0], nm.inputs[1]); L.new(nm.outputs[0], I['Normal'])
            if 'tex' in p and os.path.exists(f"{TEX}/{p['tex']}_r.webp") and not p.get('flat'):
                t = N('ShaderNodeTexImage'); t.image = _img(f"{TEX}/{p['tex']}_r.webp", 1); L.new(uv.outputs[0], t.inputs[0]); s = N('ShaderNodeSeparateColor'); L.new(t.outputs[0], s.inputs[0]); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(s.outputs[1], mu.inputs[0]); mu.inputs[1].default_value = p.get('rough', 1); L.new(mu.outputs[0], I['Roughness'])
            if 'glass' in p:
                tr = N('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (*[1 - p['glass'] * (1 - x * .6) for x in c], 1); gl = N('ShaderNodeBsdfGlossy'); gl.inputs[1].default_value = p['rough']; mxs = N('ShaderNodeMixShader'); mxs.inputs[0].default_value = .05; L.new(tr.outputs[0], mxs.inputs[1]); L.new(gl.outputs[0], mxs.inputs[2]); L.new(mxs.outputs[0], out.inputs[0])
            if e:
                I['Emission Strength'].default_value = e; I['Emission Color'].default_value = (*col(p['emit']), 1); b.name = 'EMIT'; b['e'] = e
                if 'img' in p: L.new(csock, I['Emission Color'])
            m.use_backface_culling = False; st.mats[name] = m
    return st.mats[name]

# ---------- objects. Every shape ends in put(): it takes a mesh, gives it a material, metres-true texture coordinates and a place
def put(bm_or_me, material, loc=(0, 0, 0), rot=(0, 0, 0), grain='z', name='o', uv='box', smooth=40, scale=None, mode=None, lmw=None, flip=False):
    if isinstance(bm_or_me, bmesh.types.BMesh):
        me = bpy.data.meshes.new(name); bm_or_me.normal_update(); bm_or_me.to_mesh(me); bm_or_me.free()
    else: me = bm_or_me
    if flip: me.flip_normals()
    o = bpy.data.objects.new(name, me); o['flip'] = int(flip); bpy.context.scene.collection.objects.link(o); m = mat(material); me.materials.clear(); me.materials.append(m)
    if scale: me.transform(Matrix.Diagonal((*scale, 1)) if hasattr(scale, '__len__') else Matrix.Scale(scale, 4))
    if uv == 'box': boxuv(me, spec(material).get('s', 1), grain, (R.random() * 7, R.random() * 7))
    elif uv is None and 'UV0' not in me.uv_layers and me.uv_layers: me.uv_layers[0].name = 'UV0'
    if smooth is not None:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=rad(smooth))
    o.location = loc; o.rotation_euler = rot; o['mat'] = material; o['mode'] = mode or ('none' if ('glass' in spec(material)) else st.mode); o['lmw'] = lmw or st.lmw
    if st.dyn: o['dyn'] = st.dyn[0]
    return o
def boxuv(me, s, grain='z', off=(0, 0)):
    lay = me.uv_layers.get('UV0') or me.uv_layers.new(name='UV0'); n = len(me.loops); co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); vi = np.empty(n, int); me.loops.foreach_get('vertex_index', vi)
    pn = np.empty(len(me.polygons) * 3); me.polygons.foreach_get('normal', pn); pn = np.abs(pn.reshape(-1, 3)); lt = np.empty(len(me.polygons), int); me.polygons.foreach_get('loop_total', lt); ax = np.repeat(pn.argmax(1), lt)
    g = 'xyz'.index(grain); v = np.where(ax == g, (g + 2) % 3, g); u = 3 - ax - v; P = co[vi]; i = np.arange(n); uv = np.stack([P[i, u] / s + off[0] + ax * .37, P[i, v] / s + off[1]], 1); lay.data.foreach_set('uv', uv.ravel())
class dyn:  # everything made inside `with dyn('bag', pivot):` stays separate, so the page can move it
    def __init__(s, name, pivot=(0, 0, 0)): s.a = (name, tuple(pivot))
    def __enter__(s): st.old = st.dyn, st.mode; st.dyn = s.a; st.mode = 'vert'; st.meta['dyn'][s.a[0]] = s.a[1]
    def __exit__(s, *a): st.dyn, st.mode = st.old
class light_by:  # 'vert': light kept per corner (small, busy or leafy things) · 'map': in the room's light texture · 'none'
    def __init__(s, mode, w=None): s.m, s.w = mode, w
    def __enter__(s): s.o = st.mode, st.lmw; st.mode = s.m if not st.dyn else st.mode; st.lmw = s.w or st.lmw
    def __exit__(s, *a): st.mode, st.lmw = s.o
def box(size, loc, m, bev=.004, seg=2, rot=(0, 0, 0), grain='z', **k):  # loc is the middle
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    b = min(bev, min(size) * .49)
    if b > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, profile=.5, affect='EDGES')
    return put(bm, m, loc, rot, grain, **k)
def slab(x0, x1, y0, y1, z0, z1, m, bev=.004, *a, **k): return box((x1 - x0, y1 - y0, z1 - z0), ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m, bev, *a, **k)
def plane(w, h, loc, m, rot=(0, 0, 0), uv='box', cut=0, grain='y', **k):  # faces up until turned
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=cut + 1, y_segments=cut + 1, size=.5, calc_uvs=True); bmesh.ops.scale(bm, vec=(w, h, 1), verts=bm.verts)
    if uv is None:
        l = bm.loops.layers.uv.verify()
        for f in bm.faces:
            for q in f.loops: q[l].uv = (q.vert.co.x / w + .5, q.vert.co.y / h + .5)
    return put(bm, m, loc, rot, grain, uv=uv, **k)
def pic(name, w, h, loc, rot=(pi / 2, 0, 0), **k): return plane(w, h, loc, 'img:' + name, rot, uv=None, **k)  # a picture standing up, facing -y
def cyl(r, h, loc, m, r2=None, seg=32, rot=(0, 0, 0), bev=.003, **k):  # loc is the middle
    r2 = r if r2 is None else r2; b = min(bev, h * .3, max(r, r2) * .3); return lathe([(0, -h / 2), (r - b, -h / 2), (r, -h / 2 + b), (r2, h / 2 - b), (r2 - b, h / 2), (0, h / 2)], loc, m, seg, rot, **k)
def ball(r, loc, m, seg=32, scale=None, **k):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r); return put(bm, m, loc, scale=scale, smooth=180, **k)
def lathe(pts, loc, m, seg=48, rot=(0, 0, 0), smooth=35, fn=None, **k):  # a profile (radius, height) spun round z. fn(angle, i) can push the radius about
    vs, fs, rings = [], [], []
    for i, (r, z) in enumerate(pts):
        if r < 1e-5: rings.append([len(vs)]); vs.append((0, 0, z))
        else: rings.append(list(range(len(vs), len(vs) + seg))); vs += [((r * (fn(2 * pi * j / seg, i) if fn else 1)) * cos(2 * pi * j / seg), (r * (fn(2 * pi * j / seg, i) if fn else 1)) * sin(2 * pi * j / seg), z) for j in range(seg)]
    for a, b in zip(rings, rings[1:]):
        for j in range(seg):
            q = [a[j % len(a)], a[(j + 1) % len(a)], b[(j + 1) % len(b)], b[j % len(b)]]; q = list(dict.fromkeys(q))
            if len(q) > 2: fs.append(q)
    me = bpy.data.meshes.new('lathe'); me.from_pydata(vs, [], fs); me.update(); return put(me, m, loc, rot, smooth=smooth, **k)
def spline(pts, n=8, closed=False):  # a smooth line through points
    P = [Vector(p) for p in pts]; out = []; c = len(P); rng = range(c if closed else c - 1)
    for i in rng:
        a, b, d, e = (P[(i - 1) % c] if closed or i else P[0] * 2 - P[1]), P[i], P[(i + 1) % c], (P[(i + 2) % c] if closed or i + 2 < c else P[-1] * 2 - P[-2])
        for k in range(n): t = k / n; out.append(.5 * ((2 * b) + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3))
    if not closed: out.append(P[-1])
    return out
def tube(pts, r, m, seg=10, closed=False, loc=(0, 0, 0), rot=(0, 0, 0), caps=True, flat=None, **k):  # a pipe along points. r: number or function of 0..1. flat: squash (a strap)
    P = [Vector(p) for p in pts]; n = len(P); vs, fs = [], []; up = None
    for i, p in enumerate(P):
        t = ((P[(i + 1) % n] if closed or i < n - 1 else p) - (P[i - 1] if closed or i else p)).normalized()
        if up is None: up = Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((1, 0, 0))
        s = t.cross(up); s = s.normalized() if s.length > 1e-6 else Vector((1, 0, 0)); up = s.cross(t).normalized(); q = r(i / (n - 1)) if callable(r) else r
        for j in range(seg): a = 2 * pi * (j + .5 * (flat is not None)) / seg; vs.append(p + s * cos(a) * q + up * sin(a) * q * (flat or 1))
    for i in range(n if closed else n - 1):
        for j in range(seg): a, b = i * seg, ((i + 1) % n) * seg; fs.append([a + j, a + (j + 1) % seg, b + (j + 1) % seg, b + j])
    if caps and not closed: fs += [list(range(seg))[::-1], list(range((n - 1) * seg, n * seg))]
    me = bpy.data.meshes.new('tube'); me.from_pydata(vs, [], fs); me.update(); o = put(me, m, loc, rot, smooth=50, **k); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return o
def rod(a, b, r, m, seg=10, **k): return tube([a, b], r, m, seg, **k)
def prism(poly, h, loc, m, rot=(0, 0, 0), bev=.003, seg=2, uv='box', smooth=40, **k):  # a flat outline (x, y) raised by h
    bm = bmesh.new(); vs = [bm.verts.new((x, y, 0)) for x, y in poly]; f = bm.faces.new(vs); f.normal_update()
    if f.normal.z > 0: f.normal_flip()
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); up = [v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]; bmesh.ops.translate(bm, vec=(0, 0, h), verts=up); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bev: es = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6]; bmesh.ops.bevel(bm, geom=es, offset=min(bev, h * .45), segments=seg, profile=.5, affect='EDGES')
    return put(bm, m, loc, rot, uv=uv, smooth=smooth, **k)
def rrect(w, h, r, n=6): return [(sx * (w / 2 - r) + r * cos(a0 + pi / 2 * i / n), sy * (h / 2 - r) + r * sin(a0 + pi / 2 * i / n)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, pi / 2), (-1, -1, pi), (1, -1, 1.5 * pi)) for i in range(n + 1)]
def grid(nu, nv, fn, m, loc=(0, 0, 0), rot=(0, 0, 0), closeu=False, uv='box', **k):  # a sheet: fn(u, v) in 0..1 gives a point
    vs = [fn(i / (nu if closeu else nu - 1), j / (nv - 1)) for j in range(nv) for i in range(nu)]; fs = []
    for j in range(nv - 1):
        for i in range(nu if closeu else nu - 1): a = j * nu + i; b = j * nu + (i + 1) % nu; fs.append([a, b, b + nu, a + nu])
    me = bpy.data.meshes.new('grid'); me.from_pydata(vs, [], fs); me.update()
    if uv is None:
        l = me.uv_layers.new(name='UV0')
        for p in me.polygons:
            for li, (di, dj) in zip(p.loop_indices, ((0, 0), (1, 0), (1, 1), (0, 1))): c = p.index; i, j = c % (nu if closeu else nu - 1), c // (nu if closeu else nu - 1); l.data[li].uv = ((i + di) / (nu if closeu else nu - 1), (j + dj) / (nv - 1))
    return put(me, m, loc, rot, uv=uv, smooth=k.pop('smooth', 60), **k)
def thicken(o, t): md = o.modifiers.new('t', 'SOLIDIFY'); md.thickness = t; md.offset = 0; return applied(o)
def applied(o):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); o.modifiers.clear(); o.data = me; return o
def nz(p, f, seed=0): return noise.noise(Vector((p[0] * f + seed * 7.3, p[1] * f + seed * 3.1, p[2] * f - seed * 5.7)))
def soft(size, loc, m, rot=(0, 0, 0), r=.06, crown=.03, wr=.006, cuts=14, seed=None, piping=None, lean=0, **k):  # an upholstered block: rounded, crowned on top, faintly wrinkled
    w, d, h = size; seed = R.random() * 99 if seed is None else seed; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(r, min(size) * .45), segments=4, profile=.5, affect='EDGES')
    for ax in range(3):
        n = max(1, int(cuts * size[ax] / max(size))); lo = size[ax] / 2 - min(r, min(size) * .45)
        for i in range(1, n): q = -lo + 2 * lo * i / n; no = [0, 0, 0]; no[ax] = 1; co = [0, 0, 0]; co[ax] = q; bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
    bm.normal_update()
    for v in bm.verts:
        x, y, z = v.co.x / (w / 2), v.co.y / (d / 2), v.co.z / (h / 2); c = v.co.copy(); f = (1 - x ** 4) * (1 - y ** 4)
        v.co.z += crown * f * max(0, z); v.co += v.normal * (nz(c, 5 / max(.3, min(w, d)), seed) * wr * 1.6 + abs(nz(c, 13 / max(.3, min(w, d)), seed + 3)) * -wr)
        v.co.y += lean * (z + 1) * h / 2
    o = put(bm, m, loc, rot, smooth=60, **k)
    if piping: tube([(x, y, h / 2 - r * .55) for x, y in rrect(w + .004, d + .004, r)], .005, m, 6, True, loc, rot)
    return o
def pillow(w, h, t, loc, m, rot=(0, 0, 0), seed=None, n=22, **k):  # a scatter cushion, standing up, facing -y
    seed = R.random() * 99 if seed is None else seed; objs = []
    bm = bmesh.new(); rows = {}
    for side in (1, -1):
        for j in range(n + 1):
            for i in range(n + 1):
                u, v = i / n * 2 - 1, j / n * 2 - 1; ed = i in (0, n) or j in (0, n)
                if ed and side < 0: continue
                f = max(0, (1 - abs(u) ** 2.6)) ** .55 * max(0, (1 - abs(v) ** 2.6)) ** .55; pinch = 1 - .07 * (1 - abs(v) ** 2) * abs(u) ** 6; pv = 1 - .07 * (1 - abs(u) ** 2) * abs(v) ** 6
                p = Vector((u * w / 2 * pinch, 0, v * h / 2 * pv)); wrk = (abs(nz((u * 1.3, v * 1.3, side), 2.1, seed)) * .16 + nz((u, v, side), 1.1, seed + 4) * .22) * t * min(1, f * 1.8); p.y = -side * (t / 2 * f + wrk * .6) if not ed else nz((u, v, 0), 2, seed) * .006
                p.x += nz((u, v, 1), 1.2, seed) * .012; rows[(side, i, j)] = bm.verts.new(p)
    g = lambda s, i, j: rows.get((s, i, j)) or rows[(1, i, j)]
    for side in (1, -1):
        for j in range(n):
            for i in range(n): q = [g(side, i, j), g(side, i + 1, j), g(side, i + 1, j + 1), g(side, i, j + 1)]; bm.faces.new(q if side > 0 else q[::-1])
    o = put(bm, m, loc, rot, smooth=70, **k); return o
def drape(size, loc, over, m, rot=0, n=34, frames=55, thick=.008, seed=3, fringe=False, **k):  # a cloth dropped on things and left to settle
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=n, y_segments=max(6, int(n * size[1] / size[0])), size=.5); bmesh.ops.scale(bm, vec=(size[0], size[1], 1), verts=bm.verts)
    for v in bm.verts: v.co.z += nz(v.co, 3, seed) * .07 + nz(v.co, 7, seed) * .02
    o = put(bm, m, loc, (0, 0, rot), smooth=180, **k)
    # settling a cloth is slow, so the result is kept and only worked out again when the cloth or what it lies on changes
    import hashlib; key = hashlib.md5(repr((size, loc, rot, n, frames, seed, [(tuple(round(q, 3) for q in c.location), tuple(round(q, 3) for q in c.dimensions)) for c in over])).encode()).hexdigest()[:16]; kept = f'/tmp/w3_cloth_{key}.npy'
    def done():
        if thick: a = o.modifiers.new('t', 'SOLIDIFY'); a.thickness = thick; b = o.modifiers.new('s', 'SUBSURF'); b.levels = 1; applied(o)
        return o
    if os.path.exists(kept): o.data.vertices.foreach_set('co', np.load(kept)); o.data.update(); return done()
    for c in over: md = c.modifiers.new('col', 'COLLISION'); c.collision.thickness_outer = .012; c.collision.cloth_friction = 30
    md = o.modifiers.new('cloth', 'CLOTH'); s = md.settings; s.quality = 7; s.mass = .35; s.bending_stiffness = 1.2; s.tension_stiffness = s.compression_stiffness = 18; s.air_damping = 2; md.collision_settings.use_self_collision = True; md.collision_settings.distance_min = .01; md.collision_settings.self_distance_min = .008; md.point_cache.frame_start = 1; md.point_cache.frame_end = frames
    for f in range(1, frames + 1): bpy.context.scene.frame_set(f)
    applied(o); bpy.context.scene.frame_set(1)
    for c in over: c.modifiers.clear()
    a = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', a); np.save(kept, a); return done()
def load(file, loc, h, dynm=True, mode='none', rot=0):  # one of the models already on the site, h metres tall; drawn from its own file by the page. Here it only casts light and shade
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PUB}/models/{file}'); new = [o for o in bpy.data.objects if o not in before]; ms = [o for o in new if o.type == 'MESH']; bpy.context.view_layer.update()
    P = [o.matrix_world @ Vector(c) for o in ms for c in o.bound_box]; lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)]); k = h / (hi.z - lo.z); mid = (lo + hi) / 2
    T = Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(k, 4) @ Matrix.Translation((-mid.x, -mid.y, -lo.z))
    for o in ms: o.data = o.data.copy(); o.data.transform(T @ o.matrix_world); o.parent = None; o.matrix_world = Matrix.Identity(4); o['mode'] = 'extern'
    for o in new:
        if o.type != 'MESH': bpy.data.objects.remove(o)
    st.meta.setdefault('models', []).append(dict(file=file, at=list(loc), h=h, rot=rot)); return ms

# ---------- lights. group: 'day' (what comes from outside) or 'lamp' (everything switched on inside). sun=1 marks the sun itself
def _light(kind, group, loc, energy, color, name='l'):
    l = bpy.data.lights.new(name, kind); l.energy = energy; l.color = col(color); o = bpy.data.objects.new(name, l); o.location = loc; bpy.context.scene.collection.objects.link(o); st.lights.append((o, group, energy)); return o
def aim(o, at): o.rotation_euler = (Vector(at) - Vector(o.location)).to_track_quat('-Z', 'Y').to_euler(); return o
def area(loc, at, size, energy, color='#ffffff', group='lamp', spread=180): o = _light('AREA', group, loc, energy, color); o.data.shape = 'RECTANGLE'; o.data.size, o.data.size_y = size; o.data.spread = rad(spread); o.visible_camera = False; return aim(o, at)
def spot(loc, at, energy, angle=50, blend=.6, color='#ffd9ae', group='lamp', r=.05): o = _light('SPOT', group, loc, energy, color); o.data.spot_size = rad(angle); o.data.spot_blend = blend; o.data.shadow_soft_size = r; return aim(o, at)
def point(loc, energy, color='#ffd2a0', group='lamp', r=.05): o = _light('POINT', group, loc, energy, color); o.data.shadow_soft_size = r; return o
def sun(direction, energy, color='#fff0dc', angle=1.5): o = _light('SUN', 'sun', (0, 0, 10), energy, color); o.data.angle = rad(angle); o.rotation_euler = Vector(direction).to_track_quat('-Z', 'Y').to_euler(); st.meta['sun'] = dict(dir=list(Vector(direction).normalized()), e=energy, color=color); return o
def sky(top, bottom, strength):  # open air: a soft dome, brighter or warmer toward the horizon
    w = bpy.data.worlds.new('sky'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); N, L = nt.nodes.new, nt.links; tc = N('ShaderNodeTexCoord'); sx = N('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sx.inputs[0]); r = N('ShaderNodeValToRGB'); L.new(sx.outputs[2], r.inputs[0]); r.color_ramp.elements[0].color = (*col(bottom), 1); r.color_ramp.elements[1].color = (*col(top), 1); r.color_ramp.elements[1].position = .6
    b = N('ShaderNodeBackground'); b.name = 'SKY'; b['e'] = strength; b.inputs[1].default_value = strength; L.new(r.outputs[0], b.inputs[0]); o = N('ShaderNodeOutputWorld'); L.new(b.outputs[0], o.inputs[0]); st.world = b
def only(*groups):
    for o, g, e in st.lights: o.hide_render = g not in groups
    if st.world: st.world.inputs[1].default_value = st.world['e'] if 'day' in groups else 0
    for m in list(st.mats.values()) + list(st.bmats.values()):
        n = m.node_tree.nodes.get('EMIT')
        if n: lit = n['e'] if ('day' if 'skycard' in m.name else 'lamp') in groups else 0; s = n.inputs['Emission Strength'] if 'Emission Strength' in n.inputs else n.inputs[1]; s.default_value = lit

def outside(w, h, loc, rot, m='skycard'): o = plane(w, h, loc, m, rot, uv=None, smooth=None); o['mode'] = 'extern'; return o  # a bright card beyond a window: seen in reflections, never on the page

# ---------- what the page needs to know
def cam(eye, at, fov=42, az=(-40, 40), el=(6, 58), dist=(.35, 1.15), phone=None): st.meta['cam'] = dict(eye=list(eye), at=list(at), fov=fov, az=list(az), el=list(el), dist=list(dist), **({'phone': phone} if phone else {}))
def anchor(at, eye=None, look=None): st.meta['anchors'].append(dict(at=list(at), **({'eye': list(eye)} if eye else {}), **({'look': list(look)} if look else {})))
def meta(**k): st.meta.update(k)
def probe(at, lo, hi): st.meta['probe'] = dict(at=list(at), lo=list(lo), hi=list(hi))

# ---------- preview, bake, export
def _cam_obj():
    c = st.meta['cam']; d = bpy.data.cameras.new('c'); d.sensor_fit = 'VERTICAL'; d.angle_y = rad(c['fov']); d.clip_end = 5000; o = bpy.data.objects.new('c', d); bpy.context.scene.collection.objects.link(o); o.location = c['eye']; aim(o, c['at']); return o
def _render(o, w, h, samples, path, exr=False, exposure=0):
    s = bpy.context.scene; s.camera = o; s.render.resolution_x, s.render.resolution_y = w, h; s.render.resolution_percentage = 100; c = s.cycles; c.samples = samples; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.use_adaptive_sampling = True; c.max_bounces = 7; c.transparent_max_bounces = 24; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 6
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast' if not exr else 'None'; s.view_settings.exposure = exposure; s.render.image_settings.file_format = 'OPEN_EXR' if exr else 'JPEG'; s.render.filepath = path; bpy.ops.render.render(write_still=True)
def preview(path, w=1000, h=558, samples=24, groups=('day', 'sun', 'lamp'), eye=None, at=None, fov=None):
    old = dict(st.meta['cam']); st.meta['cam'].update({k: v for k, v in (('eye', eye), ('at', at), ('fov', fov)) if v}); only(*groups); o = _cam_obj(); st.meta['cam'] = old
    for x in bpy.data.objects:
        if x.type == 'MESH': x.visible_camera = x['mode'] != 'hide'
    _render(o, w, h, samples, path)

class OIDN:  # Intel's denoiser, the one inside Blender, run on the light textures
    def __init__(s):
        s.l = l = ctypes.CDLL(sorted(q for p in sys.path for q in glob.glob(p + '/bpy/lib/libOpenImageDenoise.so*'))[0]); v, c, z, i, f = ctypes.c_void_p, ctypes.c_char_p, ctypes.c_size_t, ctypes.c_int, ctypes.c_float
        for n, r, a in (('NewDevice', v, [i]), ('CommitDevice', None, [v]), ('NewFilter', v, [v, c]), ('SetSharedFilterImage', None, [v, c, v, i, z, z, z, z, z]), ('SetFilterBool', None, [v, c, ctypes.c_bool]), ('CommitFilter', None, [v]), ('ExecuteFilter', None, [v]), ('GetDeviceError', i, [v, ctypes.POINTER(c)])): q = getattr(l, 'oidn' + n); q.restype = r; q.argtypes = a
        s.d = l.oidnNewDevice(0); l.oidnCommitDevice(s.d)
    def __call__(s, a):
        a = np.ascontiguousarray(a, np.float32); o = np.zeros_like(a); h, w = a.shape[:2]; f = s.l.oidnNewFilter(s.d, b'RT'); s.l.oidnSetFilterBool(f, b'hdr', True); s.l.oidnSetSharedFilterImage(f, b'color', a.ctypes.data, 3, w, h, 0, 0, 0); s.l.oidnSetSharedFilterImage(f, b'output', o.ctypes.data, 3, w, h, 0, 0, 0); s.l.oidnCommitFilter(f); s.l.oidnExecuteFilter(f)
        e = ctypes.c_char_p(); 
        if s.l.oidnGetDeviceError(s.d, ctypes.byref(e)): print('OIDN', e.value); return a
        return o
def _sel(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    if objs: bpy.context.view_layer.objects.active = objs[0]
def merge(objs):  # one mesh from many. (Blender's own join takes minutes for a street.)
    M = [o.data for o in objs]; mats = {}; nv = ne = nl = np_ = 0; V, E, LV, LE, PS, MI = [], [], [], [], [], []; F = {}
    def rd(col, key, w, dt): a = np.empty(len(col) * w, dt); col.foreach_get(key, a); return a
    for m in M:
        V.append(rd(m.vertices, 'co', 3, np.float32)); E.append(rd(m.edges, 'vertices', 2, np.int32) + nv); LV.append(rd(m.loops, 'vertex_index', 1, np.int32) + nv); LE.append(rd(m.loops, 'edge_index', 1, np.int32) + ne); PS.append(rd(m.polygons, 'loop_start', 1, np.int32) + nl)
        ix = np.array([mats.setdefault(k.name, len(mats)) for k in m.materials] or [0], np.int32); MI.append(ix[np.minimum(rd(m.polygons, 'material_index', 1, np.int32), len(ix) - 1)]); nv += len(m.vertices); ne += len(m.edges); nl += len(m.loops); np_ += len(m.polygons)
    K = {'sharp_edge': ('BOOLEAN', 'EDGE', 'value', 1, bool), 'sharp_face': ('BOOLEAN', 'FACE', 'value', 1, bool), 'lmw': ('FLOAT', 'FACE', 'value', 1, np.float32), 'UV0': ('FLOAT2', 'CORNER', 'vector', 2, np.float32)}; size = {'EDGE': 'edges', 'FACE': 'polygons', 'CORNER': 'loops'}
    for m in M:
        for k, (t, d, f, w, dt) in K.items(): a = m.attributes.get(k); F.setdefault(k, []).append(rd(a.data, f, w, dt) if a else np.zeros(len(getattr(m, size[d])) * w, dt))
    r = bpy.data.meshes.new('all'); r.vertices.add(nv); r.edges.add(ne); r.loops.add(nl); r.polygons.add(np_); cat = np.concatenate
    r.vertices.foreach_set('co', cat(V)); r.edges.foreach_set('vertices', cat(E)); r.loops.foreach_set('vertex_index', cat(LV)); r.loops.foreach_set('edge_index', cat(LE)); r.polygons.foreach_set('loop_start', cat(PS)); [r.materials.append(bpy.data.materials[k]) for k in mats]; r.uv_layers.new(name='UV0')
    r.polygons.foreach_set('material_index', cat(MI))
    for k, (t, d, f, w, dt) in K.items(): (r.attributes.get(k) or r.attributes.new(k, t, d)).data.foreach_set(f, cat(F[k]))
    r.update(); r.validate(); o = bpy.data.objects.new('all', r); bpy.context.scene.collection.objects.link(o); bpy.data.batch_remove(objs); bpy.context.view_layer.update(); bpy.context.view_layer.objects.active = o; return o
def finish():  # shapes to their final form: joined by how they are lit, moving things about their pivots
    bpy.context.view_layer.update(); groups = {}
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and o['mode'] != 'extern']:
        o.data.transform(o.matrix_world); o.matrix_world = Matrix.Identity(4); a = o.data.attributes.new('lmw', 'FLOAT', 'FACE'); a.data.foreach_set('value', [o['lmw']] * len(o.data.polygons)); groups.setdefault((o.get('dyn', ''), o['mode']), []).append(o)
    st.join = {}
    for (d, mode), objs in groups.items():
        o = merge(objs); o.name = f'{d or "static"}|{mode}'; o['mode'] = mode; o['dyn'] = d
        md = o.modifiers.new('w', 'WEIGHTED_NORMAL'); md.keep_sharp = True; md.weight = 50; applied(o)
        if d: p = Vector(st.meta['dyn'][d]); o.data.transform(Matrix.Translation(-p)); o.location = p
        st.join[(d, mode)] = o
    bpy.context.view_layer.update()
def unwrap(size):
    o = st.join[('', 'map')]; me = o.data; lay = me.uv_layers.new(name='UV1'); me.uv_layers.active = lay; _sel([o]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=rad(60), island_margin=0, area_weight=0, correct_aspect=False, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    lay = me.uv_layers['UV1']; n = len(me.loops); uv = np.empty(n * 2); lay.data.foreach_get('uv', uv); w = np.empty(len(me.polygons)); me.attributes['lmw'].data.foreach_get('value', w); lt = np.empty(len(me.polygons), int); me.polygons.foreach_get('loop_total', lt); lay.data.foreach_set('uv', (uv.reshape(-1, 2) * np.repeat(w, lt)[:, None]).ravel())
    for margin in (2.2, 1.5, 1.0, .6):   # many small islands leave no room between them, so the gap shrinks until the page is well used
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, rotate_method='AXIS_ALIGNED', scale=True, margin_method='FRACTION', margin=margin / size, shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
        me.calc_loop_triangles(); nt = len(me.loop_triangles); tl = np.empty(nt * 3, int); me.loop_triangles.foreach_get('loops', tl); uv = np.empty(n * 2); me.uv_layers['UV1'].data.foreach_get('uv', uv); q = uv.reshape(-1, 2)[tl].reshape(-1, 3, 2); e, g = q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]; used = np.abs(e[:, 0] * g[:, 1] - e[:, 1] * g[:, 0]).sum() / 2
        print(f'  light map {used:.0%} used, gap {margin}', flush=True)
        if used > .3: break
def bake(size=2048, samples=192, layers=None, vsamples=None):
    s = bpy.context.scene; c = s.cycles; c.max_bounces = 8; c.diffuse_bounces = 8; c.transparent_max_bounces = 24; c.use_denoising = False; c.sample_clamp_indirect = 8; c.use_adaptive_sampling = False; s.render.bake.margin = 0; s.render.bake.use_clear = True; c.use_auto_tile = False
    layers = layers or [('day', [(('day', 'sun'), True)]), ('lamp', [(('lamp',), True)])]   # (name, [(light groups, count their direct light too)])
    for o in st.join.values(): o.data.materials.foreach_get if 0 else None; [o.data.materials.__setitem__(i, st.bmats[m.name]) for i, m in enumerate(o.data.materials)]; o.hide_render = o['mode'] == 'none' and False
    for k, m in st.bmats.items(): pass
    dn = OIDN(); lm = st.join.get(('', 'map')); vs = [o for o in st.join.values() if o['mode'] == 'vert']; st.maps = {}; mask = None
    for name, parts in layers:
        tot = None; vt = {o: None for o in vs}
        for groups, direct in parts:
            only(*groups); pf = {'DIRECT', 'INDIRECT'} if direct else {'INDIRECT'}
            if lm:
                im = bpy.data.images.new('b', size, size, alpha=True, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
                for m in st.bmats.values(): m.node_tree.nodes['BAKE'].image = im; m.node_tree.nodes.active = m.node_tree.nodes['BAKE']
                _sel([lm]); lm.data.uv_layers.active = lm.data.uv_layers['UV1']; c.samples = samples; t = time.time(); bpy.ops.object.bake(type='DIFFUSE', pass_filter=pf, margin=0, use_clear=True); a = np.empty(size * size * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(size, size, 4); mask = a[..., 3] > .5; bpy.data.images.remove(im)
                tot = a[..., :3] if tot is None else tot + a[..., :3]; print(f'  {name}{groups} map {time.time() - t:.0f}s mean {a[..., :3][mask].mean():.3f}', flush=True)
            if vs:
                t = time.time()
                for o in vs:
                    ca = o.data.color_attributes.get('BK') or o.data.color_attributes.new('BK', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = ca; o.data.attributes.active_color = ca
                _sel(vs); c.samples = vsamples or min(1024, samples * 5); bpy.ops.object.bake(type='DIFFUSE', pass_filter=pf, target='VERTEX_COLORS')
                for o in vs: a = np.empty(len(o.data.vertices) * 4, np.float32); o.data.color_attributes['BK'].data.foreach_get('color', a); a = a.reshape(-1, 4)[:, :3]; vt[o] = a if vt[o] is None else vt[o] + a
                print(f'  {name}{groups} corners {time.time() - t:.0f}s', flush=True)
        top = 1e-3
        if tot is not None:
            tot = fill(tot, mask, 10); tot = dn(np.nan_to_num(tot)); tot = fill(tot, mask, 10); lum = tot[mask].max(-1); top = max(top, float(np.percentile(lum, 99.7)))
        elif vs: top = max(top, float(np.percentile(np.concatenate(list(vt.values())), 99.5)))
        top = min(top, 12); st.meta.setdefault('light', {})[name] = round(top, 4); enc = lambda x: np.clip(np.sqrt(np.clip(x, 0, None) / top), 0, 1)
        if tot is not None: write(f'{OUT}/{st.name}.{name}.webp', enc(tot[::-1]), 90)
        for o in vs:
            a = o.data.attributes.new('_' + name.upper(), 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([enc(vt[o]), np.ones((len(vt[o]), 1))], 1).astype(np.float32).ravel())
    for o in vs: o.data.color_attributes.remove(o.data.color_attributes['BK'])
    for o in st.join.values(): [o.data.materials.__setitem__(i, st.mats[m.name[1:]]) for i, m in enumerate(o.data.materials) if m.name[0] == '~']
def fill(a, mask, n):  # carry colour out past the edge of every island, so nothing dark bleeds in
    a = a * mask[..., None]; m = mask.astype(np.float32)
    for _ in range(n):
        s = np.zeros_like(a); w = np.zeros_like(m)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): s += np.roll(a, (dy, dx), (0, 1)); w += np.roll(m, (dy, dx), (0, 1))
        hole = (m < .5) & (w > 0); a[hole] = s[hole] / w[hole][:, None]; m[hole] = 1
    g = a.copy(); mean = a[m > .5].mean(0) if (m > .5).any() else 0; g[m < .5] = mean; return g
def write(path, a, q):
    from PIL import Image; Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(path, quality=q, method=6)
def reflections(samples=40, w=768):  # what the room looks like all round, seen from its middle: every polished thing in it reflects this
    p = st.meta['probe']; d = bpy.data.cameras.new('p'); d.type = 'PANO'; (setattr(d, 'panorama_type', 'EQUIRECTANGULAR') if hasattr(d, 'panorama_type') else setattr(d.cycles, 'panorama_type', 'EQUIRECTANGULAR')); o = bpy.data.objects.new('p', d); bpy.context.scene.collection.objects.link(o); o.location = p['at']; o.rotation_euler = (pi / 2, 0, -pi / 2)
    for name, g in (('day', ('day', 'sun')), ('lamp', ('lamp',))):
        if name not in st.meta['light']: continue
        only(*g); f = f'/tmp/w3_{st.name}_{name}.exr'; _render(o, w, w // 2, samples, f, exr=True); i = bpy.data.images.load(f, check_existing=False); i.colorspace_settings.name = 'Non-Color'; a = np.empty(w * (w // 2) * 4, np.float32); i.pixels.foreach_get(a); a = a.reshape(w // 2, w, 4)[::-1, :, :3]; bpy.data.images.remove(i); top = float(np.clip(np.percentile(a.max(-1), 99.93), 1, 40)); st.meta['probe'][name] = round(top, 3); write(f'{OUT}/{st.name}.{name}.env.webp', np.sqrt(np.clip(a / top, 0, 1)), 88)
def export():
    os.makedirs(OUT, exist_ok=True); objs = []
    for (d, mode), o in st.join.items():
        o.name = f'{d or "static"}|{mode}'; me = o.data
        if 'lmw' in me.attributes: me.attributes.remove(me.attributes['lmw'])
        objs.append(o)
        for m in me.materials:
            m.node_tree.nodes.clear() if m else None
    _sel(objs); bpy.ops.export_scene.gltf(filepath=f'/tmp/w3_{st.name}.glb', export_format='GLB', use_selection=True, export_attributes=True, export_yup=True, export_animations=False, export_materials='EXPORT', export_tangents=False, export_texcoords=True, export_normals=True, export_extras=False)
    def yup(v): return [round(v[0], 4), round(v[2], 4), round(-v[1], 4)]
    m = st.meta; c = m['cam']; c['eye'], c['at'] = yup(c['eye']), yup(c['at']); m['dyn'] = {k: yup(v) for k, v in m['dyn'].items()}
    for a in m['anchors']:
        for k in a: a[k] = yup(a[k])
    for x in m.get('models', []): x['at'] = yup(x['at'])
    if 'sun' in m: m['sun']['dir'] = yup(m['sun']['dir'])
    p = m['probe']; a, b = yup(p['lo']), yup(p['hi']); p['at'] = yup(p['at']); p['lo'] = [min(q) for q in zip(a, b)]; p['hi'] = [max(q) for q in zip(a, b)]
    for k in ('points', 'walk'):
        if k in m: m[k] = {n: ([yup(q) for q in v] if hasattr(v[0], '__len__') else yup(v)) for n, v in m[k].items()} if k == 'points' else m[k]
    json.dump(m, open(f'{OUT}/{st.name}.json', 'w'), separators=(',', ':'))
