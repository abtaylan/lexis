"""
backend/app/api/routes/essay.py

Yazma Atölyesi (Essay Dersleri) — 27 Aralık 2026, bkz. LEXIS_ESSAY_GOREV.md.

Canlı AI YOK: içerik önceden yazılır (app/data/essay/*.json), "Kendimi kontrol
et" istemcide çalışır. Açıklamalar şimdilik yalnızca Türkçe olduğu için içerik
native_lang=tr + yayında dersi olan learning_lang çiftine açılır; diğerlerinde
available=False döner ve istemci "yakında gelecek" yazar (bölüm gizlenmez).

Uç noktalar `def`: supabase-py senkron, FastAPI bunları threadpool'da çalıştırır.
"""

import re
from datetime import UTC, datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response

from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.schemas.essay import (
    EssayDraft,
    EssayDraftCreate,
    EssayDraftUpdate,
    EssayLessonDetail,
    EssayLessonSummary,
    EssayPhrase,
    EssayProgressUpdate,
    EssayTemplate,
    EssayTrack,
    EssayTracksResponse,
    Formality,
    PhraseCategory,
)
from app.services.essay_seed import ensure_essay_seeded

router = APIRouter()

EXPLANATION_LANG = "tr"
MAX_DRAFTS_PER_USER = 200
DRAFT_COLUMNS = (
    "id, essay_templates(slug), title, blocks_content, word_count, status, updated_at"
)


def _content_lang(user_id: str) -> str | None:
    """Kullanıcıya içerik gösterilebiliyorsa learning_lang, yoksa None."""
    ensure_essay_seeded()
    profile = (
        supabase_admin.table("profiles")
        .select("native_lang, learning_lang")
        .eq("id", user_id)
        .single()
        .execute()
    )
    data = profile.data or {}
    if data.get("native_lang", "tr") != EXPLANATION_LANG:
        return None
    learning_lang = data.get("learning_lang", "en")
    published = (
        supabase_admin.table("essay_lessons")
        .select("id")
        .eq("status", "published")
        .eq("learning_lang", learning_lang)
        .limit(1)
        .execute()
    )
    return learning_lang if published.data else None


def _track_maps() -> tuple[dict[str, str], dict[str, str]]:
    rows = supabase_admin.table("essay_tracks").select("id, slug").execute().data or []
    return {r["id"]: r["slug"] for r in rows}, {r["slug"]: r["id"] for r in rows}


def _progress_map(user_id: str) -> dict[str, dict]:
    rows = (
        supabase_admin.table("essay_progress")
        .select("lesson_id, step, completed_at, updated_at")
        .eq("user_id", user_id)
        .execute()
    ).data or []
    return {r["lesson_id"]: r for r in rows}


def _lesson_rows(learning_lang: str, columns: str) -> list[dict]:
    return (
        supabase_admin.table("essay_lessons")
        .select(columns)
        .eq("status", "published")
        .eq("learning_lang", learning_lang)
        .order("sort_order")
        .execute()
    ).data or []


def _summary(row: dict, track_slug: str, progress: dict | None) -> dict:
    return {
        **row,
        "track_slug": track_slug,
        "step": (progress or {}).get("step", 0),
        "completed": bool((progress or {}).get("completed_at")),
    }


@router.get("/tracks", response_model=EssayTracksResponse)
def list_tracks(current_user=Depends(get_current_user)):
    lang = _content_lang(current_user.id)
    if not lang:
        return EssayTracksResponse(available=False)
    tracks = (
        supabase_admin.table("essay_tracks").select("*").order("sort_order").execute()
    ).data or []
    lessons = _lesson_rows(lang, "id, slug, track_id, sort_order")
    progress = _progress_map(current_user.id)

    result = []
    for t in tracks:
        own = [x for x in lessons if x["track_id"] == t["id"]]
        done = sum(1 for x in own if progress.get(x["id"], {}).get("completed_at"))
        result.append(EssayTrack(**t, lesson_count=len(own), completed_count=done))

    # "Devam et": en son dokunulan bitmemiş ders, yoksa sıradaki ilk bitmemiş ders.
    by_id = {x["id"]: x for x in lessons}
    open_rows = [
        p for lid, p in progress.items() if lid in by_id and not p.get("completed_at")
    ]
    continue_slug = None
    if open_rows:
        continue_slug = by_id[max(open_rows, key=lambda p: p["updated_at"])["lesson_id"]]["slug"]
    else:
        order = {t["id"]: t["sort_order"] for t in tracks}
        for x in sorted(lessons, key=lambda r: (order.get(r["track_id"], 99), r["sort_order"])):
            if not progress.get(x["id"], {}).get("completed_at"):
                continue_slug = x["slug"]
                break
    return EssayTracksResponse(available=True, tracks=result, continue_lesson_slug=continue_slug)


