# © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE.
# Uygulama ikonları ve açılış ekranları: python3 ikonlar.py  (mobil/ ve masaustu/ hazırsa onlara yazar)
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

BG, FG = '#0f1720', '#f5b301'
HERE = Path(__file__).parent
CREDIT = 'Liva Nur Maden · Ozden Onur Dalgic'

def plane(size, pad, bg=BG):
    S = 4 * size
    im = Image.new('RGBA', (S, S), bg or (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    k = (S - 8 * pad) / 100; o = 4 * pad
    P = lambda pts: [(o + x * k, o + y * k) for x, y in pts]
    a, b = P([(45, 6), (55, 94)])
    d.rounded_rectangle(a + b, radius=5 * k, fill=FG)
    d.polygon(P([(50, 34), (96, 58), (96, 64), (50, 52), (4, 64), (4, 58)]), fill=FG)
    d.polygon(P([(50, 80), (70, 92), (70, 96), (50, 90), (30, 96), (30, 92)]), fill=FG)
    return im.resize((size, size), Image.LANCZOS)

def splash(w, h):
    im = Image.new('RGB', (w, h), BG)
    s = int(min(w, h) * 0.28)
    p = plane(s, 0, None)
    im.paste(p, ((w - s) // 2, (h - s) // 2 - s // 8), p)
    f = ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', max(12, min(w, h) // 32))
    d = ImageDraw.Draw(im)
    tw = d.textlength(CREDIT, font=f)
    d.text(((w - tw) / 2, h - h // 8), CREDIT, font=f, fill='#8ea0b2')
    return im

def save(im, path, rgb=True):
    path.parent.mkdir(parents=True, exist_ok=True)
    (im.convert('RGB') if rgb else im).save(path)

res = HERE / 'mobil/android/app/src/main/res'
if res.exists():
    for dpi, legacy, fg in [('mdpi', 48, 108), ('hdpi', 72, 162), ('xhdpi', 96, 216), ('xxhdpi', 144, 324), ('xxxhdpi', 192, 432)]:
        save(plane(legacy, legacy // 8), res / f'mipmap-{dpi}/ic_launcher.png')
        save(plane(legacy, legacy // 8), res / f'mipmap-{dpi}/ic_launcher_round.png')
        save(plane(fg, int(fg * 0.26), None), res / f'mipmap-{dpi}/ic_launcher_foreground.png', rgb=False)
    (res / 'values/ic_launcher_background.xml').write_text(
        f'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">{BG}</color>\n</resources>\n')
    for p in res.glob('drawable*/splash.png'):
        save(splash(*Image.open(p).size), p)

xc = HERE / 'mobil/ios/App/App/Assets.xcassets'
if xc.exists():
    save(plane(1024, 128), xc / 'AppIcon.appiconset/AppIcon-512@2x.png')
    for p in (xc / 'Splash.imageset').glob('*.png'):
        save(splash(*Image.open(p).size), p)

if (HERE / 'masaustu').exists():
    save(plane(1024, 128), HERE / 'masaustu/build/icon.png')
print('ikonlar hazır')
