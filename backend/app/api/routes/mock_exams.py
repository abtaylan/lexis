"""YDS / YÖKDİL deneme sınavları (15 Aralık 2026).

Kısa test (20 soru, 45 dk) ücretsiz; tam deneme (80 soru, 180 dk) premium. Cevaplar yalnızca sunucuda;
sorular doğru şık olmadan gönderilir. Süre sunucuda tutulur (ends_at); bitişte puan 100 üzerinden
(doğru / toplam), yanlış doğruyu götürmez (ÖSYM kuralı). Sıralama: aynı deneme + aynı tür (kısa/tam).
Canlı sınavlar: bkz. live_exams.py.
"""
from __future__ import annotations

import random
from datetime import UTC, datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from pydantic import BaseModel

from app.core.auth import _is_premium, get_current_admin_full, get_current_user
from app.core.database import supabase_admin
from app.services.exam_analysis import analyze
from app.services.mock_blueprints import (
    CATEGORY_HELP,
    DURATION_MIN,
    FIELDS,
    MOCKS_PER_TYPE,
    SHORT_DURATION_MIN,
    TOTAL,
    blueprint_for,
    quota_from_counts,
)

router = APIRouter()
GRACE_SEC = 90  # ağ gecikmesi payı


class StartBody(BaseModel):
    exam_type: str
    lang: str = "en"
    field: str | None = None
    mock_no: int
    kind: str  # short | full


class FinishBody(BaseModel):
    answers: dict[str, str | None]


def _all_rows(q, page: int = 1000) -> list[dict]:
    """Supabase tek istekte en fazla ~1000 satır döndürür (limit(100000) bunu aşmaz); sayfa sayfa hepsini çeker."""
    out: list[dict] = []
    start = 0
    while True:
        chunk = q.order("id").range(start, start + page - 1).execute().data or []
        out.extend(chunk)
        if len(chunk) < page:
            return out
        start += page


def _sample_rows(make_q, n: int) -> list[dict]:
    """Önce yalnızca id'leri çeker, rastgele n tanesini seçip tam satırları getirir (tüm havuzdan adil örnek)."""
    ids = [r["id"] for r in _all_rows(make_q("id"))]
    random.shuffle(ids)
    rows: list[dict] = []
    for i in range(0, min(n, len(ids)), 100):
        rows += supabase_admin.table("mock_questions").select("*").in_("id", ids[i:min(i + 100, n)]).execute().data or []
    return rows


def _check(exam_type: str, field: str | None) -> None:
    if exam_type not in ("yds", "yokdil"):
        raise HTTPException(400, "Geçersiz sınav türü")
    if exam_type == "yokdil" and field not in FIELDS:
        raise HTTPException(400, "YÖKDİL için alan seçin: fen, saglik, sosyal")
    if exam_type == "yds" and field:
        raise HTTPException(400, "YDS için alan seçilmez")


def _public_q(q: dict, pos: int) -> dict:
    return {
        "id": q["id"], "position": pos, "category": q["category"], "passage": q.get("passage"),
        "group_key": q.get("group_key"), "question_text": q["question_text"], "options": q["options"],
    }


def build_session_questions(exam_type: str, lang: str, field: str | None, mock_no: int, kind: str) -> list[dict]:
    q = (
        supabase_admin.table("mock_questions")
        .select("*")
        .eq("exam_type", exam_type).eq("lang", lang).eq("pool", "practice").eq("mock_no", mock_no)
        .eq("status", "verified")
    )
    q = q.eq("field", field) if field else q.is_("field", "null")
    rows = sorted(q.execute().data or [], key=lambda r: r["position"] or 0)
    if len(rows) < TOTAL:
        raise HTTPException(404, "Bu deneme henüz hazır değil")
    if kind == "full":
        return rows
    counts: dict[str, int] = {}
    for r in rows:
        counts[r["category"]] = counts.get(r["category"], 0) + 1
    quota = quota_from_counts(counts)  # denemenin gerçek dağılımına göre (YÖKDİL dosyalarında dağılım değişebilir)
    taken: dict[str, int] = {}
    picked = []
    for r in rows:
        c = r["category"]
        if taken.get(c, 0) < quota.get(c, 0):
            taken[c] = taken.get(c, 0) + 1
            picked.append(r)
    return picked


