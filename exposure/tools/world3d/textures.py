# The surfaces of the 3D world, made from nothing: every one tiles, and every one is written to public/world3d/tex.
# Run:  python textures.py [name ...]      (needs numpy, scipy, Pillow)
import numpy as np, sys, os
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates, gaussian_filter
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/world3d/tex'); os.makedirs(OUT, exist_ok=True)

def spec(n, beta=2.0, sx=1.0, sy=1.0, seed=0, lo=0):  # tileable noise with a power-law spectrum, stretched by sx, sy
    r = np.random.default_rng(seed); f = np.fft.fft2(r.standard_normal((n, n)))
    ky, kx = np.meshgrid(np.fft.fftfreq(n) * n, np.fft.fftfreq(n) * n, indexing='ij')
    k = np.sqrt((kx * sx) ** 2 + (ky * sy) ** 2); k[0, 0] = 1; a = k ** (-beta / 2); a[k < lo] = 0; a[0, 0] = 0
    v = np.real(np.fft.ifft2(f * a)); return (v - v.mean()) / v.std()
def warp(img, dx, dy): n = img.shape[0]; y, x = np.mgrid[0:n, 0:n].astype(float); return map_coordinates(img, [y + dy, x + dx], order=1, mode='wrap')
def n01(a): lo, hi = np.percentile(a, [0.5, 99.5]); return np.clip((a - lo) / (hi - lo), 0, 1)
def blur(a, s): return gaussian_filter(a, s, mode='wrap')
def ramp(t, stops):  # stops: (at, (r,g,b)) in sRGB 0..255
    xs = [s[0] for s in stops]; return np.stack([np.interp(t, xs, [s[1][c] for s in stops]) for c in range(3)], -1)
