"""
backend/app/services/user_report_service.py

ÖNEMLİ: Bu dosya YANLIŞLIKLA report_service.py'nin üzerine yazılmıştı — o
dosya aslında Madde 6 şikayet/rapor (create_report, social.py::report_user
tarafından kullanılıyor) özelliğine ait, tamamen alakasız bir servis.
Çakışma fark edilip report_service.py git'ten geri yüklendi, bu kod ayrı bir
dosyaya (user_report_service.py) taşındı.

İstatistik & Raporlama V2 öncelik #3, madde A — "Kullanıcı raporu": toplam
çalışma süresi/oturum sayısı, seri (streak) durumu, kelime hazinesi
büyüklüğü+öğrenilmiş oranı, oyun performans trendi, görev haritası
ilerlemesi, kazanılan rozet sayısı, lig kademesi geçmişi — hepsi seçilen
döneme (hafta/ay) göre bir önceki eşit uzunluktaki döneme kıyasla %
değişimiyle.

Bilinçli kapsam dışı bırakılanlar:
- exam_attempts tablosu KULLANILMIYOR — bu tablo user_id'yi doğrudan
  taşımıyor (session_id -> exam_sessions -> user_id join'i gerekiyor,
  bkz. quests.py::_count_exam_attempts) VE hâlâ boş (0 satır, bkz. Faz 1
  bulgusu). Bunun yerine "sınav doğruluğu + zayıf/güçlü konular" için
  DOLU ve doğrudan user_id taşıyan topic_practice_attempts kullanılıyor.

Madde D — "ulusal/global içgörüler" (11 Eylül 2026, aynı gün üçüncü
ekleme) BURADA "platform" bölümü olarak eklendi, ama YENİDEN
YORUMLANARAK: profiles.country hâlâ yok VE canlı veride is_bot=false
olan TÜM 30 kullanıcı tek bir timezone'da (Europe/Istanbul — yani hepsi
Türkiye) — yani "ulusal" ile "global" şu an matematiksel olarak
birebir aynı olurdu. Bunun yerine daha somut ve hemen değerli olan
kısmı yapıldı: kullanıcının bu dönemki istatistiklerini PLATFORM
GENELİNDEKİ (aynı öğrenilen dili öğrenen, bot olmayan, aktif diğer
kullanıcılar) ortalamayla + genel XP yüzdelik dilimiyle karşılaştırma.
is_bot=true kayıtlar (119 adet, hepsi total_xp=0 — lig doldurma botları)
KESİNLİKLE hariç tutuluyor, yoksa her ortalama sıfıra yakın çıkıp
gerçek kullanıcıları yapay şekilde "platformun çok üstünde" gösterirdi.
`same_country_cohort` alanı bu varsayımı her çağrıda yeniden kontrol
eder (statik/hardcoded DEĞİL) — kullanıcı tabanı çeşitlenince (örn.
Korece/Çince lansmanından sonra) otomatik olarak false'a döner ve o an
gerçek bir "ulusal" ayrım (profiles.country ile) eklenmesi gerektiği
anlaşılır.
"""

from __future__ import annotations

import logging
from datetime import UTC, datetime, timedelta
from typing import Any, Literal

from app.core.database import supabase_admin

logger = logging.getLogger(__name__)

Period = Literal["week", "month"]

_MIN_TOPIC_ATTEMPTS = 3  # zayıf/güçlü konu sayılmak için en az bu kadar deneme


def _pct_change(current: float, previous: float) -> float | None:
    """previous=0 ise oran tanımsız — None döner (frontend "yeni" gösterir).
    previous>0 ise yüzde değişim, tam sayıya yuvarlanmış."""
    if previous == 0:
        return None if current == 0 else 100.0
    return round((current - previous) / previous * 100)


def _period_bounds(period: Period) -> tuple[datetime, datetime, datetime]:
    """(previous_start, current_start, now) — current dönem [current_start, now),
    previous dönem [previous_start, current_start)."""
    now = datetime.now(UTC)
    days = 30 if period == "month" else 7
    current_start = now - timedelta(days=days)
    previous_start = now - timedelta(days=2 * days)
    return previous_start, current_start, now


def _get_profile(uid: str) -> dict[str, Any]:
    # BUG FIX (27 Eylul 2026, kullanici bildirimi -- "Raporum sayfasinda
    # 'Rapor yuklenemedi' hatasi"): .single() 0 (veya 1'den fazla) satir
    # donerse supabase-py bir istisna firlatir -- bu, `if not row.data`
    # kontrolune HIC ULASILMADAN raporun tamamini 500'e cevirir (bkz.
    # games.py::_fetch_word_text'te ayni gun duzeltilen ayni desen). Profil
    # normalde her zaman var olsa da (bkz. dogrulama: auth.users'ta profili
    # olmayan kullanici yok), bu fonksiyonu tek bir eksik/gecikmis satirin
    # butun raporu cokertmesini onlemek icin sağlamlastiriyoruz.
    try:
        profile = (
            supabase_admin.table("profiles")
            .select("learning_lang, is_premium, premium_until, current_league_tier, total_xp")
            .eq("id", uid)
            .single()
            .execute()
        )
        return profile.data or {}
    except Exception:
        return {}


