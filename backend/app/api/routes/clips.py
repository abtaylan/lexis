"""
backend/app/api/routes/clips.py

"Lexis Clip" -- muzikle dil ogrenme (8 Aralik 2026). Tasarim ve oyun kurallari:
content/muzikle-ogrenme/PROJE.md. Tablolar: migration 143.

Uc nokta:
  - sarki listesi / detay (sozler + zaman damgali kelimeler + bosluklar)
  - gunluk can (ucretsiz 5/gun, premium sinirsiz); her soru modunda yanlis/sure dolmasi 1 can
  - oyun sonucu kaydi + XP: carpan SADECE hatasiz (good == total) bitiste, seviye carpani
    oyun zorluguna gore basic X2, normal X4, advance X6, extreme X8, pro X10
    (sunucu hesaplar, istemciye guvenilmez). Sarki seviyesi (A1-C2) zorluktan BAGIMSIZDIR.
"""

from datetime import datetime
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from app.core.auth import ADMIN_ROLES, _get_role, _is_premium, get_current_user
from app.core.database import supabase_admin
from app.services.clip_rules import (
    CONTINUE_LIVES,
    FREE_LIVES,
    MAX_QUESTIONS,
    MULTIPLIER,
    compute_reward,
    continue_plan,
    lives_left,
    next_used,
)
from app.services.xp_service import award_xp

router = APIRouter()

_TZ = ZoneInfo("Europe/Istanbul")


def _today():
    return datetime.now(_TZ).date()


def _is_admin(user_id: str) -> bool:
    """Yayinlanmamis (prototype_noncommercial) sarkilari sadece admin test icin gorebilir."""
    return _get_role(user_id) in ADMIN_ROLES


def _lives_state(user_id: str) -> dict:
    premium = _is_premium(user_id)
    used = 0
    res = (
        supabase_admin.table("clip_lives")
        .select("used")
        .eq("user_id", user_id)
        .eq("day", str(_today()))
        .limit(1)
        .execute()
    )
    if res.data:
        used = int(res.data[0]["used"])
    return {
        "premium": premium,
        "max": None if premium else FREE_LIVES,
        "left": lives_left(used, premium),
    }


@router.get("/songs")
async def list_songs(
    lang: str | None = Query(None),
    level: str | None = Query(None),
    include_unpublished: bool = Query(False),
    current_user=Depends(get_current_user),
):
    q = (
        supabase_admin.table("clip_songs")
        .select("id, slug, lang, level, title, duration_sec, audio_url, is_published")
        .order("level")
        .order("slug")
    )
    if not (include_unpublished and _is_admin(current_user.id)):
        q = q.eq("is_published", True)
    if lang:
        q = q.eq("lang", lang)
    if level:
        q = q.eq("level", level)
    return {"songs": q.execute().data or []}


@router.get("/songs/{song_id}")
async def get_song(song_id: str, current_user=Depends(get_current_user)):
    q = (
        supabase_admin.table("clip_songs")
        .select("id, slug, lang, level, title, duration_sec, audio_url, lyrics, is_published")
        .eq("id", song_id)
    )
    if not _is_admin(current_user.id):
        q = q.eq("is_published", True)
    res = q.limit(1).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Şarkı bulunamadı.")
    return res.data[0]


@router.get("/lives")
async def get_lives(current_user=Depends(get_current_user)):
    return _lives_state(current_user.id)


class LifeLoss(BaseModel):
    count: int = Field(1, ge=1, le=5)


@router.post("/lives/consume")
async def consume_life(body: LifeLoss, current_user=Depends(get_current_user)):
    """Yanlis cevap / sure dolmasi / hatali kontrol = can kaybi. Premium'da dusmez."""
    st = _lives_state(current_user.id)
    if st["premium"]:
        return st
    used = next_used(FREE_LIVES - st["left"], body.count)
    supabase_admin.table("clip_lives").upsert(
        {"user_id": current_user.id, "day": str(_today()), "used": used}
    ).execute()
    return {"premium": False, "max": FREE_LIVES, "left": FREE_LIVES - used}


def _continue_state(user_id: str, song_id: str) -> dict:
    cnt = (
        supabase_admin.table("clip_continues")
        .select("id", count="exact")
        .eq("user_id", user_id)
        .eq("song_id", song_id)
        .eq("day", str(_today()))
        .execute()
    )
    prof = (
        supabase_admin.table("profiles").select("total_xp").eq("id", user_id).single().execute()
    )
    balance = int((prof.data or {}).get("total_xp") or 0)
    return {"balance": balance, **continue_plan((cnt.count or 0) + 1, balance)}