def save(name, a, q=86): Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(f'{OUT}/{name}.webp', quality=q, method=6)
def normal(name, h, k, q=88):  # height -> normal map (OpenGL, green up)
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    n = np.stack([-dx, dy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); save(name, (n * .5 + .5) * 255, q)
def rough(name, r): save(name, np.stack([np.ones_like(r) * 255, r * 255, np.zeros_like(r)], -1), 80)  # glTF: G is roughness

def planks(n, rows, seed, joint=1.5, ends=3):  # boards running up the picture: an id per board, distance to its edges, and an offset
    r = np.random.default_rng(seed); w = n / rows; ids = np.zeros((n, n), int); edge = np.full((n, n), 1e3); y, x = np.mgrid[0:n, 0:n]
    c = 0
    for i in range(rows):
        cuts = np.sort((r.random() * n / ends + np.arange(ends) * n / ends + r.uniform(-.12, .12, ends) * n / ends)) % n; cuts = np.sort(cuts)
        col = (x >= i * w) & (x < (i + 1) * w); yy = y[col]; k = np.searchsorted(cuts, yy) % ends; ids[col] = c + k; c += ends
        d = np.min([np.minimum(np.abs(yy - q), n - np.abs(yy - q)) for q in cuts], 0); ex = np.minimum(x[col] - i * w, (i + 1) * w - x[col]); edge[col] = np.minimum(d, ex)
    return ids, edge, c
def grain(n, seed, fine=1.0):  # wood grain running up the picture
    base = spec(n, 2.6, 1, 9, seed); w = spec(n, 3.2, 1, 3, seed + 1) * 16
    rings = np.sin((warp(base, w, 0) * 2.6 + spec(n, 3, 1, 14, seed + 2) * 1.4) * 5.2) * .5 + .5
    pores = spec(n, .9, 1, 46, seed + 3); streak = spec(n, 1.7, 1, 30, seed + 4)
    return n01(rings * .5 + base * .28 + streak * .3), n01(pores), n01(streak)

def walnut():
    n = 1024; g, p, s = grain(n, 3); t = n01(g * .55 + s * .6 + (p - .5) * .32)
    c = ramp(t, [(0, (44, 27, 19)), (.35, (70, 45, 32)), (.7, (96, 64, 46)), (1, (124, 87, 63))]); c *= (1 - (p < .2)[..., None] * .22)
    save('walnut', c, 88); normal('walnut_n', blur(p, .7) * 1.2 + g * .3, .5); rough('walnut_r', np.clip(.5 + (p - .5) * -.22 + (g - .5) * .1, .3, .8))
def floor(name, seed, stops, rows=8, gloss=.42, tone=.16):
    n = 2048; ids, edge, c = planks(n, rows, seed); r = np.random.default_rng(seed); g, p, s = grain(n, seed + 20)
    ox, oy = r.integers(0, n, c)[ids], r.integers(0, n, c)[ids]; y, x = np.mgrid[0:n, 0:n]; pick = lambda a: a[(y + oy) % n, (x + ox) % n]
    g, p, s = pick(g), pick(p), pick(s); t = np.clip(n01(g * .5 + s * .5 + (p - .5) * .3) * .75 + .12 + (r.random(c)[ids] - .5) * tone * 2, 0, 1)
    j = np.clip((edge - .6) / 2.2, 0, 1); col = ramp(t, stops) * (.32 + .68 * j)[..., None]
    save(name, col, 82); normal(name + '_n', blur(p, .8) * .5 + np.clip(edge / 5, 0, 1) * 1.6, .7, 84); rough(name + '_r', np.clip(gloss + (p - .5) * -.16 + (s - .5) * .14 + (1 - j) * .3, .2, .9))
def oak(): floor('oak', 11, [(0, (134, 104, 80)), (.4, (172, 140, 112)), (.75, (196, 166, 138)), (1, (214, 188, 162))])
def darkwood(): floor('darkwood', 31, [(0, (38, 26, 20)), (.5, (66, 46, 36)), (1, (96, 70, 55))], gloss=.4)
def greywood(): floor('greywood', 41, [(0, (42, 36, 33)), (.5, (62, 54, 50)), (1, (84, 74, 68))], rows=10, gloss=.45, tone=.1)
def veins(n, seed, levels, width, amp=60, beta=5.0, jag=9):  # wandering lines, where a smooth warped field crosses a level
    a = spec(n, beta, 1, 1, seed); d = spec(n, 4.4, 1, 1, seed + 1) * amp + spec(n, 2.6, 1, 1, seed + 3) * jag; e = spec(n, 4.4, 1, 1, seed + 2) * amp + spec(n, 2.6, 1, 1, seed + 4) * jag; a = warp(a, d, e)
    gx = (np.roll(a, -1, 1) - np.roll(a, 1, 1)) / 2; gy = (np.roll(a, -1, 0) - np.roll(a, 1, 0)) / 2; g = blur(np.sqrt(gx ** 2 + gy ** 2), 6) + 2e-4; w = width * (.35 + 1.5 * n01(spec(n, 3.4, 1, 1, seed + 5))); out = np.zeros((n, n))
    for q in levels: out = np.maximum(out, np.exp(-(np.abs(a - q) / g / w) ** 1.2))
    return out
def calacatta():
    n = 2048; big = veins(n, 5, [-.55, .8], 5, 120); mid = veins(n, 19, [-.7, .5], 2.2, 90, 4.4); fine = veins(n, 35, [-.8, 0, .8], 1.2, 70, 4.0, 12)
    f1 = n01(spec(n, 4, 1, 1, 21)); f2 = n01(spec(n, 4, 1, 1, 22)); f3 = n01(spec(n, 3.6, 1, 1, 24)); halo = blur(big * f1, 26) * 1.5 + blur(big * f1, 8) * .5
    cloud = n01(spec(n, 3.6, 1, 1, 23)); v = np.clip(big * f1 ** .7 * .62 + mid * f2 ** 1.4 * .5 + fine * f3 ** 2 * .34 + halo * .34, 0, 1)
    base = ramp(cloud, [(0, (228, 226, 223)), (.5, (240, 238, 236)), (1, (248, 247, 245))]); vein = np.array([104, 101, 101]); warm = np.array([150, 130, 108])
    vc = vein + (warm - vein) * (f2 * .4)[..., None]; save('calacatta', base * (1 - v[..., None]) + vc * v[..., None], 86)
def marquina():
    n = 2048; big = veins(n, 55, [-.6, .7], 2.0, 110, 4.6, 14); fine = veins(n, 69, [-.8, .1, .9], 1.1, 80, 4.0, 14); f = n01(spec(n, 3.8, 1, 1, 61)) ** 1.2; f2 = n01(spec(n, 3.6, 1, 1, 62)) ** 2
    v = np.clip(big * f * .95 + fine * f2 * .6 + blur(big * f, 5) * .16, 0, 1); cloud = n01(spec(n, 3, 1, 1, 63))
    save('marquina', ramp(cloud, [(0, (15, 14, 15)), (1, (30, 28, 29))]) * (1 - v[..., None]) + np.array([208, 203, 197]) * v[..., None], 86)
def leather():
    n = 1024; r = np.random.default_rng(7); N = 5200; pts = r.random((N, 2)) * n
    from scipy.spatial import cKDTree
    P = np.concatenate([pts + [i * n, j * n] for i in (-1, 0, 1) for j in (-1, 0, 1)]); y, x = np.mgrid[0:n, 0:n]; wx = spec(n, 2.4, 1, 1, 8) * 3
    d, _ = cKDTree(P).query(np.stack([(y + wx).ravel(), (x + warp(wx, 200, 90)).ravel()], 1), k=2); e = (d[:, 1] - d[:, 0]).reshape(n, n); h = np.clip(e / 6, 0, 1) ** .6
    crease = np.abs(spec(n, 2.9, 1, 1, 12)); crease = np.clip(crease * 5, 0, 1); H = blur(h, 1) * .8 + crease * .45
    normal('leather_n', H, 1.0); rough('leather_r', np.clip(.44 + (1 - h) * .16 + (n01(spec(n, 2.6, 1, 1, 13)) - .5) * .22, .2, .9))
    v = n01(spec(n, 2.5, 1, 1, 14)); save('leather', np.repeat((224 + 31 * v - (1 - h) * 22)[..., None], 3, -1), 82)
def linen():
    n = 1024; y, x = np.mgrid[0:n, 0:n] * (2 * np.pi / n); f = 128; j = spec(n, 2, 1, 12, 1) * .5; k = spec(n, 2, 12, 1, 2) * .5
    a = np.sin(x * f + j), np.sin(y * f + k); ch = np.sign(np.sin(x * f / 2) * np.sin(y * f / 2)); h = np.where(ch > 0, np.abs(a[0]), np.abs(a[1]))
    slub = n01(spec(n, 1.4, 1, 24, 3) + spec(n, 1.4, 24, 1, 4)); normal('linen_n', blur(h, .8) + slub * .5, .9); save('linen', np.repeat((196 + 44 * slub + 14 * h)[..., None], 3, -1), 80)
def pile():
    n = 1024; a = n01(spec(n, 1.1, 1, 1, 71, 24)); b = n01(spec(n, 2.6, 1, 1, 72)); normal('pile_n', blur(a, 1.1), 2.6); save('pile', np.repeat((150 + 70 * a + 34 * b)[..., None], 3, -1), 78)
def rug():  # the gold and aubergine key-pattern rug: nested squares on the turn, 3 by 3 to a tile
    n = 1024; S = 3; m = n / S; r = 4; W = n * 2; im = Image.new('L', (W, W), 0); d = ImageDraw.Draw(im); M = W / S
    for i in range(-1, S + 1):
        for k in range(-1, S + 1):
            cx, cy = (i + .5) * M, (k + .5) * M
            for h, w in ((.47, .055), (.335, .05)): d.rectangle([cx - h * M, cy - h * M, cx + h * M, cy + h * M], outline=255, width=int(w * M))
    p = np.asarray(im.resize((n, n), Image.LANCZOS)) / 255.; a = n01(spec(n, 1.0, 1, 1, 81, 18)); b = n01(spec(n, 2.4, 1, 1, 82)); s = n01(spec(n, 1.8, 1, 5, 83))
    gold = ramp(np.clip(b * .55 + s * .3 + a * .25, 0, 1), [(0, (124, 94, 40)), (.5, (163, 128, 62)), (1, (196, 162, 92))]); au = ramp(a, [(0, (62, 36, 50)), (1, (104, 68, 84))]); w = np.clip(p + (a - .5) * .5 * (p * (1 - p) * 4), 0, 1)[..., None]
    save('rug', gold * (1 - w) + au * w, 86); normal('rug_n', blur(a, 1) + blur(1 - p, 2) * 1.2, 1.8)
def concrete():
    n = 1024; a = n01(spec(n, 2.6, 1, 1, 91)); b = n01(spec(n, 1.6, 1, 1, 92)); c = n01(np.abs(spec(n, 2.9, 1, 1, 93))); t = np.clip(a * .55 + b * .2 + c * .3, 0, 1)
    save('concrete', ramp(t, [(0, (150, 149, 148)), (1, (208, 206, 203))]), 82); rough('concrete_r', np.clip(.2 + .34 * n01(a * .6 + c * .5 + b * .2), .05, .9)); normal('concrete_n', b, .35, 78)
def deck():  # dark ribbed composite boards
    n = 1024; ids, e, c = planks(n, 7, 101, ends=1); r = np.random.default_rng(5); g, p, s = grain(n, 111); t = np.clip(s * .5 + p * .3 + (r.random(c)[ids] - .5) * .35 + .1, 0, 1); j = np.clip((e - 2) / 3, 0, 1)
    save('deck', ramp(t, [(0, (56, 47, 43)), (1, (104, 90, 82))]) * (.2 + .8 * j)[..., None], 84); normal('deck_n', np.clip(e / 6, 0, 1) * 2 + p * .7, .8); rough('deck_r', np.clip(.55 + (p - .5) * .2, .2, .9))
def teak():  # a yacht's deck: narrow teak, black caulking
    n = 1024; rows = 12; ids, e, c = planks(n, rows, 121, ends=1); r = np.random.default_rng(6); g, p, s = grain(n, 131); t = np.clip(s * .5 + p * .25 + (r.random(c)[ids] - .5) * .5 + .15, 0, 1); j = np.clip((e - 4) / 2, 0, 1)
    save('teak', ramp(t, [(0, (164, 124, 84)), (.5, (192, 152, 108)), (1, (214, 178, 134))]) * j[..., None] + np.array([30, 27, 25]) * (1 - j[..., None]), 86); normal('teak_n', j * 1.2 + p * .4, .7)
def travertine():
    n = 1024; a = n01(spec(n, 2.6, 7, 1, 141)); b = n01(spec(n, 1.5, 3, 1, 142)); h = (n01(spec(n, 1.7, 4, 1, 143, 6)) > .86) * 1.; h = blur(h, .8); t = np.clip(a * .6 + b * .35, 0, 1)
    c = ramp(t, [(0, (196, 180, 160)), (.5, (220, 207, 190)), (1, (236, 226, 212))]) * (1 - .32 * h[..., None])
    for k in range(0, n, n // 2): c[k:k + 2] *= .72; c[:, k:k + 2] *= .72
    save('travertine', c, 84); normal('travertine_n', -h * 1.5 + b * .3, .8)
def slate_(name, seed, stops, nx, ny, joint=3, wet=False):  # paving: courses of stones, each its own shade
    n = 1024; r = np.random.default_rng(seed); y, x = np.mgrid[0:n, 0:n]; row = (y * ny // n); off = r.random(ny)[row] * n; X = (x + off) % n; col = (X * nx // n).astype(int); ids = row * nx + col
    sw, sh = n / nx, n / ny; e = np.min([X % sw, sw - X % sw, y % sh, sh - y % sh], 0); a = n01(spec(n, 1.9, 1, 1, seed + 1)); t = np.clip(.5 + (r.random(nx * ny)[ids] - .5) * .75 + (a - .5) * .5, 0, 1); j = np.clip((e - 1) / joint, 0, 1)
    save(name, ramp(t, stops) * (.35 + .65 * j)[..., None], 84); normal(name + '_n', j * 2 + a * .8 + r.random(nx * ny)[ids] * .5, .8); rough(name + '_r', np.clip((.16 if wet else .6) + (n01(spec(n, 2.7, 1, 1, seed + 3)) - .4) * (.7 if wet else .2) + (1 - j) * .1, .05, .95))
def paving(): slate_('paving', 151, [(0, (74, 74, 80)), (.5, (112, 110, 112)), (1, (152, 146, 142))], 5, 8, wet=True)
def rubber():
    n = 1024; a = n01(spec(n, .5, 1, 1, 161, 60)); s = (n01(spec(n, .2, 1, 1, 162)) > .93) * 1.; y, x = np.mgrid[0:n, 0:n]; m = n / 2; e = np.min([x % m, m - x % m, y % m, m - y % m], 0); j = np.clip(e / 4, 0, 1)
    save('rubber', np.repeat(((30 + a * 16 + s * 22) * (.35 + .65 * j))[..., None], 3, -1), 80); normal('rubber_n', blur(a, 1.2) * 1.2 + j * 1.5, 1.6)
def asphalt():
    n = 1024; a = n01(spec(n, .7, 1, 1, 171, 30)); b = n01(spec(n, 2.7, 1, 1, 172)); save('asphalt', ramp(np.clip(a * .5 + b * .5, 0, 1), [(0, (34, 35, 39)), (1, (78, 78, 82))]), 80); normal('asphalt_n', blur(a, .8), 1.1)
    rough('asphalt_r', np.clip((b - .32) * 1.25, .04, .85))
def turf():
    n = 1024; a = n01(spec(n, .8, 1, 2, 181, 30)); b = n01(spec(n, 2.4, 1, 1, 182)); save('turf', np.repeat((168 + 60 * a + 26 * b)[..., None], 3, -1), 78); normal('turf_n', blur(a, .8), 1.8)
def grass():
    n = 1024; a = n01(spec(n, .9, 1, 2.4, 191, 20)); b = n01(spec(n, 2.4, 1, 1, 192)); save('grass', ramp(np.clip(a * .6 + b * .4, 0, 1), [(0, (52, 70, 26)), (.5, (92, 116, 48)), (1, (142, 158, 82))]), 80); normal('grass_n', a, 1.6)
def stone():  # Portland stone, in blocks
    slate_('stone', 201, [(0, (172, 162, 148)), (.5, (204, 194, 180)), (1, (226, 217, 204))], 3, 6, 3)
def bark():
    n = 512; a = n01(np.abs(spec(n, 1.8, 1, 5, 211))); b = n01(spec(n, 1.4, 1, 2, 212)); save('bark', ramp(np.clip(a * .7 + b * .3, 0, 1), [(0, (52, 42, 34)), (1, (148, 130, 110))]), 80); normal('bark_n', a * 1.4 + b * .5, 1.6)
def water():  # ripples: two sizes of wave
    n = 1024; r = np.random.default_rng(9); y, x = np.mgrid[0:n, 0:n] * (2 * np.pi / n); h = np.zeros((n, n))
    for _ in range(90): f = r.integers(2, 26, 2) * r.choice([-1, 1], 2); a = 1 / np.hypot(*f) ** 1.15; h += a * (1 - np.abs(np.sin(x * f[0] / 2 * 2 / 2 + y * f[1] + r.random() * 6.28))) if False else a * np.sin(x * f[0] + y * f[1] + r.random() * 6.28)
    normal('water_n', h, 5.5, 90)
def clouds():
    n = 1024; a = n01(spec(n, 2.35, 1, 1, 221)); b = n01(spec(n, 2.2, 1, 1, 222)); c = n01(spec(n, 1.8, 1, 1, 223)); save('noise', np.stack([a, b, c], -1) * 255, 88)
ALL = [walnut, oak, darkwood, greywood, calacatta, marquina, leather, linen, pile, rug, concrete, deck, teak, travertine, paving, rubber, asphalt, turf, grass, stone, bark, water, clouds]
if __name__ == '__main__':
    from multiprocessing import Process
    todo = [f for f in ALL if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]]
    for i in range(0, len(todo), 4): ps = [Process(target=f) for f in todo[i:i + 4]]; [p.start() for p in ps]; [p.join() for p in ps]
