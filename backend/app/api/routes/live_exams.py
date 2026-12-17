"""Canlı YDS / YÖKDİL sınavları: tarih anketi, sabit saatte ortak sınav, 15 dk giriş penceresi, sıralama.

Sorular pool='live' (live_exam_id'ye bağlı) rezerv havuzundadır; deneme/pratik akışlarında asla görünmez.
Sınav bitene kadar inceleme/cevap anahtarı kilitli (mock_exams.result bunu etkin duruma göre uygular).
"""
from __future__ import annotations

import calendar
from datetime import UTC, date, datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.api.routes.mock_exams import _public_q
from app.core.auth import get_current_admin_full, get_current_user
from app.core.database import supabase_admin
from app.services.entitlements import get_tier
from app.services.live_state import _dt, join_window, refresh
from app.services.mock_blueprints import DURATION_MIN, FIELDS, TOTAL, blueprint_for

router = APIRouter()
TR = ZoneInfo("Europe/Istanbul")
# Canlı sınav premium: bronz 40, gümüş 60, altın tüm 80 soru (ücretsiz üyeler giremez). Soru sayısı kullanıcıya göre
# eşit aralıklı seçilir (blueprint dağılımı korunur); puan kullanıcının kendi soru sayısı üzerinden yüzde olarak hesaplanır.
LIVE_QUESTIONS = {"bronze": 40, "silver": 60, "gold": 80}
POLL_OPEN_DAYS = 21  # anket, kapanışından bu kadar gün önce görünür olur; öncesinde sınav kullanıcıdan gizlidir (zamanı gelince otomatik yayınlanır)
LANG = "en"  # varsayılan dil; schedule-year `lang` ile başka dil için de sınav açabilir (soru bankası hazır oldukça)
LANGS = {"en": "", "de": "Almanca", "fr": "Fransızca", "ru": "Rusça", "ar": "Arapça", "es": "İspanyolca", "it": "İtalyanca"}
# Dil başına açılabilecek sınav türleri (gerçek ÖSYM: YÖKDİL'de Almanca/Fransızca/Arapça yalnız Sosyal, Rusça/İspanyolca/İtalyanca YDS)
LANG_EXAMS: dict[str, tuple[tuple[str, str | None], ...]] = {
    "en": (("yds", None), ("yokdil", "fen"), ("yokdil", "saglik"), ("yokdil", "sosyal")),
    "de": (("yds", None), ("yokdil", "sosyal")),
    "fr": (("yds", None), ("yokdil", "sosyal")),
    "ar": (("yds", None), ("yokdil", "sosyal")),
    "ru": (("yds", None),),
    "es": (("yds", None),),
    "it": (("yds", None),),
}
PAGE = 1000  # Supabase tek yanıtta en fazla 1000 satır döner; limit(100000) sessizce kırpılırdı


def _fetch_all(make_query) -> list[dict]:
    """make_query() her çağrıda taze bir sorgu üretir; sayfa sayfa okuyup hepsini birleştirir."""
    out: list[dict] = []
    start = 0
    while True:
        chunk = make_query().range(start, start + PAGE - 1).execute().data or []
        out.extend(chunk)
        if len(chunk) < PAGE:
            return out
        start += PAGE


def _hidden(exam: dict, now: datetime) -> bool:
    """Anket aşamasındaki sınav, anket açılış zamanından (kapanış - POLL_OPEN_DAYS) önce kullanıcıya gösterilmez."""
    if exam.get("status") != "polling":
        return False
    closes = _dt(exam.get("poll_closes_at"))
    return bool(closes and now < closes - timedelta(days=POLL_OPEN_DAYS))


def _title(exam_type: str, field: str | None, year: int, season: int, lang: str = "en") -> str:
    base = "YDS" if exam_type == "yds" else f"YÖKDİL {({'fen': 'Fen', 'saglik': 'Sağlık', 'sosyal': 'Sosyal'}).get(field or '', '')}".strip()
    lang_name = LANGS.get(lang, "")
    return f"{base}{' ' + lang_name if lang_name else ''} Canlı Sınav {year}/{season}"


def _ready_count(exam_id: str) -> int:
    r = supabase_admin.table("mock_questions").select("id", count="exact").eq("live_exam_id", exam_id).eq("pool", "live").eq("status", "verified").execute()
    return r.count or 0


