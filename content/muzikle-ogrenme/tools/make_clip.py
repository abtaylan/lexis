"""Lexis Muzikle Ogren - sozlu klip (lyric video) uretici. PIL + ffmpeg.
Kullanim (repo kokunden):
  python content/muzikle-ogrenme/tools/make_clip.py en-a1-101-islam-is-peace [--fps 24] [--size 1920x1080] [--frame 12.0]
Cikti: content/muzikle-ogrenme/clips/<id>/<id>.mp4, <id>.en.srt, <id>.tr.srt, <id>.txt (YouTube aciklamasi)
Kurallar: insan figuru yok (ozellikle peygamber sarkilari), soyut/sakin gorsel, EN + TR sozler, kelime vurgusu.
"""
import argparse, json, math, subprocess, sys, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
import os
if os.name == "nt":
    FONT_B, FONT_R = "C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/segoeui.ttf"

# tema (101..105) -> (ust renk, alt renk, vurgu)
THEMES = {
    101: ((120, 220, 235), (255, 236, 160), (0, 150, 136), (255, 160, 60)),   # turkuaz -> sari
    102: ((150, 170, 255), (255, 210, 230), (92, 70, 200), (255, 170, 70)),   # mor-mavi -> pembe
    103: ((255, 170, 150), (255, 232, 170), (214, 48, 60), (40, 150, 200)),   # mercan -> krem
    104: ((170, 230, 150), (200, 240, 255), (46, 140, 70), (255, 150, 60)),   # yesil -> gok mavisi
    105: ((200, 170, 255), (170, 235, 255), (130, 70, 200), (255, 160, 90)),  # lila -> acik mavi
}
INK = (30, 40, 80)
# seviye -> (sekil sayisi, saydamlik carpani, sadelestirme(0=canli,1=sade), tepe (alt dalga) carpani, sekil turleri)
LEVEL_STYLE = {
    "A1": (22, 1.00, 0.00, 1.0, ["c", "s", "s", "b"]),
    "A2": (14, 0.80, 0.22, 0.8, ["c", "s", "b"]),
    "B1": (8, 0.55, 0.45, 0.5, ["c", "b"]),
    "B2": (4, 0.38, 0.62, 0.3, ["c", "b"]),
    "C1": (2, 0.25, 0.75, 0.2, ["b"]),
    "C2": (0, 0.0, 0.85, 0.1, ["b"]),
}
SITE = "lexiswords.com"
HERE = Path(__file__).resolve().parent
LEVEL_NAME = {"A1": "Beginner", "A2": "Elementary", "B1": "Intermediate", "B2": "Upper-Intermediate", "C1": "Advanced", "C2": "Proficient"}


def font(path, size):
    return ImageFont.truetype(path, size)


def wrap(draw, words, f, maxw):
    """kelime listesini (metin, idx) satirlara boler."""
    lines, cur = [], []
    for w in words:
        t = " ".join(x[0] for x in cur + [w])
        if cur and draw.textlength(t, font=f) > maxw:
            lines.append(cur); cur = [w]
        else:
            cur.append(w)
    if cur: lines.append(cur)
    return lines


def bg_image(W, H, top, bot):
    img = Image.new("RGB", (W, H))
    px = ImageDraw.Draw(img)
    for y in range(H):
        t = y / (H - 1)
        px.line([(0, y), (W, y)], fill=tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)))
    return img


def make_bokeh(W, H, accent, seed, n=22, amult=1.0, kinds=None):
    rnd = random.Random(seed)
    cols = [(255, 255, 255), (255, 214, 90), (255, 140, 170), (120, 200, 255), (160, 235, 170)]
    return [dict(x=rnd.random() * W, y=rnd.random() * H, r=rnd.randint(28, 90), sp=rnd.uniform(10, 30),
                 ph=rnd.random() * 6.28, a=int(rnd.randint(130, 200) * amult), kind=rnd.choice(kinds or ["c", "s", "b"]),
                 col=rnd.choice(cols), rot=rnd.random() * 6.28) for _ in range(n)]


def star(od, x, y, r, rot, fill):
    pts = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.45
        ang = rot + i * math.pi / 5
        pts.append((x + rr * math.sin(ang), y - rr * math.cos(ang)))
    od.polygon(pts, fill=fill)


