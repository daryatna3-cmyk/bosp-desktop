"""BOSP installer skin generator (glossy blue Vista-style skin).

Renders every page backdrop and every bitmap-button face at SS x resolution and
downsamples once, so 100% DPI output stays crisp.

Run:  python build/skin/gen.py
Out:  build/skin/out/*.bmp  (+ *-preview.png for review)
"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SS = 3
ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'out')
ICON_DIR = os.path.normpath(os.path.join(ROOT, '..', '..', 'sample', 'ref', 'icon untuk instaler'))
ICON_BOX = os.path.join(ICON_DIR, 'Kotak Perangkat Lunak dengan Panah Unduh.png')
ICON_DISC = os.path.join(ICON_DIR, 'Ikon Unduh Cerah dari Disk.png')
ICON_LOGO = os.path.join(ICON_DIR, 'logo.png')

W, H = 480, 320
TITLE_H = 30
HEAD_H = 62          # header band height
HEAD_Y = TITLE_H     # 30
BODY_Y = TITLE_H + HEAD_H       # 92
FOOT_Y = 272
RADIUS = 6

FONTS = {
    'ui': r'C:\Windows\Fonts\segoeui.ttf',
    'bold': r'C:\Windows\Fonts\segoeuib.ttf',
    'italic': r'C:\Windows\Fonts\segoeuii.ttf',
    'bi': r'C:\Windows\Fonts\segoeuiz.ttf',
    'sb': r'C:\Windows\Fonts\seguisb.ttf',
}
_fcache = {}


def font(kind, px):
    key = (kind, px)
    if key not in _fcache:
        _fcache[key] = ImageFont.truetype(FONTS[kind], int(px * SS))
    return _fcache[key]


def s(v):
    return int(round(v * SS))


def box(*a):
    return tuple(s(v) for v in a)


# ------------------------------------------------------------------ fills ---
def vgrad(w, h, stops):
    img = Image.new('RGB', (1, h))
    px = img.load()
    stops = sorted(stops)
    for y in range(h):
        t = y / max(1, h - 1)
        lo = stops[0]
        hi = stops[-1]
        for i in range(len(stops) - 1):
            if stops[i][0] <= t <= stops[i + 1][0]:
                lo, hi = stops[i], stops[i + 1]
                break
        span = hi[0] - lo[0]
        f = 0.0 if span <= 0 else (t - lo[0]) / span
        px[0, y] = tuple(int(round(lo[1][c] + (hi[1][c] - lo[1][c]) * f)) for c in range(3))
    return img.resize((w, h), Image.BILINEAR)


def fill_grad(art, top, bottom, stops):
    """Vertical gradient inside the horizontal band [top,bottom)."""
    y0, y1 = s(top), s(bottom)
    art.paste(vgrad(art.width, y1 - y0, stops), (0, y0))


def white_overlay(art, mask, alpha=255):
    ov = Image.new('L', art.size, 0)
    ov.paste(mask.point(lambda v: int(v * alpha / 255)), (0, 0))
    art.paste(Image.new('RGB', art.size, (255, 255, 255)), (0, 0), ov)


def rounded(size, r, fill=255):
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius=s(r), fill=fill)
    return m


def paste_art(art, img, bx, radius=None, border=None, shadow=None):
    """Paste img (RGB, any size) into box, optional rounded mask/border/shadow."""
    x0, y0, x1, y1 = box(*bx)
    w, h = x1 - x0, y1 - y0
    img = img.resize((w, h), Image.LANCZOS)
    if radius:
        m = rounded((w, h), radius)
        art.paste(img, (x0, y0), m)
        if border:
            d = ImageDraw.Draw(art)
            d.rounded_rectangle([x0, y0, x1 - 1, y1 - 1], radius=s(radius),
                                outline=border, width=max(1, s(0.6)))
    else:
        art.paste(img, (x0, y0))
        if border:
            ImageDraw.Draw(art).rectangle([x0, y0, x1 - 1, y1 - 1], outline=border, width=1)


def text(art, xy, txt, f, fill, stroke=None, sw=0.8, shadow=None, anchor='la'):
    d = ImageDraw.Draw(art)
    x, y = s(xy[0]), s(xy[1])
    if shadow:
        d.text((x + s(0.7), y + s(0.7)), txt, font=f, fill=shadow, anchor=anchor)
    d.text((x, y), txt, font=f, fill=fill, anchor=anchor,
           stroke_width=int(sw * SS) if stroke else 0, stroke_fill=stroke)


# ------------------------------------------------------------------- chrome --
def shell(art):
    """Window bands: title, header, body, footer + gloss."""
    fill_grad(art, 0, TITLE_H, [
        (0.0, (120, 199, 251)), (0.10, (58, 155, 240)), (0.55, (12, 92, 190)),
        (0.92, (8, 72, 152)), (1.0, (11, 92, 176)),
    ])
    # title gloss
    m = Image.new('L', art.size, 0)
    ImageDraw.Draw(m).rectangle([0, 0, art.width, s(TITLE_H * 0.52)], fill=110)
    m = m.filter(ImageFilter.GaussianBlur(s(1.4)))
    white_overlay(art, m, 255)

    fill_grad(art, HEAD_Y, BODY_Y, [
        (0.0, (46, 146, 232)), (0.25, (18, 106, 208)), (0.72, (10, 78, 166)),
        (1.0, (8, 62, 134)),
    ])
    fill_grad(art, BODY_Y, FOOT_Y, [
        (0.0, (255, 255, 255)), (0.35, (245, 250, 255)), (1.0, (223, 235, 250)),
    ])
    fill_grad(art, FOOT_Y, H, [
        (0.0, (126, 199, 250)), (0.16, (48, 140, 224)), (0.55, (12, 92, 186)),
        (1.0, (8, 62, 130)),
    ])

    d = ImageDraw.Draw(art)
    # separators
    d.rectangle([0, s(TITLE_H), art.width, s(TITLE_H) + s(0.9)], fill=(4, 46, 96))
    d.rectangle([0, s(TITLE_H) + s(0.9), art.width, s(TITLE_H) + s(1.8)], fill=(255, 255, 255))
    d.rectangle([0, s(BODY_Y) - s(0.8), art.width, s(BODY_Y)], fill=(255, 255, 255))
    d.rectangle([0, s(BODY_Y), art.width, s(BODY_Y) + s(1.2)], fill=(10, 56, 112))
    d.rectangle([0, s(FOOT_Y) - s(1), art.width, s(FOOT_Y)], fill=(255, 255, 255))
    d.rectangle([0, s(FOOT_Y), art.width, s(FOOT_Y) + s(1.4)], fill=(168, 220, 255))

    # header diagonal sheen
    m = Image.new('L', art.size, 0)
    md = ImageDraw.Draw(m)
    md.polygon([(0, s(HEAD_Y)), (art.width * 0.80, s(HEAD_Y)),
                (art.width * 0.42, s(BODY_Y)), (0, s(BODY_Y))], fill=42)
    md.polygon([(0, s(HEAD_Y)), (art.width * 0.34, s(HEAD_Y)),
                (art.width * 0.10, s(HEAD_Y + HEAD_H * 0.72)), (0, s(HEAD_Y + HEAD_H * 0.62))],
               fill=34)
    m = m.filter(ImageFilter.GaussianBlur(s(2.2)))
    white_overlay(art, m, 235)

    # footer light rays
    m = Image.new('L', art.size, 0)
    md = ImageDraw.Draw(m)
    for i in range(16):
        x = art.width * (0.0 + i * 0.068)
        md.polygon([(x, s(FOOT_Y)), (x + art.width * 0.030, s(FOOT_Y)),
                    (x + art.width * 0.006, s(H)), (x - art.width * 0.020, s(H))], fill=26)
    m = m.filter(ImageFilter.GaussianBlur(s(3.0)))
    white_overlay(art, m, 255)


def caption_buttons(art):
    """Min / max / close tiles, Vista style."""
    specs = [('min', 386, 412), ('max', 416, 442), ('close', 446, 470)]
    for kind, x0, x1 in specs:
        bx = (x0, 5, x1, 24)
        if kind == 'close':
            stops = [(0.0, (250, 176, 158)), (0.18, (238, 116, 84)),
                     (0.55, (198, 46, 20)), (1.0, (146, 24, 6))]
        else:
            stops = [(0.0, (176, 227, 255)), (0.18, (104, 180, 246)),
                     (0.58, (30, 112, 204)), (1.0, (16, 70, 146))]
        bxp = box(*bx)
        w, h = bxp[2] - bxp[0], bxp[3] - bxp[1]
        tile = vgrad(w, h, stops)
        gloss = Image.new('L', (w, h), 0)
        ImageDraw.Draw(gloss).rounded_rectangle([s(0.8), s(0.8), w - s(0.8), h * 0.46],
                                                radius=s(3.5), fill=105)
        tile.paste(Image.new('RGB', (w, h), (255, 255, 255)), (0, 0), gloss)
        paste_art(art, tile, bx, radius=3.4, border=(255, 255, 255))
        d = ImageDraw.Draw(art)
        cx, cy = s((x0 + x1) / 2), s(14.5)
        ink = (255, 255, 255)
        if kind == 'close':
            r = s(3.6)
            for a, b in (((-1, -1), (1, 1)), ((-1, 1), (1, -1))):
                d.line([cx + a[0] * r, cy + a[1] * r, cx + b[0] * r, cy + b[1] * r],
                       fill=ink, width=int(1.7 * SS))
        elif kind == 'max':
            r = s(3.8)
            d.rectangle([cx - r, cy - r, cx + r, cy + r], outline=ink, width=int(1.5 * SS))
        else:
            d.line([cx - s(4.6), cy, cx + s(4.6), cy], fill=ink, width=int(1.7 * SS))


def place_icon(art, path, bx, contain=True, background=None):
    """Place one supplied transparent PNG, preserving its aspect ratio."""
    x0, y0, x1, y1 = bx
    px = (s(x0), s(y0), s(x1), s(y1))
    target_w, target_h = px[2] - px[0], px[3] - px[1]
    icon = Image.open(path).convert('RGBA')
    if contain:
        ratio = min(target_w / icon.width, target_h / icon.height)
        size = (max(1, int(icon.width * ratio)), max(1, int(icon.height * ratio)))
        icon = icon.resize(size, Image.LANCZOS)
        x = px[0] + (target_w - size[0]) // 2
        y = px[1] + (target_h - size[1]) // 2
    else:
        icon = icon.resize((target_w, target_h), Image.LANCZOS)
        x, y = px[0], px[1]
    if background is not None:
        tile = Image.new('RGBA', (target_w, target_h), (*background, 255))
        tile.alpha_composite(icon, (x - px[0], y - px[1]))
        art.paste(tile.convert('RGB'), (px[0], px[1]))
    else:
        art.paste(icon, (x, y), icon)


def gem(art, bx):
    """Use the supplied BOSP logo as the title-bar brand mark."""
    place_icon(art, ICON_LOGO, bx) 
    return
    x0, y0, x1, y1 = box(*bx)
    w, h = x1 - x0, y1 - y0
    tile = Image.new('RGB', (w, h), (0, 0, 0))
    # rainbow body
    d = ImageDraw.Draw(tile)
    for i in range(h):
        t = i / max(1, h - 1)
        d.line([0, i, w, i], fill=(int(90 + 120 * t), int(60 + 40 * (1 - t)), int(190 - 60 * t)))
    # facet wedges
    d.polygon([(0, 0), (w, 0), (w * 0.55, h * 0.55), (w * 0.15, h * 0.5)], fill=(255, 214, 110))
    d.polygon([(0, 0), (w * 0.42, 0), (w * 0.25, h * 0.55)], fill=(255, 250, 220))
    d.polygon([(w, 0), (w, h), (w * 0.55, h * 0.55)], fill=(255, 120, 190))
    d.polygon([(0, h), (w, h), (w * 0.55, h * 0.55), (w * 0.2, h * 0.72)], fill=(120, 220, 255))
    d.polygon([(0, 0), (0, h), (w * 0.22, h * 0.62)], fill=(70, 190, 240))
    # speculars
    d.line([(w * 0.1, h * 0.12), (w * 0.34, h * 0.30)], fill=(255, 255, 255), width=int(1.6 * SS))
    d.line([(w * 0.55, h * 0.12), (w * 0.72, h * 0.28)], fill=(255, 255, 255), width=int(1.3 * SS))
    # rim
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=s(3), outline=(255, 255, 255), width=s(0.8))
    paste_art(art, tile, bx, radius=3)


def cd_icon(art, bx, arrow=True):
    """Use the user's exact supplied disk/download artwork."""
    place_icon(art, ICON_DISC, bx)
    return
    x0, y0, x1, y1 = box(*bx)
    w, h = x1 - x0, y1 - y0
    tile = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(tile)
    cx, cy = w * 0.42, h * 0.42
    R = min(w, h) * 0.40
    # disc body
    for i in range(int(R), 0, -1):
        t = i / R
        shade = 236 - 60 * (1 - t) ** 2
        col = (int(shade), int(shade + 4), int(min(255, shade + 12)), 255)
        d.ellipse([cx - i, cy - i, cx + i, cy + i], fill=col)
    # rainbow sheen arcs
    for k, col in enumerate([(255, 200, 240), (200, 240, 255), (255, 245, 190)]):
        bb = [cx - R * (0.95 - 0.1 * k), cy - R * (0.95 - 0.1 * k),
              cx + R * (0.95 - 0.1 * k), cy + R * (0.95 - 0.1 * k)]
        d.arc(bb, 200 + k * 12, 300 + k * 10, fill=col, width=int(2.2 * SS))
    # rim + hub
    d.ellipse([cx - R, cy - R, cx + R, cy + R], outline=(196, 206, 218), width=int(1.1 * SS))
    d.ellipse([cx - R * 0.20, cy - R * 0.20, cx + R * 0.20, cy + R * 0.20], fill=(22, 40, 66))
    d.ellipse([cx - R * 0.13, cy - R * 0.13, cx + R * 0.13, cy + R * 0.13], fill=(6, 18, 34))
    # specular
    d.arc([cx - R * 0.9, cy - R * 0.9, cx + R * 0.9, cy + R * 0.9], 195, 250,
          fill=(255, 255, 255), width=int(3.2 * SS))

    if arrow:
        ax = w * 0.71
        shaft_w, shaft_h = w * 0.19, h * 0.26
        head_w, head_h = w * 0.40, h * 0.26
        top = h * 0.28
        # shadow
        sh = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        ds = ImageDraw.Draw(sh)
        pts_sh = [(ax + s(1.6) - shaft_w / 2, top + s(1.6)),
                  (ax + s(1.6) + shaft_w / 2, top + s(1.6)),
                  (ax + s(1.6) + shaft_w / 2, top + shaft_h + s(1.6)),
                  (ax + s(1.6) + head_w / 2, top + shaft_h + s(1.6)),
                  (ax + s(1.6), top + shaft_h + head_h + s(1.6)),
                  (ax + s(1.6) - head_w / 2, top + shaft_h + s(1.6)),
                  (ax + s(1.6) - shaft_w / 2, top + shaft_h + s(1.6))]
        ds.polygon(pts_sh, fill=(0, 30, 60, 90))
        sh = sh.filter(ImageFilter.GaussianBlur(s(1.4)))
        tile.alpha_composite(sh)

        arrow_img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        da = ImageDraw.Draw(arrow_img)
        pts = [(ax - shaft_w / 2, top), (ax + shaft_w / 2, top),
               (ax + shaft_w / 2, top + shaft_h),
               (ax + head_w / 2, top + shaft_h),
               (ax, top + shaft_h + head_h),
               (ax - head_w / 2, top + shaft_h),
               (ax - shaft_w / 2, top + shaft_h)]
        grad = vgrad(1, int(h), [(0.0, (168, 240, 120)), (0.35, (96, 205, 56)),
                                 (0.75, (44, 158, 26)), (1.0, (30, 120, 18))])
        grad = grad.resize((w, h)).convert('RGBA')
        mask = Image.new('L', (w, h), 0)
        ImageDraw.Draw(mask).polygon(pts, fill=255)
        arrow_img.paste(grad, (0, 0), mask)
        da.line(pts + [pts[0]], fill=(255, 255, 255, 210), width=int(1.2 * SS))
        tile.alpha_composite(arrow_img)
    art.paste(tile, (x0, y0), tile)