@router.get("/catalog")
def catalog(lang: str = "en", current_user=Depends(get_current_user)):
    """Her tür/alan için hazır denemeler (80 doğrulanmış soru) ve kullanıcının en iyi puanı."""
    rows = _all_rows(
        supabase_admin.table("mock_questions")
        .select("exam_type,field,mock_no")
        .eq("lang", lang).eq("pool", "practice").eq("status", "verified")
    )
    counts: dict[tuple, int] = {}
    for r in rows:
        k = (r["exam_type"], r["field"], r["mock_no"])
        counts[k] = counts.get(k, 0) + 1
    mine = (
        supabase_admin.table("mock_sessions")
        .select("exam_type,field,mock_no,kind,score")
        .eq("user_id", current_user.id).eq("lang", lang).eq("status", "finished").neq("kind", "live")
        .execute().data or []
    )
    best: dict[tuple, float] = {}
    for s in mine:
        k = (s["exam_type"], s["field"], s["mock_no"], s["kind"])
        best[k] = max(best.get(k, 0.0), float(s["score"] or 0))
    out = []
    for et, fields in (("yds", [None]), ("yokdil", list(FIELDS))):
        for f in fields:
            mocks = []
            for n in range(1, MOCKS_PER_TYPE + 1):
                ready = counts.get((et, f, n), 0) >= TOTAL
                mocks.append({
                    "mock_no": n, "ready": ready,
                    "best_short": best.get((et, f, n, "short")), "best_full": best.get((et, f, n, "full")),
                })
            out.append({"exam_type": et, "field": f, "ready_count": sum(1 for m in mocks if m["ready"]), "mocks": mocks})
    bp = {et: [{"category": c, "count": n, "help": CATEGORY_HELP[c]} for c, n, _ in blueprint_for(et)] for et in ("yds", "yokdil")}
    return {
        "lang": lang, "total": TOTAL, "duration_min": DURATION_MIN, "short_total": 20, "short_duration_min": SHORT_DURATION_MIN,
        "blueprint": bp, "groups": out, "is_premium": _is_premium(current_user.id),
    }


@router.post("/start")
def start(body: StartBody, current_user=Depends(get_current_user)):
    _check(body.exam_type, body.field)
    if body.kind not in ("short", "full"):
        raise HTTPException(400, "kind short veya full olmalı")
    if not 1 <= body.mock_no <= MOCKS_PER_TYPE:
        raise HTTPException(400, "Geçersiz deneme numarası")
    if body.kind == "full" and not _is_premium(current_user.id):
        raise HTTPException(402, "Tam deneme (80 soru) premium üyelere açıktır")
    # devam eden oturum varsa onu döndür (sayfa yenilemede süre sıfırlanmasın)
    active = (
        supabase_admin.table("mock_sessions").select("*").eq("user_id", current_user.id)
        .eq("status", "active").eq("exam_type", body.exam_type).eq("kind", body.kind).eq("mock_no", body.mock_no)
        .execute().data or []
    )
    for a in active:
        same = (a["field"] or None) == (body.field or None) and a["lang"] == body.lang
        if same and datetime.fromisoformat(a["ends_at"]) + timedelta(seconds=GRACE_SEC) > datetime.now(UTC):
            return _session_payload(a)
    rows = build_session_questions(body.exam_type, body.lang, body.field, body.mock_no, body.kind)
    minutes = DURATION_MIN if body.kind == "full" else SHORT_DURATION_MIN
    now = datetime.now(UTC)
    sess = (
        supabase_admin.table("mock_sessions").insert({
            "user_id": current_user.id, "exam_type": body.exam_type, "lang": body.lang, "field": body.field,
            "kind": body.kind, "mock_no": body.mock_no, "question_ids": [r["id"] for r in rows],
            "started_at": now.isoformat(), "ends_at": (now + timedelta(minutes=minutes)).isoformat(),
        }).execute().data[0]
    )
    return _session_payload(sess, rows)


def _session_payload(sess: dict, rows: list[dict] | None = None) -> dict:
    if rows is None:
        data = supabase_admin.table("mock_questions").select("*").in_("id", sess["question_ids"]).execute().data or []
        by_id = {r["id"]: r for r in data}
        rows = [by_id[i] for i in sess["question_ids"] if i in by_id]
    return {
        "session_id": sess["id"], "exam_type": sess["exam_type"], "field": sess["field"], "kind": sess["kind"],
        "mock_no": sess["mock_no"], "started_at": sess["started_at"], "ends_at": sess["ends_at"],
        "server_now": datetime.now(UTC).isoformat(),
        "questions": [_public_q(r, i + 1) for i, r in enumerate(rows)],
    }


