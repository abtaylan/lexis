"""
backend/app/services/level_progress.py

"Hedefine Giden Yol" kartinin hesabi (27 Aralik 2026). Yuzde, BIR SONRAKI
CEFR seviyesine hazirligi gosterir ve ZAMANLA SOLAR:

  %35 Kelime bilgisi : bilinen kelimeler; tekrari geciken kelime 30 gunde yariya iner
  %35 Dogruluk       : cevaplarin agirligi 30 gunde yariya iner; 20 cevaptan az kanit oranli sayilir
  %20 Duzenlilik     : son 14 gunde calisilan gun
  %10 Program        : bugune kadar planlanan gunlerden yapilan (program yoksa pay dagitilir)

compute_* fonksiyonlari saf (veritabanisiz) -- backend/tests/test_level_progress.py.
"""

from __future__ import annotations

import math
from datetime import UTC, date, datetime, timedelta
from typing import Any

from app.core.database import supabase_admin

HALF_LIFE_DAYS = 30.0
EVIDENCE_TARGET = 20
ACCURACY_THRESHOLD = 0.90
ACCURACY_LOOKBACK_DAYS = 180
ACCURACY_WINDOW = 60
VOCAB_TARGET = 500
CONSISTENCY_WINDOW_DAYS = 14
TREND_WEEKS = 8
STALE_DAYS = 30
FADING_DAYS = 8

WEIGHTS = {"vocab": 0.35, "accuracy": 0.35, "consistency": 0.20, "program": 0.10}

_PAGE = 1000
_MAX_ROWS = 10000


