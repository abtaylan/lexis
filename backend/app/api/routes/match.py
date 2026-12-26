"""
backend/app/api/routes/match.py

C1 "Eşleştirme Çılgınlığı" (26 Aralık 2026). Tablo: migration 164; puan: services/match_game.py.
Haftalık tablo yalnız "system" kaynağını sayar (kendi setiyle oynanan tur kolaylaştırılabilir); hafta Pazartesi (İstanbul) başlar.
XP xp_events'e yazıldığı için lige de sayılır.
"""

import logging
import random
from datetime import UTC, datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.api.routes.bluff import _pool_rows
from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services import game_sources
from app.services import match_game as mg
from app.services.xp_service import award_xp

logger = logging.getLogger(__name__)
router = APIRouter()

_TZ = ZoneInfo("Europe/Istanbul")
XP_DAILY_RUNS = 5
MIN_PAIRS = 6


class StartBody(BaseModel):
    source: str = "system"
    level: str = "intermediate"


class FinishBody(BaseModel):
    events: str = Field(default="", max_length=600)


def _profile_langs(user_id: str) -> tuple[str, str]:
    rows = supabase_admin.table("profiles").select("learning_lang, native_lang").eq("id", user_id).limit(1).execute().data
    p = rows[0] if rows else {}
    return p.get("learning_lang") or "en", p.get("native_lang") or "tr"


def _day_start() -> str:
    return datetime.now(_TZ).replace(hour=0, minute=0, second=0, microsecond=0).astimezone(UTC).isoformat()


def _week_start() -> datetime:
    today = datetime.now(_TZ).replace(hour=0, minute=0, second=0, microsecond=0)
    return (today - timedelta(days=today.weekday())).astimezone(UTC)


def _deck(user_id: str, source: str, level: str, lang: str, native: str) -> list[dict]:
    if game_sources.is_custom(source):
        words = [{"word": w["word"], "answer": w["definition"]} for w in game_sources.load_words(user_id, source)]
    else:
        style = "meaning" if native != lang else "definition"
        words = _pool_rows(lang, native, level, style)
        if style == "meaning" and len(words) < 30:
            words = _pool_rows(lang, native, level, "definition")
    seen_w: set[str] = set()
    seen_a: set[str] = set()
    out = []
    for w in words:
        word, answer = (w["word"] or "").strip(), (w["answer"] or "").strip()[:90]
        if not word or not answer or word.lower() in seen_w or answer.lower() in seen_a:
            continue
        seen_w.add(word.lower())
        seen_a.add(answer.lower())
        out.append({"word": word, "meaning": answer})
    random.shuffle(out)
    return [{"id": i, **p} for i, p in enumerate(out[: mg.DECK_SIZE])]


def _leaderboard(user_id: str, lang: str) -> dict:
    start = _week_start()
    rows = (
        supabase_admin.table("match_runs").select("user_id, score")
        .eq("lang", lang).eq("source", "system").eq("status", "finished").gt("score", 0)
        .gte("started_at", start.isoformat()).order("score", desc=True).limit(1000).execute().data
    ) or []
    best: dict[str, int] = {}
    for r in rows:
        best.setdefault(r["user_id"], r["score"])  # skora göre sıralı: ilk görülen en iyisi
    ranked = list(best.items())
    top = ranked[:20]
    names = {}
    if top:
        for p in supabase_admin.table("profiles").select("id, username").in_("id", [u for u, _ in top]).execute().data or []:
            names[p["id"]] = (p.get("username") or "").strip()[:30]
    me = next(({"rank": i + 1, "score": s} for i, (u, s) in enumerate(ranked) if u == user_id), None)
    return {
        "week_start": start.astimezone(_TZ).date().isoformat(),
        "entries": [{"rank": i + 1, "name": names.get(u) or "Misafir", "score": s, "me": u == user_id} for i, (u, s) in enumerate(top)],
        "me": me,
    }


@router.post("/start")
async def start(body: StartBody, current_user=Depends(get_current_user)):
    user_id = current_user.id
    if body.level not in mg.LEVEL_MULT:
        raise HTTPException(status_code=422, detail="match_bad_level")
    lang, native = _profile_langs(user_id)
    deck = _deck(user_id, body.source, body.level, lang, native)
    if len(deck) < MIN_PAIRS:
        raise HTTPException(status_code=422, detail="match_no_words")
    run = supabase_admin.table("match_runs").insert(
        {"user_id": user_id, "lang": lang, "source": body.source[:48], "level": body.level, "deck_size": len(deck)}
    ).execute().data[0]
    # Özel kaynakta seviye seçilmez; çarpan 1.0 olsun diye "beginner" gibi puanlanır.
    mult = 1.0 if game_sources.is_custom(body.source) else mg.LEVEL_MULT[body.level]
    return {"run_id": run["id"], "duration": mg.DURATION_SECS, "multiplier": mult, "lang": lang, "pairs": deck}


@router.post("/{run_id}/finish")
async def finish(run_id: str, body: FinishBody, current_user=Depends(get_current_user)):
    user_id = current_user.id
    rows = supabase_admin.table("match_runs").select("*").eq("id", run_id).eq("user_id", user_id).limit(1).execute().data
    if not rows:
        raise HTTPException(status_code=404, detail="match_not_found")
    run = rows[0]
    if run["status"] != "active":
        raise HTTPException(status_code=409, detail="match_finished")
    elapsed = (datetime.now(UTC) - datetime.fromisoformat(run["started_at"])).total_seconds()
    if not mg.plausible(body.events, run["deck_size"], elapsed):
        raise HTTPException(status_code=422, detail="match_rejected")
    level = "beginner" if game_sources.is_custom(run["source"]) else run["level"]
    result = mg.score_events(body.events, level)
    xp = 0
    if result["correct"] >= 4 and elapsed >= 20:
        used = (
            supabase_admin.table("match_runs").select("id", count="exact")
            .eq("user_id", user_id).eq("status", "finished").gt("xp", 0).gte("started_at", _day_start()).execute().count or 0
        )
        if used < XP_DAILY_RUNS:
            xp = min(30, result["correct"] // 2)
    # status koşulu: aynı tur iki kez gönderilirse yalnız biri yazar.
    saved = (
        supabase_admin.table("match_runs")
        .update({"status": "finished", "score": result["score"], "correct": result["correct"], "wrong": result["wrong"],
                 "xp": xp, "finished_at": datetime.now(UTC).isoformat()})
        .eq("id", run_id).eq("status", "active").execute().data
    )
    if not saved:
        raise HTTPException(status_code=409, detail="match_finished")
    if xp:
        try:
            await award_xp(user_id=user_id, source_type="game_match", amount=xp, source_id=run_id,
                           metadata={"score": result["score"], "correct": result["correct"]})
        except Exception:
            logger.exception("eslestirme XP verilemedi")
    return {**result, "xp": xp, "leaderboard": _leaderboard(user_id, run["lang"])}


@router.get("/leaderboard")
async def leaderboard(current_user=Depends(get_current_user)):
    lang, _ = _profile_langs(current_user.id)
    return _leaderboard(current_user.id, lang)
