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
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services import (
    badge_service,
    daily_groups,
    game_sources,
    loanwords,
    summit_game,
    tabu,
    which_lang,
    word_wheel,
)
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
    """Kitap hattından üretilen oyun içeriği (Hikâye 1: S1-S9, Hikâye 2: S10-S18; 180 bölüm, ~900 kelime). Statik dosya."""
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
async def game_rounds(count: int = 6, source: str = "system", single: bool = False, current_user=Depends(get_current_user)):
    """Hazine Avı / Lexa'nın Mutfağı: rastgele `count` kelime; her tur için doğru
    tanım + 2 yanıltıcı tanım (karışık). Havuz < 3 kelimeyse boş liste."""
    count = max(3, min(count, 10))
    if game_sources.is_custom(source):
        return {"rounds": game_sources.rounds(game_sources.load_words(current_user.id, source), count, single)}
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
async def game_pool(count: int = 12, source: str = "system", current_user=Depends(get_current_user)):
    """Hafıza, Balon, Hızlı Tren, Sihirli Şapka, Kelime Yağmuru için ham kelime
    havuzu (kelime + tanım). İstemci seçenekleri/çiftleri kendisi kurar."""
    count = max(6, min(count, 30))
    if game_sources.is_custom(source):
        return {"words": game_sources.pool(game_sources.load_words(current_user.id, source), count)}
    words = _word_pool()
    if len(words) < 6:
        return {"words": []}
    picked = random.sample(words, min(count, len(words)))
    return {"words": [{"id": _wid(w), "word": w["word"].strip(), "definition": w["definition"], "type": w.get("type")} for w in picked]}


_SORT_TYPES = {"noun": "noun", "isim": "noun", "n": "noun", "verb": "verb", "fiil": "verb", "v": "verb",
               "adjective": "adjective", "adj": "adjective", "sıfat": "adjective", "sifat": "adjective"}


def _sort_category(word: dict, mode: str) -> str | None:
    if mode == "type":
        return _SORT_TYPES.get((word.get("type") or "").strip().lower().rstrip("."))
    level = (word.get("level") or "").rstrip("+").upper()
    if level not in {"A1", "A2", "B1", "B2", "C1", "C2"}:
        return None
    return level if mode == "order" else level[0]


@router.get("/game/sort")
async def game_sort(mode: str = "type", source: str = "system", current_user=Depends(get_current_user)):
    """Sepet Atölyesi: kategorilere dengeli dağıtılmış kelimeler. mode: type | level | order.
    Kendi setlerinde seviye bilgisi yoktur; orada yalnız "type" sonuç verir."""
    if mode not in ("type", "level", "order"):
        raise HTTPException(status_code=422, detail="Bilinmeyen mod.")
    custom = game_sources.is_custom(source)
    words = game_sources.load_words(current_user.id, source) if custom else _word_pool()
    groups: dict[str, list[dict]] = {}
    for w in words:
        category = _sort_category(w, mode)
        if category:
            groups.setdefault(category, []).append(w)
    if len(groups) < (5 if mode == "order" else 2):
        return {"words": []}
    per = 60 // len(groups)
    out = [
        {"id": w["id"] if custom else _wid(w), "word": w["word"].strip(), "category": cat,
         "definition": w["definition"], "lang": w.get("lang", "en")}
        for cat, items in groups.items() for w in random.sample(items, min(per, len(items)))
    ]
    random.shuffle(out)
    return {"words": out if len(out) >= 6 else []}


@lru_cache(maxsize=1)
def _sentence_ids() -> tuple:
    """Çevirili cümle kimlikleri (~1800); sayfa sayfa okunur, süreç boyunca saklanır."""
    ids: list = []
    while True:
        page = (
            supabase_admin.table("game_grammar_sentence_translations").select("sentence_id")
            .eq("lang", "en").order("sentence_id").range(len(ids), len(ids) + 999).execute()
        ).data or []
        ids += [r["sentence_id"] for r in page]
        if len(page) < 1000:
            return tuple(ids)


