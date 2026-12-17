"""Canlı sınav üretici: elle yazılmış (Claude) ham sorulardan canlı sınav JSON'u üretir ve denetler.

Kullanım (backend/ klasöründen):
    python scripts/live/build_live.py yds-en-2027-1
    python scripts/live/build_live.py yokdil-en-fen-2027-1
Anahtar biçimi:  <yds|yokdil>-<dil>[-<fen|saglik|sosyal>]-<yıl>-<sezon 1..4>
Girdi:   scripts/live/authored/<anahtar, '-' → '_'>.py  (build() → authoring.py biçiminde 80 ham soru)
Çıktı:   app/data/live_exams/<anahtar>.json   (+ live_check.py denetimi)
Ham soru yazımı için: scripts/mockgen/patches/authoring.py (q, irr, reading, cloze) — doğru şık hep A'dır,
harfleri bu script dengeler.
"""
import importlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT / "scripts" / "mockgen" / "patches"))
sys.path.insert(0, str(Path(__file__).resolve().parent / "authored"))
import import_exam_folder as imp  # noqa: E402
from live_check import LIVE_DIR, check  # noqa: E402

KEY = re.compile(r"^(yds|yokdil)-([a-z]{2})(?:-(fen|saglik|sosyal))?-(\d{4})-([1-4])$")


def main(key: str) -> int:
    m = KEY.match(key)
    if not m:
        print("Anahtar biçimi hatalı:", key)
        return 2
    et, lang, field, year, season = m.group(1), m.group(2), m.group(3), int(m.group(4)), int(m.group(5))
    if (et == "yokdil") != bool(field):
        print("yokdil için alan (fen|saglik|sosyal) zorunlu, yds için olmamalı")
        return 2
    mod = importlib.import_module(key.replace("-", "_"))
    raw = mod.build()
    doc, probs = imp.build_exam(f"live-{key}", season, raw, et, field, lang)
    if probs:
        print("Ham soru sorunları:\n - " + "\n - ".join(probs))
        return 1
    doc.update(year=year, season=season, source="claude-author-live")
    doc.pop("mock_no", None)
    LIVE_DIR.mkdir(parents=True, exist_ok=True)
    out = LIVE_DIR / f"{key}.json"
    out.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")
    errs, stats = check(str(out))
    print(("OK   " if not errs else "HATA ") + str(out), stats)
    for e in errs:
        print("   -", e)
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
