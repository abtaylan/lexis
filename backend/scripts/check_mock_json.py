"""Gemini/elle hazırlanan deneme JSON'unu yüklemeden önce denetler.

Kullanım:  python scripts/check_mock_json.py app/data/mock_exams/yds-en-02.json
Beklenen biçim: yds-en-01.json ile aynı (exam_type, lang, field, mock_no, questions[...]).
Kontroller: 80 soru, blueprint dağılımı (YDS katı; YÖKDİL'de kategori serbest, yalnızca izinli kategoriler), konumlar 1..80 ardışık, 5 benzersiz şık, doğru şık a-e, açıklama dolu,
ortak metinli gruplar (cloze/okuma) 5'er soru ve passage'lı, yinelenen soru metni yok.
"""
import json
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.services.mock_blueprints import YOKDIL_ALLOWED, blueprint_for  # noqa: E402


def check(path: str) -> list[str]:
    d = json.loads(Path(path).read_text(encoding="utf-8"))
    errs: list[str] = []
    et = d.get("exam_type")
    if et not in ("yds", "yokdil"):
        return ["exam_type yds veya yokdil olmalı"]
    if et == "yokdil" and d.get("field") not in ("fen", "saglik", "sosyal"):
        errs.append("yokdil için field: fen|saglik|sosyal")
    qs = d.get("questions", [])
    want = dict((c, n) for c, n, _ in blueprint_for(et))
    got = Counter(q["category"] for q in qs)
    if len(qs) != 80:
        errs.append(f"80 soru olmalı, {len(qs)} var")
    if et == "yds":
        for c, n in want.items():
            if got.get(c, 0) != n:
                errs.append(f"kategori {c}: {n} olmalı, {got.get(c, 0)} var")
    for c in got:
        if c not in (want if et == "yds" else YOKDIL_ALLOWED):
            errs.append(f"bilinmeyen kategori: {c}")
    if [q["position"] for q in qs] != list(range(1, len(qs) + 1)):
        errs.append("position 1..80 ardışık ve sıralı olmalı")
    seen = set()
    for q in qs:
        p = q.get("position")
        opts = q.get("options", [])
        if len(opts) != 5 or [o.get("id") for o in opts] != list("abcde"):
            errs.append(f"#{p}: 5 şık (a-e) olmalı")
        elif len({o["text"].strip().lower() for o in opts}) < 5:
            errs.append(f"#{p}: şıklar benzersiz değil")
        if q.get("correct") not in list("abcde"):
            errs.append(f"#{p}: correct a-e olmalı")
        if not (q.get("explanation") or "").strip():
            errs.append(f"#{p}: açıklama boş")
        if q["category"] in ("cloze", "reading", "irrelevant_sentence") and not (q.get("passage") or "").strip():
            errs.append(f"#{p}: passage gerekli")
        key = q["question_text"].strip().lower() + (q.get("passage") or "")[:40]
        if key in seen:
            errs.append(f"#{p}: yinelenen soru")
        seen.add(key)
    groups = Counter(q.get("group") for q in qs if q.get("group"))
    for g, n in groups.items():
        if g.startswith("c") and not 3 <= n <= 6:
            errs.append(f"grup {g}: cloze grubu 3-6 soru olmalı, {n} var")
        elif n < 2:
            errs.append(f"grup {g}: ortak metinli grupta en az 2 soru olmalı")
    cnt = Counter(q["correct"] for q in qs)
    if max(cnt.values(), default=0) > 28:
        errs.append(f"doğru şık dağılımı dengesiz: {dict(cnt)}")
    return errs


if __name__ == "__main__":
    bad = 0
    for p in sys.argv[1:]:
        e = check(p)
        print(("OK   " if not e else "HATA ") + p)
        for x in e:
            print("   -", x)
        bad += bool(e)
    sys.exit(1 if bad else 0)
