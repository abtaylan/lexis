"""Lexis Muzikle Ogren - YouTube kapak (thumbnail) uretici, 1280x720 PNG.
Kullanim (repo kokunden):  python content/muzikle-ogrenme/tools/make_thumb.py en-b1-101-a-light-within [...]
Cikti: content/muzikle-ogrenme/clips/<id>/thumb.png
Stil: klip arka plani (tema paleti + seviyeye gore sadelestirme), beyaz yari saydam kart, Lexis logosu, seviye rozeti.
"""
import json, sys, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, str(Path(__file__).resolve().parent))
import make_clip as mc

ROOT, HERE = mc.ROOT, mc.HERE
POP_B = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
POP_M = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
BADGE = {"A1": (22, 163, 120), "A2": (124, 92, 250), "B1": (249, 115, 22), "B2": (225, 29, 72)}
W, H = 1280, 720


def fit(draw, text, path, maxw, maxh, start, minsize=60):
    size = start
    while size >= minsize:
        f = ImageFont.truetype(path, size)
        words, lines, cur = text.split(), [], ""
        for w in words:
            t = (cur + " " + w).strip()
            if draw.textlength(t, font=f) <= maxw: cur = t
            else: lines.append(cur); cur = w
        lines.append(cur)
        if len(lines) <= 3 and len(lines) * size * 1.12 <= maxh and all(draw.textlength(l, font=f) <= maxw for l in lines):
            return f, lines
        size -= 4
    return f, lines


def make(song):
    folder = ROOT / song.split("-")[0] / song
    d = json.loads((folder / "lyrics.json").read_text(encoding="utf-8"))
    tid = int(song.split("-")[2]); lvl = d["level"]
    top, bot, acc, acc2 = mc.THEMES.get(tid, mc.THEMES[101])
    nsh, amult, simple, hill, kinds = mc.LEVEL_STYLE.get(lvl, mc.LEVEL_STYLE["A1"])
    simple = min(simple, 0.3)  # kapakta renk canli kalsin
    soft = (244, 247, 250)
    mix = lambda c: tuple(int(c[i] * (1 - simple) + soft[i] * simple) for i in range(3))
    img = mc.bg_image(W, H, mix(top), mix(bot)).convert("RGBA")
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
    for b in mc.make_bokeh(W, H, acc, tid, max(nsh, 12), max(amult, .8), kinds):
        x, y, r = b["x"], b["y"], b["r"] * 0.9; col = b["col"] + (int(b["a"] * 0.8),)
        if b["kind"] == "s": mc.star(od, x, y, r * .6, b["rot"], col)
        elif b["kind"] == "b": od.ellipse([x-r*.7, y-r*.7, x+r*.7, y+r*.7], outline=col, width=6)
        else: od.ellipse([x-r*.5, y-r*.5, x+r*.5, y+r*.5], fill=col)
    ov = ov.filter(ImageFilter.GaussianBlur(1.5))
    img = Image.alpha_composite(img, ov)
    # kart
    card = Image.new("RGBA", (W, H), (0, 0, 0, 0)); cd = ImageDraw.Draw(card)
    cd.rounded_rectangle([60, 120, W - 60, H - 110], radius=44, fill=(255, 255, 255, 215))
    img = Image.alpha_composite(img, card)
    dr = ImageDraw.Draw(img)
    # logo
    lg = Image.open(HERE / "lexis-logo-pro.png").convert("RGBA"); lh = 84
    lg = lg.resize((int(lg.width * lh / lg.height), lh)); img.alpha_composite(lg, (60, 20))
    # rozet
    bc = BADGE.get(lvl, (124, 92, 250)); bf = ImageFont.truetype(POP_B, 38)
    bt = f"{lvl} · {mc.LEVEL_NAME.get(lvl, '')}"; bw = int(dr.textlength(bt, font=bf)) + 64
    dr.rounded_rectangle([W - 60 - bw, 32, W - 60, 100], radius=34, fill=bc + (255,))
    dr.text((W - 60 - bw + 32, 40), bt, font=bf, fill=(255, 255, 255))
    # baslik
    INK = mc.INK
    f, lines = fit(dr, d["title"], POP_B, W - 200, 330, 132)
    lh_ = int(f.size * 1.12); y = 150
    tr_f = ImageFont.truetype(POP_M, 56)
    total = len(lines) * lh_ + 78
    y = 120 + ((H - 110 - 120) - total) // 2 - 40
    for l in lines:
        dr.text((110, y), l, font=f, fill=INK); y += lh_
    dr.text((110, y + 10), d.get("title_tr", ""), font=tr_f, fill=bc)
    # alt serit
    sf = ImageFont.truetype(POP_B, 32)
    dr.rounded_rectangle([0, H - 84, W, H], radius=0, fill=(30, 40, 80, 255))
    dr.text((60, H - 68), "English Song + Turkish Subtitles", font=sf, fill=(255, 255, 255))
    sw = dr.textlength("lexiswords.com", font=sf); dr.text((W - 60 - sw, H - 68), "lexiswords.com", font=sf, fill=(255, 214, 90))
    out = folder.parent.parent / "clips" / song / "thumb.png"; out.parent.mkdir(parents=True, exist_ok=True)
    img.convert("RGB").save(out); print(out)


if __name__ == "__main__":
    for s in sys.argv[1:]: make(s)
