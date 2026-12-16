"""Hata Atölyesi (16 Aralık 2026): kullanıcının deneme sınavlarında yanlış yaptığı soruları tekrar etme alt bölümü.

Kaynak: bitmiş (canlı olmayan) mock_sessions + mock_answers. Bir soru için son cevap yanlışsa "bekleyen",
daha önce yanlış olup son cevap doğruysa "düzelen" sayılır; iki veya daha fazla yanlış varsa "tekrar tekrar yanlış".
Çözüm oturumları mock_no=-1 sentinel'i ile açılır (trend/sıralama/günlük plana sayılmaz).
"""
from __future__ import annotations

import random
from datetime import UTC, datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.api.routes.mock_exams import DAILY_MINUTES, _chunks, _session_payload
from app.core.auth import get_current_user
from app.core.database import supabase_admin

router = APIRouter()
WORKSHOP_COUNT = 10


def _history(uid: str) -> dict[str, list[dict]]:
    """question_id -> cevap geçmişi (eskiden yeniye). Son 500 bitmiş deneme oturumu."""
    sess = (
        supabase_admin.table("mock_sessions").select("id,started_at,mock_no,exam_type,field")
        .eq("user_id", uid).eq("status", "finished").is_("live_exam_id", "null")
        .order("started_at", desc=True).limit(500).execute().data or []
    )
    sess.reverse()
    by_sid = {s["id"]: s for s in sess}
    hist: dict[str, list[dict]] = {}
    for ch in _chunks(list(by_sid)):
        for a in supabase_admin.table("mock_answers").select("session_id,question_id,selected,is_correct").in_("session_id", ch).limit(20000).execute().data or []:
            s = by_sid[a["session_id"]]
            hist.setdefault(a["question_id"], []).append({
                "at": s["started_at"], "mock_no": s["mock_no"], "selected": a["selected"], "is_correct": bool(a["is_correct"]),
            })
    for v in hist.values():
        v.sort(key=lambda h: h["at"])
    return hist


def _state(h: list[dict]) -> dict:
    wrongs = [x for x in h if not x["is_correct"]]
    last_ok = h[-1]["is_correct"]
    return {
        "wrong_count": len(wrongs), "attempts": len(h), "last_correct": last_ok,
        "status": "fixed" if (wrongs and last_ok) else ("pending" if wrongs else "clean"),
        "last_at": h[-1]["at"],
    }


def _questions(ids: list[str], lang: str | None = None) -> dict[str, dict]:
    out: dict[str, dict] = {}
    for ch in _chunks(ids, 100):
        q = supabase_admin.table("mock_questions").select("*").in_("id", ch)
        if lang:
            q = q.eq("lang", lang)
        for r in q.execute().data or []:
            out[r["id"]] = r
    return out


def _item(q: dict, st: dict) -> dict:
    return {
        "id": q["id"], "exam_type": q["exam_type"], "lang": q["lang"], "field": q["field"], "category": q["category"],
        "mock_no": q["mock_no"], "position": q["position"], "question_text": q["question_text"],
        "wrong_count": st["wrong_count"], "attempts": st["attempts"], "status": st["status"], "last_at": st["last_at"],
    }


def _streak_days(hist: dict[str, list[dict]]) -> int:
    """Hata tekrarı yapılan ardışık gün sayısı (bugün veya dün biten seri)."""
    tz = ZoneInfo("Europe/Istanbul")
    days = set()
    for v in hist.values():
        for x in v:
            if x["mock_no"] == -1:
                days.add(datetime.fromisoformat(x["at"]).astimezone(tz).date())
    d = datetime.now(tz).date()
    if d not in days:
        d -= timedelta(days=1)
    n = 0
    while d in days:
        n += 1
        d -= timedelta(days=1)
    return n


@router.get("/summary")
def summary(lang: str = "en", current_user=Depends(get_current_user)):
    hist = _history(current_user.id)
    qs = _questions(list(hist), lang)
    pending = fixed = 0
    by_cat: dict[str, dict] = {}
    for qid, h in hist.items():
        q = qs.get(qid)
        if not q:
            continue
        st = _state(h)
        if st["status"] == "clean":
            continue
        c = by_cat.setdefault(q["category"], {"category": q["category"], "pending": 0, "fixed": 0})
        if st["status"] == "pending":
            pending += 1
            c["pending"] += 1
        else:
            fixed += 1
            c["fixed"] += 1
    total = pending + fixed
    cats = sorted(by_cat.values(), key=lambda c: -c["pending"])
    return {
        "pending": pending, "fixed": fixed, "fix_rate": round(100 * fixed / total) if total else 0,
        "streak_days": _streak_days(hist), "categories": cats,
        "suggest_category": cats[0]["category"] if cats and cats[0]["pending"] else None,
    }


