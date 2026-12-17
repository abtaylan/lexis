"""Hazır canlı sınav JSON'unu veritabanındaki ilgili live_exams satırına yükler (pool='live', status='verified').

Önkoşul: sınav satırı açılmış olmalı (admin: POST /admin/schedule-year {year, lang}).
Kullanım (backend/ klasöründen, .env ile):
    python scripts/live/upload_live.py app/data/live_exams/yds-en-2027-1.json           # kuru çalıştırma
    python scripts/live/upload_live.py app/data/live_exams/yds-en-2027-1.json --yaz     # gerçekten yazar
Güvenlik: denetim (live_check) hatasızsa çalışır; sınavda zaten soru varsa yazmaz.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts" / "live"))
from live_check import check  # noqa: E402


def main(path: str, write: bool) -> int:
    errs, stats = check(path)
    if errs:
        print("Denetim HATALI:\n - " + "\n - ".join(errs))
        return 1
    d = json.loads(Path(path).read_text(encoding="utf-8"))
    from app.core.database import supabase_admin
    q = (supabase_admin.table("live_exams").select("*").eq("exam_type", d["exam_type"]).eq("lang", d["lang"])
         .eq("year", d["year"]).eq("season", d["season"]))
    q = q.eq("field", d["field"]) if d.get("field") else q.is_("field", "null")
    ex = q.execute().data
    if not ex:
        print("Bu sınav için live_exams satırı yok; önce schedule-year çalıştır.")
        return 1
    exam = ex[0]
    have = supabase_admin.table("mock_questions").select("id", count="exact").eq("live_exam_id", exam["id"]).eq("pool", "live").execute().count or 0
    if have:
        print(f"Sınavda zaten {have} soru var; yazılmadı.")
        return 1
    rows = [{
        "exam_type": exam["exam_type"], "lang": exam["lang"], "field": exam["field"], "category": x["category"], "pool": "live",
        "live_exam_id": exam["id"], "position": x["position"], "group_key": (f"live-{exam['id'][:8]}-{x['group']}" if x.get("group") else None),
        "passage": x.get("passage"), "question_text": x["question_text"], "options": x["options"], "correct_option": x["correct"],
        "explanation": x.get("explanation"), "status": "verified", "ai_verdict": "author_upload",
    } for x in d["questions"]]
    print(f"{exam['title']} ← {len(rows)} soru", "(YAZILIYOR)" if write else "(kuru çalıştırma)")
    if write:
        supabase_admin.table("mock_questions").insert(rows).execute()
        print("Yüklendi.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1], "--yaz" in sys.argv))
