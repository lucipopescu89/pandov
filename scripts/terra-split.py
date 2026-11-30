"""
The homepage's new opening, "the ground" (2026-11-29): pendants rising out of
the cracks of the author's rendered terrain. Writes the pictures the page
draws and lib/terra-scene.json, where each of them lies.

    python3 scripts/terra-split.py "<folder NEW HOMEPAGE>"

The folder is the author's: two layers of one render, 3522 x 3000 ("FUNDALUL
INDEPARTAT.png", the far wall; "PRIM PLAN.png", the ground, clear above the
horizon), each pendant as a whole-frame PNG standing where it stands
("Front_*.png" the collections' pieces, "*_spate.png" and "9.png" the ones far
back), "umbra generica.png" (Emperor's shadow on the ground, the one every
pendant's shadow is drawn from), "limite iesire pamant.svg" (a line along the
lip of the crack each pendant comes out of, drawn in Figma over the render),
"TRASEE FUNDAL.svg" (the lines on the far wall the gold dots travel) and
"homepage_new_mobile.png" (what a phone shows: found in the render by itself).

Everything stays in the render's own pixels (3522 x 3000); the page lays the
pictures by percentages of that frame, so each picture may be at any size.

Needs numpy, scipy, scikit-image, opencv and Pillow (with AVIF).
"""
import glob, json, math, os, re, sys
import numpy as np
from PIL import Image, ImageFilter
import cv2

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(HERE, 'grain-lines'))
import importlib.util
spec = importlib.util.spec_from_file_location('ff', os.path.join(HERE, 'grain-lines', 'from-figma.py'))
F = importlib.util.module_from_spec(spec); spec.loader.exec_module(F)

SRC = sys.argv[1].rstrip('/\\') + '/'
OUT = os.path.join(ROOT, 'public', 'images', 'home', 'terra')
os.makedirs(OUT, exist_ok=True)
W, H = 3522, 3000
DESK_W = 2800                       # the two layers on a computer: 2800 wide
PHONE_K = 0.7                       # on a phone: the window at 0.7 of the render

# The collections' pieces: file, name, page.
FRONT = [
    ('Front_Waterfall.png', 'Waterfall', '/body/second-wind/waterfall'),
    ('Front_Chaos.png', 'Chaos', '/body/second-wind/chaos'),
    ('Front_Satori2.png', 'Satori II', '/body/satori/satori-2'),
    ('Front_Silence.png', 'Silence', '/body/second-wind/silence'),
    ('FrontSatori1.png', 'Satori I', '/body/satori/satori-1'),
    ('Front_Emperor.png', 'Emperor of Nothingness', '/body/second-wind/emperor'),
    ('Front_MotherNature.png', 'Mother Nature', '/body/second-wind/mother-nature'),
    ('Front_Satori4.png', 'Satori IV', '/body/satori/satori-4'),
    ('Front_satori3.png', 'Satori III', '/body/satori/satori-3'),
    ('Front_presence.png', 'Presence', '/body/second-wind/presence'),
]
BACK = sorted(glob.glob(SRC + '*_spate.png')) + [SRC + '9.png']
# The collections' pieces are lifted a little (2026-11-29, the author's asking:
# "a little more gamma and exposure, especially Emperor"): exposure in stops,
# applied to the light (linear), with a soft shoulder so the gold's highlights
# do not burn out, then gamma on the picture's values (above 1 lifts the
# middle tones). Baked into the files, so the page pays nothing for it.
TONE = {'exposure': 0.25, 'gamma': 1.12}
TONE_FOR = {'Front_Emperor.png': {'exposure': 0.45, 'gamma': 1.22}}


def tone(im, exposure, gamma):
    a = np.asarray(im).astype(np.float64) / 255
    rgb, al = a[..., :3], a[..., 3:]
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    lin = lin * 2 ** exposure
    knee = 0.8                                         # the shoulder
    over = lin > knee
    lin[over] = knee + (1 - knee) * (1 - np.exp(-(lin[over] - knee) / (1 - knee)))
    srgb = np.where(lin <= 0.0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - 0.055)
    srgb = np.clip(srgb, 0, 1) ** (1 / gamma)
    out = np.concatenate([srgb, al], axis=2)
    return Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA')