def _ts(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        parsed = datetime.fromisoformat(value)
    except ValueError:
        return None
    return parsed if parsed.tzinfo else parsed.replace(tzinfo=UTC)


def _decay(age_days: float) -> float:
    return 0.5 ** (max(0.0, age_days) / HALF_LIFE_DAYS)


def compute_vocab(words: list[dict[str, Any]], as_of: datetime) -> dict[str, Any]:
    known = 0.0
    due = 0
    for w in words:
        created = _ts(w.get("created_at"))
        if created and created > as_of:
            continue
        next_review = _ts(w.get("next_review_at"))
        if next_review and next_review < as_of:
            due += 1
            known += _decay((as_of - next_review).total_seconds() / 86400)
        else:
            known += 1
    return {
        "pct": round(100 * min(1.0, known / VOCAB_TARGET)),
        "ratio": min(1.0, known / VOCAB_TARGET),
        "known": round(known),
        "required": VOCAB_TARGET,
        "due": due,
    }


def compute_accuracy(answers: list[tuple[datetime, bool]], as_of: datetime) -> dict[str, Any]:
    recent = sorted((a for a in answers if a[0] <= as_of), key=lambda a: a[0], reverse=True)[:ACCURACY_WINDOW]
    weight = 0.0
    weight_correct = 0.0
    for when, ok in recent:
        w = _decay((as_of - when).total_seconds() / 86400)
        weight += w
        weight_correct += w if ok else 0.0
    ratio = 0.0
    if weight:
        quality = min(1.0, (weight_correct / weight) / ACCURACY_THRESHOLD)
        ratio = quality * min(1.0, weight / EVIDENCE_TARGET)
    return {
        "pct": round(100 * ratio),
        "ratio": ratio,
        "correct": sum(1 for _, ok in recent if ok),
        "total": len(recent),
        "more_needed": max(0, math.ceil(EVIDENCE_TARGET - weight - 0.01)),
        "last_answer_days": (as_of - recent[0][0]).days if recent else None,
    }


def compute_consistency(active: set[date], as_of: datetime) -> dict[str, Any]:
    today = as_of.date()
    start = today - timedelta(days=CONSISTENCY_WINDOW_DAYS - 1)
    days = sum(1 for d in active if start <= d <= today)
    return {
        "pct": round(100 * days / CONSISTENCY_WINDOW_DAYS),
        "ratio": days / CONSISTENCY_WINDOW_DAYS,
        "active_days": days,
        "window": CONSISTENCY_WINDOW_DAYS,
    }


def compute_program(planned: set[date], done: set[date], as_of: datetime) -> dict[str, Any] | None:
    due = {d for d in planned if d <= as_of.date()}
    if not due:
        return None
    completed = len(due & done)
    return {"pct": round(100 * completed / len(due)), "ratio": completed / len(due), "done": completed, "due": len(due)}


def compute_percent(parts: dict[str, dict[str, Any] | None]) -> int:
    used = {k: WEIGHTS[k] for k, v in parts.items() if v is not None}
    total = sum(used.values())
    if not total:
        return 0
    value = sum(w * parts[k]["ratio"] for k, w in used.items()) / total  # type: ignore[index]
    return round(100 * min(1.0, value))


def build_progress(
    words: list[dict[str, Any]],
    answers: list[tuple[datetime, bool]],
    active: set[date],
    planned: set[date],
    done: set[date],
    now: datetime,
) -> dict[str, Any]:
    def at(moment: datetime) -> tuple[int, dict[str, Any]]:
        parts = {
            "vocab": compute_vocab(words, moment),
            "accuracy": compute_accuracy(answers, moment),
            "consistency": compute_consistency(active, moment),
            "program": compute_program(planned, done, moment),
        }
        return compute_percent(parts), parts

    percent, parts = at(now)
    trend = [at(now - timedelta(weeks=i))[0] for i in range(TREND_WEEKS, 0, -1)] + [percent]
    past = [d for d in active if d <= now.date()]
    inactive = (now.date() - max(past)).days if past else None
    if inactive is None:
        status = "new"
    elif inactive >= STALE_DAYS:
        status = "stale"
    elif inactive >= FADING_DAYS:
        status = "fading"
    else:
        status = "fresh"
    for part in parts.values():
        if part is not None:
            part.pop("ratio", None)
    return {
        "percent": percent,
        "status": status,
        "days_inactive": inactive,
        "delta_7d": percent - at(now - timedelta(days=7))[0],
        "trend": trend,
        **parts,
    }


def _fetch(make_query) -> list[dict[str, Any]]:
    """PostgREST 1000 satir sinirini asmak icin sayfali okuma."""
    rows: list[dict[str, Any]] = []
    for start in range(0, _MAX_ROWS, _PAGE):
        page = make_query().range(start, start + _PAGE - 1).execute().data or []
        rows += page
        if len(page) < _PAGE:
            break
    return rows


def _chunks(items: list[str], size: int = 100):
    for i in range(0, len(items), size):
        yield items[i:i + size]


def _game_answers(user_id: str, learning_lang: str, band: str | None, since: str) -> list[tuple[datetime, bool]]:
    session_ids = [
        s["id"]
        for s in _fetch(
            lambda: supabase_admin.table("game_sessions")
            .select("id")
            .eq("user_id", user_id)
            .eq("learning_lang", learning_lang)
            .gte("started_at", since)
            .order("started_at", desc=True)
        )
    ]
    attempts: list[dict[str, Any]] = []
    for chunk in _chunks(session_ids):
        attempts += _fetch(
            lambda ids=chunk: supabase_admin.table("game_attempts")
            .select("general_word_id, is_correct, created_at")
            .in_("session_id", ids)
            .not_.is_("general_word_id", "null")
            .order("created_at", desc=True)
        )
    levels: dict[str, str | None] = {}
    for chunk in _chunks(list({a["general_word_id"] for a in attempts})):
        rows = supabase_admin.table("general_word_pool").select("id, difficulty_level").in_("id", chunk).execute().data or []
        levels.update({r["id"]: r.get("difficulty_level") for r in rows})
    out = []
    for a in attempts:
        when = _ts(a.get("created_at"))
        # Zorluk bilgisi olmayan havuz kelimeleri de sayilir; baska banttakiler sayilmaz.
        if when and levels.get(a["general_word_id"]) in (band, None):
            out.append((when, bool(a.get("is_correct"))))
    return out


def _mock_answers(user_id: str, learning_lang: str, since: str) -> list[tuple[datetime, bool]]:
    sessions = {
        s["id"]: _ts(s.get("started_at"))
        for s in _fetch(
            lambda: supabase_admin.table("mock_sessions")
            .select("id, started_at")
            .eq("user_id", user_id)
            .eq("lang", learning_lang)
            .eq("status", "finished")
            .gte("started_at", since)
            .order("started_at", desc=True)
        )
    }
    out: list[tuple[datetime, bool]] = []
    for chunk in _chunks(list(sessions)):
        rows = _fetch(
            lambda ids=chunk: supabase_admin.table("mock_answers")
            .select("session_id, question_id, selected, is_correct")
            .in_("session_id", ids)
            .order("question_id")
        )
        for r in rows:
            when = sessions.get(r["session_id"])
            if when and r.get("selected"):
                out.append((when, bool(r.get("is_correct"))))
    return out


def get_progress(user_id: str, learning_lang: str, band: str | None) -> dict[str, Any]:
    now = datetime.now(UTC)
    since = (now - timedelta(days=ACCURACY_LOOKBACK_DAYS)).isoformat()

    words = _fetch(
        lambda: supabase_admin.table("words")
        .select("next_review_at, created_at")
        .eq("user_id", user_id)
        .eq("source_lang", learning_lang)
        .gte("repetition_count", 1)
        .order("created_at")
    )
    answers = _game_answers(user_id, learning_lang, band, since)
    try:
        answers += _mock_answers(user_id, learning_lang, since)
    except Exception as e:  # deneme sinavi tablolari okunamazsa oyun cevaplariyla devam
        print(f"LEVEL_PROGRESS_MOCK_SKIP: {e}")

    events = _fetch(
        lambda: supabase_admin.table("xp_events")
        .select("created_at")
        .eq("user_id", user_id)
        .gte("created_at", since)
        .order("created_at", desc=True)
    )
    active = {t.date() for t in (_ts(e.get("created_at")) for e in events) if t}
    active |= {when.date() for when, _ in answers}

    planned: set[date] = set()
    weeks = supabase_admin.table("study_roadmap_weeks").select("schedule_items").eq("user_id", user_id).execute().data or []
    for week in weeks:
        for item in week.get("schedule_items") or []:
            try:
                planned.add(date.fromisoformat(str(item.get("date"))[:10]))
            except ValueError:
                continue
    done: set[date] = set()
    if planned:
        completions = _fetch(
            lambda: supabase_admin.table("schedule_day_completions")
            .select("date, is_done")
            .eq("user_id", user_id)
            .order("date")
        )
        done = {date.fromisoformat(str(c["date"])[:10]) for c in completions if c.get("is_done")}

    return build_progress(words, answers, active, planned, done, now)