def finish_session(sess: dict, answers: dict[str, str | None]) -> dict:
    """Ortak puanlama (deneme + canlı). Süre dolduktan sonra gelen cevaplar da puanlanır ama 'late' işaretlenir."""
    data = supabase_admin.table("mock_questions").select("id,category,correct_option").in_("id", sess["question_ids"]).execute().data or []
    by_id = {r["id"]: r for r in data}
    correct = 0
    cat: dict[str, dict] = {}
    ans_rows = []
    for qid in sess["question_ids"]:
        q = by_id.get(qid)
        if not q:
            continue
        sel = (answers.get(qid) or None)
        ok = bool(sel and sel == q["correct_option"])
        correct += ok
        c = cat.setdefault(q["category"], {"correct": 0, "total": 0})
        c["total"] += 1
        c["correct"] += ok
        ans_rows.append({"session_id": sess["id"], "question_id": qid, "selected": sel, "is_correct": ok})
    total = len(sess["question_ids"])
    now = datetime.now(UTC)
    elapsed = int((now - datetime.fromisoformat(sess["started_at"])).total_seconds())
    late = now > datetime.fromisoformat(sess["ends_at"]) + timedelta(seconds=GRACE_SEC)
    score = round(100.0 * correct / total, 1) if total else 0.0
    if ans_rows:
        supabase_admin.table("mock_answers").upsert(ans_rows).execute()
    upd = {
        "status": "finished", "finished_at": now.isoformat(), "correct": correct, "total": total,
        "score": score, "elapsed_sec": min(elapsed, (DURATION_MIN if sess["kind"] != "short" else SHORT_DURATION_MIN) * 60), "by_category": cat,
    }
    supabase_admin.table("mock_sessions").update(upd).eq("id", sess["id"]).execute()
    return {**upd, "late": late}


def rank_of(sess: dict) -> dict:
    q = (
        supabase_admin.table("mock_sessions").select("score,elapsed_sec,user_id")
        .eq("status", "finished").eq("exam_type", sess["exam_type"]).eq("lang", sess["lang"]).eq("kind", sess["kind"])
    )
    q = q.eq("field", sess["field"]) if sess["field"] else q.is_("field", "null")
    q = q.eq("live_exam_id", sess["live_exam_id"]) if sess.get("live_exam_id") else q.eq("mock_no", sess["mock_no"])
    rows = _all_rows(q)
    # kullanıcı başına en iyi sonuç sayılır
    best: dict[str, tuple] = {}
    for r in rows:
        cur = (float(r["score"] or 0), -(r["elapsed_sec"] or 0))
        if r["user_id"] not in best or cur > best[r["user_id"]]:
            best[r["user_id"]] = cur
    mine = (float(sess["score"] or 0), -(sess["elapsed_sec"] or 0))
    better = sum(1 for u, v in best.items() if v > mine and u != sess["user_id"])
    n = max(len(best), 1)
    return {"rank": better + 1, "participants": n, "percentile": round(100.0 * (n - better - 1) / n, 1) if n > 1 else 100.0}


@router.post("/sessions/{session_id}/finish")
def finish(session_id: str, body: FinishBody, current_user=Depends(get_current_user)):
    s = supabase_admin.table("mock_sessions").select("*").eq("id", session_id).eq("user_id", current_user.id).execute().data
    if not s:
        raise HTTPException(404, "Oturum bulunamadı")
    sess = s[0]
    if sess["status"] == "finished":
        return result(session_id, current_user)
    finish_session(sess, body.answers)
    return result(session_id, current_user)


def _limit_sec(sess: dict) -> int:
    try:
        return int((datetime.fromisoformat(sess["ends_at"]) - datetime.fromisoformat(sess["started_at"])).total_seconds())
    except Exception:
        return 0


