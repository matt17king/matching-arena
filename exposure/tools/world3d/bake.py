# Works out the room's light once, properly, and stores it: flat things get a picture of the light on them, detailed things carry it
# on their points. Then writes the room as one file for the browser, with a note of where everything is.
import numpy as np, time
from kit import *
LM_MAX = 14.0; VL_MAX = 14.0
def bake_setup(sc, spp):
    cy = sc.cycles; cy.samples = spp; cy.use_adaptive_sampling = False; b = sc.render.bake; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; b.use_clear = True; b.margin = 8; b.margin_type = 'EXTEND'
def only(ob):
    for o in bpy.context.view_layer.objects: o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob
def surfaces(lm, uv, size):
    """A picture with a different colour for every separate patch of the light picture, so the denoiser never mixes two of them."""
    from PIL import Image, ImageDraw
    me = lm.data; n = len(me.loops); u = np.empty(n * 2, 'f4'); uv.data.foreach_get('uv', u); u = u.reshape(-1, 2); vi = np.empty(n, 'i4'); me.loops.foreach_get('vertex_index', vi); key = {}; par = list(range(len(me.polygons)))
    def top(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    P = [(p.loop_start, p.loop_total) for p in me.polygons]
    for i, (s, t) in enumerate(P):
        for l in range(s, s + t):
            k = (int(vi[l]), round(float(u[l, 0]) * 16384), round(float(u[l, 1]) * 16384)); j = key.setdefault(k, i)
            if j != i: par[top(i)] = top(j)
    r = np.random.default_rng(3); col = {}; im = Image.new('RGB', (size, size), (128, 128, 128)); d = ImageDraw.Draw(im); q = []
    for i, (s, t) in enumerate(P): c = col.setdefault(top(i), tuple(int(x) for x in r.integers(20, 250, 3))); q.append(([(float(a) * size - .5, float(b) * size - .5) for a, b in u[s:s + t]], c))
    for pts, c in q: d.line(pts + pts[:1], fill=c, width=7)
    for pts, c in q: d.polygon(pts, fill=c, outline=c)
    a = np.ones((size, size, 4), 'f4'); a[..., :3] = np.asarray(im, 'f4') / 255; print('patches', len(col)); return a
def denoise(px, w, h, guide=None):
    """Blender's own denoiser, run over the light picture."""
    sc = bpy.data.scenes.new('dn'); im = bpy.data.images.new('dn', w, h, float_buffer=True, alpha=True); im.pixels.foreach_set(px.ravel()); im.pack(); g = bpy.data.node_groups.new('dn', 'CompositorNodeTree'); sc.compositing_node_group = g; g.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    i, d, o = g.nodes.new('CompositorNodeImage'), g.nodes.new('CompositorNodeDenoise'), g.nodes.new('NodeGroupOutput'); i.image = im; g.links.new(i.outputs[0], d.inputs[0])
    if guide is not None: im2 = bpy.data.images.new('dn2', w, h, float_buffer=True, alpha=True); im2.colorspace_settings.name = 'Non-Color'; im2.pixels.foreach_set(guide.ravel()); im2.pack(); i2 = g.nodes.new('CompositorNodeImage'); i2.image = im2; g.links.new(i2.outputs[0], d.inputs['Albedo'])
    g.links.new(d.outputs[0], o.inputs[0])
    c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(c); sc.camera = c; sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.engine = 'BLENDER_WORKBENCH'; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'; sc.view_settings.view_transform = 'Raw'
    p = f"{os.environ['OUT']}/dn_{os.getpid()}.exr"; sc.render.filepath = p; bpy.ops.render.render(write_still=True, scene=sc.name); r = bpy.data.images.load(p); r.colorspace_settings.name = 'Non-Color'; out = np.empty(w * h * 4, 'f4'); r.pixels.foreach_get(out); os.remove(p); bpy.data.scenes.remove(sc); return out.reshape(h, w, 4)
def sliced(o, step):
    """Trims and rails are too thin for a picture of the light, so they carry it on points: cut along their length to have enough."""
    bm = bmesh.new(); bm.from_mesh(o.data); c = np.array([v.co for v in bm.verts]); lo, hi = c.min(0), c.max(0); ax = int(np.argmax(hi - lo)); n = Vector([float(k == ax) for k in range(3)])
    bmesh.ops.split_edges(bm, edges=[e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .55])
    for k in range(1, max(1, int((hi[ax] - lo[ax]) / step)) + 0): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=Vector(lo) + n * step * k, plane_no=n)
    bm.to_mesh(o.data); bm.free(); o['k'] = 'V'
