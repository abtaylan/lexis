"""
backend/app/services/level_goal_service.py

Kullanici istegi (3 Kasim 2026): "Ana sayfamizda ... ilerleme durumumuzu
gormemiz lazim yuzdesel olarak -- ana seviye durumumuz, ardindan ulasmak
istedigimiz seviye. Bu yuzdenin ilerlemesi haftalik seviye sinavlari,
oyunlardan elde edilen puanlar, calisma programindaki ilerlememiz gibi
seylere gore ilerleyecek."

TASARIM: "yolculuk" placement_level'da (ilk seviye tespit sinavi sonucu)
baslar, target_level'da (kullanicinin sectigi hedef, bkz. migration
093_level_goal.sql) biter. Toplam adim sayisi bu ikisi arasindaki CEFR
kademe farkidir. current_level (level_assessment_service.py tarafindan
periyodik olarak guncellenen "su anki" seviye) placement'tan kac kademe
yukseldigini gosterir -- bunlar TAMAMLANMIS adimlardir.

Yuzde artik BIR SONRAKI seviyeye hazirligi gosterir (27 Aralik 2026); hesap
ve zamanla solma kurallari level_progress.py dosyasinda.

Her iki ana durum da (henuz hedef secilmemis / henuz hic seviye tespit
sinavi yapilmamis) "available/needs_target" bayraklariyla ayirt edilir --
frontend bu durumlarda widget'i "hedef sec" ya da "once seviye tespit
sinavini coz" cagrisina cevirir.
"""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Any

from app.core.database import supabase_admin
from app.services import level_progress
from app.services.level_assessment_service import LEVEL_TO_BAND

CEFR_LEVEL_ORDER: list[str] = ["a1", "a2", "b1", "b2", "c1", "c2"]
CEFR_LEVEL_NAMES_TR: dict[str, str] = {
    "a1": "Başlangıç", "a2": "Temel", "b1": "Orta", "b2": "Orta-Üstü",
    "c1": "İleri", "c2": "Uzman",
}

# Eski uygulama surumlerindeki kartin "Oyun puanlari" satiri icin.
GAME_XP_30D_TARGET = 900
GAME_SCORE_LOOKBACK_DAYS = 30


def _idx(level: str) -> int:
    return CEFR_LEVEL_ORDER.index(level)


def _suggest_target(current_or_placement: str) -> str:
    """Henuz hedef secilmemisse widget'ta on-secili gosterilecek makul bir
    varsayilan: su anki seviyeden 2 kademe yukarisi (tavana carparsa C2)."""
    idx = min(len(CEFR_LEVEL_ORDER) - 1, _idx(current_or_placement) + 2)
    return CEFR_LEVEL_ORDER[idx]


def _learning_lang_row(user_id: str, learning_lang: str) -> dict[str, Any] | None:
    rows = (
        supabase_admin.table("user_learning_languages")
        .select("current_level, placement_level, target_level")
        .eq("user_id", user_id)
        .eq("learning_lang", learning_lang)
        .execute()
        .data
    ) or []
    return rows[0] if rows else None


def _game_score_component(user_id: str) -> tuple[float, int]:
    """Son GAME_SCORE_LOOKBACK_DAYS gundeki oyun XP'si -- (0..1 oran, ham XP).

    Not: xp_events.learning_lang tasimiyor (bkz. dosya basi docstring'i) --
    bu yuzden kullanicinin TUM ogrenme dillerindeki oyun XP'si birlikte
    sayiliyor. Birden fazla dil ogrenen kullanicilar icin bu bir
    basitlestirme (bilinen sinirlama) -- tek dilli kullanicilarin (buyuk
    cogunluk) icin tam dogru."""
    since_iso = (datetime.now(UTC) - timedelta(days=GAME_SCORE_LOOKBACK_DAYS)).isoformat()
    rows = (
        supabase_admin.table("xp_events")
        .select("amount, source_type")
        .eq("user_id", user_id)
        .gte("created_at", since_iso)
        .execute()
        .data
    ) or []
    game_xp = sum(r["amount"] for r in rows if (r.get("source_type") or "").startswith("game_"))
    ratio = min(1.0, game_xp / GAME_XP_30D_TARGET) if GAME_XP_30D_TARGET else 0.0
    return ratio, game_xp


def get_level_goal(user_id: str, learning_lang: str) -> dict[str, Any]:
    row = _learning_lang_row(user_id, learning_lang)
    placement = (row or {}).get("placement_level")
    current = (row or {}).get("current_level") or placement
    target = (row or {}).get("target_level")

    if not placement or not current:
        return {
            "available": False,
            "reason": "no_placement",
            "learning_lang": learning_lang,
        }

    if not target:
        return {
            "available": True,
            "needs_target": True,
            "learning_lang": learning_lang,
            "placement_level": placement,
            "current_level": current,
            "current_level_name": CEFR_LEVEL_NAMES_TR.get(current),
            "target_level": None,
            "suggested_target_level": _suggest_target(current),
        }

    base_idx = _idx(placement)
    current_idx = _idx(current)
    target_idx = _idx(target)
    reached = target_idx <= current_idx
    total_steps = max(1, target_idx - base_idx)
    completed_steps = total_steps if reached else max(0, current_idx - base_idx)

    progress = level_progress.get_progress(user_id, learning_lang, LEVEL_TO_BAND.get(current))
    _, game_xp = _game_score_component(user_id)
    program = progress["program"]

    return {
        "available": True,
        "needs_target": False,
        "learning_lang": learning_lang,
        "placement_level": placement,
        "current_level": current,
        "current_level_name": CEFR_LEVEL_NAMES_TR.get(current),
        "target_level": target,
        "target_level_name": CEFR_LEVEL_NAMES_TR.get(target),
        "next_level": None if reached else CEFR_LEVEL_ORDER[current_idx + 1],
        "percent": 100 if reached else progress["percent"],
        "completed_steps": completed_steps,
        "total_steps": total_steps,
        "progress": progress,
        # Eski uygulama surumleri (1.1.3 ve oncesi) bu alani okuyor.
        "breakdown": {
            "exam_accuracy_pct": progress["accuracy"]["pct"],
            "exam_attempts": progress["accuracy"]["total"],
            "game_score_pct": round(min(1.0, game_xp / GAME_XP_30D_TARGET) * 100),
            "game_xp_30d": game_xp,
            "study_program_pct": program["pct"] if program else 0,
            "study_program_topics_completed": program["done"] if program else None,
            "study_program_topics_total": program["due"] if program else None,
        },
    }


def set_target_level(user_id: str, learning_lang: str, target_level: str) -> dict[str, Any]:
    if target_level not in CEFR_LEVEL_ORDER:
        raise ValueError("Geçersiz seviye.")

    row = _learning_lang_row(user_id, learning_lang)
    if not row:
        raise ValueError("Bu dili henüz öğrenmiyorsun.")
    current = row.get("current_level") or row.get("placement_level")
    if current and _idx(target_level) <= _idx(current):
        raise ValueError("Hedef seviye, şu anki seviyenden daha ileri olmalı.")

    supabase_admin.table("user_learning_languages").update(
        {"target_level": target_level, "target_level_set_at": datetime.now(UTC).isoformat()}
    ).eq("user_id", user_id).eq("learning_lang", learning_lang).execute()

    return get_level_goal(user_id, learning_lang)
