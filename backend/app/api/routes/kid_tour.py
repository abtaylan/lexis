"""backend/app/api/routes/kid_tour.py — Çocuk modu Dünya Turu ilerleme senkronu ve liderlik tablosu (13 Aralık 2026).

GET  /me/kid-tour           -> kayıtlı ilerleme (yoksa boş)
PUT  /me/kid-tour           -> cihaz durumunu birleştirerek kaydeder (done/chests birleşim, stars konu başına max, xp max)
GET  /me/kid-tour/leaderboard -> XP sonra yıldıza göre ilk 50 + kullanıcının kendi sırası
Mobil: src/lib/kidTourProgress.ts, src/api/kidTour.ts. Migration: supabase/migrations/146_kid_tour_progress.sql
"""
from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.core.auth import get_current_user
from app.core.database import supabase_admin

router = APIRouter()
T = "kid_tour_progress"


class KidTourState(BaseModel):
    done: list[str] = Field(default_factory=list, max_length=5000)
    chests: list[str] = Field(default_factory=list, max_length=5000)
    stars: dict[str, int] = Field(default_factory=dict)
    xp: int = 0
    cefr_level: str | None = None
    meb_level: str | None = None
    outfit: dict[str, dict[str, str]] | None = None


def _row(user_id: str) -> dict:
    res = supabase_admin.table(T).select("*").eq("user_id", user_id).limit(1).execute().data or []
    return res[0] if res else {}


def _out(r: dict) -> dict:
    return {
        "done": r.get("done") or [],
        "chests": r.get("chests") or [],
        "stars": r.get("stars") or {},
        "xp": r.get("xp") or 0,
        "cefr_level": r.get("cefr_level"),
        "meb_level": r.get("meb_level"),
        "outfit": r.get("outfit") or {},
    }


@router.get("")
async def get_kid_tour(current_user=Depends(get_current_user)):
    return _out(_row(current_user.id))


@router.put("")
async def put_kid_tour(data: KidTourState, current_user=Depends(get_current_user)):
    old = _row(current_user.id)
    stars = {k: max(1, min(3, int(v))) for k, v in (old.get("stars") or {}).items()}
    for k, v in data.stars.items():
        stars[k] = max(stars.get(k, 0), max(1, min(3, int(v))))
    row = {
        "user_id": current_user.id,
        "done": sorted(set(old.get("done") or []) | set(data.done)),
        "chests": sorted(set(old.get("chests") or []) | set(data.chests)),
        "stars": stars,
        "xp": max(int(old.get("xp") or 0), max(0, data.xp)),
        "star_total": sum(stars.values()),
        "cefr_level": data.cefr_level or old.get("cefr_level"),
        "meb_level": data.meb_level or old.get("meb_level"),
        "outfit": data.outfit if data.outfit is not None else (old.get("outfit") or {}),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    supabase_admin.table(T).upsert(row, on_conflict="user_id").execute()
    return _out(row)


@router.get("/leaderboard")
async def kid_leaderboard(current_user=Depends(get_current_user)):
    rows = (
        supabase_admin.table(T)
        .select("user_id, xp, star_total, cefr_level")
        .gt("xp", 0)
        .order("xp", desc=True)
        .order("star_total", desc=True)
        .limit(50)
        .execute()
        .data
        or []
    )
    ids = [r["user_id"] for r in rows]
    names: dict[str, str] = {}
    if ids:
        for p in supabase_admin.table("profiles").select("id, display_name, username").in_("id", ids).execute().data or []:
            names[p["id"]] = p.get("display_name") or p.get("username") or "Lexi"
    top = [
        {"rank": i + 1, "name": names.get(r["user_id"], "Lexi"), "xp": r["xp"], "stars": r["star_total"],
         "cefr_level": r.get("cefr_level"), "me": r["user_id"] == current_user.id}
        for i, r in enumerate(rows)
    ]
    mine = _row(current_user.id)
    rank = None
    if mine:
        ahead = supabase_admin.table(T).select("user_id", count="exact").gt("xp", mine.get("xp") or 0).execute()
        rank = (ahead.count or 0) + 1
    return {"top": top, "me": {"rank": rank, "xp": mine.get("xp", 0), "stars": mine.get("star_total", 0)} if mine else None}
