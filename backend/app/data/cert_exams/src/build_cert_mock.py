"""Yazim formatindan (kisa) mock JSON'u uretir ve denetler.
Kullanim: python build_cert_mock.py ielts 1  (content/exams/ielts-1/{reading,listening,writing}.json -> content/exams/ielts-1.json)
Yazim formati:
  reading/listening: {"groups":[{"key","title","passage","qs":[{"q","o":[...],"c":"a","e","t"}]}]}
  writing: {"tasks":[{"prompt","data","min_words","minutes","rubric":[...],"model"}]}
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TFNG = ["True", "False", "Not Given"]
YNNG = ["Yes", "No", "Not Given"]
ALLOWED_TAGS = {
    "tfng", "ynng", "matching_headings", "matching_info", "summary_completion", "sentence_completion", "mcq_detail",
    "inference", "vocab_in_context", "main_idea", "author_purpose", "map_labeling", "form_completion", "note_completion",
    "opinion", "numbers_dates",
    # TOEFL (2026 formati)
    "complete_words", "daily_life", "build_sentence", "listen_response", "conversation", "announcement", "academic_talk",
    "rhetorical_purpose", "detail", "negative_fact", "attitude",
}
NEED = {
    "ielts": {"reading": 40, "listening": 40, "writing": 2},
    "toefl": {"reading": 30, "listening": 30, "structure": 5, "writing": 2},
    "goethe": {"reading": 30, "listening": 30, "writing": 2},
    "testdaf": {"reading": 30, "listening": 30, "writing": 1},
    "dele": {"reading": 36, "listening": 30, "writing": 2},
    "siele": {"reading": 38, "listening": 38, "writing": 2},
    "delf": {"reading": 22, "listening": 20, "writing": 1},
    "tcf": {"reading": 29, "listening": 29, "structure": 18, "writing": 3},
    "celi": {"reading": 30, "listening": 20, "writing": 2},
    "cils": {"reading": 30, "listening": 24, "structure": 20, "writing": 2},
    "jlpt": {"reading": 50, "listening": 24, "writing": 0},
    "hsk": {"reading": 45, "listening": 45, "structure": 8, "writing": 2},
    "topik": {"reading": 50, "listening": 50, "writing": 4},
    "nt2": {"reading": 30, "listening": 30, "writing": 4},
    "caple": {"reading": 24, "listening": 20, "structure": 20, "writing": 2},
    "celpe_bras": {"reading": 12, "listening": 12, "writing": 4},
    "torfl": {"reading": 25, "listening": 20, "structure": 20, "writing": 2},
    "arabic_prof": {"reading": 20, "listening": 20, "structure": 20, "writing": 2},
}
LANG = {"ielts": "en", "toefl": "en", "goethe": "de", "testdaf": "de", "dele": "es", "siele": "es", "delf": "fr", "tcf": "fr", "celi": "it", "cils": "it", "jlpt": "ja", "hsk": "zh", "topik": "ko", "nt2": "nl", "caple": "pt", "celpe_bras": "pt", "torfl": "ru", "arabic_prof": "ar"}


import re


def wcount(x):
    cjk = re.compile(r"[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]")
    return len(cjk.findall(x)) + len(cjk.sub(" ", x).split())


SKIP_SHUFFLE = {"tfng", "ynng", "matching_info", "numbers_dates"}


def rebalance(groups):
    """Dogru cevap harflerini dengeler (a,b,c,d dongusu); secenek metinleri bagimsiz oldugu icin guvenli."""
    k = 0
    k3 = 0
    for g in groups:
        for q in g["qs"]:
            if q["t"] in SKIP_SHUFFLE:
                continue
            n = len(q["o"])
            if n == 4:
                tgt = k % 4
                k += 1
            elif n == 3:
                tgt = k3 % 3
                k3 += 1
            else:
                continue
            cur = "abcd".index(q["c"])
            q["o"][cur], q["o"][tgt] = q["o"][tgt], q["o"][cur]
            q["c"] = "abcd"[tgt]


def build(exam: str, no: int) -> Path:
    d = ROOT / f"{exam}-{no}"
    rows, errs, pos = [], [], 0
    for sec in [x for x in ("reading", "listening", "structure") if x in NEED[exam]]:
        data = json.loads((d / f"{sec}.json").read_text(encoding="utf-8"))
        rebalance(data["groups"])
        n_sec = 0
        for g in data["groups"]:
            for q in g["qs"]:
                pos += 1
                n_sec += 1
                o = q["o"]
                if q["t"] not in ALLOWED_TAGS:
                    errs.append(f"{sec} #{pos}: bilinmeyen etiket {q['t']}")
                if q["t"] == "tfng" and o != TFNG:
                    errs.append(f"{sec} #{pos}: tfng secenekleri hatali")
                if q["t"] == "ynng" and o != YNNG:
                    errs.append(f"{sec} #{pos}: ynng secenekleri hatali")
                if not 3 <= len(o) <= 4:
                    errs.append(f"{sec} #{pos}: secenek sayisi {len(o)}")
                if q["c"] not in "abcd"[: len(o)]:
                    errs.append(f"{sec} #{pos}: dogru cevap gecersiz")
                if len(set(o)) != len(o):
                    errs.append(f"{sec} #{pos}: tekrar eden secenek")
                if not q.get("e") or len(q["e"]) < (10 if re.search(r"[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]", q["e"]) else 25):
                    errs.append(f"{sec} #{pos}: aciklama eksik")
                rows.append({
                    "position": pos, "category": sec, "group": g["key"], "group_title": g.get("title"), "passage": g["passage"],
                    "question_text": q["q"], "options": [{"id": "abcd"[i], "text": t} for i, t in enumerate(o)],
                    "correct": q["c"], "explanation": q["e"], "topic_tag": q["t"],
                })
        if n_sec != NEED[exam][sec]:
            errs.append(f"{sec}: {n_sec} soru var, {NEED[exam][sec]} olmali")
    w = json.loads((d / "writing.json").read_text(encoding="utf-8")) if NEED[exam]["writing"] else {"tasks": []}
    if len(w["tasks"]) != NEED[exam]["writing"]:
        errs.append("writing gorev sayisi hatali")
    for t in w["tasks"]:
        pos += 1
        if len(t["rubric"]) < 4 or wcount(t["model"]) < t["min_words"]:
            errs.append(f"writing #{pos}: kriter ya da model cevap yetersiz")
        rows.append({
            "position": pos, "category": "writing", "group": f"w{pos}", "group_title": None, "passage": t.get("data"),
            "question_text": t["prompt"], "options": {"min_words": t["min_words"], "minutes": t["minutes"], "rubric": t["rubric"]},
            "correct": "w", "explanation": t["model"], "topic_tag": "writing_task",
        })
    if errs:
        print("HATA:\n - " + "\n - ".join(errs))
        sys.exit(1)
    out = ROOT.parent / f"{exam}-{no}.json"
    out.write_text(json.dumps({"exam_type": exam, "lang": LANG[exam], "field": None, "mock_no": no, "source": "Lexis ozgun icerik",
                               "questions": rows}, ensure_ascii=False, indent=1), encoding="utf-8")
    dist = {}
    for r in rows:
        if r["category"] != "writing":
            dist[r["correct"]] = dist.get(r["correct"], 0) + 1
    print("OK", len(rows), "madde; dogru cevap dagilimi:", dict(sorted(dist.items())))
    return out


if __name__ == "__main__":
    build(sys.argv[1], int(sys.argv[2]))