def _pick(rows: list[dict], n: int) -> list[dict]:
    if n >= len(rows):
        return rows
    return [rows[(i * len(rows)) // n] for i in range(n)]


def _view(exam: dict, uid: str, now: datetime, tier: str | None = None) -> dict:
    opts = supabase_admin.table("live_exam_options").select("id,starts_at").eq("live_exam_id", exam["id"]).order("starts_at").execute().data or []
    votes = _fetch_all(lambda: supabase_admin.table("live_exam_votes").select("option_id,user_id").eq("live_exam_id", exam["id"]).order("user_id"))
    cnt: dict[str, int] = {}
    mine = None
    for v in votes:
        cnt[v["option_id"]] = cnt.get(v["option_id"], 0) + 1
        if v["user_id"] == uid:
            mine = v["option_id"]
    sess = supabase_admin.table("mock_sessions").select("id,status,score").eq("live_exam_id", exam["id"]).eq("user_id", uid).execute().data or []
    win = join_window(exam)
    can_join = bool(tier and win and exam["status"] in ("scheduled", "live") and win[0] <= now <= win[1] and not (sess and sess[0]["status"] == "finished"))
    return {
        "id": exam["id"], "exam_type": exam["exam_type"], "field": exam["field"], "title": exam["title"], "year": exam["year"], "season": exam["season"],
        "status": exam["status"], "starts_at": exam["starts_at"], "duration_min": exam["duration_min"], "join_window_min": exam["join_window_min"],
        "poll_closes_at": exam["poll_closes_at"],
        "join_deadline": win[1].isoformat() if win else None,
        "options": [{"id": o["id"], "starts_at": o["starts_at"], "votes": cnt.get(o["id"], 0)} for o in opts],
        "my_vote": mine, "total_votes": len(votes),
        "my_session": ({"id": sess[0]["id"], "status": sess[0]["status"], "score": sess[0]["score"]} if sess else None),
        "can_join": can_join, "ready": _ready_count(exam["id"]) >= TOTAL,
        "server_now": now.isoformat(),
        "my_tier": tier, "my_question_count": LIVE_QUESTIONS.get(tier or ""),
    }


@router.get("/exams")
def list_exams(current_user=Depends(get_current_user)):
    """Yaklaşan, devam eden ve son bitmiş canlı sınavlar (gruplama istemcide)."""
    now = datetime.now(UTC)
    rows = supabase_admin.table("live_exams").select("*").neq("status", "cancelled").order("starts_at", desc=False, nullsfirst=False).limit(200).execute().data or []
    tier = get_tier(current_user.id)
    out = []
    for r in rows:
        r = refresh(r, now)
        if _hidden(r, now):
            continue
        if r["status"] == "finished" and _dt(r["starts_at"]) and _dt(r["starts_at"]) < now - timedelta(days=60):
            continue
        out.append(_view(r, current_user.id, now, tier))
    return {"exams": out, "server_now": now.isoformat(), "my_tier": tier}


class VoteBody(BaseModel):
    option_id: str


@router.post("/exams/{exam_id}/vote")
def vote(exam_id: str, body: VoteBody, current_user=Depends(get_current_user)):
    now = datetime.now(UTC)
    ex = supabase_admin.table("live_exams").select("*").eq("id", exam_id).execute().data
    if not ex:
        raise HTTPException(404, "Sınav bulunamadı")
    exam = refresh(ex[0], now)
    if _hidden(exam, now):
        raise HTTPException(404, "Sınav bulunamadı")
    if exam["status"] != "polling":
        raise HTTPException(409, "Tarih anketi kapandı")
    opt = supabase_admin.table("live_exam_options").select("id").eq("id", body.option_id).eq("live_exam_id", exam_id).execute().data
    if not opt:
        raise HTTPException(400, "Geçersiz seçenek")
    supabase_admin.table("live_exam_votes").upsert(
        {"live_exam_id": exam_id, "user_id": current_user.id, "option_id": body.option_id}, on_conflict="live_exam_id,user_id"
    ).execute()
    return _view(exam, current_user.id, now, get_tier(current_user.id))


@router.post("/exams/{exam_id}/join")
def join(exam_id: str, current_user=Depends(get_current_user)):
    """Giriş yalnız [başlangıç, başlangıç+15 dk] aralığında. Tüm katılımcıların bitişi aynıdır (starts_at + 180 dk)."""
    now = datetime.now(UTC)
    tier = get_tier(current_user.id)
    if not tier:
        raise HTTPException(402, "Canlı sınavlar premium üyelere açıktır (Bronz 40, Gümüş 60, Altın 80 soru)")
    ex = supabase_admin.table("live_exams").select("*").eq("id", exam_id).execute().data
    if not ex:
        raise HTTPException(404, "Sınav bulunamadı")
    exam = refresh(ex[0], now)
    if exam["status"] not in ("scheduled", "live"):
        raise HTTPException(409, "Bu sınav şu an girişe açık değil")
    win = join_window(exam)
    if not win or now < win[0]:
        raise HTTPException(425, "Sınav henüz başlamadı; giriş yalnız başlangıç saatinden sonraki ilk 15 dakikada yapılır")
    existing = supabase_admin.table("mock_sessions").select("*").eq("live_exam_id", exam_id).eq("user_id", current_user.id).execute().data or []
    ends_at = win[0] + timedelta(minutes=exam["duration_min"])
    if existing:
        s = existing[0]
        if s["status"] == "finished":
            raise HTTPException(409, "Bu sınava zaten girdin")
        return _payload(s, now)  # bağlantı kopması/sayfa yenileme: aynı oturuma dön
    if now > win[1]:
        raise HTTPException(403, "Giriş süresi (ilk 15 dakika) geçti; bu sınava giremezsin")
    rows = (
        supabase_admin.table("mock_questions").select("*").eq("live_exam_id", exam_id).eq("pool", "live").eq("status", "verified").execute().data or []
    )
    rows = sorted(rows, key=lambda r: r["position"] or 0)
    if len(rows) < TOTAL:
        raise HTTPException(409, "Sınav soruları henüz hazır değil")
    rows = _pick(rows, LIVE_QUESTIONS[tier])
    s = supabase_admin.table("mock_sessions").insert({
        "user_id": current_user.id, "exam_type": exam["exam_type"], "lang": exam["lang"], "field": exam["field"], "kind": "live",
        "live_exam_id": exam_id, "question_ids": [r["id"] for r in rows], "started_at": now.isoformat(), "ends_at": ends_at.isoformat(),
    }).execute().data[0]
    return _payload(s, now, rows)


def _payload(sess: dict, now: datetime, rows: list[dict] | None = None) -> dict:
    if rows is None:
        data = supabase_admin.table("mock_questions").select("*").in_("id", sess["question_ids"]).execute().data or []
        by_id = {r["id"]: r for r in data}
        rows = [by_id[i] for i in sess["question_ids"] if i in by_id]
    return {
        "session_id": sess["id"], "exam_type": sess["exam_type"], "field": sess["field"], "kind": "live", "mock_no": None,
        "started_at": sess["started_at"], "ends_at": sess["ends_at"], "server_now": now.isoformat(),
        "questions": [_public_q(r, i + 1) for i, r in enumerate(rows)],
    }


@router.get("/exams/{exam_id}/leaderboard")
def leaderboard(exam_id: str, current_user=Depends(get_current_user)):
    now = datetime.now(UTC)
    ex = supabase_admin.table("live_exams").select("*").eq("id", exam_id).execute().data
    if not ex:
        raise HTTPException(404, "Sınav bulunamadı")
    exam = refresh(ex[0], now)
    if exam["status"] != "finished":
        raise HTTPException(409, "Sıralama sınav bittikten sonra açılır")
    rows = _fetch_all(lambda: supabase_admin.table("mock_sessions").select("user_id,score,correct,elapsed_sec").eq("live_exam_id", exam_id).eq("status", "finished").order("user_id"))
    rows.sort(key=lambda r: (-float(r["score"] or 0), r["elapsed_sec"] or 0))
    me = next((i for i, r in enumerate(rows) if r["user_id"] == current_user.id), None)
    top = [{"rank": i + 1, "score": float(r["score"] or 0), "correct": r["correct"], "elapsed_sec": r["elapsed_sec"], "me": r["user_id"] == current_user.id} for i, r in enumerate(rows[:20])]
    return {"participants": len(rows), "top": top, "my_rank": (me + 1) if me is not None else None,
            "avg_score": round(sum(float(r["score"] or 0) for r in rows) / len(rows), 1) if rows else None}


# ───────────── Admin ─────────────
def _sundays(year: int, month: int) -> list[date]:
    return [date(year, month, d) for d in range(8, calendar.monthrange(year, month)[1] + 1) if date(year, month, d).weekday() == 6][:3]


class YearBody(BaseModel):
    year: int
    lang: str = LANG  # sınav dili (en, de, fr, ru, ar, es, it)


@router.post("/admin/schedule-year")
def schedule_year(body: YearBody, admin=Depends(get_current_admin_full)):
    """Yıl için 4 sezon × dilin sınav türleri (LANG_EXAMS; İngilizce 4 tür = 16 sınav, Rusça/İspanyolca/İtalyanca yalnız YDS) açar; her biri için 3 pazar günü 10:00 anket seçeneği.
    Sezonlar: Şubat, Mayıs, Ağustos, Kasım. Anket, ilk seçeneğin 5 gün öncesinde kapanır. Mevcutlar atlanır."""
    if body.lang not in LANGS:
        raise HTTPException(400, f"Geçersiz dil: {body.lang}")
    created = 0
    for season, month in enumerate((2, 5, 8, 11), start=1):
        opts = [datetime.combine(d, datetime.min.time(), tzinfo=TR).replace(hour=10).astimezone(UTC) for d in _sundays(body.year, month)]
        for et, fld in LANG_EXAMS[body.lang]:
            ex = supabase_admin.table("live_exams").select("id").eq("exam_type", et).eq("lang", body.lang).eq("year", body.year).eq("season", season)
            ex = ex.eq("field", fld) if fld else ex.is_("field", "null")
            if ex.execute().data:
                continue
            row = supabase_admin.table("live_exams").insert({
                "exam_type": et, "lang": body.lang, "field": fld, "title": _title(et, fld, body.year, season, body.lang), "year": body.year, "season": season,
                "duration_min": DURATION_MIN, "poll_closes_at": (opts[0] - timedelta(days=5)).isoformat(),
            }).execute().data[0]
            supabase_admin.table("live_exam_options").insert([{"live_exam_id": row["id"], "starts_at": o.isoformat()} for o in opts]).execute()
            created += 1
    return {"created": created}


class QuestionsBody(BaseModel):
    questions: list[dict]  # data/mock_exams/*.json ile aynı biçim (position, category, group, passage, question_text, options, correct, explanation)


@router.post("/admin/exams/{exam_id}/questions")
def upload_questions(exam_id: str, body: QuestionsBody, admin=Depends(get_current_admin_full)):
    ex = supabase_admin.table("live_exams").select("*").eq("id", exam_id).execute().data
    if not ex:
        raise HTTPException(404, "Sınav bulunamadı")
    exam = ex[0]
    qs = body.questions
    if len(qs) != TOTAL:
        raise HTTPException(400, f"{TOTAL} soru gerekli (gelen: {len(qs)})")
    expected = {c: n for c, n, _ in blueprint_for(exam["exam_type"])}
    got: dict[str, int] = {}
    for q in qs:
        got[q["category"]] = got.get(q["category"], 0) + 1
        if len(q.get("options", [])) != 5 or q.get("correct") not in "abcde":
            raise HTTPException(400, f"Soru {q.get('position')}: 5 şık ve a-e doğru cevap gerekli")
    if got != expected:
        raise HTTPException(400, f"Kategori dağılımı hatalı: {got}")
    if _ready_count(exam_id):
        raise HTTPException(409, "Bu sınavın soruları zaten yüklü")
    rows = [{
        "exam_type": exam["exam_type"], "lang": exam["lang"], "field": exam["field"], "category": q["category"], "pool": "live",
        "live_exam_id": exam_id, "position": q["position"], "group_key": (f"live-{exam_id[:8]}-{q['group']}" if q.get("group") else None),
        "passage": q.get("passage"), "question_text": q["question_text"], "options": q["options"], "correct_option": q["correct"],
        "explanation": q.get("explanation"), "status": "verified", "ai_verdict": "author_upload",
    } for q in qs]
    supabase_admin.table("mock_questions").insert(rows).execute()
    return {"ok": True, "count": len(rows)}


class PollBody(BaseModel):
    options: list[str]  # ISO tarih-saat listesi
    poll_closes_at: str | None = None


@router.post("/admin/exams/{exam_id}/poll")
def set_poll(exam_id: str, body: PollBody, admin=Depends(get_current_admin_full)):
    ex = supabase_admin.table("live_exams").select("*").eq("id", exam_id).execute().data
    if not ex or ex[0]["status"] != "polling":
        raise HTTPException(409, "Yalnız anket aşamasındaki sınav düzenlenir")
    supabase_admin.table("live_exam_options").delete().eq("live_exam_id", exam_id).execute()
    supabase_admin.table("live_exam_options").insert([{"live_exam_id": exam_id, "starts_at": o} for o in body.options]).execute()
    if body.poll_closes_at:
        supabase_admin.table("live_exams").update({"poll_closes_at": body.poll_closes_at}).eq("id", exam_id).execute()
    return {"ok": True}


class FixBody(BaseModel):
    starts_at: str


@router.post("/admin/exams/{exam_id}/schedule")
def fix_date(exam_id: str, body: FixBody, admin=Depends(get_current_admin_full)):
    """Anketi beklemeden tarihi kesinleştir."""
    supabase_admin.table("live_exams").update({"status": "scheduled", "starts_at": body.starts_at}).eq("id", exam_id).execute()
    return {"ok": True}


@router.post("/admin/exams/{exam_id}/cancel")
def cancel(exam_id: str, admin=Depends(get_current_admin_full)):
    supabase_admin.table("live_exams").update({"status": "cancelled"}).eq("id", exam_id).execute()
    return {"ok": True}