@router.get("/lessons", response_model=list[EssayLessonSummary])
def list_lessons(track: str | None = None, current_user=Depends(get_current_user)):
    lang = _content_lang(current_user.id)
    if not lang:
        return []
    slug_by_id, _ = _track_maps()
    rows = _lesson_rows(
        lang, "id, slug, track_id, title_tr, summary_tr, level, exam_relevance, sort_order"
    )
    progress = _progress_map(current_user.id)
    return [
        EssayLessonSummary(**_summary(r, slug_by_id[r["track_id"]], progress.get(r["id"])))
        for r in rows
        if not track or slug_by_id[r["track_id"]] == track
    ]


@router.get("/lessons/{slug}", response_model=EssayLessonDetail)
def get_lesson(slug: str, current_user=Depends(get_current_user)):
    lang = _content_lang(current_user.id)
    rows = _lesson_rows(lang, "*") if lang else []
    row = next((r for r in rows if r["slug"] == slug), None)
    if not row:
        raise HTTPException(status_code=404, detail="Ders bulunamadı.")
    siblings = [r["slug"] for r in rows if r["track_id"] == row["track_id"]]
    index = siblings.index(slug)
    slug_by_id, _ = _track_maps()
    progress = _progress_map(current_user.id).get(row["id"])
    return EssayLessonDetail(
        **_summary(row, slug_by_id[row["track_id"]], progress),
        next_slug=siblings[index + 1] if index + 1 < len(siblings) else None,
    )


@router.get("/templates", response_model=list[EssayTemplate])
def list_templates(track: str | None = None, current_user=Depends(get_current_user)):
    lang = _content_lang(current_user.id)
    if not lang:
        return []
    slug_by_id, id_by_slug = _track_maps()
    query = (
        supabase_admin.table("essay_templates")
        .select("*")
        .eq("status", "published")
        .eq("learning_lang", lang)
    )
    if track:
        if track not in id_by_slug:
            return []
        query = query.eq("track_id", id_by_slug[track])
    rows = query.order("sort_order").execute().data or []
    return [EssayTemplate(**r, track_slug=slug_by_id[r["track_id"]]) for r in rows]


@router.get("/phrases", response_model=list[EssayPhrase])
def list_phrases(
    category: PhraseCategory | None = None,
    formality: Formality | None = None,
    current_user=Depends(get_current_user),
):
    lang = _content_lang(current_user.id)
    if not lang:
        return []
    query = supabase_admin.table("essay_phrases").select("*").eq("learning_lang", lang)
    if category:
        query = query.eq("category", category)
    if formality:
        query = query.eq("formality", formality)
    return [EssayPhrase(**r) for r in (query.order("sort_order").execute().data or [])]


# ── Taslaklar: service role RLS'i atlar, her sorgu user_id ile süzülmeli ──


# İstemcideki countWords (essayCheck.ts) ile aynı kural: "..." ve tek başına noktalama sayılmaz.
_WORD_RE = re.compile(r"[A-Za-z0-9\u00c0-\u024f]+(?:['\u2019-][A-Za-z0-9\u00c0-\u024f]+)*")


def _word_count(blocks: list[dict]) -> int:
    return sum(len(_WORD_RE.findall(b.get("text", ""))) for b in blocks)


def _draft(row: dict) -> EssayDraft:
    template = row.get("essay_templates") or {}
    return EssayDraft(**row, template_slug=template.get("slug"))


