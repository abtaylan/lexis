"""
backend/app/api/routes/phone.py

B4 "Bozuk Telefon" (26 Aralık 2026). Tablo: migration 167; kurallar: services/phone_game.py.
Cümleler ve doğru çevirileri game_grammar_sentence_translations tablosundan gelir.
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
from app.services import phone_game as pg
from app.services.block_service import is_blocked_either_way
from app.services.xp_service import award_xp

logger = logging.getLogger(__name__)
router = APIRouter()

# Ekrandaki seviye -> game_grammar_sentences.level değerleri
_LEVELS = {"beginner": ["a1", "a2"], "intermediate": ["b1", "b2"], "advanced": ["c1"]}
XP_DAILY_GAMES = 5


class CreateBody(BaseModel):
    level: str = "beginner"
    bots: int = Field(default=0, ge=0, le=pg.MAX_BOTS)


class JoinBody(BaseModel):
    code: str = Field(min_length=4, max_length=8)


class TextBody(BaseModel):
    step: int = Field(ge=0)
    text: str = Field(min_length=1, max_length=200)


@lru_cache(maxsize=3)
def _sentence_ids(level: str) -> tuple:
    ids: list = []
    while True:
        page = (
            supabase_admin.table("game_grammar_sentences").select("id").in_("level", _LEVELS[level])
            .order("id").range(len(ids), len(ids) + 999).execute()
        ).data or []
        ids += [r["id"] for r in page]
        if len(page) < 1000:
            return tuple(ids)


def _sentence(level: str, a: str, b: str) -> dict:
    """{a: cümle, b: cümle}; iki dilde de karşılığı olan rastgele bir cümle."""
    ids = _sentence_ids(level)
    if not ids:
        _sentence_ids.cache_clear()
        raise HTTPException(status_code=422, detail="phone_no_sentence")
    picked = random.sample(ids, min(20, len(ids)))
    rows = (
        supabase_admin.table("game_grammar_sentence_translations").select("sentence_id, lang, sentence")
        .in_("sentence_id", picked).in_("lang", [a, b]).execute()
    ).data or []
    by_id: dict = {}
    for r in rows:
        if (r.get("sentence") or "").strip():
            by_id.setdefault(r["sentence_id"], {})[r["lang"]] = r["sentence"].strip()
    both = [v for v in by_id.values() if a in v and b in v]
    if not both:
        raise HTTPException(status_code=422, detail="phone_no_sentence")
    return random.choice(both)


def _fetch(code: str) -> dict:
    rows = supabase_admin.table("phone_rooms").select("*").eq("code", code.upper()).limit(1).execute().data
    if not rows:
        raise HTTPException(status_code=404, detail="phone_not_found")
    return rows[0]


def _member(state: dict, user_id: str) -> dict | None:
    return next((p for p in state["players"] if p["user_id"] == user_id), None)


async def _finish(state: dict, room_id: str) -> None:
    """Zincir bitti: en az bir cümle yazan gerçek oyunculara XP (günde en çok XP_DAILY_GAMES oyun)."""
    res = pg.results(state)
    start = datetime.now(_TZ).replace(hour=0, minute=0, second=0, microsecond=0).astimezone(UTC).isoformat()
    for p in state["players"]:
        wrote = any(h["pid"] == p["pid"] and not h["skipped"] for h in state["hops"])
        if p["bot"] or p["left"] or not wrote:
            continue
        try:
            used = (
                supabase_admin.table("xp_events").select("id", count="exact")
                .eq("user_id", p["user_id"]).eq("source_type", "game_phone").gte("created_at", start).execute().count or 0
            )
            if used < XP_DAILY_GAMES:
                won = res["keeper"] == p["pid"]
                amount = 5 + round(res["scores"].get(p["pid"], 0) / 10) + (10 if won else 0)
                await award_xp(user_id=p["user_id"], source_type="game_phone", amount=amount,
                               source_id=room_id, metadata={"score": res["scores"].get(p["pid"], 0), "won": won})
        except Exception:
            logger.exception("bozuk telefon XP verilemedi")


async def _update(code: str, user_id: str, action: Callable[[dict, dict, dict], None] | None = None) -> dict:
    """Odayı okur, süreyi işletir, eylemi uygular ve değiştiyse `version` kontrolüyle yazar."""
    for _ in range(6):
        row = _fetch(code)
        state = row["state"]
        me = _member(state, user_id)
        if me is None:
            raise HTTPException(status_code=403, detail="phone_not_member")
        before = repr(state)
        was_done = state["status"] == "done"
        now = datetime.now(UTC)
        pg.tick(state, now)
        if action:
            action(state, me, row)
            pg.tick(state, now)
        if repr(state) != before:
            saved = (
                supabase_admin.table("phone_rooms")
                .update({"state": state, "version": row["version"] + 1, "updated_at": now.isoformat()})
                .eq("id", row["id"]).eq("version", row["version"]).execute()
            ).data
            if not saved:
                continue
            if state["status"] == "done" and not was_done:
                await _finish(state, row["id"])
        out = pg.view(state, me, now)
        out["me"]["host"] = row["host_id"] == user_id
        return {"code": row["code"], **out}
    raise HTTPException(status_code=409, detail="phone_busy")


@router.post("/rooms")
async def create_room(body: CreateBody, current_user=Depends(get_current_user)):
    if body.level not in _LEVELS:
        raise HTTPException(status_code=422, detail="phone_bad_request")
    prof = _profile(current_user.id)
    a, b = prof["native"], prof["learning"]
    if a == b:
        a = "tr" if b == "en" else "en"
    players = [pg.new_player(uuid.uuid4().hex[:8], current_user.id, prof["name"])]
    players += [pg.new_player(f"bot{i}", None, "Lexo" if i == 0 else f"Lexo {i + 1}", bot=True) for i in range(body.bots)]
    state = {"status": "lobby", "level": body.level, "a": a, "b": b, "players": players, "refs": {},
             "hops": [], "order": [], "total": 0, "turn": None, "deadline": None}
    code = "".join(secrets.choice(_CODE_ABC) for _ in range(6))
    supabase_admin.table("phone_rooms").insert({"code": code, "host_id": current_user.id, "state": state}).execute()
    return await _update(code, current_user.id)


@router.post("/join")
async def join_room(body: JoinBody, current_user=Depends(get_current_user)):
    code = body.code.strip().upper()
    prof = _profile(current_user.id)
    for _ in range(6):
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
        if len(state["players"]) >= pg.MAX_PLAYERS:
            raise HTTPException(status_code=409, detail="phone_full")
        state["players"].append(
            pg.new_player(uuid.uuid4().hex[:8], current_user.id, prof["name"])
        )
        saved = (
            supabase_admin.table("phone_rooms").update({"state": state, "version": row["version"] + 1})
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
    refs: dict = {}
    if room["host_id"] == current_user.id and room["state"]["status"] == "lobby" and len(room["state"]["players"]) >= 2:
        refs = _sentence(room["state"]["level"], room["state"]["a"], room["state"]["b"])

    def act(state: dict, me: dict, row: dict) -> None:
        if row["host_id"] != current_user.id:
            raise HTTPException(status_code=403, detail="phone_host_only")
        if state["status"] != "lobby":
            return
        if len(state["players"]) < 2 or not refs:
            raise HTTPException(status_code=422, detail="phone_need_players")
        pg.start(state, refs, datetime.now(UTC))

    return await _update(code, current_user.id, act)


@router.post("/rooms/{code}/send")
async def send_text(code: str, body: TextBody, current_user=Depends(get_current_user)):
    def act(state: dict, me: dict, row: dict) -> None:
        # Sırası geçmiş ya da tekrar gönderilmiş metin sessizce yok sayılır.
        if state["status"] == "turn" and state["turn"] == me["pid"] and len(state["hops"]) == body.step:
            pg.add_hop(state, body.text, datetime.now(UTC))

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