# 4_spate.png was moved in Figma after it was exported: in the phone's frame
# it stands 373 px left and 12 down of where the PNG has it, over the lip line
# drawn for it (x 2029-2095). Measured by matching the PNG in the phone frame.
SHIFT = {'4_spate.png': (-373, 12)}


def save_webp(im, name, q=88):
    im.save(os.path.join(OUT, name), 'WEBP', quality=q, method=6, alpha_quality=90)
    return name


def save_avif(im, name, q=72):
    im.save(os.path.join(OUT, name), 'AVIF', quality=q, subsampling='4:4:4', speed=4)
    return name


# --- the phone's window: where homepage_new_mobile.png lies in the render ----
far = Image.open(SRC + 'FUNDALUL INDEPARTAT.png').convert('RGB')
ground = Image.open(SRC + 'PRIM PLAN.png').convert('RGBA')
comp = far.convert('RGBA'); comp.alpha_composite(ground)
mob = cv2.cvtColor(np.array(Image.open(SRC + 'homepage_new_mobile.png').convert('RGB')), cv2.COLOR_RGB2GRAY)
g = cv2.cvtColor(np.array(comp.convert('RGB')), cv2.COLOR_RGB2GRAY)
r = cv2.matchTemplate(g, mob, cv2.TM_CCOEFF_NORMED)
_, score, _, loc = cv2.minMaxLoc(r)
PW = {'x': loc[0], 'y': loc[1], 'w': mob.shape[1], 'h': mob.shape[0]}
print('phone window', PW, f'(match {score:.3f})')

# --- the two layers ------------------------------------------------------------
gb = ground.getbbox()                 # the ground is clear above the horizon
GT = gb[1]
k = DESK_W / W
save_avif(far.resize((DESK_W, round(H * k)), Image.LANCZOS), 'far.avif', 80)
save_webp(ground.crop((0, GT, W, H)).resize((DESK_W, round((H - GT) * k)), Image.LANCZOS), 'ground.webp', 84)
# A phone shows the window's width and the render's whole height (2026-11-29,
# the author's second brief: the whole of the wall, not only the window's).
fy0 = 0
pf = (PW['x'], 0, PW['x'] + PW['w'], H)
pg = (PW['x'], GT, PW['x'] + PW['w'], H)
save_avif(far.crop(pf).resize((round(PW['w'] * PHONE_K), round((pf[3] - pf[1]) * PHONE_K)), Image.LANCZOS), 'far-phone.avif', 80)
save_webp(ground.crop(pg).resize((round(PW['w'] * PHONE_K), round((pg[3] - pg[1]) * PHONE_K)), Image.LANCZOS), 'ground-phone.webp', 84)

# --- the lips of the cracks -----------------------------------------------------
svg = open(SRC + 'limite iesire pamant.svg', encoding='utf-8').read()
lips = []
for m in re.finditer(r'<path ([^>]*)/?>', svg):
    d = re.search(r'\bd="([^"]+)"', m.group(1)).group(1)
    for p in F.subpaths(d, seg=8):
        q = F.rdp(np.asarray(p, float), 0.6)
        q = q[np.argsort(q[:, 0])]
        lips.append(q)


def lip_y(q, x):
    """The lip's height at x, flat past its ends."""
    return float(np.interp(x, q[:, 0], q[:, 1]))


# --- Emperor's shadow, the one all are drawn from ------------------------------
sh = Image.open(SRC + 'umbra generica.png').convert('RGBA')
sb = sh.getbbox(); PAD = 8
shc = sh.crop((sb[0] - PAD, sb[1] - PAD, sb[2] + PAD, sb[3] + PAD))
save_webp(shc, 'shadow.webp', 90)
soft = shc.crop((0, 0, shc.width, shc.height))
big = Image.new('RGBA', (shc.width + 40, shc.height + 40), (32, 32, 32, 0)); big.paste(soft, (20, 20))
a = big.split()[-1].filter(ImageFilter.GaussianBlur(4))
big.putalpha(a)
save_webp(big, 'shadow-soft.webp', 90)
SH = {'x0': sb[0] - PAD, 'y0': sb[1] - PAD, 'w': shc.width, 'h': shc.height}

