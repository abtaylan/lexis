#!/usr/bin/env python3
"""
Kafkasya (Hikaye 12) cift dilli sesli kitap uretimi.
  EN ses : en-US-JennyNeural, -8%   (gunluk kelime videolariyla ayni)
  TR ses : tr-TR-EmelNeural, -8%    (gunluk kelime videolariyla ayni)
Her cumle ayri uretilir, aralara sessizlik konur -> cumle bazli ZAMAN DAMGASI
(sesli kitapta cumle vurgulama + altyazi). EN ve TR cumleleri birebir eslesir.

Kullanim (PowerShell, bu klasorde; ffmpeg PATH'te olmali, internet gerekir):
  pip install edge-tts
  python ses_uret_kafkasya.py --sezon 100 --only 1 --dil en   # once 1 bolum dene
  python ses_uret_kafkasya.py --sezon 100 101 102 103 104 105 106 107 108 --dil en   # hepsi (kaldigi yerden devam eder)
  python ses_uret_kafkasya.py --sezon 100 --only 1 --dry        # internetsiz boru hatti testi (sine dalgasi)
Gerekli girdi: season-NN.json (EN) ve season-NN.tr.json (python build_tr.py NN ile uretilir).
Cikti: audio/en/sNNeMM.mp3, audio/tr/sNNeMM.mp3, season-NN.audio.en.json, season-NN.audio.tr.json
"""
import argparse, asyncio, json, pathlib, shutil, subprocess, tempfile

HERE = pathlib.Path(__file__).parent
LANGS = {
    "en": dict(voice="en-US-JennyNeural", src="season-{n}.json", meta="season-{n}.audio.en.json"),
    "tr": dict(voice="tr-TR-EmelNeural", src="season-{n}.tr.json", meta="season-{n}.audio.tr.json"),
}
RATE = "-8%"
GAP_SENT, GAP_PAR, GAP_TITLE = 0.30, 0.80, 1.00
SR, BR = 24000, "48k"
PARALLEL = 5

def _en(n):
    o = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen']
    t = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety']
    if n >= 100:
        return 'one hundred' + ('' if n % 100 == 0 else ' ' + _en(n % 100))
    return o[n] if n < 20 else t[n // 10] + ('' if n % 10 == 0 else '-' + o[n % 10])


def _tr(n):
    o = ['sıfır','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz']
    t = ['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan']
    if n >= 100:
        return 'yüz' + ('' if n % 100 == 0 else ' ' + _tr(n % 100))
    return o[n] if n < 10 else (t[n // 10] + ('' if n % 10 == 0 else ' ' + o[n % 10]))


# sezon numaralari genel ve surekli (S100-S108): liste 0..119 uretilir (Bozkir'da 45'te bitip cokmustu)
NUM = {"en": [_en(i) for i in range(120)], "tr": [_tr(i) for i in range(120)]}


def run(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def dur(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True)
    return float(r.stdout.strip())


def silence(path, sec):
    run("ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono", "-t", f"{sec}",
        "-c:a", "libmp3lame", "-b:a", BR, str(path))


async def tts(text, path, voice, dry, sem):
    text = text.replace("Lexa", "Leksa").replace("Lexo", "Lekso") if voice.startswith("tr-") else text
    async with sem:
        if dry:
            run("ffmpeg", "-y", "-f", "lavfi", "-i", f"sine=frequency=330:duration={max(0.8, len(text)/14):.2f}",
                "-ar", str(SR), "-ac", "1", "-c:a", "libmp3lame", "-b:a", BR, str(path))
            return
        import edge_tts
        for attempt in range(5):
            try:
                await edge_tts.Communicate(text, voice, rate=RATE).save(str(path))
                return
            except Exception:
                if attempt == 4:
                    raise
                await asyncio.sleep(2 * (attempt + 1))


def title_line(lang, season, episode, title):
    if lang == "tr":
        return f"Sezon {NUM['tr'][season]}, bölüm {NUM['tr'][episode]}. {title}."
    return f"Season {NUM['en'][season]}, chapter {NUM['en'][episode]}. {title}."


async def make_chapter(ch, lang, outdir, dry, sem):
    voice = LANGS[lang]["voice"]
    tag = f"s{ch['season']:02d}e{ch['episode']:02d}"
    final = outdir / f"{tag}.mp3"
    tmp = pathlib.Path(tempfile.mkdtemp(prefix=tag))
    jobs = [("title", tmp / "title.mp3", title_line(lang, ch["season"], ch["episode"], ch["title"]))]
    order = []
    n = 0
    for pi, par in enumerate(ch["paragraphs"]):
        for si, s in enumerate(par):
            n += 1
            jobs.append((f"s{n:03d}", tmp / f"s{n:03d}.mp3", s["text"]))
            order.append((pi, si, n, si == len(par) - 1))
    await asyncio.gather(*[tts(t, p, voice, dry, sem) for _, p, t in jobs])

    pieces, timeline, t = [], [], 0.0

    def add(path):
        nonlocal t
        d = dur(path); pieces.append(path); t += d
    add(tmp / "title.mp3")
    timeline.append(dict(kind="title", start=0.0, end=round(t, 3)))
    g = tmp / "gt.mp3"; silence(g, GAP_TITLE); add(g)
    for pi, si, k, last in order:
        start = t
        add(tmp / f"s{k:03d}.mp3")
        timeline.append(dict(kind="sentence", p=pi, s=si, start=round(start, 3), end=round(t, 3)))
        g = tmp / f"g{k:03d}.mp3"; silence(g, GAP_PAR if last else GAP_SENT); add(g)
    lst = tmp / "list.txt"
    lst.write_text("".join(f"file '{x.as_posix()}'\n" for x in pieces), encoding="utf-8")
    run("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c:a", "libmp3lame",
        "-b:a", "64k", "-ar", str(SR), "-ac", "1", str(final))
    total = dur(final)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"ok {lang} {tag} {ch['title']} | {total:.0f} sn | {n} cumle", flush=True)
    return tag, dict(file=f"{tag}.mp3", seconds=round(total, 2), timeline=timeline)


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sezon", type=int, nargs="+", default=list(range(100, 109)))
    ap.add_argument("--dil", choices=["en", "tr", "both"], default="en")
    ap.add_argument("--only", type=int)
    ap.add_argument("--dry", action="store_true")
    a = ap.parse_args()
    langs = ["en", "tr"] if a.dil == "both" else [a.dil]
    sem = asyncio.Semaphore(PARALLEL)
    for n in a.sezon:
        nn = f"{n:02d}"
        for lang in langs:
            cfg = LANGS[lang]
            data = json.loads((HERE / cfg["src"].format(n=nn)).read_text(encoding="utf-8"))
            outdir = HERE / ("audio_dry" if a.dry else "audio") / lang
            outdir.mkdir(parents=True, exist_ok=True)
            meta_path = HERE / cfg["meta"].format(n=nn)
            meta = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.exists() and not a.dry else {}
            for ch in data["chapters"]:
                tag = f"s{ch['season']:02d}e{ch['episode']:02d}"
                if a.only and ch["episode"] != a.only:
                    continue
                if tag in meta and (outdir / f"{tag}.mp3").exists():
                    print("atla", lang, tag); continue
                k, v = await make_chapter(ch, lang, outdir, a.dry, sem)
                meta[k] = v
                if not a.dry:
                    meta_path.write_text(json.dumps(meta, indent=1), encoding="utf-8")


if __name__ == "__main__":
    asyncio.run(main())