@router.get("/game/which-lang")
async def game_which_lang(mode: str = "normal", ui: str = "en", current_user=Depends(get_current_user)):
    """Hangi Dil? (D3): 10 tur; her turda bir cümle ve 4 dil seçeneği. mode: normal | hard."""
    if mode not in ("normal", "hard"):
        raise HTTPException(status_code=422, detail="Bilinmeyen mod.")
    ids = _sentence_ids()
    if len(ids) < which_lang.ROUNDS:
        _sentence_ids.cache_clear()
        return {"rounds": []}
    picked = random.sample(ids, which_lang.ROUNDS)
    rows = (
        supabase_admin.table("game_grammar_sentence_translations").select("sentence_id, lang, sentence")
        .in_("sentence_id", picked).execute()
    ).data or []
    ui = ui if ui in which_lang.LANGS else "en"
    return {"rounds": which_lang.build_rounds(picked, rows, mode == "hard", ui)}


@lru_cache(maxsize=13)
def _lang_vocab(lang: str) -> frozenset:
    words: list[str] = []
    other = "tr" if lang == "en" else "en"
    while True:
        rows = (
            supabase_admin.table("general_word_pool").select("word").eq("source_lang", lang).eq("target_lang", other)
            .eq("is_active", True).order("word").range(len(words), len(words) + 999).execute()
        ).data or []
        words.extend(r["word"] for r in rows)
        if len(rows) < 1000:
            return frozenset(words)


@router.get("/game/groups")
async def game_groups(ui: str = "en", current_user=Depends(get_current_user)):
    """D1 "Günlük Dört Grup": günün 4 kategorisi, öğrenilen dilde 16 kelime (anlamları arayüz dilinde)."""
    day = datetime.now(_TZ).date().isoformat()
    prof = (
        supabase_admin.table("profiles").select("learning_lang").eq("id", current_user.id).limit(1).execute()
    ).data or [{}]
    lang = prof[0].get("learning_lang") or "en"
    ui = ui if ui != lang else ("tr" if lang == "en" else "en")
    keys = daily_groups.day_categories(day)
    by_lang: dict = {}
    # Önce ilk 8 kategori; dilde eksik çeviri varsa hepsi.
    for chunk in (keys[:8], keys):
        words = daily_groups.words_of(chunk)
        targets = [x for x in (lang, ui) if x != "en"]
        by_lang = {"en": {w: w for w in words}}
        if targets:
            rows = (
                supabase_admin.table("general_word_pool").select("word, meaning, target_lang")
                .eq("source_lang", "en").in_("target_lang", targets).in_("word", words).eq("is_active", True)
                .order("word").order("meaning").limit(1000).execute()
            ).data or []
            for r in rows:
                by_lang.setdefault(r["target_lang"], {}).setdefault(r["word"], r["meaning"])
        groups = daily_groups.build(day, chunk, by_lang.get(lang, {}), by_lang.get(ui, {}))
        if groups:
            return {"date": day, "lang": lang, "groups": groups}
    return {"date": day, "lang": lang, "groups": []}


@router.get("/game/loan")
async def game_loan(ui: str = "en", current_user=Depends(get_current_user)):
    """D4 "Ödünç Kelime Dedektifi": 10 Türkçe alıntı kelime; kaynak dil + hedef dildeki karşılık."""
    prof = (
        supabase_admin.table("profiles").select("learning_lang").eq("id", current_user.id).limit(1).execute()
    ).data or [{}]
    lang = prof[0].get("learning_lang") or "en"
    # Türkçe öğrenen için soru zaten Türkçe; karşılık arayüz dilinde sorulur.
    answer_lang = lang if lang != "tr" else (ui if ui != "tr" else "en")
    picked = loanwords.pick()
    words = [x["en"] for x in picked]
    by_lang: dict = {"en": {w: w for w in words}}
    targets = [x for x in {answer_lang, ui} if x not in ("en", "tr")]
    if targets:
        rows = (
            supabase_admin.table("general_word_pool").select("word, meaning, target_lang")
            .eq("source_lang", "en").in_("target_lang", targets).in_("word", words).eq("is_active", True)
            .order("word").order("meaning").limit(1000).execute()
        ).data or []
        for r in rows:
            by_lang.setdefault(r["target_lang"], {}).setdefault(r["word"], r["meaning"])
    rounds = loanwords.build(picked, by_lang.get(answer_lang, {}), by_lang.get(ui, {}))
    return {"lang": answer_lang, "rounds": rounds}


