"""
backend/app/api/routes/shop.py

E2 "Lexo'nun Dükkânı" (26 Aralık 2026). Tablo: migration 172; kurallar: services/shop_game.py.
Gün sonu XP'sini istemci /cartoon/game/complete ile (oyun "shop") ister.
"""

import random
from collections.abc import Callable
from datetime import UTC, date, datetime
from functools import lru_cache

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.api.routes.bluff import _TZ, _profile
from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services import shop_game as sg

router = APIRouter()


class AnswerBody(BaseModel):
    n: int
    choice: int = Field(ge=0, le=3)


class BuyBody(BaseModel):
    item: str = Field(max_length=20)


@lru_cache(maxsize=48)
def _pool(learn: str, native: str, cefr: str) -> tuple:
    rows = (
        supabase_admin.table("general_word_pool").select("word, meaning").eq("source_lang", learn)
        .eq("target_lang", native).eq("cefr_level", cefr).eq("is_active", True).order("word").limit(1000).execute()
    ).data or []
    pairs: dict = {}
    for r in rows:
        word, meaning = (r.get("word") or "").strip(), (r.get("meaning") or "").strip()
        if word and meaning:
            pairs.setdefault(meaning, word)
    return tuple((w, m) for m, w in pairs.items())


def _row(user_id: str, learn: str) -> dict | None:
    rows = (
        supabase_admin.table("shop_states").select("state, version").eq("user_id", user_id)
        .eq("learn", learn).limit(1).execute()
    ).data
    return rows[0] if rows else None


def _update(user_id: str, action: Callable[[dict, date], bool] | None = None) -> dict:
    """Dükkânı okur (yoksa açar), eylemi uygular, sıradaki müşteriyi hazırlar, `version` kontrolüyle yazar."""
    prof = _profile(user_id)
    native, learn = prof["native"], prof["learning"]
    if native == learn:
        native = "tr" if learn == "en" else "en"
    for _ in range(10):
        row = _row(user_id, learn)
        state = row["state"] if row else sg.new_state()
        before = repr(state)
        today = datetime.now(_TZ).date()
        sg.new_day(state, today)
        extra = bool(action(state, today)) if action else False
        pool = _pool(learn, native, sg.cefr(state))
        if len(pool) < sg.MIN_SHELF:
            _pool.cache_clear()
            raise HTTPException(status_code=422, detail="shop_no_words")
        sg.next_customer(state, list(pool), random.Random())
        if row is None:
            supabase_admin.table("shop_states").upsert(
                {"user_id": user_id, "learn": learn, "state": state}, on_conflict="user_id,learn"
            ).execute()
        elif repr(state) != before:
            saved = (
                supabase_admin.table("shop_states")
                .update({"state": state, "version": row["version"] + 1, "updated_at": datetime.now(UTC).isoformat()})
                .eq("user_id", user_id).eq("learn", learn).eq("version", row["version"]).execute()
            ).data
            if not saved:
                continue
        return {"learn": learn, "finished": extra, **sg.view(state, today)}
    raise HTTPException(status_code=409, detail="shop_busy")


@router.get("")
async def get_shop(current_user=Depends(get_current_user)):
    return _update(current_user.id)


@router.post("/answer")
async def answer(body: AnswerBody, current_user=Depends(get_current_user)):
    return _update(current_user.id, lambda s, today: sg.answer(s, body.n, body.choice, today))


@router.post("/buy")
async def buy(body: BuyBody, current_user=Depends(get_current_user)):
    def act(state: dict, today: date) -> bool:
        sg.buy(state, body.item)
        return False

    return _update(current_user.id, act)
