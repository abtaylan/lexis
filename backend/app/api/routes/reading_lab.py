"""
backend/app/api/routes/reading_lab.py

"Makale Çalışması" (31 Aralık 2026) — tek bir makaleden 30-45 dk'lık 6 adımlı çalışma:
1 Kesintisiz okuma, 2 Kelime avı, 3 Kalıplar (collocations), 4 Gramer avı,
5 Kendi cümlelerinle özet, 6 Fikir + kişisel bağ (1 dk konuşma).
Tablo: migration 194 (reading_lab_sessions). Kullanıcının yapıştırdığı metin sadece ona özeldir.
"""

from datetime import datetime
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.api.routes import word_sets as ws
from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services import entitlements as ent

router = APIRouter()
_TZ = ZoneInfo("Europe/Istanbul")
_COLS = "id, session_date, title, source_kind, source_slug, source_url, article_text, data, steps_done, completed, updated_at"


class SessionIn(BaseModel):
    title: str = Field("", max_length=300)
    source_kind: str = Field("own", pattern="^(own|lexis)$")
    source_slug: str | None = Field(None, max_length=200)
    source_url: str | None = Field(None, max_length=1000)
    article_text: str = Field("", max_length=60000)
    data: dict = Field(default_factory=dict)
    steps_done: list[int] = Field(default_factory=list)
    completed: bool = False


@router.get("/sessions")
async def list_sessions(current_user=Depends(get_current_user)):
    rows = (
        supabase_admin.table("reading_lab_sessions")
        .select("id, session_date, title, source_kind, steps_done, completed, updated_at")
        .eq("user_id", current_user.id)
        .order("updated_at", desc=True)
        .limit(40)
        .execute()
        .data
        or []
    )
    return {"sessions": rows}


@router.get("/sessions/{session_id}")
async def get_session(session_id: str, current_user=Depends(get_current_user)):
    rows = (
        supabase_admin.table("reading_lab_sessions")
        .select(_COLS)
        .eq("id", session_id)
        .eq("user_id", current_user.id)
        .limit(1)
        .execute()
        .data
        or []
    )
    if not rows:
        raise HTTPException(404, "Çalışma bulunamadı")
    return rows[0]


@router.post("/sessions", status_code=201)
async def create_session(body: SessionIn, current_user=Depends(get_current_user)):
    payload = body.model_dump()
    payload["user_id"] = current_user.id
    payload["session_date"] = datetime.now(_TZ).date().isoformat()
    res = supabase_admin.table("reading_lab_sessions").insert(payload).execute()
    return res.data[0]


@router.put("/sessions/{session_id}")
async def update_session(session_id: str, body: SessionIn, current_user=Depends(get_current_user)):
    payload = body.model_dump()
    payload["updated_at"] = datetime.now(_TZ).isoformat()
    res = (
        supabase_admin.table("reading_lab_sessions")
        .update(payload)
        .eq("id", session_id)
        .eq("user_id", current_user.id)
        .execute()
    )
    if not res.data:
        raise HTTPException(404, "Çalışma bulunamadı")
    return res.data[0]


@router.delete("/sessions/{session_id}", status_code=204)
async def delete_session(session_id: str, current_user=Depends(get_current_user)):
    supabase_admin.table("reading_lab_sessions").delete().eq("id", session_id).eq("user_id", current_user.id).execute()


# ───────── Öğrendiklerim: kütüphane + Kelime Setlerim'e aktarma (31 Aralık 2026) ─────────
PLAN_NAME = "Makale Çalışması"
_MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"]
_KINDS = {"vocab": "Kelimeler", "colls": "Kalıplar", "grammar": "Gramer"}


def _s(v) -> str:
    return (v or "").strip() if isinstance(v, str) else ""


def _filled(data: dict) -> dict:
    """Kullanıcının gerçekten doldurduğu satırlar: {vocab:[(term,meaning,example)], colls:[...], grammar:[...]}."""
    out = {"vocab": [], "colls": [], "grammar": []}
    for r in data.get("vocab") or []:
        w, m = _s(r.get("word")), _s(r.get("meaning")) or _s(r.get("guess"))
        if w and m:
            out["vocab"].append({"term": w, "meaning": m, "example": None, "word_type": None})
    for r in data.get("colls") or []:
        w, m = _s(r.get("phrase")), _s(r.get("meaning"))
        if w and m:
            out["colls"].append({"term": w, "meaning": m, "example": _s(r.get("sentence")) or None, "word_type": "collocation"})
    for r in data.get("grammar") or []:
        w, m = _s(r.get("structure")), _s(r.get("example"))
        if w and m:
            out["grammar"].append({"term": w, "meaning": m, "example": None, "word_type": "grammar"})
    return out


def _missing_steps(sess: dict) -> list[int]:
    """Henüz içi dolmamış adımlar (1..6)."""
    d = sess.get("data") or {}
    f = _filled(d)
    miss = []
    if not (sess.get("steps_done") or []) or 0 not in (sess.get("steps_done") or []):
        miss.append(1)
    if len(f["vocab"]) < 10:
        miss.append(2)
    if len(f["colls"]) < 5:
        miss.append(3)
    if len(f["grammar"]) < 3:
        miss.append(4)
    if len(_s(d.get("summary"))) < 40:
        miss.append(5)
    if not _s(d.get("opinion")) and not _s(d.get("personal")):
        miss.append(6)
    return miss