@lru_cache(maxsize=8)
def _wheel_vocab(lang: str, native: str) -> dict:
    rows: list = []
    while True:
        page = (
            supabase_admin.table("general_word_pool").select("word, meaning").eq("source_lang", lang)
            .eq("target_lang", native).eq("is_active", True).order("word").order("meaning")
            .range(len(rows), len(rows) + 999).execute()
        ).data or []
        rows += page
        if len(page) < 1000:
            return word_wheel.vocabulary(rows, lang)


@router.get("/game/wheel")
async def game_wheel(current_user=Depends(get_current_user)):
    """D2 "Çark Bulmaca": öğrenilen dilde harf çarkı + çengel ızgara (anlamlar ana dilde)."""
    prof = (
        supabase_admin.table("profiles").select("learning_lang, native_lang").eq("id", current_user.id).limit(1).execute()
    ).data or [{}]
    lang = prof[0].get("learning_lang") or "en"
    native = prof[0].get("native_lang") or "tr"
    if native == lang:
        native = "tr" if lang == "en" else "en"
    puzzle = None
    if lang in word_wheel.LANGS:
        vocab = _wheel_vocab(lang, native)
        if not vocab:
            _wheel_vocab.cache_clear()
        puzzle = word_wheel.build(vocab)
    return {"lang": lang, "supported": lang in word_wheel.LANGS, "puzzle": puzzle}


@lru_cache(maxsize=48)
def _summit_rows(lang: str, native: str, level: str) -> tuple:
    rows = (
        supabase_admin.table("general_word_pool").select("word, meaning").eq("source_lang", lang)
        .eq("target_lang", native).eq("cefr_level", level).eq("is_active", True).order("word").limit(1000).execute()
    ).data or []
    return tuple(rows)


@router.get("/game/summit")
async def game_summit(peak: int = 0, current_user=Depends(get_current_user)):
    """C3 "Zirve Yarışı": istenen zirvenin (0=A1 … 5=C2) soruları; anlamlar ana dilde."""
    prof = (
        supabase_admin.table("profiles").select("learning_lang, native_lang").eq("id", current_user.id).limit(1).execute()
    ).data or [{}]
    lang = prof[0].get("learning_lang") or "en"
    native = prof[0].get("native_lang") or "tr"
    if native == lang:
        native = "tr" if lang == "en" else "en"
    peak = max(0, min(peak, 5))
    rows = _summit_rows(lang, native, summit_game.pool_level(peak))
    if not rows:
        _summit_rows.cache_clear()
    return {"lang": lang, "peak": peak, "rounds": summit_game.questions(list(rows), peak)}


