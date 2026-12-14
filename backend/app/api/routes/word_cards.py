"""Kelime Kartı Oluştur — basılabilir kelime kartı PDF uçları (Aralık 2026).

Üç kaynak:
- exam   : exam_word_cards (YDS/YÖKDİL/IELTS/TOEFL sınav kelimeleri), isteğe bağlı sınav + kelime türü filtresi
- system : general_word_pool (A1/B1/C1) + new_headword_stage (A2/B2), seviye başına ~600 kelime
- own    : kullanıcının kendi kelime listesi (words), karışık seviye

Uçlar:
- GET  /word-cards/options -> diller, seviye bazlı sistem kelime sayıları,
                              kendi listesindeki kelime sayıları
- GET  /word-cards/sample  -> önizleme için ilk birkaç kart (gerçek kelimeler)
- POST /word-cards/pdf     -> basıma hazır PDF (application/pdf)

PDF yerleşimi ve şablonlar: app/services/word_card_pdf_service.py
"""

from __future__ import annotations

import logging
import re
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import Response
from pydantic import BaseModel, Field

from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services.word_card_pdf_service import (
    LEVELS,
    TEMPLATES,
    CardData,
    build_word_cards_pdf,
    label,
)

logger = logging.getLogger(__name__)

from app.services.exam_cards_seed import EXAMS_BY_LANG

router = APIRouter()

MAX_CARDS_PER_PDF = 600
_PAGE = 1000  # PostgREST varsayılan satır üst sınırı

Source = Literal["system", "own", "exam"]
ExamSel = str  # "all" ya da bir sınav kodu (ALL_EXAM_CODES)
PosSel = Literal["all", "noun", "verb", "adjective", "adverb"]
LevelSel = Literal["A1", "A2", "B1", "B2", "C1", "all"]
OwnStatus = Literal["all", "learning", "learned"]
Template = Literal["classic", "vivid", "minimal"]


# ── Yardımcılar ─────────────────────────────────────────────────────────
def _user_langs(user_id: str) -> tuple[str, str]:
    try:
        res = (
            supabase_admin.table("profiles")
            .select("learning_lang,native_lang")
            .eq("id", user_id)
            .limit(1)
            .execute()
        )
        row = (res.data or [{}])[0]
    except Exception:
        row = {}
    return row.get("learning_lang") or "en", row.get("native_lang") or "tr"


def _lang_names() -> dict[str, str]:
    try:
        res = supabase_admin.table("languages").select("code,name_native").execute()
        return {r["code"]: r.get("name_native") or r["code"].upper() for r in (res.data or [])}
    except Exception:
        return {}


_SPACE_BEFORE_PUNCT = re.compile(r"\s+([.,!?;:)])")


def _clean(text: str | None) -> str:
    """Cambridge kaynaklı örneklerde görülen 'research .' gibi boşlukları düzeltir."""
    t = " ".join((text or "").split())
    return _SPACE_BEFORE_PUNCT.sub(r"\1", t)


def _count(query) -> int:
    try:
        return query.execute().count or 0
    except Exception:
        return 0


def _pool_count(learning: str, native: str, level: str) -> int:
    return _count(
        supabase_admin.table("general_word_pool")
        .select("id", count="exact")
        .eq("source_lang", learning)
        .eq("target_lang", native)
        .eq("cefr_level", level)
        .eq("is_active", True)
        .limit(1)
    )


def _stage_count(learning: str, level: str) -> int:
    return _count(
        supabase_admin.table("new_headword_stage")
        .select("id", count="exact")
        .eq("source_lang", learning)
        .eq("cefr_level", level)
        .limit(1)
    )


def _level_count(learning: str, native: str, level: str) -> int:
    """Seviye başına kelime sayısı: önce genel havuz; havuzda o seviye yoksa
    (A2/B2 henüz havuza aktarılmadı) new_headword_stage tablosu."""
    n = _pool_count(learning, native, level)
    return n if n > 0 else _stage_count(learning, level)


