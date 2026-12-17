"""Gemini'den gelen eksik/bozuk soruları yamalar (import_exam_folder.py çağırır)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import fen_a, fen_b, fen_c, fen_d, fen_len1, fen_len2, fen_len3, fen_len4, fen_len5, sosyal_patch

FEN = {}
for m in (fen_a, fen_b, fen_c, fen_d):
    FEN.update(m.D)

for _m in (fen_len1, fen_len2):
    for (_n, _q), _ds in _m.OV.items():
        _ok, _old, _ex = FEN[_n][_q]
        FEN[_n][_q] = (_ok, _ds, _ex)

for (_n, _q), _ok2 in fen_len3.CK.items():
    _o, _d, _e = FEN[_n][_q]
    FEN[_n][_q] = (_ok2, _d, _e)

for (_n, _q), _ds in list(fen_len4.OV.items()) + list(fen_len5.OV.items()):
    _o, _d, _e = FEN[_n][_q]
    FEN[_n][_q] = (_o, _ds, _e)


def _load_authored():
    """Claude'un yazdığı tam denemeler (EXTRA[track][n]) ve eksik soru tamamlamaları (COMPLETE[(track, n)])."""
    extra, complete = {}, {}
    for name in ("yds_extra", "saglik_de_extra", "yds_es_extra", "yds_it_extra", "yokdil_fr_extra", "yokdil_ar_extra", "yds_lang_extra"):
        try:
            mod = __import__(name)
        except ImportError:
            continue
        for tr, d in getattr(mod, "EXTRA", {}).items():
            extra.setdefault(tr, {}).update(d)
        complete.update(getattr(mod, "COMPLETE", {}))
    return extra, complete


_EXTRA, _COMPLETE = _load_authored()


def extra_exams(track: str) -> dict:
    return dict(_EXTRA.get(track, {}))


def patch(track: str, n, raw: list) -> list:
    raw = list(raw)
    if (track, n) in _COMPLETE and len(raw) < 80:
        have = {q.get("question_number") for q in raw}
        raw += [q for q in _COMPLETE[(track, n)] if q["question_number"] not in have]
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
