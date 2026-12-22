# Portrait photo -> darkness map for tools/portrait.mjs. python3 tools/darkness.py portrait.jpg dark.raw
import sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
i = Image.open(sys.argv[1]).convert('RGB').crop((190, 130, 895, 1000)).resize((564, 696))
a = np.asarray(i).astype(float) / 255; r, g, b = a[..., 0], a[..., 1], a[..., 2]
bg = ((b - r) > 0.03) & (b > 0.2)                      # the blue studio backdrop...
M = np.asarray(Image.fromarray((bg * 255).astype('uint8')).filter(ImageFilter.MedianFilter(9))) > 127
H, W = M.shape; out = np.zeros_like(M)                 # ...but only where it reaches the edge of the frame
q = deque([(0, x) for x in range(W) if M[0, x]] + [(y, x) for y in range(H) for x in (0, W - 1) if M[y, x]])
while q:
    y, x = q.popleft()
    if out[y, x]: continue
    out[y, x] = True
    q.extend((v, u) for v, u in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)) if 0 <= v < H and 0 <= u < W and M[v, u] and not out[v, u])
L = .3 * r + .59 * g + .11 * b
blur = lambda s: np.asarray(Image.fromarray((L * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(s))).astype(float) / 255
F = np.clip(L + 0.9 * (blur(3) - blur(26)), 0, 1)      # push the eyes, nose and mouth
D = np.clip((0.74 - F) / 0.56, 0, 1) ** 1.5
yy, xx = np.mgrid[0:H, 0:W]; yy = yy / H; xx = xx / W
skin = (r > b * 1.12) & (L > .16)
cloth = ~skin & (yy > .52)
hair = ~skin & (yy < .36)
D = np.where(cloth, np.minimum(D, .30), np.where(hair, np.minimum(D, .4), D))
fade = np.clip((.99 - yy - .34 * np.clip(xx - .45, 0, 1)) / .2, 0, 1)   # thin out towards the bottom corner, no hard edge
D = (D + .010) * fade
D[out] = 0
open(sys.argv[2], 'wb').write((np.clip(D, 0, 1) * 255).astype('uint8').tobytes())