def social_icon(dr, kind, cx, cy, r, f):
    """basit, kendi cizdigimiz sosyal medya simgeleri."""
    W_ = (255, 255, 255)
    if kind == "instagram":
        dr.rounded_rectangle([cx - r, cy - r, cx + r, cy + r], radius=r * 0.55, fill=(225, 48, 108))
        dr.rounded_rectangle([cx - r * .6, cy - r * .6, cx + r * .6, cy + r * .6], radius=r * .35, outline=W_, width=max(3, int(r * .14)))
        dr.ellipse([cx - r * .27, cy - r * .27, cx + r * .27, cy + r * .27], outline=W_, width=max(3, int(r * .14)))
        dr.ellipse([cx + r * .33, cy - r * .5, cx + r * .5, cy - r * .33], fill=W_)
    elif kind == "youtube":
        dr.rounded_rectangle([cx - r * 1.2, cy - r * .85, cx + r * 1.2, cy + r * .85], radius=r * .45, fill=(255, 0, 0))
        dr.polygon([(cx - r * .3, cy - r * .45), (cx - r * .3, cy + r * .45), (cx + r * .5, cy)], fill=W_)
    else:
        bg, ch = {"tiktok": ((20, 20, 20), "♪"), "facebook": ((24, 119, 242), "f"), "x": ((0, 0, 0), "X"),
                  "threads": ((30, 30, 30), "@"), "whatsapp": ((37, 211, 102), "W")}[kind]
        dr.ellipse([cx - r, cy - r, cx + r, cy + r], fill=bg)
        tw = dr.textlength(ch, font=f)
        dr.text((cx - tw / 2, cy - f.size * 0.62), ch, font=f, fill=W_)


