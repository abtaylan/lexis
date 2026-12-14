"""Hazır deneme sınavı sorularını (app/data/mock_exams/*.json) mock_questions'a yükler (idempotent).

Dosya adı: <tür>-<dil>[-<alan>]-<no>.json. Bir deneme için DB'de zaten 80 satır varsa atlanır.
Kaynak etiketi ai_verdict='author_claude' — API kredisi harcamadan, sohbette yazılan sorular.
"""
from __future__ import annotations

import json
import logging
from pathlib import Path

from app.core.database import supabase_admin

log = logging.getLogger("mock_seed")
DATA_DIR = Path(__file__).resolve().parent.parent / "data" / "mock_exams"


def seed_mock_exams() -> None:
    if not DATA_DIR.exists():
        return
    for f in sorted(DATA_DIR.glob("*.json")):
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
            q = (
                supabase_admin.table("mock_questions").select("id", count="exact")
                .eq("exam_type", d["exam_type"]).eq("lang", d["lang"]).eq("pool", "practice").eq("mock_no", d["mock_no"])
            )
            q = q.eq("field", d["field"]) if d.get("field") else q.is_("field", "null")
            if (q.execute().count or 0) >= len(d["questions"]):
                continue
            rows = [{
                "exam_type": d["exam_type"], "lang": d["lang"], "field": d.get("field"), "category": x["category"],
                "pool": "practice", "mock_no": d["mock_no"], "position": x["position"],
                "group_key": (f"{f.stem}-{x['group']}" if x.get("group") else None), "passage": x.get("passage"),
                "question_text": x["question_text"], "options": x["options"], "correct_option": x["correct"],
                "explanation": x.get("explanation"), "status": "verified", "ai_verdict": "author_claude",
            } for x in d["questions"]]
            supabase_admin.table("mock_questions").insert(rows).execute()
            log.info("mock seed: %s (%d soru)", f.name, len(rows))
        except Exception as exc:
            log.warning("mock seed %s başarısız: %s", f.name, exc)
