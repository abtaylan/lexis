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
    101: ((10, 54, 66), (22, 112, 110), (255, 214, 120)),   # Islam: derin turkuaz
    102: ((22, 40, 74), (70, 98, 150), (255, 226, 160)),    # Peygamber: gece mavisi
    103: ((120, 24, 36), (196, 70, 60), (255, 236, 200)),   # Turkiye: kirmizi tonlari
    104: ((30, 52, 36), (86, 120, 74), (240, 232, 190)),    # Gazze: zeytin yesili
    105: ((44, 30, 70), (112, 84, 150), (255, 226, 180)),   # Dogu Turkistan: mor-mavi
}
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


def make_bokeh(W, H, accent, seed):
    rnd = random.Random(seed)
    return [dict(x=rnd.random() * W, y=rnd.random() * H, r=rnd.randint(40, 150), sp=rnd.uniform(6, 22),
                 ph=rnd.random() * 6.28, a=rnd.randint(14, 34)) for _ in range(16)]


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
    top, bot, acc = THEMES.get(theme_id, THEMES[101])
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
    base = bg_image(W, H, top, bot)
    bokeh = make_bokeh(W, H, acc, theme_id)
    dummy = ImageDraw.Draw(base)
    # satir -> kelime listesi
    by_line = {}
    for w in words: by_line.setdefault(w["line"], []).append(w)

    def frame_at(t):
        img = base.copy()
        q = 4
        ov = Image.new("RGBA", (W // q, H // q), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
        for b in bokeh:
            y = (b["y"] - b["sp"] * t) % (H + 300) - 150
            x = b["x"] + 30 * math.sin(t * 0.3 + b["ph"])
            al = int(b["a"] * (0.7 + 0.3 * math.sin(t * 0.8 + b["ph"])))
            od.ellipse([(x - b["r"]) / q, (y - b["r"]) / q, (x + b["r"]) / q, (y + b["r"]) / q], fill=acc + (al,))
        ov = ov.filter(ImageFilter.GaussianBlur(3 * scale)).resize((W, H), Image.BILINEAR)
        img = Image.alpha_composite(img.convert("RGBA"), ov)
        dr = ImageDraw.Draw(img)
        cx = W // 2
        # ust sol: marka, ust sag: seviye
        dr.text((60 * scale, 40 * scale), "Lexis  |  Learn with Music", font=fSm, fill=(255, 255, 255, 190))
        lvl = f"{d['level']}  ·  {LEVEL_NAME.get(d['level'], '')}"
        dr.text((W - 60 * scale - dr.textlength(lvl, font=fSm), 40 * scale), lvl, font=fSm, fill=acc + (230,))
        if t < intro and t < lines[0]["start"]:
            al = min(1, t / 0.8, (lines[0]["start"] - t) / 0.6 if lines[0]["start"] < intro else 1)
            al = max(0, min(1, al))
            for txt, f, y, col in ((d["title"], fT, H * 0.38, (255, 255, 255)), (d.get("title_tr", ""), fS, H * 0.52, acc)):
                tw = dr.textlength(txt, font=f)
                dr.text((cx - tw / 2, y), txt, font=f, fill=col + (int(255 * al),))
        elif t > dur_audio + 0.4:
            al = min(1, (t - dur_audio - 0.4) / 0.8)
            for txt, f, y, col in (("Learn English with music", fBig, H * 0.36, (255, 255, 255)),
                                   ("Müzikle İngilizce öğren", fS, H * 0.5, acc),
                                   ("lexis app  ·  free on web, iOS & Android", fSm, H * 0.64, (255, 255, 255))):
                tw = dr.textlength(txt, font=f)
                dr.text((cx - tw / 2, y), txt, font=f, fill=col + (int(255 * al),))
        else:
            cur = next((l for l in lines if l["start"] <= t < l["end"]), None)
            if cur is None:
                cur = max((l for l in lines if l["start"] <= t), key=lambda l: l["start"], default=None)
            if cur:
                ws = by_line.get(cur["i"], [])
                toks = [(w["w"], k) for k, w in enumerate(ws)] or [(x, k) for k, x in enumerate(cur["text"].split())]
                rows = wrap(dr, toks, fL, W * 0.82)
                lh = fL.size * 1.35
                y0 = H * 0.42 - len(rows) * lh / 2
                fade = min(1, (t - cur["start"]) / 0.35 + 0.4)
                for r, row in enumerate(rows):
                    rowtxt = " ".join(x[0] for x in row)
                    x = cx - dr.textlength(rowtxt, font=fL) / 2
                    for (wt, k) in row:
                        w = ws[k] if k < len(ws) else None
                        if w and t >= w["end"]: col = acc            # soylenmis kelime
                        elif w and t >= w["start"]: col = (14, 40, 50)  # su an
                        else: col = (255, 255, 255)
                        al = 255 if (w is None or t >= w["start"] - 0.02) else 150
                        if w and w["start"] <= t < w["end"]:
                            dr.rounded_rectangle([x - 8, y0 + r * lh - 4, x + dr.textlength(wt, font=fL) + 8, y0 + r * lh + fL.size * 1.2],
                                                 radius=14, fill=acc + (70,))
                        dr.text((x, y0 + r * lh), wt, font=fL, fill=col + (int(al * fade),))
                        x += dr.textlength(wt + " ", font=fL)
                # Turkce
                trw = wrap(dr, [(s, 0) for s in cur["tr"].split()], fTR, W * 0.8)
                ty = y0 + len(rows) * lh + 40 * scale
                for row in trw:
                    s = " ".join(x[0] for x in row)
                    dr.text((cx - dr.textlength(s, font=fTR) / 2, ty), s, font=fTR, fill=(255, 255, 255, int(215 * fade)))
                    ty += fTR.size * 1.4
        # ilerleme cubugu
        pw = (W - 120 * scale) * min(1, t / total)
        dr.rounded_rectangle([60 * scale, H - 56 * scale, W - 60 * scale, H - 48 * scale], radius=4, fill=(255, 255, 255, 50))
        dr.rounded_rectangle([60 * scale, H - 56 * scale, 60 * scale + pw, H - 48 * scale], radius=4, fill=acc + (230,))
        return img.convert("RGB")

    if a.frame is not None:
        frame_at(a.frame).save(out / "preview.png"); print("onizleme:", out / "preview.png"); return
    mp4 = out / f"{a.song}.mp4"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(a.fps), "-c:v", "png", "-i", "-",
           "-i", str(folder / "audio.mp3"), "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.2f}", "-shortest", str(mp4)]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    n = int(total * a.fps)
    for i in range(n):
        frame_at(i / a.fps).save(p.stdin, "PNG", compress_level=1)
    p.stdin.close(); p.wait()
    # YouTube aciklamasi
    desc = f"""{d['title']} ({d.get('title_tr','')}) — {d['level']} English song with Turkish translation.

Learn English with music! Original lyrics written by Lexis, AI-generated music (Suno). Lyrics shown in English with Turkish translation.
Play the fill-in-the-blank song games for free in the Lexis app: https://lexisapp.com

AI disclosure: the music and vocals in this video are AI-generated.

#LearnEnglish #EnglishSongs #{d['level']} #Lexis #MüzikleÖğren
"""
    (out / f"{a.song}.txt").write_text(desc, encoding="utf-8")
    print("hazir:", mp4)


if __name__ == "__main__":
    sys.exit(main())
