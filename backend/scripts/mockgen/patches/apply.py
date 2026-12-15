"""Gemini'den gelen eksik/bozuk soruları yamalar (import_exam_folder.py çağırır)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import fen_a, fen_b, fen_c, fen_d, sosyal_patch

FEN = {}
for m in (fen_a, fen_b, fen_c, fen_d):
    FEN.update(m.D)


def patch(track: str, n, raw: list) -> list:
    raw = list(raw)
    by = {q.get("question_number"): q for q in raw}
    if track == "fen" and n in FEN:
        for num, (ok, ds, ex) in FEN[n].items():
            q = by[num]
            q["options"] = dict(zip("ABCDE", [ok] + ds))
            q["correct_answer"] = "A"
            q["explanation"] = ex
    for q in sosyal_patch.NEW.get((track, n), []):
        if q["question_number"] not in by:
            raw.append(dict(q))
    for num, f in sosyal_patch.FIX.get((track, n), {}).items():
        by[num].update(f)
    return raw
