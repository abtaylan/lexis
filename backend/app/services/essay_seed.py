"""Yazma Atölyesi içeriğini backend/app/data/essay/ altındaki JSON'lardan DB'ye yükler.

phrases*.json / templates*.json : liste
lessons/<yol>/<nn-ders>.json    : tek ders

İdempotent (upsert). İçeriği değiştirmek = JSON'u commit etmek; deploy sonrası
ilk /essay isteğinde yüklenir. Serverless ortamda arka plan iş parçacığı yarıda
kalabildiği için yükleme istek içinde, süreç başına bir kez çalışır.
"""

from __future__ import annotations

import json
import logging
import threading
from pathlib import Path

from app.core.database import supabase_admin

logger = logging.getLogger(__name__)

DATA_DIR = Path(__file__).resolve().parent.parent / "data" / "essay"

_lock = threading.Lock()
_done = False


def _load_list(pattern: str) -> list[dict]:
    rows: list[dict] = []
    for f in sorted(DATA_DIR.glob(pattern)):
        data = json.loads(f.read_text(encoding="utf-8"))
        rows.extend(data if isinstance(data, list) else [data])
    return rows


def build_rows(track_ids: dict[str, str]) -> tuple[list[dict], list[dict], list[dict]]:
    """JSON dosyalarını DB satırlarına çevirir: (kalıplar, taslaklar, dersler)."""
    phrases = [
        {"learning_lang": "en", "tip_tr": None, "sort_order": i, **p}
        for i, p in enumerate(_load_list("phrases*.json"), 1)
    ]
    templates = []
    for t in _load_list("templates*.json"):
        row = {
            "learning_lang": "en",
            "status": "published",
            "description_tr": "",
            "time_limit_minutes": None,
            "exam": None,
            "sample_prompt": None,
            "model_essay": None,
            **t,
        }
        row["track_id"] = track_ids[row.pop("track")]
        templates.append(row)
    lessons = []
    for lesson in _load_list("lessons/*/*.json"):
        row = {
            "learning_lang": "en",
            "status": "published",
            "exam_relevance": [],
            "writing_task": None,
            **lesson,
        }
        row["track_id"] = track_ids[row.pop("track")]
        lessons.append(row)
    return phrases, templates, lessons


def ensure_essay_seeded() -> None:
    """Hata olursa loglar ve bir sonraki istekte yeniden dener."""
    global _done
    if _done:
        return
    with _lock:
        if _done:
            return
        try:
            tracks = supabase_admin.table("essay_tracks").select("id, slug").execute().data or []
            phrases, templates, lessons = build_rows({t["slug"]: t["id"] for t in tracks})
            for table, rows, conflict in (
                ("essay_phrases", phrases, "learning_lang,text"),
                ("essay_templates", templates, "slug"),
                ("essay_lessons", lessons, "slug"),
            ):
                if rows:
                    supabase_admin.table(table).upsert(rows, on_conflict=conflict).execute()
            _done = True
        except Exception:
            logger.warning("essay_seed başarısız", exc_info=True)
