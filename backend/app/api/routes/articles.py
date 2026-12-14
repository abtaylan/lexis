"""
backend/app/api/routes/articles.py

"Haftalik Makale" (8 Aralik 2026). Tablolar: migration 144 (weekly_articles, weekly_article_reads).
Her Pazartesi yayin; kullanicinin seviyesine gore satir sayisi: A1 8, A2 12, B1 16, B2 22, C1 30, C2 40.
Is akisi: draft_tr (Turkce onay taslagi) -> approved_tr (Behcet onayi) -> published (cevrildi, yayinda).
content semasi: { "<ogrenilen dil>": { title, levels:{A1:[..],..}, keywords:[{word, meanings:{tr:..}}],
                                        quiz:[{q, options, answer, why:{tr:..}}], closing } }
Ogrenilen dilde icerik yoksa "en" gosterilir; hic yayin yoksa istemci "yakinda" gosterir.
"""

from datetime import UTC, date, datetime
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from app.core.auth import get_current_admin, get_current_admin_full, get_current_user
from app.core.database import supabase_admin
from app.services import entitlements as ent
from app.services.xp_service import award_xp

router = APIRouter()

LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"]
LINE_COUNT = {"A1": 8, "A2": 12, "B1": 16, "B2": 22, "C1": 30, "C2": 40}
PUBLIC_LINES = 12  # uye olmayana gorunen en fazla satir
_TZ = ZoneInfo("Europe/Istanbul")
_COLS = "id, slug, week_no, publish_date, topic, title_tr, status, sources, content"


def _today() -> date:
    return datetime.now(_TZ).date()


def _norm_level(level: str | None) -> str:
    lv = (level or "").upper()
    return lv if lv in LEVELS else "A1"


def _user_ctx(user_id: str) -> dict:
    """Kullanicinin ogrenilen dili, ana dili ve guncel CEFR seviyesi (yoksa A1)."""
    prof = (
        supabase_admin.table("profiles").select("native_lang, learning_lang").eq("id", user_id).single().execute()
    ).data or {}
    lang = prof.get("learning_lang") or "en"
    ull = (
        supabase_admin.table("user_learning_languages")
        .select("current_level, placement_level")
        .eq("user_id", user_id)
        .eq("learning_lang", lang)
        .limit(1)
        .execute()
    ).data
    lv = None
    if ull:
        lv = ull[0].get("current_level") or ull[0].get("placement_level")
    return {"lang": lang, "native": prof.get("native_lang") or "tr", "level": _norm_level(lv)}


def _lang_content(article: dict, lang: str) -> tuple[str, dict | None]:
    c = article.get("content") or {}
    if lang in c:
        return lang, c[lang]
    if "en" in c:
        return "en", c["en"]
    return lang, None


def _shape(article: dict, lang: str, level: str, native: str, lines_limit: int | None = None) -> dict:
    used_lang, body = _lang_content(article, lang)
    if body is None:
        return {"available": False, "slug": article["slug"], "title_tr": article["title_tr"]}
    lines = (body.get("levels") or {}).get(level) or []
    if lines_limit:
        lines = lines[:lines_limit]
    return {
        "available": True,
        "slug": article["slug"],
        "week_no": article["week_no"],
        "publish_date": str(article["publish_date"]),
        "topic": article["topic"],
        "sources": article.get("sources"),
        "lang": used_lang,
        "level": level,
        "title": body.get("title"),
        "title_tr": article["title_tr"],
        "lines": lines,
        "line_counts": LINE_COUNT,
        "keywords": [
            {"word": k["word"], "meaning": (k.get("meanings") or {}).get(native) or (k.get("meanings") or {}).get("en") or ""}
            for k in (body.get("keywords") or [])
        ],
        "quiz": [
            {
                "q": q["q"],
                "options": q["options"],
                "answer": q["answer"],
                "why": (q.get("why") or {}).get(native) or (q.get("why") or {}).get("en") or "",
            }
            for q in (body.get("quiz") or [])
        ],
        "closing": body.get("closing"),
    }


def _published(slug: str | None = None):
    q = (
        supabase_admin.table("weekly_articles")
        .select(_COLS)
        .eq("status", "published")
        .lte("publish_date", str(_today()))
    )
    if slug:
        q = q.eq("slug", slug).limit(1)
    else:
        q = q.order("publish_date", desc=True)
    return q