def _get_cefr_level(user_id: str, learning_lang: str) -> dict[str, Any] | None:
    """Kullanici istegi (18 Eylul 2026): "baslangic seviyeleri de profiline
    eklensin ve raporlarda da eklensin, gelisim surecinde her rapor alisinda
    seviye ilerlemesini de gormus olur." -- seviye tespit sinavi (placement)
    sonucunda user_learning_languages.placement_level/placement_completed_at'e
    yazilan CEFR seviyesini okuyup rapora tasir (bkz. exams.py::finish_session
    / _store_placement_level). Sinav hic yapilmadiysa None doner (rapor
    tarafinda "henuz seviye tespit sinavi yapilmadi" olarak gosterilir).

    19 Eylul 2026 (task #67 -- ayni kullanici istegi devami: "kişinin
    seviyesi artabilir de azalabilirde ... bunun icin bir yontem
    gelistirmelisin"): placement_level'e EK OLARAK current_level (periyodik
    olarak yukari/asagi guncellenen 'su anki' seviye -- bkz.
    app/services/level_assessment_service.py) ve level_last_assessed_at de
    donduruluyor, boylece rapor hem "baslangic noktasini" (placement) hem
    "su an neredesin"i (current_level) ayni anda gosterebilir. Ayrica
    user_level_history'den EN SON gercek yukselis/dusus (yalnizca
    source="periodic_reassessment" VE direction in (up, down) -- "initial"/
    "ayni seviyede yeniden onay" kayitlari bir trend SAYILMAZ) okunup
    recent_trend olarak eklenir -- rapor "seviyeniz X'den Y'ye yukseldi/
    dustu" gibi somut bir ilerleme mesaji gosterebilsin diye."""
    rows = (
        supabase_admin.table("user_learning_languages")
        .select("placement_level, placement_completed_at, current_level, level_last_assessed_at")
        .eq("user_id", user_id)
        .eq("learning_lang", learning_lang)
        .execute()
    ).data or []
    if not rows or not rows[0].get("placement_level"):
        return None

    row = rows[0]
    result: dict[str, Any] = {
        "level": row["placement_level"],
        "assessed_at": row.get("placement_completed_at"),
        "current_level": row.get("current_level") or row["placement_level"],
        "level_last_assessed_at": row.get("level_last_assessed_at") or row.get("placement_completed_at"),
    }

    history_rows = (
        supabase_admin.table("user_level_history")
        .select("level, previous_level, direction, assessed_at")
        .eq("user_id", user_id)
        .eq("learning_lang", learning_lang)
        .eq("source", "periodic_reassessment")
        .in_("direction", ["up", "down"])
        .order("assessed_at", desc=True)
        .limit(1)
        .execute()
    ).data or []
    result["recent_trend"] = history_rows[0] if history_rows else None

    return result


# ---------------------------------------------------------------------------
# Çalışma süresi (2 Aralık 2026 düzeltmesi): önceden SADECE study_sessions
# (flashcard oturumları) sayılıyordu; oyun, sınav ve rol yapma süreleri
# hiç hesaba katılmadığı için yalnızca oyun/gramer çalışan kullanıcıya rapor
# "0 dakika" gösteriyordu. Artık bu üç oturum tipinin (bitiş zamanı olanların)
# süresi de eklenir. Terk edilmiş oturumlar (örn. oyun açık bırakılıp
# saatler sonra bitmiş) yapay şişirmesin diye oturum başına üst sınır var.
# ---------------------------------------------------------------------------

_TIMED_SOURCES: list[tuple[str, str, int]] = [
    # (tablo, bitiş sütunu, oturum başına üst sınır — saniye)
    ("game_sessions", "ended_at", 1800),
    ("exam_sessions", "ended_at", 7200),
    ("roleplay_sessions", "completed_at", 3600),
]


def _iso_seconds(start: str | None, end: str | None, cap: int) -> int:
    if not start or not end:
        return 0
    try:
        a = datetime.fromisoformat(start)
        b = datetime.fromisoformat(end)
    except ValueError:
        return 0
    return max(0, min(int((b - a).total_seconds()), cap))


def _timed_sessions(
    user_ids: list[str], active_lang: str, start_iso: str, end_iso: str | None = None
) -> list[dict[str, Any]]:
    """Oyun/sınav/rol yapma oturumlarını {user_id, started_at, secs} olarak döner."""
    out: list[dict[str, Any]] = []
    for table, end_col, cap in _TIMED_SOURCES:
        try:
            q = (
                supabase_admin.table(table)
                .select(f"user_id, started_at, {end_col}")
                .in_("user_id", user_ids)
                .eq("learning_lang", active_lang)
                .gte("started_at", start_iso)
            )
            if end_iso:
                q = q.lt("started_at", end_iso)
            rows = q.limit(10000).execute().data or []
        except Exception:
            logger.warning("oturum tablosu okunamadi", exc_info=True)
            continue
        for r in rows:
            secs = _iso_seconds(r.get("started_at"), r.get(end_col), cap)
            if secs > 0:
                out.append({"user_id": r["user_id"], "started_at": r["started_at"], "secs": secs})
    return out


