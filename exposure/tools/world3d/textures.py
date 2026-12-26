# Makes the world's own textures: veined marbles, tinted woods and leathers. Run once before build.py.
# Usage: python textures.py <folder of source textures> <output folder>
import sys, os, numpy as np
from PIL import Image, ImageFilter
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
N = 1024

def noise(n, freq, seed, octs=5):
    """Tileable value noise, smooth, 0..1."""
    r = np.random.default_rng(seed); out = np.zeros((n, n)); amp = 1; tot = 0
    for o in range(octs):
        f = freq * 2 ** o; g = r.random((f, f)); x = np.arange(n) * f / n; i = x.astype(int); t = x - i; t = t * t * (3 - 2 * t); j = (i + 1) % f
        a = g[np.ix_(i, i)]; b = g[np.ix_(i, j)]; c = g[np.ix_(j, i)]; d = g[np.ix_(j, j)]; u = t[None, :]; v = t[:, None]
        out += amp * ((a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v); tot += amp; amp *= .5
    return out / tot

def warp(img, dx, dy):
    n = img.shape[0]; y, x = np.mgrid[0:n, 0:n]; return img[(y + dy).astype(int) % n, (x + dx).astype(int) % n]

def veins(seed, freq, width, strength=140):
    a = noise(N, freq, seed, 4); dx = (noise(N, 3, seed + 1, 5) - .5) * strength; dy = (noise(N, 3, seed + 2, 5) - .5) * strength
    v = np.abs(warp(a, dx, dy) - .5); mask = np.clip(noise(N, 3, seed + 3, 3) * 2.4 - .75, 0, 1)
    return np.exp(-(v / width) ** 1.1) * mask

def save(a, name): Image.fromarray(np.clip(a * 255, 0, 255).astype('uint8')).resize((N, N)).save(f'{OUT}/{name}.jpg', quality=93)

def marble(name, base, vein, gold, seed, k, hs=.2, thin=1.):
    c = np.ones((N, N, 3)) * base; cloud = noise(N, 2, seed + 9, 6)[..., None]; c = c * (1 - .13 * k + .2 * k * cloud)
    big = veins(seed, 2, .010 * thin)[..., None]; mid = veins(seed + 20, 3, .006 * thin)[..., None]; fine = veins(seed + 40, 6, .0045 * thin)[..., None]; halo = veins(seed, 2, .045)[..., None]
    for m, s, col in ((halo, hs, vein), (big, .85, vein), (mid, .7, vein), (fine, .45, vein), (veins(seed + 60, 2, .007 * thin)[..., None], .5, gold)): c = c * (1 - m * s) + np.array(col) * m * s
    save(c, name + '_d')
marble('marble_white', [.93, .925, .915], [.37, .37, .39], [.66, .55, .40], 11, 1)
marble('marble_black', [.024, .024, .026], [.30, .295, .29], [.24, .185, .12], 77, .8, .008, .42)

def tint(src, name, mul, gamma=1.0, sat=1.0, size=1024):
    im = np.asarray(Image.open(f'{SRC}/{src}_d.jpg').convert('RGB').resize((size, size)), float) / 255; im = im ** gamma
    g = im.mean(-1, keepdims=True); im = g + (im - g) * sat; save(im * np.array(mul), name + '_d')
    for k in 'nr':
        p = f'{SRC}/{src}_{k}.jpg'
        if os.path.exists(p): Image.open(p).convert('RGB').resize((size, size)).save(f'{OUT}/{name}_{k}.jpg', quality=92)
tint('walnut_veneer', 'walnut', [.55, .50, .46], 1.3, .78)
tint('walnut_veneer', 'walnut_deep', [.33, .295, .27], 1.3, .75)
tint('black_walnut_veneer_02', 'walnut_warm', [.70, .62, .55], 1.25, .8)
tint('laminate_floor_02', 'floor_oak', [.88, .80, .72], 1.15, .9)
tint('laminate_floor_02', 'floor_dark', [.30, .25, .22], 1.2, .8)
tint('wood_floor_deck', 'deck_dark', [.24, .26, .28], .8, .12)
tint('wooden_planks', 'deck_teak', [1.05, .93, .76], .85, .85)
tint('brown_leather', 'leather_dark', [.50, .45, .43], 1.0, .34)
tint('brown_leather', 'leather_tan', [1.75, 1.42, 1.18], 1.0, .72)
tint('leather_white', 'leather_cream', [1.12, 1.04, .93], .85, .5)
tint('rough_linen', 'linen_grey', [.78, .72, .66], .95, 0)
tint('rough_linen', 'linen_cream', [1.25, 1.17, 1.02], .7, 0)
tint('rough_linen', 'linen_navy', [.10, .14, .28], .9, 0)
tint('poly_wool_herringbone', 'wool', [1.0, .93, .86], .95, .2)
tint('hangar_concrete_floor', 'concrete_dark', [1.15, 1.15, 1.2], .95, .1)
tint('rubber_tiles', 'rubber', [.9, .9, .92], 1.0, 0)
tint('dirty_carpet', 'carpet', [.8, .8, .86], .9, .1)
tint('slab_tiles', 'spare', [1, 1, 1])
tint('large_floor_tiles_02', 'paving', [.85, .86, .9], .95, .2)
tint('asphalt_02', 'asphalt', [.55, .56, .6], 1.0, .2)
tint('white_plaster_02', 'stone', [1.35, 1.27, 1.12], .75, .3)
tint('grass_ground', 'grass', [.75, 1.05, .5], .9, 1.1)
tint('grey_roof_tiles', 'roof', [.6, .66, .74], 1.0, .1)

# travertine: pale stone with soft horizontal bands and pits
b = np.repeat(noise(N, 24, 5, 4)[:, :1], N, 1); b = warp(b, np.zeros((N, N)), (noise(N, 3, 6, 5) - .5) * 60); pits = np.clip((noise(N, 60, 8, 2) - .74) * 6, 0, 1) * np.clip(b * 2 - .8, 0, 1)
save((np.array([.86, .81, .73]) * (.86 + .2 * b[..., None])) * (1 - .4 * pits[..., None]), 'travertine_d')

# the rug: concentric diamonds in ochre and plum, as in the picture
y, x = np.mgrid[0:N, 0:N] / N * 4; d = np.maximum(np.abs((x % 1) - .5), np.abs((y % 1) - .5)) * 2; pile = noise(N, 128, 3, 3)[..., None]
o, p = np.array([.55, .40, .17]), np.array([.17, .10, .13]); band = ((d > .92) | ((d > .62) & (d < .74)) | ((d > .30) & (d < .40)))[..., None]
save(np.where(band, p, o * (.88 + .12 * (d[..., None] < .3))) * (.72 + .56 * pile), 'rug_d')
g = np.gradient(pile[..., 0]); nn = np.dstack([.5 - g[1] * 5, .5 - g[0] * 5, np.ones((N, N)) * .95]); save(nn, 'rug_n')
h = noise(N, 4, 90, 6); save(np.dstack([.30 + .16 * h] * 3), 'polish_r')
print(len(os.listdir(OUT)), 'textures')