@router.get("/sessions/{session_id}/result")
def result(session_id: str, current_user=Depends(get_current_user)):
    s = supabase_admin.table("mock_sessions").select("*").eq("id", session_id).eq("user_id", current_user.id).execute().data
    if not s:
        raise HTTPException(404, "Oturum bulunamadı")
    sess = s[0]
    if sess["status"] != "finished":
        raise HTTPException(409, "Sınav henüz bitmedi")
    if sess.get("live_exam_id"):
        from app.services.live_state import refresh

        le = supabase_admin.table("live_exams").select("*").eq("id", sess["live_exam_id"]).execute().data
        if le and refresh(le[0])["status"] in ("scheduled", "live"):
            # canlı sınav bitmeden soru/cevap sızmasın: yalnız toplam puan
            return {"session_id": session_id, "kind": "live", "score": sess["score"], "correct": sess["correct"], "total": sess["total"], "review_locked": True}
    qs = supabase_admin.table("mock_questions").select("*").in_("id", sess["question_ids"]).execute().data or []
    by_id = {r["id"]: r for r in qs}
    ans = {a["question_id"]: a for a in (supabase_admin.table("mock_answers").select("*").eq("session_id", session_id).execute().data or [])}
    review = []
    for i, qid in enumerate(sess["question_ids"]):
        q = by_id.get(qid)
        if not q:
            continue
        a = ans.get(qid) or {}
        review.append({
            **_public_q(q, i + 1), "correct_option": q["correct_option"], "selected": a.get("selected"),
            "is_correct": bool(a.get("is_correct")), "explanation": q.get("explanation"), "topic_tag": q.get("topic_tag"),
        })
    return {
        "session_id": session_id, "exam_type": sess["exam_type"], "field": sess["field"], "kind": sess["kind"],
        "mock_no": sess["mock_no"], "score": sess["score"], "correct": sess["correct"], "total": sess["total"],
        "elapsed_sec": sess["elapsed_sec"], "by_category": sess["by_category"], "review": review,
        "analysis": analyze(sess["exam_type"], review, sess["elapsed_sec"] or 0, _limit_sec(sess)),
        **(rank_of(sess) if sess["mock_no"] not in (0, -1) else {}),
    }


@router.get("/history")
def history(limit: int = 50, current_user=Depends(get_current_user)):
    rows = (
        supabase_admin.table("mock_sessions")
        .select("id,exam_type,field,kind,mock_no,live_exam_id,score,correct,total,elapsed_sec,started_at,status")
        .eq("user_id", current_user.id).eq("status", "finished").order("started_at", desc=True).limit(min(limit, 200)).execute().data or []
    )
    return rows


# ── Admin: soru üretimi (Anthropic kredisi harcar; yalnız admin tetikler) ──────────────────────────
class GenerateBody(BaseModel):
    exam_type: str
    lang: str = "en"
    field: str | None = None
    mock_nos: list[int]


_JOB: dict = {"running": False, "done": [], "current": None, "error": None}


def _run_generation(body: GenerateBody) -> None:
    from app.services.mock_generator import generate_mock

    _JOB.update(running=True, done=[], current=None, error=None)
    try:
        for n in body.mock_nos:
            _JOB["current"] = n
            stats = generate_mock(body.exam_type, body.lang, body.field, n)
            _JOB["done"].append({"mock_no": n, **stats})
    except Exception as exc:
        _JOB["error"] = f"{type(exc).__name__}: {exc}"
    finally:
        _JOB.update(running=False, current=None)


@router.post("/admin/generate")
def admin_generate(body: GenerateBody, background: BackgroundTasks, admin=Depends(get_current_admin_full)):
    _check(body.exam_type, body.field)
    if _JOB["running"]:
        raise HTTPException(409, "Bir üretim işi zaten çalışıyor")
    nos = [n for n in body.mock_nos if 1 <= n <= MOCKS_PER_TYPE][:5]  # tek istekte en fazla 5 deneme
    if not nos:
        raise HTTPException(400, "mock_nos boş")
    background.add_task(_run_generation, GenerateBody(exam_type=body.exam_type, lang=body.lang, field=body.field, mock_nos=nos))
    return {"started": True, "mock_nos": nos}


@router.get("/admin/status")
def admin_status(admin=Depends(get_current_admin_full)):
    rows = _all_rows(supabase_admin.table("mock_questions").select("exam_type,lang,field,mock_no,status").eq("pool", "practice"))
    agg: dict[str, dict] = {}
    for r in rows:
        k = f"{r['exam_type']}/{r['lang']}/{r['field'] or '-'}/{r['mock_no']}"
        a = agg.setdefault(k, {"verified": 0, "other": 0})
        a["verified" if r["status"] == "verified" else "other"] += 1
    return {"job": _JOB, "mocks": agg}


# ── Sınav Sonuç Analizi (deneme + pratik sınavlar) ────────────────────────────────────────────────
def _level_of(score: float) -> str:
    for lo, name in ((90, "A"), (80, "B"), (70, "C"), (60, "D"), (50, "E")):
        if score >= lo:
            return name
    return "-"


def _chunks(items: list, n: int = 200):
    for i in range(0, len(items), n):
        yield items[i : i + n]


LEVEL_STEPS = [("A", 90), ("B", 80), ("C", 70), ("D", 60), ("E", 50)]


