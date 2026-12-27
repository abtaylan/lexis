"""
backend/app/api/routes/exam_calendar.py

27 Aralık 2026 kullanıcı isteği: Program sayfasındaki "Sınav Hatırlatıcıları" ÖSYM
sınav takvimini baz alsın; yaklaşan tüm sınavlar için kalan gün/saat gösterilsin,
kişi girmek istediği sınav(lar)ı seçsin, seçtiği şablona göre başlangıç gününden
sınav gününe kadar tarihli çalışma planı oluşsun.

- GET  /exam-calendar            : yaklaşan ÖSYM sınavları (exam_calendar tablosu)
- GET  /exam-calendar/plans      : kullanıcının sınav planları
- POST /exam-calendar/plans      : plan oluştur (+ sınav hatırlatıcısı da eklenir)
- DELETE /exam-calendar/plans/{id}

Tarihler ÖSYM 2027 sınav takviminden gelir (bkz. migration 174); kaynak linki her
satırda tutulur. Plan satırları istemcide start_date..exam_date arasına açılır.
"""

from datetime import date, datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, field_validator

from app.core.auth import get_current_user
from app.core.database import supabase_admin

router = APIRouter()


class PlanItem(BaseModel):
    day_of_week: int
    time_slot: str
    activity: str
    duration_min: int = 30
    link_url: str | None = None

    @field_validator("day_of_week")
    @classmethod
    def _dow(cls, v: int) -> int:
        if v < 0 or v > 6:
            raise ValueError("Geçersiz gün.")
        return v


class PlanCreate(BaseModel):
    # Takvimdeki sınav için exam_calendar_id; takvimde olmayan (IELTS, TOEFL, Goethe...)
    # sınav için kullanıcı kendi tarihini girer: custom_exam_name + custom_exam_date.
    exam_calendar_id: str | None = None
    custom_exam_name: str | None = None
    custom_exam_code: str | None = None
    custom_exam_date: date | None = None
    start_date: date
    template_kind: str  # ready | custom
    template_name: str
    items: list[PlanItem]

    @field_validator("template_kind")
    @classmethod
    def _kind(cls, v: str) -> str:
        if v not in ("ready", "custom"):
            raise ValueError("Geçersiz şablon türü.")
        return v

    @field_validator("items")
    @classmethod
    def _items(cls, v: list[PlanItem]) -> list[PlanItem]:
        if not v:
            raise ValueError("Şablonda en az bir etkinlik olmalı.")
        if len(v) > 80:
            raise ValueError("Şablon çok büyük.")
        return v


@router.get("")
async def list_calendar(current_user=Depends(get_current_user)):
    now = datetime.now(timezone.utc).isoformat()
    result = (
        supabase_admin.table("exam_calendar")
        .select("*")
        .gte("exam_at", now)
        .order("exam_at", desc=False)
        .execute()
    )
    return {"exams": result.data}


@router.get("/plans")
async def list_plans(current_user=Depends(get_current_user)):
    result = (
        supabase_admin.table("user_exam_plans")
        .select("*")
        .eq("user_id", current_user.id)
        .order("exam_at", desc=False)
        .execute()
    )
    return {"plans": result.data}


@router.post("/plans", status_code=201)
async def create_plan(data: PlanCreate, current_user=Depends(get_current_user)):
    if data.exam_calendar_id:
        cal = (
            supabase_admin.table("exam_calendar")
            .select("*")
            .eq("id", data.exam_calendar_id)
            .limit(1)
            .execute()
        )
        if not cal.data:
            raise HTTPException(status_code=404, detail="Sınav bulunamadı.")
        exam = cal.data[0]
    else:
        name = (data.custom_exam_name or "").strip()[:100]
        if not name or not data.custom_exam_date:
            raise HTTPException(status_code=400, detail="Sınav adı ve tarihi gerekli.")
        exam = {
            "id": None,
            "name": name,
            "code": (data.custom_exam_code or "").strip()[:40] or None,
            "exam_at": f"{data.custom_exam_date.isoformat()}T09:00:00+03:00",
        }
    exam_at = datetime.fromisoformat(exam["exam_at"].replace("Z", "+00:00"))
    # ÖSYM saatleri Europe/Istanbul (UTC+3); takvim gününü bulmak için +3 saat kaydır
    exam_local = datetime.fromtimestamp(exam_at.timestamp() + 3 * 3600, tz=timezone.utc).date()
    if data.start_date > exam_local:
        raise HTTPException(status_code=400, detail="Başlangıç tarihi sınav gününden sonra olamaz.")

    payload = {
        "user_id": current_user.id,
        "exam_calendar_id": exam["id"],
        "exam_code": exam.get("code"),
        "exam_name": exam["name"],
        "exam_at": exam["exam_at"],
        "start_date": data.start_date.isoformat(),
        "template_kind": data.template_kind,
        "template_name": data.template_name.strip()[:100],
        "items": [i.model_dump() for i in data.items],
    }
    try:
        # Aynı sınava ikinci plan: eskisi güncellenir (kullanıcı şablon değiştirebilir).
        old = supabase_admin.table("user_exam_plans").delete().eq("user_id", current_user.id)
        if exam["id"]:
            old = old.eq("exam_calendar_id", exam["id"])
        else:
            old = old.is_("exam_calendar_id", "null").eq("exam_name", exam["name"]).eq("exam_at", exam["exam_at"])
        old.execute()
        result = supabase_admin.table("user_exam_plans").insert(payload).execute()
        plan = result.data[0]
    except Exception as e:
        print(f"CREATE_EXAM_PLAN ERROR: {e}")
        raise HTTPException(status_code=500, detail="Plan kaydedilemedi.")

    # Mevcut push hatırlatıcı sistemi (30/14/7/3/1/0 gün) bu sınav için de çalışsın.
    try:
        existing = (
            supabase_admin.table("exam_reminders")
            .select("id")
            .eq("user_id", current_user.id)
            .eq("exam_name", exam["name"])
            .eq("exam_date", exam_local.isoformat())
            .limit(1)
            .execute()
        )
        if not existing.data:
            supabase_admin.table("exam_reminders").insert(
                {
                    "user_id": current_user.id,
                    "exam_name": exam["name"],
                    "exam_date": exam_local.isoformat(),
                    "note": "Sınav takviminden eklendi",
                }
            ).execute()
    except Exception as e:  # hatırlatıcı eklenemese de plan kalır
        print(f"CREATE_EXAM_PLAN reminder ERROR: {e}")

    return plan


@router.delete("/plans/{plan_id}", status_code=204)
async def delete_plan(plan_id: str, current_user=Depends(get_current_user)):
    supabase_admin.table("user_exam_plans").delete().eq("id", plan_id).eq(
        "user_id", current_user.id
    ).execute()
