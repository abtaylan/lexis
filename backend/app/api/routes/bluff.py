"""
backend/app/api/routes/bluff.py

B1 "Kandır Beni" (26 Aralık 2026) — sahte tanım oyunu. Tablolar: migration 163; kurallar: services/bluff_game.py.
Oda koduyla 2-8 oyuncu; tek başına oynamak için 1-3 bot (bot sahteleri kelime havuzundaki başka anlamlardır).
İstemci GET /rooms/{code} ile yoklar; süre dolunca aşama okuma sırasında ilerler. Yazım çakışması `version` ile çözülür.
"""

import logging
import random
import secrets
import uuid
from collections.abc import Callable
from datetime import UTC, datetime
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services import bluff_game as bg
from app.services import game_sources
from app.services.block_service import is_blocked_either_way
from app.services.xp_service import award_xp

logger = logging.getLogger(__name__)
router = APIRouter()

_TZ = ZoneInfo("Europe/Istanbul")
_CODE_ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
_LEVELS = ("beginner", "intermediate", "advanced")
XP_DAILY_GAMES = 5


class CreateBody(BaseModel):
    rounds: int = Field(default=5, ge=3, le=10)
    level: str = "intermediate"
    style: str = "meaning"  # meaning: ana dilde anlam | definition: öğrenilen dilde tanım
    source: str = "system"
    bots: int = Field(default=0, ge=0, le=bg.MAX_BOTS)


class JoinBody(BaseModel):
    code: str = Field(min_length=4, max_length=8)


class FakeBody(BaseModel):
    text: str = Field(min_length=1, max_length=200)


class VoteBody(BaseModel):
    option_id: str = Field(max_length=4)


class ReportBody(BaseModel):
    option_id: str = Field(max_length=4)


def _profile(user_id: str) -> dict:
    rows = (
        supabase_admin.table("profiles").select("username, learning_lang, native_lang").eq("id", user_id).limit(1).execute()
    ).data
    p = rows[0] if rows else {}
    return {
        "name": (p.get("username") or "").strip()[:30] or "Misafir",
        "learning": p.get("learning_lang") or "en",
        "native": p.get("native_lang") or "tr",
    }


def _pool_rows(lang: str, native: str, level: str, style: str) -> list[dict]:
    column = "meaning" if style == "meaning" else "definition"

    def query(count: str | None = None):
        q = (
            supabase_admin.table("general_word_pool")
            .select(f"word, {column}", count=count)
            .eq("source_lang", lang)
            .eq("is_active", True)
            .eq("difficulty_level", level)
            .not_.is_(column, "null")
        )
        return q.eq("target_lang", native) if style == "meaning" else q

    total = query("exact").limit(1).execute().count or 0
    offset = random.randint(0, max(0, total - 200))
    rows = query().range(offset, offset + 199).execute().data or []
    return [{"word": r["word"], "answer": r[column]} for r in rows]


def _build_rounds(user_id: str, body: CreateBody, lang: str, native: str) -> list[dict]:
    if game_sources.is_custom(body.source):
        words = [{"word": w["word"], "answer": w["definition"]} for w in game_sources.load_words(user_id, body.source)]
    else:
        style = "meaning" if body.style == "meaning" and native != lang else "definition"
        words = _pool_rows(lang, native, body.level, style)
        if style == "meaning" and len(words) < 30:  # bu dil çifti için anlam yok: tanıma düş
            words = _pool_rows(lang, native, body.level, "definition")
    unique: dict[str, dict] = {}
    for w in words:
        if w["word"] and w["answer"]:
            unique.setdefault(bg.normalize(w["word"]), {"word": w["word"].strip(), "answer": w["answer"].strip()[:160]})
    words = list(unique.values())
    if len(words) < 4:
        raise HTTPException(status_code=422, detail="bluff_no_words")
    picks = random.sample(words, min(body.rounds, len(words)))
    rounds = []
    for p in picks:
        others = list({w["answer"] for w in words if not bg.too_close(w["answer"], p["answer"])})
        rounds.append({**p, "decoys": random.sample(others, min(bg.MAX_BOTS, len(others)))})
    return rounds


