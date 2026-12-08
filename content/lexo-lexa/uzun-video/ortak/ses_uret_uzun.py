#!/usr/bin/env python3
"""
Lexo & Lexa UZUN VIDEO sesi (12 dil, kredisiz Microsoft edge-tts). Bilgisayarinda calisir (bulutta ag engelli).
Gereken: python -m pip install edge-tts ; ffmpeg/ffprobe PATH'te. Sesler ortak/diller.js'ten (node gerekir).

1) SES SECIMI (once bunu yap, dinle, begenmedigini diller.js'te degistir):
   python ses_uret_uzun.py --list-voices            # her dil icin mevcut sesleri listeler (aday ses var mi kontrolu)
   python ses_uret_uzun.py --sample                 # ses_ornek/<dil>.mp3 (3 cumle, 12 dil) uretir
   python ses_uret_uzun.py --sample --lang es       # tek dil
2) KISIM SESI:
   python ses_uret_uzun.py lang/es/s01-k1.json      # -> ses/es/s01-k1.mp3 + ses/es/s01-k1.audio.json
   python ses_uret_uzun.py lang/es/s01-k1.json --dry   # internetsiz boru hatti testi (sine)
Girdi JSON: {"lang":"es","part":"s01-k1","chapters":[{"season":1,"episode":1,"title":"...","spoken_title":"(opsiyonel)",
             "paragraphs":[[{"text":"..."}, ...], ...]}, ...]}   (EN kitap JSON'u ile ayni yapi, cevrilmis)
Cikti zaman cizelgesi: kind=chapter (baslik karti, >=3 sn) | sentence (c=bolum indeksi, p, s). Bolumler arasi 1.5 sn sessizlik.
Okunus sozlugu (diller.js 'say'): Lexo/Lexa SESTE fonetik yazilir; ekranda orijinal ad kalir.
"""
import hashlib, asyncio, json, pathlib, re, shutil, subprocess, sys, tempfile

HERE = pathlib.Path(__file__).resolve().parent
RATE = "-8%"
GAP_SENT, GAP_PAR, GAP_TITLE, GAP_CHAPTER, CARD_MIN = 0.30, 0.80, 1.00, 1.50, 3.00
SR, BR = 24000, "48k"

def diller():
    # Windows'ta varsayilan kodlama cp1252: Node ciktisini acikca UTF-8 oku
    out = subprocess.run(["node", "-p", "JSON.stringify(require('./diller.js'))"], cwd=HERE, capture_output=True, encoding="utf-8", check=True).stdout
    return json.loads(out)

SAMPLES = {  # 3 cumlelik dinleme ornekleri (diller.js'te paketi olmayan diller icin)
 "en": ["Lexo and Lexa are at their grandfather's house in Istanbul.", "It is a warm morning.", "On the table there is a small blue box."],
 "es": ["Lexo y Lexa están en la casa de su abuelo en Estambul.", "Es una mañana cálida.", "Sobre la mesa hay una pequeña caja azul."],
 "de": ["Lexo und Lexa sind im Haus ihres Großvaters in Istanbul.", "Es ist ein warmer Morgen.", "Auf dem Tisch steht eine kleine blaue Kiste."],
 "fr": ["Lexo et Lexa sont chez leur grand-père à Istanbul.", "C'est un matin doux.", "Sur la table, il y a une petite boîte bleue."],
 "it": ["Lexo e Lexa sono a casa del nonno a Istanbul.", "È una mattina calda.", "Sul tavolo c'è una piccola scatola blu."],
 "pt": ["Lexo e Lexa estão na casa do avô em Istambul.", "É uma manhã quente.", "Em cima da mesa há uma pequena caixa azul."],
 "ru": ["Lexo и Lexa в доме дедушки в Стамбуле.", "Тёплое утро.", "На столе стоит маленькая синяя коробка."],
 "ar": ["Lexo وLexa في بيت جدّهما في إسطنبول.", "إنه صباح دافئ.", "على الطاولة صندوق أزرق صغير."],
 "nl": ["Lexo en Lexa zijn in het huis van hun opa in Istanbul.", "Het is een warme ochtend.", "Op de tafel staat een kleine blauwe doos."],
 "ja": ["LexoとLexaは、イスタンブールのおじいさんの家にいます。", "あたたかい朝です。", "テーブルの上に、小さな青い箱があります。"],
 "ko": ["Lexo와 Lexa는 이스탄불에 있는 할아버지 집에 있어요.", "따뜻한 아침이에요.", "탁자 위에 작은 파란 상자가 있어요."],
 "zh": ["Lexo和Lexa在伊斯坦布尔的爷爷家。", "这是一个温暖的早晨。", "桌子上有一个蓝色的小盒子。"],
}

for _st in (sys.stdout, sys.stderr):
    try: _st.reconfigure(encoding="utf-8")
    except Exception: pass

