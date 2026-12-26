"""
backend/app/api/routes/teamlive.py

B6 "Takım Canlı" (26 Aralık 2026). Tablo: migration 169; kurallar: services/teamlive_game.py.
Hata kodları Bozuk Telefon ile aynıdır (istemci aynı çeviriyi kullanır).
"""


import logging
import random
import secrets
import uuid
from collections.abc import Callable
from datetime import UTC, datetime
from functools import lru_cache

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.api.routes.bluff import _CODE_ABC, _TZ, _profile
from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services import teamlive_game as tg
from app.services.block_service import is_blocked_either_way
from app.services.xp_service import award_xp

logger = logging.getLogger(__name__)
router = APIRouter()

# Ekrandaki seviye -> general_word_pool.cefr_level değerleri
_LEVELS = {"beginner": ["A1", "A2"], "intermediate": ["B1", "B2"], "advanced": ["C1"]}
XP_DAILY_GAMES = 5


class CreateBody(BaseModel):
    level: str = "beginner"
    bots: int = Field(default=0, ge=0, le=tg.MAX_BOTS)
    teams: int = Field(default=2, ge=2, le=4)
    teacher: bool = False


class JoinBody(BaseModel):
    code: str = Field(min_length=4, max_length=8)


class AnswerBody(BaseModel):
    qn: int
    choice: int = Field(ge=0, le=3)


@lru_cache(maxsize=48)
def _rows(learn: str, native: str, level: str) -> tuple:
    rows = (
        supabase_admin.table("general_word_pool").select("word, meaning").eq("source_lang", learn)
        .eq("target_lang", native).in_("cefr_level", _LEVELS[level]).eq("is_active", True).order("word").limit(1000).execute()
    ).data or []
    return tuple(rows)


def _deck(level: str, learn: str, native: str) -> list:
    """40 (kelime, anlam) çifti; anlamlar birbirinden farklı."""
    pairs: dict = {}
    for r in _rows(learn, native, level):
        word, meaning = (r.get("word") or "").strip(), (r.get("meaning") or "").strip()
        if word and meaning:
            pairs.setdefault(meaning, word)
    if len(pairs) < 4:
        _rows.cache_clear()
        raise HTTPException(status_code=422, detail="phone_no_sentence")
    return [[w, m] for m, w in random.sample(list(pairs.items()), min(40, len(pairs)))]


def _fetch(code: str) -> dict:
    rows = supabase_admin.table("teamlive_rooms").select("*").eq("code", code.upper()).limit(1).execute().data
    if not rows:
        raise HTTPException(status_code=404, detail="phone_not_found")
    return rows[0]


def _member(state: dict, user_id: str) -> dict | None:
    return next((p for p in state["players"] if p["user_id"] == user_id), None)


async def _finish(state: dict, room_id: str) -> None:
    """Oyun bitti: en az bir dokunuş yapan gerçek oyunculara XP (günde en çok XP_DAILY_GAMES oyun)."""
    start = datetime.now(_TZ).replace(hour=0, minute=0, second=0, microsecond=0).astimezone(UTC).isoformat()
    for p in state["players"]:
        if p["bot"] or p["left"] or not (p["right"] + p["wrong"]):
            continue
        try:
            used = (
                supabase_admin.table("xp_events").select("id", count="exact")
                .eq("user_id", p["user_id"]).eq("source_type", "game_teamlive").gte("created_at", start).execute().count or 0
            )
            if used < XP_DAILY_GAMES:
                won = state["winner"] == p["team"]
                await award_xp(user_id=p["user_id"], source_type="game_teamlive", amount=5 + min(10, p["right"]) + (10 if won else 0),
                               source_id=room_id, metadata={"right": p["right"], "won": won})
        except Exception:
            logger.exception("takım canlı XP verilemedi")


async def _update(code: str, user_id: str, action: Callable[[dict, dict, dict], None] | None = None) -> dict:
    """Odayı okur, süreyi işletir, eylemi uygular ve değiştiyse `version` kontrolüyle yazar."""
    for _ in range(10):
        row = _fetch(code)
        state = row["state"]
        me = _member(state, user_id)
        if me is None:
            raise HTTPException(status_code=403, detail="phone_not_member")
        before = repr(state)
        was_done = state["status"] == "done"
        now = datetime.now(UTC)
        tg.tick(state, now)
        if action:
            action(state, me, row)
            tg.tick(state, now)
        if repr(state) != before:
            saved = (
                supabase_admin.table("teamlive_rooms")
                .update({"state": state, "version": row["version"] + 1, "updated_at": now.isoformat()})
                .eq("id", row["id"]).eq("version", row["version"]).execute()
            ).data
            if not saved:
                continue
            if state["status"] == "done" and not was_done:
                await _finish(state, row["id"])
        out = tg.view(state, me, now)
        out["me"]["host"] = row["host_id"] == user_id
        return {"code": row["code"], **out}
    raise HTTPException(status_code=409, detail="phone_busy")