def _get_platform_comparison(
    user_id: str, active_lang: str, current_start: datetime, now: datetime, user_total_xp: int
) -> dict[str, Any]:
    """Madde D — platform genelinde karşılaştırma (bkz. modül docstring'i:
    "ulusal" ayrımı şu an anlamsız, bunun yerine bot hariç platform
    ortalaması + XP yüzdelik dilimi). is_bot=true kayıtlar HER ZAMAN hariç
    tutulur (aksi halde ortalamalar botların total_xp=0 olmasından dolayı
    yapay şekilde sıfıra çeker)."""
    cohort_rows = (
        supabase_admin.table("profiles")
        .select("id")
        .eq("is_bot", False)
        .eq("is_active", True)
        .eq("learning_lang", active_lang)
        .neq("id", user_id)
        .execute()
    ).data or []
    cohort_ids = [r["id"] for r in cohort_rows]

    avg_minutes = None
    avg_new_words = None
    active_peers_current = 0
    if cohort_ids:
        sessions = (
            supabase_admin.table("study_sessions")
            .select("user_id, duration_secs")
            .eq("learning_lang", active_lang)
            .in_("user_id", cohort_ids)
            .gte("started_at", current_start.isoformat())
            .execute()
        ).data or []
        extra = _timed_sessions(cohort_ids, active_lang, current_start.isoformat())
        active_peer_ids = {s["user_id"] for s in sessions} | {e["user_id"] for e in extra}
        active_peers_current = len(active_peer_ids)
        if active_peer_ids:
            total_minutes = (
                sum((s.get("duration_secs") or 0) for s in sessions) + sum(e["secs"] for e in extra)
            ) / 60
            avg_minutes = round(total_minutes / len(active_peer_ids), 1)

        words = (
            supabase_admin.table("words")
            .select("user_id")
            .eq("source_lang", active_lang)
            .in_("user_id", cohort_ids)
            .gte("created_at", current_start.isoformat())
            .execute()
        ).data or []
        if words:
            word_counts: dict[str, int] = {}
            for w in words:
                word_counts[w["user_id"]] = word_counts.get(w["user_id"], 0) + 1
            avg_new_words = round(sum(word_counts.values()) / len(word_counts), 1)

    avg_accuracy = None
    all_peer_rows = (
        supabase_admin.table("profiles")
        .select("id, total_xp, timezone")
        .eq("is_bot", False)
        .eq("is_active", True)
        .execute()
    ).data or []
    all_peer_ids = [r["id"] for r in all_peer_rows if r["id"] != user_id]
    if all_peer_ids:
        topic_rows = (
            supabase_admin.table("topic_practice_attempts")
            .select("is_correct")
            .in_("user_id", all_peer_ids)
            .gte("created_at", current_start.isoformat())
            .execute()
        ).data or []
        if topic_rows:
            avg_accuracy = round(sum(1 for t in topic_rows if t["is_correct"]) / len(topic_rows) * 100)

    all_xp_values = [r.get("total_xp") or 0 for r in all_peer_rows] + [user_total_xp]
    xp_percentile = None
    if len(all_xp_values) > 1:
        lower = sum(1 for x in all_xp_values if x < user_total_xp)
        xp_percentile = round(lower / (len(all_xp_values) - 1) * 100)

    distinct_timezones = {r.get("timezone") for r in all_peer_rows if r.get("timezone")}

    return {
        "cohort_size": len(cohort_ids),
        "active_peers_current": active_peers_current,
        "avg_minutes_current": avg_minutes,
        "avg_new_words_current": avg_new_words,
        "avg_accuracy_current": avg_accuracy,
        "xp_percentile": xp_percentile,
        "same_country_cohort": len(distinct_timezones) <= 1,
    }


# ---------------------------------------------------------------------------
# "Genel Etkinlik" — kullanıcının sistemdeki TÜM etkinliğinin sayısal özeti
# (2 Aralık 2026, kullanıcı isteği: rapor sayfası sistemdeki her şeyle ilgili
# istatistiksel/sayısal veri göstermeli). Dönemden bağımsız, tüm zamanlar.
# Her alt sorgu ayrı ayrı korunur: bir tablo/sütun hata verirse yalnız o
# bölüm sıfırlanır, rapor çökmez.
# ---------------------------------------------------------------------------

_XP_CATEGORIES: list[tuple[str, tuple[str, ...]]] = [
    ("crossword", ("game_crossword",)),
    ("games", ("game_",)),
    ("exams", ("exam_",)),
    ("flashcards", ("flashcard",)),
    ("daily_word", ("daily_word",)),
]


def _xp_category(source_type: str) -> str:
    for name, prefixes in _XP_CATEGORIES:
        if any(source_type.startswith(p) for p in prefixes):
            return name
    return "rewards"  # quest_complete, streak_milestone, leaderboard_reward, ad_reward...