def _overview(all_sess: list[dict], attempts: list[dict], exams_list: list[dict], est: float | None) -> dict:
    """Genel bakış özeti: çalışma hacmi, süre, seri, haftalık tutarlılık, ısı haritası, sınav türü özeti, sonraki seviye."""
    tz = ZoneInfo("Europe/Istanbul")

    def day(iso: str) -> str:
        return datetime.fromisoformat(iso).astimezone(tz).date().isoformat()

    acts: dict[str, int] = {}
    for s in all_sess:
        acts[day(s["started_at"])] = acts.get(day(s["started_at"]), 0) + (s["total"] or 0)
    for a in attempts:
        if a.get("created_at"):
            d = day(a["created_at"])
            acts[d] = acts.get(d, 0) + 1
    today = datetime.now(tz).date()
    heat = [{"date": (today - timedelta(days=i)).isoformat(), "count": acts.get((today - timedelta(days=i)).isoformat(), 0)} for i in range(83, -1, -1)]
    streak = 0
    cursor = today if acts.get(today.isoformat()) else today - timedelta(days=1)
    while acts.get(cursor.isoformat()):
        streak += 1
        cursor -= timedelta(days=1)
    weeks: dict[str, int] = {}
    for d, n in acts.items():
        y, w, _ = datetime.fromisoformat(d).isocalendar()
        weeks[f"{y}-W{w:02d}"] = weeks.get(f"{y}-W{w:02d}", 0) + n
    weekly = [{"week": k, "questions": v} for k, v in sorted(weeks.items())][-8:]
    mock_sessions = [s for s in all_sess if s["mock_no"] not in (0, -1)]
    mock_q = sum(s["total"] or 0 for s in all_sess)
    mock_time = sum(s["elapsed_sec"] or 0 for s in all_sess)
    by_type: dict[str, list[dict]] = {}
    for e in reversed(exams_list):  # eski → yeni
        by_type.setdefault(f"{e['exam_type']}|{e['field'] or ''}", []).append(e)
    types = []
    for key, lst in by_type.items():
        et, fld = key.split("|")
        sc = [x["score"] for x in lst]
        types.append({
            "exam_type": et, "field": fld or None, "count": len(lst), "avg": round(sum(sc) / len(sc), 1), "best": max(sc), "last": sc[-1],
            "change": round(sc[-1] - sc[0], 1) if len(sc) > 1 else None,
        })
    nxt = None
    if est is not None:
        for lv, pts in reversed(LEVEL_STEPS):  # E→A
            if est < pts:
                nxt = {"level": lv, "points": pts, "need": round(pts - est, 1)}
                break
    scores = [float(s["score"] or 0) for s in mock_sessions]
    return {
        "total_questions": mock_q + len(attempts), "mock_questions": mock_q, "practice_questions": len(attempts),
        "study_seconds": mock_time, "active_days": len(acts), "streak": streak, "heatmap": heat, "weekly": weekly,
        "avg_sec_per_question": round(sum(s["elapsed_sec"] or 0 for s in mock_sessions) / max(sum(s["total"] or 0 for s in mock_sessions), 1), 1) if mock_sessions else None,
        "first_score": scores[0] if scores else None, "latest_score": scores[-1] if scores else None,
        "improvement": round(scores[-1] - scores[0], 1) if len(scores) > 1 else None,
        "types": types, "next_level": nxt,
        "best_rank": min((e["rank"] for e in exams_list if e.get("rank")), default=None),
    }


def _ranks_for(sessions: list[dict], uid: str) -> dict[str, dict]:
    """Oturum başına sıralama (grup başına tek sorgu). Henüz bitmemiş canlı sınavlar için sıralama verilmez."""
    from app.services.live_state import refresh

    live_ok: dict[str, bool] = {}
    out: dict[str, dict] = {}
    groups: dict[tuple, list[dict]] = {}
    for s in sessions:
        if s["live_exam_id"]:
            if s["live_exam_id"] not in live_ok:
                le = supabase_admin.table("live_exams").select("*").eq("id", s["live_exam_id"]).execute().data
                live_ok[s["live_exam_id"]] = bool(le and refresh(le[0])["status"] == "finished")
            if not live_ok[s["live_exam_id"]]:
                continue
        groups.setdefault((s["exam_type"], s["lang"], s["field"], s["kind"], s["live_exam_id"], s["mock_no"]), []).append(s)
    for (et, lang, field, kind, live_id, mock_no), mine in groups.items():
        q = supabase_admin.table("mock_sessions").select("score,elapsed_sec,user_id").eq("status", "finished").eq("exam_type", et).eq("lang", lang).eq("kind", kind)
        q = q.eq("field", field) if field else q.is_("field", "null")
        q = q.eq("live_exam_id", live_id) if live_id else q.eq("mock_no", mock_no)
        rows = _all_rows(q)
        best: dict[str, tuple] = {}
        for r in rows:
            cur = (float(r["score"] or 0), -(r["elapsed_sec"] or 0))
            if r["user_id"] not in best or cur > best[r["user_id"]]:
                best[r["user_id"]] = cur
        n = max(len(best), 1)
        for s in mine:
            me = (float(s["score"] or 0), -(s["elapsed_sec"] or 0))
            better = sum(1 for u, v in best.items() if v > me and u != uid)
            out[s["id"]] = {"rank": better + 1, "participants": n, "percentile": round(100.0 * (n - better - 1) / n, 1) if n > 1 else 100.0}
    return out


