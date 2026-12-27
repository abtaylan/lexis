"""Diğer Sınavlar hazır denemeleri (IELTS vb.) — YDS/YÖKDİL deneme koduna dokunmadan paralel modül (27 Aralık 2026).

Aynı tablolar kullanılır: mock_questions (pool='practice'), mock_sessions, mock_answers.
Cevaplar yalnızca sunucuda; yazma bölümü puana girmez (kendini değerlendirme: model cevap + kriterler).
"""
from __future__ import annotations

import re

from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.core.auth import _is_premium, get_current_user
from app.core.database import supabase_admin
from app.services.cert_profiles import FREE_MOCKS, MOCKS_PER_EXAM, PROFILES
from app.services.exam_analysis import analyze


_CJK_RE = re.compile(r"[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]")


# Bu yardımcılar bilerek burada: cert_profiles.py yeniden üretilirken iki kez silindi
# ve backend açılışta ImportError verdi.
def total_items(exam: str) -> int:
    return sum(s["count"] for s in PROFILES[exam]["sections"])


def scored_items(exam: str) -> int:
    return sum(s["count"] - s.get("writing_tasks", 0) for s in PROFILES[exam]["sections"])


def total_minutes(exam: str) -> int:
    return sum(s["minutes"] for s in PROFILES[exam]["sections"])


def _count_words(text: str) -> int:
    """Bosluklu dillerde kelime, Cince/Japoncada karakter sayar."""
    return len(_CJK_RE.findall(text)) + len(_CJK_RE.sub(" ", text).split())


router = APIRouter()
GRACE_SEC = 90
MAX_WRITING_CHARS = 8000


class StartBody(BaseModel):
    exam: str
    mock_no: int


class FinishBody(BaseModel):
    answers: dict[str, str | None]


def _prof(exam: str) -> dict:
    if exam not in PROFILES:
        raise HTTPException(400, "Bu sınav için hazır deneme henüz yok")
    return PROFILES[exam]


def _public_q(q: dict, pos: int) -> dict:
    opts = q["options"]
    if q["category"] == "writing" and isinstance(opts, dict):
        opts = {"min_words": opts.get("min_words"), "minutes": opts.get("minutes")}  # rubrik sonuçta açılır
    return {
        "id": q["id"], "position": pos, "category": q["category"], "passage": q.get("passage"),
        "group_key": q.get("group_key"), "question_text": q["question_text"], "options": opts, "topic_tag": None,
    }


def _rows(exam: str, mock_no: int) -> list[dict]:
    rows = (
        supabase_admin.table("mock_questions").select("*")
        .eq("exam_type", exam).eq("lang", PROFILES[exam]["lang"]).eq("pool", "practice").eq("mock_no", mock_no)
        .eq("status", "verified").execute().data or []
    )
    return sorted(rows, key=lambda r: r["position"] or 0)


def _payload(sess: dict, rows: list[dict] | None = None) -> dict:
    exam = sess["exam_type"]
    if rows is None:
        data = supabase_admin.table("mock_questions").select("*").in_("id", sess["question_ids"]).execute().data or []
        by_id = {r["id"]: r for r in data}
        rows = [by_id[i] for i in sess["question_ids"] if i in by_id]
    return {
        "session_id": sess["id"], "exam": exam, "mock_no": sess["mock_no"], "started_at": sess["started_at"], "ends_at": sess["ends_at"],
        "server_now": datetime.now(UTC).isoformat(),
        "sections": PROFILES[exam]["sections"], "tts_lang": PROFILES[exam]["lang"],
        "questions": [_public_q(r, i + 1) for i, r in enumerate(rows)],
    }


@router.get("/catalog")
def catalog(current_user=Depends(get_current_user)):
    premium = _is_premium(current_user.id)
    out = []
    for exam, p in PROFILES.items():
        rows = (
            supabase_admin.table("mock_questions").select("mock_no")
            .eq("exam_type", exam).eq("lang", p["lang"]).eq("pool", "practice").eq("status", "verified").limit(5000).execute().data or []
        )
        counts: dict[int, int] = {}
        for r in rows:
            counts[r["mock_no"]] = counts.get(r["mock_no"], 0) + 1
        mine = (
            supabase_admin.table("mock_sessions").select("mock_no,score").eq("user_id", current_user.id)
            .eq("exam_type", exam).eq("status", "finished").execute().data or []
        )
        best: dict[int, float] = {}
        for s in mine:
            best[s["mock_no"]] = max(best.get(s["mock_no"], 0.0), float(s["score"] or 0))
        need = total_items(exam)
        mocks = [{"mock_no": n, "ready": counts.get(n, 0) >= need, "best": best.get(n), "locked": n not in FREE_MOCKS and not premium}
                 for n in range(1, MOCKS_PER_EXAM + 1)]
        out.append({
            "exam": exam, "name": p["name"], "lang": p["lang"], "sections": p["sections"], "total_items": need,
            "scored_items": scored_items(exam), "total_minutes": total_minutes(exam),
            "ready_count": sum(1 for m in mocks if m["ready"]), "mocks": mocks,
        })
    return {"exams": out, "is_premium": premium}


