"""
backend/app/api/routes/babel.py

B2 "Babil Düellosu" (26 Aralık 2026). Tablo: migration 166; kurallar: services/babel_game.py.
Kavramlar sistem kelime havuzunun İngilizce başlıklarıdır; her dilin karşılığı oradan okunur.
"""

import logging
import random
import secrets
import uuid
from collections.abc import Callable
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.api.routes.bluff import _CODE_ABC, _TZ, _profile
from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services import babel_game as bg
from app.services import which_lang
from app.services.block_service import is_blocked_either_way
from app.services.xp_service import award_xp

logger = logging.getLogger(__name__)
router = APIRouter()

_LEVELS = ("beginner", "intermediate", "advanced")
XP_DAILY_GAMES = 5


class CreateBody(BaseModel):
    level: str = "intermediate"
    bot: bool = False


class JoinBody(BaseModel):
    code: str = Field(min_length=4, max_length=8)


class AnswerBody(BaseModel):
    round: int = Field(ge=0)
    text: str = Field(min_length=1, max_length=60)


def _pool():
    return supabase_admin.table("general_word_pool")


def _candidates(level: str) -> list[str]:
    def query(count: str | None = None):
        return (
            _pool().select("word", count=count).eq("source_lang", "en").eq("target_lang", "tr")
            .eq("is_active", True).eq("difficulty_level", level)
        )

    total = query("exact").limit(1).execute().count or 0
    offset = random.randint(0, max(0, total - 200))
    words = list({r["word"] for r in query().order("word").range(offset, offset + 199).execute().data or []})
    return random.sample(words, min(40, len(words)))


def _build_questions(level: str, langs: set[str]) -> list[dict]:
    """İstenen dillerin hepsinde karşılığı olan ROUNDS kavram. shown: gösterim, ok: kabul edilenler."""
    words = _candidates(level)
    others = sorted(langs - {"en"})
    found: dict[str, dict[str, list[str]]] = {w: {"en": [w]} for w in words}
    if words and others:
        rows = (
            _pool().select("word, target_lang, meaning").eq("source_lang", "en").eq("is_active", True)
            .in_("target_lang", others).in_("word", words).limit(1000).execute()
        ).data or []
        for r in rows:
            if r["word"] in found and (r.get("meaning") or "").strip():
                found[r["word"]].setdefault(r["target_lang"], []).append(r["meaning"])
    picked = [w for w in words if all(bg.display((found[w].get(x) or [""])[0]) for x in langs)][: bg.ROUNDS]
    if len(picked) < bg.ROUNDS:
        raise HTTPException(status_code=422, detail="babel_no_words")
    # Eş anlamlılar: aynı İngilizce karşılığı veren başka kelimeler de kabul edilir.
    for lang in others:
        rows = (
            _pool().select("word, meaning").eq("source_lang", lang).eq("target_lang", "en").eq("is_active", True)
            .in_("meaning", picked + [f"to {w}" for w in picked]).limit(200).execute()
        ).data or []
        for r in rows:
            w = r["meaning"].removeprefix("to ")
            if w in picked:
                found[w][lang].append(r["word"])
    return [
        {"shown": {x: bg.display(found[w][x][0]) for x in langs},
         "ok": {x: bg.accepted(found[w][x], x) for x in langs}}
        for w in picked
    ]


def _fetch(code: str) -> dict:
    rows = supabase_admin.table("babel_rooms").select("*").eq("code", code.upper()).limit(1).execute().data
    if not rows:
        raise HTTPException(status_code=404, detail="babel_not_found")
    return rows[0]


def _member(state: dict, user_id: str) -> dict | None:
    return next((p for p in state["players"] if p["user_id"] == user_id), None)


async def _finish(state: dict, room_id: str) -> None:
    """Maç bitti: lig sonucu (yalnız iki gerçek oyuncu, en az 3 soru) ve XP."""
    win = bg.winner(state)
    humans = [p for p in state["players"] if not p["bot"]]
    if win and len(humans) == 2 and state.get("round", 0) + 1 >= bg.MIN_LEAGUE_ROUNDS:
        w = next(p for p in humans if p["pid"] == win)
        loser = next(p for p in humans if p["pid"] != win)
        supabase_admin.table("babel_rooms").update(
            {"winner_lang": w["lang"], "loser_lang": loser["lang"], "finished_at": datetime.now(UTC).isoformat()}
        ).eq("id", room_id).execute()
    start = datetime.now(_TZ).replace(hour=0, minute=0, second=0, microsecond=0).astimezone(UTC).isoformat()
    for p in humans:
        if not p["correct"] or p["left"]:
            continue
        try:
            used = (
                supabase_admin.table("xp_events").select("id", count="exact")
                .eq("user_id", p["user_id"]).eq("source_type", "game_babel").gte("created_at", start).execute().count or 0
            )
            if used < XP_DAILY_GAMES:
                amount = min(30, 5 + 2 * p["correct"]) + (10 if p["pid"] == win else 0)
                await award_xp(user_id=p["user_id"], source_type="game_babel", amount=amount,
                               source_id=room_id, metadata={"correct": p["correct"], "won": p["pid"] == win})
        except Exception:
            logger.exception("babil XP verilemedi")


