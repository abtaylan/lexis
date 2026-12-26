"""
backend/app/api/routes/arena.py

B3 "Kelime Arenası" (26 Aralık 2026). Tablo: migration 165; kurallar: services/arena_game.py.
Oda koduyla 2-8 oyuncu (ya da botlarla tek). İstemci GET /rooms/{code} ile yoklar; süre okuma sırasında işler.
"""

import logging
import random
import secrets
import uuid
from collections.abc import Callable
from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.api.routes.bluff import _CODE_ABC, _TZ, _pool_rows, _profile
from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services import arena_game as ag
from app.services import game_sources
from app.services.block_service import is_blocked_either_way
from app.services.xp_service import award_xp

logger = logging.getLogger(__name__)
router = APIRouter()

_LEVELS = ("beginner", "intermediate", "advanced")
XP_DAILY_GAMES = 5


class CreateBody(BaseModel):
    mode: str = "survival"
    level: str = "intermediate"
    source: str = "system"
    bots: int = Field(default=0, ge=0, le=ag.MAX_BOTS)


class JoinBody(BaseModel):
    code: str = Field(min_length=4, max_length=8)


class AnswerBody(BaseModel):
    round: int = Field(ge=0)
    option: int = Field(ge=0, le=3)


def _build_questions(user_id: str, body: CreateBody, lang: str, native: str) -> list[dict]:
    if game_sources.is_custom(body.source):
        words = [{"word": w["word"], "answer": w["definition"]} for w in game_sources.load_words(user_id, body.source)]
    else:
        style = "meaning" if native != lang else "definition"
        words = _pool_rows(lang, native, body.level, style)
        if style == "meaning" and len(words) < 30:
            words = _pool_rows(lang, native, body.level, "definition")
    seen: dict[str, str] = {}
    for w in words:
        word, meaning = (w["word"] or "").strip(), (w["answer"] or "").strip()[:100]
        if word and meaning:
            seen.setdefault(word, meaning)
    items = list(seen.items())
    meanings = list(dict.fromkeys(seen.values()))
    if len(items) < 4 or len(meanings) < 4:
        raise HTTPException(status_code=422, detail="arena_no_words")
    order: list[tuple[str, str]] = []
    while len(order) < ag.MAX_QUESTIONS:  # küçük set: kelimeler yeniden karılarak döner
        order += random.sample(items, len(items))
    questions = []
    for word, meaning in order[: ag.MAX_QUESTIONS]:
        options = random.sample([m for m in meanings if m != meaning], 3) + [meaning]
        random.shuffle(options)
        questions.append({"word": word, "options": options, "answer": options.index(meaning)})
    return questions


def _fetch(code: str) -> dict:
    rows = supabase_admin.table("arena_rooms").select("*").eq("code", code.upper()).limit(1).execute().data
    if not rows:
        raise HTTPException(status_code=404, detail="arena_not_found")
    return rows[0]


def _member(state: dict, user_id: str) -> dict | None:
    return next((p for p in state["players"] if p["user_id"] == user_id), None)


async def _award(state: dict, room_id: str) -> None:
    start = datetime.now(_TZ).replace(hour=0, minute=0, second=0, microsecond=0).astimezone(UTC).isoformat()
    winner = ag.ranking(state)[0]["pid"]
    for p in ag.active_humans(state):
        if not p["correct"]:
            continue
        try:
            used = (
                supabase_admin.table("xp_events").select("id", count="exact")
                .eq("user_id", p["user_id"]).eq("source_type", "game_arena").gte("created_at", start).execute().count or 0
            )
            if used < XP_DAILY_GAMES:
                amount = min(30, 5 + p["correct"]) + (10 if p["pid"] == winner else 0)
                await award_xp(user_id=p["user_id"], source_type="game_arena", amount=amount,
                               source_id=room_id, metadata={"correct": p["correct"], "won": p["pid"] == winner})
        except Exception:
            logger.exception("arena XP verilemedi")


async def _update(code: str, user_id: str, action: Callable[[dict, dict, dict], None] | None = None) -> dict:
    """Odayı okur, süreyi işletir, eylemi uygular ve değiştiyse `version` kontrolüyle yazar."""
    for _ in range(6):
        row = _fetch(code)
        state = row["state"]
        me = _member(state, user_id)
        if me is None:
            raise HTTPException(status_code=403, detail="arena_not_member")
        before = repr(state)
        was_done = state["status"] == "done"
        ag.tick(state)
        if action:
            action(state, me, row)
            ag.tick(state)
        if repr(state) != before:
            saved = (
                supabase_admin.table("arena_rooms")
                .update({"state": state, "version": row["version"] + 1, "updated_at": datetime.now(UTC).isoformat()})
                .eq("id", row["id"]).eq("version", row["version"]).execute()
            ).data
            if not saved:
                continue
            if state["status"] == "done" and not was_done:
                await _award(state, row["id"])
        out = ag.view(state, me)
        out["me"]["host"] = row["host_id"] == user_id
        return {"code": row["code"], **out}
    raise HTTPException(status_code=409, detail="arena_busy")