# ---------------------------------------------------------------- herkese acik
@router.get("/public/{slug}")
async def public_article(slug: str, level: str = Query("A2"), lang: str = Query("en")):
    res = _published(slug).execute()
    if not res.data:
        raise HTTPException(404, "Makale bulunamadi")
    return _shape(res.data[0], lang, _norm_level(level), "tr", lines_limit=PUBLIC_LINES) | {"public": True}



def _gate_level(user_id: str, requested: str | None, my_level: str) -> None:
    """Kendi seviyesi dışındaki seviyeyi okumak Bronz+ özelliğidir."""
    if requested and _norm_level(requested) != my_level:
        ent.require_feature(user_id, "article_levels")


def _is_free(user_id: str) -> bool:
    return ent.get_tier(user_id) is None

# ---------------------------------------------------------------- kullanici
@router.get("/current")
async def current_article(level: str | None = Query(None), current_user=Depends(get_current_user)):
    ctx = _user_ctx(current_user.id)
    _gate_level(current_user.id, level, ctx["level"])
    res = _published().limit(1).execute()
    if not res.data:
        return {"available": False, "my_level": ctx["level"]}
    art = res.data[0]
    lv = _norm_level(level) if level else ctx["level"]
    out = _shape(art, ctx["lang"], lv, ctx["native"])
    read = (
        supabase_admin.table("weekly_article_reads").select("quiz_score").eq("user_id", current_user.id).eq("article_id", art["id"]).execute()
    ).data
    return out | {"my_level": ctx["level"], "completed": bool(read), "quiz_score": read[0]["quiz_score"] if read else None}


@router.get("")
async def archive(
    q: str | None = Query(None),
    date_from: date | None = Query(None),
    date_to: date | None = Query(None),
    topic: str | None = Query(None),
    current_user=Depends(get_current_user),
):
    ctx = _user_ctx(current_user.id)
    query = (
        supabase_admin.table("weekly_articles")
        .select("id, slug, week_no, publish_date, topic, title_tr, content")
        .eq("status", "published")
        .lte("publish_date", str(_today()))
        .order("publish_date", desc=True)
    )
    if date_from:
        query = query.gte("publish_date", str(date_from))
    if date_to:
        query = query.lte("publish_date", str(date_to))
    if topic and topic != "Hepsi":
        query = query.eq("topic", topic)
    if _is_free(current_user.id):
        from datetime import timedelta
        query = query.gte("publish_date", str(_today() - timedelta(weeks=ent.ARTICLE_FREE_ARCHIVE_WEEKS)))
    rows = query.execute().data or []
    reads = {
        r["article_id"]
        for r in (supabase_admin.table("weekly_article_reads").select("article_id").eq("user_id", current_user.id).execute().data or [])
    }
    s = (q or "").strip().lower()
    items = []
    for r in rows:
        _, body = _lang_content(r, ctx["lang"])
        title = (body or {}).get("title") or r["title_tr"]
        hay = " ".join([title, r["title_tr"], r["topic"], str(r["week_no"]), str(r["publish_date"]),
                        " ".join(k["word"] for k in ((body or {}).get("keywords") or []))]).lower()
        if s and s not in hay:
            continue
        items.append({"slug": r["slug"], "week_no": r["week_no"], "publish_date": str(r["publish_date"]),
                      "topic": r["topic"], "title": title, "title_tr": r["title_tr"], "read": r["id"] in reads})
    return {"items": items, "total": len(items), "my_level": ctx["level"]}


@router.get("/{slug}")
async def get_article(slug: str, level: str | None = Query(None), current_user=Depends(get_current_user)):
    ctx = _user_ctx(current_user.id)
    res = _published(slug).execute()
    if not res.data:
        raise HTTPException(404, "Makale bulunamadi")
    art = res.data[0]
    _gate_level(current_user.id, level, ctx["level"])
    if _is_free(current_user.id):
        from datetime import timedelta
        if date.fromisoformat(str(art["publish_date"])[:10]) < _today() - timedelta(weeks=ent.ARTICLE_FREE_ARCHIVE_WEEKS):
            ent.require_feature(current_user.id, "article_levels")  # tam arşiv Bronz+
    lv = _norm_level(level) if level else ctx["level"]
    read = (
        supabase_admin.table("weekly_article_reads").select("quiz_score").eq("user_id", current_user.id).eq("article_id", art["id"]).execute()
    ).data
    return _shape(art, ctx["lang"], lv, ctx["native"]) | {
        "my_level": ctx["level"], "completed": bool(read), "quiz_score": read[0]["quiz_score"] if read else None,
    }