def illustration(art, bx, src=ICON_BOX):
    """Use the user's supplied open software-box/download illustration."""
    place_icon(art, src, bx)

# ============================================================== widgets ====
PILL_OFF_FLAT = (239, 244, 251)
PILL_ON_FLAT = (255, 210, 74)
INFO_FLAT = (233, 242, 254)


def radio(art, cx, cy, on):
    """Round radio marker, Vista gloss."""
    d = ImageDraw.Draw(art)
    cx, cy = s(cx), s(cy)
    r = s(8)
    if on:
        glow = Image.new('L', art.size, 0)
        ImageDraw.Draw(glow).ellipse([cx - r - s(2), cy - r - s(2), cx + r + s(2), cy + r + s(2)], fill=70)
        glow = glow.filter(ImageFilter.GaussianBlur(s(1.6)))
        art.paste(Image.new('RGB', art.size, (110, 190, 255)), (0, 0), glow)
        for i in range(r, 0, -1):
            t = i / r
            col = (int(120 - 90 * (1 - t)), int(205 - 130 * (1 - t)), int(255 - 40 * (1 - t)))
            d.ellipse([cx - i, cy - i, cx + i, cy + i], fill=col)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(255, 255, 255), width=int(1.3 * SS))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(22, 92, 170), width=int(0.5 * SS))
        d.ellipse([cx - s(2.6), cy - s(7.2), cx + s(2.6), cy - s(1.4)], fill=(255, 255, 255))
    else:
        for i in range(r, 0, -1):
            t = i / r
            col = (int(255 - 40 * (1 - t)), int(255 - 30 * (1 - t)), 255)
            d.ellipse([cx - i, cy - i, cx + i, cy + i], fill=col)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(140, 168, 198), width=int(1.1 * SS))
        d.ellipse([cx - r + s(1.4), cy - r + s(1.4), cx + r - s(1.4), cy + r - s(1.4)],
                  outline=(214, 228, 242), width=int(0.8 * SS))


