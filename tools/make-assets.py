"""PNG belgilar va ijtimoiy tarmoq rasmini yaratadi (icons/*.png, icons/og.png). Ishga tushirish: python tools/make-assets.py"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
S = 4  # silliqlash uchun kattalashtirish
def grad(w, h, c1, c2, c3):
    im = Image.new('RGB', (w, h)); px = im.load()
    for y in range(h):
        for x in range(w):
            t = (x + y) / (w + h)
            a, b, k = (c1, c2, t * 2) if t < .5 else (c2, c3, (t - .5) * 2)
            px[x, y] = tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))
    return im
V, B, C = (167, 139, 250), (109, 139, 255), (34, 211, 238)
def icon(size, maskable=False):
    n = size * S
    bg = grad(n, n, V, B, C)
    m = Image.new('L', (n, n), 0)
    if maskable: m = Image.new('L', (n, n), 255)
    else: ImageDraw.Draw(m).rounded_rectangle([0, 0, n, n], radius=int(n * .22), fill=255)
    out = Image.new('RGBA', (n, n), (0, 0, 0, 0)); out.paste(bg, (0, 0), m)
    d = ImageDraw.Draw(out); k = n / 512
    sc = .72 if maskable else 1.0
    def P(v): return (256 + (v - 256) * sc) * k
    d.rounded_rectangle([P(96), P(96), P(416), P(416)], radius=84 * k * sc, fill=(244, 246, 255))
    ink = (20, 23, 43)
    for cx in (198, 314): d.ellipse([P(cx) - 22 * k * sc, P(226) - 22 * k * sc, P(cx) + 22 * k * sc, P(226) + 22 * k * sc], fill=ink)
    d.arc([P(200), P(236), P(312), P(348)], 20, 160, fill=ink, width=int(20 * k * sc))
    d.line([P(256), P(96), P(256), P(62)], fill=(251, 191, 36), width=int(14 * k * sc))
    d.ellipse([P(256) - 18 * k * sc, P(52) - 18 * k * sc, P(256) + 18 * k * sc, P(52) + 18 * k * sc], fill=(251, 191, 36))
    return out.resize((size, size), Image.LANCZOS)
os.makedirs('icons', exist_ok=True)
for s in (180, 192, 512): icon(s).save(f'icons/icon-{s}.png')
icon(512, True).save('icons/maskable-512.png')
# og.png 1200x630
W, H = 1200, 630
bg = Image.new('RGB', (W, H), (10, 12, 20)); g = grad(W, H, (30, 22, 70), (14, 20, 48), (8, 40, 56)); bg = Image.blend(bg, g, .9)
glow = Image.new('RGB', (W, H), (0, 0, 0)); gd = ImageDraw.Draw(glow); gd.ellipse([700, -150, 1300, 450], fill=(80, 70, 190)); gd.ellipse([-200, 350, 500, 900], fill=(20, 130, 150))
bg = Image.blend(bg, Image.eval(glow.filter(ImageFilter.GaussianBlur(120)), lambda v: v), .45)
d = ImageDraw.Draw(bg)
def font(names, size):
    for n in names:
        for base in ('C:/Windows/Fonts/', ''):
            try: return ImageFont.truetype(base + n, size)
            except Exception: pass
    return ImageFont.load_default()
fb = font(['segoeuib.ttf', 'arialbd.ttf'], 96); fm = font(['segoeui.ttf', 'arial.ttf'], 38); fk = font(['consolab.ttf', 'segoeuib.ttf'], 34)
bg.paste(icon(200), (90, 110), icon(200))
d.text((330, 105), "Tez yozish", font=fb, fill=(244, 246, 255))
d.text((334, 230), "Klaviaturada tez va xatosiz yozishni o'rganing", font=fm, fill=(170, 180, 215))
d.text((334, 285), "Lotin · Yangi alifbo · Кирилл · bepul", font=fm, fill=(120, 135, 190))
keys = "QWERTYUIOP"; x0, y0 = 90, 430
for i, ch in enumerate(keys):
    x = x0 + i * 105
    d.rounded_rectangle([x, y0, x + 92, y0 + 92], radius=20, fill=(24, 28, 52), outline=(70, 80, 140), width=2)
    c = (34, 211, 238) if ch in 'ASDFJKL' or i in (3, 6) else (200, 208, 240)
    d.text((x + 46, y0 + 46), ch, font=fk, fill=c, anchor='mm')
bg.save('icons/og.png', optimize=True)
print('tayyor')
