"""
backend/app/api/routes/harf.py

"Harf Çemberi" (15 Aralık 2026) — A'dan Z'ye harf çemberi (Pasapalabra tarzı). Tablolar: migration 151.

Kurallar (kullanıcı kararı):
- Her harf için o harfle başlayan bir kelime sorulur (ipucu: ana dildeki anlam). İlk tur A'dan başlar.
- Doğru = yeşil, yanlış = kırmızı (o harf biter), pass = turuncu (tur bitince pass'lerden devam).
- Toplam süre geri sayar; süre içinde yapılabildiği kadar. Tur tamamlanınca (pending kalmayınca) pass'lere dönülür.
- Kaynaklar: exam (sınav kelime kartları), pool (sistem havuzu), own (kullanıcının kelimeleri).
- Cevaplar yalnızca sunucuda tutulur; istemciye ancak harf çözülünce gönderilir. Süre kontrolü sunucuda.
- Latin alfabeli diller desteklenir; ar/ru/ja/ko/zh "yakında" (400).
XP: doğru başına 2, hatasız tam çember +15; günde en çok 5 tur XP verir.
"""

from __future__ import annotations

import logging
import random
import unicodedata
from datetime import UTC, datetime, timedelta
from typing import Literal
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel

from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services.xp_service import award_xp

logger = logging.getLogger(__name__)
router = APIRouter()

_TZ = ZoneInfo("Europe/Istanbul")
SECONDS_CHOICES = (180, 300, 480)
DEFAULT_SECONDS = 300
GRACE_SECONDS = 3
XP_PER_CORRECT = 2
XP_PERFECT_BONUS = 15
DAILY_REWARDED_RUNS = 5
MIN_WORD_LEN = 3