def _stage_meaning(r: dict, native: str) -> str:
    if native == "tr":
        return r.get("tr_meaning") or r.get("en_meaning") or ""
    return r.get("en_meaning") or r.get("tr_meaning") or ""


def _level_rows(learning: str, native: str, level: str, offset: int, limit: int) -> list[dict]:
    """Tek seviyeden [offset, offset+limit) arası satırlar; ortak biçime çevrilir."""
    if _pool_count(learning, native, level) > 0:
        return (
            supabase_admin.table("general_word_pool")
            .select("id,word,meaning,example,cefr_level,part_of_speech")
            .eq("source_lang", learning)
            .eq("target_lang", native)
            .eq("cefr_level", level)
            .eq("is_active", True)
            .order("created_at")
            .order("id")
            .range(offset, offset + limit - 1)
            .execute()
            .data
            or []
        )
    rows = (
        supabase_admin.table("new_headword_stage")
        .select("id,word,example,cefr_level,part_of_speech,en_meaning,tr_meaning")
        .eq("source_lang", learning)
        .eq("cefr_level", level)
        .order("id")
        .range(offset, offset + limit - 1)
        .execute()
        .data
        or []
    )
    return [{**r, "meaning": _stage_meaning(r, native)} for r in rows]


def _fetch_level(learning: str, native: str, level: str) -> list[dict]:
    rows: list[dict] = []
    offset = 0
    while True:
        batch = _level_rows(learning, native, level, offset, _PAGE)
        rows.extend(batch)
        if len(batch) < _PAGE:
            return rows
        offset += _PAGE


def _system_cards(learning: str, native: str, level: str, start: int, count: int) -> list[CardData]:
    levels = list(LEVELS) if level == "all" else [level]
    if len(levels) == 1:
        rows = _level_rows(learning, native, level, start - 1, count)
    else:
        # "Tüm seviyeler": A1 -> A2 -> B1 -> B2 -> C1 sırasıyla tek deste
        rows = []
        for lv in levels:
            rows.extend(_fetch_level(learning, native, lv))
        rows = rows[start - 1:start - 1 + count]
    return [
        CardData(
            word=_clean(r.get("word")),
            meaning=_clean(r.get("meaning")),
            example=_clean(r.get("example")),
            word_type=_clean(r.get("part_of_speech")),
            level=r.get("cefr_level") or "own",
            number=start + i,
        )
        for i, r in enumerate(rows)
    ]


def _exam_query(learning: str, exam: str, pos: str):
    q = (
        supabase_admin.table("exam_word_cards")
        .select("id,word,pos,cefr,definition,meanings,example")
        .eq("lang", learning)
        .eq("is_active", True)
    )
    if exam != "all":
        q = q.contains("exams", [exam])
    if pos != "all":
        q = q.eq("pos", pos)
    return q.order("word").order("id")


def _exam_cards(learning: str, native: str, exam: str, pos: str, start: int, count: int) -> list[CardData]:
    rows = _exam_query(learning, exam, pos).range(start - 1, start - 1 + count - 1).execute().data or []
    cards: list[CardData] = []
    for i, r in enumerate(rows):
        m = r.get("meanings") or {}
        meaning = m.get(native) or m.get("en") or r.get("definition") or ""
        cefr = r.get("cefr")
        cards.append(
            CardData(
                word=_clean(r.get("word")),
                meaning=_clean(meaning),
                # Örnek cümle yoksa İngilizce tanım örnek alanına konur (kartta yer kalmış olur).
                example=_clean(r.get("example") or (r.get("definition") if m.get(native) else "")),
                word_type=_clean(r.get("pos")),
                level=cefr if cefr in LEVELS else "C1",
                number=start + i,
            )
        )
    return cards


def _exam_counts(learning: str) -> dict[str, int]:
    out: dict[str, int] = {}
    for key in ("all", *EXAMS_BY_LANG.get(learning, [])):
        q = (
            supabase_admin.table("exam_word_cards").select("id", count="exact")
            .eq("lang", learning).eq("is_active", True).limit(1)
        )
        if key != "all":
            q = q.contains("exams", [key])
        out[key] = _count(q)
    return out


