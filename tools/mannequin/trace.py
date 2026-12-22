"""Turns the flat region renders into the SVG body map (anatomy.js) and the shaded renders into its pictures.
Usage: python trace.py <work folder> <repo folder>"""
import sys, json
from pathlib import Path
import numpy as np
from PIL import Image
from contourpy import contour_generator
from scipy.ndimage import gaussian_filter, label

work, repo = Path(sys.argv[1]), Path(sys.argv[2]); order = json.load(open(work / 'ids.json')); K = 2  # flat renders are twice the size of the shaded ones
X0, X1, Y0, Y1 = 90, 630, 10, 1190      # crop, in map units (one unit is one pixel of the shaded render)


def simplify(P, eps):
    """Ramer-Douglas-Peucker on a closed ring."""
    def go(a, b):
        if b <= a + 1: return []
        u = P[b] - P[a]; n = np.hypot(*u); q = P[a + 1:b] - P[a]; d = np.abs(u[0] * q[:, 1] - u[1] * q[:, 0]) / n if n > 1e-9 else np.hypot(q[:, 0], q[:, 1]); i = d.argmax()
        return go(a, a + 1 + i) + [a + 1 + i] + go(a + 1 + i, b) if d[i] > eps else []
    m = np.hypot(*(P - P[0]).T).argmax(); return P[[0] + go(0, m) + [m] + go(m, len(P) - 1)]


def path(mask, sigma=2.0, eps=.9, least=140):
    f = gaussian_filter(np.pad(mask.astype(float), 4), sigma); out = []
    for ring in contour_generator(z=f).lines(.5):
        ring = (ring - 4) / K; a = .5 * abs(np.dot(ring[:-1, 0], ring[1:, 1]) - np.dot(ring[:-1, 1], ring[1:, 0]))
        if a * K * K < least: continue
        p = simplify(ring, eps) - [X0, Y0]; mid = (p + np.roll(p, -1, 0)) / 2; g = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')
        out.append(f'M{g(mid[-1][0])} {g(mid[-1][1])}' + ''.join(f'Q{g(a[0])} {g(a[1])} {g(b[0])} {g(b[1])}' for a, b in zip(p, mid)) + 'Z')
    return ''.join(out)


res = {}
for side in ('front', 'back'):
    im = np.asarray(Image.open(work / f'ids-{side}.png')); a = im[..., 3] > im[..., 3].max() / 2; ids = np.where(a, np.rint(im[..., 0].astype(float) / (65535 if im.dtype == np.uint16 else 255) * 64), 0).astype(int)
    print(side, im.dtype, sorted(set(ids.ravel())))
    parts = {m: path(ids == i + 1) for i, m in enumerate(order)}
    res[side] = {'outline': path(a, 1.5, .7, 400), 'parts': {m: p for m, p in parts.items() if p}}
    Image.open(work / f'map-{side}.png').convert('RGBA').crop((X0, Y0, X1, Y1)).save(repo / f'media/body-{side}.webp', quality=82, method=6)
js = "// Made by tools/mannequin/trace.py from our own mannequin: the outline of every muscle region, front and back. Left and right are one path.\n"
js += f"const ANATOMY = {json.dumps({'w': X1 - X0, 'h': Y1 - Y0, **res}, separators=(',', ':'))};\n"
(repo / 'anatomy.js').write_text(js); print(len(js), {s: list(res[s]['parts']) for s in res})
