"""Canlı sınav JSON denetleyicisi (deneme denetiminden DAHA katı).

Kullanım:  python scripts/live/live_check.py app/data/live_exams/*.json
Ek kurallar (gerçek YDS/YÖKDİL hissi):
 - doğru şık harfleri dengeli (80 soruda her harf 15-17)
 - "en uzun şık = doğru" ipucu: bağımsız sorularda en uzun şık doğruysa oran ≤ %28; en kısa şık doğruysa ≤ %28
 - doğru şık ilk iki en uzundan biri olma oranı ≤ %48 (rastgele beklenti %40)
 - "hepsi / hiçbiri / yukarıdakilerin" gibi kaçak şıklar yok
 - açıklamada şık harfi (Option A, (b), "A şıkkı") geçmez (şıklar kullanıcıya karışık gelir)
 - boşluklu soru türlerinde '----' var; cloze metninde (1)..(5) işaretleri var; okuma metni ≥ 60 sözcük
 - deneme havuzundaki hiçbir sorunun / metnin aynısı olamaz (canlı sınav özgün olmalı)
 - başka canlı sınavla aynı soru / metin yok
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts"))
from check_mock_json import check as base_check  # noqa: E402

MOCK_DIR = ROOT / "app" / "data" / "mock_exams"
LIVE_DIR = ROOT / "app" / "data" / "live_exams"
LEAK = re.compile(r"\b(all of the above|none of the above|both a and b|yukarıdakilerin|hepsi|hiçbiri)\b", re.I)
LETTER_REF = re.compile(r"(\boption\s+[A-E]\b|\bşık\s+[A-E]\b|\b[A-E]\s+şıkkı|\([a-eA-E]\)|\bchoice\s+[A-E]\b)", re.I)
BLANK_CATS = {"vocab", "grammar", "vocab_grammar", "sentence_completion", "dialogue", "paragraph_completion"}
SKIP_LEN = {"irrelevant_sentence"}


def _sig(q):
    return (q["question_text"].strip().lower() + "|" + (q.get("passage") or "")[:80].strip().lower())


def _mock_sigs():
    s, passages = set(), set()
    for p in MOCK_DIR.glob("*.json"):
        d = json.loads(p.read_text(encoding="utf-8"))
        for q in d.get("questions", []):
            s.add(_sig(q))
            if q.get("passage"):
                passages.add(q["passage"][:120].strip().lower())
    return s, passages


_CACHE: dict = {}


def check(path: str) -> tuple[list[str], dict]:
    d = json.loads(Path(path).read_text(encoding="utf-8"))
    errs = list(base_check(path))
    qs = d["questions"]
    stats: dict = {}
    cnt = Counter(q["correct"] for q in qs)
    stats["letters"] = [cnt.get(c, 0) for c in "abcde"]
    if any(not 15 <= cnt.get(c, 0) <= 17 for c in "abcde"):
        errs.append(f"harf dağılımı 15-17 olmalı: {dict(cnt)}")
    elig = [q for q in qs if q["category"] not in SKIP_LEN and not all(re.fullmatch(r"[IVX, ]+(only|and|ve)?.*", o["text"]) for o in q["options"])]
    longest = shortest = top2 = 0
    long_pos: list[int] = []
    for q in elig:
        lens = {o["id"]: len(o["text"]) for o in q["options"]}
        order = sorted(lens, key=lambda k: -lens[k])
        mx, mn = lens[order[0]], lens[order[-1]]
        c = q["correct"]
        if lens[c] == mx and list(lens.values()).count(mx) == 1:
            longest += 1
            long_pos.append(q["position"])
        if lens[c] == mn and list(lens.values()).count(mn) == 1:
            shortest += 1
        if c in order[:2]:
            top2 += 1
    n = max(len(elig), 1)
    stats.update(longest=round(100 * longest / n), shortest=round(100 * shortest / n), top2=round(100 * top2 / n), n=n)
    if longest / n > 0.28:
        errs.append(f"en uzun şık doğru oranı %{stats['longest']} (>%28): çeldiricileri uzat/kısalt; en uzun doğru olanlar: {long_pos}")
    if shortest / n > 0.28:
        errs.append(f"en kısa şık doğru oranı %{stats['shortest']} (>%28)")
    if top2 / n > 0.48:
        errs.append(f"doğru şık ilk-iki-uzun oranı %{stats['top2']} (>%48)")
    for q in qs:
        p = q["position"]
        for o in q["options"]:
            if LEAK.search(o["text"]):
                errs.append(f"#{p}: kaçak şık ('{o['text'][:30]}')")
        if LETTER_REF.search(q.get("explanation") or ""):
            errs.append(f"#{p}: açıklamada şık harfi geçiyor")
        if q["category"] in BLANK_CATS and "---" not in (q["question_text"] + (q.get("passage") or "")) and q["category"] != "sentence_completion":
            errs.append(f"#{p}: boşluk (----) yok")
        if q["category"] == "cloze" and len(re.findall(r"\(\d+\)", q["passage"])) < 5:
            errs.append(f"#{p}: cloze metninde 5 numaralı boşluk yok")
        if q["category"] == "reading" and len((q.get("passage") or "").split()) < 60:
            errs.append(f"#{p}: okuma metni 60 sözcükten kısa")
    if "m" not in _CACHE:
        _CACHE["m"] = _mock_sigs()
    msigs, mpass = _CACHE["m"]
    for q in qs:
        if _sig(q) in msigs and q["category"] not in ("cloze",):
            errs.append(f"#{q['position']}: deneme havuzundaki bir soruyla aynı")
        if q.get("passage") and q["passage"][:120].strip().lower() in mpass:
            errs.append(f"#{q['position']}: metin deneme havuzunda var")
    me = Path(path).resolve()
    for other in LIVE_DIR.glob("*.json"):
        if other.resolve() == me:
            continue
        od = json.loads(other.read_text(encoding="utf-8"))
        if od.get("lang") != d.get("lang"):
            continue
        osig = {_sig(x) for x in od["questions"]}
        dup = [q["position"] for q in qs if _sig(q) in osig and q["category"] != "cloze"]
        if dup:
            errs.append(f"{other.name} ile aynı sorular: {dup[:5]}")
    return errs, stats


if __name__ == "__main__":
    bad = 0
    for p in sys.argv[1:]:
        e, s = check(p)
        print(("OK   " if not e else "HATA ") + p, s)
        for x in e:
            print("   -", x)
        bad += bool(e)
    sys.exit(1 if bad else 0)
