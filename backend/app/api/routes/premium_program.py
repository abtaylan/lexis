"""
api/routes/premium_program.py — Premium seviyeleri, kurum kodları, sosyal medya takip doğrulaması.

Akış (kurum kodu):
  1) Kullanıcı kodu girer  -> POST /redeem  (kayıt 'pending_social'; kod require_social ise premium HENÜZ verilmez)
  2) YouTube + Instagram takip kanıtı gönderir -> POST /social/{platform} (ekran görüntüsü + kullanıcı adı)
  3) Admin kanıtları onaylar -> POST /admin/claims/{id}/review ; iki platform da 'verified' olunca premium otomatik açılır
Sosyal medya TEK BAŞINA premium vermez (kullanıcı kararı, 8 Aralık 2026).
Tüm hediye seviyeleri yıllık (365 gün) verilir; daha yüksek seviye/uzun süre ASLA düşürülmez.
"""
import logging
import secrets
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from pydantic import BaseModel, Field

from app.core.auth import get_current_admin, get_current_admin_full, get_current_user
from app.core.database import supabase_admin
from app.services import entitlements as ent
from app.services.auth_users import list_all_auth_users

logger = logging.getLogger(__name__)

router = APIRouter()
PLATFORMS = ("youtube", "instagram")
BUCKET = "social-proofs"
MAX_PROOF_BYTES = 5 * 1024 * 1024


def _now() -> datetime:
    return datetime.now(UTC)


def grant_tier(user_id: str, tier: str, days: int, source: str) -> dict:
    """Seviye/süre verir; mevcut daha yüksek seviye veya daha uzun süre varsa düşürmez."""
    p = (
        supabase_admin.table("profiles").select("is_premium, premium_tier, premium_until")
        .eq("id", user_id).single().execute().data
    ) or {}
    cur_tier = ent.get_tier(user_id)
    cur_until = None
    if p.get("premium_until"):
        cur_until = datetime.fromisoformat(p["premium_until"])
    base = cur_until if cur_until and cur_until > _now() and cur_tier else _now()
    new_until = base + timedelta(days=days)
    keep_tier = tier if ent.TIER_RANK[tier] >= ent.TIER_RANK[cur_tier] else cur_tier
    upd = {"is_premium": True, "premium_until": new_until.isoformat(), "premium_tier": keep_tier}
    if not cur_tier or ent.TIER_RANK[tier] >= ent.TIER_RANK[cur_tier]:
        upd["premium_source"] = source
    supabase_admin.table("profiles").update(upd).eq("id", user_id).execute()
    return {"tier": keep_tier, "until": new_until.isoformat()}


def try_activate(user_id: str) -> bool:
    """Bekleyen kurum kodu kaydı + iki platform da doğrulandıysa premium'u açar."""
    red = (
        supabase_admin.table("code_redemptions").select("id, code_id, status")
        .eq("user_id", user_id).execute().data
    )
    if not red or red[0]["status"] != "pending_social":
        return False
    claims = supabase_admin.table("social_claims").select("platform, status").eq("user_id", user_id).execute().data or []
    ok = {c["platform"] for c in claims if c["status"] == "verified"}
    if not all(pl in ok for pl in PLATFORMS):
        return False
    code = supabase_admin.table("institution_codes").select("tier, duration_days").eq("id", red[0]["code_id"]).single().execute().data
    grant_tier(user_id, code["tier"], code["duration_days"], "institution")
    supabase_admin.table("code_redemptions").update(
        {"status": "active", "activated_at": _now().isoformat()}
    ).eq("id", red[0]["id"]).execute()
    return True