async def _update(code: str, user_id: str, action: Callable[[dict, dict, dict], None] | None = None) -> dict:
    """Odayı okur, süreyi işletir, eylemi uygular ve değiştiyse `version` kontrolüyle yazar."""
    for _ in range(6):
        row = _fetch(code)
        state = row["state"]
        me = _member(state, user_id)
        if me is None:
            raise HTTPException(status_code=403, detail="babel_not_member")
        before = repr(state)
        was_done = state["status"] == "done"
        now = datetime.now(UTC)
        bg.tick(state, now)
        if action:
            action(state, me, row)
            bg.tick(state, now)
        if repr(state) != before:
            saved = (
                supabase_admin.table("babel_rooms")
                .update({"state": state, "version": row["version"] + 1, "updated_at": now.isoformat()})
                .eq("id", row["id"]).eq("version", row["version"]).execute()
            ).data
            if not saved:
                continue
            if state["status"] == "done" and not was_done:
                await _finish(state, row["id"])
        out = bg.view(state, me, now)
        out["me"]["host"] = row["host_id"] == user_id
        return {"code": row["code"], **out}
    raise HTTPException(status_code=409, detail="babel_busy")


@router.post("/rooms")
async def create_room(body: CreateBody, current_user=Depends(get_current_user)):
    if body.level not in _LEVELS:
        raise HTTPException(status_code=422, detail="babel_bad_request")
    prof = _profile(current_user.id)
    players = [bg.new_player(uuid.uuid4().hex[:8], current_user.id, prof["name"], prof["learning"], prof["native"])]
    if body.bot:
        lang = random.choice([x for x in which_lang.LANGS if x not in (prof["learning"], prof["native"])])
        players.append(bg.new_player("bot", None, bg.BOT_NAME, lang, prof["native"], bot=True))
    state = {"status": "lobby", "level": body.level, "players": players, "questions": [], "round": 0,
             "solved": [], "deadline": None, "bot_at": None}
    code = "".join(secrets.choice(_CODE_ABC) for _ in range(6))
    supabase_admin.table("babel_rooms").insert({"code": code, "host_id": current_user.id, "state": state}).execute()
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
            raise HTTPException(status_code=409, detail="babel_finished")
        if is_blocked_either_way(row["host_id"], current_user.id):
            raise HTTPException(status_code=404, detail="babel_not_found")
        if state["status"] != "lobby":
            raise HTTPException(status_code=409, detail="babel_started")
        if len(state["players"]) >= 2:
            raise HTTPException(status_code=409, detail="babel_full")
        state["players"].append(
            bg.new_player(uuid.uuid4().hex[:8], current_user.id, prof["name"], prof["learning"], prof["native"])
        )
        saved = (
            supabase_admin.table("babel_rooms").update({"state": state, "version": row["version"] + 1})
            .eq("id", row["id"]).eq("version", row["version"]).execute()
        ).data
        if saved:
            break
    else:
        raise HTTPException(status_code=409, detail="babel_busy")
    return await _update(code, current_user.id)


@router.get("/rooms/{code}")
async def get_room(code: str, current_user=Depends(get_current_user)):
    return await _update(code, current_user.id)


@router.post("/rooms/{code}/start")
async def start_room(code: str, current_user=Depends(get_current_user)):
    room = _fetch(code)
    questions: list[dict] = []
    if room["host_id"] == current_user.id and room["state"]["status"] == "lobby" and len(room["state"]["players"]) == 2:
        players = room["state"]["players"]
        langs = {p["lang"] for p in players} | {bg.prompt_lang(p) for p in players if not p["bot"]}
        questions = _build_questions(room["state"]["level"], langs)

    def act(state: dict, me: dict, row: dict) -> None:
        if row["host_id"] != current_user.id:
            raise HTTPException(status_code=403, detail="babel_host_only")
        if state["status"] != "lobby":
            return
        if len(state["players"]) < 2 or not questions:
            raise HTTPException(status_code=422, detail="babel_need_players")
        state["questions"] = questions
        bg.start_question(state, 0, datetime.now(UTC))

    return await _update(code, current_user.id, act)


@router.post("/rooms/{code}/answer")
async def submit_answer(code: str, body: AnswerBody, current_user=Depends(get_current_user)):
    verdict = {"correct": False}

    def act(state: dict, me: dict, row: dict) -> None:
        # Geç kalan / tekrar cevap sessizce yok sayılır; yanlış cevapta süre bitene kadar yeniden denenir.
        if state["status"] != "question" or state["round"] != body.round or me["pid"] in state["solved"]:
            return
        ok = bg.is_correct(body.text, me["lang"], state["questions"][state["round"]]["ok"][me["lang"]])
        verdict["correct"] = ok
        if ok:
            bg.solve(state, me["pid"])

    out = await _update(code, current_user.id, act)
    return {**out, "correct": verdict["correct"]}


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


@router.get("/league")
async def league(current_user=Depends(get_current_user)):
    """Dil ligi: son 7 günde kazanılan maçlar, kazananın öğrendiği dile göre."""
    since = (datetime.now(UTC) - timedelta(days=7)).isoformat()
    rows = (
        supabase_admin.table("babel_rooms").select("winner_lang").gte("finished_at", since)
        .not_.is_("winner_lang", "null").limit(1000).execute()
    ).data or []
    wins: dict[str, int] = {}
    for r in rows:
        wins[r["winner_lang"]] = wins.get(r["winner_lang"], 0) + 1
    ranked = sorted(wins.items(), key=lambda x: (-x[1], x[0]))
    return {"rows": [{"lang": lang, "wins": n} for lang, n in ranked]}