class CompleteBody(BaseModel):
    level: str = "A1"
    quiz_score: int | None = Field(None, ge=0, le=3)


@router.post("/{slug}/complete")
async def complete_article(slug: str, body: CompleteBody, current_user=Depends(get_current_user)):
    res = _published(slug).execute()
    if not res.data:
        raise HTTPException(404, "Makale bulunamadi")
    art = res.data[0]
    exists = (
        supabase_admin.table("weekly_article_reads").select("article_id").eq("user_id", current_user.id).eq("article_id", art["id"]).execute()
    ).data
    if exists:
        return {"xp_gained": 0, "already": True}
    supabase_admin.table("weekly_article_reads").insert(
        {"user_id": current_user.id, "article_id": art["id"], "level": _norm_level(body.level), "quiz_score": body.quiz_score}
    ).execute()
    # Okuma 10 XP + quiz basina 3 XP (en fazla 9) -- sunucuda hesaplanir.
    xp = 10 + 3 * (body.quiz_score or 0)
    await award_xp(current_user.id, "article_read", amount=xp, source_id=art["id"])
    return {"xp_gained": xp, "already": False}


@router.post("/{slug}/words")
async def add_article_words(slug: str, current_user=Depends(get_current_user)):
    """Makalenin 5 anahtar kelimesini kullanicinin kelime listesine ekler (zaten ekli olanlar atlanir)."""
    ctx = _user_ctx(current_user.id)
    res = _published(slug).execute()
    if not res.data:
        raise HTTPException(404, "Makale bulunamadi")
    shaped = _shape(res.data[0], ctx["lang"], ctx["level"], ctx["native"])
    if not shaped.get("available"):
        raise HTTPException(404, "Bu dilde icerik yok")
    added, skipped = [], []
    for k in shaped["keywords"]:
        dup = (
            supabase_admin.table("words").select("id").eq("user_id", current_user.id).ilike("word", k["word"].strip()).execute()
        ).data
        if dup:
            skipped.append(k["word"])
            continue
        supabase_admin.table("words").insert({
            "user_id": current_user.id, "word": k["word"], "meaning": k["meaning"] or k["word"],
            "source_lang": shaped["lang"], "target_lang": ctx["native"], "list_type": "active",
            "next_review_at": datetime.now(UTC).isoformat(),
        }).execute()
        added.append(k["word"])
    return {"added": added, "skipped": skipped}


# ---------------------------------------------------------------- admin
class UpsertBody(BaseModel):
    slug: str
    week_no: int
    publish_date: date
    topic: str
    title_tr: str
    sources: str | None = None
    draft_tr: dict | None = None
    content: dict | None = None
    status: str | None = Field(None, pattern="^(draft_tr|approved_tr|published)$")


REQUIRED_LANGS = ["en", "ar", "fr", "de", "es", "ru", "zh", "it"]


def _check_content(content: dict | None) -> dict:
    """Yayin icin icerik kontrolu: 8 dilin hepsi, satir sayilari, 5 kelime, 3 quiz. {missing, issues} doner."""
    content = content or {}
    missing = [lg for lg in REQUIRED_LANGS if lg not in content]
    issues: list[str] = []
    for lg in REQUIRED_LANGS:
        body = content.get(lg)
        if not body:
            continue
        levels = body.get("levels") or {}
        for lv, n in LINE_COUNT.items():
            got = len(levels.get(lv) or [])
            if got != n:
                issues.append(f"{lg} {lv}: {got}/{n} satir")
        if len(body.get("keywords") or []) != 5:
            issues.append(f"{lg}: 5 kelime degil")
        if len(body.get("quiz") or []) != 3:
            issues.append(f"{lg}: 3 quiz degil")
    return {"missing": missing, "issues": issues, "ready": not missing and not issues}


@router.get("/admin/list")
async def admin_list(admin=Depends(get_current_admin)):
    res = (
        supabase_admin.table("weekly_articles")
        .select("slug, week_no, publish_date, topic, title_tr, status, published_at, content")
        .order("publish_date", desc=True)
        .execute()
    )
    items = []
    for r in res.data or []:
        chk = _check_content(r.pop("content", None))
        r["langs_ready"] = len(REQUIRED_LANGS) - len(chk["missing"])
        r["langs_total"] = len(REQUIRED_LANGS)
        r["ready"] = chk["ready"]
        items.append(r)
    return {"items": items}