def _set_name(sess: dict, kind: str) -> str:
    y, m, dd = (sess.get("session_date") or "").split("-") if sess.get("session_date") else ("", "01", "01")
    day = f"{int(dd)} {_MONTHS[int(m) - 1]}" if y else ""
    title = (sess.get("title") or "Makale").strip()[:42]
    return f"{day} · {title} · {_KINDS[kind]}"[:80]


def _plan_sets(uid: str) -> tuple[dict | None, dict[str, dict]]:
    plan = (supabase_admin.table("study_plans").select("id,name").eq("user_id", uid).eq("name", PLAN_NAME).limit(1).execute().data or [None])[0]
    if not plan:
        return None, {}
    rows = supabase_admin.table("word_sets").select("id,name").eq("user_id", uid).eq("plan_id", plan["id"]).execute().data or []
    return plan, {r["name"]: r for r in rows}


@router.get("/library")
async def library(current_user=Depends(get_current_user)):
    uid = current_user.id
    rows = (
        supabase_admin.table("reading_lab_sessions")
        .select("id, session_date, title, source_kind, source_url, data, steps_done, completed, updated_at")
        .eq("user_id", uid)
        .order("updated_at", desc=True)
        .limit(100)
        .execute()
        .data
        or []
    )
    _, sets = _plan_sets(uid)
    items = []
    for r in rows:
        d = r.get("data") or {}
        f = _filled(d)
        sid = {k: (sets.get(_set_name(r, k)) or {}).get("id") for k in _KINDS}
        items.append({
            "id": r["id"], "session_date": r["session_date"], "title": r["title"], "source_kind": r["source_kind"],
            "source_url": r.get("source_url"), "completed": r["completed"], "steps_done": r.get("steps_done") or [],
            "missing": _missing_steps(r), "set_ids": sid,
            "vocab": [{"term": x["term"], "meaning": x["meaning"]} for x in f["vocab"]],
            "colls": [{"term": x["term"], "meaning": x["meaning"], "example": x["example"]} for x in f["colls"]],
            "grammar": [{"term": x["term"], "meaning": x["meaning"]} for x in f["grammar"]],
            "summary": _s(d.get("summary")),
        })
    return {"sessions": items}


@router.post("/sessions/{session_id}/export")
async def export_session(session_id: str, current_user=Depends(get_current_user)):
    """Çalışmadaki kelime/kalıp/gramer satırlarını 'Makale Çalışması' klasöründeki setlere aktarır;
    kelime ve kalıpları ayrıca 'kelimelerim'e ekler (oyunlar ve tekrar için). Tekrar çağrılırsa sadece yeni satırları ekler."""
    uid = current_user.id
    sess = (
        supabase_admin.table("reading_lab_sessions").select("id, session_date, title, data").eq("id", session_id).eq("user_id", uid).limit(1).execute().data
        or []
    )
    if not sess:
        raise HTTPException(404, "Çalışma bulunamadı")
    sess = sess[0]
    f = _filled(sess.get("data") or {})
    if not any(f.values()):
        return {"plan_id": None, "sets": [], "words_added": 0, "empty": True}

    plan, sets = _plan_sets(uid)
    if not plan:
        ent.require_set_room(uid, "plans", ws._count("study_plans", uid))
        plan = supabase_admin.table("study_plans").insert({"user_id": uid, "name": PLAN_NAME}).execute().data[0]

    result, words_added = [], 0
    for kind, rows in f.items():
        if not rows:
            continue
        name = _set_name(sess, kind)
        st = sets.get(name)
        existing: set[str] = set()
        if st:
            have = ws._all(lambda a, b: supabase_admin.table("word_set_items").select("term").eq("set_id", st["id"]).range(a, b))
            existing = {h["term"].lower() for h in have}
            pos = len(have)
        else:
            ent.require_set_room(uid, "sets", ws._count("word_sets", uid))
            st = supabase_admin.table("word_sets").insert({
                "user_id": uid, "name": name, "source_lang": "en", "target_lang": "tr",
                "plan_id": plan["id"], "position": ws._count("word_sets", uid),
            }).execute().data[0]
            pos = 0
        new = [r for r in rows if r["term"].lower() not in existing][:ws.MAX_IMPORT]
        if new:
            ent.require_set_room(uid, "cards", ws._count("word_set_items", uid), len(new))
            ws._insert_items([
                {"set_id": st["id"], "user_id": uid, "term": r["term"][:200], "meaning": r["meaning"][:1000],
                 "example": (r["example"] or None) and r["example"][:500], "word_type": r["word_type"], "position": pos + i}
                for i, r in enumerate(new)
            ])
        if kind in ("vocab", "colls"):
            words_added += (await ws.to_words(st["id"], current_user)).get("added", 0)
        result.append({"kind": kind, "id": st["id"], "name": name, "count": len(rows), "added": len(new)})
    return {"plan_id": plan["id"], "sets": result, "words_added": words_added, "empty": False}
