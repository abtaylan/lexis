"""
backend/app/api/routes/news.py

"News in Lexis" (28 Aralik 2026). Tablo: news_articles (migration 189).
Herkese acik, giris gerektirmez: lexiswords.com/news. Admin: taslagi okuyup yayinlar.
content semasi: { "<dil>": { title, levels: { "1"|"2"|"3": { text:[..], words:[{w,d}], q } } } }
"""

from datetime import UTC, date, datetime
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.auth import get_current_admin, get_current_admin_full
from app.core.database import supabase_admin

router = APIRouter()

LANGS = ["tr", "en", "ar", "ru", "de", "fr", "es", "it", "ja", "pt", "nl", "ko", "zh"]
LEVELS = ["1", "2", "3"]
PAGE_SIZE = 12
CATEGORIES = [
    "science", "space", "nature", "animals", "technology", "health", "sports", "culture", "history", "society", "world",
]
_TZ = ZoneInfo("Europe/Istanbul")
_COLS = "slug, publish_date, category, title_tr, sources, content"


def _today() -> str:
    return datetime.now(_TZ).date().isoformat()


def _lang(lang: str) -> str:
    lg = (lang or "").lower()
    return lg if lg in LANGS else "en"


def _level(level: str) -> str:
    return level if level in LEVELS else "1"


def _published():
    return (
        supabase_admin.table("news_articles")
        .select(_COLS)
        .eq("status", "published")
        .lte("publish_date", _today())
    )


def _month_range(month: str | None) -> tuple[str, str] | None:
    """'2026-12' -> ('2026-12-01', '2027-01-01'); gecersizse None."""
    try:
        first = date.fromisoformat(f"{month}-01")
    except ValueError:
        return None
    nxt = first.replace(year=first.year + 1, month=1) if first.month == 12 else first.replace(month=first.month + 1)
    return first.isoformat(), nxt.isoformat()


def _search_term(q: str | None) -> str:
    """ilike deseninde anlami olan karakterleri at."""
    return " ".join("".join(c for c in (q or "")[:60] if c not in "%_*,()\\\"").split())


def _summary(row: dict, lang: str, level: str) -> dict:
    """Liste karti. Istenen dilde icerik yoksa available=False (istemci 'yakinda' gosterir)."""
    body = (row.get("content") or {}).get(lang)
    base = {"slug": row["slug"], "publish_date": str(row["publish_date"]), "category": row["category"]}
    if not body:
        return base | {"available": False, "title": None, "excerpt": None}
    text = ((body.get("levels") or {}).get(level) or {}).get("text") or []
    return base | {"available": True, "title": body.get("title"), "excerpt": text[0] if text else ""}


@router.get("/public")
async def public_list(
    lang: str = Query("en"),
    level: str = Query("1"),
    page: int = Query(1, ge=1, le=500),
    category: str | None = None,
    month: str | None = None,
    q: str | None = None,
):
    start = (page - 1) * PAGE_SIZE
    query = _published()
    if category in CATEGORIES:
        query = query.eq("category", category)
    days = _month_range(month)
    if days:
        query = query.gte("publish_date", days[0]).lt("publish_date", days[1])
    term = _search_term(q)
    if term:  # secilen dildeki baslikta arama
        query = query.ilike(f"content->{_lang(lang)}->>title", f"%{term}%")
    rows = (
        query
        .order("publish_date", desc=True)
        .order("slug")
        .range(start, start + PAGE_SIZE)  # bir fazla: sonraki sayfa var mi
        .execute()
    ).data or []
    lg, lv = _lang(lang), _level(level)
    return {
        "items": [_summary(r, lg, lv) for r in rows[:PAGE_SIZE]],
        "page": page,
        "has_more": len(rows) > PAGE_SIZE,
    }


@router.get("/public/facets")
async def public_facets():
    """Arsiv aylari ve alan basina haber sayisi (yalniz yayindakiler)."""
    months: dict[str, int] = {}
    categories: dict[str, int] = {}
    start, step = 0, 1000
    while True:
        rows = (
            supabase_admin.table("news_articles")
            .select("publish_date, category")
            .eq("status", "published")
            .lte("publish_date", _today())
            .order("publish_date", desc=True)
            .order("slug")
            .range(start, start + step - 1)
            .execute()
        ).data or []
        for r in rows:
            m = str(r["publish_date"])[:7]
            months[m] = months.get(m, 0) + 1
            categories[r["category"]] = categories.get(r["category"], 0) + 1
        if len(rows) < step:
            break
        start += step
    return {
        "months": [{"month": m, "count": n} for m, n in sorted(months.items(), reverse=True)],
        "categories": categories,
    }


@router.get("/public/{slug}")
async def public_article(slug: str, lang: str = Query("en")):
    res = _published().eq("slug", slug).limit(1).execute()
    if not res.data:
        raise HTTPException(404, "Haber bulunamadi")
    row = res.data[0]
    lg = _lang(lang)
    content = row.get("content") or {}
    body = content.get(lg)
    return {
        "slug": row["slug"],
        "publish_date": str(row["publish_date"]),
        "category": row["category"],
        "sources": row.get("sources"),
        "lang": lg,
        "available": bool(body),
        "available_langs": [x for x in LANGS if x in content],
        "title": (body or {}).get("title"),
        "levels": (body or {}).get("levels") or {},
    }


# ---------------------------------------------------------------- admin
def _check(content: dict | None) -> list[str]:
    """Yayin icin eksikler: 13 dil x 3 seviye."""
    content = content or {}
    issues = []
    for lg in LANGS:
        body = content.get(lg)
        if not body or not body.get("title"):
            issues.append(f"{lg}: yok")
            continue
        for lv in LEVELS:
            if not ((body.get("levels") or {}).get(lv) or {}).get("text"):
                issues.append(f"{lg}: seviye {lv} yok")
    return issues


@router.get("/admin/list")
async def admin_list(admin=Depends(get_current_admin)):
    res = (
        supabase_admin.table("news_articles")
        .select("slug, publish_date, category, title_tr, sources, status, content")
        .order("publish_date", desc=True)
        .limit(200)
        .execute()
    )
    items = []
    for r in res.data or []:
        content = r.pop("content", None) or {}
        r["issues"] = _check(content)
        r["preview"] = content.get("tr")  # onay Turkce metinden okunur
        items.append(r)
    return {"items": items}


@router.post("/admin/{slug}/publish")
async def admin_publish(slug: str, admin=Depends(get_current_admin_full)):
    res = supabase_admin.table("news_articles").select("status, content").eq("slug", slug).limit(1).execute()
    if not res.data:
        raise HTTPException(404, "Haber bulunamadi")
    issues = _check(res.data[0].get("content"))
    if issues:
        raise HTTPException(422, "Icerik eksik: " + ", ".join(issues[:6]))
    supabase_admin.table("news_articles").update(
        {"status": "published", "published_at": datetime.now(UTC).isoformat()}
    ).eq("slug", slug).execute()
    return {"ok": True}


@router.post("/admin/{slug}/unpublish")
async def admin_unpublish(slug: str, admin=Depends(get_current_admin_full)):
    res = supabase_admin.table("news_articles").update({"status": "draft", "published_at": None}).eq("slug", slug).execute()
    if not res.data:
        raise HTTPException(404, "Haber bulunamadi")
    return {"ok": True}