@router.get("/list")
def list_items(
    lang: str = "en", status: str = "pending", category: str | None = None, exam_type: str | None = None,
    limit: int = 50, offset: int = 0, current_user=Depends(get_current_user),
):
    """status: pending | fixed | repeat (2+ yanlış) | all"""
    hist = _history(current_user.id)
    qs = _questions(list(hist), lang)
    items = []
    for qid, h in hist.items():
        q = qs.get(qid)
        if not q or (category and q["category"] != category) or (exam_type and q["exam_type"] != exam_type):
            continue
        st = _state(h)
        if st["status"] == "clean":
            continue
        if status == "pending" and st["status"] != "pending":
            continue
        if status == "fixed" and st["status"] != "fixed":
            continue
        if status == "repeat" and st["wrong_count"] < 2:
            continue
        items.append(_item(q, st))
    items.sort(key=lambda i: i["last_at"], reverse=True)
    return {"total": len(items), "items": items[offset: offset + min(limit, 100)]}


@router.get("/question/{qid}")
def detail(qid: str, current_user=Depends(get_current_user)):
    hist = _history(current_user.id).get(qid)
    if not hist:
        raise HTTPException(404, "Bu soruyu henüz çözmedin")
    q = _questions([qid]).get(qid)
    if not q:
        raise HTTPException(404, "Soru bulunamadı")
    st = _state(hist)
    picked: dict[str, int] = {}
    for x in hist:
        if not x["is_correct"] and x["selected"]:
            picked[x["selected"]] = picked.get(x["selected"], 0) + 1
    top = max(picked.items(), key=lambda kv: kv[1]) if picked else None
    blank = sum(1 for x in hist if not x["is_correct"] and not x["selected"])
    if top and top[1] >= 2:
        pattern = f"{top[0]} şıkkını {top[1]} kez seçtin; çeldiriciye aynı şekilde takılıyorsun."
    elif blank and blank == st["wrong_count"]:
        pattern = "Bu soruyu hep boş bıraktın; konuyu önce açıklamadan çalışmak iyi olur."
    elif st["wrong_count"] >= 2:
        pattern = f"{st['wrong_count']} kez yanlış yaptın, her seferinde farklı şık seçtin; kural eksik olabilir."
    else:
        pattern = None
    return {
        **_item(q, st), "passage": q.get("passage"), "options": q["options"], "correct_option": q["correct_option"],
        "explanation": q.get("explanation"), "topic_tag": q.get("topic_tag"), "pattern": pattern,
        "history": [{"at": x["at"], "selected": x["selected"], "is_correct": x["is_correct"], "source": "atölye" if x["mock_no"] == -1 else ("günlük" if x["mock_no"] == 0 else f"deneme {x['mock_no']}")} for x in hist],
        "can_add_words": q["category"] in ("vocabulary", "vocab_grammar"),
    }


class StartBody(BaseModel):
    lang: str = "en"
    status: str = "pending"  # pending | repeat
    category: str | None = None
    exam_type: str | None = None
    question_ids: list[str] | None = None
    similar_to: str | None = None
    count: int = WORKSHOP_COUNT


def _open_session(uid: str, rows: list[dict]) -> dict:
    now = datetime.now(UTC)
    random.shuffle(rows)
    first = rows[0]
    sess = supabase_admin.table("mock_sessions").insert({
        "user_id": uid, "exam_type": first["exam_type"], "lang": first["lang"], "field": first["field"], "kind": "short", "mock_no": -1,
        "question_ids": [r["id"] for r in rows], "started_at": now.isoformat(), "ends_at": (now + timedelta(minutes=DAILY_MINUTES)).isoformat(),
    }).execute().data[0]
    return _session_payload(sess, rows)


@router.post("/start")
def start(body: StartBody, current_user=Depends(get_current_user)):
    uid = current_user.id
    count = max(1, min(body.count, 20))
    hist = _history(uid)
    if body.similar_to:
        src = _questions([body.similar_to]).get(body.similar_to)
        if not src:
            raise HTTPException(404, "Soru bulunamadı")
        q = (
            supabase_admin.table("mock_questions").select("id").eq("pool", "practice").eq("status", "verified")
            .eq("exam_type", src["exam_type"]).eq("lang", src["lang"]).eq("category", src["category"])
        )
        ids = [r["id"] for r in q.limit(2000).execute().data or [] if r["id"] != src["id"] and r["id"] not in hist]
        if not ids:  # hepsini çözmüşse çözdüklerinden en eski olanlara düş
            ids = [r["id"] for r in q.limit(2000).execute().data or [] if r["id"] != src["id"]]
        random.shuffle(ids)
        rows = list(_questions(ids[:count], src["lang"]).values())
    else:
        if body.question_ids:
            ids = [i for i in body.question_ids if i in hist]
        else:
            qs = _questions(list(hist), body.lang)
            ids = []
            for qid, h in hist.items():
                q = qs.get(qid)
                if not q or (body.category and q["category"] != body.category) or (body.exam_type and q["exam_type"] != body.exam_type):
                    continue
                st = _state(h)
                if body.status == "repeat" and st["wrong_count"] >= 2 or body.status == "pending" and st["status"] == "pending":
                    ids.append(qid)
            random.shuffle(ids)
        rows = list(_questions(ids[:count], body.lang).values())
    rows = [r for r in rows if r.get("status") == "verified"]
    if not rows:
        raise HTTPException(404, "Çözülecek hata sorusu yok")
    return _open_session(uid, rows)
