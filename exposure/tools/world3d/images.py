# The printed things in the 3D world (covers, shirts, posters, screens), drawn here and written to public/world3d/img.
import os, sys, math, random, io
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
HERE = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(HERE, '../../public'); OUT = PUB + '/world3d/img'; os.makedirs(OUT, exist_ok=True)
FONTS = os.path.join(HERE, '../../node_modules/@fontsource-variable'); _c = {}
def font(px, w=700, fam='inter-tight'):
    k = (px, w, fam)
    if k not in _c:
        from fontTools.ttLib import TTFont
        p = f'/tmp/{fam}.ttf'
        if not os.path.exists(p): f = TTFont(f'{FONTS}/{fam}/files/{fam}-latin-wght-normal.woff2'); f.flavor = None; f.save(p)
        t = ImageFont.truetype(p, px); t.set_variation_by_axes([w]); _c[k] = t
    return _c[k]
def new(w, h, c): im = Image.new('RGB', (w, h), c); return im, ImageDraw.Draw(im)
def save(im, n, q=88): im.convert('RGB').save(f'{OUT}/{n}.webp', quality=q, method=6)
def mid(d, xy, t, f, c, **k): d.text(xy, t, font=f, fill=c, anchor='mm', **k)
def covers():
    im, d = new(480, 360, '#f1ede6'); d.ellipse([170, 70, 330, 230], outline='#1c1a19', width=3); d.arc([120, 110, 380, 330], 200, 340, fill='#1c1a19', width=14); mid(d, (240, 300), 'STORY BEFORE SPORT', font(26, 700), '#1c1a19'); save(im, 'cover1')
    im, d = new(480, 360, '#efeae0'); mid(d, (240, 90), 'TRIBUNE', font(74, 800), '#17120f'); d.line([90, 150, 390, 150], fill='#17120f', width=3); mid(d, (240, 200), 'Sport · Fashion · Culture', font(26, 500), '#17120f'); save(im, 'cover2')
    im, d = new(340, 460, '#f4f1ec'); d.ellipse([100, 120, 240, 260], fill='#18161a'); d.polygon([(170, 190), (270, 330), (90, 340)], fill='#18161a'); d.ellipse([150, 160, 215, 225], fill='#f4f1ec'); save(im, 'art1')
    im, d = new(360, 520, '#f4f1ec'); d.arc([80, 120, 300, 420], 90, 330, fill='#6d6257', width=16); d.line([120, 380, 260, 150], fill='#1a1716', width=5); save(im, 'art2')
ALL = [covers]
def shirt(name, base, back_name, num, ink, w=1000, h=950, stripes=None, sleeves=None, trim=None, outline=None, extra=None):
    im, d = new(w, h, base)
    if stripes:
        n = 7; x0, x1 = w * .2, w * .8
        for i in range(n):
            if i % 2: d.rectangle([x0 + (x1 - x0) * i / n, 0, x0 + (x1 - x0) * (i + 1) / n, h], fill=stripes)
    if sleeves: d.polygon([(0, 0), (w * .28, 0), (w * .215, h * .3), (w * .215, h * .5), (0, h * .5)], fill=sleeves); d.polygon([(w, 0), (w * .72, 0), (w * .785, h * .3), (w * .785, h * .5), (w, h * .5)], fill=sleeves)
    if trim: d.line([(0, h * .345), (w * .115, h * .425)], fill=trim, width=34); d.line([(w, h * .345), (w * .885, h * .425)], fill=trim, width=34); d.arc([w * .36, -h * .09, w * .64, h * .05], 0, 180, fill=trim, width=20)
    f = font(74, 800); tw = [d.textlength(c, font=f) for c in back_name]; tot = sum(tw); k = min(1, 430 / tot); f = font(int(74 * k), 800); tw = [d.textlength(c, font=f) for c in back_name]; x = w / 2 - sum(tw) / 2
    for c, t in zip(back_name, tw):  # the name bends a little over the shoulders
        q = (x + t / 2 - w / 2) / 215; d.text((x + t / 2, h * .185 + q * q * 20), c, font=f, fill=ink, anchor='mm', stroke_width=3 if outline else 0, stroke_fill=outline); x += t
    d.text((w / 2, h * .41), num, font=font(330, 800), fill=ink, anchor='mm', stroke_width=9 if outline else 0, stroke_fill=outline)
    if extra: extra(d, w, h)
    # the weave, and a soft crease or two
    r = random.Random(num); sh = Image.new('L', (w, h), 128); s = ImageDraw.Draw(sh)
    for _ in range(26): a, b = r.uniform(0, w), r.uniform(h * .2, h); L = r.uniform(100, 360); s.line([a, b, a + r.uniform(-60, 60), b + L], fill=r.choice((104, 150)), width=r.randint(8, 26))
    sh = sh.filter(ImageFilter.GaussianBlur(22)); im = ImageChops.multiply(im, Image.merge('RGB', [sh.point(lambda v: min(255, int(v * 1.95)))] * 3)); save(im, name)