def _fetch(code: str) -> dict:
    rows = supabase_admin.table("bluff_rooms").select("*").eq("code", code.upper()).limit(1).execute().data
    if not rows:
        raise HTTPException(status_code=404, detail="bluff_not_found")
    return rows[0]


def _member(state: dict, user_id: str) -> dict | None:
    return next((p for p in state["players"] if p["user_id"] == user_id), None)


async def _award(state: dict, room_id: str) -> None:
    start = datetime.now(_TZ).replace(hour=0, minute=0, second=0, microsecond=0).astimezone(UTC).isoformat()
    for p in bg.active_humans(state):
        try:
            used = (
                supabase_admin.table("xp_events").select("id", count="exact")
                .eq("user_id", p["user_id"]).eq("source_type", "game_bluff").gte("created_at", start).execute().count or 0
            )
            if used < XP_DAILY_GAMES:
                await award_xp(user_id=p["user_id"], source_type="game_bluff", amount=min(40, 10 + 2 * p["score"]),
                               source_id=room_id, metadata={"score": p["score"], "fooled": p["fooled"]})
        except Exception:
            logger.exception("kandir beni XP verilemedi")


async def _update(code: str, user_id: str, action: Callable[[dict, dict, dict], None] | None = None) -> dict:
    """Odayı okur, süreyi işletir, eylemi uygular ve değiştiyse `version` kontrolüyle yazar."""
    for _ in range(6):
        row = _fetch(code)
        state = row["state"]
        me = _member(state, user_id)
        if me is None:
            raise HTTPException(status_code=403, detail="bluff_not_member")
        before = repr(state)
        was_done = state["status"] == "done"
        bg.tick(state)
        if action:
            action(state, me, row)
            bg.tick(state)
        if repr(state) != before:
            saved = (
                supabase_admin.table("bluff_rooms")
                .update({"state": state, "version": row["version"] + 1, "updated_at": datetime.now(UTC).isoformat()})
                .eq("id", row["id"]).eq("version", row["version"]).execute()
            ).data
            if not saved:
                continue  # biri bizden önce yazdı: baştan dene
            if state["status"] == "done" and not was_done:
                await _award(state, row["id"])
        return {"code": row["code"], **bg.view(state, me, row["host_id"] == user_id)}
    raise HTTPException(status_code=409, detail="bluff_busy")


@router.post("/rooms")
async def create_room(body: CreateBody, current_user=Depends(get_current_user)):
    if body.level not in _LEVELS:
        raise HTTPException(status_code=422, detail="bluff_bad_level")
    prof = _profile(current_user.id)
    rounds = _build_rounds(current_user.id, body, prof["learning"], prof["native"])
    players = [bg.new_player(uuid.uuid4().hex[:8], current_user.id, prof["name"])]
    players += [bg.new_player(f"bot{i}", None, bg.BOT_NAMES[i], bot=True) for i in range(body.bots)]
    state = {
        "status": "lobby", "lang": prof["learning"], "custom": game_sources.is_custom(body.source),
        "total": len(rounds), "rounds": rounds, "round": 0, "players": players,
        "fakes": {}, "votes": {}, "options": [], "deadline": None,
    }
    code = "".join(secrets.choice(_CODE_ABC) for _ in range(6))
    supabase_admin.table("bluff_rooms").insert({"code": code, "host_id": current_user.id, "state": state}).execute()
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
            raise HTTPException(status_code=409, detail="bluff_finished")
        if is_blocked_either_way(row["host_id"], current_user.id):
            raise HTTPException(status_code=404, detail="bluff_not_found")
        if me:
            me["left"] = False
        else:
            if state["status"] != "lobby":
                raise HTTPException(status_code=409, detail="bluff_started")
            if len(state["players"]) >= bg.MAX_PLAYERS:
                raise HTTPException(status_code=409, detail="bluff_full")
            if not state["custom"] and state["lang"] != prof["learning"]:
                raise HTTPException(status_code=409, detail="bluff_lang")
            state["players"].append(bg.new_player(uuid.uuid4().hex[:8], current_user.id, prof["name"]))
        saved = (
            supabase_admin.table("bluff_rooms").update({"state": state, "version": row["version"] + 1})
            .eq("id", row["id"]).eq("version", row["version"]).execute()
        ).data
        if saved:
            break
    else:
        raise HTTPException(status_code=409, detail="bluff_busy")
    return await _update(code, current_user.id)