# --- the pendants ---------------------------------------------------------------
def tip_of(alpha):
    ys, xs = np.nonzero(alpha > 128)
    yb = ys.max(); return float(xs[ys >= yb - 2].mean()), float(yb)

# Small dark silhouettes on the dark hill on the left (2026-11-29, the
# author's asking: "approximations of silhouettes like the two far ones there,
# smaller and darker, rising like the others"). Not renders: each is one of
# the author's pendants, made small, darkened (`HILL_LIGHT`, the far ones'
# brightness), blurred (`HILL_BLUR`, the depth of field the far ones have)
# and stood with its tip at x, y in the render, `h` tall; some mirrored. They
# come up with the far ones (they are the farthest), and have no link.
HILL = [
    # source, tip x, tip y, height, mirrored
    # (moved up the slope and made about 0.7 as tall the same afternoon, the
    # author's asking; each top stays under the hill's ridge)
    # (and smaller again, and more blurred, a minute later; then, the
    # author's asking, higher and in one line, one after another along the
    # ridge: every 180px across, each tip `HILL_UNDER_RIDGE` under the ridge)
    ('Front_Silence.png', 110, 1235, 32, False),
    ('FrontSatori1.png', 290, 1324, 27, True),
    ('Front_Waterfall.png', 470, 1422, 38, False),
    ('Front_presence.png', 650, 1525, 33, True),
    ('Front_Chaos.png', 830, 1627, 36, False),
    ('5_spate.png', 1010, 1724, 33, True),
]
HILL_UNDER_RIDGE = 72    # px, the tips under the hill's ridge (its top edge in PRIM PLAN)
HILL_LIGHT = 50          # their lit pixels' mean value (8_spate's is 52, 9's 94)
HILL_BLUR = 2.0          # px, at their own size (1.3 at first)


def hill_piece(src, tx, ty, height, mirror):
    im = Image.open(SRC + src).convert('RGBA')
    im = im.crop(im.getbbox())
    if mirror: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    k = height / im.height
    im = im.resize((max(1, round(im.width * k)), height), Image.LANCZOS)
    a = np.asarray(im).astype(np.float64)
    al = a[..., 3:] / 255
    lit = al[..., 0] > 0.8
    a[..., :3] *= HILL_LIGHT / max(1, a[..., :3][lit].mean())
    # blurred premultiplied, so the edges do not darken into a halo
    pad = 4
    pm = np.zeros((a.shape[0] + 2 * pad, a.shape[1] + 2 * pad, 4))
    pm[pad:-pad, pad:-pad, :3] = a[..., :3] * al
    pm[pad:-pad, pad:-pad, 3:] = al
    from scipy.ndimage import gaussian_filter
    for ch in range(4): pm[..., ch] = gaussian_filter(pm[..., ch], HILL_BLUR)
    A = np.clip(pm[..., 3:], 1e-6, 1)
    out = np.concatenate([np.clip(pm[..., :3] / A, 0, 255), np.clip(pm[..., 3:] * 255, 0, 255)], axis=2)
    c = Image.fromarray(out.astype(np.uint8), 'RGBA')
    ct, cb = tip_of(np.asarray(c)[..., 3])
    return c, round(tx - ct), round(ty - cb)


pendants = []
emp = None
items = []
for kind, files in (('back', [(f, None, None) for f in BACK]), ('front', [(SRC + f, n, h) for f, n, h in FRONT])):
    for f, name, href in files:
        base = os.path.basename(f)
        im = Image.open(f).convert('RGBA')
        bb = im.getbbox()
        dx, dy = SHIFT.get(base, (0, 0))
        c = im.crop((bb[0] - 2, bb[1] - 2, bb[2] + 2, bb[3] + 2))
        items.append((kind, f, name, href, base, c, bb[0] - 2 + dx, bb[1] - 2 + dy))
for i, (src, tx, ty, hh, mir) in enumerate(HILL, 1):
    c, x0, y0 = hill_piece(src, tx, ty, hh, mir)
    items.append(('back', None, None, None, f'hill-{i}.png', c, x0, y0))