@router.get("/game/tabu")
async def game_tabu(level: str = "beginner", count: int = 60, current_user=Depends(get_current_user)):
    """B5 "Anlat Bakalım" kartları: kelime (öğrenilen dil), anlamı (ana dil) ve yasak kelimeler."""
    level = level if level in ("beginner", "intermediate", "advanced") else "beginner"
    prof = (
        supabase_admin.table("profiles").select("learning_lang, native_lang").eq("id", current_user.id).limit(1).execute()
    ).data or [{}]
    lang = prof[0].get("learning_lang") or "en"
    native = prof[0].get("native_lang") or "tr"
    if native == lang:
        native = "tr" if lang == "en" else "en"

    def query(total: str | None = None):
        return (
            supabase_admin.table("general_word_pool").select("word, meaning, definition, example", count=total)
            .eq("source_lang", lang).eq("target_lang", native).eq("is_active", True)
            .eq("difficulty_level", level).not_.is_("definition", "null")
        )

    size = query("exact").limit(1).execute().count or 0
    offset = random.randint(0, max(0, size - 200))
    rows = query().order("word").range(offset, offset + 199).execute().data or []
    random.shuffle(rows)
    vocab = _lang_vocab(lang)
    if not vocab:
        _lang_vocab.cache_clear()
    cards, seen = [], set()
    for r in rows:
        if r["word"] in seen:
            continue
        banned = tabu.forbidden_words(r["word"], r.get("definition") or "", r.get("example") or "", vocab, lang)
        if banned:
            seen.add(r["word"])
            cards.append({"word": r["word"], "meaning": r.get("meaning") or "", "forbidden": banned})
        if len(cards) >= max(1, min(count, 80)):
            break
    return {"cards": cards, "lang": lang}


@router.get("/game/cloze")
async def game_cloze(count: int = 6, source: str = "system", current_user=Depends(get_current_user)):
    """Cümleyi Tamamla: bölüm metninden cümle (boşluklu) + 4 kelime seçeneği."""
    count = max(3, min(count, 10))
    if game_sources.is_custom(source):
        return {"rounds": game_sources.cloze_rounds(game_sources.load_words(current_user.id, source), count)}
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
    # Kutsal Yolculuk (S10+), Endülüs (S19+), Balkanlar (S28+), Özbekistan (S37+), Bozkır (S46+), Hint (S55+), Deniz (S64+), Afrika (S73+), Nil (S82+) ve Bağdat (S91+) için çizgi film bölümü yok; yayındaki kitap bölümleri sayılır.
    kbooks = (
        supabase_admin.table("cartoon_books").select("id, season").in_("series", ["kutsal-yolculuk", "endulus", "balkanlar", "ozbekistan", "bozkir", "hint", "deniz", "afrika", "nil", "bagdat", "kafkasya", "anadolu"]).eq("is_published", True).execute()
    ).data or []
    if kbooks:
        by_id = {b["id"]: b["season"] for b in kbooks}
        chs = (
            supabase_admin.table("cartoon_book_chapters").select("book_id, episode").in_("book_id", list(by_id)).execute()
        ).data or []
        published |= {(by_id[c["book_id"]], c["episode"]) for c in chs}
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
async def game_listen(count: int = 6, source: str = "system", current_user=Depends(get_current_user)):
    """Dinle ve Bul (7 Aralık 2026'da açıldı). `audio_url` şimdilik null; istemci
    `tts_text` ile cihaz TTS'i (İngilizce) kullanır, ses dosyaları eklenince `audio_url` dolar."""
    count = max(3, min(count, 10))
    if game_sources.is_custom(source):
        return {"rounds": game_sources.listen_rounds(game_sources.load_words(current_user.id, source), count), "audio_ready": False}
    words = _word_pool()
    if len(words) < 4:
        return {"rounds": [], "audio_ready": False}
    rounds = []
    for w in random.sample(words, min(count, len(words))):
        options = random.sample([x["word"] for x in words if x["word"] != w["word"]], 3) + [w["word"]]
        random.shuffle(options)
        rounds.append({"id": _wid(w), "answer": w["word"], "tts_text": w["word"], "audio_url": None, "options": options})
    return {"rounds": rounds, "audio_ready": False}


