"""
services/entitlements.py — Premium seviye (bronz/gümüş/altın) ve özellik kotası katmanı.

TEK YERDEN YÖNETİM: aşağıdaki FEATURES sözlüğü hangi özelliğin ücretsiz kotasını ve
hangi seviyeden itibaren açıldığını belirler. Rakamları değiştirmek için sadece burayı düzenle.

Seviye kuralları:
  - is_premium=false (veya süresi dolmuş) => None (ücretsiz)
  - is_premium=true ve premium_tier boş     => 'gold' (mağaza aboneliği / eski kayıtlar)
  - Bronz kota x2, Gümüş kota x4, Altın sınırsız. Her premium seviyede reklam yok (is_premium).
"""
from datetime import datetime
from zoneinfo import ZoneInfo

from fastapi import HTTPException

from app.core.database import supabase_admin

TR = ZoneInfo("Europe/Istanbul")
TIER_RANK = {None: 0, "bronze": 1, "silver": 2, "gold": 3}
QUOTA_MULT = {None: 1, "bronze": 2, "silver": 4, "gold": None}  # None => sınırsız

# kind="quota": ücretsiz kota (limit, period) | kind="lock": min_tier altında tamamen kapalı
FEATURES: dict[str, dict] = {
    "quiz_rounds":     {"kind": "quota", "limit": 20, "period": "day"},    # Quiz ve kelime oyunları
    "lexo_rounds":     {"kind": "quota", "limit": 20, "period": "day"},    # Lexo oyunları (her oyunun günlük turu)
    "telaffuz":        {"kind": "quota", "limit": 5,  "period": "day"},
    "exam_questions":  {"kind": "quota", "limit": 20, "period": "day"},    # Sınav hazırlık soruları
    "duels":           {"kind": "quota", "limit": 3,  "period": "day"},
    # Olta Düellosu: ücretsiz günde 3 maç, HERHANGİ bir premium seviyede sınırsız (Behçet, 15 Aralık 2026)
    "fishing":         {"kind": "quota", "limit": 3,  "period": "day", "premium_unlimited": True},
    "roleplay":        {"kind": "lock",  "min_tier": "gold"},               # Tamamen premium (yapay zekâ)
    "image_scan":      {"kind": "lock",  "min_tier": "silver"},
    "exam_full_mock":  {"kind": "lock",  "min_tier": "silver"},             # Tam deneme sınavları
    "detailed_report": {"kind": "lock",  "min_tier": "silver"},
    "league_create":   {"kind": "lock",  "min_tier": "bronze"},
    "study_notes":     {"kind": "total", "limit": 10},                      # toplam not sayısı (sayım çağıran yerde)
    "article_levels":  {"kind": "lock",  "min_tier": "bronze"},             # alt/üst seviye makale + tam arşiv
}
ARTICLE_FREE_ARCHIVE_WEEKS = 4

# Kelime Setlerim (24 Aralık 2026, Behçet: "premium paket sayılarını sen belirle").
# (set sayısı, toplam kart, Çalışma Planı sayısı) — None = sınırsız. Rakamları değiştirmek için sadece burayı düzenle.
# Paylaşım kodu ÜRETMEK en az bronz ister; bir koda KATILMAK ücretsizdir (yine de set/kart sınırları geçerli).
SET_LIMITS: dict[str | None, dict[str, int | None]] = {
    None:     {"sets": 3,    "cards": 100,  "plans": 1},
    "bronze": {"sets": 10,   "cards": 500,  "plans": 5},
    "silver": {"sets": 30,   "cards": 2000, "plans": 20},
    "gold":   {"sets": None, "cards": None, "plans": None},
}
SET_SHARE_MIN_TIER = "bronze"


def get_tier(user_id: str) -> str | None:
    r = (
        supabase_admin.table("profiles")
        .select("is_premium, premium_tier, premium_until")
        .eq("id", user_id)
        .single()
        .execute()
    )
    d = r.data or {}
    if not d.get("is_premium"):
        return None
    until = d.get("premium_until")
    if until:
        try:
            if datetime.fromisoformat(until) < datetime.now(TR):
                return None
        except ValueError:
            pass
    return d.get("premium_tier") or "gold"


def _period_key(period: str) -> str:
    now = datetime.now(TR)
    if period == "week":
        y, w, _ = now.isocalendar()
        return f"{y}-W{w:02d}"
    return now.date().isoformat()


def _limit_for(feature: str, tier: str | None) -> int | None:
    f = FEATURES[feature]
    mult = QUOTA_MULT[tier]
    if mult is None:
        return None
    if f.get("premium_unlimited") and tier is not None:
        return None
    return f["limit"] * mult


def _deny(feature: str, tier: str | None, **extra):
    raise HTTPException(
        status_code=403,
        detail={"code": "premium_required", "feature": feature, "tier": tier, **extra},
    )