if True:
    for kind, f, name, href, base, c, x0, y0 in items:
        w, h = c.size
        tx, ty = tip_of(np.asarray(c)[..., 3]); tx += x0; ty += y0
        # its lip: the line under it, over the pendant's width and near its tip
        best = None
        for i, q in enumerate(lips):
            ov = min(q[-1, 0], x0 + w) - max(q[0, 0], x0)
            if ov <= 0: continue
            dyl = abs(lip_y(q, tx) - ty)
            if dyl < 80 and (best is None or dyl < best[0]): best = (dyl, i)
        if best is not None:
            q = lips[best[1]]; lip_from = 'drawn'
        else:  # none drawn: a level lip just under the tip
            q = np.array([[x0 - 6, ty + 2], [x0 + w + 6, ty + 2]]); lip_from = 'level'
        slug = re.sub(r'[^a-z0-9]+', '-', (name or base[:-4]).lower()).strip('-')
        if kind == 'front':
            c = tone(c, **TONE_FOR.get(base, TONE))
        fn = save_webp(c, f'p-{slug}.webp', 90)
        # the box the pendant moves in, clipped at the lip: from a little
        # over its head (room for the float and the hover's lift) down to
        # where it starts, a whole pendant under the lip
        bx0 = math.floor(min(x0, q[0, 0])) - 14; bx1 = math.ceil(max(x0 + w, q[-1, 0])) + 14
        under = max(lip_y(q, x) for x in np.linspace(x0, x0 + w, 24))
        by0 = math.floor(y0 - 0.14 * h - 12); by1 = math.ceil(under + h + 24)
        rise = (under - y0 + 6) / h          # its start, in its own heights below
        # the clip: everything over the lip, the lip flat past its ends
        xs = [bx1] + [float(x) for x in q[::-1, 0] if bx0 < x < bx1] + [bx0]
        poly = [(bx0, by0), (bx1, by0)] + [(x, lip_y(q, x)) for x in xs]
        pct = lambda x, y: [round((x - bx0) / (bx1 - bx0) * 100, 2), round((y - by0) / (by1 - by0) * 100, 2)]
        P = {
            'id': slug, 'kind': kind, 'name': name, 'href': href, 'src': fn,
            'x': x0, 'y': y0, 'w': w, 'h': h, 'tip': [round(tx, 1), round(ty, 1)],
            'box': [bx0, by0, bx1 - bx0, by1 - by0], 'clip': [pct(*p) for p in poly],
            'rise': round(rise, 4), 'lip': lip_from, 'file': base,
        }
        pendants.append(P)
        if base == 'Front_Emperor.png': emp = P
        print(f'{kind:5} {slug:24} {w:4}x{h:<4} at {x0},{y0}  lip {lip_from}  rise {rise:.2f}')

# A shadow the author placed by hand, over a screenshot of the page (the red
# line drawn there, read back into the render's pixels by matching the
# screenshot to the render): from x0 to x1, its middle at y. It keeps the
# thickness the pendant's height gives it.
SHADOW_AT = {
    # 2026-11-29: Silence's, lower and further left, under its crack
    'Front_Silence.png': (813, 1005, 2188),
}
# each shadow: Emperor's, scaled by the pendant's height and laid with its
# right end where Emperor's lies against Emperor's tip
ox = SH['x0'] + SH['w'] - emp['tip'][0]; oy = SH['y0'] - emp['tip'][1]
for P in pendants:
    s = P['h'] / emp['h']
    if P['kind'] == 'back':
        s *= 0.6
    sw, shh = SH['w'] * s, SH['h'] * max(s, 0.6)
    right = P['tip'][0] + ox * s
    x, y = right - sw, P['tip'][1] + oy * max(s, .6)
    if P['kind'] == 'back':     # the soft one: the same shadow with 20px of room for its blur all round
        ex, ey = 20 * sw / SH['w'], 20 * shh / SH['h']
        x, y, sw, shh = x - ex, y - ey, sw + 2 * ex, shh + 2 * ey
    by_hand = SHADOW_AT.get(P.pop('file'))
    if by_hand:
        x0, x1, ym = by_hand
        x, y, sw = x0, ym - shh / 2, x1 - x0
    P['shadow'] = [round(x, 1), round(y, 1), round(sw, 1), round(shh, 1)]
    # the hill is in shade: its small pieces cast none (their soft shadows
    # read as little ledges under them)
    if P['id'].startswith('hill-'): P['noShadow'] = True

