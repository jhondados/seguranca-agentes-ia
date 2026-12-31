"""Desenha as imagens de marca d'água de cada projeto, em 2880 x 1800, a partir de contas e do contorno real do Brasil."""
import gzip, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
geo, S = Path(sys.argv[1]), Path(sys.argv[2]); W, H = 2880, 1800; rg = np.random.default_rng(11)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
def linha(f, esp): g = np.hypot(*np.gradient(f)); return np.clip(1.2 - np.abs((f + .5) % 1 - .5) / np.maximum(g, 1e-6) / esp, 0, 1)
def pinta(fundo, camadas):
    im = np.ones((H, W, 3), np.float32) * np.array(fundo, np.float32)
    for a, c in camadas: im = im * (1 - a[..., None]) + np.array(c, np.float32) * a[..., None]
    return Image.fromarray(im.clip(0, 255).astype(np.uint8))
def brasil(cx, cy, alt):
    b = gzip.decompress(geo.read_bytes()); nc, nd = np.frombuffer(b, "<i4", 2); cab = np.frombuffer(b, "<i4", nc, 8); d = np.frombuffer(b, "<i2", nd, 8 + 4 * nc); i = k = 0; A = []
    while i < nc:
        q = cab[i + 1]; i += 2
        for _ in range(q): t, x0, y0 = cab[i:i + 3]; i += 3; A.append(np.vstack([[0, 0], d[k:k + 2 * (t - 1)].reshape(-1, 2)]).cumsum(0) + [x0, y0]); k += 2 * (t - 1)
    e = alt / 39000; m, l = Image.new("L", (W, H)), Image.new("L", (W, H)); dm, dl = ImageDraw.Draw(m), ImageDraw.Draw(l)
    for p in A:
        z = [(cx + (x + 54000) * e * .966, cy - (y + 14300) * e) for x, y in p]; dm.polygon(z, fill=255); dl.line(z, fill=255, width=3)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(2)), np.float32) / 255, np.asarray(l.filter(ImageFilter.GaussianBlur(1)), np.float32) / 255
def brilho(cx, cy, r): return np.exp(-((X - cx) ** 2 + (Y - cy) ** 2) / (2 * r * r))
def salva(im, n): im.save(S / n, quality=86, method=6); print(n, (S / n).stat().st_size // 1024, "KB")
qual = sys.argv[3]
if qual == "radar":     # varredura sobre o contorno do país
    cx, cy = 2010, 880; r, a = np.hypot(X - cx, Y - cy), np.arctan2(Y - cy, X - cx); m, l = brasil(cx, cy, 1500); cone = (((a + .9) % (2 * np.pi)) / (2 * np.pi)) ** 5 * (r < 1240)
    aneis = linha(r / 155, 1.5) * (r < 1240); raios = np.clip(1.4 - np.abs(np.sin(a * 6)) * r / 6 / 1.2, 0, 1) * (r < 1240) * (r > 40); alvos = sum(brilho(cx + q * np.cos(t), cy + q * np.sin(t), z) for q, t, z in zip(rg.uniform(150, 1000, 34), rg.uniform(0, 6.28, 34), rg.uniform(5, 13, 34)))
    im = pinta((244, 248, 254), [(brilho(cx, cy, 900) * .5, (206, 225, 252)), (m * .30, (132, 172, 240)), (cone * .42, (66, 133, 247)), (aneis * .34, (43, 108, 240)), (raios * .2, (43, 108, 240)), (l * .4, (29, 94, 216)), (np.clip(alvos, 0, 1) * .75, (15, 157, 138))]); salva(im, "marca.webp")
elif qual == "robo":    # duas ondas de voz que se encontram: a de quem pede e a de quem engana
    f = np.zeros((H, W), np.float32); cam = [(brilho(500, 420, 700) * .55, (252, 225, 200)), (brilho(2350, 1200, 820) * .55, (205, 222, 252))]
    for i in range(46):
        t = i / 45; y = 260 + 1280 * t; amp = 210 * np.exp(-((t - .5) / .27) ** 2); y1 = y + amp * np.sin(X[0] / 190 + i * .16) * np.exp(-((X[0] - 760) / 640) ** 2) + amp * .8 * np.sin(X[0] / 118 - i * .21) * np.exp(-((X[0] - 2160) / 560) ** 2); d = np.abs(Y - y1[None, :]) / np.sqrt(1 + np.gradient(y1)[None, :] ** 2); f = np.maximum(f, np.clip(1.9 - d, 0, 1))
    mix = np.clip((X - 900) / 1100, 0, 1); cam += [(f * (1 - mix) * .62, (224, 117, 26)), (f * mix * .55, (43, 108, 240))]; salva(pinta((251, 250, 248), cam), "marca.webp")
else:                    # digital formada por curvas de nível
    cx, cy = 2060, 900; dx, dy = (X - cx) / 1.0, (Y - cy) / 1.28; r = np.hypot(dx, dy); a = np.arctan2(dy, dx); n = sum(z * np.sin(X / p + q) * np.cos(Y / (p * 1.3) + q * 2) for p, q, z in ((230, .4, .55), (117, 2.1, .32), (410, 4.2, .9)))
    f = r / 27 + n * 1.25 + 1.5 * np.sin(a * 2 + r / 330); lar = 3.1 + 1.2 * np.sin(a * 3 + r / 90); lin = np.clip(lar - np.abs((f + .5) % 1 - .5) / np.maximum(np.hypot(*np.gradient(f)), 1e-6), 0, 1); quebra = np.clip(3.2 * np.sin(a * 23 + r / 17) + 2.9, 0, 1); borda = np.clip((820 - r) / 170, 0, 1)
    ton = np.clip((Y - 250) / 1300, 0, 1); im = pinta((248, 247, 254), [(brilho(cx, cy, 760) * .55, (224, 216, 251)), (brilho(420, 1500, 620) * .4, (208, 226, 252)), (lin * quebra * borda * (1 - ton) * .5, (43, 108, 240)), (lin * quebra * borda * ton * .5, (138, 79, 214))]); salva(im, "marca.webp")
