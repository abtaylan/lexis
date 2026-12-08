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

from app.core.auth import _is_premium, get_current_user
from app.core.database import supabase_admin
from app.services.xp_service import award_xp

router = APIRouter()

_TZ = ZoneInfo("Europe/Istanbul")
FREE_LIVES = 5
XP_PER_CORRECT = 10
MAX_QUESTIONS = 200
LEVELS = ("A1", "A2", "B1", "B2", "C1", "C2")  # sarki seviyesi (clip_songs.level)
MULTIPLIER = {"basic": 2, "normal": 4, "advance": 6, "extreme": 8, "pro": 10}  # oyun zorlugu
# Karaoke (3) soru icermez; diger tum puanli modlarda hatasiz bitis carpan kazandirir.
MULT_MODELS = (1, 2, 4, 5, 6)


def _today():
    return datetime.now(_TZ).date()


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
        "left": None if premium else max(0, FREE_LIVES - used),
    }


@router.get("/songs")
async def list_songs(
    lang: str | None = Query(None),
    level: str | None = Query(None),
    current_user=Depends(get_current_user),
):
    q = (
        supabase_admin.table("clip_songs")
        .select("id, slug, lang, level, title, duration_sec, audio_url")
        .eq("is_published", True)
        .order("level")
        .order("slug")
    )
    if lang:
        q = q.eq("lang", lang)
    if level:
        q = q.eq("level", level)
    return {"songs": q.execute().data or []}


@router.get("/songs/{song_id}")
async def get_song(song_id: str, current_user=Depends(get_current_user)):
    res = (
        supabase_admin.table("clip_songs")
        .select("id, slug, lang, level, title, duration_sec, audio_url, lyrics")
        .eq("id", song_id)
        .eq("is_published", True)
        .limit(1)
        .execute()
    )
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
    used = FREE_LIVES - st["left"] + body.count
    used = min(used, FREE_LIVES)
    supabase_admin.table("clip_lives").upsert(
        {"user_id": current_user.id, "day": str(_today()), "used": used}
    ).execute()
    return {"premium": False, "max": FREE_LIVES, "left": FREE_LIVES - used}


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
    song = (
        supabase_admin.table("clip_songs")
        .select("id")
        .eq("id", body.song_id)
        .eq("is_published", True)
        .limit(1)
        .execute()
    )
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

    flawless = body.total > 0 and body.good == body.total
    mult = MULTIPLIER[body.difficulty] if (flawless and body.model in MULT_MODELS) else 1
    xp = body.good * XP_PER_CORRECT * mult if first_today else 0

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
