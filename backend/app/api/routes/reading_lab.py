"""
backend/app/api/routes/reading_lab.py

"Makale Çalışması" (31 Aralık 2026) — tek bir makaleden 30-45 dk'lık 6 adımlı çalışma:
1 Kesintisiz okuma, 2 Kelime avı, 3 Kalıplar (collocations), 4 Gramer avı,
5 Kendi cümlelerinle özet, 6 Fikir + kişisel bağ (1 dk konuşma).
Tablo: migration 194 (reading_lab_sessions). Kullanıcının yapıştırdığı metin sadece ona özeldir.
"""

from datetime import datetime
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.core.auth import get_current_user
from app.core.database import supabase_admin

router = APIRouter()
_TZ = ZoneInfo("Europe/Istanbul")
_COLS = "id, session_date, title, source_kind, source_slug, source_url, article_text, data, steps_done, completed, updated_at"


class SessionIn(BaseModel):
    title: str = Field("", max_length=300)
    source_kind: str = Field("own", pattern="^(own|lexis)$")
    source_slug: str | None = Field(None, max_length=200)
    source_url: str | None = Field(None, max_length=1000)
    article_text: str = Field("", max_length=60000)
    data: dict = Field(default_factory=dict)
    steps_done: list[int] = Field(default_factory=list)
    completed: bool = False


@router.get("/sessions")
async def list_sessions(current_user=Depends(get_current_user)):
    rows = (
        supabase_admin.table("reading_lab_sessions")
        .select("id, session_date, title, source_kind, steps_done, completed, updated_at")
        .eq("user_id", current_user.id)
        .order("updated_at", desc=True)
        .limit(40)
        .execute()
        .data
        or []
    )
    return {"sessions": rows}


@router.get("/sessions/{session_id}")
async def get_session(session_id: str, current_user=Depends(get_current_user)):
    rows = (
        supabase_admin.table("reading_lab_sessions")
        .select(_COLS)
        .eq("id", session_id)
        .eq("user_id", current_user.id)
        .limit(1)
        .execute()
        .data
        or []
    )
    if not rows:
        raise HTTPException(404, "Çalışma bulunamadı")
    return rows[0]


@router.post("/sessions", status_code=201)
async def create_session(body: SessionIn, current_user=Depends(get_current_user)):
    payload = body.model_dump()
    payload["user_id"] = current_user.id
    payload["session_date"] = datetime.now(_TZ).date().isoformat()
    res = supabase_admin.table("reading_lab_sessions").insert(payload).execute()
    return res.data[0]


@router.put("/sessions/{session_id}")
async def update_session(session_id: str, body: SessionIn, current_user=Depends(get_current_user)):
    payload = body.model_dump()
    payload["updated_at"] = datetime.now(_TZ).isoformat()
    res = (
        supabase_admin.table("reading_lab_sessions")
        .update(payload)
        .eq("id", session_id)
        .eq("user_id", current_user.id)
        .execute()
    )
    if not res.data:
        raise HTTPException(404, "Çalışma bulunamadı")
    return res.data[0]


@router.delete("/sessions/{session_id}", status_code=204)
async def delete_session(session_id: str, current_user=Depends(get_current_user)):
    supabase_admin.table("reading_lab_sessions").delete().eq("id", session_id).eq("user_id", current_user.id).execute()