@router.get("/admin/{slug}")
async def admin_get(slug: str, admin=Depends(get_current_admin)):
    res = supabase_admin.table("weekly_articles").select("*").eq("slug", slug).limit(1).execute()
    if not res.data:
        raise HTTPException(404, "Makale bulunamadi")
    return res.data[0] | {"check": _check_content(res.data[0].get("content"))}


@router.post("/admin/upsert")
async def admin_upsert(body: UpsertBody, admin=Depends(get_current_admin_full)):
    data = body.model_dump(exclude_none=True)
    data["publish_date"] = str(body.publish_date)
    if body.status == "published":
        data["published_at"] = datetime.now(UTC).isoformat()
    res = supabase_admin.table("weekly_articles").upsert(data, on_conflict="slug").execute()
    return res.data[0] if res.data else {"ok": True}


class StatusBody(BaseModel):
    status: str = Field(..., pattern="^(draft_tr|approved_tr|published)$")


@router.post("/admin/{slug}/status")
async def admin_status(slug: str, body: StatusBody, admin=Depends(get_current_admin_full)):
    upd: dict = {"status": body.status}
    if body.status == "published":
        upd["published_at"] = datetime.now(UTC).isoformat()
    res = supabase_admin.table("weekly_articles").update(upd).eq("slug", slug).execute()
    if not res.data:
        raise HTTPException(404, "Makale bulunamadi")
    return res.data[0]


class PublishBody(BaseModel):
    now: bool = False  # True: yayin tarihi gelecekteyse bugune cek (hemen gorunur)


@router.post("/admin/{slug}/publish")
async def admin_publish(slug: str, body: PublishBody, admin=Depends(get_current_admin_full)):
    """Onayla + yayinla (tek adim). 8 dilin hepsi ve satir sayilari tam degilse reddeder."""
    res = supabase_admin.table("weekly_articles").select("*").eq("slug", slug).limit(1).execute()
    if not res.data:
        raise HTTPException(404, "Makale bulunamadi")
    art = res.data[0]
    if art["status"] == "published":
        raise HTTPException(409, "Makale zaten yayinda")
    chk = _check_content(art.get("content"))
    if not chk["ready"]:
        raise HTTPException(
            422,
            {"message": "Icerik eksik, yayinlanamaz", "missing": chk["missing"], "issues": chk["issues"]},
        )
    upd: dict = {"status": "published", "published_at": datetime.now(UTC).isoformat()}
    if body.now and date.fromisoformat(str(art["publish_date"])[:10]) > _today():
        taken = (
            supabase_admin.table("weekly_articles").select("slug").eq("publish_date", str(_today())).neq("slug", slug).execute()
        ).data
        if taken:
            raise HTTPException(409, f"Bugunun tarihi baska bir makalede kullaniliyor ({taken[0]['slug']})")
        upd["publish_date"] = str(_today())
    out = supabase_admin.table("weekly_articles").update(upd).eq("slug", slug).execute()
    return out.data[0] if out.data else {"ok": True}


@router.post("/admin/{slug}/unpublish")
async def admin_unpublish(slug: str, admin=Depends(get_current_admin_full)):
    """Yayindan kaldirir (taslaga doner; kullanicilar gormez)."""
    res = supabase_admin.table("weekly_articles").update({"status": "draft_tr", "published_at": None}).eq("slug", slug).execute()
    if not res.data:
        raise HTTPException(404, "Makale bulunamadi")
    return res.data[0]


@router.delete("/admin/{slug}")
async def admin_delete(slug: str, admin=Depends(get_current_admin_full)):
    """Sadece yayinda OLMAYAN taslagi siler."""
    res = supabase_admin.table("weekly_articles").select("status").eq("slug", slug).limit(1).execute()
    if not res.data:
        raise HTTPException(404, "Makale bulunamadi")
    if res.data[0]["status"] == "published":
        raise HTTPException(409, "Yayindaki makale silinemez; once yayindan kaldir")
    supabase_admin.table("weekly_articles").delete().eq("slug", slug).execute()
    return {"ok": True}
