#!/usr/bin/env python3
"""
Lexo & Lexa kitap sesi (standart okuma sesi = gunluk kelime videolarindaki en-US-JennyNeural, edge-tts).
Her cumle ayri uretilir, aralara sessizlik konur -> cumle bazli ZAMAN DAMGASI (sesli kitapta cumle vurgulama).
Kullanim (PowerShell, bilgisayarinda; ffmpeg PATH'te olmali):
  pip install edge-tts
  python ses_uret_kitap.py season-01.json            # tum bolumler
  python ses_uret_kitap.py season-01.json --only 1   # sadece 1. bolum
  python ses_uret_kitap.py season-01.json --dry      # internetsiz boru hatti testi (sine dalgasi)
Cikti: audio/s01e01.mp3 ... ve season-01.audio.json (cumle baslangic/bitis saniyeleri). Kaldigi yerden devam eder.
"""
import asyncio, json, pathlib, subprocess, sys, shutil, tempfile

VOICE, RATE = "en-US-JennyNeural", "-8%"
GAP_SENT, GAP_PAR, GAP_TITLE = 0.30, 0.80, 1.00
SR, BR = 24000, "48k"

def run(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def dur(p):
    r = subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)], capture_output=True, text=True)
    return float(r.stdout.strip())

def silence(path, sec):
    run("ffmpeg","-y","-f","lavfi","-i",f"anullsrc=r={SR}:cl=mono","-t",f"{sec}","-c:a","libmp3lame","-b:a",BR,str(path))

async def tts(text, path, dry):
    if dry:
        run("ffmpeg","-y","-f","lavfi","-i",f"sine=frequency=330:duration={max(0.8, len(text)/14):.2f}","-ar",str(SR),"-ac","1","-c:a","libmp3lame","-b:a",BR,str(path)); return
    import edge_tts
    for attempt in range(4):
        try:
            await edge_tts.Communicate(text, VOICE, rate=RATE).save(str(path)); return
        except Exception as e:
            if attempt == 3: raise
            await asyncio.sleep(2 * (attempt + 1))

NUM = ["zero","one","two","three","four","five","six","seven","eight","nine","ten"]

async def make_chapter(ch, outdir, dry):
    tag = f"s{ch['season']:02d}e{ch['episode']:02d}"
    final = outdir / f"{tag}.mp3"
    tmp = pathlib.Path(tempfile.mkdtemp(prefix=tag))
    pieces, timeline, t = [], [], 0.0
    def add(path):
        nonlocal t
        d = dur(path); pieces.append(path); t += d; return d
    n = 0
    title = f"Season {NUM[ch['season']]}, chapter {NUM[ch['episode']]}. {ch['title']}."
    p = tmp / "title.mp3"; await tts(title, p, dry); d0 = add(p)
    timeline.append(dict(kind="title", start=0.0, end=round(t, 3)))
    g = tmp / "gt.mp3"; silence(g, GAP_TITLE); add(g)
    for pi, par in enumerate(ch["paragraphs"]):
        for si, s in enumerate(par):
            n += 1
            p = tmp / f"s{n:03d}.mp3"; await tts(s["text"], p, dry)
            start = t; add(p)
            timeline.append(dict(kind="sentence", p=pi, s=si, start=round(start, 3), end=round(t, 3)))
            g = tmp / f"g{n:03d}.mp3"
            silence(g, GAP_PAR if si == len(par) - 1 else GAP_SENT); add(g)
    lst = tmp / "list.txt"
    lst.write_text("".join(f"file '{x.as_posix()}'\n" for x in pieces), encoding="utf-8")
    run("ffmpeg","-y","-f","concat","-safe","0","-i",str(lst),"-c:a","libmp3lame","-b:a","64k","-ar",str(SR),"-ac","1",str(final))
    total = dur(final)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"ok {tag} {ch['title']} | {total:.0f} sn | {n} cumle")
    return tag, dict(file=f"{tag}.mp3", seconds=round(total, 2), timeline=timeline)

async def main():
    a = sys.argv[1:]
    src = pathlib.Path(a[0]); dry = "--dry" in a
    only = int(a[a.index("--only") + 1]) if "--only" in a else None
    data = json.loads(src.read_text(encoding="utf-8"))
    outdir = src.parent / ("audio_dry" if dry else "audio"); outdir.mkdir(exist_ok=True)
    meta_path = src.with_suffix(".audio.json")
    meta = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.exists() and not dry else {}
    for ch in data["chapters"]:
        tag = f"s{ch['season']:02d}e{ch['episode']:02d}"
        if only and ch["episode"] != only: continue
        if tag in meta and (outdir / f"{tag}.mp3").exists(): print("atla", tag); continue
        k, v = await make_chapter(ch, outdir, dry)
        meta[k] = v
        if not dry: meta_path.write_text(json.dumps(meta, indent=1), encoding="utf-8")
    if dry: print("DRY OK:", len(meta), "bolum")
asyncio.run(main())
