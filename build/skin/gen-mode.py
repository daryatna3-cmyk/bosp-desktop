"""Wallpaper for electron-builder's install-mode page.

The nsDialogs page dialog is 450x228 px at 96 DPI (measured on the real
installer with GetClientRect, DPI 96). Native controls are hidden by the NSIS
patch, so this file paints the whole page:

  * header band with the supplied logo
  * two option rows aligned to the native radios (y=30u..50u and 50u..70u,
    which is 49..82 px and 82..115 px at 96 DPI)
  * an information panel where the native upgrade label is moved into

At runtime the NSIS patch gives the bitmap control SS_REALSIZECONTROL and sizes
it to the page client rect, so the artwork stretches correctly on any DPI.

Variants:
  installerModeUser.bmp    current user selected, all-users selectable
  installerModeAll.bmp     all users selected
  installerModeLocked.bmp  current user selected, all-users disabled
                           (this build has no MULTIUSER_INSTALLMODE_ALLOW_ELEVATION)

Run:  python build/skin/gen-mode.py
"""

import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.normpath(os.path.join(ROOT, '..'))
ICON_DIR = os.path.normpath(os.path.join(ROOT, '..', '..', 'sample', 'ref', 'icon untuk instaler'))
ICON_BOX = os.path.join(ICON_DIR, 'Kotak Perangkat Lunak dengan Panah Unduh.png')
ICON_DISC = os.path.join(ICON_DIR, 'Ikon Unduh Cerah dari Disk.png')
ICON_LOGO = os.path.join(ICON_DIR, 'logo.png')

SS = 3
W, H = 450, 228

FONT_UI = r'C:\Windows\Fonts\segoeui.ttf'
FONT_BOLD = r'C:\Windows\Fonts\segoeuib.ttf'
FONT_SB = r'C:\Windows\Fonts\seguisb.ttf'

# Layout in page pixels (96 DPI). Rows match the native radio geometry.
BAND_H = 30
ROW1 = (15, 49, 358, 82)
ROW2 = (15, 82, 358, 115)
PANEL = (15, 120, 358, 186)
ART_BOX = (364, 40, 442, 118)
ART_DISC = (366, 126, 424, 182)


def font(path, size):
    return ImageFont.truetype(path, int(size * SS))


def sc(v):
    return int(round(v * SS))


def vgrad(w, h, stops):
    img = Image.new('RGB', (1, h))
    px = img.load()
    for y in range(h):
        t = y / max(1, h - 1)
        lo, hi = stops[0], stops[-1]
        for i in range(len(stops) - 1):
            if stops[i][0] <= t <= stops[i + 1][0]:
                lo, hi = stops[i], stops[i + 1]
                break
        span = hi[0] - lo[0]
        f = 0.0 if span <= 0 else (t - lo[0]) / span
        px[0, y] = tuple(int(round(lo[1][c] + (hi[1][c] - lo[1][c]) * f)) for c in range(3))
    return img.resize((w, h), Image.BILINEAR)


def rounded_mask(size, radius):
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius=sc(radius), fill=255)
    return m


def paste_rounded(art, img, box, radius):
    x0, y0, x1, y1 = [sc(v) for v in box]
    w, h = max(1, x1 - x0), max(1, y1 - y0)
    art.paste(img.resize((w, h), Image.LANCZOS), (x0, y0), rounded_mask((w, h), radius))


def outline(art, box, radius, colour, width=1.0):
    x0, y0, x1, y1 = [sc(v) for v in box]
    ImageDraw.Draw(art).rounded_rectangle([x0, y0, x1 - 1, y1 - 1], radius=sc(radius),
                                          outline=colour, width=max(1, sc(width)))


def text(art, xy, label, f, colour, anchor='la'):
    ImageDraw.Draw(art).text((sc(xy[0]), sc(xy[1])), label, font=f, fill=colour, anchor=anchor)


def place(art, path, box):
    x0, y0, x1, y1 = [sc(v) for v in box]
    tw, th = max(1, x1 - x0), max(1, y1 - y0)
    icon = Image.open(path).convert('RGBA')
    ratio = min(tw / icon.width, th / icon.height)
    size = (max(1, int(icon.width * ratio)), max(1, int(icon.height * ratio)))
    icon = icon.resize(size, Image.LANCZOS)
    art.alpha_composite(icon, (x0 + (tw - size[0]) // 2, y0 + (th - size[1]) // 2))


def radio_dot(art, cx, cy, on, disabled=False):
    d = ImageDraw.Draw(art)
    cx, cy, r = sc(cx), sc(cy), sc(7)
    if disabled:
        for i in range(r, 0, -1):
            t = i / r
            v = int(246 - 26 * (1 - t))
            d.ellipse([cx - i, cy - i, cx + i, cy + i], fill=(v, v, v))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(176, 184, 194), width=sc(0.9))
    elif on:
        for i in range(r, 0, -1):
            t = i / r
            d.ellipse([cx - i, cy - i, cx + i, cy + i],
                      fill=(int(110 - 80 * (1 - t)), int(200 - 120 * (1 - t)), int(255 - 30 * (1 - t))))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(255, 255, 255), width=sc(1.0))
        d.ellipse([cx - sc(2.2), cy - sc(2.2), cx + sc(2.2), cy + sc(2.2)], fill=(30, 96, 170))
    else:
        for i in range(r, 0, -1):
            t = i / r
            d.ellipse([cx - i, cy - i, cx + i, cy + i],
                      fill=(int(255 - 32 * (1 - t)), int(255 - 24 * (1 - t)), 255))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(150, 176, 204), width=sc(1.0))