@router.get("/analysis")
def analysis(current_user=Depends(get_current_user)):
    """Kişiye yol gösteren analiz: deneme sonuçları (tür bazlı doğruluk, eğilim, seviye) + pratik sınav konu zayıflıkları."""
    uid = current_user.id
    sess = (
        supabase_admin.table("mock_sessions")
        .select("id,exam_type,lang,field,kind,mock_no,live_exam_id,score,correct,total,elapsed_sec,by_category,started_at")
        .eq("user_id", uid).eq("status", "finished").order("started_at").limit(500).execute().data or []
    )
    all_sess = list(sess)
    by_cat: dict[str, dict] = {}
    trend = []
    for s in sess:
        if s["mock_no"] not in (0, -1):
                trend.append({"at": s["started_at"], "score": float(s["score"] or 0), "exam_type": s["exam_type"], "kind": s["kind"]})
        for c, v in (s.get("by_category") or {}).items():
            a = by_cat.setdefault(c, {"correct": 0, "total": 0})
            a["correct"] += v.get("correct", 0)
            a["total"] += v.get("total", 0)
    cats = sorted(
        ({"category": c, "correct": v["correct"], "total": v["total"], "pct": round(100 * v["correct"] / v["total"]) if v["total"] else 0, "help": CATEGORY_HELP.get(c, c)} for c, v in by_cat.items()),
        key=lambda x: x["pct"],
    )
    sess = [s for s in sess if s["mock_no"] not in (0, -1)]
    cat_series: dict[str, list] = {}
    for s in sess:
        for c, v in (s.get("by_category") or {}).items():
            if v.get("total"):
                cat_series.setdefault(c, []).append({"at": s["started_at"], "pct": round(100 * v["correct"] / v["total"])})
    ranks = _ranks_for(sess[-60:], uid)
    exams_list = [
        {
            "id": s["id"], "exam_type": s["exam_type"], "field": s["field"], "kind": s["kind"], "mock_no": s["mock_no"],
            "live": bool(s["live_exam_id"]), "score": float(s["score"] or 0), "correct": s["correct"], "total": s["total"],
            "elapsed_sec": s["elapsed_sec"], "at": s["started_at"], "by_category": s.get("by_category") or {}, **ranks.get(s["id"], {}),
        }
        for s in reversed(sess[-60:])
    ]
    full = [s for s in sess if s["kind"] in ("full", "live")]
    avg_full = round(sum(float(s["score"] or 0) for s in full) / len(full), 1) if full else None
    last_five = [float(s["score"] or 0) for s in sess[-5:]]
    est = round(sum(last_five) / len(last_five), 1) if last_five else None

    # Pratik sınavlar (exam_sessions/attempts): sınav türü ve konu etiketi bazlı
    psess = supabase_admin.table("exam_sessions").select("id,exam_type").eq("user_id", uid).limit(2000).execute().data or []
    type_of = {p["id"]: p["exam_type"] for p in psess}
    attempts: list[dict] = []
    for ch in _chunks(list(type_of)):
        attempts += supabase_admin.table("exam_attempts").select("session_id,question_id,is_correct,created_at").in_("session_id", ch).limit(20000).execute().data or []
    qids = list({a["question_id"] for a in attempts})
    tag_of: dict[str, str | None] = {}
    for ch in _chunks(qids):
        for r in supabase_admin.table("exam_questions").select("id,topic_tag").in_("id", ch).execute().data or []:
            tag_of[r["id"]] = r["topic_tag"]
    by_type: dict[str, dict] = {}
    by_tag: dict[str, dict] = {}
    for a in attempts:
        t = by_type.setdefault(type_of.get(a["session_id"], "?"), {"correct": 0, "total": 0})
        t["total"] += 1
        t["correct"] += bool(a["is_correct"])
        tag = tag_of.get(a["question_id"])
        if tag:
            g = by_tag.setdefault(tag, {"correct": 0, "total": 0})
            g["total"] += 1
            g["correct"] += bool(a["is_correct"])
    weak_tags = sorted(
        ({"topic_tag": k, "correct": v["correct"], "total": v["total"], "pct": round(100 * v["correct"] / v["total"])} for k, v in by_tag.items() if v["total"] >= 3),
        key=lambda x: x["pct"],
    )[:8]
    # Konu bazlı haftalık eğilim (en çok çözülen 6 konu)
    wk: dict[str, dict[str, list]] = {}
    for a in attempts:
        tag = tag_of.get(a["question_id"])
        if not tag or not a.get("created_at"):
            continue
        d = datetime.fromisoformat(a["created_at"])
        y, w, _ = d.isocalendar()
        b = wk.setdefault(tag, {}).setdefault(f"{y}-W{w:02d}", [0, 0])
        b[0] += bool(a["is_correct"])
        b[1] += 1
    top_tags = sorted(wk, key=lambda k: -sum(v[1] for v in wk[k].values()))[:6]
    topic_trends = [
        {
            "topic_tag": k, "total": sum(v[1] for v in wk[k].values()),
            "pct": round(100 * sum(v[0] for v in wk[k].values()) / max(sum(v[1] for v in wk[k].values()), 1)),
            "series": [{"week": w, "pct": round(100 * c / n), "n": n} for w, (c, n) in sorted(wk[k].items())][-12:],
        }
        for k in top_tags if sum(v[1] for v in wk[k].values()) >= 3
    ]
    psess_rows = (
        supabase_admin.table("exam_sessions").select("id,exam_type,session_mode,total_questions,score,started_at")
        .eq("user_id", uid).not_.is_("ended_at", "null").order("started_at").limit(300).execute().data or []
    )
    practice_series = [
        {"at": r["started_at"], "exam_type": r["exam_type"], "mode": r["session_mode"], "total": r["total_questions"],
         "pct": round(100 * (r["score"] or 0) / r["total_questions"]) if r["total_questions"] else 0}
        for r in psess_rows if r["total_questions"]
    ][-60:]
    overview = _overview(all_sess, attempts, exams_list, est)
    practice = [{"exam_type": k, "correct": v["correct"], "total": v["total"], "pct": round(100 * v["correct"] / v["total"]) if v["total"] else 0} for k, v in by_type.items()]

    return {
        "mock_count": len(sess), "avg_full_score": avg_full, "estimated_score": est,
        "estimated_level": _level_of(est) if est is not None else None,
        "best_score": max((float(s["score"] or 0) for s in sess), default=None),
        "trend": trend[-30:], "categories": cats, "weakest_categories": cats[:3],
        "practice_by_type": practice, "weak_topics": weak_tags,
        "overview": overview, "exams": exams_list, "category_trends": cat_series, "topic_trends": topic_trends, "practice_series": practice_series,
        "recent": [{"id": s["id"], "exam_type": s["exam_type"], "field": s["field"], "kind": s["kind"], "mock_no": s["mock_no"], "score": s["score"], "correct": s["correct"], "total": s["total"], "at": s["started_at"]} for s in reversed(sess[-10:])],
    }