@router.get("/me")
async def my_status(current_user=Depends(get_current_user)):
    uid = current_user.id
    snap = ent.quota_snapshot(uid)
    p = supabase_admin.table("profiles").select("premium_until, premium_source").eq("id", uid).single().execute().data or {}
    red = supabase_admin.table("code_redemptions").select("status, code_id").eq("user_id", uid).execute().data
    claims = supabase_admin.table("social_claims").select("platform, status, note").eq("user_id", uid).execute().data or []
    redemption = None
    if red:
        c = supabase_admin.table("institution_codes").select("org_name, tier, require_social").eq("id", red[0]["code_id"]).single().execute().data
        redemption = {"status": red[0]["status"], "org_name": c["org_name"], "tier": c["tier"], "require_social": c["require_social"]}
    return {
        **snap,
        "until": p.get("premium_until") if snap["tier"] else None,
        "source": p.get("premium_source") if snap["tier"] else None,
        "redemption": redemption,
        "claims": {c["platform"]: {"status": c["status"], "note": c.get("note")} for c in claims},
    }


class RedeemBody(BaseModel):
    code: str = Field(min_length=4, max_length=40)


@router.post("/redeem")
async def redeem(body: RedeemBody, current_user=Depends(get_current_user)):
    uid = current_user.id
    code = body.code.strip().upper()
    row = supabase_admin.table("institution_codes").select("*").eq("code", code).execute().data
    if not row or not row[0]["active"]:
        raise HTTPException(404, "Kod geçersiz.")
    c = row[0]
    if c["expires_at"] and datetime.fromisoformat(c["expires_at"]) < _now():
        raise HTTPException(400, "Bu kodun süresi dolmuş.")
    if c["used_count"] >= c["max_uses"]:
        raise HTTPException(400, "Bu kodun kullanım hakkı dolmuş.")
    if supabase_admin.table("code_redemptions").select("id").eq("user_id", uid).execute().data:
        raise HTTPException(400, "Hesabında zaten bir kurum kodu kullanılmış.")
    status = "pending_social" if c["require_social"] else "active"
    supabase_admin.table("code_redemptions").insert(
        {"code_id": c["id"], "user_id": uid, "status": status,
         "activated_at": None if c["require_social"] else _now().isoformat()}
    ).execute()
    supabase_admin.table("institution_codes").update({"used_count": c["used_count"] + 1}).eq("id", c["id"]).execute()
    if not c["require_social"]:
        grant_tier(uid, c["tier"], c["duration_days"], "institution")
    return {"status": status, "org_name": c["org_name"], "tier": c["tier"], "require_social": c["require_social"]}


@router.post("/social/{platform}")
async def submit_claim(
    platform: str,
    handle: str = Form(..., min_length=2, max_length=60),
    proof: UploadFile = File(...),
    current_user=Depends(get_current_user),
):
    if platform not in PLATFORMS:
        raise HTTPException(400, "Platform geçersiz.")
    uid = current_user.id
    if not supabase_admin.table("code_redemptions").select("id").eq("user_id", uid).execute().data:
        raise HTTPException(400, "Önce kurum kodunu girmelisin.")
    h = handle.strip().lstrip("@").lower()
    dup = (
        supabase_admin.table("social_claims").select("user_id")
        .eq("platform", platform).eq("handle", h).eq("status", "verified").neq("user_id", uid).execute().data
    )
    if dup:
        raise HTTPException(400, "Bu kullanıcı adı başka bir hesapta doğrulanmış.")
    data = await proof.read()
    if not data or len(data) > MAX_PROOF_BYTES:
        raise HTTPException(400, "Görsel boş veya 5 MB'tan büyük.")
    if (proof.content_type or "") not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(400, "Sadece JPG/PNG/WEBP kabul edilir.")
    ext = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}[proof.content_type]
    path = f"{uid}/{platform}-{int(_now().timestamp())}.{ext}"
    supabase_admin.storage.from_(BUCKET).upload(path, data, {"content-type": proof.content_type})
    existing = supabase_admin.table("social_claims").select("id, status").eq("user_id", uid).eq("platform", platform).execute().data
    if existing and existing[0]["status"] == "verified":
        return {"status": "verified"}
    payload = {"user_id": uid, "platform": platform, "handle": h, "method": "screenshot",
               "proof_path": path, "status": "pending", "note": None, "reviewed_by": None, "reviewed_at": None}
    if existing:
        supabase_admin.table("social_claims").update(payload).eq("id", existing[0]["id"]).execute()
    else:
        supabase_admin.table("social_claims").insert(payload).execute()
    return {"status": "pending"}


