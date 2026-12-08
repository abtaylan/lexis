"""
temali_sarkilar.md -> content/muzikle-ogrenme/en/<id>/{lyrics.json,meta.json,audio.mp3}

Kullanim (repo kokunden):
  python content/muzikle-ogrenme/tools/build_themed.py --mp3-dir "C:/Users/ytt/Downloads"
Suno'dan inen dosya adlari "<Baslik> (<Seviye>).mp3" bicimindedir.
"""
import argparse, json, re, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
THEMES = {1: ("101", "islam"), 2: ("102", "prophet"), 3: ("103", "turkiye"), 4: ("104", "gaza"), 5: ("105", "east-turkestan")}
STYLE = {
    1: "nasheed, warm clear vocals, frame drum (daf) and light hand percussion only",
    2: "nasheed, warm clear vocals, frame drum (daf) and light hand percussion only",
    3: "Anatolian folk pop, baglama and acoustic guitar, warm clear vocals",
    4: "gentle hopeful acoustic ballad, soft piano and light strings, warm clear vocals, no drums",
    5: "gentle hopeful acoustic ballad, dutar and soft piano, warm clear vocals, no drums",
}


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def parse(md):
    theme, cur, songs = 0, None, []
    for line in md.splitlines():
        m = re.match(r"# (\d)\. ", line)
        if m:
            theme = int(m.group(1)); continue
        m = re.match(r"## (\d)\.(\d) (A1|A2|B1|B2|C1|C2) . (.+?) \((.+)\)\s*$", line)
        if m:
            cur = dict(theme=theme, level=m.group(3), title=m.group(4), title_tr=m.group(5), lines=[])
            songs.append(cur); continue
        m = re.match(r"\| (\d+) \| (.+?) \| (.+?) \|$", line)
        if m and cur is not None:
            cur["lines"].append((m.group(2), m.group(3)))
    return songs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mp3-dir", required=True)
    ap.add_argument("--md", default=str(ROOT / "tools" / "temali_sarkilar.md"))
    ap.add_argument("--only-existing-audio", action="store_true")
    a = ap.parse_args()
    songs = parse(Path(a.md).read_text(encoding="utf-8"))
    made = 0
    for s in songs:
        code, tslug = THEMES[s["theme"]]
        sid = f"en-{s['level'].lower()}-{code}-{slug(s['title'])}"
        mp3 = Path(a.mp3_dir) / f"{s['title']} ({s['level']}).mp3"
        if not mp3.exists():
            print(f"- ses yok, atlandi: {sid} ({mp3.name})"); continue
        d = ROOT / "en" / sid
        d.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(mp3, d / "audio.mp3")
        lyr = {"id": sid, "lang": "en", "level": s["level"], "title": s["title"], "title_tr": s["title_tr"],
               "theme": tslug, "audio": "audio.mp3",
               "lines": [{"i": i, "text": en, "tr": tr} for i, (en, tr) in enumerate(s["lines"])]}
        (d / "lyrics.json").write_text(json.dumps(lyr, ensure_ascii=False, indent=2), encoding="utf-8")
        meta = {"id": sid, "lang": "en", "level": s["level"], "title": s["title"], "theme": tslug,
                "lyrics_author": "Lexis (original, Claude-assisted draft)",
                "music": {"tool": "Suno Pro", "plan": "pro", "generated_at": "2026-12-08",
                          "prompt": "Custom mode: own original lyrics. Style: " + STYLE[s["theme"]],
                          "download_proof": "Suno Pro aktifken uretildi ve Suno indirme dugmesiyle indirildi (2026-12-08)"},
                "status": "commercial_ok",
                "native_review": {"done": False, "reviewer": None, "date": None},
                "ai_disclosure": True}
        (d / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
        made += 1
        print(f"+ {sid}: {len(s['lines'])} satir")
    print(f"{made} sarki klasoru hazir")


if __name__ == "__main__":
    main()