# ───────────── Günlük hata tekrarı (mock_no=0 sentinel) ─────────────
DAILY_COUNT = 10
DAILY_MINUTES = 15


def _today_start() -> str:
    tz = ZoneInfo("Europe/Istanbul")
    return datetime.now(tz).replace(hour=0, minute=0, second=0, microsecond=0).astimezone(UTC).isoformat()


def _wrong_pool(uid: str) -> list[str]:
    """Daha önce yanlış yapılıp sonradan doğru yapılmamış deneme soruları (en eski yanlış önce)."""
    sess = (
        supabase_admin.table("mock_sessions").select("id,started_at").eq("user_id", uid).eq("status", "finished").is_("live_exam_id", "null")
        .order("started_at").limit(500).execute().data or []
    )
    order = {s["id"]: i for i, s in enumerate(sess)}
    state: dict[str, tuple[int, bool]] = {}
    for ch in _chunks(list(order)):
        for a in supabase_admin.table("mock_answers").select("session_id,question_id,is_correct").in_("session_id", ch).limit(20000).execute().data or []:
            i = order[a["session_id"]]
            if a["question_id"] not in state or i >= state[a["question_id"]][0]:
                state[a["question_id"]] = (i, bool(a["is_correct"]))
    return [q for q, (_, ok) in sorted(state.items(), key=lambda kv: kv[1][0]) if not ok]


