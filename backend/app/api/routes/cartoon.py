"""
backend/app/api/routes/cartoon.py

"Lexo & Lexa" cizgi film serisinin uygulama ici entegrasyonu (3 Aralik 2026).
Bolumler + bolum kelimeleri Supabase'te (migration 134); gunluk uretim gorevi
yeni bolumu yayinlayinca satirlari ekler. Kullanici tarafi:
  - bolum listesi / detay (kelimeler)
  - bolum kelimesini kendi kelime listesine ekleme (sadece ogrenilen dil = en,
    cunku seri Ingilizce)
  - mini quiz (kelime -> dogru tanim), bolum basina ILK tamamlamada XP + rozet
"""

import hashlib
import json
import random
from datetime import UTC, datetime
from functools import lru_cache
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services import badge_service
from app.services.xp_service import award_xp

router = APIRouter()

BADGE_CODE = "lexo_lexa_fan"


def _published_episode(episode_id: str) -> dict:
    res = (
        supabase_admin.table("cartoon_episodes")
        .select("*")
        .eq("id", episode_id)
        .eq("is_published", True)
        .limit(1)
        .execute()
    )
    if not res.data:
        raise HTTPException(status_code=404, detail="Bölüm bulunamadı.")
    return res.data[0]


def _episode_words(episode_id: str) -> list[dict]:
    res = (
        supabase_admin.table("cartoon_episode_words")
        .select("id, position, word, definition, word_type")
        .eq("episode_id", episode_id)
        .order("position")
        .execute()
    )
    return res.data or []


def _completion(user_id: str, episode_id: str) -> dict | None:
    res = (
        supabase_admin.table("cartoon_quiz_completions")
        .select("score, total, completed_at")
        .eq("user_id", user_id)
        .eq("episode_id", episode_id)
        .limit(1)
        .execute()
    )
    return res.data[0] if res.data else None


def _learning_lang(user_id: str) -> str:
    res = supabase_admin.table("profiles").select("learning_lang").eq("id", user_id).single().execute()
    return (res.data or {}).get("learning_lang", "en")


@router.get("/public/latest")
async def public_latest_episode():
    """Landing sayfası için (giriş gerektirmez): yayında olan en son bölümün
    YouTube linki. Yayın görevi bölümü açtıkça landing otomatik güncellenir."""
    res = (
        supabase_admin.table("cartoon_episodes")
        .select("season, episode, title, youtube_url")
        .eq("is_published", True)
        .not_.is_("youtube_url", "null")
        .order("season", desc=True)
        .order("episode", desc=True)
        .limit(1)
        .execute()
    )
    if not res.data:
        raise HTTPException(status_code=404, detail="Yayında bölüm yok.")
    return res.data[0]


_GAME_FILE = Path(__file__).resolve().parents[2] / "data" / "lexo_game_content.json"