@router.get("/rooms/{code}")
async def get_room(code: str, current_user=Depends(get_current_user)):
    return await _update(code, current_user.id)


@router.post("/rooms/{code}/start")
async def start_room(code: str, current_user=Depends(get_current_user)):
    def act(state: dict, me: dict, row: dict) -> None:
        if row["host_id"] != current_user.id:
            raise HTTPException(status_code=403, detail="bluff_host_only")
        if state["status"] != "lobby":
            return
        if len([p for p in state["players"] if not p["left"]]) < 2:
            raise HTTPException(status_code=422, detail="bluff_need_players")
        bg.start_round(state, 0, datetime.now(UTC))

    return await _update(code, current_user.id, act)


@router.post("/rooms/{code}/fake")
async def submit_fake(code: str, body: FakeBody, current_user=Depends(get_current_user)):
    text = bg.clean_fake(body.text)
    if text is None:
        raise HTTPException(status_code=422, detail="bluff_bad_text")

    def act(state: dict, me: dict, row: dict) -> None:
        if state["status"] != "write":
            raise HTTPException(status_code=409, detail="bluff_phase")
        if bg.too_close(text, state["rounds"][state["round"]]["answer"]):
            raise HTTPException(status_code=422, detail="bluff_too_close")
        state["fakes"][me["pid"]] = text

    return await _update(code, current_user.id, act)


@router.post("/rooms/{code}/vote")
async def vote(code: str, body: VoteBody, current_user=Depends(get_current_user)):
    def act(state: dict, me: dict, row: dict) -> None:
        if state["status"] != "vote":
            raise HTTPException(status_code=409, detail="bluff_phase")
        opt = next((o for o in state["options"] if o["id"] == body.option_id), None)
        if opt is None or me["pid"] in opt["authors"]:
            raise HTTPException(status_code=422, detail="bluff_bad_vote")
        state["votes"][me["pid"]] = body.option_id

    return await _update(code, current_user.id, act)


@router.post("/rooms/{code}/next")
async def next_round(code: str, current_user=Depends(get_current_user)):
    def act(state: dict, me: dict, row: dict) -> None:
        if row["host_id"] != current_user.id:
            raise HTTPException(status_code=403, detail="bluff_host_only")
        bg.advance(state, datetime.now(UTC))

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


@router.post("/rooms/{code}/report")
async def report(code: str, body: ReportBody, current_user=Depends(get_current_user)):
    row = _fetch(code)
    state = row["state"]
    me = _member(state, current_user.id)
    if me is None:
        raise HTTPException(status_code=403, detail="bluff_not_member")
    opt = next((o for o in state["options"] if o["id"] == body.option_id), None)
    if opt is None or me["pid"] in opt["authors"]:
        raise HTTPException(status_code=422, detail="bluff_bad_vote")
    authors = [p["user_id"] for p in state["players"] if p["pid"] in opt["authors"] and p["user_id"]]
    if authors:
        supabase_admin.table("bluff_reports").insert(
            [{"reporter_id": current_user.id, "reported_user_id": a, "room_id": row["id"], "content": opt["text"][:200]} for a in authors]
        ).execute()
    return {"ok": True}