def pill(art, bx, on, label):
    x0, y0, x1, y1 = bx
    h = y1 - y0
    if on:
        glow = Image.new('L', art.size, 0)
        ImageDraw.Draw(glow).rounded_rectangle(box(x0 - 1.6, y0 - 1.6, x1 + 1.6, y1 + 1.6),
                                               radius=s(h / 2 + 1), fill=120)
        glow = glow.filter(ImageFilter.GaussianBlur(s(2.2)))
        art.paste(Image.new('RGB', art.size, (255, 226, 130)), (0, 0), glow)
        stops = [(0.0, (255, 250, 196)), (0.12, (255, 240, 150)), (0.34, (255, 214, 74)),
                 (0.72, (255, 205, 55)), (1.0, (238, 163, 0))]
        border = (196, 138, 6)
    else:
        stops = [(0.0, (253, 254, 255)), (0.14, (243, 248, 253)), (0.34, (239, 244, 251)),
                 (0.74, (236, 242, 250)), (1.0, (215, 226, 241))]
        border = (146, 176, 210)

    b = box(x0, y0, x1, y1)
    w, hh = b[2] - b[0], b[3] - b[1]
    tile = vgrad(w, hh, stops)
    paste_art(art, tile, (x0, y0, x1, y1), radius=h / 2, border=border)
    d = ImageDraw.Draw(art)
    # top specular
    d.line([b[0] + s(4), b[1] + s(1.2), b[2] - s(4), b[1] + s(1.2)],
           fill=(255, 255, 255) if not on else (255, 255, 236), width=int(1.1 * SS))
    radio(art, x0 + 15, y0 + h / 2, on)
    text(art, (x0 + 31, y0 + h / 2 - 1), label, font('bold', 10),
         (44, 32, 0) if on else (24, 48, 78), anchor='lm',
         shadow=(255, 255, 255) if on else None)