def srt_time(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("song"); ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--size", default="1920x1080"); ap.add_argument("--frame", type=float)
    a = ap.parse_args()
    W, H = map(int, a.size.split("x"))
    folder = ROOT / a.song.split("-")[0] / a.song
    d = json.loads((folder / "lyrics.json").read_text(encoding="utf-8"))
    theme_id = int(a.song.split("-")[2])
    top, bot, acc, acc2 = THEMES.get(theme_id, THEMES[101])
    lines = d["lines"]; words = d["words"]
    intro = 3.0
    dur_audio = max(l["end"] for l in lines)
    total = dur_audio + 4.0 + intro * 0  # ses + bitis karti
    out = ROOT / "clips" / a.song; out.mkdir(parents=True, exist_ok=True)

    # SRT dosyalari
    for lang, key in (("en", "text"), ("tr", "tr")):
        with open(out / f"{a.song}.{lang}.srt", "w", encoding="utf-8") as f:
            for n, l in enumerate(lines, 1):
                f.write(f"{n}\n{srt_time(l['start'])} --> {srt_time(l['end'])}\n{l[key]}\n\n")

    scale = H / 1080
    fT = font(FONT_B, int(78 * scale)); fS = font(FONT_R, int(44 * scale)); fL = font(FONT_B, int(56 * scale))
    fTR = font(FONT_R, int(46 * scale)); fSm = font(FONT_B, int(30 * scale)); fBig = font(FONT_B, int(66 * scale))
    LOGO_FULL = Image.open(HERE / "lexis-logo-pro.png").convert("RGBA")
    ICON = Image.open(HERE / "lexis-logo-pro.png").convert("RGBA"); ih = int(150 * scale); ICON = ICON.resize((int(ICON.width * ih / ICON.height), ih))
    nsh, amult, simple, hill, kinds = LEVEL_STYLE.get(d["level"], LEVEL_STYLE["A1"])
    soft = (244, 247, 250)
    mixc = lambda c: tuple(int(c[i] * (1 - simple) + soft[i] * simple) for i in range(3))
    top, bot = mixc(top), mixc(bot)
    base = bg_image(W, H, top, bot)
    bokeh = make_bokeh(W, H, acc, theme_id, nsh, amult, kinds)
    dummy = ImageDraw.Draw(base)
    # satir -> kelime listesi
    by_line = {}
    for w in words: by_line.setdefault(w["line"], []).append(w)

    def frame_at(t):
        img = base.copy()
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
        for b in bokeh:
            y = (b["y"] - b["sp"] * t) % (H + 300) - 150
            x = b["x"] + 40 * math.sin(t * 0.4 + b["ph"])
            al = int(b["a"] * (0.75 + 0.25 * math.sin(t * 1.1 + b["ph"])))
            fillc = b["col"] + (al,)
            if b["kind"] == "s":
                star(od, x, y, b["r"] * 0.6, b["rot"] + t * 0.5, fillc)
            elif b["kind"] == "b":
                od.ellipse([x - b["r"] * .7, y - b["r"] * .7, x + b["r"] * .7, y + b["r"] * .7], outline=fillc, width=6)
            else:
                od.ellipse([x - b["r"] * .5, y - b["r"] * .5, x + b["r"] * .5, y + b["r"] * .5], fill=fillc)
        for k in range(3):  # alt dalgali tepeler
            bx = W * (0.15 + 0.35 * k) + 20 * math.sin(t * .5 + k)
            od.ellipse([bx - W * .3, H * 0.93, bx + W * .3, H * 1.4], fill=(255, 255, 255, int((60, 45, 35)[k] * hill)))
        ov = ov.filter(ImageFilter.GaussianBlur(1.2 * scale))
        img = Image.alpha_composite(img.convert("RGBA"), ov)
        dr = ImageDraw.Draw(img)
        cx = W // 2
        # ust sol: marka, ust sag: seviye
        dr.text((60 * scale, 40 * scale), "Lexis  |  Learn with Music", font=fSm, fill=INK + (200,))
        lvl = f"{d['level']}  ·  {LEVEL_NAME.get(d['level'], '')}"
        dr.text((W - 60 * scale - dr.textlength(lvl, font=fSm), 40 * scale), lvl, font=fSm, fill=acc + (255,))
        if t < intro and t < lines[0]["start"]:
            al = min(1, t / 0.8, (lines[0]["start"] - t) / 0.6 if lines[0]["start"] < intro else 1)
            al = max(0, min(1, al))
            for txt, f, y, col in ((d["title"], fT, H * 0.36, INK), (d.get("title_tr", ""), fS, H * 0.5, acc)):
                tw = dr.textlength(txt, font=f)
                dr.text((cx - tw / 2, y), txt, font=f, fill=col + (int(255 * al),))
        elif t > dur_audio + 0.4:
            al = min(1, (t - dur_audio - 0.4) / 0.8)
            A = int(255 * al)
            dr.rounded_rectangle([W * .12, H * .1, W * .88, H * .9], radius=40 * scale, fill=(255, 255, 255, int(235 * al)))
            lg = LOGO_FULL.copy(); lh_ = int(H * .31); lg = lg.resize((int(lg.width * lh_ / lg.height), lh_))
            lg.putalpha(lg.getchannel("A").point(lambda v: int(v * al)))
            img.alpha_composite(lg, (cx - lg.width // 2, int(H * .13)))
            for txt, f, y, col in (("Learn English with music", fBig, H * .45, INK), ("Müzikle İngilizce öğren", fS, H * .55, acc),
                                   ("Free on web, iOS & Android", fSm, H * .62, INK)):
                tw = dr.textlength(txt, font=f)
                dr.text((cx - tw / 2, y), txt, font=f, fill=col + (A,))
            kinds = ["instagram", "youtube", "tiktok", "facebook", "x", "threads"]
            r = int(46 * scale); gap = int(40 * scale)
            totw = len(kinds) * 2 * r + (len(kinds) - 1) * gap; x0 = cx - totw / 2 + r
            lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
            for i, kd in enumerate(kinds):
                social_icon(ld, kd, x0 + i * (2 * r + gap), H * .73, r, fSm)
            lay.putalpha(lay.getchannel("A").point(lambda v: int(v * al)))
            img.alpha_composite(lay)
            dr = ImageDraw.Draw(img)
            for txt, f, y, col in (("@lexisappinfo", fS, H * .79, acc), (SITE, fSm, H * .86, INK)):
                tw = dr.textlength(txt, font=f)
                dr.text((cx - tw / 2, y), txt, font=f, fill=col + (A,))
        else:
            cur = next((l for l in lines if l["start"] <= t < l["end"]), None)
            if cur is None:
                cur = max((l for l in lines if l["start"] <= t), key=lambda l: l["start"], default=None)
            if cur:
                ws = by_line.get(cur["i"], [])
                toks = [(w["w"], k) for k, w in enumerate(ws)] or [(x, k) for k, x in enumerate(cur["text"].split())]
                rows = wrap(dr, toks, fL, W * 0.78)
                lh = fL.size * 1.35
                y0 = H * 0.42 - len(rows) * lh / 2
                fade = min(1, (t - cur["start"]) / 0.35 + 0.4)
                trw0 = wrap(dr, [(q, 0) for q in cur["tr"].split()], fTR, W * 0.74)
                ch = len(rows) * lh + 40 * scale + len(trw0) * fTR.size * 1.4 + 50 * scale
                dr.rounded_rectangle([W * .08, y0 - 40 * scale, W * .92, y0 - 40 * scale + ch + 30 * scale], radius=36 * scale, fill=(255, 255, 255, 225))
                for r, row in enumerate(rows):
                    rowtxt = " ".join(x[0] for x in row)
                    x = cx - dr.textlength(rowtxt, font=fL) / 2
                    for (wt, k) in row:
                        w = ws[k] if k < len(ws) else None
                        if w and t >= w["end"]: col = acc            # soylenmis kelime
                        elif w and t >= w["start"]: col = INK
                        else: col = (110, 120, 150)
                        al = 255 if (w is None or t >= w["start"] - 0.02) else 150
                        if w and w["start"] <= t < w["end"]:
                            dr.rounded_rectangle([x - 8, y0 + r * lh - 4, x + dr.textlength(wt, font=fL) + 8, y0 + r * lh + fL.size * 1.2],
                                                 radius=14, fill=acc2 + (120,))
                        dr.text((x, y0 + r * lh), wt, font=fL, fill=col + (int(al * fade),))
                        x += dr.textlength(wt + " ", font=fL)
                # Turkce
                trw = wrap(dr, [(s, 0) for s in cur["tr"].split()], fTR, W * 0.74)
                ty = y0 + len(rows) * lh + 40 * scale
                for row in trw:
                    s = " ".join(x[0] for x in row)
                    dr.text((cx - dr.textlength(s, font=fTR) / 2, ty), s, font=fTR, fill=acc + (int(255 * fade),))
                    ty += fTR.size * 1.4
        # ilerleme cubugu
        if not (t > dur_audio + 0.4):
            dr.text((60 * scale, H - 130 * scale), SITE, font=fSm, fill=INK + (235,))
            img.alpha_composite(ICON, (int(W - 60 * scale - ICON.width), int(H - 52 * scale - ICON.height)))
            dr = ImageDraw.Draw(img)
        pw = (W - 120 * scale) * min(1, t / total)
        dr.rounded_rectangle([60 * scale, H - 34 * scale, W - 60 * scale, H - 26 * scale], radius=4, fill=(255, 255, 255, 140))
        dr.rounded_rectangle([60 * scale, H - 34 * scale, 60 * scale + pw, H - 26 * scale], radius=4, fill=acc2 + (255,))
        return img.convert("RGB")

    if a.frame is not None:
        frame_at(a.frame).save(out / "preview.png"); print("onizleme:", out / "preview.png"); return
    mp4 = out / f"{a.song}.mp4"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(a.fps), "-c:v", "png", "-i", "-",
           "-i", str(folder / "audio.mp3"), "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
           "-af", "apad", "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.2f}", str(mp4)]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    n = int(total * a.fps)
    for i in range(n):
        frame_at(i / a.fps).save(p.stdin, "PNG", compress_level=1)
    p.stdin.close(); p.wait()
    # YouTube aciklamasi
    desc = f"""{d['title']} ({d.get('title_tr','')}) — {d['level']} English song with Turkish translation.

Learn English with music! Original lyrics written by Lexis, AI-generated music (Suno). Lyrics shown in English with Turkish translation.
Play the fill-in-the-blank song games for free in the Lexis app: https://lexiswords.com

AI disclosure: the music and vocals in this video are AI-generated.

#LearnEnglish #EnglishSongs #{d['level']} #Lexis #MüzikleÖğren
"""
    (out / f"{a.song}.txt").write_text(desc, encoding="utf-8")
    print("hazir:", mp4)


if __name__ == "__main__":
    sys.exit(main())