def _fetch_all(table: str, columns: str, user_col: str, user_id: str, max_rows: int = 20000) -> list[dict[str, Any]]:
    """Supabase 1000 satır sınırını aşmak için sayfalayarak çeker."""
    out: list[dict[str, Any]] = []
    page = 1000
    while len(out) < max_rows:
        res = (
            supabase_admin.table(table)
            .select(columns)
            .eq(user_col, user_id)
            .range(len(out), len(out) + page - 1)
            .execute()
        )
        rows = res.data or []
        out.extend(rows)
        if len(rows) < page:
            break
    return out


def _count(table: str, filters: dict[str, Any], not_null: str | None = None) -> int:
    try:
        q = supabase_admin.table(table).select("id", count="exact")
        for col, val in filters.items():
            q = q.eq(col, val)
        if not_null:
            q = q.not_.is_(not_null, "null")
        return int(q.limit(1).execute().count or 0)
    except Exception:
        return 0


def _safe(fn, default):
    try:
        return fn()
    except Exception:
        return default


def _get_activity_summary(user_id: str, profile: dict[str, Any], period_start: datetime) -> dict[str, Any]:
    period_iso = period_start.isoformat()

    def xp_block() -> dict[str, Any]:
        rows = _fetch_all("xp_events", "source_type,amount,created_at", "user_id", user_id)
        cats: dict[str, dict[str, int]] = {}
        in_period = 0
        for r in rows:
            amt = int(r.get("amount") or 0)
            c = cats.setdefault(_xp_category(str(r.get("source_type") or "")), {"events": 0, "xp": 0})
            c["events"] += 1
            c["xp"] += amt
            if (r.get("created_at") or "") >= period_iso:
                in_period += amt
        return {
            "total": int(profile.get("total_xp") or 0),
            "level": int(profile.get("level") or 1),
            "period": in_period,
            "events": len(rows),
            "by_category": [{"key": k, **v} for k, v in sorted(cats.items(), key=lambda kv: -kv[1]["xp"])],
        }

    def games_block() -> dict[str, Any]:
        rows = _fetch_all("game_sessions", "mode,score,xp_earned", "user_id", user_id)
        modes: dict[str, dict[str, float]] = {}
        for r in rows:
            m = modes.setdefault(str(r.get("mode")), {"sessions": 0, "score_sum": 0.0, "xp": 0})
            m["sessions"] += 1
            m["score_sum"] += float(r.get("score") or 0)
            m["xp"] += int(r.get("xp_earned") or 0)
        by_mode = [
            {"mode": k, "sessions": int(v["sessions"]), "avg_score": round(v["score_sum"] / v["sessions"], 1), "xp": int(v["xp"])}
            for k, v in sorted(modes.items(), key=lambda kv: -kv[1]["sessions"])
        ]
        return {"total_sessions": len(rows), "total_xp": sum(m["xp"] for m in by_mode), "by_mode": by_mode}

    def exams_block() -> dict[str, Any]:
        rows = _fetch_all("exam_sessions", "exam_type,total_questions,score,xp_earned", "user_id", user_id)
        types: dict[str, int] = {}
        for r in rows:
            k = str(r.get("exam_type"))
            types[k] = types.get(k, 0) + 1
        return {
            "sessions": len(rows),
            "questions": sum(int(r.get("total_questions") or 0) for r in rows),
            "xp": sum(int(r.get("xp_earned") or 0) for r in rows),
            "types": [{"exam_type": k, "sessions": v} for k, v in sorted(types.items(), key=lambda kv: -kv[1])],
        }

    def practice_block() -> dict[str, Any]:
        a = _fetch_all("topic_practice_attempts", "is_correct", "user_id", user_id)
        b = _fetch_all("topic_translation_attempts", "is_correct", "user_id", user_id)
        return {
            "practice_attempts": len(a),
            "practice_correct": sum(1 for r in a if r.get("is_correct")),
            "translation_attempts": len(b),
            "translation_correct": sum(1 for r in b if r.get("is_correct")),
        }

    def daily_block() -> dict[str, Any]:
        rows = _fetch_all("daily_word_attempts", "is_complete,is_failed", "user_id", user_id)
        return {
            "played": len(rows),
            "completed": sum(1 for r in rows if r.get("is_complete")),
            "failed": sum(1 for r in rows if r.get("is_failed")),
        }

    def roleplay_block() -> dict[str, Any]:
        rows = _fetch_all("roleplay_sessions", "status,turn_count,completed_at", "user_id", user_id)
        return {
            "sessions": len(rows),
            "completed": sum(1 for r in rows if r.get("completed_at")),
            "turns": sum(int(r.get("turn_count") or 0) for r in rows),
        }

    def duels_block() -> dict[str, Any]:
        rows = _fetch_all("duel_participants", "duel_id,score", "user_id", user_id)
        return {"played": len(rows), "total_score": sum(int(r.get("score") or 0) for r in rows)}

    def social_block() -> dict[str, Any]:
        out = {"friends": 0, "pending": 0}
        for col in ("requester_id", "addressee_id"):
            out["friends"] += _count("friendships", {col: user_id, "status": "accepted"})
        out["pending"] = _count("friendships", {"addressee_id": user_id, "status": "pending"})
        out["followers"] = _count("follows", {"following_id": user_id})
        out["following"] = _count("follows", {"follower_id": user_id})
        return out

    return {
        "xp": _safe(xp_block, {"total": int(profile.get("total_xp") or 0), "level": int(profile.get("level") or 1), "period": 0, "events": 0, "by_category": []}),
        "games": _safe(games_block, {"total_sessions": 0, "total_xp": 0, "by_mode": []}),
        "exams": _safe(exams_block, {"sessions": 0, "questions": 0, "xp": 0, "types": []}),
        "practice": _safe(practice_block, {"practice_attempts": 0, "practice_correct": 0, "translation_attempts": 0, "translation_correct": 0}),
        "daily_word": _safe(daily_block, {"played": 0, "completed": 0, "failed": 0}),
        "roleplay": _safe(roleplay_block, {"sessions": 0, "completed": 0, "turns": 0}),
        "crossword": {"completed": _count("user_crossword_sessions", {"user_id": user_id}, not_null="completed_at")},
        "duels": _safe(duels_block, {"played": 0, "total_score": 0}),
        "social": _safe(social_block, {"friends": 0, "pending": 0, "followers": 0, "following": 0}),
        "notes": {"total": _count("study_notes", {"user_id": user_id})},
        "schedule": {"days_done": _count("schedule_day_completions", {"user_id": user_id, "is_done": True})},
    }