@router.post("/rooms")
async def create_room(body: CreateBody, current_user=Depends(get_current_user)):
    if body.level not in _LEVELS:
        raise HTTPException(status_code=422, detail="phone_bad_request")
    prof = _profile(current_user.id)
    native, learn = prof["native"], prof["learning"]
    if native == learn:
        native = "tr" if learn == "en" else "en"
    host = tg.new_player(uuid.uuid4().hex[:8], current_user.id, prof["name"])
    host["teacher"] = body.teacher
    state = {"status": "lobby", "level": body.level, "native": native, "learn": learn, "players": [host],
             "bots": body.bots, "team_count": body.teams, "teams": [], "deck": [], "winner": None, "deadline": None}
    code = "".join(secrets.choice(_CODE_ABC) for _ in range(6))
    supabase_admin.table("teamlive_rooms").insert({"code": code, "host_id": current_user.id, "state": state}).execute()
    return await _update(code, current_user.id)


@router.post("/join")
async def join_room(body: JoinBody, current_user=Depends(get_current_user)):
    code = body.code.strip().upper()
    prof = _profile(current_user.id)
    for _ in range(10):
        row = _fetch(code)
        state = row["state"]
        if _member(state, current_user.id):
            break
        if state["status"] == "done":
            raise HTTPException(status_code=409, detail="phone_finished")
        if is_blocked_either_way(row["host_id"], current_user.id):
            raise HTTPException(status_code=404, detail="phone_not_found")
        if state["status"] != "lobby":
            raise HTTPException(status_code=409, detail="phone_started")
        if len(tg.playing(state)) >= tg.MAX_PLAYERS:
            raise HTTPException(status_code=409, detail="phone_full")
        state["players"].append(
            tg.new_player(uuid.uuid4().hex[:8], current_user.id, prof["name"])
        )
        saved = (
            supabase_admin.table("teamlive_rooms").update({"state": state, "version": row["version"] + 1})
            .eq("id", row["id"]).eq("version", row["version"]).execute()
        ).data
        if saved:
            break
    else:
        raise HTTPException(status_code=409, detail="phone_busy")
    return await _update(code, current_user.id)


@router.get("/rooms/{code}")
async def get_room(code: str, current_user=Depends(get_current_user)):
    return await _update(code, current_user.id)


@router.post("/rooms/{code}/start")
async def start_room(code: str, current_user=Depends(get_current_user)):
    room = _fetch(code)
    deck: list = []
    if room["host_id"] == current_user.id and room["state"]["status"] == "lobby":
        deck = _deck(room["state"]["level"], room["state"]["learn"], room["state"]["native"])

    def act(state: dict, me: dict, row: dict) -> None:
        if row["host_id"] != current_user.id:
            raise HTTPException(status_code=403, detail="phone_host_only")
        if state["status"] != "lobby":
            return
        if len(tg.playing(state)) + state["bots"] < 2 or not tg.playing(state) or not deck:
            raise HTTPException(status_code=422, detail="phone_need_players")
        tg.start(state, deck, datetime.now(UTC))

    return await _update(code, current_user.id, act)


@router.post("/rooms/{code}/answer")
async def answer(code: str, body: AnswerBody, current_user=Depends(get_current_user)):
    return await _update(code, current_user.id, lambda s, me, row: tg.answer(s, me, body.qn, body.choice))


@router.post("/rooms/{code}/leave")
async def leave_room(code: str, current_user=Depends(get_current_user)):
    def act(state: dict, me: dict, row: dict) -> None:
        if state["status"] == "lobby" and row["host_id"] != current_user.id:
            state["players"] = [p for p in state["players"] if p["pid"] != me["pid"]]
        elif state["status"] != "done":
            tg.leave(state, me)

    try:
        await _update(code, current_user.id, act)
    except HTTPException as e:
        if e.status_code not in (403, 404):
            raise
    return {"ok": True}