def shirts():
    shirt('shirt_foden', '#79b8e2', 'FODEN', '47', '#ffffff', trim='#1f3a63', outline='#1f3a63'); shirt('shirt_yamal', '#a11a3c', 'LAMINE YAMAL', '10', '#f4c63d', stripes='#1d3f94', sleeves='#a11a3c', trim='#1d3f94'); shirt('shirt_bruno', '#d3131f', 'BRUNO G.', '39', '#ffffff', sleeves='#f3f1ee', trim='#d3131f')
    im, d = new(300, 1300, '#c3121c')
    for x in (30, 255): d.rectangle([x, 0, x + 16, 1300], fill='#f4f1ea')
    t = Image.new('RGBA', (640, 170), (0, 0, 0, 0)); ImageDraw.Draw(t).text((320, 85), 'CREWE', font=font(170, 800), fill='#f7f4ee', anchor='mm'); t = t.rotate(90, expand=True); im.paste(t, (65, 60), t); im.paste(t, (65, 740 + 20), t) if 0 else None
    d.ellipse([55, 760, 245, 950], fill='#f7f4ee'); d.ellipse([72, 777, 228, 933], fill='#c3121c'); d.ellipse([96, 801, 204, 909], fill='#f0c341'); mid(d, (150, 855), 'CREWE', font(28, 800), '#7a0d12')
    for y in (1010, 1050): d.rectangle([0, y, 300, y + 18], fill='#f4f1ea')
    save(im, 'scarf')
def screens():
    im, d = new(960, 620, '#0a1330')
    for y in range(620): k = y / 620; d.line([0, y, 960, y], fill=(int(10 + 28 * k), int(19 + 60 * k), int(48 + 110 * k)))
    d.ellipse([560, 110, 1040, 590], fill='#2f6fd8'); d.ellipse([640, 60, 1040, 460], fill='#7fb4f2'); im = im.filter(ImageFilter.GaussianBlur(40)); d = ImageDraw.Draw(im); d.text((70, 250), 'Matt King', font=font(110, 700), fill='#f3f8fc'); d.text((76, 392), 'Sport, and everything around it', font=font(34, 500), fill='#cfe0f2'); save(im, 'screen')
    im, d = new(700, 420, '#0c0f14'); d.rounded_rectangle([30, 30, 330, 390], 24, fill='#171c25'); d.arc([80, 90, 280, 290], 140, 400, fill='#e23c33', width=22); mid(d, (180, 190), '5.0', font(76, 800), '#f3f6fa'); mid(d, (180, 335), 'km', font(34, 600), '#93a0b2')
    for i in range(12): d.rounded_rectangle([370 + i * 25, 330 - int(60 + 130 * abs(math.sin(i * .7))), 388 + i * 25, 330], 6, fill='#e23c33' if i == 7 else '#334055')
    save(im, 'run')
