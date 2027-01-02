# Slide 1 of the intro: the light is pulled off the edge of Matt's face, row by row, and fades out to the left.
# Usage, from exposure/:  python3 tools/carousel/intro-light.py
import numpy as np
from PIL import Image, ImageFilter
W, H, K, OX, OY = 1080, 1350, .83, -246, -30
RED = np.array([226, 11, 33], float)
im = Image.open('public/photos/about-portrait.webp').convert('RGBA'); im = im.resize((int(im.width * K), int(im.height * K)), Image.LANCZOS)
layer = Image.new('RGBA', (W, H)); layer.paste(im, (OX, OY))
a = np.asarray(layer, float); rgb, al = a[..., :3], a[..., 3] / 255
rng = np.random.default_rng(4)
def smooth(v, n): k = np.hanning(n + 2)[1:-1]; k /= k.sum(); return np.convolve(np.pad(v, n, mode='edge'), k, 'same')[n:-n]
edge = np.array([np.argmax(r > .9) if (r > .9).any() else W for r in al], float)
lo = int(np.argmax(edge < W)); edge[:lo] = edge[lo]
edge = np.minimum(smooth(edge, 9), W - 1)
y = np.arange(H)
wob = .5 + .27 * np.sin(y / 61) + .16 * np.sin(y / 19 + 2) + .07 * np.sin(y / 5)
# colour of each row: taken from the face, a wandering distance in from its edge
src = np.clip(edge + 60 + 190 * wob, 0, W - 1).astype(int)
col = np.stack([[rgb[j, max(0, src[j] - 6):src[j] + 7, c].mean() for j in y] for c in range(3)], 1)
col = np.stack([smooth(col[:, c], 5) for c in range(3)], 1)
g = col.mean(1); g = np.clip((g - g.min()) / (np.ptp(g) + 1e-6), 0, 1) ** .85
fine = smooth(rng.random(H), 3); g = np.clip((g * (.6 + .8 * fine) - .16) * 1.5, 0, 1)
col = (10 + 238 * g)[:, None] * np.array([1, .985, .98])
# how far each strand runs, and how strong it is
reach = edge * (.8 + .75 * smooth(rng.random(H), 11)) + 160 * wob
env = np.clip((y - 40) / 190, 0, 1) * np.clip((1010 - y) / 300, 0, 1); env = env * env * (3 - 2 * env)
strand = np.clip(.5 + 1.1 * (smooth(rng.random(H), 7) - .32), .35, 1)
x = np.arange(W)[None, :]; d = np.clip((edge[:, None] - x) / reach[:, None], 0, None)
A = np.where(x <= edge[:, None] + 220, np.clip(1 - d, 0, 1) ** .9, 0) * (env * strand)[:, None]
A = np.clip(A * 1.25, 0, 1)
out = RED[None, None] * (1 - A[..., None]) + col[:, None] * A[..., None]
out = np.asarray(Image.fromarray(out.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)), float)
# only the very edge of the head joins the light. The face stays sharp
inn = np.clip((x - edge[:, None]) / (10 + 26 * wob[:, None]), 0, 1); soft = 1 - (1 - inn) ** 1.5
mix = 1 - (1 - soft) * (env * .6)[:, None]
face = rgb * mix[..., None] + col[:, None] * (1 - mix[..., None])
out = out * (1 - al[..., None]) + face * al[..., None]
Image.fromarray(out.clip(0, 255).astype('uint8')).save('social/about-matt/cover-light.png')