def info_box(art, bx):
    x0, y0, x1, y1 = bx
    b = box(x0, y0, x1, y1)
    tile = Image.new('RGB', (b[2] - b[0], b[3] - b[1]), INFO_FLAT)
    paste_art(art, tile, bx, radius=5, border=(158, 190, 222))
    ImageDraw.Draw(art).line([b[0] + s(4), b[1] + s(1), b[2] - s(4), b[1] + s(1)],
                             fill=(255, 255, 255), width=int(1.2 * SS))
    d = ImageDraw.Draw(art)
    # blue "i" badge
    cx, cy = s(x0 + 20), s(y0 + 25)
    r = s(9.5)
    for i in range(r, 0, -1):
        t = i / r
        col = (int(90 - 30 * (1 - t)), int(170 - 70 * (1 - t)), int(240 - 30 * (1 - t)))
        d.ellipse([cx - i, cy - i, cx + i, cy + i], fill=col)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(255, 255, 255), width=int(1.3 * SS))
    d.ellipse([cx - r * 0.28, cy - s(6.4), cx + r * 0.28, cy - s(4.6)], fill=(255, 255, 255))
    d.rectangle([cx - s(1.5), cy - s(1.4), cx + s(1.5), cy + s(6.2)], fill=(255, 255, 255))



