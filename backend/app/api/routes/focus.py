"""
backend/app/api/routes/focus.py

"Odak Odasi" (14 Aralik 2026) -- ortak calisma odasi. Tablolar: migration 148.
Kararlar: bot YOK (yalnizca gercek kullanici), ucretsiz, sohbet yok, cocuk modunda takma ad (profiles.username;
gercek ad display_name ASLA gosterilmez), raporla/engelle var.

Akis: join (oda+koltuk atanir, oturum ve presence satiri olusur) -> heartbeat (15-20 sn) -> complete | leave.
Realtime: yalnizca focus_presence tablosu yayinda ("uyan ve yeniden cek" deseni, bkz. 067_duel_realtime.sql);
istemci Realtime olayinda GET /rooms/{id}'yi yeniden ceker, polling guvenlik agidir.
XP: yalnizca TAMAMLANAN oturum, sunucu tarafi dogrulamayla (sure + heartbeat sayisi), gunluk ust sinirli.
"""

from datetime import UTC, datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.api.routes.character import get_character_config
from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services.xp_service import award_xp

router = APIRouter()

_TZ = ZoneInfo("Europe/Istanbul")
MIN_MINUTES, MAX_MINUTES, MINUTE_STEP = 10, 90, 5   # kişiye özel süre: 10-90 dk, 5'er dk (üst sınır: günlük XP şişmesin)
HEARTBEAT_STALE_SECONDS = 60      # bu kadar suredir sinyal yoksa odada sayilmaz
COMPLETE_TOLERANCE_SECONDS = 15   # istemci saati/ag gecikmesi payi
MIN_HEARTBEAT_RATIO = 0.5         # beklenen heartbeat sayisinin en az yarisi (20 sn aralikla)
HEARTBEAT_INTERVAL = 20
DAILY_REWARDED_SESSIONS = 3       # gunde en fazla bu kadar oturum XP verir
XP_PER_5_MIN = 2                  # 15dk=6, 25dk=10, 45dk=18, 90dk=36 (günde en çok 3 oturum)
MIN_CAPACITY, MAX_CAPACITY = 2, 12   # kişiye özel oda boyutu; sahne 12 masaya göre tasarlı (4 sütun x 3 sıra)
DEFAULT_CAPACITY = 12


# ---------------------------------------------------------------- yardimcilar
def _now() -> datetime:
    return datetime.now(UTC)


def _iso(dt: datetime) -> str:
    return dt.isoformat()


def _parse(ts: str) -> datetime:
    return datetime.fromisoformat(ts)


def _day_start_utc() -> datetime:
    local = datetime.now(_TZ).replace(hour=0, minute=0, second=0, microsecond=0)
    return local.astimezone(UTC)


def _nickname(user_id: str) -> str:
    prof = (
        supabase_admin.table("profiles").select("username").eq("id", user_id).limit(1).execute()
    ).data
    name = (prof[0].get("username") if prof else None) or ""
    return name.strip()[:30] or "Misafir"


def _get_session(session_id: str, user_id: str) -> dict:
    res = (
        supabase_admin.table("focus_sessions").select("*").eq("id", session_id).eq("user_id", user_id).limit(1).execute()
    ).data
    if not res:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı")
    return res[0]


def _end_session(session_id: str, status: str, xp: int = 0) -> None:
    supabase_admin.table("focus_presence").delete().eq("session_id", session_id).execute()
    supabase_admin.table("focus_sessions").update(
        {"status": status, "ended_at": _iso(_now()), "xp_awarded": xp}
    ).eq("id", session_id).execute()


def _sweep_stale(room_id: str | None = None) -> None:
    """Heartbeat'i kesilen aktif oturumlari 'abandoned' yapar ve koltuklarini bosaltir."""
    cutoff = _iso(_now() - timedelta(seconds=HEARTBEAT_STALE_SECONDS))
    q = supabase_admin.table("focus_sessions").select("id").eq("status", "active").lt("last_heartbeat", cutoff)
    if room_id:
        q = q.eq("room_id", room_id)
    for row in q.execute().data or []:
        _end_session(row["id"], "abandoned")


def _room_state(room_id: str, my_session_id: str | None = None) -> dict:
    room = supabase_admin.table("focus_rooms").select("*").eq("id", room_id).limit(1).execute().data
    if not room:
        raise HTTPException(status_code=404, detail="Oda bulunamadı")
    seats = (
        supabase_admin.table("focus_presence")
        .select("public_id, session_id, seat, nickname, state, outfit")
        .eq("room_id", room_id)
        .order("seat")
        .execute()
    ).data or []
    return {
        "room": {k: room[0][k] for k in ("id", "name", "theme", "capacity")},
        "count": len(seats),
        "seats": [
            {
                "public_id": s["public_id"],
                "seat": s["seat"],
                "nickname": s["nickname"],
                "state": s["state"],
                "outfit": s["outfit"],
                "is_me": bool(my_session_id) and s["session_id"] == my_session_id,
            }
            for s in seats
        ],
        "heartbeat_interval": HEARTBEAT_INTERVAL,
    }


