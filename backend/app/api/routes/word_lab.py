"""
backend/app/api/routes/word_lab.py

"Kelime Atölyesi" (9 Aralık 2026) — kullanıcının KENDİ zayıf kelimelerinden
üretilen 5 özellik. Hepsi mevcut tablolardan (words, game_attempts,
game_sessions) okur; yeni tablo/migration GEREKTİRMEZ.

  1. Lexo'ya Öğret       GET /teach-lexo/next, POST /teach-lexo/check
  2. Karıştırma Haritası GET /confusion-map
  3. Hayalet Düello      GET /ghost-duel/start
  4. Haftalık Radyo      GET /weekly-radio
  5. Hata Kartı          GET /mistake-card

"Zayıf kelime" = words.ease_factor düşük (spaced repetition) olan, learning_lang
ile aynı source_lang'e sahip kullanıcı kelimeleri.
"""

import random
import re
from difflib import SequenceMatcher

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from app.core.auth import get_current_user
from app.core.database import supabase_admin

router = APIRouter()

_COLS = "id, word, meaning, example, word_type, ease_factor, source_lang"


def _learning_lang(user_id: str) -> str:
    p = supabase_admin.table("profiles").select("learning_lang").eq("id", user_id).single().execute().data or {}
    return p.get("learning_lang") or "en"


def _weak_words(user_id: str, limit: int = 20) -> list[dict]:
    lang = _learning_lang(user_id)
    limit = max(1, min(limit, 60))
    rows = (
        supabase_admin.table("words")
        .select(_COLS)
        .eq("user_id", user_id)
        .eq("source_lang", lang)
        .not_.is_("last_reviewed_at", "null")
        .order("ease_factor", desc=False)
        .limit(limit)
        .execute()
        .data
    ) or []
    if len(rows) < 4:  # yeni kullanıcı: henüz tekrar yoksa en yeni kelimelerden doldur
        rows = (
            supabase_admin.table("words")
            .select(_COLS)
            .eq("user_id", user_id)
            .eq("source_lang", lang)
            .order("created_at", desc=True)
            .limit(limit)
            .execute()
            .data
        ) or []
    return rows


def _norm(s: str) -> str:
    return re.sub(r"[^\w\s]", "", (s or "").lower(), flags=re.UNICODE).strip()


def _meaning_parts(meaning: str) -> list[str]:
    return [p for p in (_norm(x) for x in re.split(r"[,;/]", meaning or "")) if p]


def _pub(w: dict) -> dict:
    return {"id": w["id"], "word": w["word"], "meaning": w["meaning"], "example": w.get("example")}


# ------------------------------------------------------------ 1. Lexo'ya Öğret


@router.get("/teach-lexo/next")
async def teach_lexo_next(exclude: str | None = Query(None), current_user=Depends(get_current_user)):
    words = [w for w in _weak_words(current_user.id, 15) if w["id"] != exclude]
    if not words:
        return {"available": False}
    w = random.choice(words[:8])
    return {"available": True, "word_id": w["id"], "word": w["word"], "word_type": w.get("word_type")}


class TeachCheck(BaseModel):
    word_id: str
    answer: str = Field(min_length=1, max_length=200)


@router.post("/teach-lexo/check")
async def teach_lexo_check(body: TeachCheck, current_user=Depends(get_current_user)):
    row = (
        supabase_admin.table("words").select(_COLS).eq("id", body.word_id).eq("user_id", current_user.id).execute().data
    )
    if not row:
        raise HTTPException(status_code=404, detail="Kelime bulunamadı.")
    w = row[0]
    ans = _norm(body.answer)
    best = 0.0
    for p in _meaning_parts(w["meaning"]):
        if ans and (ans == p or (len(ans) >= 3 and (ans in p or p in ans))):
            best = 1.0
            break
        best = max(best, SequenceMatcher(None, ans, p).ratio())
    verdict = "great" if best >= 0.75 else "close" if best >= 0.5 else "miss"
    return {"verdict": verdict, "score": round(best, 2), "word": w["word"], "meaning": w["meaning"], "example": w.get("example")}


# ------------------------------------------------------ 2. Karıştırma Haritası