_LATIN = list("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
_TR = list("ABCÇDEFGHIİJKLMNOÖPRSŞTUÜVYZ")
ALPHABETS: dict[str, list[str]] = {
    "en": _LATIN, "de": _LATIN, "fr": _LATIN, "es": _LATIN, "it": _LATIN, "pt": _LATIN, "nl": _LATIN, "tr": _TR,
}
EXAM_CODES = {"yds", "yokdil", "ielts", "toefl", "goethe", "testdaf", "dele", "siele", "delf", "tcf", "cils", "celi", "dutch_nt2", "celpe"}


# ------------------------------------------------------------------ yardımcılar
def _strip(s: str) -> str:
    s = unicodedata.normalize("NFKD", s.strip().lower())
    return "".join(c for c in s if not unicodedata.combining(c)).replace("ı", "i")


def _norm_guess(s: str) -> str:
    t = _strip(s)
    for pre in ("to ", "the ", "a ", "an "):
        t = t.removeprefix(pre)
    return t.strip()


def _variants(word: str) -> set[str]:
    out = set()
    for part in word.replace(";", "/").replace(",", "/").split("/"):
        n = _norm_guess(part)
        if n:
            out.add(n)
    return out


def _is_correct(guess: str, word: str) -> bool:
    g = _norm_guess(guess)
    return bool(g) and g in _variants(word)


def _initial(word: str, alphabet: list[str]) -> str | None:
    w = word.strip()
    for pre in ("to ",):
        if w.lower().startswith(pre):
            w = w[len(pre):]
    if not w:
        return None
    c = w[0].upper()
    if c in alphabet:
        return c
    # aksan düşürülmüş eşleşme (É -> E); Türkçe'de İ/I ayrı harf, bu yüzden yalnız alfabede olmayan için
    base = _strip(c).upper()
    return base if base in alphabet else None


def _clean_word(word: str) -> str:
    w = word.strip()
    if w.lower().startswith("to "):
        w = w[3:].strip()
    return w


def _ok_word(word: str) -> bool:
    w = _clean_word(word)
    return len(w) >= MIN_WORD_LEN and " " not in w and "(" not in w and w.replace("-", "").replace("'", "").isalpha()


def _profile_langs(user_id: str) -> tuple[str, str]:
    row = (
        supabase_admin.table("profiles").select("learning_lang,native_lang").eq("id", user_id).limit(1).execute()
    ).data
    r = (row or [{}])[0]
    return r.get("learning_lang") or "en", r.get("native_lang") or "tr"


def _day_start_utc() -> datetime:
    return datetime.now(_TZ).replace(hour=0, minute=0, second=0, microsecond=0).astimezone(UTC)


# ------------------------------------------------------------------ kelime seçimi
def _fetch_candidates(source: str, exam: str | None, learning: str, native: str, user_id: str, letter: str) -> list[dict]:
    """Bir harf için aday kelimeler: [{src,id,word,meaning,definition,pos}]"""
    pat = f"{letter.lower()}%"
    out: list[dict] = []
    if source == "exam":
        q = (
            supabase_admin.table("exam_word_cards")
            .select("id,word,pos,definition,meanings")
            .eq("lang", learning)
            .eq("is_active", True)
            .ilike("word", pat)
            .limit(120)
        )
        if exam:
            q = q.contains("exams", [exam])
        for r in q.execute().data or []:
            meaning = (r.get("meanings") or {}).get(native) or (r.get("meanings") or {}).get("en") or ""
            if not meaning and not r.get("definition"):
                continue
            out.append({"src": "exam", "id": r["id"], "word": r["word"], "meaning": meaning,
                        "definition": r.get("definition") or "", "pos": r.get("pos") or ""})
    elif source == "pool":
        q = (
            supabase_admin.table("general_word_pool")
            .select("id,word,meaning,definition,part_of_speech")
            .eq("source_lang", learning)
            .eq("target_lang", native)
            .eq("is_active", True)
            .ilike("word", pat)
            .limit(120)
        )
        for r in q.execute().data or []:
            out.append({"src": "pool", "id": r["id"], "word": r["word"], "meaning": r.get("meaning") or "",
                        "definition": r.get("definition") or "", "pos": r.get("part_of_speech") or ""})
        if not out:  # to-önekli fiiller için ikinci deneme
            q2 = (
                supabase_admin.table("general_word_pool")
                .select("id,word,meaning,definition,part_of_speech")
                .eq("source_lang", learning).eq("target_lang", native).eq("is_active", True)
                .ilike("word", f"to {letter.lower()}%").limit(60)
            )
            for r in q2.execute().data or []:
                out.append({"src": "pool", "id": r["id"], "word": r["word"], "meaning": r.get("meaning") or "",
                            "definition": r.get("definition") or "", "pos": r.get("part_of_speech") or ""})
    else:  # own
        q = (
            supabase_admin.table("words")
            .select("id,word,meaning_native,meaning,word_type")
            .eq("user_id", user_id)
            .eq("source_lang", learning)
            .ilike("word", pat)
            .limit(80)
        )
        for r in q.execute().data or []:
            m = r.get("meaning_native") or r.get("meaning") or ""
            if m:
                out.append({"src": "own", "id": r["id"], "word": r["word"], "meaning": m,
                            "definition": "", "pos": r.get("word_type") or ""})
    return [c for c in out if _ok_word(c["word"]) and (c["meaning"] or c["definition"])]


def _exam_pool(exam: str | None, learning: str, native: str) -> list[dict]:
    """Sınav kartlarını sayfa sayfa (1000'lik) tek seferde çeker; harfe göre sonra gruplanır."""
    out: list[dict] = []
    start = 0
    while True:
        q = (
            supabase_admin.table("exam_word_cards")
            .select("id,word,pos,definition,meanings")
            .eq("lang", learning).eq("is_active", True)
            .order("id").range(start, start + 999)
        )
        if exam:
            q = q.contains("exams", [exam])
        rows = q.execute().data or []
        for r in rows:
            m = r.get("meanings") or {}
            meaning = m.get(native) or m.get("en") or ""
            if not meaning and not r.get("definition"):
                continue
            out.append({"src": "exam", "id": r["id"], "word": r["word"], "meaning": meaning,
                        "definition": r.get("definition") or "", "pos": r.get("pos") or ""})
        if len(rows) < 1000:
            break
        start += 1000
    return [c for c in out if _ok_word(c["word"])]


def _build_items(source: str, exam: str | None, learning: str, native: str, user_id: str) -> list[dict]:
    alphabet = ALPHABETS[learning]
    by_letter: dict[str, list[dict]] = {}
    if source == "exam":
        for c in _exam_pool(exam, learning, native):
            L = _initial(c["word"], alphabet)
            if L:
                by_letter.setdefault(L, []).append(c)
    else:
        # Aynı veritabanı istemcisi iş parçacıkları arasında paylaşılmasın: sırayla sorgula.
        for letter in alphabet:
            cands = [c for c in _fetch_candidates(source, exam, learning, native, user_id, letter)
                     if _initial(c["word"], alphabet) == letter]
            if cands:
                by_letter[letter] = cands
    items = []
    for letter in alphabet:
        cands = by_letter.get(letter)
        if not cands:
            continue
        c = random.choice(cands)
        items.append({"letter": letter, "src": c["src"], "id": c["id"], "word": _clean_word(c["word"]),
                      "meaning": c["meaning"], "definition": c["definition"], "pos": c["pos"], "status": "pending"})
    return items


# ------------------------------------------------------------------ durum
def _next_cursor(items: list[dict], cursor: int) -> int | None:
    n = len(items)
    for want in ("pending", "pass"):
        for step in range(1, n + 1):
            i = (cursor + step) % n
            if items[i]["status"] == want:
                return i
    return None


def _first_open(items: list[dict]) -> int | None:
    for i, it in enumerate(items):
        if it["status"] == "pending":
            return i
    for i, it in enumerate(items):
        if it["status"] == "pass":
            return i
    return None


def _public(run: dict) -> dict:
    items = run["items"]
    now = datetime.now(UTC)
    ends = datetime.fromisoformat(run["ends_at"])
    remaining = max(0, int((ends - now).total_seconds()))
    letters = []
    for it in items:
        row = {"letter": it["letter"], "status": it["status"]}
        if it["status"] in ("correct", "wrong"):
            row["word"] = it["word"]
        letters.append(row)
    current = None
    if run["status"] == "active" and remaining > 0 and 0 <= run["cursor"] < len(items):
        it = items[run["cursor"]]
        if it["status"] in ("pending", "pass"):
            current = {
                "index": run["cursor"], "letter": it["letter"], "meaning": it["meaning"],
                "definition": it["definition"], "pos": it["pos"], "length": len(it["word"]),
            }
    return {
        "id": run["id"], "status": run["status"], "source": run["source"], "exam": run.get("exam"),
        "learning_lang": run["learning_lang"], "total_seconds": run["total_seconds"], "remaining_seconds": remaining,
        "letters": letters, "current": current,
        "correct": run["correct"], "wrong": run["wrong"], "passed": sum(1 for i in items if i["status"] == "pass"),
        "xp": run.get("xp", 0),
    }


def _load(run_id: str, user_id: str) -> dict:
    res = supabase_admin.table("harf_runs").select("*").eq("id", run_id).eq("user_id", user_id).limit(1).execute().data
    if not res:
        raise HTTPException(404, "Tur bulunamadı.")
    return res[0]


def _save(run: dict, **fields) -> dict:
    supabase_admin.table("harf_runs").update(fields).eq("id", run["id"]).execute()
    run.update(fields)
    return run


async def _finish(run: dict, user_id: str) -> dict:
    if run["status"] == "finished":
        return run
    items = run["items"]
    elapsed = (datetime.now(UTC) - datetime.fromisoformat(run["started_at"])).total_seconds()
    xp = 0
    if run["correct"] > 0 and elapsed >= 20:
        done_today = (
            supabase_admin.table("harf_runs").select("id", count="exact")
            .eq("user_id", user_id).eq("status", "finished").gt("xp", 0)
            .gte("started_at", _day_start_utc().isoformat()).execute().count or 0
        )
        if done_today < DAILY_REWARDED_RUNS:
            xp = run["correct"] * XP_PER_CORRECT
            if items and all(i["status"] == "correct" for i in items):
                xp += XP_PERFECT_BONUS
    run = _save(run, status="finished", finished_at=datetime.now(UTC).isoformat(), xp=xp)
    if xp > 0:
        try:
            await award_xp(user_id=user_id, source_type="game_harf_cemberi", amount=xp, source_id=run["id"],
                           metadata={"correct": run["correct"], "wrong": run["wrong"], "letters": len(items)})
        except Exception:
            logger.exception("harf XP verilemedi")
    return run


# ------------------------------------------------------------------ uçlar
class StartBody(BaseModel):
    source: Literal["exam", "pool", "own"] = "exam"
    exam: str | None = None
    seconds: int = DEFAULT_SECONDS


class AnswerBody(BaseModel):
    guess: str


@router.get("/options")
async def options(current_user=Depends(get_current_user)):
    learning, native = await run_in_threadpool(_profile_langs, current_user.id)
    supported = learning in ALPHABETS

    def counts() -> dict:
        exams: dict[str, int] = {}
        total = 0
        if supported:
            start = 0
            while True:
                rows = (
                    supabase_admin.table("exam_word_cards").select("exams")
                    .eq("lang", learning).eq("is_active", True).order("id").range(start, start + 999).execute().data or []
                )
                total += len(rows)
                for r in rows:
                    for e in r.get("exams") or []:
                        exams[e] = exams.get(e, 0) + 1
                if len(rows) < 1000:
                    break
                start += 1000
        return {"total": total, "exams": exams}

    c = await run_in_threadpool(counts)
    return {"learning_lang": learning, "native_lang": native, "supported": supported,
            "letters": len(ALPHABETS.get(learning, [])), "seconds": list(SECONDS_CHOICES),
            "exam_cards": c["total"], "exams": c["exams"]}


@router.post("/start")
async def start(body: StartBody, current_user=Depends(get_current_user)):
    user_id = current_user.id
    learning, native = await run_in_threadpool(_profile_langs, user_id)
    if learning not in ALPHABETS:
        raise HTTPException(400, "Bu dil için Harf Çemberi yakında.")
    if body.seconds not in SECONDS_CHOICES:
        raise HTTPException(422, "Geçersiz süre.")
    exam = body.exam if body.exam in EXAM_CODES else None
    # eski aktif turları kapat (XP'siz)
    supabase_admin.table("harf_runs").update({"status": "finished", "finished_at": datetime.now(UTC).isoformat()}) \
        .eq("user_id", user_id).eq("status", "active").execute()
    items = await run_in_threadpool(_build_items, body.source, exam, learning, native, user_id)
    if len(items) < 8:
        raise HTTPException(409, "Bu kaynakta yeterli kelime yok. Başka bir kaynak seç.")
    now = datetime.now(UTC)
    row = {
        "user_id": user_id, "learning_lang": learning, "native_lang": native, "source": body.source, "exam": exam,
        "total_seconds": body.seconds, "started_at": now.isoformat(),
        "ends_at": (now + timedelta(seconds=body.seconds)).isoformat(), "items": items, "cursor": 0,
    }
    run = supabase_admin.table("harf_runs").insert(row).execute().data[0]
    return _public(run)


@router.get("/runs/{run_id}")
async def get_run(run_id: str, current_user=Depends(get_current_user)):
    run = await run_in_threadpool(_load, run_id, current_user.id)
    if run["status"] == "active" and datetime.fromisoformat(run["ends_at"]) + timedelta(seconds=GRACE_SECONDS) < datetime.now(UTC):
        run = await _finish(run, current_user.id)
    return _public(run)


def _advance(run: dict) -> None:
    nxt = _next_cursor(run["items"], run["cursor"])
    if nxt is not None:
        run["cursor"] = nxt


@router.post("/runs/{run_id}/answer")
async def answer(run_id: str, body: AnswerBody, current_user=Depends(get_current_user)):
    user_id = current_user.id
    run = await run_in_threadpool(_load, run_id, user_id)
    if run["status"] != "active":
        return {"result": "finished", "state": _public(run)}
    if datetime.fromisoformat(run["ends_at"]) + timedelta(seconds=GRACE_SECONDS) < datetime.now(UTC):
        run = await _finish(run, user_id)
        return {"result": "timeout", "state": _public(run)}
    items = run["items"]
    cur = items[run["cursor"]]
    if cur["status"] not in ("pending", "pass"):
        raise HTTPException(409, "Geçersiz sıra.")
    ok = _is_correct(body.guess, cur["word"])
    cur["status"] = "correct" if ok else "wrong"
    correct = run["correct"] + (1 if ok else 0)
    wrong = run["wrong"] + (0 if ok else 1)
    run["items"], run["correct"], run["wrong"] = items, correct, wrong
    _advance(run)
    remaining_open = _first_open(items)
    _save(run, items=items, correct=correct, wrong=wrong, cursor=run["cursor"])
    if remaining_open is None:
        run = await _finish(run, user_id)
    return {"result": "correct" if ok else "wrong", "word": cur["word"], "state": _public(run)}


@router.post("/runs/{run_id}/pass")
async def pass_letter(run_id: str, current_user=Depends(get_current_user)):
    user_id = current_user.id
    run = await run_in_threadpool(_load, run_id, user_id)
    if run["status"] != "active":
        return {"state": _public(run)}
    if datetime.fromisoformat(run["ends_at"]) + timedelta(seconds=GRACE_SECONDS) < datetime.now(UTC):
        run = await _finish(run, user_id)
        return {"state": _public(run)}
    items = run["items"]
    items[run["cursor"]]["status"] = "pass"
    run["items"] = items
    _advance(run)
    _save(run, items=items, cursor=run["cursor"])
    return {"state": _public(run)}


class GotoBody(BaseModel):
    index: int


@router.post("/runs/{run_id}/goto")
async def goto_letter(run_id: str, body: GotoBody, current_user=Depends(get_current_user)):
    """Çemberdeki açık (bekleyen/pas) bir harfe doğrudan geç."""
    user_id = current_user.id
    run = await run_in_threadpool(_load, run_id, user_id)
    if run["status"] != "active":
        return {"state": _public(run)}
    items = run["items"]
    if 0 <= body.index < len(items) and items[body.index]["status"] in ("pending", "pass"):
        run["cursor"] = body.index
        _save(run, cursor=body.index)
    return {"state": _public(run)}


@router.post("/runs/{run_id}/finish")
async def finish(run_id: str, current_user=Depends(get_current_user)):
    run = await run_in_threadpool(_load, run_id, current_user.id)
    run = await _finish(run, current_user.id)
    reveal = [{"letter": i["letter"], "word": i["word"], "meaning": i["meaning"], "status": i["status"]} for i in run["items"]]
    return {"state": _public(run), "reveal": reveal}