def require_feature(user_id: str, feature: str) -> str | None:
    """Kilitli (lock) özellik için seviye kontrolü. Yetki yoksa 403 premium_required."""
    f = FEATURES[feature]
    tier = get_tier(user_id)
    if f["kind"] == "lock" and TIER_RANK[tier] < TIER_RANK[f["min_tier"]]:
        _deny(feature, tier, min_tier=f["min_tier"])
    return tier


def consume(user_id: str, feature: str, amount: int = 1) -> dict:
    """Kotalı özellik: kullanım hakkı varsa sayacı artırır, yoksa 403 quota_exceeded."""
    f = FEATURES[feature]
    tier = get_tier(user_id)
    limit = _limit_for(feature, tier)
    if limit is None:
        return {"tier": tier, "limit": None, "used": 0}
    key = _period_key(f["period"])
    row = (
        supabase_admin.table("feature_usage").select("used")
        .eq("user_id", user_id).eq("feature", feature).eq("period_key", key)
        .execute().data
    )
    used = row[0]["used"] if row else 0
    if used + amount > limit:
        raise HTTPException(
            status_code=403,
            detail={"code": "quota_exceeded", "feature": feature, "tier": tier,
                    "limit": limit, "used": used, "period": f["period"]},
        )
    supabase_admin.table("feature_usage").upsert(
        {"user_id": user_id, "feature": feature, "period_key": key, "used": used + amount}
    ).execute()
    return {"tier": tier, "limit": limit, "used": used + amount}


def quota_snapshot(user_id: str) -> dict:
    tier = get_tier(user_id)
    out: dict = {}
    for name, f in FEATURES.items():
        if f["kind"] == "quota":
            limit = _limit_for(name, tier)
            used = 0
            if limit is not None:
                row = (
                    supabase_admin.table("feature_usage").select("used")
                    .eq("user_id", user_id).eq("feature", name).eq("period_key", _period_key(f["period"]))
                    .execute().data
                )
                used = row[0]["used"] if row else 0
            out[name] = {"limit": limit, "used": used, "period": f["period"]}
        elif f["kind"] == "lock":
            out[name] = {"unlocked": TIER_RANK[tier] >= TIER_RANK[f["min_tier"]], "min_tier": f["min_tier"]}
        else:
            out[name] = {"limit": None if tier == "gold" else f["limit"] * (QUOTA_MULT[tier] or 1)}
    return {"tier": tier, "features": out}


def require_total(user_id: str, feature: str, current_count: int) -> None:
    """Toplam sayı sınırı (kind='total', ör. çalışma notu): mevcut sayı sınıra ulaştıysa 403 quota_exceeded."""
    f = FEATURES[feature]
    tier = get_tier(user_id)
    mult = QUOTA_MULT[tier]
    if mult is None:
        return
    limit = f["limit"] * mult
    if current_count >= limit:
        raise HTTPException(
            status_code=403,
            detail={"code": "quota_exceeded", "feature": feature, "tier": tier, "limit": limit, "used": current_count, "period": "total"},
        )


def set_limits(user_id: str) -> dict:
    """Kelime Setlerim sınırları: {'tier','sets','cards','plans'} (None = sınırsız)."""
    tier = get_tier(user_id)
    # Teach anlaşması etkin kurumun öğretmeni: ödevlerin temeli kelime seti olduğu için set/kart/plan sınırı yok.
    if tier != "gold" and is_teach_staff(user_id):
        return {"tier": tier, **SET_LIMITS["gold"]}
    return {"tier": tier, **SET_LIMITS[tier]}


def is_teach_staff(user_id: str) -> bool:
    """Kullanıcı, Teach anlaşması süren bir kurumda owner/admin/teacher mı?"""
    rows = supabase_admin.table("organization_members").select("org_id, role").eq("user_id", user_id).execute().data or []
    org_ids = [r["org_id"] for r in rows if r.get("role") in ("owner", "admin", "teacher")]
    if not org_ids:
        return False
    orgs = supabase_admin.table("organizations").select("teach_enabled, expires_at").in_("id", org_ids).execute().data or []
    now = datetime.now(TR)
    for o in orgs:
        if not o.get("teach_enabled"):
            continue
        expires = o.get("expires_at")
        if not expires or datetime.fromisoformat(str(expires)) >= now:
            return True
    return False


def require_set_room(user_id: str, kind: str, current: int, add: int = 1) -> None:
    """kind: 'sets' | 'cards' | 'plans'. current+add sınırı aşarsa 403 quota_exceeded (istemcide premium penceresi açılır)."""
    lim = set_limits(user_id)
    cap = lim[kind]
    if cap is not None and current + add > cap:
        raise HTTPException(
            status_code=403,
            detail={"code": "quota_exceeded", "feature": f"word_{kind}", "tier": lim["tier"],
                    "limit": cap, "used": current, "period": "total"},
        )


def require_set_share(user_id: str) -> None:
    tier = get_tier(user_id)
    if TIER_RANK[tier] < TIER_RANK[SET_SHARE_MIN_TIER]:
        _deny("word_set_share", tier, min_tier=SET_SHARE_MIN_TIER)
