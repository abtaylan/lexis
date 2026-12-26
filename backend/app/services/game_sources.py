"""
backend/app/services/game_sources.py

A1 "Her Sete Her Oyun" (26 Aralık 2026): Lexo oyunlarının kelime kaynağı seçimi.
  source = "system"    -> Lexo & Lexa bölüm kelimeleri (varsayılan; cartoon.py)
  source = "weak"      -> kullanıcının zayıf kelimeleri (words, en düşük ease_factor)
  source = "set:<uuid>" -> kullanıcının "Kelime Setlerim" seti (word_set_items)
Dönen kelime biçimi: {id, word, definition, type, example, lang}.
"""

import random
import re
import uuid

from fastapi import HTTPException

from app.core.database import supabase_admin

MIN_WORDS = 4          # kendi kaynağında bir oyunun açılması için gereken en az kelime
MAX_WORDS = 1000       # bir setten okunan en fazla kart
WEAK_LIMIT = 40
_NO_BOUNDARY = {"ja", "zh", "ko"}  # kelimeler boşlukla ayrılmaz


def is_custom(source: str | None) -> bool:
    return bool(source) and source != "system"


def _dedupe(words: list[dict]) -> list[dict]:
    """Aynı kelime ya da aynı anlam iki kez gelirse şıklar belirsizleşir; ilkini tut."""
    seen_w: set[str] = set()
    seen_d: set[str] = set()
    out = []
    for w in words:
        kw, kd = w["word"].lower(), w["definition"].lower()
        if not kw or not kd or kw in seen_w or kd in seen_d:
            continue
        seen_w.add(kw)
        seen_d.add(kd)
        out.append(w)
    return out


def _word(row_id: str, word: str | None, meaning: str | None, wtype: str | None, example: str | None, lang: str) -> dict:
    return {
        "id": str(row_id), "word": (word or "").strip(), "definition": (meaning or "").strip(),
        "type": wtype, "example": (example or "").strip() or None, "lang": lang,
    }


def _set_words(user_id: str, set_id: str) -> list[dict]:
    try:
        uuid.UUID(set_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Geçersiz set") from None
    s = supabase_admin.table("word_sets").select("source_lang").eq("id", set_id).eq("user_id", user_id).execute().data
    if not s:
        raise HTTPException(status_code=404, detail="Set bulunamadı")
    lang = s[0]["source_lang"]
    rows = (
        supabase_admin.table("word_set_items").select("id,term,meaning,word_type,example")
        .eq("set_id", set_id).eq("user_id", user_id).order("position").limit(MAX_WORDS).execute().data
    ) or []
    return [_word(r["id"], r["term"], r["meaning"], r.get("word_type"), r.get("example"), lang) for r in rows]


def _weak_words(user_id: str) -> list[dict]:
    p = supabase_admin.table("profiles").select("learning_lang").eq("id", user_id).single().execute().data or {}
    lang = p.get("learning_lang") or "en"
    cols = "id, word, meaning, example, word_type"

    def base():
        return supabase_admin.table("words").select(cols).eq("user_id", user_id).eq("source_lang", lang).neq("status", "archived")

    rows = base().not_.is_("last_reviewed_at", "null").order("ease_factor", desc=False).limit(WEAK_LIMIT).execute().data or []
    if len(rows) < MIN_WORDS:  # yeni kullanıcı: henüz tekrar yoksa en yeni kelimeler
        rows = base().order("created_at", desc=True).limit(WEAK_LIMIT).execute().data or []
    return [_word(r["id"], r["word"], r["meaning"], r.get("word_type"), r.get("example"), lang) for r in rows]


def load_words(user_id: str, source: str) -> list[dict]:
    """Seçilen kaynağın kelimeleri. MIN_WORDS'ten azsa boş liste (istemci "yetersiz" mesajı gösterir)."""
    if source == "weak":
        words = _weak_words(user_id)
    elif source.startswith("set:"):
        words = _set_words(user_id, source[4:])
    else:
        raise HTTPException(status_code=400, detail="Bilinmeyen kaynak")
    words = _dedupe(words)
    return words if len(words) >= MIN_WORDS else []


def cloze_of(w: dict) -> str | None:
    """Örnek cümlede kelimeyi boşluğa çevirir; cümlede aynen geçmiyorsa None."""
    example = w.get("example")
    if not example:
        return None
    pattern = re.escape(w["word"])
    if w.get("lang") not in _NO_BOUNDARY:
        pattern = rf"(?<!\w){pattern}(?!\w)"
    out, n = re.subn(pattern, "_____", example, flags=re.IGNORECASE)
    return out if n else None


def rounds(words: list[dict], count: int, single: bool = False) -> list[dict]:
    pool = [w for w in words if not (single and any(ch.isspace() for ch in w["word"]))]
    out = []
    for w in random.sample(pool, min(count, len(pool))):
        others = [x["definition"] for x in words if x["definition"] != w["definition"]]
        options = random.sample(others, min(2, len(others))) + [w["definition"]]
        random.shuffle(options)
        out.append({"word_id": w["id"], "word": w["word"], "definition": w["definition"], "options": options, "lang": w["lang"]})
    return out


def pool(words: list[dict], count: int) -> list[dict]:
    return [
        {"id": w["id"], "word": w["word"], "definition": w["definition"], "type": w["type"], "lang": w["lang"]}
        for w in random.sample(words, min(count, len(words)))
    ]


def cloze_rounds(words: list[dict], count: int) -> list[dict]:
    cands = [(w, c) for w in words if (c := cloze_of(w))]
    out = []
    for w, sentence in random.sample(cands, min(count, len(cands))):
        options = random.sample([x["word"] for x in words if x["word"] != w["word"]], 3) + [w["word"]]
        random.shuffle(options)
        out.append({"id": w["id"], "sentence": sentence, "full": w["example"], "answer": w["word"],
                    "definition": w["definition"], "options": options, "lang": w["lang"]})
    return out


def listen_rounds(words: list[dict], count: int) -> list[dict]:
    out = []
    for w in random.sample(words, min(count, len(words))):
        options = random.sample([x["word"] for x in words if x["word"] != w["word"]], 3) + [w["word"]]
        random.shuffle(options)
        out.append({"id": w["id"], "answer": w["word"], "tts_text": w["word"], "audio_url": None, "options": options, "lang": w["lang"]})
    return out