def make_button(w, h, style, label):
    """Rounded button face as RGBA: transparent outside the bezel."""
    bw, bh = s(w), s(h)
    if style == 'primary':
        stops = [(0.0, (168, 224, 255)), (0.09, (86, 176, 250)), (0.46, (20, 114, 212)),
                 (0.78, (12, 88, 180)), (1.0, (7, 58, 124))]
        border, ink, shadow = (226, 244, 255), (255, 255, 255), (6, 42, 88)
    else:
        stops = [(0.0, (255, 255, 255)), (0.10, (250, 252, 255)), (0.46, (231, 239, 249)),
                 (0.80, (205, 218, 235)), (1.0, (181, 198, 219))]
        border, ink, shadow = (255, 255, 255), (26, 44, 68), None
    out = Image.new('RGBA', (bw, bh), (0, 0, 0, 0))
    inner = vgrad(bw, bh, stops).convert('RGBA')
    gloss = Image.new('L', (bw, bh), 0)
    ImageDraw.Draw(gloss).rounded_rectangle([s(1.0), s(1.0), bw - s(1.0), bh * 0.48],
                                            radius=s(3.6), fill=118)
    inner.paste(Image.new('RGBA', (bw, bh), (255, 255, 255, 255)), (0, 0), gloss)
    # soft inner shade at the bottom
    shade = Image.new('L', (bw, bh), 0)
    ImageDraw.Draw(shade).rectangle([0, int(bh * 0.72), bw, bh], fill=42)
    shade = shade.filter(ImageFilter.GaussianBlur(s(1.5)))
    inner.paste(Image.new('RGBA', (bw, bh), (0, 32, 72, 255)), (0, 0), shade)

    mask = rounded((bw, bh), 4.6)
    out.paste(inner, (0, 0), mask)
    d = ImageDraw.Draw(out)
    d.rounded_rectangle([0, 0, bw - 1, bh - 1], radius=s(4.6), outline=border, width=max(1, s(0.8)))
    d.rounded_rectangle([s(0.4), s(0.4), bw - 1 - s(0.4), bh - 1 - s(0.4)], radius=s(4.2),
                        outline=(96, 138, 186) if style != 'primary' else (6, 48, 100),
                        width=max(1, int(0.5 * SS)))
    f = font('bold', 10.5)
    tw = d.textlength(label, font=f)
    text(out, ((w - tw / SS) / 2, h / 2 - 0.4), label, f, ink,
         anchor='lm', shadow=shadow, sw=0.55)
    return out