def _blocked_user_ids(user_id: str) -> set[str]:
    out: set[str] = set()
    for r in supabase_admin.table("focus_blocks").select("blocked_user_id").eq("user_id", user_id).execute().data or []:
        out.add(r["blocked_user_id"])
    for r in supabase_admin.table("focus_blocks").select("user_id").eq("blocked_user_id", user_id).execute().data or []:
        out.add(r["user_id"])
    return out


def _pick_room(user_id: str, capacity: int = DEFAULT_CAPACITY) -> tuple[dict, int]:
    """Secilen boyutta (capacity), bos koltugu olan, engelli kullanici icermeyen en dolu odayi secer; yoksa yeni oda acar."""
    blocked = _blocked_user_ids(user_id)
    rooms = supabase_admin.table("focus_rooms").select("*").eq("is_active", True).eq("capacity", capacity).execute().data or []
    best: tuple[dict, int, int] | None = None
    for r in rooms:
        pres = (
            supabase_admin.table("focus_presence").select("seat, session_id").eq("room_id", r["id"]).execute()
        ).data or []
        if len(pres) >= r["capacity"]:
            continue
        if blocked and pres:
            owners = (
                supabase_admin.table("focus_sessions").select("user_id").in_("id", [p["session_id"] for p in pres]).execute()
            ).data or []
            if any(o["user_id"] in blocked for o in owners):
                continue
        taken = {p["seat"] for p in pres}
        seat = next(i for i in range(r["capacity"]) if i not in taken)
        if best is None or len(pres) > best[2]:
            best = (r, seat, len(pres))
    if best:
        return best[0], best[1]
    count = len(rooms)  # ayni boyuttaki oda sayisi
    new = (
        supabase_admin.table("focus_rooms")
        .insert({"name": f"Oda {count + 1}", "theme": "study", "capacity": capacity})
        .execute()
    ).data[0]
    return new, 0


# ---------------------------------------------------------------- semalar
class JoinBody(BaseModel):
    planned_min: int = Field(25)
    capacity: int = Field(DEFAULT_CAPACITY)


class StateBody(BaseModel):
    state: str = Field(pattern="^(focus|break)$")


class ReportBody(BaseModel):
    public_id: str
    reason: str | None = Field(default=None, max_length=300)


class BlockBody(BaseModel):
    public_id: str


# ---------------------------------------------------------------- uclar
@router.post("/rooms/join")
async def join_room(body: JoinBody, current_user=Depends(get_current_user)):
    if not (MIN_MINUTES <= body.planned_min <= MAX_MINUTES) or body.planned_min % MINUTE_STEP:
        raise HTTPException(status_code=422, detail=f"Süre {MIN_MINUTES}-{MAX_MINUTES} dk arasında, {MINUTE_STEP}'er dk olmalı")
    if not (MIN_CAPACITY <= body.capacity <= MAX_CAPACITY):
        raise HTTPException(status_code=422, detail=f"Oda boyutu {MIN_CAPACITY}-{MAX_CAPACITY} kişi arasında olmalı")
    uid = current_user.id
    _sweep_stale()
    # Onceki aktif oturum varsa (ornegin uygulama kapandi) temizle.
    for old in supabase_admin.table("focus_sessions").select("id").eq("user_id", uid).eq("status", "active").execute().data or []:
        _end_session(old["id"], "abandoned")

    nick = _nickname(uid)
    outfit = get_character_config(uid)
    for _ in range(4):  # es zamanli katilimda koltuk cakismasina karsi yeniden dene
        room, seat = _pick_room(uid, body.capacity)
        sess = (
            supabase_admin.table("focus_sessions")
            .insert({"user_id": uid, "room_id": room["id"], "planned_min": body.planned_min})
            .execute()
        ).data[0]
        try:
            supabase_admin.table("focus_presence").insert(
                {"room_id": room["id"], "session_id": sess["id"], "seat": seat, "nickname": nick, "outfit": outfit}
            ).execute()
        except Exception:
            supabase_admin.table("focus_sessions").delete().eq("id", sess["id"]).execute()
            continue
        return {
            "session_id": sess["id"],
            "started_at": sess["started_at"],
            "planned_min": body.planned_min,
            **_room_state(room["id"], sess["id"]),
        }
    raise HTTPException(status_code=503, detail="Şu an odaya yerleştirilemedi, tekrar deneyin")


@router.get("/rooms/{room_id}")
async def get_room(room_id: str, session_id: str | None = None, current_user=Depends(get_current_user)):
    _sweep_stale(room_id)
    if session_id:
        _get_session(session_id, current_user.id)  # yalnizca kendi oturum kimligini isaretleyebilir
    return _room_state(room_id, session_id)