def _own_draft(draft_id: UUID, user_id: str) -> dict:
    result = (
        supabase_admin.table("essay_drafts")
        .select(DRAFT_COLUMNS)
        .eq("id", str(draft_id))
        .eq("user_id", user_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Taslak bulunamadı.")
    return result.data[0]


@router.get("/drafts", response_model=list[EssayDraft])
def list_drafts(current_user=Depends(get_current_user)):
    result = (
        supabase_admin.table("essay_drafts")
        .select(DRAFT_COLUMNS)
        .eq("user_id", current_user.id)
        .order("updated_at", desc=True)
        .limit(MAX_DRAFTS_PER_USER)
        .execute()
    )
    return [_draft(r) for r in (result.data or [])]


@router.get("/drafts/{draft_id}", response_model=EssayDraft)
def get_draft(draft_id: UUID, current_user=Depends(get_current_user)):
    return _draft(_own_draft(draft_id, current_user.id))


@router.post("/drafts", response_model=EssayDraft, status_code=201)
def create_draft(body: EssayDraftCreate, current_user=Depends(get_current_user)):
    existing = (
        supabase_admin.table("essay_drafts")
        .select("id")
        .eq("user_id", current_user.id)
        .limit(MAX_DRAFTS_PER_USER)
        .execute()
    )
    if len(existing.data or []) >= MAX_DRAFTS_PER_USER:
        raise HTTPException(status_code=409, detail="Taslak sınırına ulaşıldı.")
    lang = _content_lang(current_user.id)
    if not lang:
        raise HTTPException(status_code=403, detail="Bu bölüm yakında gelecek.")
    template_id = None
    if body.template_slug:
        found = (
            supabase_admin.table("essay_templates")
            .select("id")
            .eq("slug", body.template_slug)
            .execute()
        )
        if not found.data:
            raise HTTPException(status_code=404, detail="Taslak iskeleti bulunamadı.")
        template_id = found.data[0]["id"]
    blocks = [b.model_dump() for b in body.blocks_content]
    result = (
        supabase_admin.table("essay_drafts")
        .insert(
            {
                "user_id": current_user.id,
                "template_id": template_id,
                "learning_lang": lang,
                "title": body.title,
                "blocks_content": blocks,
                "word_count": _word_count(blocks),
                "status": body.status,
            }
        )
        .execute()
    )
    return _draft(_own_draft(UUID(result.data[0]["id"]), current_user.id))


@router.put("/drafts/{draft_id}", response_model=EssayDraft)
def update_draft(
    draft_id: UUID, body: EssayDraftUpdate, current_user=Depends(get_current_user)
):
    _own_draft(draft_id, current_user.id)
    changes: dict = {"updated_at": datetime.now(UTC).isoformat()}
    if body.title is not None:
        changes["title"] = body.title
    if body.status is not None:
        changes["status"] = body.status
    if body.blocks_content is not None:
        blocks = [b.model_dump() for b in body.blocks_content]
        changes["blocks_content"] = blocks
        changes["word_count"] = _word_count(blocks)
    (
        supabase_admin.table("essay_drafts")
        .update(changes)
        .eq("id", str(draft_id))
        .eq("user_id", current_user.id)
        .execute()
    )
    return _draft(_own_draft(draft_id, current_user.id))


@router.delete("/drafts/{draft_id}", status_code=204)
def delete_draft(draft_id: UUID, current_user=Depends(get_current_user)):
    _own_draft(draft_id, current_user.id)
    (
        supabase_admin.table("essay_drafts")
        .delete()
        .eq("id", str(draft_id))
        .eq("user_id", current_user.id)
        .execute()
    )
    return Response(status_code=204)


@router.post("/progress")
def save_progress(body: EssayProgressUpdate, current_user=Depends(get_current_user)):
    lesson = (
        supabase_admin.table("essay_lessons")
        .select("id")
        .eq("slug", body.lesson_slug)
        .eq("status", "published")
        .execute()
    )
    if not lesson.data:
        raise HTTPException(status_code=404, detail="Ders bulunamadı.")
    lesson_id = lesson.data[0]["id"]
    previous = _progress_map(current_user.id).get(lesson_id) or {}
    now = datetime.now(UTC).isoformat()
    row = {
        "user_id": current_user.id,
        "lesson_id": lesson_id,
        "step": max(body.step, previous.get("step", 1)),
        "completed_at": previous.get("completed_at") or (now if body.completed else None),
        "updated_at": now,
    }
    supabase_admin.table("essay_progress").upsert(row, on_conflict="user_id,lesson_id").execute()
    return {"step": row["step"], "completed": bool(row["completed_at"])}
