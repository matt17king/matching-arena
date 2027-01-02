# Builds one room. python build.py <room> preview|bake   (W3, PHOTOS and MODELS name the source folders; OUT the result)
import sys, os, time; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import importlib, kit; from kit import *
room, mode = sys.argv[1], sys.argv[2]; t0 = time.time(); T = lambda s: print(f'[{time.time() - t0:.0f}s] {s}', flush=True)
if '--quiet' in sys.argv: pass
reset(); M = std(); importlib.import_module('rooms.' + room).build(M); sc = bpy.context.scene; T(f'built {len(sc.objects)} things, {sum(len(o.data.polygons) for o in sc.objects if o.type == "MESH")} faces')
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; sc.render.threads_mode = 'AUTO'; cy.max_bounces = 7; cy.diffuse_bounces = 6; cy.glossy_bounces = 3; cy.transparent_max_bounces = 12; cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 6
for o in sc.objects:                                   # glass lets the light through
    if o.get('k') == 'G': o.visible_shadow = False; o.visible_diffuse = False
if mode == 'preview':
    h = META['hero']; cams = [(h['eye'], h['look'])] + [(v['from'], v['p']) for v in META['anchors'].values() if 'from' in v]; pick = [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '0').split(',')]; w = int(sys.argv[4]) if len(sys.argv) > 4 else 960
    c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); sc.camera = co; c.angle = radians(META['hero'].get('fov', 74)); c.clip_start = .03; sc.render.resolution_x = w; sc.render.resolution_y = int(w * .56); cy.samples = 48; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.render.image_settings.file_format = 'JPEG'
    for i in pick:
        e, l = cams[i]; co.location = e; co.rotation_euler = (Vector(l) - Vector(e)).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = f"{os.environ['OUT']}/pv_{room}_{i}.jpg"; bpy.ops.render.render(write_still=True); T(f'view {i}')
else:
    import bake; bake.run(room, sc, T, sys.argv[3:] )