# ---------------------------------------------------------------------------
# Oyun ödülleri + Günlük Macera (4 Aralık 2026)
# ---------------------------------------------------------------------------
GAME_IDS = {"treasure", "kitchen", "memory", "hat", "harf", "search", "spell", "balloon", "train", "rain", "meteor", "sort", "lang", "tabu", "groups", "loan", "wheel", "summit", "shop", "cards", "script", "defense", "cloze", "story", "listen"}
GAME_XP_PLAYS_PER_DAY = 5  # günde en fazla 5 oyun XP verir (istemci skoru güvenilmez → düşük tavan)
DAILY_BADGE = "lexo_daily_7"
SEASON_EPISODES = 10

# Hikâyeler (5 Aralık 2026): sezon numaraları genel ve sürekli (Hikâye 1 = 1–9, Hikâye 2 = 10–18, ...).
# Yeni bir hikâye eklemek = bu listeye bir satır + (rozetler için) yeni bir migration (bkz. 139_lexo_story_badges.sql).
STORIES = [
    {"story": 0, "key": "lexo", "first_season": 1, "seasons": 9, "title": {"tr": "Lexo'nun Hikâyesi", "en": "Lexo's Story"}},
    {"story": 1, "key": "kutsal-yolculuk", "first_season": 10, "seasons": 9, "title": {"tr": "Kutsal Topraklar'da: Zeytin Dallarının Yolu", "en": "The Holy Land: The Road of Olive Branches"}},
    {"story": 2, "key": "endulus", "first_season": 19, "seasons": 9, "title": {"tr": "Endülüs'te: Kelimelerin Yolu", "en": "Andalusia: The Road of Words"}},
    {"story": 3, "key": "balkanlar", "first_season": 28, "seasons": 9, "title": {"tr": "Balkanlar'da: Köprülerin Yolu", "en": "The Balkans: The Road of Bridges"}},
    {"story": 4, "key": "ozbekistan", "first_season": 37, "seasons": 9, "title": {"tr": "Özbekistan'da: İpeğin ve Yıldızların Yolu", "en": "Uzbekistan: The Road of Silk and Stars"}},
    {"story": 5, "key": "bozkir", "first_season": 46, "seasons": 9, "title": {"tr": "Bozkır Yolunda: Söz ve Rüzgârın Kitabı", "en": "On the Steppe Road: The Book of Words and Wind"}},
    {"story": 6, "key": "hint", "first_season": 55, "seasons": 9, "title": {"tr": "Hint Yolunda: Gül ve Kitap", "en": "On the Road to India: The Rose and the Book"}},
    {"story": 7, "key": "deniz", "first_season": 64, "seasons": 9, "title": {"tr": "Denizlerin Ötesinde: Muson Yolu", "en": "Beyond the Seas: The Monsoon Road"}},
    {"story": 8, "key": "afrika", "first_season": 73, "seasons": 9, "title": {"tr": "Afrika'nın Altın Yolunda: Kervanlar ve Kitaplar", "en": "On Africa's Golden Road: Caravans and Books"}},
    {"story": 9, "key": "nil", "first_season": 82, "seasons": 9, "title": {"tr": "Nil'den Atlas'a: İlmin Kapıları", "en": "From the Nile to the Atlas: The Gates of Knowledge"}},
    {"story": 10, "key": "bagdat", "first_season": 91, "seasons": 9, "title": {"tr": "Bağdat'tan Tebriz'e: Bilgelik Evi", "en": "From Baghdad to Tabriz: The House of Wisdom"}},
    {"story": 11, "key": "kafkasya", "first_season": 100, "seasons": 9, "title": {"tr": "Kafkasya'dan İdil'e: Bozkırın Yolları", "en": "From the Caucasus to the Volga: Roads of the Steppe"}},
    {"story": 12, "key": "anadolu", "first_season": 109, "seasons": 9, "title": {"tr": "Anadolu'da: Yurdun Yolu", "en": "In Anatolia: The Road Home"}},
]
MAX_SEASON = max(st["first_season"] + st["seasons"] - 1 for st in STORIES)
_TZ = ZoneInfo("Europe/Istanbul")


def _today():
    return datetime.now(_TZ).date()


