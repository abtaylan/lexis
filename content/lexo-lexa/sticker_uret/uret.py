#!/usr/bin/env python3
"""Lexo&Lexa sticker ürün üreticisi — her hikâye için 7 ürün (sticker, words-all, bookmark,
bookmarks-all, coloring, cards, stamps). A4 300 dpi PDF + önizleme jpg üretir.
Kullanım:  python3 uret.py <pack> [<tür> ...]   (örn. python3 uret.py hint all)
Çıktı: web/public/stickers ve landing/public/stickers (aynı dosyalar).
Yeni hikâye için STORIES'e bir giriş ekle (REHBER: content/lexo-lexa/YENI_HIKAYE_EKLEME_REHBERI.md §5.4)."""
import io, json, os, re, sys, glob
import cairosvg
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

sys.path.insert(0, os.path.dirname(__file__))
from icons import BOZKIR, HINT, DENIZ, AFRIKA, NIL, BAGDAT, KAFKASYA, ANADOLU

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
CONTENT = os.path.join(ROOT, 'content', 'lexo-lexa')
MASC = os.path.join(ROOT, 'web', 'public', 'mascots')
OUTS = [os.path.join(ROOT, 'web', 'public', 'stickers'), os.path.join(ROOT, 'landing', 'public', 'stickers')]
FD = '/usr/share/fonts/truetype/google-fonts/ofl/'
F_TITLE = FD + 'archivoblack/ArchivoBlack-Regular.ttf'
F_X = FD + 'firasans/FiraSans-ExtraBold.ttf'
F_B = FD + 'firasans/FiraSans-Bold.ttf'
W, H = 2480, 3507
INK = (43, 34, 48)
PINK = (240, 98, 146)
FOOT = '© Lexis Production · lexisapp · lexiswords.com / youtube.com/@lexiswordsapp'
PAL = [(190, 50, 62), (46, 120, 160), (132, 84, 200), (40, 150, 100), (214, 130, 34), (30, 140, 190), (150, 60, 110), (60, 150, 130), (35, 45, 90)]


def font(path, size): return ImageFont.truetype(path, size)


def page(): return Image.new('RGB', (W, H), 'white')


def ctext(d, cx, y, text, f, fill=INK, anchor='mm'):
    d.text((cx, y), text, font=f, fill=fill, anchor=anchor)


def title(im, text):
    ctext(ImageDraw.Draw(im), W // 2, 150, text.upper(), font(F_TITLE, 78))


def footer(im, text=FOOT):
    ctext(ImageDraw.Draw(im), W // 2, H - 90, text, font(F_B, 34), (110, 110, 120))


def svg_img(svg, w):
    png = cairosvg.svg2png(bytestring=svg.encode(), output_width=w)
    return Image.open(io.BytesIO(png)).convert('RGBA')


def mascot(who, pose, h):
    im = Image.open(os.path.join(MASC, f'{who}-{pose}.png')).convert('RGBA')
    return im.resize((int(im.width * h / im.height), h), Image.LANCZOS)


def with_outline(im, border=16, shadow=True):
    """Çıkartma etkisi: beyaz kalın kenar + hafif gölge."""
    pad = border * 2 + 8
    base = Image.new('RGBA', (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0))
    base.paste(im, (pad, pad), im)
    a = base.getchannel('A')
    grow = a.filter(ImageFilter.GaussianBlur(border * 0.55)).point(lambda v: 255 if v > 22 else 0)
    grow = grow.filter(ImageFilter.GaussianBlur(1.6))
    out = Image.new('RGBA', base.size, (0, 0, 0, 0))
    if shadow:
        sh = Image.new('RGBA', base.size, (40, 30, 60, 0))
        sh.putalpha(grow.filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v * 0.28)))
        out.alpha_composite(sh, (4, 8))
    white = Image.new('RGBA', base.size, (255, 255, 255, 255))
    white.putalpha(grow)
    out.alpha_composite(white)
    out.alpha_composite(base)
    return out