def _own_query(user_id: str, learning: str, status: str):
    q = (
        supabase_admin.table("words")
        .select("id,word,meaning,meaning_native,example,word_type,word_type_native,status")
        .eq("user_id", user_id)
        .eq("source_lang", learning)
        .order("created_at")
        .order("id")
    )
    if status == "all":
        q = q.in_("status", ["learning", "learned"])
    else:
        q = q.eq("status", status)
    return q


def _pool_info(learning: str, words: list[str]) -> dict[str, dict]:
    """Kullanıcının kendi kelimeleri için seviye (ve eksikse kelime türü)
    bilgisini genel kelime havuzundan bulur. words tablosunda seviye
    tutulmuyor; havuzda eşleşen kelime yoksa kart "Listem" etiketiyle basılır."""
    info: dict[str, dict] = {}
    uniq = sorted({v for w in words if w and w.strip() for v in (w.strip(), w.strip().lower())})
    for i in range(0, len(uniq), 80):  # URL uzunluğu sınırı için parça parça
        chunk = uniq[i:i + 80]
        try:
            rows = (
                supabase_admin.table("general_word_pool")
                .select("word,cefr_level,part_of_speech")
                .eq("source_lang", learning)
                .eq("is_active", True)
                .in_("word", chunk)
                .execute()
                .data
                or []
            )
        except Exception:
            logger.warning("word_cards: havuz seviye sorgusu basarisiz", exc_info=True)
            continue
        for r in rows:
            key = (r.get("word") or "").strip().lower()
            cur = info.setdefault(key, {})
            if r.get("cefr_level") and not cur.get("level"):
                cur["level"] = r["cefr_level"]
            if r.get("part_of_speech") and not cur.get("pos"):
                cur["pos"] = r["part_of_speech"]
        try:
            stage = (
                supabase_admin.table("new_headword_stage")
                .select("word,cefr_level,part_of_speech")
                .eq("source_lang", learning)
                .in_("word", chunk)
                .execute()
                .data
                or []
            )
        except Exception:
            stage = []
        for r in stage:
            key = (r.get("word") or "").strip().lower()
            cur = info.setdefault(key, {})
            if r.get("cefr_level") and not cur.get("level"):
                cur["level"] = r["cefr_level"]
            if r.get("part_of_speech") and not cur.get("pos"):
                cur["pos"] = r["part_of_speech"]
    return info


def _own_cards(user_id: str, learning: str, status: str, start: int, count: int) -> list[CardData]:
    rows = (
        _own_query(user_id, learning, status)
        .range(start - 1, start - 1 + count - 1)
        .execute()
        .data
        or []
    )
    pool = _pool_info(learning, [r.get("word") or "" for r in rows])
    cards: list[CardData] = []
    for i, r in enumerate(rows):
        word = _clean(r.get("word"))
        match = pool.get(word.lower(), {})
        lvl = match.get("level")
        cards.append(
            CardData(
                word=word,
                meaning=_clean(r.get("meaning_native") or r.get("meaning")),
                example=_clean(r.get("example")),
                # Kelime türü İngilizce terimle (noun, verb...) — sistem
                # havuzundaki part_of_speech ile tutarlı olsun diye
                # word_type_native yerine word_type tercih edilir.
                word_type=_clean(r.get("word_type") or match.get("pos") or r.get("word_type_native")),
                level=lvl if lvl in LEVELS else "own",
                number=start + i,
            )
        )
    return cards


# ── Şemalar ─────────────────────────────────────────────────────────────
class WordCardSample(BaseModel):
    word: str
    meaning: str
    example: str = ""
    word_type: str = ""
    level: str  # A1..C1 veya "own"


class WordCardOptions(BaseModel):
    learning_lang: str
    native_lang: str
    learning_lang_name: str
    native_lang_name: str
    system_counts: dict[str, int]
    own_counts: dict[str, int]
    exam_counts: dict[str, int] = {}
    templates: list[str]
    max_cards: int
    card_labels: dict[str, str]


class WordCardSampleResponse(BaseModel):
    cards: list[WordCardSample]


