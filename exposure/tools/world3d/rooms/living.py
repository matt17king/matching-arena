from common import *
def build(M):
    W, D = 10, 9; X = W / 2
    shell(M, W, D, skip_r=[(-1.6, 0, .4, H)], doors=(0, 1))                    # the chimney breast fills the gap on the right wall
    fy = .6; bx = X - .38                                         # fireplace centre, and the face of the breast
    ob = box
    # chimney breast in book-matched marble, with a firebox cut into it
    for n, sz, lo in (('br', (.5, .5, .78), (bx + .25, fy - .8, .32)), ('br', (.5, .5, .78), (bx + .25, fy + .8, .32)), ('br', (.5, 2.1, .32), (bx + .25, fy, 0)), ('br', (.5, 2.1, H - 1.1), (bx + .25, fy, 1.1))): box(n, sz, lo, M['white'], .003)
    soot = mat('soot', '#0b0a09', .9)
    box('fb', (.03, 1.1, .82), (bx + .42, fy, .3), soot, 0); box('fb', (.4, 1.08, .03), (bx + .22, fy, .3), soot, 0); box('fb', (.4, .02, .8), (bx + .22, fy - .54, .3), soot, 0); box('fb', (.4, .02, .8), (bx + .22, fy + .54, .3), soot, 0); box('fb', (.4, 1.1, .02), (bx + .22, fy, 1.09), soot, 0)
    for y in (-.545, .545): box('ftr', (.03, .018, .8), (bx - .004, fy + y, .31), M['gold'], .002)
    for z in (.31, 1.09): box('ftr', (.03, 1.1, .018), (bx - .004, fy, z), M['gold'], .002)
    for i, (dx, dy, r) in enumerate(((.2, 0, .1), (.24, .06, 1.4))): bring('logs', width=.72, loc=(bx + dx, fy + dy, .33 + i * .09), rot=pi / 2 + r, maxf=5000)
    META['fires'].append([bx + .2, fy, .4, .85, .62]); point('fire', (bx + .12, fy, .55), 55, '#ff7a2a', .16); point('fire2', (bx - .05, fy, .5), 16, '#ff8a3a', .2)
    box('hearth', (.75, 2.5, .09), (bx - .12, fy, 0), M['black'], .004); solid(bx - .5, fy - 1.25, X, fy + 1.25)
    # the television
    box('tv', (.05, 1.86, 1.06), (bx - .045, fy, 1.5), M['blackp'], .006); p = plane('screen_tv', (1.82, 1.02), (bx - .0715, fy, 2.03), mat('screen', '#050506', .2), (pi / 2, 0, -pi / 2), kind='S', fit=True); META['screens'].append(dict(name='screen_tv', video='tv.mp4', poster='tv.jpg', label='the TV'))
    area('tvglow', (1.7, .9), (bx - .09, fy, 2.03), (0, pi / 2, 0), 7, '#9fc0ff')
    # shelves either side, each with a line of light beneath
    for sy, ys in ((-1.15, (.75, 1.35, 1.95)), (2.55, (.75, 1.35, 1.95, 2.55))):
        for z in ys:
            box('shelf', (.34, 1.35, .045), (X - .17, fy + sy - (0 if sy > 0 else .15), z), M['walnut_h'], .003, along='y'); box('sled', (.01, 1.25, .006), (X - .05, fy + sy - (0 if sy > 0 else .15), z - .007), M['led'], 0, kind='E'); area('sl', (.03, 1.2), (X - .06, fy + sy - (0 if sy > 0 else .15), z - .012), (0, 0, 0), 2.6)
    yL, yR = fy + 2.55, fy - 1.3; sx = X - .18
    bring('speaker', height=.42, loc=(sx, yL - .4, 1.396), rot=-pi / 2); bring('speaker', height=.42, loc=(sx, yR - .4, .796), rot=-pi / 2)
    books(M, (sx, yL + .2, 1.396), 3, .1, 2); bring('Camera_01', width=.17, loc=(sx, yR + .1, 1.396), rot=-pi / 2 + .4); bring('ceramic_vase_01', height=.34, loc=(sx, yL + .35, 1.996)); bring('ceramic_vase_03', height=.4, loc=(sx, yL + .1, 1.996)); sculpture(M, (sx, yL - .35, 2.596), .32, 'ceramic'); books(M, (sx, yL + .3, 2.596), 4, -.1, 9)
    books(M, (sx, yL - .3, .796), 5, 1.5, 5); bring('brass_vase_01', height=.3, loc=(sx, yL + .4, .796)); bring('horse_statue_01', height=.4, loc=(sx, yL - .3, 1.996), rot=-pi / 2)
    books(M, (sx - .02, yR - .42, 1.396), 7, 0, 3, w=.23, d=.17, stand=False); bring('brass_vase_03', height=.26, loc=(sx, yR + .42, 1.396)); bring('potted_plant_04', height=.26, loc=(sx, yR + .3, .796)); bring('vintage_radio_transceiver', width=.3, loc=(sx, yR - 2.6, -3)) if False else None
    P = os.environ['PHOTOS']
    frame(M, 'art1', .3, .4, (sx + .05, yR + .3, 1.996), -pi / 2 + .08, P + '/barcelona.jpg'); frame(M, 'art2', .26, .34, (sx + .02, yR - .1, 1.996), -pi / 2 - .1, P + '/goodwood.jpg'); bring('marble_bust_01', height=.4, loc=(sx, yR - .45, 1.996), rot=-pi / 2)
    # the speaker you press for music stands on the hearth side
    # rug, sofas, tables
    cx, cy = -.1, .55
    r = box('rug', (5.6, 5.0, .018), (cx - .15, cy, 0), mat('rug', tex='rug', rough=1, scale=2.0), .004); boxuv(r)
    move(sofa(M, 3.9, 3, arm=(1, 0), seed=1, pil=((-1.35, .62, 'linen', 16, 4), (-.85, .5, 'wool', 22, -6), (1.0, .6, 'linen', 15, 5))), (cx - 2.25, cy + .1, 0), -pi / 2)      # along the left, facing the fire
    move(sofa(M, 3.0, 2, arm=(0, 1), seed=2, pil=((.95, .6, 'linen', 17, -5), (.4, .48, 'wool', 24, 7))), (cx - .28, cy + 2.12, 0), pi)                                             # with its back to the glass
    move(sofa(M, 2.5, 2, arm=(1, 0), seed=3, pil=((-.8, .6, 'linen', 15, 4), (-.3, .5, 'wool', 25, -8))), (cx + .35, cy - 2.2, 0), 0)
    solid(cx - 2.8, cy - 1.95, cx - 1.7, cy + 2.7); solid(cx - 1.8, cy + 1.6, cx + 1.25, cy + 2.7); solid(cx - .95, cy - 2.75, cx + 1.65, cy - 1.7)
    hit = [o for o in bpy.data.objects if o.name.startswith(('sf_seat', 'sf_back', 'sf_base', 'sf_arm'))]
    drape('throw', (.85, 1.6), (cx + .95, cy + 1.95, .95), M['wool'], hit, 0.12)
    box('table', (1.5, 1.5, .34), (cx + .15, cy, .03), M['black'], .006); box('tbase', (1.36, 1.36, .03), (cx + .15, cy, 0), M['blackp'], 0); solid(cx - .6, cy - .75, cx + .9, cy + .75)
    tx, ty, tz = cx + .15, cy, .37
    # the match ball, in its case
    bx0, by0 = tx - .38, ty + .3; box('bplinth', (.4, .4, .05), (bx0, by0, tz), M['blackp'], .004, kind='V')
    for a in range(4): q = plane('case', (.38, .4), (bx0 + .19 * cos(a * pi / 2), by0 + .19 * sin(a * pi / 2), tz + .25), M['glass'], (pi / 2, 0, a * pi / 2 + pi / 2), kind='G')
    plane('case', (.38, .38), (bx0, by0, tz + .45), M['glass'], kind='G'); cyl('bring', .06, .03, (bx0, by0, tz + .05), M['gold'], 32)
    b = bring(os.environ['MODELS'] + '/trionda.glb', height=.22, loc=(bx0, by0, tz + .072)); recolor(b, rough=.38, metal=0); fullnormal(b); group([b], 'ball', (bx0, by0, tz + .182), kind='spin', speed=.35); spot('ballspot', (tx - .3, ty + .1, H - .2), (bx0, by0, tz + .1), 60, angle=16, blend=.5)
    z = books(M, (tx + .1, ty - .3, tz), 2, .35, 12, .27, .34); books(M, (tx + .38, ty + .3, tz), 3, -.4, 14, .26, .32); sculpture(M, (tx + .02, ty + .42, tz), .26, 'char'); bring('wooden_bowl_01', width=.3, loc=(tx + .5, ty - .25, tz), rot=1)
    lathe('tumbler', [(0, 0), (.036, 0), (.04, .004), (.042, .085), (.039, .085), (.036, .012), (0, .01)], (tx - .35, ty - .5, tz), M['glass'], 32, kind='G'); cyl('whisky', .036, .03, (tx - .35, ty - .5, tz + .011), mat('whisky', '#8a3d08', .05, alpha=.8), 28, kind='G')
    # the light: brass branches with a lit tip at each end
    rn = random.Random(4); lx, ly = cx + .15, cy; tube('stem', [(lx, ly, H - .16), (lx, ly, 2.3)], .008, M['bronze']); cyl('rose', .07, .03, (lx, ly, H - .19), M['bronze'])
    for i in range(9):
        a, t = i * 2.4, rn.uniform(-.55, .55); d = Vector((cos(a) * cos(t), sin(a) * cos(t), sin(t))); l = rn.uniform(.42, .72); c = Vector((lx, ly, 2.32 + rn.uniform(-.16, .3))); p, q = c - d * l * .6, c + d * l
        tube('branch', [p, q], .007, M['bronze'], 8)
        for e, s in ((p, -1), (q, 1)): tube('tip', [e, e + d * s * .07], .011, M['ledw'], 8, kind='E')
    point('chand', (lx, ly, 2.5), 45, '#ffd3a0', .45)
    # left wall: a long low sideboard, art, and a tree by the glass
    box('side', (.42, 2.6, .55), (-X + .24, .4, .12), M['walnut_h'], .004, along='y'); box('sidet', (.44, 2.64, .03), (-X + .24, .4, .67), M['black'], .003); solid(-X, -1, -X + .5, 1.8)
    for y in (-.86, -.0, .86): box('sgap', (.004, .006, .5), (-X + .451, .4 + y - .0, .14), M['blackp'], 0)
    bring('desk_lamp_arm_01', height=.01, loc=(0, 0, -5)) if False else None
    lathe('lampb', spline([(0, 0), (.11, 0), (.12, .02), (.06, .1), (.05, .2), (.02, .3), (.012, .34)], 5), (-X + .24, -.5, .7), M['char'], 40); lathe('lamps', [(.17, 0), (.2, 0), (.14, .26), (.13, .26)], (-X + .24, -.5, 1.0), mat('shade', '#e8d8bd', .9, emit='#ffcf96', power=1.6, two=True), 48); point('lamp', (-X + .26, -.5, 1.14), 22, '#ffc88c', .07)
    bring('ceramic_vase_02', height=.34, loc=(-X + .24, .7, .7)); books(M, (-X + .24, 1.3, .7), 3, .1, 21); frame(M, 'big', 1.5, 1.0, (-X + .02, .4, 1.35), pi / 2, P + '/super-bowl.jpg', mount=.09); spot('artsp', (-X + 1.2, .4, H - .2), (-X, .4, 1.8), 60, angle=50)
    box('pot', (.42, .42, .42), (-X + .6, 3.5, 0), M['char'], .03, 3, kind='V'); bring('tree_small_02', height=2.5, loc=(-X + .6, 3.5, .38), maxf=60000); solid(-X, 3.0, -X + 1, 4.4)
    bring('mid_century_lounge_chair', height=.98, loc=(-X + 1.5, -2.6, 0), rot=pi / 2 + .55); solid(-X + 1, -3, -X + 2, -2.1)
    downlights(M, [(-3, -2.8), (0, -3.2), (3, -2.8), (3.4, 3.2), (3.4, -1.0)])
    sky(elev=15, turn=-34, strength=6.5, sun=17, suncolor='#ffdcb4', hor='#ffdcc0', zen='#9dbbe2')
    anchor('The match ball', (bx0, by0, tz + .2), (cx + 1.25, cy - .95, 1.25)); anchor('Play music', (sx - .15, yL - .4, 1.62), (X - 1.9, yL - 1.5, 1.6)); anchor('On the coffee table', (tx + .1, ty - .3, tz + z + .03), (cx - 1.0, cy - 1.9, 1.4))
    META['hero'] = dict(eye=[-3.9, -3.7, 1.85], look=[1.6, 1.3, .95]); META['exposure'] = 1.22; META['probe'] = [cx + 1.1, cy - .6, 1.5]; META['mirror'] = .55