def _daily_streak(user_id: str, today) -> tuple[int, bool]:
    """(seri, bugün tamamlandı mı). Dün tamamlandıysa seri hâlâ yaşıyor sayılır."""
    row = (
        supabase_admin.table("cartoon_game_daily")
        .select("day, streak")
        .eq("user_id", user_id)
        .order("day", desc=True)
        .limit(1)
        .execute()
    ).data
    if not row:
        return 0, False
    last = datetime.fromisoformat(str(row[0]["day"])).date()
    if last == today:
        return int(row[0]["streak"]), True
    if (today - last).days == 1:
        return int(row[0]["streak"]), False
    return 0, False


@router.get("/game/status")
async def game_status(current_user=Depends(get_current_user)):
    streak, done = _daily_streak(current_user.id, _today())
    return {"daily_done": done, "streak": streak}


class GameComplete(BaseModel):
    game: str
    score: int
    total: int


@router.post("/game/complete")
async def game_complete(body: GameComplete, current_user=Depends(get_current_user)):
    """Bir oyun turu bitince çağrılır. XP: 1 + 3*oran (en fazla 4), günde en fazla
    GAME_XP_PLAYS_PER_DAY oyun için; skor istemciden gelir, bu yüzden tavan düşük."""
    if body.game not in GAME_IDS:
        raise HTTPException(status_code=400, detail="Bilinmeyen oyun.")
    total = max(1, min(body.total, 50))
    score = max(0, min(body.score, total))
    today = _today()
    played = (
        supabase_admin.table("cartoon_game_plays")
        .select("id", count="exact")
        .eq("user_id", current_user.id)
        .eq("played_on", today.isoformat())
        .gt("xp", 0)
        .execute()
    )
    used = played.count or 0
    xp = 0
    if score > 0 and used < GAME_XP_PLAYS_PER_DAY:
        xp = 1 + round(3 * score / total)
        await award_xp(current_user.id, "cartoon_game", amount=xp, metadata={"game": body.game})
    supabase_admin.table("cartoon_game_plays").insert(
        {"user_id": current_user.id, "game": body.game, "score": score, "total": total, "xp": xp, "played_on": today.isoformat()}
    ).execute()
    new_badges = await _award_game_badges(current_user.id)
    return {"xp_gained": xp, "capped": score > 0 and used >= GAME_XP_PLAYS_PER_DAY, "new_badges": new_badges}


async def _award_game_badges(user_id: str) -> list[str]:
    """Oynama sayısı / farklı oyun sayısına göre rozet verir; YENİ verilenlerin kodlarını döner."""
    rows = (
        supabase_admin.table("cartoon_game_plays").select("game").eq("user_id", user_id).execute()
    ).data or []
    plays = len(rows)
    distinct = {r["game"] for r in rows}
    wanted = []
    if plays >= 1:
        wanted.append("lexo_first_game")
    if plays >= 10:
        wanted.append("lexo_games_10")
    if plays >= 50:
        wanted.append("lexo_games_50")
    if GAME_IDS - {"meteor", "sort", "lang", "tabu", "groups", "loan", "wheel", "summit", "shop", "cards", "script", "defense"} <= distinct:  # rozet koşulu sonradan eklenen oyunlarla zorlaşmasın
        wanted.append("lexo_all_games")
    new = []
    for code in wanted:
        if await badge_service.award_badge(user_id, code):
            new.append(code)
    return new


async def _award_season_badge(user_id: str, season: int) -> str | None:
    """Sezonun 10 bölümünün quizi bitmişse sezon rozeti (tüm hikâyelerin sezonları: 1–MAX_SEASON)."""
    if not 1 <= season <= MAX_SEASON:
        return None
    eps = (
        supabase_admin.table("cartoon_episodes").select("id").eq("season", season).eq("is_published", True).execute()
    ).data or []
    if len(eps) < SEASON_EPISODES:
        return None
    done = (
        supabase_admin.table("cartoon_quiz_completions")
        .select("episode_id")
        .eq("user_id", user_id)
        .in_("episode_id", [e["id"] for e in eps])
        .execute()
    ).data or []
    if len(done) >= SEASON_EPISODES:
        code = f"lexo_season_{season}"
        if await badge_service.award_badge(user_id, code):
            return code
    return None