@router.post("/rooms")
async def create_room(body: CreateBody, current_user=Depends(get_current_user)):
    if body.level not in _LEVELS or body.mode not in ag.MODES:
        raise HTTPException(status_code=422, detail="arena_bad_request")
    prof = _profile(current_user.id)
    questions = _build_questions(current_user.id, body, prof["learning"], prof["native"])
    players = [ag.new_player(uuid.uuid4().hex[:8], current_user.id, prof["name"])]
    players += [ag.new_player(f"bot{i}", None, ag.BOT_NAMES[i], bot=True) for i in range(body.bots)]
    state = {
        "status": "lobby", "mode": body.mode, "lang": prof["learning"], "native": prof["native"],
        "custom": game_sources.is_custom(body.source), "questions": questions, "round": 0,
        "players": players, "answers": {}, "bots": {}, "last": {}, "deadline": None,
    }
    code = "".join(secrets.choice(_CODE_ABC) for _ in range(6))
    supabase_admin.table("arena_rooms").insert({"code": code, "host_id": current_user.id, "state": state}).execute()
    return await _update(code, current_user.id)


@router.post("/join")
async def join_room(body: JoinBody, current_user=Depends(get_current_user)):
    code = body.code.strip().upper()
    prof = _profile(current_user.id)
    for _ in range(6):
        row = _fetch(code)
        state = row["state"]
        me = _member(state, current_user.id)
        if me and not me["left"]:
            break
        if state["status"] == "done":
            raise HTTPException(status_code=409, detail="arena_finished")
        if is_blocked_either_way(row["host_id"], current_user.id):
            raise HTTPException(status_code=404, detail="arena_not_found")
        if me:
            me["left"] = False
        else:
            if state["status"] != "lobby":
                raise HTTPException(status_code=409, detail="arena_started")
            if len(state["players"]) >= ag.MAX_PLAYERS:
                raise HTTPException(status_code=409, detail="arena_full")
            # Sistem kelimelerinde anlamlar kurucunun ana dilindedir: iki dil de aynı olmalı.
            if not state["custom"] and (state["lang"], state["native"]) != (prof["learning"], prof["native"]):
                raise HTTPException(status_code=409, detail="arena_lang")
            state["players"].append(ag.new_player(uuid.uuid4().hex[:8], current_user.id, prof["name"]))
        saved = (
            supabase_admin.table("arena_rooms").update({"state": state, "version": row["version"] + 1})
            .eq("id", row["id"]).eq("version", row["version"]).execute()
        ).data
        if saved:
            break
    else:
        raise HTTPException(status_code=409, detail="arena_busy")
    return await _update(code, current_user.id)


@router.get("/rooms/{code}")
async def get_room(code: str, current_user=Depends(get_current_user)):
    return await _update(code, current_user.id)


@router.post("/rooms/{code}/start")
async def start_room(code: str, current_user=Depends(get_current_user)):
    def act(state: dict, me: dict, row: dict) -> None:
        if row["host_id"] != current_user.id:
            raise HTTPException(status_code=403, detail="arena_host_only")
        if state["status"] != "lobby":
            return
        if len([p for p in state["players"] if not p["left"]]) < 2:
            raise HTTPException(status_code=422, detail="arena_need_players")
        ag.start_question(state, 0, datetime.now(UTC))

    return await _update(code, current_user.id, act)


@router.post("/rooms/{code}/answer")
async def submit_answer(code: str, body: AnswerBody, current_user=Depends(get_current_user)):
    def act(state: dict, me: dict, row: dict) -> None:
        # Geç kalan / elenmiş / tekrar cevap sessizce yok sayılır; istemci güncel hâli görür.
        if state["status"] != "question" or state["round"] != body.round or me["pid"] in state["answers"]:
            return
        if me not in ag.alive(state):
            return
        ag.answer(state, me["pid"], body.option, datetime.now(UTC))

    return await _update(code, current_user.id, act)


@router.post("/rooms/{code}/leave")
async def leave_room(code: str, current_user=Depends(get_current_user)):
    def act(state: dict, me: dict, row: dict) -> None:
        if state["status"] == "lobby" and row["host_id"] != current_user.id:
            state["players"] = [p for p in state["players"] if p["pid"] != me["pid"]]
        elif state["status"] != "done":
            me["left"] = True

    try:
        await _update(code, current_user.id, act)
    except HTTPException as e:
        if e.status_code not in (403, 404):
            raise
    return {"ok": True}