def checkbox_shape(w, h, label, on):
    """Checkbox row as RGBA: glossy marker + label, transparent elsewhere."""
    bw, bh = s(w), s(h)
    out = Image.new('RGBA', (bw, bh), (0, 0, 0, 0))
    d = ImageDraw.Draw(out)
    cx, cy = s(9), bh // 2
    r = s(8)
    if on:
        for i in range(r, 0, -1):
            t = i / r
            d.ellipse([cx - i, cy - i, cx + i, cy + i],
                      fill=(int(150 - 90 * (1 - t)), int(216 - 100 * (1 - t)), 255, 255))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(255, 255, 255, 255), width=int(1.2 * SS))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(20, 90, 168, 255), width=max(1, s(0.5)))
        d.line([cx - s(4), cy, cx - s(1), cy + s(3.2)], fill=(255, 255, 255, 255), width=int(1.9 * SS))
        d.line([cx - s(1), cy + s(3.2), cx + s(4.4), cy - s(3.4)], fill=(255, 255, 255, 255), width=int(1.9 * SS))
    else:
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, 255),
                  outline=(138, 166, 196, 255), width=int(1.1 * SS))
        d.arc([cx - r + s(1), cy - r + s(1), cx + r - s(1), cy + r - s(1)], 190, 350,
              fill=(216, 230, 244, 255), width=int(1 * SS))
    text(out, (20, h / 2), label, font('ui', 10), (28, 52, 82), anchor='lm')
    return out


def place(art, shape, bx):
    x0, y0, x1, y1 = box(*bx)
    art.paste(shape, (x0, y0), shape)


# ================================================================ layout ====
BTN_H = 27
BTN_Y = 280
CANCEL_B = (410, BTN_Y, 470, BTN_Y + BTN_H)
NEXT_B = (314, BTN_Y, 404, BTN_Y + BTN_H)
BACK_B = (236, BTN_Y, 308, BTN_Y + BTN_H)
FINISH_B = (382, BTN_Y, 470, BTN_Y + BTN_H)
CARD = (12, 98, 468, 262)


def app_version():
    import json
    pkg = os.path.normpath(os.path.join(ROOT, '..', '..', 'package.json'))
    try:
        with open(pkg, 'r', encoding='utf-8') as fh:
            return json.load(fh).get('version', '1.0.0')
    except Exception:
        return '1.0.0'


def chrome_base():
    art = Image.new('RGB', (W * SS, H * SS), (255, 255, 255))
    shell(art)
    gem(art, (8, 2, 39, 29))
    text(art, (46, 15), 'Kertas Kerja BOSP Setup', font('bi', 13.5), (255, 255, 255),
         stroke=(6, 44, 104), sw=1.0, shadow=(4, 30, 72), anchor='lm')
    caption_buttons(art)
    return art


def header_text(art, title, subtitle):
    text(art, (79, 40), title, font('bold', 15), (255, 255, 255),
         stroke=(9, 52, 116), sw=0.7, shadow=(7, 40, 92))
    text(art, (80, 63), subtitle, font('italic', 10), (226, 242, 255),
         shadow=(8, 42, 96))


def card(art, bx=CARD):
    x0, y0, x1, y1 = bx
    b = box(x0, y0, x1, y1)
    w, h = b[2] - b[0], b[3] - b[1]
    paint = vgrad(w, h, [(0.0, (255, 255, 255)), (0.55, (252, 254, 255)), (1.0, (238, 245, 253))])
    sh = Image.new('L', (w + s(16), h + s(16)), 0)
    ImageDraw.Draw(sh).rounded_rectangle([s(6), s(8), s(6) + w, s(8) + h], radius=s(6), fill=95)
    sh = sh.filter(ImageFilter.GaussianBlur(s(3)))
    art.paste(Image.new('RGB', sh.size, (14, 44, 88)), (b[0] - s(6), b[1] - s(8)), sh)
    paste_art(art, paint, bx, radius=6, border=(150, 182, 216))