def paste_c(im, sticker, cx, cy):
    im.paste(sticker, (int(cx - sticker.width / 2), int(cy - sticker.height / 2)), sticker)


def pill(im, cx, cy, text, size=44, fill=PINK, fg='white'):
    d = ImageDraw.Draw(im)
    f = font(F_X, size)
    tw = d.textlength(text, font=f)
    w, h = tw + size * 1.4, size * 1.7
    d.rounded_rectangle((cx - w / 2 - 5, cy - h / 2 - 5, cx + w / 2 + 5, cy + h / 2 + 5), h / 2 + 5, fill='white')
    d.rounded_rectangle((cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), h / 2, fill=fill)
    d.text((cx, cy + 1), text, font=f, fill=fg, anchor='mm')


def save(pages, name, prev_w=496, prev_size=None):
    """pages: PIL RGB sayfalar. PDF (300 dpi) + 1. sayfa önizleme jpg'i, tüm çıkış klasörlerine."""
    pages = [p.convert('RGB') for p in pages]
    prev = pages[0].resize(prev_size or (496, 702), Image.LANCZOS)
    for o in OUTS:
        os.makedirs(o, exist_ok=True)
        pages[0].save(os.path.join(o, name + '.pdf'), save_all=True, append_images=pages[1:], resolution=300, quality=88)
        prev.save(os.path.join(o, name + '.jpg'), quality=86)
    print('✓', name, len(pages), 'sayfa')


