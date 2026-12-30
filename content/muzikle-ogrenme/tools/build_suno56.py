"""56 yeni Suno sarkisi -> en/<id>/{audio.mp3,lyrics.json,meta.json}
Girdi: suno-56-work/lyrics_clean.json (Suno sayfalarindan cekilen sozler), suno-56-en-mp3/<Baslik> (EN).mp3
Kullanim (repo kokunden): python content/muzikle-ogrenme/tools/build_suno56.py
"""
import json, re, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / "suno-56-work"
MP3 = ROOT / "suno-56-en-mp3"

THEME = {
 "A Candle for Sudan":"sudan","A Night with the Quran":"faith","A Ramadan Evening":"ramadan","A Refugee's Lullaby":"refugees",
 "A Telephone Across the Sea":"homeland","A Thousand Candles":"solidarity","Bilal's Voice":"prophet","Bosphorus Lantern":"anatolia",
 "Children of the Tent":"gaza","Crimea, Letters from Exile":"crimea","Dawn Over Cappadocia":"anatolia","East Turkestan, Remember Us":"east-turkestan",
 "Ela Mana of the Mountains":"black-sea","First Sight of the Kaaba":"hajj","Gathering of Remembrance":"sufi","Gumulcine Evening":"balkans",
 "Hold On, Gaza":"gaza","Homesick Under the Rain, Black Sea":"black-sea","If Distance Could Be Crossed":"homeland","If the World Had Listened":"gaza",
 "Inside the Cave":"prophet","July Rain in Potocari":"bosnia","Kashmir, Winter of Waiting":"kashmir","Letter to the Sea, Trabzon Dawn":"black-sea",
 "Letters That Never Came":"refugees","Light for Yemen":"yemen","Lights of Mardin":"anatolia","Medina, City of Light":"prophet",
 "Mercy Walked Among Us":"prophet","Mist on the Black Sea Road":"black-sea","Morning Will Come":"hope","Mother Waits at the Harbor":"homeland",
 "My Hands Are Open":"faith","Ney in the Plain of Konya":"sufi","Olive Wind of the Aegean":"aegean","Our Prophet, Our Light":"prophet",
 "Pilgrims in White":"hajj","Pomegranate Tree in Hotan":"east-turkestan","Prostration":"faith","Sultan of the Heart":"sufi",
 "The Day He Forgave":"prophet","The Dutar Remembers":"east-turkestan","The Gentle Teacher":"prophet","The Horon Remembers":"black-sea",
 "The Key on the Wall":"palestine","The Mountain at Ta'if":"prophet","The Road to Medina":"prophet","The Roses of Sarajevo":"bosnia",
 "The Silk Road Remembers":"east-turkestan","The Tar Weeps for Khojaly":"azerbaijan","The Train from Skopje":"balkans","The Trustworthy One":"prophet",
 "Truth Is My Treasure":"faith","Walk With Us":"solidarity","Water in the Desert":"faith","White Flowers on the Hill":"bosnia",
}
RELIGIOUS = {"prophet","faith","ramadan","hajj","sufi"}  # din bilgini incelemesi bitmeden yayina alinmaz
QUOTA = [("A1", 3), ("A2", 8), ("B1", 15), ("B2", 15), ("C1", 10), ("C2", 5)]


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower().replace("'", "")).strip("-")


def parse(lyr):
    lines, sec = [], "verse"
    for raw in lyr.replace("\\\n", "\n").split("\n"):
        t = raw.strip()
        if not t:
            continue
        m = re.match(r"^\[(.+)\]$", t)
        if m:
            tag = m.group(1).lower()
            if re.match(r"(verse|chorus|pre-chorus|bridge|intro|outro|final|quatrain|zikr|hook|refrain)", tag):
                sec = re.sub(r"[^a-z0-9]+", "", tag.split("-")[0])
            else:
                sec = sec  # [Dutar, slow] gibi sahne notu
            continue
        if sec.startswith("intro") and False:
            continue
        lines.append((t, sec))
    return lines


def difficulty(lines):
    ws = [w for t, _ in lines for w in re.findall(r"[A-Za-z']+", t)]
    avg_line = len(ws) / max(1, len(lines))
    long_share = sum(len(w) >= 7 for w in ws) / max(1, len(ws))
    uniq = len(set(w.lower() for w in ws)) / max(1, len(ws))
    return avg_line * 0.5 + long_share * 20 + uniq * 6


def main():
    raw = json.loads((WORK / "lyrics_clean.json").read_text(encoding="utf-8"))
    ids = json.loads((WORK / "lyrics_raw.json").read_text(encoding="utf-8"))["ids"]
    # Gathering of Remembrance: sozun sonundaki JSON kalintisini kes
    g = raw["Gathering of Remembrance"]
    raw["Gathering of Remembrance"] = g[: g.index('","type"')].replace("\\\n", "\n")
    songs = []
    for title, lyr in raw.items():
        lines = parse(lyr)
        songs.append(dict(title=title, lines=lines, diff=difficulty(lines)))
    songs.sort(key=lambda s: s["diff"])
    k = 0
    for lvl, n in QUOTA:
        for s in songs[k:k + n]:
            s["level"] = lvl
        k += n
    counter = {}
    made = 0
    for s in sorted(songs, key=lambda s: (s["level"], s["title"])):
        lvl = s["level"]
        counter[lvl] = counter.get(lvl, 0) + 1
        sid = f"en-{lvl.lower()}-2{counter[lvl]:02d}-{slug(s['title'])}"
        mp3 = MP3 / f"{s['title']} (EN).mp3"
        if not mp3.exists():
            print("SES YOK", mp3.name); continue
        d = ROOT / "en" / sid
        d.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(mp3, d / "audio.mp3")
        theme = THEME[s["title"]]
        lyr = {"id": sid, "lang": "en", "level": lvl, "title": s["title"], "theme": theme, "audio": "audio.mp3",
               "lines": [{"i": i, "text": t, "section": sec} for i, (t, sec) in enumerate(s["lines"])]}
        (d / "lyrics.json").write_text(json.dumps(lyr, ensure_ascii=False, indent=2), encoding="utf-8")
        meta = {"id": sid, "lang": "en", "level": lvl, "title": s["title"], "theme": theme,
                "lyrics_author": "Lexis (original, Claude-assisted draft)",
                "music": {"tool": "Suno", "plan": "paid (Platinum hesap)", "generated_at": "2026-12-30",
                          "prompt": "Custom mode: own original lyrics (Suno song ids: " + ", ".join(ids.get(s["title"], [])) + ")",
                          "download_proof": "Suno indirme dugmesiyle indirildi (2026-12-30), dosya: suno-56-en-mp3/" + mp3.name},
                "status": "commercial_ok", "series": "suno56",
                "hold_publish": theme in RELIGIOUS,
                "native_review": {"done": False, "reviewer": None, "date": None},
                "din_bilgini_review": {"required": theme in RELIGIOUS, "done": False},
                "ai_disclosure": True}
        (d / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
        made += 1
        print(f"+ {sid} ({theme}, {len(s['lines'])} satir)")
    print(made, "klasor")


main()