def footer(art, buttons):
    """Footer strip: /// mark, version text, then the buttons drawn in place."""
    version = app_version()
    d = ImageDraw.Draw(art)
    for i in range(3):
        x = s(18 + i * 8)
        d.polygon([(x + s(4), s(288)), (x + s(7.6), s(288)),
                   (x + s(2.8), s(303)), (x - s(0.8), s(303))], fill=(255, 255, 255))
        d.line([(x + s(4), s(288)), (x + s(7.6), s(288))], fill=(214, 238, 255), width=s(0.9))
    text(art, (52, 296), 'Kertas Kerja BOSP %s' % version, font('bi', 9.5), (255, 255, 255),
         stroke=(8, 46, 96), sw=0.5, shadow=(6, 34, 78), anchor='lm')
    for bx, style, label in buttons:
        place(art, make_button(bx[2] - bx[0], bx[3] - bx[1], style, label), bx)


def export(art, name, crops=None):
    os.makedirs(OUT, exist_ok=True)
    flat = art.resize((W, H), Image.LANCZOS)
    flat.convert('RGB').save(os.path.join(OUT, name + '.bmp'))
    flat.save(os.path.join(OUT, name + '-preview.png'))
    for key, bx in (crops or {}).items():
        crop = flat.crop(tuple(int(round(v)) for v in bx))
        crop.convert('RGB').save(os.path.join(OUT, key + '.bmp'))


# ================================================================= pages ====
BROWSE_B = (360, 154, 456, 182)
DETAILS_B = (26, 204, 146, 230)
CHK_B = (26, 168, 250, 196)


def page_welcome():
    art = chrome_base()
    header_text(art, 'Welcome to Kertas Kerja BOSP Setup',
                'This wizard will guide you through the installation.')
    cd_icon(art, (18, 34, 70, 88))
    card(art)
    illustration(art, (300, 116, 466, 258))
    text(art, (28, 118), 'Kertas Kerja BOSP %s akan dipasang di komputer ini.' % app_version(),
         font('ui', 10), (32, 56, 86))
    text(art, (28, 138), 'Klik Next untuk melanjutkan, atau Cancel untuk', font('ui', 10), (52, 74, 104))
    text(art, (28, 156), 'keluar dari Setup.', font('ui', 10), (52, 74, 104))
    text(art, (28, 186), 'Disarankan menutup semua aplikasi lain', font('ui', 10), (52, 74, 104))
    text(art, (28, 204), 'sebelum melanjutkan.', font('ui', 10), (52, 74, 104))
    footer(art, [(NEXT_B, 'primary', 'Next >'), (CANCEL_B, 'plain', 'Cancel')])
    export(art, 'page-welcome', crops={'btn-next': NEXT_B, 'btn-cancel': CANCEL_B})


def page_mode(selected='user'):
    art = chrome_base()
    header_text(art, 'Pilihan Instalasi',
                'Pilih akun pengguna untuk instalasi')
    cd_icon(art, (18, 34, 70, 88))
    card(art)
    illustration(art, (336, 124, 468, 258))
    text(art, (26, 108), 'Tentukan apakah aplikasi tersedia untuk semua pengguna atau hanya Anda.',
         font('ui', 9.5), (32, 56, 86))
    pill(art, (32, 130, 300, 158), selected == 'all', 'Semua pengguna komputer ini')
    pill(art, (32, 164, 300, 192), selected == 'user', 'Hanya untuk saya')
    info_box(art, (26, 200, 330, 250))
    footer(art, [(NEXT_B, 'primary', 'Lanjut >'), (CANCEL_B, 'plain', 'Batal')])
    mode_name = 'page-mode-all' if selected == 'all' else 'page-mode-user'
    export(art, mode_name, crops={
        'btn-next': NEXT_B, 'btn-cancel': CANCEL_B,
        'pill-off': (32, 130, 300, 158), 'pill-on': (32, 164, 300, 192)})
    # electron-builder's custom page is 300x185 NSIS units (600x370 at 2x).
    mode_wallpaper = art.resize((600, 370), Image.LANCZOS).convert('RGB')
    mode_wallpaper.save(os.path.join(ROOT, '..', 'installerModeAll.bmp' if selected == 'all' else 'installerModeUser.bmp'))


def page_dir():
    art = chrome_base()
    header_text(art, 'Choose Install Location',
                'Where should Kertas Kerja BOSP be installed?')
    cd_icon(art, (18, 34, 70, 88))
    card(art)
    illustration(art, (338, 190, 466, 258))
    text(art, (26, 112), 'Setup akan memasang Kertas Kerja BOSP pada folder berikut.',
         font('ui', 10), (32, 56, 86))
    text(art, (26, 130), 'Untuk folder lain, klik Browse lalu pilih folder tujuan.',
         font('ui', 10), (52, 74, 104))
    b = box(26, 154, 352, 182)
    tile = vgrad(b[2] - b[0], b[3] - b[1], [(0.0, (233, 240, 250)), (1.0, (255, 255, 255))])
    paste_art(art, tile, (26, 154, 352, 182), radius=4, border=(150, 178, 208))
    text(art, (26, 188), 'Ruang yang dibutuhkan: 320 MB', font('ui', 9.5), (68, 86, 112))
    place(art, make_button(96, 28, 'plain', 'Browse'), BROWSE_B)
    footer(art, [(BACK_B, 'plain', '< Back'), (NEXT_B, 'primary', 'Next >'),
                 (CANCEL_B, 'plain', 'Cancel')])
    export(art, 'page-dir', crops={
        'btn-next': NEXT_B, 'btn-cancel': CANCEL_B, 'btn-back': BACK_B, 'btn-browse': BROWSE_B})