# ----------------------------------------------------------------- hikâye verisi
STORIES = {
    'bozkir': dict(slug='bozkir', first=46, label='STEPPE ROAD', icons=BOZKIR, region='Steppe Road',
                   cities=['Osh', 'Tian Shan', 'Kashgar', 'Kashgar Bazaar', 'Balasagun', 'Taraz', 'Otrar', 'Turkistan', 'Steppe Table'],
                   chars=[('aigerim', 'AIGERIM', 'SONG KEEPER', (46, 120, 160)), ('arman', 'ARMAN', 'HORSE WHISPERER', (190, 50, 62))],
                   obj=('YURT', 'MOSQUE')),
    'hint': dict(slug='hint', first=55, label='INDIA ROAD', icons=HINT, region='India Road',
                 cities=['Pamir', 'Balkh', 'Herat', 'Ghazni', 'Lahore', 'Delhi', 'Agra', 'Hyderabad', 'Gujarat'],
                 chars=[('sana', 'SANA', 'GARDEN DREAMER', (40, 150, 100)), ('rustem', 'RUSTEM', 'SPICE FINDER', (214, 130, 34))],
                 obj=('ELEPHANT', 'TAJ DOME')),
    'deniz': dict(slug='deniz', first=64, label='MONSOON ROAD', icons=DENIZ, region='Monsoon Road',
                  cities=['Calicut', 'Ceylon', 'Aceh', 'Malacca', 'Java', 'Nanjing', 'Canton', 'Zaytun', 'Malindi'],
                  chars=[('tarik', 'TARIK', 'WIND READER', (30, 140, 190)), ('mei', 'MEI', 'BLUE-WHITE POTTER', (150, 60, 110))],
                  obj=('JUNK SHIP', 'COMPASS')),
    'afrika': dict(slug='afrika', first=73, label='GOLDEN ROAD', icons=AFRIKA, region='Golden Road',
                   cities=['Malindi', 'Kilwa', 'Zanzibar', 'Harar', 'Agadez', 'Gao', 'Djenne', 'Timbuktu', 'Cairo'],
                   chars=[('aisha', 'AISHA', 'SCRIBE GIRL', (40, 150, 100)), ('juma', 'JUMA', 'NET MENDER', (30, 140, 190))],
                   obj=('CAMEL', 'MUD MINARET')),
    'nil': dict(slug='nil', first=82, label='NILE TO ATLAS', icons=NIL, region='Nile to Atlas',
                cities=['Cairo', 'Al-Azhar', 'Citadel', 'Mamluk Cairo', 'Kiswa', 'Alexandria', 'Kairouan', 'Tunis', 'Algiers'],
                chars=[('yasin', 'YASIN', 'SIMIT SELLER', (214, 130, 34)), ('nura', 'NURA', 'PEN ARTIST', (30, 140, 190))],
                obj=('FELUCCA', 'LIGHTHOUSE')),
    'bagdat': dict(slug='bagdat', first=91, label='BAGHDAD TO TABRIZ', icons=BAGDAT, region='Baghdad to Tabriz',
                   cities=['Baghdad', 'House of Wisdom', 'Nizamiyya', 'Basra', 'Samarra', 'Nishapur', 'Isfahan', 'Shiraz', 'Tabriz'],
                   chars=[('harun', 'HARUN', 'PAPER RUNNER', (214, 130, 34)), ('shirin', 'SHIRIN', 'TILE PAINTER', (30, 140, 190))],
                   obj=('BLUE DOME', 'ASTROLABE')),
    'kafkasya': dict(slug='kafkasya', first=100, label='CAUCASUS TO VOLGA', icons=KAFKASYA, region='Caucasus to Volga',
                     cities=['Ganja', 'Sheki', 'Baku', 'Derbent', 'Bulgar', 'Kazan', 'Bashkortostan', 'Bakhchysarai', 'Sinop'],
                     chars=[('gulsum', 'GULSUM', 'BOOK KEEPER', (214, 130, 34)), ('aygul', 'AYGUL', 'HONEY HELPER', (30, 140, 190))],
                     obj=('SHIP', 'KEY')),
    'anadolu': dict(slug='anadolu', first=109, label='ANATOLIA ROAD', icons=ANADOLU, region='Anatolia Road',
                    cities=['Sinop', 'Amasya', 'Divrigi', 'Kayseri', 'Ahlat', 'Sogut', 'Iznik', 'Manisa', 'Edirne'],
                    chars=[('emel', 'EMEL', 'TILE PAINTER', (30, 140, 190)), ('efe', 'EFE', 'NET MENDER', (214, 130, 34))],
                    obj=('OPEN DOOR', 'KEY')),
    'andalusia': dict(slug='endulus', first=19, label='ANDALUSIA', region='Andalusia',
                      cities=['Tangier', 'Córdoba', 'Madinat al-Zahra', 'Seville', 'Toledo', 'Granada', 'Murcia', 'Chefchaouen', 'Fez'],
                      chars=[('amina', 'AMINA', 'SWEET TEA MAGIC', (214, 130, 34)), ('rafael', 'RAFAEL', 'MAP MASTER', (132, 84, 200))]),
    'balkans': dict(slug='balkanlar', first=28, label='BALKANS', region='Balkans',
                    cities=['Edirne', 'Plovdiv', 'Sofia', 'Skopje', 'Ohrid', 'Berat', 'Prizren', 'Sarajevo', 'Mostar'],
                    chars=[('defne', 'DEFNE', 'BRIDGE WALKER', (30, 140, 190)), ('emir', 'EMIR', 'QUICK FEET', (190, 50, 62))]),
    'uzbekistan': dict(slug='ozbekistan', first=37, label='UZBEKISTAN', region='Uzbekistan',
                       cities=['Tashkent', 'Fergana', 'Registan', 'Observatory', 'Shah-i-Zinda', 'Kalyan', 'Bukhara', 'Khiva', 'Khorezm'],
                       chars=[('madina', 'MADINA', 'SILK WEAVER', (150, 60, 110)), ('jasur', 'JASUR', 'STAR WATCHER', (35, 45, 90))]),
}


def season_words(st, i):
    """i: 0..8 sezon -> 10 bölümün kelime listeleri [(word, definition), ...]"""
    p = os.path.join(CONTENT, st['slug'], f'season-{st["first"] + i}.json')
    d = json.load(open(p, encoding='utf-8'))
    return [[(w['word'], w.get('definition', '')) for w in ch['words']] for ch in d['chapters']]


