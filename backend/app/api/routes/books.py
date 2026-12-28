"""
backend/app/api/routes/books.py

Dijital Kitap (Lexo & Lexa ve Kutsal Yolculuk) icin mobil uygulamanin okuma
uc noktalari (4 Aralik 2026). Web ayni tablolari (cartoon_books /
cartoon_book_chapters) dogrudan Supabase'ten (RLS: yalniz yayinlananlar)
okuyor; mobilde Supabase istemcisi olmadigi icin ayni veri burada servis
ediliyor. Yalniz yayinlanmis kitap/bolumler doner.

  GET /books                              -> kitaplar + bolum indeksi + ses taban adresi
  GET /books/{book_id}/chapters           -> bolum listesi (hafif)
  GET /books/{book_id}/chapters/{episode} -> tek bolum (metin, kelimeler, quiz, zaman cizelgesi)
  GET /books/{book_id}/chapters/{episode}/translations/{lang} -> EN/TR disi dil (yoksa translation=null)
"""

from fastapi import APIRouter, Depends, HTTPException

from app.core.auth import get_current_user
from app.core.config import settings
from app.core.database import supabase_admin

router = APIRouter()

BOOK_COLS = "id,series,story_no,season,title,title_tr,level,cover_url"
CHAPTER_LIST_COLS = "id,episode,title,title_tr,level,audio_duration_ms,audio_duration_ms_tr,audio_path_tr"
CHAPTER_FULL_COLS = (
    "id,episode,title,title_tr,level,audio_duration_ms,audio_path,words,paragraphs,quiz,timeline,"
    "paragraphs_tr,words_tr,quiz_tr,timeline_tr,audio_path_tr,audio_duration_ms_tr"
)


def _audio_base() -> str:
    return f"{settings.SUPABASE_URL.rstrip('/')}/storage/v1/object/public/book-audio/"


def _published_book(book_id: str) -> dict:
    res = (
        supabase_admin.table("cartoon_books")
        .select(BOOK_COLS)
        .eq("id", book_id)
        .eq("is_published", True)
        .limit(1)
        .execute()
    )
    if not res.data:
        raise HTTPException(status_code=404, detail="Kitap bulunamadı.")
    return res.data[0]


@router.get("")
async def list_books(user=Depends(get_current_user)):
    books = (
        supabase_admin.table("cartoon_books")
        .select(BOOK_COLS)
        .eq("is_published", True)
        .order("season")
        .execute()
        .data
        or []
    )
    ids = [b["id"] for b in books]
    chapters: list[dict] = []
    if ids:
        # Supabase tek istekte en fazla 1000 satır döndürür; sayfa sayfa okunur.
        for start in range(0, 100_000, 1000):
            page = (
                supabase_admin.table("cartoon_book_chapters")
                .select("book_id,episode,title")
                .in_("book_id", ids)
                .eq("is_published", True)
                .order("episode")
                .order("id")
                .range(start, start + 999)
                .execute()
                .data
                or []
            )
            chapters.extend(page)
            if len(page) < 1000:
                break
    return {"books": books, "chapters": chapters, "audio_base": _audio_base()}


@router.get("/{book_id}/chapters")
async def list_chapters(book_id: str, user=Depends(get_current_user)):
    book = _published_book(book_id)
    chapters = (
        supabase_admin.table("cartoon_book_chapters")
        .select(CHAPTER_LIST_COLS)
        .eq("book_id", book_id)
        .eq("is_published", True)
        .order("episode")
        .execute()
        .data
        or []
    )
    return {"book": book, "chapters": chapters}


@router.get("/{book_id}/chapters/{episode}")
async def get_chapter(book_id: str, episode: int, user=Depends(get_current_user)):
    book = _published_book(book_id)
    res = (
        supabase_admin.table("cartoon_book_chapters")
        .select(CHAPTER_FULL_COLS)
        .eq("book_id", book_id)
        .eq("episode", episode)
        .eq("is_published", True)
        .limit(1)
        .execute()
    )
    if not res.data:
        raise HTTPException(status_code=404, detail="Bölüm bulunamadı.")
    return {"book": book, "chapter": res.data[0], "audio_base": _audio_base()}


@router.get("/{book_id}/chapters/{episode}/translations/{lang}")
async def get_chapter_translation(book_id: str, episode: int, lang: str, user=Depends(get_current_user)):
    _published_book(book_id)
    chapter = (
        supabase_admin.table("cartoon_book_chapters")
        .select("id")
        .eq("book_id", book_id)
        .eq("episode", episode)
        .eq("is_published", True)
        .limit(1)
        .execute()
    )
    if not chapter.data:
        raise HTTPException(status_code=404, detail="Bölüm bulunamadı.")
    res = (
        supabase_admin.table("cartoon_book_chapter_translations")
        .select("title,paragraphs,words,quiz,timeline,audio_path,audio_duration_ms")
        .eq("chapter_id", chapter.data[0]["id"])
        .eq("lang", lang)
        .eq("is_published", True)
        .limit(1)
        .execute()
    )
    return {"translation": res.data[0] if res.data else None}