# ── Admin ───────────────────────────────────────────────────────────────
class CodeCreate(BaseModel):
    org_name: str = Field(min_length=2, max_length=100)
    tier: str = Field(pattern="^(bronze|silver|gold)$")
    count: int = Field(default=1, ge=1, le=500)       # kaç ayrı kod üretilsin
    max_uses: int = Field(default=100, ge=1, le=100000)  # her kod kaç kişi kullanabilir
    duration_days: int = Field(default=365, ge=30, le=730)
    require_social: bool = False
    expires_at: str | None = None
    prefix: str | None = Field(default=None, max_length=8)


@router.post("/admin/codes")
async def admin_create_codes(body: CodeCreate, admin=Depends(get_current_admin_full)):
    prefix = (body.prefix or body.tier[:1]).upper()
    out = []
    for _ in range(body.count):
        code = f"{prefix}-{secrets.token_hex(3).upper()}-{secrets.token_hex(2).upper()}"
        out.append({
            "code": code, "org_name": body.org_name, "tier": body.tier, "duration_days": body.duration_days,
            "max_uses": body.max_uses, "require_social": body.require_social,
            "expires_at": body.expires_at, "created_by": admin.id,
        })
    supabase_admin.table("institution_codes").insert(out).execute()
    return {"codes": [o["code"] for o in out], "tier": body.tier, "org_name": body.org_name}


@router.get("/admin/codes")
async def admin_list_codes(admin=Depends(get_current_admin_full)):
    rows = supabase_admin.table("institution_codes").select("*").order("created_at", desc=True).limit(500).execute().data
    return {"items": rows or []}


@router.post("/admin/codes/{code_id}/active")
async def admin_set_code_active(code_id: str, active: bool, admin=Depends(get_current_admin_full)):
    supabase_admin.table("institution_codes").update({"active": active}).eq("id", code_id).execute()
    return {"ok": True}


@router.get("/admin/claims")
async def admin_list_claims(status: str = "pending", admin=Depends(get_current_admin_full)):
    rows = (
        supabase_admin.table("social_claims").select("*").eq("status", status)
        .order("created_at").limit(200).execute().data
    ) or []
    for r in rows:
        try:
            r["proof_url"] = supabase_admin.storage.from_(BUCKET).create_signed_url(r["proof_path"], 3600)["signedURL"]
        except Exception:
            r["proof_url"] = None
        prof = supabase_admin.table("profiles").select("username").eq("id", r["user_id"]).execute().data
        r["user"] = (prof or [{}])[0]
    return {"items": rows}


class ReviewBody(BaseModel):
    approve: bool
    note: str | None = None


@router.post("/admin/claims/{claim_id}/review")
async def admin_review_claim(claim_id: str, body: ReviewBody, admin=Depends(get_current_admin_full)):
    c = supabase_admin.table("social_claims").select("user_id").eq("id", claim_id).execute().data
    if not c:
        raise HTTPException(404, "Kayıt yok.")
    supabase_admin.table("social_claims").update({
        "status": "verified" if body.approve else "rejected", "note": body.note,
        "reviewed_by": admin.id, "reviewed_at": _now().isoformat(),
    }).eq("id", claim_id).execute()
    activated = try_activate(c[0]["user_id"]) if body.approve else False
    return {"ok": True, "premium_activated": activated}


class RevokeBody(BaseModel):
    # True: kurum kodu kaydı ve takip kanıtları da silinir (kod tekrar kullanılabilir,
    # kullanıcı baştan test edebilir). False: sadece premium kapatılır.
    reset_code: bool = True