@router.post("/start")
def start(body: StartBody, current_user=Depends(get_current_user)):
    _prof(body.exam)
    if not 1 <= body.mock_no <= MOCKS_PER_EXAM:
        raise HTTPException(400, "Geçersiz deneme numarası")
    if body.mock_no not in FREE_MOCKS and not _is_premium(current_user.id):
        raise HTTPException(402, "Bu deneme premium üyelere açıktır")
    active = (
        supabase_admin.table("mock_sessions").select("*").eq("user_id", current_user.id).eq("status", "active")
        .eq("exam_type", body.exam).eq("mock_no", body.mock_no).execute().data or []
    )
    for a in active:
        if datetime.fromisoformat(a["ends_at"]) + timedelta(seconds=GRACE_SEC) > datetime.now(UTC):
            return _payload(a)
    rows = _rows(body.exam, body.mock_no)
    if len(rows) < total_items(body.exam):
        raise HTTPException(404, "Bu deneme henüz hazır değil")
    now = datetime.now(UTC)
    sess = supabase_admin.table("mock_sessions").insert({
        "user_id": current_user.id, "exam_type": body.exam, "lang": PROFILES[body.exam]["lang"], "field": None, "kind": "full",
        "mock_no": body.mock_no, "question_ids": [r["id"] for r in rows],
        "started_at": now.isoformat(), "ends_at": (now + timedelta(minutes=total_minutes(body.exam))).isoformat(),
    }).execute().data[0]
    return _payload(sess, rows)


def _finish(sess: dict, answers: dict[str, str | None]) -> dict:
    data = supabase_admin.table("mock_questions").select("id,category,correct_option").in_("id", sess["question_ids"]).execute().data or []
    by_id = {r["id"]: r for r in data}
    correct = 0
    scored = 0
    cat: dict[str, dict] = {}
    ans_rows = []
    for qid in sess["question_ids"]:
        q = by_id.get(qid)
        if not q:
            continue
        sel = answers.get(qid) or None
        if q["category"] == "writing":
            ans_rows.append({"session_id": sess["id"], "question_id": qid, "selected": (sel or "")[:MAX_WRITING_CHARS] or None, "is_correct": False})
            continue
        ok = bool(sel and sel == q["correct_option"])
        scored += 1
        correct += ok
        c = cat.setdefault(q["category"], {"correct": 0, "total": 0})
        c["total"] += 1
        c["correct"] += ok
        ans_rows.append({"session_id": sess["id"], "question_id": qid, "selected": sel, "is_correct": ok})
    now = datetime.now(UTC)
    elapsed = int((now - datetime.fromisoformat(sess["started_at"])).total_seconds())
    if ans_rows:
        supabase_admin.table("mock_answers").upsert(ans_rows).execute()
    upd = {
        "status": "finished", "finished_at": now.isoformat(), "correct": correct, "total": scored,
        "score": round(100.0 * correct / scored, 1) if scored else 0.0,
        "elapsed_sec": min(elapsed, total_minutes(sess["exam_type"]) * 60), "by_category": cat,
    }
    supabase_admin.table("mock_sessions").update(upd).eq("id", sess["id"]).execute()
    return upd


def _limit_sec(sess: dict) -> int:
    return int((datetime.fromisoformat(sess["ends_at"]) - datetime.fromisoformat(sess["started_at"])).total_seconds())


@router.post("/sessions/{session_id}/finish")
def finish(session_id: str, body: FinishBody, current_user=Depends(get_current_user)):
    s = supabase_admin.table("mock_sessions").select("*").eq("id", session_id).eq("user_id", current_user.id).execute().data
    if not s:
        raise HTTPException(404, "Oturum bulunamadı")
    if s[0]["status"] != "finished":
        _finish(s[0], body.answers)
    return result(session_id, current_user)


@router.get("/sessions/{session_id}/result")
def result(session_id: str, current_user=Depends(get_current_user)):
    s = supabase_admin.table("mock_sessions").select("*").eq("id", session_id).eq("user_id", current_user.id).execute().data
    if not s:
        raise HTTPException(404, "Oturum bulunamadı")
    sess = s[0]
    if sess["status"] != "finished":
        raise HTTPException(409, "Sınav henüz bitmedi")
    qs = supabase_admin.table("mock_questions").select("*").in_("id", sess["question_ids"]).execute().data or []
    by_id = {r["id"]: r for r in qs}
    ans = {a["question_id"]: a for a in (supabase_admin.table("mock_answers").select("*").eq("session_id", session_id).execute().data or [])}
    review: list[dict] = []
    writing: list[dict] = []
    for i, qid in enumerate(sess["question_ids"]):
        q = by_id.get(qid)
        if not q:
            continue
        a = ans.get(qid) or {}
        if q["category"] == "writing":
            text = a.get("selected") or ""
            opts = q["options"] if isinstance(q["options"], dict) else {}
            writing.append({
                "id": qid, "position": i + 1, "prompt": q["question_text"], "data": q.get("passage"), "text": text,
                "word_count": _count_words(text), "min_words": opts.get("min_words"), "minutes": opts.get("minutes"),
                "rubric": opts.get("rubric") or [], "model_answer": q.get("explanation"),
            })
            continue
        review.append({
            **_public_q(q, i + 1), "topic_tag": q.get("topic_tag"), "correct_option": q["correct_option"],
            "selected": a.get("selected"), "is_correct": bool(a.get("is_correct")), "explanation": q.get("explanation"),
        })
    return {
        "session_id": session_id, "exam": sess["exam_type"], "mock_no": sess["mock_no"], "score": sess["score"],
        "correct": sess["correct"], "total": sess["total"], "elapsed_sec": sess["elapsed_sec"], "by_category": sess["by_category"],
        "review": review, "writing": writing,
        "analysis": analyze(sess["exam_type"], review, sess["elapsed_sec"] or 0, _limit_sec(sess)),
    }


@router.get("/history")
def history(limit: int = 30, current_user=Depends(get_current_user)):
    rows = (
        supabase_admin.table("mock_sessions").select("id,exam_type,mock_no,score,correct,total,elapsed_sec,started_at")
        .eq("user_id", current_user.id).eq("status", "finished").in_("exam_type", list(PROFILES))
        .order("started_at", desc=True).limit(limit).execute().data or []
    )
    return {"sessions": rows}