class WordCardPdfRequest(BaseModel):
    source: Source = "system"
    level: LevelSel = "A1"
    status: OwnStatus = "all"
    exam: ExamSel = "all"
    pos: PosSel = "all"
    start: int = Field(1, ge=1)
    count: int = Field(90, ge=1, le=MAX_CARDS_PER_PDF)
    template: Template = "classic"
    include_guide: bool = True


# ── Uçlar ───────────────────────────────────────────────────────────────
@router.get("/options", response_model=WordCardOptions)
async def get_word_card_options(current_user=Depends(get_current_user)):
    learning, native = _user_langs(current_user.id)
    names = _lang_names()

    system_counts: dict[str, int] = {}
    for lv in LEVELS:
        system_counts[lv] = _level_count(learning, native, lv)
    system_counts["all"] = sum(system_counts[lv] for lv in LEVELS)

    own_counts: dict[str, int] = {}
    for st in ("learning", "learned"):
        own_counts[st] = _count(
            supabase_admin.table("words")
            .select("id", count="exact")
            .eq("user_id", current_user.id)
            .eq("source_lang", learning)
            .eq("status", st)
            .limit(1)
        )
    own_counts["all"] = own_counts["learning"] + own_counts["learned"]

    card_labels = {
        k: label(native, k)
        for k in ("own", "meaning", "example", "note")
    }

    return WordCardOptions(
        learning_lang=learning,
        native_lang=native,
        learning_lang_name=names.get(learning, learning.upper()),
        native_lang_name=names.get(native, native.upper()),
        system_counts=system_counts,
        own_counts=own_counts,
        exam_counts=_exam_counts(learning),
        templates=list(TEMPLATES),
        max_cards=MAX_CARDS_PER_PDF,
        card_labels=card_labels,
    )


@router.get("/sample", response_model=WordCardSampleResponse)
async def get_word_card_sample(
    source: Source = "system",
    level: LevelSel = "A1",
    status: OwnStatus = "all",
    exam: ExamSel = "all",
    pos: PosSel = "all",
    current_user=Depends(get_current_user),
):
    learning, native = _user_langs(current_user.id)
    if source == "exam":
        cards = _exam_cards(learning, native, exam, pos, 1, 3)
    elif source == "own":
        cards = _own_cards(current_user.id, learning, status, 1, 3)
    else:
        cards = _system_cards(learning, native, "A1" if level == "all" else level, 1, 3)
    return WordCardSampleResponse(
        cards=[
            WordCardSample(word=c.word, meaning=c.meaning, example=c.example, word_type=c.word_type, level=c.level)
            for c in cards
        ]
    )


@router.post("/pdf")
async def create_word_cards_pdf(body: WordCardPdfRequest, current_user=Depends(get_current_user)):
    learning, native = _user_langs(current_user.id)

    if body.source == "exam":
        cards = _exam_cards(learning, native, body.exam, body.pos, body.start, body.count)
    elif body.source == "own":
        cards = _own_cards(current_user.id, learning, body.status, body.start, body.count)
    else:
        cards = _system_cards(learning, native, body.level, body.start, body.count)

    if not cards:
        raise HTTPException(status_code=404, detail="Seçilen aralıkta kelime bulunamadı.")

    names = _lang_names()
    pair = f"{names.get(learning, learning.upper())} → {names.get(native, native.upper())}"
    part = body.exam.upper() if body.source == "exam" else label(native, "own") if body.source == "own" else (
        f"{LEVELS[0]}–{LEVELS[-1]}" if body.level == "all" else body.level
    )
    first, last = cards[0].number, cards[-1].number
    deck_title = f"{pair} · {part} · {first}–{last}"

    pdf = await run_in_threadpool(
        build_word_cards_pdf, cards, body.template, native, deck_title, body.include_guide
    )
    kind = f"sinav-{body.exam}" if body.source == "exam" else "listem" if body.source == "own" else body.level
    filename = f"lexis-kelime-kartlari-{learning}-{native}-{kind}-{first}-{last}-{body.template}.pdf"
    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
