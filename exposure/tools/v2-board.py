"""Paints v2's two takeovers onto the curved Piccadilly screens (the same panel points as src/world/rooms.js).
Writes public/v2/board-matt.webp and board-close.webp: just the screens, on a transparent ground, three times the room's
resolution so the camera can push right in. Run it again if the artwork changes: python3 tools/v2-board.py"""
from PIL import Image, ImageDraw, ImageFont
import numpy as np, os
R = os.path.join(os.path.dirname(__file__), '..'); K = 4; AW, AH = 840 * K, 440 * K
F = '/usr/share/fonts/opentype/inter/InterDisplay-%s.otf'
RED, ICE = (209, 10, 30), (247, 241, 232)
X0, Y0, X1, Y1 = 59, -4, 96.5, 49          # the part of the picture the overlay covers, in %
S = 60; W, H = int((X1 - X0) * S), int((Y1 - Y0) * S * .558)
P = [((0, 0, 170, 440), [(59.55, -3.2), (67.1, -3.2)], [(59.45, 29.4), (66.8, 35.6)]),
     ((170, 0, 200, 440), [(67.1, 3.7), (75.25, 9.05)], [(66.85, 35.75), (74.85, 42.9)]),
     ((370, 0, 470, 250), [(74.95, 8.95), (76, 9.86), (78, 10.57), (80, 10.99), (82, 11.34), (84, 11.56), (86, 11.7), (88, 11.7), (90, 11.51), (92, 11.23), (94, 10.7), (96.05, 9.72)],
      [(74.95, 27.7), (78, 29.39), (80, 30.29), (82, 30.89), (84, 31.34), (86, 31.59), (88, 31.59), (90, 31.34), (92, 30.81), (94, 30.02), (95.75, 28.94)]),
     ((370, 250, 235, 190), [(74.95, 27.7), (78, 29.39), (80, 30.29), (82, 30.89), (84, 31.34), (85.85, 31.59)], [(74.8, 42.92), (76, 44.09), (78, 45.43), (80, 46.33), (82, 47.1), (84, 47.54), (85.7, 47.76)]),
     ((605, 250, 235, 190), [(85.85, 31.59), (88, 31.59), (90, 31.34), (92, 30.81), (94, 30.02), (95.6, 29.05)], [(85.7, 47.76), (88, 47.54), (90, 47.13), (92, 46.51), (94, 45.43), (95.15, 44.62)])]

def warp(art):
    a = np.asarray(art.convert('RGB')).astype(np.float32); out = np.zeros((H, W, 4), np.float32)
    yy, xx = np.mgrid[0:H, 0:W]; px = X0 + xx / S; py = Y0 + yy / (S * .558)
    for (rx, ry, rw, rh), t, b in P:
        t, b = np.array(t), np.array(b); top = np.interp(px, t[:, 0], t[:, 1]); bot = np.interp(px, b[:, 0], b[:, 1]); v = (py - top) / (bot - top)
        l = t[0, 0] + (b[0, 0] - t[0, 0]) * v; r = t[-1, 0] + (b[-1, 0] - t[-1, 0]) * v; u = (px - l) / (r - l)
        m = (u >= .004) & (u <= .996) & (v >= .004) & (v <= .996)
        ax = np.clip((rx + u * rw) * K, 0, AW - 1).astype(int); ay = np.clip((ry + v * rh) * K, 0, AH - 1).astype(int)
        out[m, :3] = a[ay[m], ax[m]]; out[m, 3] = 255
    return Image.fromarray(out.astype(np.uint8), 'RGBA').resize((W, H), Image.LANCZOS)

def ground():
    g = Image.new('RGB', (AW, AH), RED); d = np.asarray(g).astype(np.float32); y, x = np.mgrid[0:AH, 0:AW]
    k = 1.12 - .42 * np.hypot((x / AW - .35), (y / AH - .3)); return Image.fromarray(np.clip(d * k[..., None], 0, 255).astype(np.uint8))
def finish(im): # a fine screen texture, so it reads as light and not print
    a = np.asarray(im).astype(np.float32); a[::4] *= .9; a[:, ::4] *= .93; return Image.fromarray(np.clip(a * 1.06, 0, 255).astype(np.uint8))

m = ground(); p = Image.open(f'{R}/public/photos/about-portrait.webp').convert('RGBA'); h = int(AH * 1.12); p = p.resize((h, h), Image.LANCZOS)
m.paste(p, (AW - h, AH - h + int(AH * .06)), p); d = ImageDraw.Draw(m)
f = ImageFont.truetype(F % 'SemiBold', 150 * K); d.text((192 * K, 52 * K), 'Matt', font=f, fill=ICE); d.text((192 * K, 196 * K), 'King', font=f, fill=ICE)
c = ground(); d = ImageDraw.Draw(c); f = ImageFont.truetype(F % 'SemiBold', 122 * K); d.text((190 * K, 66 * K), 'Your brand', font=f, fill=ICE); d.text((190 * K, 206 * K), 'here.', font=f, fill=ICE)
for n, im in (('matt', m), ('close', c)):
    w = warp(finish(im)); w.save(f'{R}/public/v2/board-{n}.webp', quality=84); print(n, w.size, os.path.getsize(f'{R}/public/v2/board-{n}.webp'))
t = Image.open(f'{R}/public/rooms/piccadilly.webp').convert('RGBA'); 
for n in ('matt', 'close'):
    w = Image.open(f'{R}/public/v2/board-{n}.webp'); q = t.copy(); q.alpha_composite(w.resize((int(W / 3), int(H / 3))).crop((0, int(4 * 11.16), int(W / 3), int(H / 3))), (int(X0 * 20), 0)); q.convert('RGB').resize((1000, 558)).save(f'/tmp/claude-0/s/551250230321/scratchpad/audit/b-{n}.jpg')