# ----------------------------------------------------------------- sheet'ler
def sheet_sticker(key):
    st = STORIES[key]
    im = page(); title(im, f'Lexo & Lexa - {st["label"]}')
    items = [('lexo', 'merhaba', 'HOLA!'), ('lexa', 'merhaba', 'HOLA!'), (None, None, 'LEXO & LEXA')]
    cells = []
    for who, pose, lab in items:
        if who: cells.append((mascot(who, pose, 330), lab))
        else:
            a, b = mascot('lexo', 'mutlu', 300), mascot('lexa', 'mutlu', 300)
            c = Image.new('RGBA', (a.width + b.width - 30, 300), (0, 0, 0, 0)); c.paste(a, (0, 0), a); c.paste(b, (a.width - 30, 0), b)
            cells.append((c, lab))
    for lab, svg in st['icons']:
        cells.append((svg_img(g_wrap(svg), 420), lab))
    cw, ch = 760, 600
    for i, (art, lab) in enumerate(cells[:15]):
        r, c = divmod(i, 3)
        cx, cy = 120 + cw * c + cw / 2, 290 + ch * r + 260
        paste_c(im, with_outline(art), cx, cy)
        pill(im, cx, cy + 250, lab)
    footer(im)
    save([im], f'{key}-sticker')


def g_wrap(s): return s  # icons zaten <svg> sarmalı


def sheet_words(key):
    st = STORIES[key]; pages = []
    for i in range(9):
        eps = season_words(st, i)
        im = page(); title(im, f'{st["region"]} - Words of Season {st["first"] + i}')
        d = ImageDraw.Draw(im)
        for e, words in enumerate(eps[:10]):
            r, c = divmod(e, 2)
            cx, cy = 640 + 1200 * c, 560 + 560 * r
            w, defn = words[0] if words else ('', '')
            d.ellipse((cx - 235, cy - 235, cx + 235, cy + 235), fill=(255, 214, 64), outline=INK, width=8)
            d.ellipse((cx - 210, cy - 210, cx + 210, cy + 210), outline=(255, 255, 255), width=8)
            ctext(d, cx, cy - 50, w.upper(), font(F_TITLE, 72 if len(w) < 8 else 54 if len(w) < 11 else 42))
            ctext(d, cx, cy + 40, 'word of the story', font(F_B, 36), (120, 80, 20))
            ctext(d, cx, cy + 100, f'S{st["first"] + i} · EP {e + 1:02d}', font(F_X, 44), (190, 50, 62))
        footer(im); pages.append(im)
    save(pages, f'{key}-words-all', prev_size=(700, 990))


def bm_art(w, h, top, who, pose, sub, words=None, icons=None, label=''):
    """Tek ayraç: renkli üst, maskot, başlık, kelimeler."""
    b = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(b)
    d.rounded_rectangle((0, 0, w - 1, h - 1), 40, fill=(255, 248, 232), outline=top, width=10)
    d.rounded_rectangle((0, 0, w - 1, h * 0.36), 40, fill=top)
    d.rectangle((0, h * 0.2, w - 1, h * 0.36), fill=top)
    d.ellipse((w / 2 - 22, 36, w / 2 + 22, 80), fill='white', outline=INK, width=5)
    m = mascot(who, pose, int(h * 0.26)); b.paste(m, (int(w / 2 - m.width / 2), int(h * 0.1)), m)
    ctext(d, w / 2, h * 0.395, sub, font(F_X, int(w * 0.105)), top)
    if label: ctext(d, w / 2, h * 0.435, label, font(F_B, int(w * 0.07)), (110, 90, 90))
    if words:
        d.rounded_rectangle((w * 0.12, h * 0.47, w * 0.88, h * 0.50), 20, fill=PINK)
        ctext(d, w / 2, h * 0.485, 'MY 5 WORDS', font(F_X, int(w * 0.075)), (255, 255, 255))
        for k, wd in enumerate(words[:5]):
            y = h * 0.54 + k * h * 0.078
            d.rounded_rectangle((w * 0.1, y, w * 0.9, y + h * 0.062), 24, fill=(255, 255, 255), outline=top, width=5)
            ctext(d, w / 2, y + h * 0.031, wd.upper(), font(F_X, int(w * 0.082)), INK)
    if icons:
        for k, svg in enumerate(icons):
            ic = with_outline(svg_img(svg, int(w * 0.5)), 10, False); paste_c(b, ic, w / 2, h * (0.56 + 0.145 * k))
    return b