def run(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def dur(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, encoding="utf-8")
    return float(r.stdout.strip())

def silence(path, sec):
    run("ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono", "-t", f"{sec}", "-c:a", "libmp3lame", "-b:a", BR, str(path))

def say(text, cfg):
    for name, ph in (cfg.get("say") or {}).items():
        if ph != name: text = re.sub(rf"(?<![\w]){re.escape(name)}(?![\w])", ph, text)
    return text

ALT_VOICE = {'ru-RU-SvetlanaNeural': 'ru-RU-DariyaNeural'}

def key(txt, dry):
    return hashlib.md5((("dry:" if dry else "") + txt).encode()).hexdigest()[:8]

async def tts(text, path, voice, dry):
    if dry:
        run("ffmpeg", "-y", "-f", "lavfi", "-i", f"sine=frequency=330:duration={max(0.8, len(text)/14):.2f}", "-ar", str(SR), "-ac", "1", "-c:a", "libmp3lame", "-b:a", BR, str(path)); return
    import edge_tts
    # 6 deneme, artan bekleme; 3. denemeden sonra metin sadelestirilir (tirnak/ozel isaretler) — servis bazen belirli metinde sessizce kapatiyor
    def simple(x): return re.sub(r'\s+', ' ', re.sub(r'["\u201c\u201d\u201e\u00ab\u00bb\u300c\u300d\u300e\u300f]', '', x)).strip()
    def variants(x):
        s1 = simple(x)
        s2 = re.sub(r'(?<=\w)[-\u2010\u2011\u2013](?=\w)', ' ', s1)          # kelime ici tire -> bosluk
        s3 = re.sub(r'[?!\u2026]+$', '.', s2)                                  # sondaki ?/!/... -> nokta
        return [x, x, x, s1, s2, s3, s1, s1, s3, s3]
    vs = variants(text)
    for attempt in range(10):
        try:
            await edge_tts.Communicate(vs[attempt], voice, rate=RATE).save(str(path))
            if attempt >= 3: print(f"  not: {attempt+1}. denemede sadelestirilmis metinle uretildi: {vs[attempt]!r}")
            return
        except Exception as e:
            if attempt == 9: raise RuntimeError(f"edge-tts basarisiz ({voice}): {text[:80]!r} -> {type(e).__name__}") from e
            w = min(15 * (attempt + 1), 90); print(f"  bekleniyor {w} sn (deneme {attempt+1}/10): {text[:50]!r}"); await asyncio.sleep(w)

async def list_voices(D, only):
    import edge_tts
    vs = await edge_tts.list_voices()
    for k in D["SIRA"]:
        if only and k != only: continue
        want = D["DILLER"][k]["voice"]
        loc = [v for v in vs if v["Locale"].lower().startswith(k)]
        print(f"\n[{k}] aday: {want}  -> {'VAR' if any(v['ShortName'] == want for v in loc) else 'YOK!'}")
        for v in loc: print(f"   {v['ShortName']:28} {v['Gender']}")

async def sample(D, only, dry):
    out = HERE / "ses_ornek"; out.mkdir(exist_ok=True)
    for k in D["SIRA"]:
        if only and k != only: continue
        cfg = D["DILLER"][k]
        text = " ".join(say(s, cfg) for s in SAMPLES[k])
        p = out / f"{k}.mp3"; await tts(text, p, cfg["voice"], dry)
        print("ok", p, cfg["voice"])

async def make_part(src, dry):
    D = diller(); data = json.loads(src.read_text(encoding="utf-8"))
    lang, part = data["lang"], data["part"]; cfg = D["DILLER"][lang]; voice = cfg["voice"]
    outdir = HERE.parent / "ses" / lang; outdir.mkdir(parents=True, exist_ok=True)
    final = outdir / f"{part}.mp3"
    tmp = outdir / f"_tmp_{part}"; tmp.mkdir(exist_ok=True); pieces, timeline, t = [], [], 0.0
    def add(path):
        nonlocal t
        d = dur(path); pieces.append(path); t += d; return d
    n = 0
    for ci, ch in enumerate(data["chapters"]):
        if ci:
            g = tmp / f"gc{ci}.mp3"; silence(g, GAP_CHAPTER); add(g)
        start = t
        txt = say(ch.get("spoken_title", ch["title"]), cfg); p = tmp / f"t{ci}_{key(txt, dry)}.mp3"
        if not (p.exists() and p.stat().st_size > 0): await tts(txt, p, voice, dry)
        add(p)
        if t - start < CARD_MIN:
            g = tmp / f"gt{ci}.mp3"; silence(g, CARD_MIN - (t - start)); add(g)
        timeline.append(dict(kind="chapter", c=ci, season=ch["season"], episode=ch["episode"], start=round(start, 3), end=round(t, 3)))
        g = tmp / f"gp{ci}.mp3"; silence(g, GAP_TITLE - 0.0); add(g)
        for pi, par in enumerate(ch["paragraphs"]):
            for si, s in enumerate(par):
                n += 1
                txt = say(s["text"], cfg); p = tmp / f"s{n:04d}_{key(txt, dry)}.mp3"
                if not (p.exists() and p.stat().st_size > 0): await tts(txt, p, voice, dry)
                st = t; add(p)
                timeline.append(dict(kind="sentence", c=ci, p=pi, s=si, start=round(st, 3), end=round(t, 3)))
                g = tmp / f"g{n:04d}.mp3"; silence(g, GAP_PAR if si == len(par) - 1 else GAP_SENT); add(g)
    lst = tmp / "list.txt"; lst.write_text("".join(f"file '{x.as_posix()}'\n" for x in pieces), encoding="utf-8")
    run("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c:a", "libmp3lame", "-b:a", "64k", "-ar", str(SR), "-ac", "1", str(final))
    total = dur(final); shutil.rmtree(tmp, ignore_errors=True)
    meta = dict(lang=lang, part=part, voice=voice, file=final.name, seconds=round(total, 2), sentences=n, timeline=timeline)
    (outdir / f"{part}.audio.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"ok {lang} {part} | {total/60:.1f} dk | {n} cumle | {voice}")

async def main():
    a = sys.argv[1:]; dry = "--dry" in a
    only = a[a.index("--lang") + 1] if "--lang" in a else None
    if "--list-voices" in a: return await list_voices(diller(), only)
    if "--sample" in a: return await sample(diller(), only, dry)
    src = next((pathlib.Path(x) for x in a if x.endswith(".json")), None)
    if not src: print(__doc__); return
    await make_part(src, dry)
asyncio.run(main())