def run(room, sc, T, args):
    size = int(args[0]) if args else 2048; spp = int(args[1]) if len(args) > 1 else 96; out = f"{os.environ['OUT']}/{room}"; os.makedirs(out, exist_ok=True)
    bpy.context.view_layer.update()
    for o in list(sc.objects):
        if o.type == 'MESH' and not o.get('move'):
            d = sorted(o.dimensions, reverse=True)
            if o.name.startswith(('roofp', 'dado', 'band')): sliced(o, .1)
            elif o.get('k') == 'L' and d[1] < .14 and d[0] > .2: sliced(o, max(.12, d[0] / 40))
    kinds = {}
    for o in list(sc.objects):
        if o.type == 'MESH': kinds.setdefault('M' if o.get('move') else o.get('k', 'V'), []).append(o)
    for o in kinds.get('L', []) + kinds.get('V', []):                              # one set of coordinates for the materials
        if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
        o.data.uv_layers[0].name = 'UVMap'
    lm = join(kinds['L'], 'flat'); props = join(kinds['V'], 'props'); movers = kinds.get('M', []); T('joined')
    # ---- flat things
    uv = lm.data.uv_layers.new(name='Light'); lm.data.uv_layers.active = uv; only(lm); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=radians(60), island_margin=.0, area_weight=0, scale_to_bounds=False)
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, rotate_method='AXIS_ALIGNED', margin_method='FRACTION', margin=6 / size, shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT'); T('unwrapped')
    im = bpy.data.images.new('lm', size, size, float_buffer=True, alpha=True); im.colorspace_settings.name = 'Non-Color'
    for m in lm.data.materials: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; n.name = 'BAKE'; m.node_tree.nodes.active = n; n.select = True
    # only the light on a surface matters here, so every surface is baked as if it were matte
    keep = {}
    for m in bpy.data.materials:
        b = m.node_tree and next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if b and not m.get('glass') and b.inputs['Metallic'].default_value > .3 and not b.inputs['Metallic'].is_linked: keep[m.name] = b.inputs['Metallic'].default_value; b.inputs['Metallic'].default_value = .3
    bake_setup(sc, spp); uv_i = lm.data.uv_layers['Light']; uv_i.active = True; only(lm); bpy.ops.object.bake(type='DIFFUSE', target='IMAGE_TEXTURES', use_clear=True, margin=8, uv_layer='Light'); T('light picture baked')
    px = np.empty(size * size * 4, 'f4'); im.pixels.foreach_get(px); px = px.reshape(size, size, 4); px[..., 3] = 1; px = np.nan_to_num(px); np.save(out + '/lm_raw.npy', px[..., :3].astype('f2')); px = denoise(px, size, size, surfaces(lm, lm.data.uv_layers['Light'], size)); T('cleaned')
    c = np.clip(px[..., :3] / LM_MAX, 0, 1) ** (1 / 3); c = c + (np.random.default_rng(1).random(c.shape) - .5) / 255
    from PIL import Image
    Image.fromarray((np.clip(c[::-1], 0, 1) * 255 + .5).astype('uint8')).save(out + '/light.png'); print('LIGHT mean %.3f p99 %.2f max %.1f' % (px[..., :3].mean(), np.percentile(px[..., :3], 99), px[..., :3].max()))
    # ---- detailed things. A leaf is a see-through sheet and its corners are the see-through part, so for this it is made evenly thin instead
    thin, thinc = {}, {}
    for m in bpy.data.materials:
        b = m.node_tree and m.node_tree.nodes.get('Principled BSDF')
        if b and b.inputs['Alpha'].is_linked: thin[m.name] = b.inputs['Alpha'].links[0].from_socket; m.node_tree.links.remove(b.inputs['Alpha'].links[0]); b.inputs['Alpha'].default_value = .5; pic = b.inputs['Base Color'].links; thinc[m.name] = pic[0].from_socket if pic else None; [m.node_tree.links.remove(q) for q in list(pic)]; b.inputs['Base Color'].default_value = (.22, .28, .13, 1)   # and one plain colour: the picture is black at its empty corners, and no light can be read off black
    for o in [props] + movers:
        thinv = set(); me = o.data; leafp = [q for q in me.polygons if 'leaf' in o.data.materials[q.material_index].name]; own = None
        if leafp:   # leaves are drawn as one soft crown, but the light must land on each as it really lies
            own = np.empty(len(me.loops) * 3, 'f4'); me.corner_normals.foreach_get('vector', own); own = own.reshape(-1, 3); flat_ = own.copy()
            for q in leafp: flat_[q.loop_start:q.loop_start + q.loop_total] = q.normal
            me.normals_split_custom_set(flat_.tolist())
        for a in list(o.data.color_attributes): o.data.color_attributes.remove(a)
        a = o.data.color_attributes.new('bk', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = a; only(o); sc.cycles.samples = int(spp * 3)
        bpy.ops.object.bake(type='DIFFUSE', target='VERTEX_COLORS', use_clear=True); n = len(o.data.vertices); v = np.empty(n * 4, 'f4'); o.data.color_attributes['bk'].data.foreach_get('color', v); v = np.nan_to_num(v.reshape(n, 4)[:, :3])
        for q in o.data.polygons:
            if o.data.materials[q.material_index].name in thin: thinv.update(q.vertices)
        if thinv: v[list(thinv)] *= 2
        if leafp:
            from mathutils.kdtree import KDTree
            me.normals_split_custom_set(own.tolist()); ids = np.array(sorted({i for q in leafp for i in q.vertices})); kd = KDTree(len(ids)); [kd.insert(me.vertices[int(i)].co, k) for k, i in enumerate(ids)]; kd.balance(); lv = v[ids].copy()
            for k, i in enumerate(ids): v[i] = lv[k] * .35 + lv[[h[1] for h in kd.find_n(me.vertices[int(i)].co, 14)]].mean(0) * .65
        e = np.empty(len(o.data.edges) * 2, 'i4'); o.data.edges.foreach_get('vertices', e); e = e.reshape(-1, 2)
        lum = v.mean(1); ok = (lum > 1e-4).astype('f4')[:, None]                      # points buried inside something else take their neighbours' light
        for k in range(4):
            s = np.zeros_like(v); w = np.zeros((n, 1), 'f4'); np.add.at(s, e[:, 0], v[e[:, 1]] * ok[e[:, 1]]); np.add.at(s, e[:, 1], v[e[:, 0]] * ok[e[:, 0]]); np.add.at(w, e[:, 0], ok[e[:, 1]]); np.add.at(w, e[:, 1], ok[e[:, 0]])
            f = (ok[:, 0] == 0) & (w[:, 0] > 0); v[f] = s[f] / w[f]; ok[f] = 1
        bad = np.nonzero(ok[:, 0] == 0)[0]                                            # a sheet whose every corner is tucked behind a frame: take the light from the nearest thing that has some
        if len(bad) and len(bad) < n:
            from mathutils.kdtree import KDTree
            good = np.nonzero(ok[:, 0])[0]; kd = KDTree(len(good)); [kd.insert(o.data.vertices[int(i)].co, k) for k, i in enumerate(good)]; kd.balance(); print('dark points', len(bad), 'of', n)
            for i in bad: v[i] = np.mean([v[good[h[1]]] / (1 + 40 * h[2]) for h in kd.find_n(o.data.vertices[int(i)].co, 4)], 0)
        from mathutils.kdtree import KDTree                                           # a lone bright point is a stray, not light
        L_ = v.mean(1); kd = KDTree(n); [kd.insert(q.co, k) for k, q in enumerate(me.vertices)]; kd.balance(); sp = v.copy(); cnt = 0
        for i in np.nonzero(L_ > .03)[0]:
            q = [h[1] for h in kd.find_n(me.vertices[int(i)].co, 18)]; md = np.median(L_[q])
            if L_[i] > 2.5 * md and (L_[q] > 1.6 * md).sum() < 7: sp[i] = np.median(v[q], 0); cnt += 1
        v = sp; print('strays', cnt, 'of', n)
        nm = np.empty(n * 3, 'f4'); o.data.vertices.foreach_get('normal', nm); nm = nm.reshape(n, 3); wt = np.clip((nm[e[:, 0]] * nm[e[:, 1]]).sum(1), 0, 1)[:, None] ** 6      # and the speckle is smoothed out, but never across a crease
        for k in range(7):
            lg = np.log(v.mean(1) + .02); ww = wt * np.exp(-((lg[e[:, 0]] - lg[e[:, 1]]) / (1.1 if k < 3 else .5)) ** 2)[:, None]; s = v * .5; w = np.full((n, 1), .5, 'f4'); np.add.at(s, e[:, 0], v[e[:, 1]] * ww); np.add.at(s, e[:, 1], v[e[:, 0]] * ww); np.add.at(w, e[:, 0], ww); np.add.at(w, e[:, 1], ww); v = s / w
        roof = sorted({i for q in me.polygons if o.data.materials[q.material_index].name == 'headliner' for i in q.vertices})
        if roof:   # the jet's ceiling is many panels but one soft wash of light: blend it across the joints
            from mathutils.kdtree import KDTree
            kd = KDTree(len(roof)); [kd.insert(me.vertices[i].co, k) for k, i in enumerate(roof)]; kd.balance(); rv = v[roof].copy(); near = [[h[1] for h in kd.find_n(me.vertices[i].co, 60)] for i in roof]
            for _ in range(2): rv = np.array([np.median(rv[q], 0) * .5 + rv[q].mean(0) * .5 for q in near])
            v[roof] = rv
        o.data.color_attributes.remove(o.data.color_attributes['bk']); q = o.data.attributes.new('_LIGHT', 'FLOAT_VECTOR', 'POINT'); q.data.foreach_set('vector', (np.clip(v / VL_MAX, 0, 1) ** (1 / 3)).astype('f4').ravel())
    T('points baked')
    for n, k in thin.items(): t = bpy.data.materials[n].node_tree; t.links.new(k, t.nodes['Principled BSDF'].inputs['Alpha']); thinc.get(n) and t.links.new(thinc[n], t.nodes['Principled BSDF'].inputs['Base Color'])
    for n, v in keep.items(): bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = v
    for m in bpy.data.materials:
        if m.node_tree and 'BAKE' in m.node_tree.nodes: m.node_tree.nodes.remove(m.node_tree.nodes['BAKE'])
    g = [join(kinds[k], n) for k, n in (('G', 'glass'), ('E', 'glow')) if kinds.get(k)]; ex = [lm, props] + movers + g + kinds.get('S', [])
    for o in bpy.context.view_layer.objects: o.select_set(o in ex)
    lm.data.uv_layers['UVMap'].active_render = True; lm.data.uv_layers.active_index = 0
    bpy.ops.export_scene.gltf(filepath=out + '/room.glb', use_selection=True, export_attributes=True, export_yup=True, export_apply=False, export_animations=False, export_image_format='AUTO', export_cameras=False, export_lights=False, export_materials='EXPORT', export_tangents=False, export_vertex_color='NONE'); T('written')
    META['range'] = [LM_MAX, VL_MAX]; json.dump(dict(META), open(out + '/room.json', 'w')); T('done')