def sheet_bookmark(key):
    st = STORIES[key]
    im = page(); title(im, f'Lexo & Lexa Bookmarks - {st["label"]}')
    ics = [svg_img_icon(st, n) for n in range(2, 12)]
    for i in range(4):
        top = PAL[(i * 2) % 9]
        sel = [ics[(i * 3 + k) % len(ics)] for k in range(3)]
        a = bm_art(520, 2400, top, 'lexo' if i % 2 == 0 else 'lexa', ['merhaba', 'mutlu', 'dusunuyor', 'saskin'][i], st['label'], icons=sel, label='Lexo & Lexa')
        im.paste(a, (150 + i * 560, 330), a)
    footer(im); save([im], f'{key}-bookmark')


def svg_img_icon(st, n): return st['icons'][n][1]


def sheet_bookmarks_all(key):
    st = STORIES[key]; pages = []
    for i in range(9):
        eps = season_words(st, i); im = page(); title(im, f'My Word Bookmarks - Season {st["first"] + i}')
        top = PAL[i % 9]
        for e in range(10):
            r, c = divmod(e, 5)
            ws = [w for w, _ in (eps[e] if e < len(eps) else [])]
            a = bm_art(440, 1440, top if e % 2 == 0 else PAL[(i + 4) % 9], 'lexo' if e % 2 == 0 else 'lexa', ['mutlu', 'merhaba'][e % 2], f'S{st["first"] + i} · EP {e + 1:02d}', words=ws)
            im.paste(a, (150 + c * 440 + c * 20 - 0, 300 + r * 1560), a)
        footer(im); pages.append(im)
    save(pages, f'{key}-bookmarks-all', prev_size=(700, 990))


def sheet_cards(key):
    st = STORIES[key]; im = page(); title(im, f'Collector Cards - {st["label"]} Set 1')
    d = ImageDraw.Draw(im)
    w0 = json.load(open(os.path.join(CONTENT, st['slug'], f'season-{st["first"]}.json'), encoding='utf-8'))['chapters']
    words = [ch['words'][1]['word'] if len(ch['words']) > 1 else ch['words'][0]['word'] for ch in w0]
    (s1, s2) = st['chars']
    cards = [(s1[0], s1[1], s1[2], s1[3], None), (s2[0], s2[1], s2[2], s2[3], None),
             (None, 'LEXA', 'BIG IDEAS', (45, 184, 168), 'lexa'), (None, 'LEXO', 'BRAVE HEART', (124, 92, 214), 'lexo')]
    cw, chh = 1070, 1440
    for i, (slug, name, power, col, who) in enumerate(cards):
        r, c = divmod(i, 2)
        x, y = 140 + c * (cw + 60), 290 + r * (chh + 50)
        d.rounded_rectangle((x, y, x + cw, y + chh), 50, fill=(255, 248, 232), outline=col, width=12)
        d.rounded_rectangle((x, y, x + cw, y + 120), 50, fill=col); d.rectangle((x, y + 60, x + cw, y + 120), fill=col)
        ctext(d, x + cw / 2, y + 62, name, font(F_X, 62), 'white')
        if who:
            art = with_outline(mascot(who, 'merhaba' if who == 'lexa' else 'mutlu', 760), 14)
        else:
            svg = open(os.path.join(CONTENT, st['slug'], 'gorseller', 'karakterler', slug + '.svg'), encoding='utf-8').read()
            art = with_outline(svg_img(svg, 690), 14)
        paste_c(im, art, x + cw / 2, y + 590)
        pill(im, x + cw / 2, y + 1060, name, size=62, fill=PINK)
        ctext(d, x + cw / 2, y + 1190, f'POWER: {power}', font(F_X, 46), INK)
        ctext(d, x + cw / 2, y + 1290, f'Word: {words[(i * 3 + 1) % len(words)]}', font(F_B, 44), col)
    footer(im); save([im], f'{key}-cards')


