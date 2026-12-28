#!/usr/bin/env python3
"""
Dijital kitap seslendirme: ortak betik (tum hikayeler), ucretsiz Edge TTS.
Metni Supabase'ten okur (ekranda gorunen metinle birebir ayni), cumle cumle seslendirir,
mp3'u book-audio bucket'ina yukler ve bolumun *_tr ses alanlarini yazar. Metne dokunmaz.
Kaldigi yerden devam eder: sesi olan bolum atlanir (--yeniden ile tekrar uretilir).

Gerekli: ffmpeg, pip install edge-tts, ortam degiskenleri SUPABASE_URL ve SUPABASE_SERVICE_KEY.
  python kitap_ses.py --deneme --seri kutsal-yolculuk --sezon 11 --bolum 1   # yuklemez, ses_deneme/ altina yazar
  python kitap_ses.py --seri hepsi                                           # sirayla uret + yukle
Telaffuz: telaffuz_tr.json yalniz sese giden metni degistirir.
"""
import argparse, asyncio, json, os, pathlib, re, shutil, subprocess, sys, tempfile, time
import urllib.error, urllib.request

HERE = pathlib.Path(__file__).parent
SERIES = ["lexo-lexa", "kutsal-yolculuk", "endulus", "balkanlar", "ozbekistan", "bozkir",
          "hint", "deniz", "afrika", "nil", "bagdat", "kafkasya", "anadolu"]  # hikaye sirasi
VOICE, RATE = "tr-TR-EmelNeural", "-8%"
GAP_SENT, GAP_PAR, GAP_TITLE = 0.30, 0.80, 1.00
SR, BR, PARALLEL = 24000, "64k", 5
BUCKET = "book-audio"

SOZLUK = json.loads((HERE / "telaffuz_tr.json").read_text(encoding="utf-8"))
SOZLUK_RE = re.compile(r"\b(" + "|".join(sorted(map(re.escape, SOZLUK), key=len, reverse=True)) + r")\b")


def okunus(text):
    return SOZLUK_RE.sub(lambda m: SOZLUK[m.group(1)], text)