@router.get("/lives/continue")
async def continue_offer(song_id: str = Query(...), current_user=Depends(get_current_user)):
    """Canlar bitince: devam teklifi. 1. = reklam, sonrakiler artan XP; yetersizse allowed=false."""
    if _lives_state(current_user.id)["premium"]:
        raise HTTPException(status_code=400, detail="Premium'da can bitmez.")
    return _continue_state(current_user.id, song_id)


class ContinueBody(BaseModel):
    song_id: str
    ad_watched: bool = False


@router.post("/lives/continue")
async def continue_song(body: ContinueBody, current_user=Depends(get_current_user)):
    """Devam et: 1. seferde reklam izlendiyse (ad_watched), sonrakilerde XP duser; CONTINUE_LIVES can verir."""
    uid = current_user.id
    st = _lives_state(uid)
    if st["premium"]:
        raise HTTPException(status_code=400, detail="Premium'da can bitmez.")
    if st["left"] > 0:
        raise HTTPException(status_code=400, detail="Canın bitmedi.")
    plan = _continue_state(uid, body.song_id)
    if plan["method"] == "ad" and not body.ad_watched:
        raise HTTPException(status_code=400, detail="Önce reklamı izle.")
    if not plan["allowed"]:
        raise HTTPException(status_code=402, detail="Devam için XP yetersiz; şarkıdan çıkman gerekiyor.")
    if plan["cost"] > 0:
        supabase_admin.table("profiles").update(
            {"total_xp": plan["balance"] - plan["cost"]}
        ).eq("id", uid).execute()
    supabase_admin.table("clip_continues").insert(
        {
            "user_id": uid,
            "song_id": body.song_id,
            "day": str(_today()),
            "n": plan["n"],
            "method": plan["method"],
            "xp_spent": plan["cost"],
        }
    ).execute()
    used = FREE_LIVES - CONTINUE_LIVES
    supabase_admin.table("clip_lives").upsert(
        {"user_id": uid, "day": str(_today()), "used": used}
    ).execute()
    return {"premium": False, "max": FREE_LIVES, "left": CONTINUE_LIVES, "xp_spent": plan["cost"], "n": plan["n"]}


class PlayResult(BaseModel):
    song_id: str
    model: int = Field(..., ge=1, le=6)
    difficulty: str = "basic"
    good: int = Field(..., ge=0, le=MAX_QUESTIONS)
    total: int = Field(..., ge=0, le=MAX_QUESTIONS)


@router.post("/plays")
async def save_play(body: PlayResult, current_user=Depends(get_current_user)):
    if body.difficulty not in MULTIPLIER:
        raise HTTPException(status_code=400, detail="Geçersiz zorluk.")
    if body.good > body.total:
        raise HTTPException(status_code=400, detail="Doğru sayısı toplamdan büyük olamaz.")
    sq = supabase_admin.table("clip_songs").select("id").eq("id", body.song_id)
    if not _is_admin(current_user.id):
        sq = sq.eq("is_published", True)
    song = sq.limit(1).execute()
    if not song.data:
        raise HTTPException(status_code=404, detail="Şarkı bulunamadı.")

    today = str(_today())
    prior = (
        supabase_admin.table("clip_plays")
        .select("id")
        .eq("user_id", current_user.id)
        .eq("song_id", body.song_id)
        .eq("model", body.model)
        .eq("difficulty", body.difficulty)
        .eq("played_on", today)
        .limit(1)
        .execute()
    )
    first_today = not prior.data  # ayni sarki+mod+zorluk icin gunde ILK oyun XP verir

    reward = compute_reward(body.difficulty, body.model, body.good, body.total, first_today)
    flawless, mult, xp = reward["flawless"], reward["multiplier"], reward["xp"]

    supabase_admin.table("clip_plays").insert(
        {
            "user_id": current_user.id,
            "song_id": body.song_id,
            "model": body.model,
            "difficulty": body.difficulty,
            "good": body.good,
            "total": body.total,
            "flawless": flawless,
            "multiplier": mult,
            "xp_awarded": xp,
            "played_on": today,
        }
    ).execute()
    if xp > 0:
        await award_xp(current_user.id, "clip_play", amount=xp, source_id=body.song_id)
    return {
        "xp_gained": xp,
        "multiplier": mult,
        "flawless": flawless,
        "first_today": first_today,
    }