# --- the lines on the far wall -------------------------------------------------
F.S = 2
svg = open(SRC + 'TRASEE FUNDAL.svg', encoding='utf-8').read()
raw = []
from PIL import ImageDraw
for m in re.finditer(r'<path ([^>]*)/?>', svg):
    attrs = m.group(1); d = re.search(r'\bd="([^"]+)"', attrs).group(1)
    if d.startswith('M0 0H'): continue
    if 'stroke=' in attrs:
        raw += [p for p in F.subpaths(d) if len(p) >= 2]; continue
    polys = [p for p in F.subpaths(d) if len(p) >= 3]
    xs = [x for p in polys for x, y in p]; ys = [y for p in polys for x, y in p]
    a0, b0 = math.floor(min(xs)) - 4, math.floor(min(ys)) - 4
    a1, b1 = math.ceil(max(xs)) + 4, math.ceil(max(ys)) + 4
    mk = Image.new('L', ((a1 - a0) * 2, (b1 - b0) * 2), 0); dr = ImageDraw.Draw(mk)
    for p in polys: dr.polygon([((x - a0) * 2, (y - b0) * 2) for x, y in p], fill=255)
    raw += [[(x + a0, y + b0) for x, y in l] for l in F.centre_lines(None, 0, 0, mask=np.asarray(mk) > 0)]
trails = []
for l in raw:
    q = F.rdp(F.smooth(np.asarray(l, float)), 0.8)
    if np.sum(np.hypot(*np.diff(q, axis=0).T)) < 60: continue
    trails.append([round(float(v)) for v in q.flatten()])
allp = np.array([v for t in trails for v in t]).reshape(-1, 2)
TB = [0, 0, W, int(allp[:, 1].max()) + 10]
print(len(trails), 'lines on the far wall, down to', TB[3])

# --- the sparks' places ---------------------------------------------------------
# "locuri scantei.svg" (2026-11-29): the author's short vertical lines, drawn
# in Figma over the render, in the frame's pixels: each one's foot is where
# sparks come out, its top how high they go, and its stroke's width says how
# near it is (thin far, thick near: `depth` 0 → 1). A foot on the ground layer
# (PRIM PLAN solid there) belongs to the ground; else to the far wall, which
# is squeezed and drifts, so the page lays those through the wall. The one
# nearest Emperor's tip waits: it sparks only after a long wait (`wait`).
sparks = []
sp_path = SRC + 'locuri scantei.svg'
if os.path.exists(sp_path):
    sv = open(sp_path, encoding='utf-8').read()
    gal = np.asarray(ground.split()[-1])
    for m in re.finditer(r'<path ([^>]*stroke="#FF7171"[^>]*)/?>', sv):
        a = m.group(1)
        d = re.search(r'\bd="([^"]+)"', a).group(1)
        sw = float(re.search(r'stroke-width="([\d.]+)"', a).group(1))
        nums = [float(v) for v in re.findall(r'-?\d+\.?\d*', d)]
        (fx, fy), (ex, ey) = (nums[0], nums[1]), (nums[-2], nums[-1])
        if fy < ey: (fx, fy), (ex, ey) = (ex, ey), (fx, fy)       # the foot is the lower end
        sparks.append({'x': round(fx), 'y0': round(fy), 'y1': round(max(0, ey)), 'w': sw,
                       'wall': bool(gal[min(H - 1, int(fy)), min(W - 1, int(fx))] < 128)})
    ws = [p['w'] for p in sparks]
    for p in sparks:
        p['depth'] = round((p['w'] - min(ws)) / ((max(ws) - min(ws)) or 1), 3)
        del p['w']
    ground_sp = [p for p in sparks if not p['wall']]
    if ground_sp and emp:
        near = min(ground_sp, key=lambda p: abs(p['x'] - emp['tip'][0]) + abs(p['y0'] - emp['tip'][1]))
        near['wait'] = True
    print(len(sparks), 'spark places:', sparks)

scene = {
    'w': W, 'h': H, 'groundTop': GT, 'phone': PW, 'phoneFarTop': fy0, 'trailsBox': TB,
    'pendants': pendants, 'trails': trails, 'sparks': sparks,
}
json.dump(scene, open(os.path.join(ROOT, 'lib', 'terra-scene.json'), 'w'), separators=(',', ':'))
print('wrote lib/terra-scene.json and', OUT)