@lru_cache(maxsize=1)
def _game_content() -> dict:
    """Kitap hattından üretilen oyun içeriği (90 bölüm, ~450 kelime). Statik dosya."""
    try:
        return json.loads(_GAME_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {"words": [], "stories": []}


def _wid(w: dict) -> str:
    return f"{w['season']}-{w['episode']}-{w['word']}"


def _word_pool() -> list[dict]:
    seen: set[str] = set()
    out = []
    for w in _game_content().get("words", []):
        key = w["word"].strip().lower()
        if key and key not in seen:
            seen.add(key)
            out.append(w)
    return out


@router.get("/game/rounds")
async def game_rounds(count: int = 6, current_user=Depends(get_current_user)):
    """Hazine Avı / Lexa'nın Mutfağı: rastgele `count` kelime; her tur için doğru
    tanım + 2 yanıltıcı tanım (karışık). Havuz < 3 kelimeyse boş liste."""
    count = max(3, min(count, 10))
    words = _word_pool()
    if len(words) < 3:
        return {"rounds": []}
    rounds = []
    for w in random.sample(words, min(count, len(words))):
        others = [x["definition"] for x in words if x["definition"] != w["definition"]]
        options = random.sample(others, min(2, len(others))) + [w["definition"]]
        random.shuffle(options)
        rounds.append({"word_id": _wid(w), "word": w["word"].strip(), "definition": w["definition"], "options": options})
    return {"rounds": rounds}


@router.get("/game/pool")
async def game_pool(count: int = 12, current_user=Depends(get_current_user)):
    """Hafıza, Balon, Hızlı Tren, Sihirli Şapka, Kelime Yağmuru için ham kelime
    havuzu (kelime + tanım). İstemci seçenekleri/çiftleri kendisi kurar."""
    count = max(6, min(count, 30))
    words = _word_pool()
    if len(words) < 6:
        return {"words": []}
    picked = random.sample(words, min(count, len(words)))
    return {"words": [{"id": _wid(w), "word": w["word"].strip(), "definition": w["definition"], "type": w.get("type")} for w in picked]}


@router.get("/game/cloze")
async def game_cloze(count: int = 6, current_user=Depends(get_current_user)):
    """Cümleyi Tamamla: bölüm metninden cümle (boşluklu) + 4 kelime seçeneği."""
    count = max(3, min(count, 10))
    words = _word_pool()
    cl = [w for w in words if w.get("cloze")]
    if len(cl) < 4:
        return {"rounds": []}
    rounds = []
    for w in random.sample(cl, min(count, len(cl))):
        distractors = random.sample([x["word"] for x in words if x["word"] != w["word"]], 3)
        options = distractors + [w["word"]]
        random.shuffle(options)
        rounds.append({"id": _wid(w), "sentence": w["cloze"], "full": w["full"], "answer": w["word"], "definition": w["definition"], "options": options})
    return {"rounds": rounds}


@router.get("/game/story")
async def game_story(current_user=Depends(get_current_user)):
    """Hikâye Sırası: YAYINDAKİ bölümlerden birinin 4-5 cümlesi (spoiler yok).
    `items` karışık gelir, `answer` doğru sıradaki id listesidir."""
    eps = (
        supabase_admin.table("cartoon_episodes").select("season, episode").eq("is_published", True).execute()
    ).data or []
    published = {(e["season"], e["episode"]) for e in eps}
    cands = [s for s in _game_content().get("stories", []) if (s["season"], s["episode"]) in published and len(s["lines"]) >= 4]
    if not cands:
        return {"story": None}
    st = random.choice(cands)
    lines = st["lines"]
    n = min(5, len(lines))
    idxs = sorted({round(i * (len(lines) - 1) / (n - 1)) for i in range(n)}) if n > 1 else [0]
    chosen = [lines[i] for i in idxs]
    items = [{"id": str(i), "text": t} for i, t in enumerate(chosen)]
    answer = [it["id"] for it in items]
    random.shuffle(items)
    return {"story": {"title": st["title"], "season": st["season"], "episode": st["episode"], "items": items, "answer": answer}}


@router.get("/game/listen")
async def game_listen(count: int = 6, current_user=Depends(get_current_user)):
    """Dinle ve Bul — ALTYAPI (Telaffuz/ses bölümü gelince açılacak).
    Şimdilik `audio_url` her zaman null; istemci `tts_text` ile cihaz TTS'i
    kullanabilir ya da ses dosyaları eklenince `audio_url` doldurulur."""
    count = max(3, min(count, 10))
    words = _word_pool()
    if len(words) < 4:
        return {"rounds": [], "audio_ready": False}
    rounds = []
    for w in random.sample(words, min(count, len(words))):
        options = random.sample([x["word"] for x in words if x["word"] != w["word"]], 3) + [w["word"]]
        random.shuffle(options)
        rounds.append({"id": _wid(w), "answer": w["word"], "tts_text": w["word"], "audio_url": None, "options": options})
    return {"rounds": rounds, "audio_ready": False}


@router.get("/episodes")
async def list_episodes(current_user=Depends(get_current_user)):
    eps = (
        supabase_admin.table("cartoon_episodes")
        .select("id, season, episode, title, summary, youtube_url, level, published_at")
        .eq("is_published", True)
        .order("season", desc=True)
        .order("episode", desc=True)
        .execute()
    ).data or []
    done = {
        c["episode_id"]: c
        for c in (
            supabase_admin.table("cartoon_quiz_completions")
            .select("episode_id, score, total")
            .eq("user_id", current_user.id)
            .execute()
        ).data
        or []
    }
    counts: dict[str, int] = {}
    if eps:
        rows = (
            supabase_admin.table("cartoon_episode_words")
            .select("episode_id")
            .in_("episode_id", [e["id"] for e in eps])
            .execute()
        ).data or []
        for r in rows:
            counts[r["episode_id"]] = counts.get(r["episode_id"], 0) + 1
    for e in eps:
        e["word_count"] = counts.get(e["id"], 0)
        c = done.get(e["id"])
        e["quiz_done"] = c is not None
        e["quiz_score"] = c["score"] if c else None
        e["quiz_total"] = c["total"] if c else None
    return {"items": eps, "can_add_words": _learning_lang(current_user.id) == "en"}


@router.get("/episodes/{episode_id}")
async def get_episode(episode_id: str, current_user=Depends(get_current_user)):
    ep = _published_episode(episode_id)
    words = _episode_words(episode_id)
    mine = (
        supabase_admin.table("words")
        .select("word")
        .eq("user_id", current_user.id)
        .in_("word", [w["word"] for w in words] or [""])
        .execute()
    ).data or []
    have = {m["word"].lower() for m in mine}
    for w in words:
        w["in_my_list"] = w["word"].lower() in have
    return {
        "episode": ep,
        "words": words,
        "completion": _completion(current_user.id, episode_id),
        "can_add_words": _learning_lang(current_user.id) == "en",
    }


@router.post("/episodes/{episode_id}/words/{word_id}/add", status_code=201)
async def add_word_to_list(episode_id: str, word_id: str, current_user=Depends(get_current_user)):
    _published_episode(episode_id)
    w = (
        supabase_admin.table("cartoon_episode_words")
        .select("word, definition, word_type")
        .eq("id", word_id)
        .eq("episode_id", episode_id)
        .limit(1)
        .execute()
    ).data
    if not w:
        raise HTTPException(status_code=404, detail="Kelime bulunamadı.")
    w = w[0]
    prof = (
        supabase_admin.table("profiles")
        .select("native_lang, learning_lang")
        .eq("id", current_user.id)
        .single()
        .execute()
    ).data or {}
    if prof.get("learning_lang", "en") != "en":
        raise HTTPException(status_code=409, detail="Bu kelimeler İngilizce öğrenenler içindir.")
    existing = (
        supabase_admin.table("words")
        .select("id")
        .eq("user_id", current_user.id)
        .ilike("word", w["word"])
        .execute()
    )
    if existing.data:
        raise HTTPException(status_code=409, detail="Bu kelime zaten ekli.")
    row = {
        "user_id": current_user.id,
        "word": w["word"],
        "meaning": w["definition"],
        "meaning_target": w["definition"],
        "word_type": w.get("word_type"),
        "list_type": "active",
        "source_lang": "en",
        "target_lang": prof.get("native_lang", "tr"),
        "next_review_at": datetime.now(UTC).isoformat(),
    }
    res = supabase_admin.table("words").insert(row).execute()
    if not res.data:
        raise HTTPException(status_code=500, detail="Kelime eklenemedi.")
    return {"id": res.data[0]["id"], "word": w["word"]}


def _build_quiz(episode_id: str, words: list[dict]) -> list[dict]:
    """kelime -> dogru tanim. Celdirici: ayni bolumun diger tanimlari, yetmezse
    baska bolumlerin tanimlari. Siralama bolum+kelimeye gore SABIT (sunucu
    durumsuz kalir, cevap denetimi tanim metniyle yapilir)."""
    pool = [w["definition"] for w in words]
    if len(pool) < 4:
        extra = (
            supabase_admin.table("cartoon_episode_words")
            .select("definition")
            .neq("episode_id", episode_id)
            .limit(40)
            .execute()
        ).data or []
        pool += [e["definition"] for e in extra if e["definition"] not in pool]
    questions = []
    for w in words:
        seed = int(hashlib.sha256(f"{episode_id}:{w['id']}".encode()).hexdigest()[:12], 16)
        rnd = random.Random(seed)
        others = [d for d in pool if d != w["definition"]]
        rnd.shuffle(others)
        options = others[:3] + [w["definition"]]
        rnd.shuffle(options)
        questions.append({"word_id": w["id"], "word": w["word"], "options": options})
    return questions


@router.get("/episodes/{episode_id}/quiz")
async def get_quiz(episode_id: str, current_user=Depends(get_current_user)):
    _published_episode(episode_id)
    words = _episode_words(episode_id)
    if not words:
        raise HTTPException(status_code=404, detail="Bu bölümün kelimesi yok.")
    return {"questions": _build_quiz(episode_id, words), "completion": _completion(current_user.id, episode_id)}


class QuizAnswer(BaseModel):
    word_id: str
    definition: str


class QuizSubmit(BaseModel):
    answers: list[QuizAnswer]


@router.post("/episodes/{episode_id}/quiz")
async def submit_quiz(episode_id: str, body: QuizSubmit, current_user=Depends(get_current_user)):
    _published_episode(episode_id)
    words = _episode_words(episode_id)
    truth = {w["id"]: w["definition"] for w in words}
    given = {a.word_id: a.definition for a in body.answers}
    total = len(truth)
    score = sum(1 for wid, d in truth.items() if given.get(wid) == d)
    results = {wid: given.get(wid) == d for wid, d in truth.items()}

    first_time = _completion(current_user.id, episode_id) is None
    xp_gained = 0
    new_badge = False
    if first_time:
        supabase_admin.table("cartoon_quiz_completions").insert(
            {"user_id": current_user.id, "episode_id": episode_id, "score": score, "total": total}
        ).execute()
        xp_gained = 10 if score == total else 5
        await award_xp(current_user.id, "cartoon_quiz", amount=xp_gained, source_id=episode_id)
        new_badge = await badge_service.award_badge(current_user.id, BADGE_CODE)
    return {
        "score": score,
        "total": total,
        "results": results,
        "correct_definitions": truth,
        "first_time": first_time,
        "xp_gained": xp_gained,
        "new_badge": new_badge,
    }