@router.post("/admin/subscribers/{user_id}/revoke")
async def admin_revoke_premium(user_id: str, body: RevokeBody, admin=Depends(get_current_admin_full)):
    """Test/destek için kullanıcının premium'unu admin panelinden kaldırır.

    NOT: Mağaza (App Store/Google Play) aboneliği varsa mağazada yenilenmeye devam eder;
    burada yalnızca Lexis tarafındaki kayıt kapatılır (store_active uyarısı döner).
    """
    prof = supabase_admin.table("profiles").select("id").eq("id", user_id).execute().data
    if not prof:
        raise HTTPException(404, "Kullanıcı yok.")
    supabase_admin.table("profiles").update(
        {"is_premium": False, "premium_until": None, "premium_tier": None, "premium_source": None}
    ).eq("id", user_id).execute()

    active_subs = (
        supabase_admin.table("subscriptions").select("id, store")
        .eq("user_id", user_id).eq("status", "active").execute().data
    ) or []
    if active_subs:
        supabase_admin.table("subscriptions").update(
            {"status": "cancelled", "cancelled_at": _now().isoformat()}
        ).eq("user_id", user_id).eq("status", "active").execute()
    store_active = any(sb.get("store") in ("ios", "android") for sb in active_subs)

    reset = {"redemptions": 0, "claims": 0}
    if body.reset_code:
        reds = supabase_admin.table("code_redemptions").select("id, code_id").eq("user_id", user_id).execute().data or []
        for r in reds:
            code = supabase_admin.table("institution_codes").select("used_count").eq("id", r["code_id"]).execute().data
            if code:
                supabase_admin.table("institution_codes").update(
                    {"used_count": max(0, (code[0].get("used_count") or 0) - 1)}
                ).eq("id", r["code_id"]).execute()
            supabase_admin.table("code_redemptions").delete().eq("id", r["id"]).execute()
        reset["redemptions"] = len(reds)
        claims = supabase_admin.table("social_claims").select("id, proof_path").eq("user_id", user_id).execute().data or []
        for c in claims:
            if c.get("proof_path"):
                try:
                    supabase_admin.storage.from_(BUCKET).remove([c["proof_path"]])
                except Exception:
                    logger.warning("kanit dosyasi silinemedi", exc_info=True)
            supabase_admin.table("social_claims").delete().eq("id", c["id"]).execute()
        reset["claims"] = len(claims)
    return {"ok": True, "store_active": store_active, "reset": reset}