def _daily_questions(day) -> list[tuple[dict, str]]:
    """Gün tohumlu (herkese aynı) 5 soru: 3 anlam + 2 cümle tamamlama. (soru, doğru cevap)."""
    rnd = random.Random(int(day.strftime("%Y%m%d")) * 7919 + 13)
    pool = sorted(_word_pool(), key=lambda w: (w["season"], w["episode"], w["word"]))
    if len(pool) < 8:
        return []
    meaning = rnd.sample(pool, 3)
    used = {w["word"] for w in meaning}
    cl_pool = [w for w in pool if w.get("cloze") and w["word"] not in used]
    cloze = rnd.sample(cl_pool, min(2, len(cl_pool)))
    out: list[tuple[dict, str]] = []
    for w in meaning:
        others = [x["definition"] for x in pool if x["definition"] != w["definition"]]
        opts = rnd.sample(others, 2) + [w["definition"]]
        rnd.shuffle(opts)
        out.append(({"id": f"m:{_wid(w)}", "kind": "meaning", "word": w["word"], "options": opts}, w["definition"]))
    for w in cloze:
        others = [x["word"] for x in pool if x["word"] != w["word"]]
        opts = rnd.sample(others, 3) + [w["word"]]
        rnd.shuffle(opts)
        out.append(({"id": f"c:{_wid(w)}", "kind": "cloze", "sentence": w["cloze"], "options": opts}, w["word"]))
    return out


@router.get("/game/daily")
async def game_daily(current_user=Depends(get_current_user)):
    today = _today()
    streak, _done = _daily_streak(current_user.id, today)
    row = (
        supabase_admin.table("cartoon_game_daily")
        .select("score, total, xp, streak")
        .eq("user_id", current_user.id)
        .eq("day", today.isoformat())
        .limit(1)
        .execute()
    ).data
    if row:
        return {"day": today.isoformat(), "done": True, "streak": streak, "result": row[0], "questions": []}
    qs = [q for q, _ in _daily_questions(today)]
    return {"day": today.isoformat(), "done": False, "streak": streak, "result": None, "questions": qs}


class DailyAnswer(BaseModel):
    id: str
    answer: str


class DailySubmit(BaseModel):
    answers: list[DailyAnswer]


@router.post("/game/daily")
async def game_daily_submit(body: DailySubmit, current_user=Depends(get_current_user)):
    """Sunucu cevapları doğrular (kopya çekilemez). Günde bir kez XP + seri."""
    today = _today()
    existing = (
        supabase_admin.table("cartoon_game_daily").select("score").eq("user_id", current_user.id).eq("day", today.isoformat()).limit(1).execute()
    ).data
    qs = _daily_questions(today)
    truth = {q["id"]: ans for q, ans in qs}
    given = {a.id: a.answer for a in body.answers}
    results = {qid: given.get(qid) == ans for qid, ans in truth.items()}
    score = sum(1 for ok in results.values() if ok)
    total = len(truth)
    if existing:
        streak, _ = _daily_streak(current_user.id, today)
        return {"score": score, "total": total, "results": results, "correct": truth, "first_time": False, "xp_gained": 0, "streak": streak, "new_badge": False}
    prev_streak, _ = _daily_streak(current_user.id, today)  # bugün yok → dünkü seri (yoksa 0)
    streak = prev_streak + 1
    xp = score * 2 + (5 if streak % 7 == 0 else 0)
    supabase_admin.table("cartoon_game_daily").insert(
        {"user_id": current_user.id, "day": today.isoformat(), "score": score, "total": total, "xp": xp, "streak": streak}
    ).execute()
    if xp > 0:
        await award_xp(current_user.id, "cartoon_daily", amount=xp, source_id=today.isoformat())
    new_badge = False
    if streak >= 7:
        new_badge = await badge_service.award_badge(current_user.id, DAILY_BADGE)
    return {"score": score, "total": total, "results": results, "correct": truth, "first_time": True, "xp_gained": xp, "streak": streak, "new_badge": new_badge}