@router.post("/sessions/{session_id}/heartbeat")
async def heartbeat(session_id: str, current_user=Depends(get_current_user)):
    sess = _get_session(session_id, current_user.id)
    if sess["status"] != "active":
        raise HTTPException(status_code=409, detail="Oturum aktif değil")
    supabase_admin.table("focus_sessions").update(
        {"last_heartbeat": _iso(_now()), "heartbeat_count": sess["heartbeat_count"] + 1}
    ).eq("id", session_id).execute()
    return {"ok": True}


@router.post("/sessions/{session_id}/state")
async def set_state(session_id: str, body: StateBody, current_user=Depends(get_current_user)):
    sess = _get_session(session_id, current_user.id)
    if sess["status"] != "active":
        raise HTTPException(status_code=409, detail="Oturum aktif değil")
    supabase_admin.table("focus_presence").update({"state": body.state}).eq("session_id", session_id).execute()
    return {"ok": True, "state": body.state}


@router.post("/sessions/{session_id}/leave")
async def leave(session_id: str, current_user=Depends(get_current_user)):
    sess = _get_session(session_id, current_user.id)
    if sess["status"] == "active":
        _end_session(session_id, "abandoned")
    return {"ok": True}


@router.post("/sessions/{session_id}/complete")
async def complete(session_id: str, current_user=Depends(get_current_user)):
    sess = _get_session(session_id, current_user.id)
    if sess["status"] == "completed":
        return {"ok": True, "xp_awarded": sess["xp_awarded"], "already": True}
    if sess["status"] != "active":
        raise HTTPException(status_code=409, detail="Oturum aktif değil")

    now = _now()
    elapsed = (now - _parse(sess["started_at"])).total_seconds()
    planned = sess["planned_min"] * 60
    if elapsed < planned - COMPLETE_TOLERANCE_SECONDS:
        raise HTTPException(status_code=409, detail="Süre henüz dolmadı")
    expected_beats = planned / HEARTBEAT_INTERVAL
    reward_ok = sess["heartbeat_count"] >= expected_beats * MIN_HEARTBEAT_RATIO

    xp = 0
    if reward_ok:
        done_today = (
            supabase_admin.table("focus_sessions")
            .select("id")
            .eq("user_id", current_user.id)
            .eq("status", "completed")
            .gt("xp_awarded", 0)
            .gte("ended_at", _iso(_day_start_utc()))
            .execute()
        ).data or []
        if len(done_today) < DAILY_REWARDED_SESSIONS:
            xp = (sess["planned_min"] // 5) * XP_PER_5_MIN
    _end_session(session_id, "completed", xp)
    if xp:
        await award_xp(current_user.id, "focus_session", amount=xp, source_id=session_id,
                       metadata={"planned_min": sess["planned_min"]})
    return {"ok": True, "xp_awarded": xp, "rewarded": bool(xp), "daily_limit": DAILY_REWARDED_SESSIONS}


@router.get("/stats/today")
async def stats_today(current_user=Depends(get_current_user)):
    _sweep_stale()
    since = _iso(_day_start_utc())
    rows = (
        supabase_admin.table("focus_sessions").select("user_id").eq("status", "completed").gte("ended_at", since).execute()
    ).data or []
    online = supabase_admin.table("focus_presence").select("public_id", count="exact").execute()
    return {
        "focused_today": len({r["user_id"] for r in rows}),
        "online_now": online.count or 0,
    }


def _owner_of_public_id(public_id: str) -> dict:
    pres = (
        supabase_admin.table("focus_presence").select("room_id, session_id").eq("public_id", public_id).limit(1).execute()
    ).data
    if not pres:
        raise HTTPException(status_code=404, detail="Kullanıcı artık odada değil")
    sess = (
        supabase_admin.table("focus_sessions").select("user_id").eq("id", pres[0]["session_id"]).limit(1).execute()
    ).data
    if not sess:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı")
    return {"user_id": sess[0]["user_id"], "room_id": pres[0]["room_id"]}


@router.post("/report")
async def report(body: ReportBody, current_user=Depends(get_current_user)):
    owner = _owner_of_public_id(body.public_id)
    if owner["user_id"] == current_user.id:
        raise HTTPException(status_code=422, detail="Kendinizi raporlayamazsınız")
    supabase_admin.table("focus_reports").insert(
        {"reporter_id": current_user.id, "reported_user_id": owner["user_id"], "room_id": owner["room_id"], "reason": body.reason}
    ).execute()
    return {"ok": True}


@router.post("/block")
async def block(body: BlockBody, current_user=Depends(get_current_user)):
    owner = _owner_of_public_id(body.public_id)
    if owner["user_id"] == current_user.id:
        raise HTTPException(status_code=422, detail="Kendinizi engelleyemezsiniz")
    supabase_admin.table("focus_blocks").upsert(
        {"user_id": current_user.id, "blocked_user_id": owner["user_id"]}
    ).execute()
    return {"ok": True}