def row(art, box, state, label):
    """state: 'on' | 'off' | 'disabled'"""
    x0, y0, x1, y1 = box
    if state == 'on':
        stops = [(0.0, (255, 249, 190)), (0.14, (255, 238, 132)), (0.40, (255, 209, 62)),
                 (0.78, (253, 196, 38)), (1.0, (232, 156, 0))]
        border, ink, gloss = (186, 128, 4), (52, 36, 0), 110
    elif state == 'disabled':
        stops = [(0.0, (250, 251, 253)), (0.18, (243, 245, 248)), (0.55, (236, 239, 243)),
                 (1.0, (226, 230, 236))]
        border, ink, gloss = (206, 212, 220), (150, 158, 168), 120
    else:
        stops = [(0.0, (253, 254, 255)), (0.16, (243, 249, 255)), (0.40, (236, 243, 252)),
                 (0.78, (226, 237, 250)), (1.0, (203, 219, 240))]
        border, ink, gloss = (146, 176, 210), (24, 48, 78), 150

    tile = vgrad(sc(x1 - x0), sc(y1 - y0), stops).convert('RGBA')
    gl = Image.new('L', tile.size, 0)
    ImageDraw.Draw(gl).rounded_rectangle([0, 0, tile.size[0] - 1, int(tile.size[1] * 0.52)],
                                         radius=sc((y1 - y0) / 2), fill=gloss)
    tile.paste(Image.new('RGBA', tile.size, (255, 255, 255, 255)), (0, 0), gl)
    paste_rounded(art, tile.convert('RGB'), box, (y1 - y0) / 2)
    outline(art, box, (y1 - y0) / 2, border, 1.0)
    radio_dot(art, x0 + 16, (y0 + y1) / 2, state == 'on', state == 'disabled')
    text(art, (x0 + 32, (y0 + y1) / 2), label, font(FONT_SB, 11), ink, anchor='lm')
    if state == 'disabled':
        text(art, (x1 - 10, (y0 + y1) / 2), 'perlu hak admin', font(FONT_UI, 7.5),
             (168, 175, 185), anchor='rm')


def page(selected):
    art = Image.new('RGBA', (sc(W), sc(H)), (255, 255, 255, 255))

    # Header band.
    art.paste(vgrad(art.width, sc(BAND_H), [
        (0.0, (52, 150, 234)), (0.28, (22, 110, 210)), (0.86, (10, 74, 160)), (1.0, (9, 62, 134)),
    ]).convert('RGBA'), (0, 0))
    gloss = Image.new('L', art.size, 0)
    ImageDraw.Draw(gloss).rectangle([0, 0, art.width, sc(8)], fill=95)
    art.paste(Image.new('RGBA', art.size, (255, 255, 255, 255)), (0, 0),
              gloss.filter(ImageFilter.GaussianBlur(sc(2.5))))
    d = ImageDraw.Draw(art)
    d.rectangle([0, sc(BAND_H), art.width, sc(BAND_H) + sc(1.2)], fill=(6, 48, 100, 255))
    d.rectangle([0, sc(BAND_H) + sc(1.2), art.width, sc(BAND_H) + sc(2.0)], fill=(255, 255, 255, 215))

    place(art, ICON_LOGO, (9, 3, 33, 27))
    text(art, (39, 6), 'PILIHAN INSTALASI', font(FONT_BOLD, 12), (255, 255, 255))
    text(art, (39, 18), 'Kertas Kerja BOSP', font(FONT_UI, 8.5), (222, 238, 255))

    # Body prompt.
    text(art, (15, 36), 'Pilih akun pengguna untuk memasang aplikasi ini:',
         font(FONT_UI, 8.5), (44, 68, 100))

    locked = selected == 'locked'
    row(art, ROW1, 'disabled' if locked else ('on' if selected == 'all' else 'off'),
        'Semua pengguna komputer ini')
    row(art, ROW2, 'on' if selected in ('user', 'locked') else 'off', 'Hanya untuk saya')

    # Information panel; the native upgrade label is moved into it by the patch.
    paste_rounded(art, vgrad(sc(PANEL[2] - PANEL[0]), sc(PANEL[3] - PANEL[1]),
                             [(0.0, (244, 250, 255)), (1.0, (231, 242, 253))]).convert('RGB'),
                  PANEL, 6)
    outline(art, PANEL, 6, (158, 190, 222), 1.0)

    # Illustration column.
    place(art, ICON_BOX, ART_BOX)
    place(art, ICON_DISC, ART_DISC)

    return art.resize((W, H), Image.LANCZOS).convert('RGB')


def main():
    for key, name in (('user', 'installerModeUser'), ('all', 'installerModeAll'),
                      ('locked', 'installerModeLocked')):
        img = page(key)
        img.save(os.path.join(BUILD, name + '.bmp'))
        img.save(os.path.join(BUILD, name + '-preview.png'))
    print('mode wallpaper ->', BUILD, os.path.basename(BUILD))


if __name__ == '__main__':
    main()
