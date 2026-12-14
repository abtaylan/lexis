"""Sınav kelime kartlarını (exam_word_cards) paketlenmiş TSV dosyalarından DB'ye yükler (Harf Çemberi, 15 Aralık 2026).

Kaynak: backend/app/data/harf_cards/<dil>/*.tsv  — sütunlar: kelime, tür, CEFR, sınavlar(virgüllü), TR anlam, tanım.
Başlangıçta arka planda çalışır; yalnızca eksik (lang, lower(word), pos) satırlarını ekler (idempotent).
Yeni içerik eklemek = TSV dosyası commit etmek; deploy sonrası otomatik yüklenir.
"""

from __future__ import annotations

import logging
from pathlib import Path

from app.core.database import supabase_admin

logger = logging.getLogger(__name__)

DATA_DIR = Path(__file__).resolve().parent.parent / "data" / "harf_cards"
CHUNK = 200
# Tüm sınav kodları (ExamType ile aynı; placement hariç). Kartlar ve oyun havuzu bu kodlarla etiketlenir.
ALL_EXAM_CODES = {
    "yds", "yokdil", "ielts", "toefl", "goethe", "testdaf", "dele", "siele", "delf", "tcf", "cils", "celi",
    "caple", "celpe_bras", "torfl", "arabic_prof", "jlpt", "topik", "hsk", "nt2",
}
# Dile göre ana sınavlar (api/routes/exams.py EXAMS_BY_LANG ile aynı kodlar).
EXAMS_BY_LANG = {
    "en": ["yds", "yokdil", "ielts", "toefl"], "de": ["goethe", "testdaf"], "es": ["dele", "siele"],
    "fr": ["delf", "tcf"], "it": ["cils", "celi"], "pt": ["caple", "celpe_bras"], "ru": ["torfl"],
    "ar": ["arabic_prof"], "ja": ["jlpt"], "ko": ["topik"], "zh": ["hsk"], "nl": ["nt2"],
}
POS_OK = {"noun", "verb", "adjective", "adverb", "other"}


def _read_rows(lang_dir: Path) -> list[dict]:
    rows: list[dict] = []
    for f in sorted(lang_dir.glob("*.tsv")):
        for n, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            if not line.strip():
                continue
            p = line.split("\t")
            if len(p) != 6 or p[1] not in POS_OK:
                logger.warning("exam_cards_seed: %s:%d geçersiz satır atlandı", f.name, n)
                continue
            word, pos, cefr, exams, tr, definition = (x.strip() for x in p)
            rows.append(
                {
                    "lang": lang_dir.name,
                    "word": word,
                    "pos": pos,
                    "cefr": cefr or None,
                    "exams": [e for e in exams.split(",") if e],
                    "meanings": {"tr": tr} if tr else {},
                    "definition": definition or None,
                }
            )
    return rows


def _existing_keys(lang: str) -> set[tuple[str, str]]:
    keys: set[tuple[str, str]] = set()
    start = 0
    while True:
        res = (
            supabase_admin.table("exam_word_cards")
            .select("word,pos")
            .eq("lang", lang)
            .range(start, start + 999)
            .execute()
        ).data or []
        keys.update((r["word"].lower(), r["pos"]) for r in res)
        if len(res) < 1000:
            return keys
        start += 1000


def seed_exam_cards() -> int:
    """Eksik kartları ekler; eklenen satır sayısını döner. Hata olursa sessizce loglar."""
    added = 0
    try:
        if not DATA_DIR.exists():
            return 0
        for lang_dir in sorted(p for p in DATA_DIR.iterdir() if p.is_dir()):
            rows = _read_rows(lang_dir)
            have = _existing_keys(lang_dir.name)
            seen: set[tuple[str, str]] = set()
            todo = []
            for r in rows:
                k = (r["word"].lower(), r["pos"])
                if k in have or k in seen:
                    continue
                seen.add(k)
                todo.append(r)
            for i in range(0, len(todo), CHUNK):
                supabase_admin.table("exam_word_cards").insert(todo[i : i + CHUNK]).execute()
                added += len(todo[i : i + CHUNK])
        if added:
            logger.info("exam_cards_seed: %d yeni sınav kartı eklendi", added)
    except Exception:
        logger.exception("exam_cards_seed başarısız")
    return added


# ---------------------------------------------------------------- oyun havuzu (Sınav Listesi)
_DIFF = {"A1": "beginner", "A2": "beginner", "B1": "intermediate", "B2": "intermediate", "C1": "advanced", "C2": "advanced"}


def _existing_pool_words(lang: str, native: str) -> set[str]:
    keys: set[str] = set()
    start = 0
    while True:
        res = (
            supabase_admin.table("general_word_pool")
            .select("word")
            .eq("source_lang", lang).eq("target_lang", native).eq("is_active", False)
            .neq("exam_tags", "{}")
            .range(start, start + 999)
            .execute()
        ).data or []
        keys.update(r["word"].lower() for r in res)
        if len(res) < 1000:
            return keys
        start += 1000


def seed_exam_game_pool() -> int:
    """Sınav kartlarını, oyunlardaki 'Sınav Listesi' havuzu için general_word_pool'a (is_active=false,
    exam_tags dolu) ekler. Genel havuzu kullanan diğer özellikler is_active=true süzdüğü için etkilenmez.
    Anlam kaynağı şimdilik yalnızca Türkçe (meanings.tr)."""
    added = 0
    try:
        if not DATA_DIR.exists():
            return 0
        for lang_dir in sorted(p for p in DATA_DIR.iterdir() if p.is_dir()):
            native = "tr"
            have = _existing_pool_words(lang_dir.name, native)
            merged: dict[str, dict] = {}
            for r in _read_rows(lang_dir):
                tr = (r["meanings"] or {}).get(native)
                w = r["word"].strip()
                if not tr or not w or " " in w or w.lower() in have:
                    continue
                k = w.lower()
                if k in merged:
                    merged[k]["exam_tags"] = sorted(set(merged[k]["exam_tags"]) | set(r["exams"]))
                    continue
                merged[k] = {
                    "source_lang": lang_dir.name, "target_lang": native, "word": w, "meaning": tr,
                    "definition": r["definition"], "part_of_speech": r["pos"], "cefr_level": r["cefr"],
                    "difficulty_level": _DIFF.get(r["cefr"] or "", "advanced"),
                    "is_active": False, "exam_tags": list(r["exams"]),
                }
            todo = list(merged.values())
            for i in range(0, len(todo), CHUNK):
                supabase_admin.table("general_word_pool").insert(todo[i : i + CHUNK]).execute()
                added += len(todo[i : i + CHUNK])
        if added:
            logger.info("exam_cards_seed: %d kelime oyun havuzuna eklendi", added)
    except Exception:
        logger.exception("exam_game_pool seed başarısız")
    return added
