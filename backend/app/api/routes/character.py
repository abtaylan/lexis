"""Karakterim (14 Aralık 2026) — kullanıcının 3D karakter yapılandırması.

GET /api/v1/character  → {config, total_xp, catalog}
PUT /api/v1/character  → body {config:{...}} kaydeder; XP'si yetmeyen parça varsa 403.
Birlikte Çalış odasına katılırken bu yapılandırma focus_presence.outfit'e kopyalanır (bkz. focus.py).
"""
from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services.character_catalog import CATALOG, locked_items, normalize

router = APIRouter()


class CharacterBody(BaseModel):
    config: dict[str, str]


def get_character_config(user_id: str) -> dict[str, str]:
    row = (
        supabase_admin.table("user_characters").select("config").eq("user_id", user_id).limit(1).execute()
    ).data
    return normalize(row[0]["config"] if row else None)


def _total_xp(user_id: str) -> int:
    row = supabase_admin.table("profiles").select("total_xp").eq("id", user_id).limit(1).execute().data
    return int((row[0].get("total_xp") if row else 0) or 0)


@router.get("")
async def get_character(user=Depends(get_current_user)):
    uid = str(user.id)
    return {"config": get_character_config(uid), "total_xp": _total_xp(uid), "catalog": CATALOG}


@router.put("")
async def put_character(body: CharacterBody, user=Depends(get_current_user)):
    uid = str(user.id)
    cfg = normalize(body.config)
    locked = locked_items(cfg, _total_xp(uid))
    if locked:
        raise HTTPException(status_code=403, detail=f"Henüz açılmamış parçalar: {', '.join(locked)}")
    supabase_admin.table("user_characters").upsert(
        {"user_id": uid, "config": cfg, "updated_at": datetime.now(UTC).isoformat()}
    ).execute()
    return {"config": cfg}