async def get_user_report(user_id: str, period: Period = "week") -> dict[str, Any]:
    previous_start, current_start, now = _period_bounds(period)
    profile = _get_profile(user_id)
    active_lang = profile.get("learning_lang", "en")

    # ── Çalışma süresi + oturum sayısı (study_sessions: flashcard oturumları) ──
    sessions = (
        supabase_admin.table("study_sessions")
        .select("started_at, duration_secs, words_studied, correct_count, wrong_count")
        .eq("user_id", user_id)
        .eq("learning_lang", active_lang)
        .gte("started_at", previous_start.isoformat())
        .execute()
    ).data or []

    def _bucket(rows: list[dict], start: datetime, end: datetime) -> list[dict]:
        return [r for r in rows if start.isoformat() <= r["started_at"] < end.isoformat()]

    # Oyun/sınav/rol yapma süreleri de çalışma süresine dahil (bkz. _timed_sessions).
    for e in _timed_sessions([user_id], active_lang, previous_start.isoformat()):
        sessions.append({"started_at": e["started_at"], "duration_secs": e["secs"]})

    sess_current = _bucket(sessions, current_start, now)
    sess_previous = _bucket(sessions, previous_start, current_start)
    study_minutes_current = round(sum(s.get("duration_secs") or 0 for s in sess_current) / 60)
    study_minutes_previous = round(sum(s.get("duration_secs") or 0 for s in sess_previous) / 60)

    # ── Seri (streak) ──
    progress_rows = (
        supabase_admin.table("daily_progress")
        .select("date, streak_day")
        .eq("user_id", user_id)
        .eq("learning_lang", active_lang)
        .order("date", desc=True)
        .limit(1)
        .execute()
    ).data or []
    current_streak = progress_rows[0]["streak_day"] if progress_rows else 0
    longest_row = (
        supabase_admin.table("daily_progress")
        .select("streak_day")
        .eq("user_id", user_id)
        .eq("learning_lang", active_lang)
        .order("streak_day", desc=True)
        .limit(1)
        .execute()
    ).data or []
    longest_streak = longest_row[0]["streak_day"] if longest_row else current_streak

    # ── Kelime hazinesi ──
    words = (
        supabase_admin.table("words")
        .select("status, created_at")
        .eq("user_id", user_id)
        .eq("source_lang", active_lang)
        .execute()
    ).data or []
    total_words = len(words)
    learned_words = sum(1 for w in words if w["status"] == "learned")
    learned_pct = round((learned_words / total_words) * 100) if total_words else 0
    # BUG FIX (27 Eylul 2026): words.created_at DB'de NULL OLABILIR (bkz.
    # information_schema.columns) -- su an canli veride NULL yok ama varsa
    # `str >= None` karsilastirmasi TypeError firlatir ve rapor tamamen
    # cokerdi. `w.get("created_at") or ""` ile NULL/eksik satirlar sessizce
    # "yeni degil" sayilir (bos string her tarihten kucuk oldugu icin hicbir
    # araliga girmez), tek bir bozuk satir yuzunden tum sayfanin patlamasindan
    # her zaman daha iyi bir basarisizlik modu.
    new_words_current = sum(1 for w in words if (w.get("created_at") or "") >= current_start.isoformat())
    new_words_previous = sum(
        1 for w in words
        if previous_start.isoformat() <= (w.get("created_at") or "") < current_start.isoformat()
    )

    # ── Oyun performans trendi (game_sessions) ──
    games = (
        supabase_admin.table("game_sessions")
        .select("started_at, score, xp_earned")
        .eq("user_id", user_id)
        .eq("learning_lang", active_lang)
        .gte("started_at", previous_start.isoformat())
        .execute()
    ).data or []
    games_current = _bucket(games, current_start, now)
    games_previous = _bucket(games, previous_start, current_start)
    games_avg_score_current = (
        round(sum(g.get("score") or 0 for g in games_current) / len(games_current), 1) if games_current else 0
    )
    games_avg_score_previous = (
        round(sum(g.get("score") or 0 for g in games_previous) / len(games_previous), 1) if games_previous else 0
    )

    # ── Sınav/konu doğruluğu + zayıf/güçlü konular (topic_practice_attempts) ──
    topic_attempts = (
        supabase_admin.table("topic_practice_attempts")
        .select("topic_tag, is_correct, created_at")
        .eq("user_id", user_id)
        .execute()
    ).data or []
    # BUG FIX (3 Kasim 2026, kullanici bildirimi -- "Raporum sayfasinda
    # 'Rapor yuklenemedi' hatasi"): _bucket() helper'i r["started_at"]
    # okuyor, ama topic_practice_attempts tablosunda "started_at" diye bir
    # sutun YOK -- sadece "created_at" var (bkz. tablo semasi). Bu yuzden
    # asagidaki satir, kullanicinin EN AZ 1 konu denemesi oldugu her
    # durumda KeyError firlatip raporun tamamini 500'e ceviriyordu. _bucket
    # yerine, dosyanin basindaki new_words_current/_previous ile ayni
    # desende ("created_at" alanini .get ile guvenli okuyan) yerel bir
    # filtre kullaniliyor.
    topic_current = [
        t for t in topic_attempts
        if current_start.isoformat() <= (t.get("created_at") or "") < now.isoformat()
    ]
    topic_previous = [
        t for t in topic_attempts
        if previous_start.isoformat() <= (t.get("created_at") or "") < current_start.isoformat()
    ]
    accuracy_current = (
        round(sum(1 for t in topic_current if t["is_correct"]) / len(topic_current) * 100)
        if topic_current
        else None
    )
    accuracy_previous = (
        round(sum(1 for t in topic_previous if t["is_correct"]) / len(topic_previous) * 100)
        if topic_previous
        else None
    )

    by_topic: dict[str, dict[str, int]] = {}
    for t in topic_attempts:
        tag = t["topic_tag"]
        bucket = by_topic.setdefault(tag, {"total": 0, "correct": 0})
        bucket["total"] += 1
        if t["is_correct"]:
            bucket["correct"] += 1
    topic_accuracy = [
        {"topic_tag": tag, "attempts": d["total"], "accuracy": round(d["correct"] / d["total"] * 100)}
        for tag, d in by_topic.items()
        if d["total"] >= _MIN_TOPIC_ATTEMPTS
    ]
    weak_topics = sorted(topic_accuracy, key=lambda x: x["accuracy"])[:3]
    strong_topics = sorted(topic_accuracy, key=lambda x: -x["accuracy"])[:3]

    # ── Görev haritası ilerlemesi ──
    total_active_nodes = (
        supabase_admin.table("quest_nodes")
        .select("id", count="exact")
        .eq("is_active", True)
        .execute()
    ).count or 0
    quest_progress = (
        supabase_admin.table("user_quest_progress")
        .select("completed_at")
        .eq("user_id", user_id)
        .execute()
    ).data or []
    quests_completed_total = len(quest_progress)
    quests_completed_current = sum(1 for q in quest_progress if q["completed_at"] >= current_start.isoformat())
    quests_completed_previous = sum(
        1 for q in quest_progress if previous_start.isoformat() <= q["completed_at"] < current_start.isoformat()
    )

    # ── Rozetler ──
    badge_rows = (
        supabase_admin.table("user_badges")
        .select("badge_code, earned_at")
        .eq("user_id", user_id)
        .execute()
    ).data or []
    badges_total = len({b["badge_code"] for b in badge_rows})
    badges_current = sum(1 for b in badge_rows if b["earned_at"] >= current_start.isoformat())

    # ── Lig kademesi geçmişi (son 12 hafta) ──
    # NOT: supabase-py'de embed edilmiş (foreign table) bir sütuna göre
    # .order() güvenilir değil — bu yüzden hepsi çekilip Python'da
    # leagues.week_start'a göre azalan sıralanıp son 12'si alınıyor
    # (bir kullanıcının haftalık lig geçmişi zaten küçük bir sayı).
    league_history_rows = (
        supabase_admin.table("league_memberships")
        .select("outcome, final_rank, final_xp, leagues(tier_slug, week_start, week_end)")
        .eq("user_id", user_id)
        .execute()
    ).data or []
    league_history_rows.sort(key=lambda row: (row.get("leagues") or {}).get("week_start") or "", reverse=True)
    league_history = [
        {
            "week_start": (row.get("leagues") or {}).get("week_start"),
            "tier_slug": (row.get("leagues") or {}).get("tier_slug"),
            "outcome": row.get("outcome"),
            "final_rank": row.get("final_rank"),
            "final_xp": row.get("final_xp"),
        }
        for row in league_history_rows[:12]
    ]

    return {
        "period": period,
        "learning_lang": active_lang,
        "cefr_level": _get_cefr_level(user_id, active_lang),
        "range": {
            "current_start": current_start.isoformat(),
            "previous_start": previous_start.isoformat(),
            "now": now.isoformat(),
        },
        "study": {
            "minutes_current": study_minutes_current,
            "minutes_previous": study_minutes_previous,
            "minutes_change_pct": _pct_change(study_minutes_current, study_minutes_previous),
            "sessions_current": len(sess_current),
            "sessions_previous": len(sess_previous),
            "sessions_change_pct": _pct_change(len(sess_current), len(sess_previous)),
        },
        "streak": {"current": current_streak, "longest": longest_streak},
        "vocabulary": {
            "total_words": total_words,
            "learned_words": learned_words,
            "learned_pct": learned_pct,
            "new_words_current": new_words_current,
            "new_words_previous": new_words_previous,
            "new_words_change_pct": _pct_change(new_words_current, new_words_previous),
        },
        "games": {
            "sessions_current": len(games_current),
            "sessions_previous": len(games_previous),
            "sessions_change_pct": _pct_change(len(games_current), len(games_previous)),
            "avg_score_current": games_avg_score_current,
            "avg_score_previous": games_avg_score_previous,
        },
        "exam": {
            "accuracy_current": accuracy_current,
            "accuracy_previous": accuracy_previous,
            "weak_topics": weak_topics,
            "strong_topics": strong_topics,
        },
        "quests": {
            "completed_total": quests_completed_total,
            "completed_current": quests_completed_current,
            "completed_previous": quests_completed_previous,
            "total_active_nodes": total_active_nodes,
            "progress_pct": round(quests_completed_total / total_active_nodes * 100) if total_active_nodes else 0,
        },
        "badges": {
            "total_earned": badges_total,
            "earned_current": badges_current,
        },
        "league": {
            "current_tier": profile.get("current_league_tier"),
            "history": league_history,
        },
        "subscription": {
            "is_premium": profile.get("is_premium", False),
            "premium_until": profile.get("premium_until"),
        },
        "platform": _get_platform_comparison(
            user_id, active_lang, current_start, now, profile.get("total_xp") or 0
        ),
        "activity": _get_activity_summary(user_id, profile, current_start),
    }


