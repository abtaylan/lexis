"""Hazir deneme JSON'unu (IELTS/TOEFL vb.) mock_questions'a yukler (pool='practice', status='verified').

Kullanim (backend/ klasorunden, .env ile):
    python scripts/cert/upload_cert_mock.py app/data/cert_exams/ielts-1.json          # kuru calistirma
    python scripts/cert/upload_cert_mock.py app/data/cert_exams/ielts-1.json --yaz    # gercekten yazar
Ayni (exam_type, mock_no) icin satir varsa yazmaz.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))


def main(path: str, write: bool) -> int:
    d = json.loads(Path(path).read_text(encoding="utf-8"))
    qs = d["questions"]
    cats = {}
    for q in qs:
        cats[q["category"]] = cats.get(q["category"], 0) + 1
    print(d["exam_type"], "deneme", d["mock_no"], "->", len(qs), "madde", cats)
    from app.core.database import supabase_admin
    have = (supabase_admin.table("mock_questions").select("id", count="exact").eq("exam_type", d["exam_type"])
            .eq("lang", d["lang"]).eq("pool", "practice").eq("mock_no", d["mock_no"]).execute().count or 0)
    if have:
        print(f"Bu denemede zaten {have} soru var; yazilmadi.")
        return 1
    rows = [{
        "exam_type": d["exam_type"], "lang": d["lang"], "field": d.get("field"), "category": q["category"], "pool": "practice",
        "mock_no": d["mock_no"], "position": q["position"],
        "group_key": f"{d['exam_type']}-{d['mock_no']}-{q['group']}" if q.get("group") else None,
        "passage": q.get("passage"), "question_text": q["question_text"], "options": q["options"],
        "correct_option": q["correct"], "explanation": q.get("explanation"), "topic_tag": q.get("topic_tag"),
        "status": "verified",
    } for q in qs]
    if not write:
        print("Kuru calistirma: yazilmadi. --yaz ile yaz.")
        return 0
    for i in range(0, len(rows), 40):
        supabase_admin.table("mock_questions").insert(rows[i:i + 40]).execute()
    print("Yazildi:", len(rows))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1], "--yaz" in sys.argv))
