"""Kelime Kartı Oluştur — basılabilir kelime kartı PDF uçları (Aralık 2026).

İki kaynak:
- system : general_word_pool (öğrenilen dil -> ana dil), seviye başına ~600 kelime
- own    : kullanıcının kendi kelime listesi (words), karışık seviye

Uçlar:
- GET  /word-cards/options -> diller, seviye bazlı sistem kelime sayıları,
                              kendi listesindeki kelime sayıları
- GET  /word-cards/sample  -> önizleme için ilk birkaç kart (gerçek kelimeler)
- POST /word-cards/pdf     -> basıma hazır PDF (application/pdf)

PDF yerleşimi ve şablonlar: app/services/word_card_pdf_service.py
"""

from __future__ import annotations

import re
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import Response
from pydantic import BaseModel, Field

from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services.word_card_pdf_service import (
    CEFR_RANGE,
    LEVELS,
    TEMPLATES,
    CardData,
    build_word_cards_pdf,
    label,
)

router = APIRouter()

MAX_CARDS_PER_PDF = 600
_PAGE = 1000  # PostgREST varsayılan satır üst sınırı

Source = Literal["system", "own"]
LevelSel = Literal["beginner", "intermediate", "advanced", "all"]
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


def _system_query(learning: str, native: str, level: str):
    return (
        supabase_admin.table("general_word_pool")
        .select("id,word,meaning,example,difficulty_level,part_of_speech")
        .eq("source_lang", learning)
        .eq("target_lang", native)
        .eq("difficulty_level", level)
        .eq("is_active", True)
        .order("created_at")
        .order("id")
    )


def _fetch_all(query_factory) -> list[dict]:
    rows: list[dict] = []
    offset = 0
    while True:
        batch = query_factory().range(offset, offset + _PAGE - 1).execute().data or []
        rows.extend(batch)
        if len(batch) < _PAGE:
            return rows
        offset += _PAGE


def _system_cards(learning: str, native: str, level: str, start: int, count: int) -> list[CardData]:
    levels = list(LEVELS) if level == "all" else [level]
    rows: list[dict] = []
    if len(levels) == 1:
        rows = (
            _system_query(learning, native, level)
            .range(start - 1, start - 1 + count - 1)
            .execute()
            .data
            or []
        )
    else:
        # "Tüm seviyeler": başlangıç -> orta -> ileri sırasıyla tek deste
        for lv in levels:
            rows.extend(_fetch_all(lambda lv=lv: _system_query(learning, native, lv)))
        rows = rows[start - 1:start - 1 + count]
    return [
        CardData(
            word=_clean(r.get("word")),
            meaning=_clean(r.get("meaning")),
            example=_clean(r.get("example")),
            word_type=_clean(r.get("part_of_speech")),
            level=r.get("difficulty_level") or "beginner",
            number=start + i,
        )
        for i, r in enumerate(rows)
    ]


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
                .select("word,difficulty_level,part_of_speech")
                .eq("source_lang", learning)
                .eq("is_active", True)
                .in_("word", chunk)
                .execute()
                .data
                or []
            )
        except Exception:
            continue
        for r in rows:
            key = (r.get("word") or "").strip().lower()
            cur = info.setdefault(key, {})
            if r.get("difficulty_level") and not cur.get("level"):
                cur["level"] = r["difficulty_level"]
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
                level=lvl or "own",
                cefr=CEFR_RANGE.get(lvl or "", ""),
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
    level: str
    cefr: str = ""


class WordCardOptions(BaseModel):
    learning_lang: str
    native_lang: str
    learning_lang_name: str
    native_lang_name: str
    system_counts: dict[str, int]
    own_counts: dict[str, int]
    templates: list[str]
    max_cards: int
    card_labels: dict[str, str]
    cefr: dict[str, str]


class WordCardSampleResponse(BaseModel):
    cards: list[WordCardSample]


class WordCardPdfRequest(BaseModel):
    source: Source = "system"
    level: LevelSel = "beginner"
    status: OwnStatus = "all"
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
        system_counts[lv] = _count(
            supabase_admin.table("general_word_pool")
            .select("id", count="exact")
            .eq("source_lang", learning)
            .eq("target_lang", native)
            .eq("difficulty_level", lv)
            .eq("is_active", True)
            .limit(1)
        )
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
        for k in ("beginner", "intermediate", "advanced", "own", "meaning", "example", "note")
    }

    return WordCardOptions(
        learning_lang=learning,
        native_lang=native,
        learning_lang_name=names.get(learning, learning.upper()),
        native_lang_name=names.get(native, native.upper()),
        system_counts=system_counts,
        own_counts=own_counts,
        templates=list(TEMPLATES),
        max_cards=MAX_CARDS_PER_PDF,
        card_labels=card_labels,
        cefr=dict(CEFR_RANGE),
    )


@router.get("/sample", response_model=WordCardSampleResponse)
async def get_word_card_sample(
    source: Source = "system",
    level: LevelSel = "beginner",
    status: OwnStatus = "all",
    current_user=Depends(get_current_user),
):
    learning, native = _user_langs(current_user.id)
    if source == "own":
        cards = _own_cards(current_user.id, learning, status, 1, 3)
    else:
        cards = _system_cards(learning, native, "beginner" if level == "all" else level, 1, 3)
    return WordCardSampleResponse(
        cards=[
            WordCardSample(word=c.word, meaning=c.meaning, example=c.example, word_type=c.word_type, level=c.level,
                           cefr=c.cefr or CEFR_RANGE.get(c.level, ""))
            for c in cards
        ]
    )


@router.post("/pdf")
async def create_word_cards_pdf(body: WordCardPdfRequest, current_user=Depends(get_current_user)):
    learning, native = _user_langs(current_user.id)

    if body.source == "own":
        cards = _own_cards(current_user.id, learning, body.status, body.start, body.count)
    else:
        cards = _system_cards(learning, native, body.level, body.start, body.count)

    if not cards:
        raise HTTPException(status_code=404, detail="Seçilen aralıkta kelime bulunamadı.")

    names = _lang_names()
    pair = f"{names.get(learning, learning.upper())} → {names.get(native, native.upper())}"
    part = label(native, "own") if body.source == "own" else (
        " / ".join(label(native, lv) for lv in LEVELS) if body.level == "all" else label(native, body.level)
    )
    first, last = cards[0].number, cards[-1].number
    deck_title = f"{pair} · {part} · {first}–{last}"

    pdf = await run_in_threadpool(
        build_word_cards_pdf, cards, body.template, native, deck_title, body.include_guide
    )
    kind = "listem" if body.source == "own" else body.level
    filename = f"lexis-kelime-kartlari-{learning}-{native}-{kind}-{first}-{last}-{body.template}.pdf"
    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