@router.get("/admin/subscribers")
async def admin_list_subscribers(
    q: str = "",
    tier: str = "",
    source: str = "",
    state: str = "all",
    admin=Depends(get_current_admin),
):
    """Premium/abone kullanıcıların salt-okunur listesi (mağaza aboneliği, kurum kodu, elle verilen).

    state: all | active | expiring (14 gün içinde bitecek) | expired
    Kaynak: profiles.is_premium/premium_until/premium_tier/premium_source + subscriptions (mağaza)
    + code_redemptions/institution_codes (kurum kodu). Botlar hariç.
    """
    now = _now()
    soon = now + timedelta(days=14)

    subs = (
        supabase_admin.table("subscriptions").select("*")
        .order("created_at", desc=True).limit(2000).execute().data
    ) or []
    subs_by_user: dict[str, list[dict]] = {}
    for sb in subs:
        subs_by_user.setdefault(sb["user_id"], []).append(sb)

    prem = (
        supabase_admin.table("profiles")
        .select("id, username, display_name, created_at, is_premium, premium_until, premium_tier, premium_source, is_bot")
        .eq("is_premium", True).limit(2000).execute().data
    ) or []
    seen = {p["id"] for p in prem}
    extra_ids = [uid for uid in subs_by_user if uid not in seen]
    if extra_ids:
        extra = (
            supabase_admin.table("profiles")
            .select("id, username, display_name, created_at, is_premium, premium_until, premium_tier, premium_source, is_bot")
            .in_("id", extra_ids).execute().data
        ) or []
        prem += extra
    prem = [p for p in prem if not p.get("is_bot")]

    ids = [p["id"] for p in prem]
    redemptions: dict[str, dict] = {}
    if ids:
        reds = (
            supabase_admin.table("code_redemptions").select("user_id, status, redeemed_at, activated_at, code_id")
            .in_("user_id", ids).execute().data
        ) or []
        code_ids = list({r["code_id"] for r in reds})
        codes = {}
        if code_ids:
            for c in (
                supabase_admin.table("institution_codes").select("id, code, org_name, tier")
                .in_("id", code_ids).execute().data
            ) or []:
                codes[c["id"]] = c
        for r in reds:
            c = codes.get(r["code_id"]) or {}
            redemptions[r["user_id"]] = {
                "status": r["status"], "redeemed_at": r["redeemed_at"], "activated_at": r["activated_at"],
                "code": c.get("code"), "org_name": c.get("org_name"),
            }

    email_map: dict[str, str] = {}
    try:
        for u in list_all_auth_users():
            email_map[u.id] = u.email or ""
    except Exception:
        logger.warning("auth kullanici listesi alinamadi", exc_info=True)

    items = []
    for p in prem:
        until = None
        if p.get("premium_until"):
            try:
                until = datetime.fromisoformat(p["premium_until"])
            except ValueError:
                until = None
        active = bool(p.get("is_premium")) and (until is None or until > now)
        expiring = active and until is not None and until <= soon
        st = "expiring" if expiring else ("active" if active else "expired")
        usubs = subs_by_user.get(p["id"], [])
        last_sub = usubs[0] if usubs else None
        src = p.get("premium_source") or ("store" if last_sub else None)
        items.append({
            "user_id": p["id"],
            "username": p.get("username"),
            "display_name": p.get("display_name"),
            "email": email_map.get(p["id"], ""),
            "created_at": p.get("created_at"),
            "tier": p.get("premium_tier") or ("gold" if p.get("is_premium") else None),
            "source": src,
            "premium_until": p.get("premium_until"),
            "state": st,
            "subscription": ({
                "store": last_sub.get("store"), "plan_code": last_sub.get("plan_code"),
                "status": last_sub.get("status"), "product_id": last_sub.get("iap_product_id"),
                "current_period_end": last_sub.get("current_period_end"),
                "cancelled_at": last_sub.get("cancelled_at"), "created_at": last_sub.get("created_at"),
            } if last_sub else None),
            "subscription_count": len(usubs),
            "redemption": redemptions.get(p["id"]),
        })

    summary = {
        "total": len(items),
        "active": sum(1 for i in items if i["state"] in ("active", "expiring")),
        "expiring": sum(1 for i in items if i["state"] == "expiring"),
        "expired": sum(1 for i in items if i["state"] == "expired"),
        "by_tier": {}, "by_source": {},
    }
    for i in items:
        if i["state"] == "expired":
            continue
        summary["by_tier"][i["tier"] or "-"] = summary["by_tier"].get(i["tier"] or "-", 0) + 1
        summary["by_source"][i["source"] or "-"] = summary["by_source"].get(i["source"] or "-", 0) + 1

    ql = q.strip().lower()
    out = []
    for i in items:
        if tier and i["tier"] != tier:
            continue
        if source and i["source"] != source:
            continue
        if state == "active" and i["state"] not in ("active", "expiring"):
            continue
        if state == "expiring" and i["state"] != "expiring":
            continue
        if state == "expired" and i["state"] != "expired":
            continue
        if ql and ql not in f"{i['username'] or ''} {i['display_name'] or ''} {i['email'] or ''}".lower():
            continue
        out.append(i)
    out.sort(key=lambda i: (i["state"] == "expired", i["premium_until"] or "9999"))
    return {"items": out[:500], "summary": summary}