@router.get("/confusion-map")
async def confusion_map(current_user=Depends(get_current_user)):
    words = _weak_words(current_user.id, 30)
    nodes = [{"id": w["id"], "word": w["word"], "meaning": w["meaning"]} for w in words]
    edges: list[dict] = []
    for i in range(len(words)):
        for j in range(i + 1, len(words)):
            a, b = words[i], words[j]
            spell = SequenceMatcher(None, _norm(a["word"]), _norm(b["word"])).ratio()
            shared = set(_meaning_parts(a["meaning"])) & set(_meaning_parts(b["meaning"]))
            if spell >= 0.62 or shared:
                edges.append({
                    "a": a["id"], "b": b["id"],
                    "kind": "meaning" if shared else "spelling",
                    "strength": round(0.9 if shared else spell, 2),
                })
    edges.sort(key=lambda e: -e["strength"])
    edges = edges[:40]
    linked = {e["a"] for e in edges} | {e["b"] for e in edges}
    return {"nodes": [n for n in nodes if n["id"] in linked], "edges": edges, "total_weak": len(nodes)}


# --------------------------------------------------------- 3. Hayalet Düello


@router.get("/ghost-duel/start")
async def ghost_duel_start(count: int = Query(8, ge=4, le=12), current_user=Depends(get_current_user)):
    pool = _weak_words(current_user.id, 40)
    if len(pool) < 4:
        return {"available": False, "need": 4}
    picked = random.sample(pool, min(count, len(pool)))
    ids = [w["id"] for w in picked]
    att = (
        supabase_admin.table("game_attempts")
        .select("word_id, is_correct, time_taken_ms, created_at")
        .in_("word_id", ids)
        .order("created_at", desc=True)
        .limit(400)
        .execute()
        .data
    ) or []
    last: dict[str, dict] = {}
    for a in att:
        last.setdefault(a["word_id"], a)
    rounds = []
    for w in picked:
        others = [x["meaning"] for x in pool if x["id"] != w["id"] and x["meaning"] != w["meaning"]]
        opts = random.sample(others, min(3, len(others))) + [w["meaning"]]
        random.shuffle(opts)
        g = last.get(w["id"])
        ghost = (
            {"correct": bool(g["is_correct"]), "time_ms": int(g.get("time_taken_ms") or 6000), "real": True}
            if g
            else {"correct": float(w.get("ease_factor") or 2.5) >= 2.5, "time_ms": 6000, "real": False}
        )
        rounds.append({"word_id": w["id"], "word": w["word"], "options": opts, "answer": w["meaning"], "ghost": ghost})
    return {"available": True, "rounds": rounds}


# --------------------------------------------------------- 4. Haftalık Radyo


@router.get("/weekly-radio")
async def weekly_radio(current_user=Depends(get_current_user)):
    lang = _learning_lang(current_user.id)
    words = _weak_words(current_user.id, 10)
    return {"available": len(words) > 0, "lang": lang, "items": [_pub(w) for w in words]}


# --------------------------------------------------------------- 5. Hata Kartı


@router.get("/mistake-card")
async def mistake_card(current_user=Depends(get_current_user)):
    uid = current_user.id
    lang = _learning_lang(uid)
    wrong_ids: list[str] = []
    sess = (
        supabase_admin.table("game_sessions").select("id").eq("user_id", uid)
        .order("started_at", desc=True).limit(15).execute().data
    ) or []
    if sess:
        att = (
            supabase_admin.table("game_attempts")
            .select("word_id")
            .in_("session_id", [s["id"] for s in sess])
            .eq("is_correct", False)
            .not_.is_("word_id", "null")
            .order("created_at", desc=True)
            .limit(30)
            .execute()
            .data
        ) or []
        wrong_ids = [a["word_id"] for a in att]
    word = None
    if wrong_ids:
        r = supabase_admin.table("words").select(_COLS).eq("id", wrong_ids[0]).eq("user_id", uid).execute().data
        word = r[0] if r else None
    if not word:
        weak = _weak_words(uid, 1)
        word = weak[0] if weak else None
    if not word:
        return {"available": False}
    return {
        "available": True, "lang": lang, "word": word["word"], "meaning": word["meaning"],
        "example": word.get("example"), "wrong_count": wrong_ids.count(word["id"]),
    }
