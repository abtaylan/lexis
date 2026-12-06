# YouTube kapak (1280x720) uretici — arka plan ortak/kapak/arka.png (motor cizimi: Lexo, Lexa, gemi) + dile gore baslik.
# Kullanim (uzun-video klasorunde):  python ortak/kapak_uret.py [--lang en es ...] [--part s01-k1]
# Cikti: yayin-kuyrugu/<dil>/H1-S01-K1-kapak.png.  Gereken: Pillow (raqm destekli; Arapca icin).
import argparse, json, os, re, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, 'h1-s01-k1', 'engine', 'fonts')
LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ru', 'ar', 'nl', 'ja', 'ko', 'zh']
NATIVE = {'en': 'English', 'es': 'Español', 'de': 'Deutsch', 'fr': 'Français', 'it': 'Italiano', 'pt': 'Português', 'ru': 'Русский', 'ar': 'العربية', 'nl': 'Nederlands', 'ja': '日本語', 'ko': '한국어', 'zh': '中文'}
def font(lang, size):
    if lang == 'ar': return ImageFont.truetype(os.path.join(FONTS, 'NotoNaskhArabic-Bold.ttf'), size)
    if lang in ('ja', 'ko', 'zh'):
        f = ImageFont.truetype(os.path.join(FONTS, {'ja': 'NotoSansJP.ttf', 'ko': 'NotoSansKR.ttf', 'zh': 'NotoSansSC.ttf'}[lang]), size)
        try: f.set_variation_by_axes([900])
        except Exception: pass
        return f
    return ImageFont.truetype(os.path.join(FONTS, 'Inter-800.ttf'), size)
def title_of(lang, folder):
    s = open(os.path.join(ROOT, folder, 'lang', lang + '.js'), encoding='utf-8').read()
    return re.search(r'"title": "([^"]*)"', s).group(1)
def fit(draw, text, lang, size, maxw):
    while size > 30:
        f = font(lang, size); kw = {'direction': 'rtl', 'language': 'ar'} if lang == 'ar' else {}
        w = draw.textlength(text, font=f, **kw)
        if w <= maxw: return f, kw, w
        size -= 4
    return f, kw, w
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--lang', nargs='*', default=LANGS); ap.add_argument('--part', default='s01-k1'); ap.add_argument('--folder', default='h1-s01-k1'); a = ap.parse_args()
    kisim = 'H1-' + a.part.upper()
    bg0 = Image.open(os.path.join(ROOT, 'ortak', 'kapak', 'arka.png')).convert('RGB').resize((1280, 720), Image.LANCZOS)
    for lang in a.lang:
        im = bg0.copy().convert('RGBA')
        ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
        for y in range(300): od.line([(0, y), (1280, y)], fill=(22, 16, 64, int(215 * (1 - y / 300) ** 1.4)))
        for y in range(120): od.line([(0, 720 - y), (1280, 720 - y)], fill=(22, 16, 64, int(150 * (1 - y / 120) ** 1.5)))
        im = Image.alpha_composite(im, ov); d = ImageDraw.Draw(im)
        # ust etiket
        bf = ImageFont.truetype(os.path.join(FONTS, 'Bungee-Regular.ttf'), 50); lab = 'LEXO & LEXA'
        d.text((640, 22), lab, font=bf, fill=(255, 210, 63), anchor='mt', stroke_width=7, stroke_fill=(20, 12, 50))
        # ana baslik
        t = title_of(lang, a.folder); t = t if lang in ('ar', 'ja', 'ko', 'zh') else t.upper()
        f, kw, w = fit(d, t, lang, 150, 1120)
        d.text((640, 128 if lang != 'ar' else 62), t, font=f, fill=(255, 255, 255), anchor='mt', stroke_width=10, stroke_fill=(20, 12, 50), **kw)
        # dil cipi
        nf = font(lang, 62 if lang == 'ar' else 44); n = NATIVE[lang]; nkw = {'direction': 'rtl', 'language': 'ar'} if lang == 'ar' else {}
        nw = d.textlength(n, font=nf, **nkw); pad = 30
        box = (640 - nw / 2 - pad, 622, 640 + nw / 2 + pad, 622 + 72)
        d.rounded_rectangle(box, radius=36, fill=(255, 210, 63), outline=(20, 12, 50), width=6)
        d.text((640, 658), n, font=nf, fill=(40, 26, 100), anchor='mm', **nkw)
        # sezon rozeti
        sf = ImageFont.truetype(os.path.join(FONTS, 'Inter-800.ttf'), 30)
        d.rounded_rectangle((28, 622, 28 + 190, 622 + 56), radius=28, fill=(40, 26, 100), outline=(255, 255, 255), width=4)
        d.text((28 + 95, 650), 'S1 · E1–5', font=sf, fill=(255, 255, 255), anchor='mm')
        out = os.path.join(ROOT, 'yayin-kuyrugu', lang); os.makedirs(out, exist_ok=True)
        p = os.path.join(out, kisim + '-kapak.png'); im.convert('RGB').save(p, optimize=True); print(lang, t, os.path.getsize(p) // 1024, 'KB')
if __name__ == '__main__': main()
