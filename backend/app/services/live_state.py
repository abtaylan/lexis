"""Canlı sınav durum makinesi (cron gerektirmez; her okumada tembel güncellenir).

polling  --(anket kapanınca en çok oy alan tarih)-->  scheduled
scheduled --(starts_at)--> live --(starts_at + süre + 90 sn)--> finished
Giriş yalnız [starts_at, starts_at + join_window_min] aralığında; bittiğinde süresi dolmuş açık oturumlar boş cevapla kapatılır.
"""
from __future__ import annotations

from datetime import UTC, datetime, timedelta

from app.core.database import supabase_admin

GRACE_SEC = 90


def _dt(v: str | None) -> datetime | None:
    return datetime.fromisoformat(v) if v else None


def resolve_poll(exam: dict) -> dict:
    """Anket kapandıysa en çok oy alan seçeneği başlangıç yap (eşitlikte en erken tarih)."""
    opts = supabase_admin.table("live_exam_options").select("id,starts_at").eq("live_exam_id", exam["id"]).execute().data or []
    if not opts:
        return exam
    votes = supabase_admin.table("live_exam_votes").select("option_id").eq("live_exam_id", exam["id"]).limit(100000).execute().data or []
    count: dict[str, int] = {}
    for v in votes:
        count[v["option_id"]] = count.get(v["option_id"], 0) + 1
    best = min(opts, key=lambda o: (-count.get(o["id"], 0), o["starts_at"]))
    upd = {"status": "scheduled", "starts_at": best["starts_at"]}
    supabase_admin.table("live_exams").update(upd).eq("id", exam["id"]).execute()
    return {**exam, **upd}


def close_open_sessions(exam: dict) -> None:
    from app.api.routes.mock_exams import (
        finish_session,  # döngüsel import'u önlemek için geç
    )

    open_s = supabase_admin.table("mock_sessions").select("*").eq("live_exam_id", exam["id"]).eq("status", "active").execute().data or []
    for s in open_s:
        finish_session(s, {})


def refresh(exam: dict, now: datetime | None = None) -> dict:
    now = now or datetime.now(UTC)
    st = exam["status"]
    if st == "cancelled":
        return exam
    if st == "polling":
        closes = _dt(exam.get("poll_closes_at"))
        if closes and closes <= now:
            exam = resolve_poll(exam)
            st = exam["status"]
    if st in ("scheduled", "live") and exam.get("starts_at"):
        start = _dt(exam["starts_at"])
        end = start + timedelta(minutes=exam["duration_min"]) + timedelta(seconds=GRACE_SEC)
        new = "finished" if now >= end else ("live" if now >= start else "scheduled")
        if new != st:
            supabase_admin.table("live_exams").update({"status": new}).eq("id", exam["id"]).execute()
            exam = {**exam, "status": new}
            if new == "finished":
                close_open_sessions(exam)
    return exam


def join_window(exam: dict) -> tuple[datetime, datetime] | None:
    start = _dt(exam.get("starts_at"))
    if not start:
        return None
    return start, start + timedelta(minutes=exam["join_window_min"])