def sheet_stamps(key):
    st = STORIES[key]; im = page(); title(im, f"Grandpa's Journey Notebook - {st['region']}")
    d = ImageDraw.Draw(im)
    for i, city in enumerate(st['cities']):
        r, c = divmod(i, 3); col = PAL[i % 9]
        cx, cy = 440 + c * 800, 660 + r * 900; R = 340
        d.ellipse((cx - R - 6, cy - R - 6, cx + R + 6, cy + R + 6), fill=(255, 255, 255), outline=(225, 225, 232), width=12)
        d.ellipse((cx - R + 20, cy - R + 20, cx + R - 20, cy + R - 20), outline=col, width=12)
        d.ellipse((cx - R + 60, cy - R + 60, cx + R - 60, cy + R - 60), outline=col, width=5)
        ctext(d, cx, cy - 200, "GRANDPA'S JOURNEY", font(F_B, 34), col)
        star = svg_img(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 8 L61 37 L92 38 L67 57 L76 88 L50 70 L24 88 L33 57 L8 38 L39 37Z" fill="rgb{col}"/></svg>', 150)
        paste_c(im, star, cx, cy - 90)
        f = font(F_TITLE, 84 if len(city) < 9 else 60 if len(city) < 13 else 48)
        ctext(d, cx, cy + 60, city.upper(), f, col)
        ctext(d, cx, cy + 150, f'SEASON {st["first"] + i}', font(F_X, 44), col)
    footer(im); save([im], f'{key}-stamps')


def sheet_coloring(key):
    st = STORIES[key]; im = page(); title(im, f'Color Lexo & Lexa - {st["label"]}')
    # Üstteki Lexo&Lexa çizgi sanatı: mevcut balkans boyama sayfasından alınır (aynı çizgi sanatı)
    src = os.path.join(OUTS[0], 'balkans-coloring.jpg')
    ref = os.environ.get('COLOR_REF') or '/tmp/balkans-coloring-300.png'
    art = Image.open(ref).convert('RGB').crop((100, 330, 2380, 1960))
    im.paste(art, (100, 280))
    ic = {n: s for n, s in st['icons']}
    names = st.get('obj') or [st['icons'][0][0], st['icons'][5][0]]
    for k, n in enumerate(names):
        svg = re.sub(r'fill="(?!none)[^"]*"', 'fill="white"', ic[n]).replace('stroke-width="3.2"', 'stroke-width="4"')
        a = svg_img(svg, 920); paste_c(im, a, 640 + k * 1200, 2680)
    ImageDraw.Draw(im)
    ctext(ImageDraw.Draw(im), W // 2, H - 150, 'Color me!', font(F_B, 44), (110, 110, 120))
    footer(im); save([im], f'{key}-coloring')


SHEETS = dict(sticker=sheet_sticker, words=sheet_words, bookmark=sheet_bookmark, bookmarks=sheet_bookmarks_all,
              cards=sheet_cards, stamps=sheet_stamps, coloring=sheet_coloring)

if __name__ == '__main__':
    key = sys.argv[1]
    kinds = sys.argv[2:] or ['all']
    for k in (SHEETS if 'all' in kinds else kinds):
        SHEETS[k](key)