@router.get("/roadmap")
async def roadmap(current_user=Depends(get_current_user)):
    """Sezon = seviye yol haritası: her sezon için seviye, bölüm/quiz ilerlemesi, çıkartmalar
    (quiz tamam ✅ / tam puan ⭐) ve sezon rozeti. Yayında olmayan sezonlar kilitli döner.
    `stories`: hikâye bazında gruplu (Hikâye 1, 2, 3 …). `seasons`: eski istemciler için Hikâye 1'in sezonları."""
    eps = (
        supabase_admin.table("cartoon_episodes")
        .select("id, season, episode, level")
        .eq("is_published", True)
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
    badges = {
        b["badge_code"]
        for b in (
            supabase_admin.table("user_badges").select("badge_code").eq("user_id", current_user.id).like("badge_code", "lexo_season_%").execute()
        ).data
        or []
    }

    def season_row(n: int, local: int) -> dict:
        mine = sorted((e for e in eps if e["season"] == n), key=lambda e: e["episode"])
        stickers = []
        for e in mine:
            c = done.get(e["id"])
            stickers.append({"episode": e["episode"], "state": "none" if not c else ("perfect" if c["score"] == c["total"] else "done")})
        levels = [e["level"] for e in mine]
        return {
            "season": n,
            "local_season": local,  # hikâye içindeki sıra (1–9)
            "level": max(set(levels), key=levels.count) if levels else None,
            "published": len(mine),
            "total": SEASON_EPISODES,
            "done": sum(1 for s_ in stickers if s_["state"] != "none"),
            "perfect": sum(1 for s_ in stickers if s_["state"] == "perfect"),
            "stickers": stickers,
            "badge": f"lexo_season_{n}" in badges,
        }

    stories = []
    for st in STORIES:
        rows = [season_row(st["first_season"] + k, k + 1) for k in range(st["seasons"])]
        stories.append(
            {
                "story": st["story"],
                "key": st["key"],
                "title": st["title"],
                "published": sum(r["published"] for r in rows),
                "total": st["seasons"] * SEASON_EPISODES,
                "done": sum(r["done"] for r in rows),
                "badges": sum(1 for r in rows if r["badge"]),
                "seasons": rows,
            }
        )
    return {"seasons": stories[0]["seasons"], "stories": stories}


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
    ep = _published_episode(episode_id)
    words = _episode_words(episode_id)
    truth = {w["id"]: w["definition"] for w in words}
    given = {a.word_id: a.definition for a in body.answers}
    total = len(truth)
    score = sum(1 for wid, d in truth.items() if given.get(wid) == d)
    results = {wid: given.get(wid) == d for wid, d in truth.items()}

    first_time = _completion(current_user.id, episode_id) is None
    xp_gained = 0
    new_badge = False
    season_badge = None
    if first_time:
        supabase_admin.table("cartoon_quiz_completions").insert(
            {"user_id": current_user.id, "episode_id": episode_id, "score": score, "total": total}
        ).execute()
        xp_gained = 10 if score == total else 5
        await award_xp(current_user.id, "cartoon_quiz", amount=xp_gained, source_id=episode_id)
        new_badge = await badge_service.award_badge(current_user.id, BADGE_CODE)
        season_badge = await _award_season_badge(current_user.id, int(ep["season"]))
    return {
        "season_badge": season_badge,
        "score": score,
        "total": total,
        "results": results,
        "correct_definitions": truth,
        "first_time": first_time,
        "xp_gained": xp_gained,
        "new_badge": new_badge,
    }