def prints():
    im, d = new(700, 700, '#131316'); r = random.Random(3); h = Image.new('L', (700, 700), 0); g = ImageDraw.Draw(h); g.rectangle([150, 130, 550, 520], fill=70)
    for _ in range(420): a = r.uniform(0, 6.283); q = r.uniform(20, 190); x, y = 350 + math.cos(a) * q, 330 + math.sin(a) * q * .95; g.arc([x - 40, y - 40, x + 40, y + 40], r.uniform(0, 360), r.uniform(90, 500), fill=r.randint(90, 255), width=4)
    h = h.filter(ImageFilter.GaussianBlur(1.2)); im.paste(Image.new('RGB', im.size, '#d8d4cc'), (0, 0), h); mid(ImageDraw.Draw(im), (350, 590), 'RACE WEEKEND', font(46, 800), '#d8d4cc'); save(im, 'tee')
    im, d = new(760, 1080, '#d9b98a'); d.rectangle([0, 0, 760, 560], fill='#e2a24a'); d.polygon([(0, 560), (300, 430), (760, 520), (760, 760), (0, 760)], fill='#c1502b'); d.polygon([(0, 1080), (0, 760), (760, 640), (760, 1080)], fill='#3a2c26'); d.polygon([(120, 850), (250, 770), (470, 760), (640, 830), (660, 900), (110, 910)], fill='#b3161d'); d.ellipse([170, 850, 280, 960], fill='#151212'); d.ellipse([500, 850, 610, 960], fill='#151212'); d.ellipse([355, 710, 435, 790], fill='#f1e8d8'); mid(d, (380, 110), 'GRAND PRIX', font(104, 800), '#3a2018'); mid(d, (380, 205), 'DE MONACO', font(80, 800), '#8d1f18'); mid(d, (380, 1020), '1969', font(90, 800), '#f1e8d8'); save(im, 'poster')
    im, d = new(900, 420, '#f5f3ee'); d.polygon([(40, 40), (40, 380), (860, 210)], fill='#1a4a35'); d.polygon([(40, 40), (40, 380), (110, 365), (110, 55)], fill='#f4f1e8'); d.text((150, 210), 'WEBBER', font=font(118, 800), fill='#f4f1e8', anchor='lm'); d.rectangle([22, 30, 40, 390], fill='#c79a58'); save(im, 'pennant')
def papers():
    im, d = new(620, 860, '#f1ece2'); d.rectangle([0, 0, 620, 560], fill='#c3202a'); d.polygon([(0, 560), (0, 390), (620, 250), (620, 560)], fill='#8f1420')
    d.polygon([(70, 470), (170, 420), (300, 395), (430, 400), (560, 455), (560, 490), (70, 495)], fill='#f4f1ea'); d.polygon([(260, 395), (300, 350), (350, 350), (385, 398)], fill='#16161a'); [d.ellipse([x - 46, 446, x + 46, 538], fill='#101013') for x in (150, 490)]; [d.ellipse([x - 20, 472, x + 20, 512], fill='#8b8d92') for x in (150, 490)]; d.rectangle([60, 372, 130, 392], fill='#16161a')
    mid(d, (310, 110), 'MONACO', font(128, 800), '#f4f1ea'); mid(d, (310, 200), 'RACE WEEKEND', font(50, 700), '#f4f1ea'); mid(d, (310, 660), 'Official programme', font(48, 700), '#16161a'); mid(d, (310, 740), 'Practice · Qualifying · Race', font(30, 500), '#5a544a'); save(im, 'programme')
def street():
    im, d = new(700, 560, '#f4f3ee'); d.ellipse([90, 20, 610, 540], fill='#d11f2a'); d.ellipse([190, 120, 510, 440], fill='#f4f3ee'); d.rectangle([0, 215, 700, 345], fill='#1b2f7d'); mid(d, (350, 280), 'UNDERGROUND', font(84, 700), '#ffffff'); save(im, 'roundel')
    im, d = new(850, 150, '#1b2f7d'); mid(d, (425, 76), 'UNDERGROUND', font(104, 700), '#ffffff'); save(im, 'ugtext')
    im, d = new(700, 160, '#0b0b0d'); mid(d, (400, 82), 'Piccadilly Circus', font(74, 700), '#ffd98a'); mid(d, (72, 82), '80', font(100, 800), '#ffd98a'); save(im, 'blind')
    im, d = new(300, 90, '#ff9d1e'); mid(d, (150, 46), 'TAXI', font(74, 800), '#1a1005'); save(im, 'taxi')
    im, d = new(420, 600, '#f3f0e8'); mid(d, (210, 70), 'THE DAILY', font(58, 800), '#16161a'); d.rectangle([20, 110, 400, 114], fill='#16161a'); [mid(d, (210, 190 + i * 88), w, font(80, 800), '#16161a') for i, w in enumerate(('SPORT', 'MEETS', 'CULTURE'))]; d.rectangle([30, 430, 390, 570], fill='#23409c'); save(im, 'news')
    im, d = new(900, 130, '#121214'); mid(d, (450, 66), 'THE COUTURE CLUB', font(64, 600), '#f4efe6'); save(im, 'shopsign')
ALL += [shirts, screens, prints, papers, street]
if __name__ == '__main__':
    for f in ALL:
        if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]: f(); print(f.__name__)