@router.get("/daily")
def daily(lang: str = "en", current_user=Depends(get_current_user)):
    uid = current_user.id
    done = (
        supabase_admin.table("mock_sessions").select("id,score").eq("user_id", uid).eq("mock_no", 0).eq("status", "finished")
        .gte("started_at", _today_start()).execute().data or []
    )
    pool = _wrong_pool(uid)
    # sıradaki kısa test: henüz kısa testini bitirmediği ilk hazır YDS denemesi
    finished_short = {
        r["mock_no"] for r in (
            supabase_admin.table("mock_sessions").select("mock_no").eq("user_id", uid).eq("exam_type", "yds").eq("lang", lang).eq("kind", "short").eq("status", "finished").execute().data or []
        )
    }
    ready = _all_rows(supabase_admin.table("mock_questions").select("mock_no").eq("exam_type", "yds").eq("lang", lang).eq("pool", "practice").eq("status", "verified"))
    counts: dict[int, int] = {}
    for r in ready:
        counts[r["mock_no"]] = counts.get(r["mock_no"], 0) + 1
    nxt = next((n for n in sorted(counts) if counts[n] >= TOTAL and n not in finished_short), None)
    return {"done_today": bool(done), "today_score": done[0]["score"] if done else None, "wrong_pool": len(pool), "next_short_mock": nxt}


@router.post("/daily/start")
def daily_start(lang: str = "en", current_user=Depends(get_current_user)):
    uid = current_user.id
    now = datetime.now(UTC)
    active = supabase_admin.table("mock_sessions").select("*").eq("user_id", uid).eq("mock_no", 0).eq("status", "active").execute().data or []
    for a in active:
        if datetime.fromisoformat(a["ends_at"]) + timedelta(seconds=GRACE_SEC) > now:
            return _session_payload(a)
    ids = _wrong_pool(uid)[:DAILY_COUNT]
    rows: list[dict] = []
    for ch in _chunks(ids):
        rows += supabase_admin.table("mock_questions").select("*").in_("id", ch).eq("status", "verified").eq("lang", lang).execute().data or []
    # Yanlış havuzu yetersizse, en zayıf kategoriden hazır deneme sorularıyla tamamla
    if len(rows) < DAILY_COUNT:
        have = {r["id"] for r in rows}
        extra = _sample_rows(
            lambda sel: supabase_admin.table("mock_questions").select(sel).eq("pool", "practice").eq("status", "verified").eq("lang", lang).in_("exam_type", ["yds", "yokdil"]), 400
        )
        extra = [r for r in extra if r["id"] not in have and not r.get("passage")]
        random.shuffle(extra)
        rows += extra[: DAILY_COUNT - len(rows)]
    if not rows:
        raise HTTPException(404, "Henüz tekrar edilecek soru yok; önce bir deneme çöz")
    random.shuffle(rows)
    first = rows[0]
    sess = supabase_admin.table("mock_sessions").insert({
        "user_id": uid, "exam_type": first["exam_type"], "lang": first["lang"], "field": first["field"], "kind": "short", "mock_no": 0,
        "question_ids": [r["id"] for r in rows], "started_at": now.isoformat(), "ends_at": (now + timedelta(minutes=DAILY_MINUTES)).isoformat(),
    }).execute().data[0]
    return _session_payload(sess, rows)


class CategoryBody(BaseModel):
    category: str
    exam_type: str = "yds"
    lang: str = "en"


@router.post("/category/start")
def category_start(body: CategoryBody, current_user=Depends(get_current_user)):
    """Zayıf soru türünden 10 soruluk hızlı pratik (mock_no=-1 sentinel: trend/sıralama/günlük plana sayılmaz)."""
    uid = current_user.id
    now = datetime.now(UTC)
    wrong = set(_wrong_pool(uid))
    rows = _sample_rows(
        lambda sel: supabase_admin.table("mock_questions").select(sel).eq("pool", "practice").eq("status", "verified")
        .eq("exam_type", body.exam_type).eq("lang", body.lang).eq("category", body.category), 300
    )
    random.shuffle(rows)
    rows.sort(key=lambda r: r["id"] not in wrong)  # önce daha önce yanlış yapılanlar
    rows = rows[:DAILY_COUNT]
    if not rows:
        raise HTTPException(404, "Bu soru türünde henüz hazır soru yok")
    random.shuffle(rows)
    first = rows[0]
    sess = supabase_admin.table("mock_sessions").insert({
        "user_id": uid, "exam_type": first["exam_type"], "lang": first["lang"], "field": first["field"], "kind": "short", "mock_no": -1,
        "question_ids": [r["id"] for r in rows], "started_at": now.isoformat(), "ends_at": (now + timedelta(minutes=DAILY_MINUTES)).isoformat(),
    }).execute().data[0]
    return _session_payload(sess, rows)