def page_progress():
    art = chrome_base()
    header_text(art, 'Installing Kertas Kerja BOSP',
                'Please wait while Setup installs the application.')
    cd_icon(art, (18, 34, 70, 88))
    card(art)
    illustration(art, (330, 116, 466, 250))
    text(art, (26, 112), 'Setup sedang menyalin berkas aplikasi.', font('ui', 10), (32, 56, 86))
    g = box(26, 136, 300, 162)
    groove = vgrad(g[2] - g[0], g[3] - g[1], [(0.0, (196, 210, 228)), (0.18, (226, 234, 246)),
                                              (1.0, (247, 251, 255))])
    paste_art(art, groove, (26, 136, 300, 162), radius=5, border=(140, 168, 200))
    plate = Image.new('RGB', (box(26, 172, 300, 196)[2] - box(26, 172, 300, 196)[0],
                              box(26, 172, 300, 196)[3] - box(26, 172, 300, 196)[1]), (255, 255, 255))
    paste_art(art, plate, (26, 172, 300, 196), radius=4, border=(198, 212, 230))
    place(art, make_button(120, 26, 'plain', 'Show details'), DETAILS_B)
    footer(art, [(CANCEL_B, 'plain', 'Cancel')])
    export(art, 'page-progress', crops={'btn-cancel': CANCEL_B, 'btn-details': DETAILS_B})


def page_finish():
    art = chrome_base()
    header_text(art, 'Completing Kertas Kerja BOSP Setup',
                'Setup has finished installing on your computer.')
    cd_icon(art, (18, 34, 70, 88), arrow=False)
    card(art)
    illustration(art, (300, 108, 466, 258))
    text(art, (26, 114), 'Kertas Kerja BOSP siap digunakan.', font('bold', 10.5), (28, 52, 82))
    text(art, (26, 136), 'Klik Finish untuk menutup Setup.', font('ui', 10), (52, 74, 104))
    place(art, checkbox_shape(CHK_B[2] - CHK_B[0], CHK_B[3] - CHK_B[1], 'Jalankan Kertas Kerja BOSP', True), CHK_B)
    footer(art, [(FINISH_B, 'primary', 'Finish')])
    export(art, 'page-finish', crops={'btn-finish': FINISH_B, 'chk-on': CHK_B})
    # unchecked variant of the same row
    chk_off = Image.new('RGB', (W, H))
    chk_off.paste(art.resize((W, H), Image.LANCZOS), (0, 0))
    x0, y0, x1, y1 = CHK_B
    bg = chk_off.crop((x0, y0, x1, y1))
    bg.paste(Image.new('RGB', (x1 - x0, y1 - y0), (252, 254, 255)))
    chk_off.paste(checkbox_shape(x1 - x0, y1 - y0, 'Jalankan Kertas Kerja BOSP', False).resize(
        (x1 - x0, y1 - y0), Image.LANCZOS), (x0, y0),
        checkbox_shape(x1 - x0, y1 - y0, 'Jalankan Kertas Kerja BOSP', False).resize(
            (x1 - x0, y1 - y0), Image.LANCZOS))
    chk_off.crop((x0, y0, x1, y1)).convert('RGB').save(os.path.join(OUT, 'chk-off.bmp'))


def chrome_tiles():
    art = chrome_base().resize((W, H), Image.LANCZOS)
    for name, bx in (('drag-strip', (0, 0, 386, 30)), ('cap-min', (386, 5, 412, 24)),
                     ('cap-max', (416, 5, 442, 24)), ('cap-close', (446, 5, 470, 24))):
        art.crop(bx).convert('RGB').save(os.path.join(OUT, name + '.bmp'))


def main():
    os.makedirs(OUT, exist_ok=True)
    # Penanda versi: build.ps1 membandingkannya dengan package.json supaya
    # halaman "Selamat datang" tidak pernah lagi mencetak nomor versi lama
    # (kasus 3.0.11 yang menampilkan 1.0.16).
    with open(os.path.join(OUT, 'versi.txt'), 'w', encoding='utf-8') as fh:
        fh.write(app_version())

    chrome_tiles()
    page_welcome()
    page_mode('user')
    page_mode('all')
    page_dir()
    page_progress()
    page_finish()
    print('skin generated ->', OUT)


if __name__ == '__main__':
    main()