def sayi(n):
    o = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"]
    t = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"]
    y = "" if n < 100 else ("yüz " if n < 200 else o[n // 100] + " yüz ")
    return (y + " ".join(x for x in (t[n % 100 // 10], o[n % 10]) if x)).strip()


def api(method, path, body=None, headers=None, raw=False):
    url, key = os.environ["SUPABASE_URL"].rstrip("/"), os.environ["SUPABASE_SERVICE_KEY"]
    h = {"apikey": key, "Authorization": f"Bearer {key}"}
    h.update(headers or {})
    data = body if raw else (json.dumps(body).encode() if body is not None else None)
    if body is not None and not raw:
        h["Content-Type"] = "application/json"
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url + path, data=data, method=method, headers=h), timeout=180) as r:
                t = r.read().decode()
                return json.loads(t) if t.strip().startswith(("[", "{")) else None
        except (urllib.error.URLError, TimeoutError) as e:
            code = getattr(e, "code", None)
            if attempt == 3 or (code and code < 500):
                sys.exit(f"HATA {method} {path}: {e} {e.read().decode()[:300] if code else ''}")
            time.sleep(5 * (attempt + 1))


def run(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def dur(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def silence(path, sec):
    run("ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono", "-t", f"{sec}",
        "-c:a", "libmp3lame", "-b:a", BR, str(path))


async def tts(text, path, sem):
    import edge_tts
    async with sem:
        for attempt in range(6):
            try:
                await edge_tts.Communicate(okunus(text), VOICE, rate=RATE).save(str(path))
                if path.stat().st_size == 0:
                    raise RuntimeError("bos ses")
                return
            except Exception:
                if attempt == 5:
                    raise
                await asyncio.sleep(3 * (attempt + 1))


async def make_chapter(season, episode, title, paragraphs, final, sem):
    """Bolum mp3'unu uretir; (saniye, zaman cizelgesi) doner."""
    with tempfile.TemporaryDirectory() as d:
        tmp = pathlib.Path(d)
        sents = [(pi, si, s["text"], si == len(par) - 1)
                 for pi, par in enumerate(paragraphs) for si, s in enumerate(par)]
        head = f"Sezon {sayi(season)}, bölüm {sayi(episode)}. {title}."
        jobs = [tts(head, tmp / "title.mp3", sem)]
        jobs += [tts(x[2], tmp / f"s{k}.mp3", sem) for k, x in enumerate(sents)]
        await asyncio.gather(*jobs)
        gaps = {sec: tmp / f"g{i}.mp3" for i, sec in enumerate((GAP_SENT, GAP_PAR, GAP_TITLE))}
        for sec, p in gaps.items():
            silence(p, sec)
        glen = {sec: dur(p) for sec, p in gaps.items()}
        pieces = [tmp / "title.mp3", gaps[GAP_TITLE]]
        t = dur(tmp / "title.mp3")
        timeline = [dict(kind="title", start=0.0, end=round(t, 3))]
        t += glen[GAP_TITLE]
        for k, (pi, si, _, last) in enumerate(sents):
            f = tmp / f"s{k}.mp3"
            start, t = t, t + dur(f)
            timeline.append(dict(kind="sentence", p=pi, s=si, start=round(start, 3), end=round(t, 3)))
            gap = GAP_PAR if last else GAP_SENT
            pieces += [f, gaps[gap]]
            t += glen[gap]
        lst = tmp / "list.txt"
        lst.write_text("".join(f"file '{x.as_posix()}'\n" for x in pieces), encoding="utf-8")
        run("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c:a", "libmp3lame",
            "-b:a", BR, "-ar", str(SR), "-ac", "1", str(final))
    return dur(final), timeline


def chapters(series, season=None, episode=None):
    q = f"/rest/v1/cartoon_books?series=eq.{series}&select=id,season&order=season"
    books = api("GET", q + (f"&season=eq.{season}" if season else "")) or []
    out = []
    for b in books:
        q = (f"/rest/v1/cartoon_book_chapters?book_id=eq.{b['id']}&paragraphs_tr=not.is.null"
             "&select=id,episode,title,title_tr,paragraphs_tr,audio_path_tr&order=episode")
        for c in api("GET", q + (f"&episode=eq.{episode}" if episode else "")) or []:
            out.append(dict(c, season=b["season"]))
    return out


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--seri", default="hepsi", help="hepsi ya da virgulle: kutsal-yolculuk,endulus")
    ap.add_argument("--sezon", type=int)
    ap.add_argument("--bolum", type=int)
    ap.add_argument("--yeniden", action="store_true")
    ap.add_argument("--deneme", action="store_true")
    a = ap.parse_args()
    if not os.environ.get("SUPABASE_URL") or not os.environ.get("SUPABASE_SERVICE_KEY"):
        sys.exit("SUPABASE_URL ve SUPABASE_SERVICE_KEY gerekli.")
    secim = SERIES if a.seri == "hepsi" else [s.strip() for s in a.seri.split(",")]
    if a.deneme and (a.seri == "hepsi" or not a.sezon or not a.bolum):
        sys.exit("Deneme icin --seri, --sezon ve --bolum verin.")
    sem = asyncio.Semaphore(PARALLEL)
    out = HERE / ("ses_deneme" if a.deneme else "ses_cikti")
    out.mkdir(exist_ok=True)
    yapilan, hatali = 0, []
    if a.deneme:  # sozlukteki adlarin okunusunu tek dosyada dinlemek icin
        import edge_tts
        adlar = ". ".join(dict.fromkeys(SOZLUK.values())) + "."
        await edge_tts.Communicate(adlar, VOICE, rate=RATE).save(str(out / "telaffuz_listesi.mp3"))
    for series in secim:
        for c in chapters(series, a.sezon, a.bolum):
            tag = f"s{c['season']:02d}e{c['episode']:02d}"
            if c["audio_path_tr"] and not (a.yeniden or a.deneme):
                continue
            final = out / f"{series}_{tag}.mp3"
            try:
                sec, timeline = await make_chapter(c["season"], c["episode"], c["title_tr"] or c["title"],
                                                   c["paragraphs_tr"], final, sem)
            except Exception as e:
                hatali.append(f"{series} {tag}: {e}")
                print("HATA", hatali[-1], flush=True)
                if len(hatali) >= 5:
                    sys.exit("5 bolum hata verdi, duruyorum:\n" + "\n".join(hatali))
                continue
            if not a.deneme:
                path = f"{series}/tr/{tag}.mp3"
                api("POST", f"/storage/v1/object/{BUCKET}/{path}", final.read_bytes(),
                    {"Content-Type": "audio/mpeg", "x-upsert": "true"}, raw=True)
                api("PATCH", f"/rest/v1/cartoon_book_chapters?id=eq.{c['id']}",
                    {"audio_path_tr": path, "audio_duration_ms_tr": int(sec * 1000), "timeline_tr": timeline})
                final.unlink()
            yapilan += 1
            print(f"ok {series} {tag} | {sec:.0f} sn", flush=True)
    print(f"Bitti: {yapilan} bolum, {len(hatali)} hata")
    if hatali or (a.deneme and not yapilan):
        sys.exit("\n".join(hatali) or "Bolum bulunamadi.")


if __name__ == "__main__":
    asyncio.run(main())