async def get_user_growth_report(
    user_id: str, start: datetime, end: datetime | None = None
) -> dict[str, Any]:
    """
    Kullanici istegi (18 Eylul 2026) -- "kayittan bugune" veya keyfi bir
    tarih araliginda gelisim raporu (Faz 5, madde 3/4). get_user_report()
    ile ayni veri kaynaklarini kullanir ama sabit hafta/ay periyodu yerine
    KEYFI [start, end) araligini kabul eder ve "onceki donem" kiyaslamasi
    YAPMAZ -- keyfi bir araligin "onceki esit uzunluktaki donemi" kavrami
    ozellikle "kayittan bugune" durumunda anlamsiz (onceki donem hesaba
    katilan hicbir zamana denk gelmeyebilir). Hem aylik kullanici raporu
    e-postasi (monthly_user_report.py) hem de ileride admin/kullanici
    tarafinda gosterilecek tarih araligi gelisim raporu ekrani (Faz 5,
    madde 3) tarafindan cagrilmasi icin tasarlandi.

    total_xp / xp_percentile HER ZAMAN "su an" (guncel) degerlerdir --
    aralik gecmiste olsa bile kullanicinin BUGUNKU platform sirasini
    gosterir, geriye donuk bir yuzdelik dilim hesaplanmaz (o veri
    saklanmiyor).
    """
    end = end or datetime.now(UTC)
    profile = _get_profile(user_id)
    active_lang = profile.get("learning_lang", "en")
    start_iso = start.isoformat()
    end_iso = end.isoformat()

    sessions = (
        supabase_admin.table("study_sessions")
        .select("duration_secs, started_at")
        .eq("user_id", user_id)
        .eq("learning_lang", active_lang)
        .gte("started_at", start_iso)
        .lt("started_at", end_iso)
        .execute()
    ).data or []
    for e in _timed_sessions([user_id], active_lang, start_iso, end_iso):
        sessions.append({"started_at": e["started_at"], "duration_secs": e["secs"]})
    study_minutes = round(sum(s.get("duration_secs") or 0 for s in sessions) / 60)

    progress_rows = (
        supabase_admin.table("daily_progress")
        .select("streak_day")
        .eq("user_id", user_id)
        .eq("learning_lang", active_lang)
        .order("date", desc=True)
        .limit(1)
        .execute()
    ).data or []
    current_streak = progress_rows[0]["streak_day"] if progress_rows else 0

    words = (
        supabase_admin.table("words")
        .select("status, created_at")
        .eq("user_id", user_id)
        .eq("source_lang", active_lang)
        .execute()
    ).data or []
    total_words = len(words)
    learned_words = sum(1 for w in words if w["status"] == "learned")
    learned_pct = round((learned_words / total_words) * 100) if total_words else 0
    # Sertlestirme: get_user_report() ile ayni NULL-guvenligi (bkz. yukarida
    # "words.created_at DB'de NULL OLABILIR" notu) -- su an canli veride
    # NULL yok ama tek bir eksik satirin tum gelisim raporunu cokertmesini
    # onlemek icin burada da .get(...) or "" kullaniliyor.
    new_words_in_range = sum(1 for w in words if start_iso <= (w.get("created_at") or "") < end_iso)

    # Gunluk trend grafigi (kullanici istegi, 18 Eylul 2026 -- "bu tablo daha
    # da genislemeli ... grafik vs falan da ekle"). Zaten cekilmis olan
    # sessions/words satirlarindan gun-gun sifir-doldurmali bir seri
    # cikariliyor -- YENI bir sorgu YOK. Cok uzun araliklarda (ör. "kayittan
    # bugune", aylarca) yanit boyutu patlamasin diye MAX_DAILY_POINTS'i asan
    # araliklarda haftalik kovalara dusuluyor.
    daily_minutes: dict[str, float] = {}
    for s in sessions:
        started_at = s.get("started_at")
        if not started_at:
            continue
        day_key = started_at[:10]
        daily_minutes[day_key] = daily_minutes.get(day_key, 0) + (s.get("duration_secs") or 0) / 60

    daily_new_words: dict[str, int] = {}
    for w in words:
        created_at = w.get("created_at") or ""
        if start_iso <= created_at < end_iso:
            day_key = created_at[:10]
            daily_new_words[day_key] = daily_new_words.get(day_key, 0) + 1

    _MAX_DAILY_POINTS = 120
    _range_days = max((end.date() - start.date()).days + 1, 1)
    _bucket_days = 7 if _range_days > _MAX_DAILY_POINTS else 1
    daily: list[dict[str, Any]] = []
    _cursor = start.date()
    _end_date = end.date()
    while _cursor <= _end_date:
        _bucket_end = min(_cursor + timedelta(days=_bucket_days - 1), _end_date)
        _minutes_sum = 0.0
        _words_sum = 0
        _d = _cursor
        while _d <= _bucket_end:
            _key = _d.isoformat()
            _minutes_sum += daily_minutes.get(_key, 0)
            _words_sum += daily_new_words.get(_key, 0)
            _d += timedelta(days=1)
        daily.append({
            "date": _cursor.isoformat(),
            "study_minutes": round(_minutes_sum),
            "new_words": _words_sum,
        })
        _cursor = _bucket_end + timedelta(days=1)

    games = (
        supabase_admin.table("game_sessions")
        .select("score")
        .eq("user_id", user_id)
        .eq("learning_lang", active_lang)
        .gte("started_at", start_iso)
        .lt("started_at", end_iso)
        .execute()
    ).data or []
    games_avg_score = round(sum(g.get("score") or 0 for g in games) / len(games), 1) if games else 0

    topic_attempts = (
        supabase_admin.table("topic_practice_attempts")
        .select("topic_tag, is_correct, created_at")
        .eq("user_id", user_id)
        .gte("created_at", start_iso)
        .lt("created_at", end_iso)
        .execute()
    ).data or []
    accuracy = (
        round(sum(1 for t in topic_attempts if t["is_correct"]) / len(topic_attempts) * 100)
        if topic_attempts
        else None
    )
    by_topic: dict[str, dict[str, int]] = {}
    for t in topic_attempts:
        bucket = by_topic.setdefault(t["topic_tag"], {"total": 0, "correct": 0})
        bucket["total"] += 1
        if t["is_correct"]:
            bucket["correct"] += 1
    topic_accuracy = [
        {"topic_tag": tag, "attempts": d["total"], "accuracy": round(d["correct"] / d["total"] * 100)}
        for tag, d in by_topic.items()
        if d["total"] >= _MIN_TOPIC_ATTEMPTS
    ]
    weak_topics = sorted(topic_accuracy, key=lambda x: x["accuracy"])[:3]
    strong_topics = sorted(topic_accuracy, key=lambda x: -x["accuracy"])[:3]

    quest_progress = (
        supabase_admin.table("user_quest_progress")
        .select("completed_at")
        .eq("user_id", user_id)
        .execute()
    ).data or []
    quests_completed_in_range = sum(
        1 for q in quest_progress if q.get("completed_at") and start_iso <= q["completed_at"] < end_iso
    )

    badge_rows = (
        supabase_admin.table("user_badges")
        .select("badge_code, earned_at")
        .eq("user_id", user_id)
        .execute()
    ).data or []
    badges_in_range = sum(1 for b in badge_rows if start_iso <= b["earned_at"] < end_iso)

    platform = _get_platform_comparison(user_id, active_lang, start, end, profile.get("total_xp") or 0)

    return {
        "range": {"start": start_iso, "end": end_iso},
        "learning_lang": active_lang,
        "cefr_level": _get_cefr_level(user_id, active_lang),
        "study_minutes": study_minutes,
        "streak_current": current_streak,
        "vocabulary": {
            "total_words": total_words,
            "learned_words": learned_words,
            "learned_pct": learned_pct,
            "new_words_in_range": new_words_in_range,
        },
        "games": {"sessions": len(games), "avg_score": games_avg_score},
        "exam": {"accuracy": accuracy, "weak_topics": weak_topics, "strong_topics": strong_topics},
        "quests_completed_in_range": quests_completed_in_range,
        "badges_earned_in_range": badges_in_range,
        "league_current_tier": profile.get("current_league_tier"),
        "total_xp": profile.get("total_xp") or 0,
        "platform": platform,
        "daily": daily,
        "activity": _get_activity_summary(user_id, profile, start),
    }
