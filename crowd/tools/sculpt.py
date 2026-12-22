"""Sculpts the crowd. Each person is a solid shape made of cloth, skin, hair and rubber, turned into a mesh.
Run: pip install numpy scikit-image fast-simplification && python tools/sculpt.py
Writes src/sculpt-near.js and src/sculpt-mid.js. Metres, y up, facing +z. Joints: shoulder 1.385, elbow 1.13, hip .86, knee .47."""
import sys, base64, json, numpy as np
from concurrent.futures import ProcessPoolExecutor
from skimage.measure import marching_cubes
import fast_simplification as fs
SKIN, HAIR, TOP, LEGS, SHOE, SOLE, TRIM, HAT = range(8)
A = np.array
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)
def cut(a, b, k=.006): return smax(a, -b, k)
def st(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def cone(p, a, b, r1, r2, sq=1.):
    a, b = A(a, float), A(b, float); q = p - a; d = b - a; t = np.clip(q @ d / (d @ d), 0, 1); o = q - t[:, None] * d; o[:, 2] /= sq
    return (np.linalg.norm(o, axis=1) - (r1 + (r2 - r1) * t)) * min(1, sq ** .5)
def ell(p, c, r): q = p - A(c); r = A(r, float); k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def box(p, c, h, r): q = np.abs(p - A(c)) - A(h) + r; return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
def ring(p, c, R, r, tilt=0, sz=1., sy=1.):
    q = p - A(c); s, k = np.sin(tilt), np.cos(tilt); y, z = k * q[:, 1] - s * q[:, 2], s * q[:, 1] + k * q[:, 2]; return np.hypot(np.hypot(q[:, 0], z / sz) - R, y / sy) - r
def stack(p, rows, sq=.72):
    """A lofted body: rows of (y, half width). Depth is the width times sq."""
    y, w = A([r[0] for r in rows]), A([r[1] for r in rows]); s = A([r[2] if len(r) > 2 else sq for r in rows]); R = np.interp(p[:, 1], y, w); S = np.interp(p[:, 1], y, s)
    e = 2.35; d = (np.abs(p[:, 0] / R) ** e + np.abs(p[:, 2] / (R * S)) ** e) ** (1 / e); return smax((d - 1) * R * np.sqrt(S), np.maximum(y[0] - p[:, 1], p[:, 1] - y[-1]), .025)
def m(p): q = p.copy(); q[:, 0] = np.abs(q[:, 0]); return q
OUT = .34   # arms are sculpted held away from the body, so sleeves never fuse to it. The page swings them back in.
def ma(p): q = m(p); x, y = q[:, 0] - .178, q[:, 1] - 1.385; c, s = np.cos(OUT), np.sin(OUT); q[:, 0] = .178 + c * x + s * y; q[:, 1] = 1.385 + c * y - s * x; return q
def folds(p, f=26, seed=0.): x, y, z = p.T; return np.sin(f * (y + .45 * np.sin(5 * x + seed) + .3 * z) + 3 * np.sin(4.1 * z + 7 * x + seed)) * .5 + np.sin(f * .57 * (y * .8 - .9 * x + .5 * z) + seed * 2.3) * .5
SH, EL, WR = (.17, 1.358, 0), (.247, 1.13, -.008), (.283, .885, .022)
HI, KN, AN = (.082, .86, 0), (.094, .47, .012), (.1, .1, -.012)
def crumple(p, amt, f=26, seed=0.):
    q = m(p); elbow = np.exp(-((p[:, 1] - 1.13) / .1) ** 2) * st(.17, .22, q[:, 0]); waist = np.exp(-((p[:, 1] - .98) / .11) ** 2) * (1 - st(.17, .22, q[:, 0])); pit = np.exp(-((p[:, 1] - 1.28) / .1) ** 2 - ((q[:, 0] - .16) / .08) ** 2)
    return folds(p, f, seed) * amt * (.22 + elbow + waist * .8 + pit * .9)
def arm(p, r, k=.02): q = ma(p); return smin(cone(q, SH, EL, r[0], r[1]), cone(q, EL, WR, r[1], r[2]), k)
def leg(p, r, k=.02): q = m(p); return smin(cone(q, HI, KN, r[0], r[1]), cone(q, KN, AN, r[1], r[2]), k)
def top(p, rows, r, k=.05, sq=.72): t, a = stack(p, rows, sq), arm(p, r); kk = .012 + (k - .012) * st(1.2, 1.36, p[:, 1]); h = np.maximum(kk - np.abs(t - a), 0) / kk; return np.minimum(t, a) - h * h * kk * .25
def hands(p):
    q = ma(p); d = smin(cone(q, EL, (.284, .88, .022), .036, .024), ell(q, (.288, .828, .03), (.021, .043, .033)), .02)
    for i, z in enumerate((.052, .037, .022, .008)): d = smin(d, smin(cone(q, (.291, .802, z), (.29, .775 + abs(i - 1.3) * .004, z + .002), .0092, .0088), cone(q, (.29, .775 + abs(i - 1.3) * .004, z + .002), (.279, .748 + abs(i - 1.3) * .006, z + .004), .0088, .0074), .006), .006)
    return smin(d, smin(cone(q, (.28, .846, .052), (.27, .812, .07), .0115, .0098), cone(q, (.27, .812, .07), (.267, .788, .07), .0098, .008), .006), .012)
def neck(p): return cone(p, (0, 1.36, -.012), (0, 1.6, .004), .056, .048)
def shoes(p):
    q = m(p); c, s = np.cos(.13), np.sin(.13); x, z = q[:, 0] - .1, q[:, 2]; u = np.c_[c * x - s * z, q[:, 1], s * x + c * z]
    foot = lambda h, y0, g=0: smax(smin(np.hypot(u[:, 0] / 1., np.maximum(np.abs(u[:, 2] - .035) - .085, 0)) - (.05 + g + .006 * np.sin(u[:, 2] * 18 + .4)), 9, .01), np.abs(u[:, 1] - y0) - h, .014)
    up = smin(ell(u, (0, .058, .085), (.049, .046, .085)), ell(u, (0, .075, -.015), (.05, .07, .066)), .04); up = smin(up, cone(u, (0, .07, -.02), (0, .125, -.018), .045, .044), .02); up = smax(up, .03 - u[:, 1], .008); up = smax(up, u[:, 1] - .14, .012)
    up = cut(up, cone(u, (0, .11, -.018), (0, .2, -.018), .034, .036), .006)
    for i in range(4): up = smin(up, cone(u, (-.022, .104 - i * .0085, .034 + i * .015), (.022, .104 - i * .0085, .034 + i * .015), .0042, .0042), .003)
    return up, foot(.0195, .021, .006) + .0012 * np.sin(u[:, 2] * 170) * (u[:, 1] < .016)
# how wide each outfit's sleeves and body are, so an arm moves its sleeve and nothing else
WEAR = [((.083, .074, .058), [(.86, .19), (1.05, .2), (1.34, .2), (1.42, .15), (1.5, .07)]), ((.078, .088, .088), [(.8, .19), (1.1, .184), (1.36, .186), (1.43, .125), (1.485, .06)]), ((.1, .094, .072), [(.83, .2), (1.05, .222), (1.36, .215), (1.44, .15), (1.5, .098)]), ((.08, .068, .056), [(.4, .238, .8), (.62, .218, .78), (.86, .196, .74), (1.2, .198), (1.35, .198), (1.425, .145), (1.49, .068)]), ((.084, .1, .1), [(.8, .2), (1.3, .21), (1.375, .19), (1.43, .125), (1.485, .06)]), ((.077, .075, .066), [(.92, .16), (1.15, .182), (1.37, .176), (1.43, .115), (1.5, .062)])]

def outfit(k):
    """Gives a dict of material -> (distance function, low corner, high corner, voxel)."""
    P = {}; arms = ((-.54, .7, -.13), (.54, 1.52, .15)); up = lambda p: shoes(p)[0]; so = lambda p: shoes(p)[1]
    P[SHOE] = (up, (-.19, 0, -.12), (.19, .17, .2), .0042); P[SOLE] = (so, (-.19, -.01, -.12), (.19, .055, .2), .0042)
    skin = hands; trousers = None
    if k == 0:   # hoodie, joggers
        rows = [(.86, .168), (.93, .196), (1.05, .2), (1.2, .204), (1.34, .2), (1.42, .15), (1.5, .07)]
        def T(p):
            d = top(p, rows, (.083, .074, .058)) + crumple(p, .0085); q = ma(p); d = smin(d, smin(ring(p, (0, 1.468, -.022), .088, .034, .42, .92, 1.15), ell(p, (0, 1.4, -.125), (.105, .1, .05)), .04), .03)
            d = smin(d, box(p, (0, 1.0, .142), (.105, .07, .012), .012) + .02 * st(.07, .11, np.abs(p[:, 0]) + (p[:, 1] - 1.0) * .5), .008); d = smax(d, .868 - p[:, 1], .01); d = smax(d, -(p[:, 1] - .9 + 9 * (q[:, 0] < .22)), .012); return cut(d, cone(p, (0, 1.44, .01), (0, 1.62, .03), .05, .085))
        def R(p): qa = ma(p); q = m(p); d = smin(stack(p, [(.825, .166), (.845, .176), (.9, .174)]), cone(qa, (.277, .925, .018), (.284, .885, .022), .043, .039), .001); d = d + .0016 * np.sin(np.arctan2(p[:, 2], np.where(p[:, 1] < .87, q[:, 0], qa[:, 0] - .28)) * 46); s = lambda x: cone(q, (x, 1.41, .125 - (x - .03) * .6), (x + .008, 1.25, .158), .0048, .0048); return smin(d, s(.032), .001)
        P[TRIM] = (R, (-.54, .8, -.17), (.54, 1.44, .2), .0045); L = (.093, .077, .058); trousers = lambda p: leg(p, L) + folds(p, 30, 2) * .006 * (.35 + np.exp(-((p[:, 1] - .47) / .09) ** 2) + 1.4 * st(.3, .12, p[:, 1]))
        P[TOP] = (T, (-.54, .82, -.21), (.54, 1.56, .19), .0052)
    if k == 1:   # football shirt, shorts, socks
        rows = [(.8, .196), (.95, .188), (1.1, .184), (1.25, .194), (1.36, .186), (1.43, .125), (1.485, .06)]
        def T(p):
            q = ma(p); sl = cone(q, SH, (.258, 1.15, -.004), .078, .083); t = stack(p, rows, .68); kk = .012 + .04 * st(1.2, 1.36, p[:, 1]); d = smin(t, sl, .001); h = np.maximum(kk - np.abs(t - sl), 0) / kk; d = np.minimum(t, sl) - h * h * kk * .25 + crumple(p, .009, 21, 1) + .004 * np.sin(np.arctan2(p[:, 2], p[:, 0]) * 9) * st(1.05, .84, p[:, 1])
            ax = A(SH) - A((.258, 1.15, 0)); ax = ax / np.linalg.norm(ax); d = smax(d, np.where(q[:, 0] > .185, -((q - A((.252, 1.172, 0))) @ ax), -1), .006); d = cut(d, cone(q, (.235, 1.24, 0), (.262, 1.12, 0), .062, .072), .004)
            d = cut(d, stack(p, [(.7, .186), (.86, .176), (.9, .1)], .66), .004); return cut(d, cone(p, (0, 1.435, .02), (0, 1.6, .05), .052, .08))
        def R(p): q = m(p); so = smin(cone(q, (.0935, .4, .004), AN, .056, .043), ring(q, (.0935, .4, .004), .05, .0085), .006); return smin(smax(so, q[:, 1] - .408, .004), ring(p, (0, 1.47, .012), .062, .0085, -.3, .95), .001)
        P[TRIM] = (R, (-.17, .06, -.09), (.17, 1.51, .1), .0045)
        def S(p): q = m(p); d = smin(cone(q, (.082, .86, 0), (.112, .55, .008), .098, .106), stack(p, [(.78, .176), (.94, .17)], .72), .03) + folds(p, 22, 4) * .005; d = smax(d, .575 - p[:, 1] - .1 * (q[:, 0] - .1), .008); return cut(d, cone(q, (.106, .66, .006), (.114, .5, .008), .08, .098), .004)
        P[LEGS] = (S, (-.23, .53, -.13), (.23, .97, .14), .005)
        def K(p): q = m(p); a = ma(p); d = smin(skin(p), smin(cone(a, SH, EL, .054, .042), cone(a, EL, WR, .042, .027), .02), .01); g = smin(smin(cone(q, (.09, .75, 0), (.094, .49, .012), .074, .054), cone(q, (.094, .49, .012), (.098, .2, -.012), .05, .036), .03), ell(q, (.097, .35, -.022), (.045, .11, .045)), .03); return smin(d, g, .001)
        P[SKIN] = (K, (-.54, .15, -.1), (.54, 1.62, .12), .0045); P[TOP] = (T, (-.54, .77, -.17), (.54, 1.52, .17), .0052)
    if k == 2:   # puffer, wide trousers
        rows = [(.83, .186), (.9, .216), (1.05, .222), (1.25, .228), (1.36, .215), (1.44, .15), (1.5, .098, .9), (1.585, .094, .95)]
        def T(p):
            q = m(p); a = (q[:, 0] > .245) & (p[:, 1] < 1.33); puff = lambda y: np.abs(np.sin(np.pi * y / .088)) ** .55; d = top(p, rows, (.1, .094, .072), .06); d = d - .017 * puff(p[:, 1] + .012 * np.sin(9 * p[:, 0]) + np.where(a, .03, 0)) + .012; d += folds(p, 55, 1) * .0018
            d = cut(d, cone(p, (0, 1.5, .02), (0, 1.66, .035), .07, .082), .012); return smax(d, .015 - np.hypot(p[:, 0], 9 * (p[:, 2] < 0)) - .004, .012)
        def R(p): return smin(box(p, (0, 1.17, .16), (.0075, .36, .02), .004) + 0, box(p, (0, 1.17, .16), (.004, .36, .03), .003), .003) if 0 else ring(ma(p), (.283, .872, .022), .034, .012)
        P[TRIM] = (R, (-.54, .84, -.06), (.54, 1.0, .1), .0045); trousers = lambda p: leg(p, (.097, .092, .088)) + folds(p, 20, 5) * .0065 * (.45 + np.exp(-((p[:, 1] - .47) / .1) ** 2) + st(.3, .12, p[:, 1])); P[TOP] = (T, (-.54, .79, -.21), (.54, 1.62, .21), .0056)
    if k == 3:   # long coat and scarf
        rows = [(.4, .238, .8), (.62, .218, .78), (.86, .196, .74), (1.0, .186), (1.2, .198), (1.35, .198), (1.425, .145), (1.49, .068)]
        def T(p):
            q = m(p); d = top(p, rows, (.08, .068, .056)) + crumple(p, .006, 20, 3) + .008 * np.sin(np.arctan2(p[:, 2], p[:, 0]) * 7 + .6) * st(.95, .45, p[:, 1]); d = cut(d, stack(p, [(.3, .212, .8), (.62, .19, .78), (.74, .13)]), .004)
            lap = box(np.c_[q[:, 0] - .055 - (p[:, 1] - 1.28) * .22, p[:, 1], p[:, 2]], (0, 1.28, .137), (.036, .12, .013), .011); d = smin(d, lap, .004); d = cut(d, box(p, (.012, .75, .2), (.0055, .36, .075), .003), .008)
            for y in (1.1, .98, .86): d = smin(d, ell(p, (-.03, y, .1485 + (1.1 - y) * .02), (.014, .014, .009)), .003)
            return cut(d, cone(p, (0, 1.44, .02), (0, 1.62, .04), .05, .085))
        def R(p): d = smin(ring(p, (0, 1.487, .008), .083, .037, -.14, .98, 1.15), ring(p, (0, 1.452, .02), .092, .03, .2, .95), .012); tail = box(np.c_[p[:, 0], p[:, 1], p[:, 2] + .1 * (1.4 - p[:, 1]) * 0], (.058, 1.24, .172), (.043, .2, .013), .011); return smin(d, tail, .02) + folds(p, 60, 2) * .0028
        P[TRIM] = (R, (-.15, 1.01, -.13), (.15, 1.56, .21), .005); trousers = lambda p: leg(p, (.085, .064, .053)) + folds(p, 30, 1) * .004; P[TOP] = (T, (-.54, .37, -.22), (.54, 1.53, .23), .0056)
    if k == 4:   # big T-shirt, wide jeans, a bag across the body
        rows = [(.8, .206), (.95, .204), (1.15, .206), (1.3, .21), (1.375, .19), (1.43, .125), (1.485, .06)]
        def T(p):
            q = ma(p); t = stack(p, rows, .7); sl = cone(q, SH, (.262, 1.1, -.004), .084, .097); kk = .012 + .045 * st(1.2, 1.36, p[:, 1]); h = np.maximum(kk - np.abs(t - sl), 0) / kk; d = np.minimum(t, sl) - h * h * kk * .25 + crumple(p, .0105, 18, 7)
            ax = A(SH) - A((.262, 1.1, 0)); ax = ax / np.linalg.norm(ax); d = smax(d, np.where(q[:, 0] > .2, -((q - A((.258, 1.13, 0))) @ ax), -1), .006); d = cut(d, cone(q, (.24, 1.2, 0), (.266, 1.07, 0), .074, .086), .004); d = cut(d, stack(p, [(.7, .196), (.86, .186), (.9, .1)], .68), .004); return cut(d, cone(p, (0, 1.44, .02), (0, 1.6, .04), .054, .08))
        def R(p): u = np.c_[(p[:, 0] + p[:, 1] - 1.2) * .7071, p[:, 1], p[:, 2]]; b = np.maximum(np.abs(stack(p, [(r[0], r[1] + .008) for r in rows], .72)) - .005, np.abs((p[:, 0] * .8 + (p[:, 1] - 1.17) * .6)) - .013); b = np.maximum(b, 1.0 - p[:, 1]); return smin(smin(b, box(p, (.15, .955, .15), (.075, .055, .026), .018), .004), ring(p, (0, 1.468, .012), .062, .0085, -.25, .95), .001)
        P[TRIM] = (R, (-.24, .88, -.19), (.24, 1.5, .2), .0048); trousers = lambda p: leg(p, (.096, .1, .108)) + folds(p, 19, 3) * .0075 * (.45 + np.exp(-((p[:, 1] - .47) / .1) ** 2) + 1.2 * st(.3, .12, p[:, 1]))
        def K(p): q = ma(p); return smin(skin(p), smin(cone(q, SH, EL, .05, .039), cone(q, EL, WR, .039, .025), .02), .01)
        P[SKIN] = (K, (-.54, .72, -.1), (.54, 1.62, .12), .0045); P[TOP] = (T, (-.54, .77, -.18), (.54, 1.52, .18), .0052)
    if k == 5:   # knit and a pleated skirt
        rows = [(.92, .15), (1.0, .176), (1.15, .182), (1.3, .19), (1.37, .176), (1.43, .115), (1.5, .062, .9), (1.545, .06, .95)]
        def T(p): q = m(p); d = top(p, rows, (.077, .075, .066)) + crumple(p, .0065, 23, 5); cable = np.exp(-((q[:, 0] - .06) / .024) ** 2) * (p[:, 2] > 0) * .006 * np.abs(np.sin(p[:, 1] * 46 + np.sign(q[:, 0] - .06))); return cut(d, cone(p, (0, 1.51, .01), (0, 1.62, .015), .05, .054))
        def R(p): q = m(p); so = smax(cone(q, (.095, .3, 0), AN, .045, .04) + .0014 * np.sin(np.arctan2(q[:, 2], q[:, 0] - .096) * 24), q[:, 1] - .22, .008); return so
        P[TRIM] = (R, (-.17, .07, -.08), (.17, .24, .08), .0042)
        def S(p): a = np.arctan2(p[:, 2] / .85, p[:, 0]); t = a * 15 / np.pi; pl = np.abs((t % 1) * 2 - 1); d = stack(p, [(.4, .235, .88), (.7, .205, .84), (.9, .165, .78), (.98, .15, .76)], .8) + (.017 * pl - .008) * st(.94, .7, p[:, 1]); return cut(d, stack(p, [(.3, .218, .88), (.7, .186, .84), (.8, .1)], .8), .004)
        P[LEGS] = (S, (-.27, .37, -.24), (.27, 1.0, .24), .0052)
        def K(p): q = m(p); g = smin(cone(q, (.09, .6, 0), (.098, .16, -.012), .056, .034), ell(q, (.097, .35, -.02), (.042, .1, .042)), .03); return smin(skin(p), g, .001)
        P[SKIN] = (K, (-.54, .15, -.1), (.54, 1.62, .12), .0045); P[TOP] = (T, (-.54, .88, -.17), (.54, 1.58, .18), .0052)
    if trousers:
        def S(p, f=trousers): d = smin(f(p), stack(p, [(.8, .165), (.9, .165), (.97, .155)], .74), .05); d = smax(d, .055 - p[:, 1], .01); return cut(d, cone(m(p), (.099, .12, -.01), (.1, .02, -.012), .046, .07) if k in (2, 4) else np.full(len(p), 9.), .004)
        P[LEGS] = (S, (-.24, .03, -.14), (.24, .99, .15), .0052)
    P.setdefault(SKIN, (skin, (-.54, .72, -.09), (.54, 1.62, .11), .0042)); return P

HC = (0, 1.672, .004)
def face(p):
    q = m(p); d = smin(ell(p, (0, 1.695, -.008), (.093, .108, .112)), ell(p, (0, 1.635, .022), (.07, .092, .083)), .05); d = smin(d, ell(p, (0, 1.578, .062), (.034, .026, .03)), .035)
    d = smin(d, smin(cone(p, (0, 1.69, .1), (0, 1.644, .1245), .009, .0145), ell(q, (.0105, 1.6405, .115), (.009, .0075, .01)), .008), .016); d = smin(d, ell(q, (.04, 1.712, .088), (.03, .008, .014)), .018); d = smin(d, ell(q, (.046, 1.633, .074), (.026, .024, .022)), .03)
    d = cut(d, ell(q, (.038, 1.683, .122), (.02, .013, .02)), .02); d = smin(d, smin(ell(p, (0, 1.6145, .1015), (.021, .0052, .009)), ell(p, (0, 1.605, .099), (.018, .0062, .009)), .002), .006)
    ear = cut(ell(q, (.099, 1.663, -.008), (.011, .029, .018)), ell(q, (.108, 1.665, -.002), (.008, .017, .01)), .006); return smin(smin(d, ear, .008), neck(p), .02)
def shell(p, g): return smin(ell(p, (0, 1.698, -.012), (.093 + g, .108 + g, .112 + g)), ell(p, (0, 1.66, -.035), (.088 + g, .1 + g, .085 + g)), .03)
def strands(p, f=90, a=.0035): t = np.arctan2(p[:, 0], p[:, 2] + .02); return a * np.sin(t * f / 3 + 5 * np.sin(p[:, 1] * 16) + 2 * np.sin(p[:, 0] * 40))
def brow(p, y=1.745, k=.9): return ell(p, (0, y - .1, .1), (.082, .108, .09))   # the space the face needs
def heads(k):
    P = {SKIN: (face, (-.13, 1.5, -.14), (.13, 1.83, .16), .0036)}; lo, hi = (-.24, 1.38, -.26), (.24, 1.99, .2)
    crop = lambda p, g=.013: smax(smax(cut(shell(p, g), brow(p), .014), 1.63 - p[:, 1] - .3 * np.maximum(-p[:, 2] - .02, 0), .012), -(np.hypot((p[:, 1] - 1.66) * .8, p[:, 2] + .005) - .034 + 9 * (np.abs(p[:, 0]) < .07)), .006)
    if k == 0: P[HAIR] = (lambda p: smin(crop(p), cut(ell(p, (.012, 1.79, .03), (.082, .04, .088)), brow(p, 1.748), .012), .03) + strands(p, 80, .003), lo, hi, .0044)
    if k == 1: P[HAIR] = (lambda p: cut(smin(shell(p, .02), cut(ell(p, (0, 1.625, -.022), (.128, .105, .112)), box(p, (0, 1.5, 0), (.3, .055, .3), .01), .02), .03), smin(ell(p, (0, 1.63, .115), (.071, .115, .085)), box(p, (0, 1.56, .12), (.066, .1, .1), .03), .02), .014) + strands(p, 100, .003), lo, hi, .0044)
    if k == 2: P[HAIR] = (lambda p: smin(crop(p, .012), smin(ell(p, (0, 1.853, -.055), (.056, .05, .054)), ring(p, (0, 1.815, -.047), .026, .012, -.3), .01), .012) + strands(p, 110, .0025), lo, hi, .0044)
    if k == 3: P[HAIR] = (lambda p: cut(ell(p, (0, 1.745, -.03), (.176, .166, .165)), smin(ell(p, (0, 1.63, .13), (.078, .118, .12)), ell(p, (0, 1.52, .02), (.12, .09, .16)), .03), .03) + .006 * (np.sin(75 * p[:, 0]) * np.sin(75 * p[:, 1] + 1) * np.sin(75 * p[:, 2]) + .7 * np.sin(48 * p[:, 0] + 2) * np.sin(50 * p[:, 1]) * np.sin(47 * p[:, 2] + 1)), lo, hi, .005)
    if k == 4:
        P[HAIR] = (lambda p: smax(crop(p, .01), p[:, 1] - 1.755, .01), lo, hi, .0044)
        def C(p):
            d = smax(ell(p, (0, 1.72, -.012), (.115, .118, .13)), 1.722 - p[:, 1] - .12 * p[:, 2], .008); q = p - A((0, 1.735, .1)); y = q[:, 1] + .22 * q[:, 2] + 2.4 * q[:, 0] ** 2; b = smax(np.hypot(q[:, 0] / .098, (q[:, 2] + .005) / .095) * .096 - .096, np.abs(y) - .0045, .005); b = np.maximum(b, -.03 - q[:, 2]); d = smin(d, b, .008); d = smin(d, ell(p, (0, 1.838, -.012), (.011, .006, .011)), .004)
            for a in (0, 1.0472, 2.0944): d = d + .0022 * np.exp(-((np.cos(a) * p[:, 0] + np.sin(a) * (p[:, 2] + .012)) / .0022) ** 2) * (p[:, 1] > 1.74)
            return d
        P[HAT] = (C, lo, hi, .0042)
    if k == 5:
        P[HAIR] = (lambda p: smax(crop(p, .01), p[:, 1] - 1.74, .01), lo, hi, .0044)
        def B(p): t = np.arctan2(p[:, 0], p[:, 2] + .012); d = smax(ell(p, (0, 1.735, -.014), (.117, .148, .131)), 1.73 - p[:, 1] - .16 * p[:, 2], .006) + .0024 * np.sin(t * 40); r = ring(p, (0, 1.744, -.012), .108, .013, .16, 1.13, 2.1) + .0026 * np.sin(t * 40); pom = ell(p, (0, 1.905, -.02), (.047, .045, .047)) + .005 * np.sin(120 * p[:, 0]) * np.sin(120 * p[:, 1]) * np.sin(120 * p[:, 2]); return smin(smin(d, r, .004), pom, .01)
        P[HAT] = (B, lo, hi, .0042)
    if k == 6: P[HAIR] = (lambda p: cut(smin(shell(p, .017), smin(cone(p, (0, 1.68, -.07), (0, 1.33, -.112), .105, .07, .55), ell(m(p), (.088, 1.56, -.02), (.034, .13, .05)), .04), .04), smin(ell(p, (0, 1.63, .115), (.069, .118, .085)), box(p, (0, 1.5, .12), (.06, .16, .1), .03), .02), .014) + strands(p, 120, .0032), lo, hi, .0046)
    if k == 7: P[HAT] = (lambda p: cut(smin(smin(shell(p, .021), cone(p, (0, 1.62, -.01), (0, 1.47, .0), .1, .098), .04), ell(p, (0, 1.44, .02), (.15, .055, .12)), .05), smin(ell(p, (0, 1.655, .125), (.066, .088, .075)), ell(p, (0, 1.655, .125), (.066, .088, .075)), .01), .012) + folds(p, 42, 1) * .0035 * st(1.66, 1.5, p[:, 1]), (-.2, 1.36, -.18), (.2, 1.87, .19), .0046)
    if k == 8:
        def H(p): q = m(p); beard = smax(face(p) - .011, -cut(box(p, (0, 1.585, .05), (.12, .055, .085), .02), box(p, (0, 1.66, .13), (.05, .036, .1), .02), .02) * -1, .01); beard = smax(beard, 1.548 - p[:, 1], .01); beard = cut(beard, ell(p, (0, 1.6105, .112), (.027, .0125, .03)), .006); tashe = box(p, (0, 1.6275, .1), (.03, .0045, .018), .004); return smin(smin(crop(p, .009), beard, .006), tashe, .008) + strands(p, 70, .0018)
        P[HAIR] = (H, lo, hi, .0042)
    return P

def mesh(f, lo, hi, v):
    ax = [np.arange(a - 2 * v, b + 3 * v, v) for a, b in zip(lo, hi)]; g = np.stack(np.meshgrid(*ax, indexing='ij'), -1); s = g.shape[:3]; g = g.reshape(-1, 3); d = np.concatenate([f(c) for c in np.array_split(g, max(1, len(g) // 400000))]).reshape(s)
    V, F, _, _ = marching_cubes(np.pad(d, 1, constant_values=1.), 0, spacing=(v, v, v)); V = V - v + A([a[0] for a in ax])
    # drop crumbs
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    n, l = connected_components(coo_matrix((np.ones(len(F)), (F[:, 0], F[:, 1])), shape=(len(V), len(V)))); c = np.bincount(l[F[:, 0]], minlength=n); F = F[c[l[F[:, 0]]] > 90]; return V, F
def grad(f, V, e=.0022): return np.stack([f(V + A(o) * e) - f(V - A(o) * e) for o in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], 1)
def build(job):
    kind, k = job; P = outfit(k) if kind == 'b' else heads(k); rng = np.random.default_rng(3); D = rng.normal(size=(26, 3)); D /= np.linalg.norm(D, axis=1)[:, None]
    fs_ = [q[0] for q in P.values()]; 
    if kind == 'h': fs_.append(lambda p: stack(p, [(1.2, .2), (1.36, .18), (1.42, .12), (1.445, .08)]))
    else: fs_.append(lambda p: ell(p, HC, (.105, .13, .125)))
    solid = lambda p: np.minimum(np.min([f(p) for f in fs_], axis=0), p[:, 1] if kind == 'b' else 9.)
    out = []; raw = {q: mesh(*P[q]) for q in P}; area = {q: len(r[1]) * P[q][3] ** 2 for q, r in raw.items()}; tot = sum(area.values())
    for want in ((7600, 1250) if kind == 'b' else (3900, 520)):
        Vs, Ns, Os, Ms, Is, o = [], [], [], [], [], 0
        for q, (V, F) in raw.items():
            f = P[q][0]; t = max(12, int(want * area[q] / tot * {SKIN: 1.5, SHOE: 1.7, SOLE: .9}.get(q, 1))); 
            if want < 200 and q in (SOLE, TRIM): continue
            v, i = fs.simplify(V.astype(np.float32), F.astype(np.int32), target_reduction=max(0, 1 - t / len(F)), agg=4) if t < len(F) else (V, F); v = v.astype(float)
            n = grad(f, v, .0022 if want > 5000 else .006 if want > 500 else .02); ln = np.linalg.norm(n, axis=1); n /= ln[:, None] + 1e-9; e1, e2 = v[i[:, 1]] - v[i[:, 0]], v[i[:, 2]] - v[i[:, 0]]; bad = (np.cross(e1, e2) * n[i].mean(1)).sum(1) < 0; 
            if bad.mean() > .5: i = i[:, ::-1]
            fnv = np.cross(v[i[:, 1]] - v[i[:, 0]], v[i[:, 2]] - v[i[:, 0]]); g = np.zeros_like(v); [np.add.at(g, i[:, c], fnv) for c in range(3)]; g /= np.linalg.norm(g, axis=1)[:, None] + 1e-12; off = (ln < 1e-3) | ((n * g).sum(1) < .25); n = np.where(off[:, None], g, n)
            occ = np.zeros(len(v)); 
            for d in D:
                d = np.where(((n @ d) < 0)[:, None], -d, d); w = np.zeros(len(v))
                for h in (.012, .03, .065, .13): w = np.maximum(w, np.clip(1 - np.maximum(solid(v + n * .004 + d * h), 0) / (h * .55), 0, 1) * (1 - h * 2.2))
                occ += w
            Vs.append(v); Ns.append(n); Os.append(np.clip(1 - occ / len(D) * .98, .04, 1)); Ms.append(np.full(len(v), q)); Is.append(i + o); o += len(v)
        v, n, ao, mt, ix = np.concatenate(Vs), np.concatenate(Ns), np.concatenate(Os), np.concatenate(Ms), np.concatenate(Is)
        limb, w = np.zeros(len(v), int), np.zeros(len(v))
        if kind == 'b':
            q = m(v); side = np.where(v[:, 0] > 0, 0, 1); rr, rows = WEAR[k]; da = arm(v, rr); q = ma(v); dt = stack(v, rows, .72); wa = st(-.025, .03, dt - da) * st(.14, .2, q[:, 0]) * (v[:, 1] > .7); low = v[:, 1] < 1.2; wa = np.where(low, ((da < dt - .004) | ((mt == SKIN) & (v[:, 1] > .7))) & (np.abs(v[:, 0]) > .19), wa).astype(float); wa = np.where((mt == TRIM) & ~((da < .03) & (q[:, 1] < .97) & (q[:, 0] > .225) & (k in (0, 2))), 0, wa); wa = np.where((v[:, 1] < .7) | ((mt == TOP) & (v[:, 1] < .84) & (dt < .03)), 0, wa)
            wa = ease(v, ix, wa, mt, k)
            skirt = ((k == 5) & (mt == LEGS)) | ((k == 3) & (mt == TOP) & (v[:, 1] < .92) & (wa < .5)); wl = st(.93, .74, v[:, 1]) * st(0, .035, q[:, 0]); isleg = (mt == LEGS) | (mt == SHOE) | (mt == SOLE) | ((v[:, 1] < .72) & (mt != TOP))
            limb = np.where(isleg, 1 + side, np.where(wa > .001, 3 + side, 0)); w = np.where(isleg, np.where((mt == SHOE) | (mt == SOLE) | (v[:, 1] < .5), 1, wl), wa); w = np.where(skirt, st(.94, .4, v[:, 1]), w); limb = np.where(skirt, 5, limb)
        out.append((v, n, ao, mt, limb, w, ix))
    return job, out
def ease(v, ix, w, mt, k):
    """Cloth stretches from the body to the sleeve instead of tearing, and straps and collars move with the cloth under them."""
    from scipy.sparse import coo_matrix
    from scipy.spatial import cKDTree
    t = np.asarray(ix).reshape(-1, 3); e = np.r_[t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]; e = np.r_[e, e[:, ::-1]]; M = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(v),) * 2).tocsr(); M.data[:] = 1
    n = np.maximum(np.asarray(M.sum(1)).ravel(), 1); top = mt == TOP; span = np.linalg.norm(v[e[:, 0]] - v[e[:, 1]], axis=1).mean(); w = w.copy()
    for _ in range(int(np.clip((.05 / span) ** 2, 3, 40))): w = np.where(top, .4 * w + .6 * (M @ w) / n, w)
    w[w < .004] = 0; loose = (mt == TRIM) & (w == 0) & (v[:, 1] > .95)
    if k in (3, 4) and loose.any(): d, i = cKDTree(v[top]).query(v[loose]); w[loose] = np.where(d < .04, w[top][i], 0)
    return w
if __name__ == '__main__':
    pick = sys.argv[1:]; jobs = [('b', i) for i in range(6)] + [('h', i) for i in range(9)]; jobs = [j for j in jobs if not pick or f'{j[0]}{j[1]}' in pick]
    files = [(bytearray(), {}), (bytearray(), {})]
    def put(blob, a):
        while len(blob) % 4: blob.append(0)
        o = len(blob); blob.extend(a.tobytes()); return o
    with ProcessPoolExecutor(4) as ex:
        for (kind, k), lods in ex.map(build, jobs):
            for (blob, index), (v, n, ao, mt, limb, w, ix) in zip(files, lods):
                pos = np.round(v * 16000).astype(np.int16); bits = np.c_[np.round(np.clip(n, -1, 1) * 127).astype(np.int8), np.round(ao * 127).astype(np.int8)]; tag = np.c_[mt, limb, np.round(w * 255), np.full(len(v), k)].astype(np.uint8)
                index[f'{kind}{k}'] = [len(v), len(ix) * 3] + [put(blob, a) for a in (pos, bits, tag, ix.astype(np.uint16))]
            print(kind, k, [len(q[6]) for q in lods], flush=True)
    for name, (blob, index) in zip(('near', 'mid'), files):
        open(f'src/sculpt-{name}.js', 'w').write("// Made by tools/sculpt.py. Don't edit.\nexport const index = " + json.dumps(index, separators=(',', ':')) + ';\nexport const data = "' + base64.b64encode(blob).decode() + '";\n'); print(name, len(blob) // 1024, 'KB')
