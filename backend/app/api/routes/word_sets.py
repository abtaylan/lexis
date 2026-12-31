"""
backend/app/api/routes/word_sets.py

"Kelime Setlerim" (24 Aralık 2026) — Pekiştir > Kelime Setlerim.
Kullanıcı kendi kelimelerini setlere ayırır, setleri "Çalışma Planları" altında gruplar (ör. 1. Hafta, 2. Hafta),
yapıştırarak içe aktarır (Quizlet dışa aktarımı dahil), "Seti böl" ile uzun bir seti otomatik parçalar, kodla paylaşır.
Bir set tek bir dil çiftine bağlıdır; 13 arayüz/öğrenme dilinin hepsi desteklenir.

Premium sınırları: services/entitlements.py::SET_LIMITS (ücretsiz 3 set / 100 kart / 1 plan).
Tablolar: supabase/migrations/162_kelime_setlerim.sql (study_plans, word_sets, word_set_items, word_set_progress).

  GET    /                         setler + planlar + sınırlar + kullanım
  POST   /                         set oluştur
  GET    /plans                    (liste GET / içinde de gelir)
  POST   /plans, PATCH/DELETE /plans/{id}
  GET    /{id}                     set + kartlar + ilerleme
  PATCH  /{id}, DELETE /{id}
  POST   /{id}/items               toplu kart ekle (içe aktarma)
  PATCH/DELETE /items/{item_id}
  POST   /{id}/progress            çalışma sonucu {results:[{item_id,correct}]}
  POST   /{id}/split               seti N'er kartlık setlere böl + plan oluştur
  POST   /{id}/autofill            boş örnek/tür alanlarını kendi havuzumuzdan doldur
  POST   /{id}/to-words            seti "kelimelerim"e kopyala (mevcut oyunlar/tekrar için)
  POST/DELETE /{id}/share          paylaşım kodu üret/kapat (en az bronz)
  GET    /shared/{code}            paylaşılan set önizleme
  POST   /shared/{code}/join       paylaşılan seti kendi hesabına kopyala (ücretsiz)
"""

import secrets
from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator

from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.services import entitlements as ent

router = APIRouter()

CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # karışan karakterler (0/O, 1/I) yok
MAX_IMPORT = 500
KNOWN_BOX = 3  # box >= 3 => "biliyorum"


# ---------- yardımcılar ----------
def _all(build) -> list[dict]:
    """Supabase 1000 satır sınırı için sayfalayarak okur. build(lo, hi) -> query."""
    out: list[dict] = []
    lo = 0
    while True:
        rows = build(lo, lo + 999).execute().data or []
        out.extend(rows)
        if len(rows) < 1000:
            return out
        lo += 1000


def _progress_for(uid: str, ids: list[str]) -> dict[str, dict]:
    """Kullanıcının verilen kartlardaki ilerlemesi (URL uzamasın diye 100'lük parçalar)."""
    out: dict[str, dict] = {}
    for i in range(0, len(ids), 100):
        rows = supabase_admin.table("word_set_progress").select("item_id,box,correct,wrong").eq("user_id", uid).in_("item_id", ids[i:i + 100]).execute().data or []
        for r in rows:
            out[r["item_id"]] = r
    return out


def _check_lang(code: str) -> None:
    r = supabase_admin.table("languages").select("code").eq("code", code).execute().data
    if not r:
        raise HTTPException(status_code=400, detail="Geçersiz dil kodu")


def _own_set(user_id: str, set_id: str) -> dict:
    r = supabase_admin.table("word_sets").select("*").eq("id", set_id).eq("user_id", user_id).execute().data
    if not r:
        raise HTTPException(status_code=404, detail="Set bulunamadı")
    return r[0]


def _own_plan(user_id: str, plan_id: str) -> dict:
    r = supabase_admin.table("study_plans").select("*").eq("id", plan_id).eq("user_id", user_id).execute().data
    if not r:
        raise HTTPException(status_code=404, detail="Plan bulunamadı")
    return r[0]


def _count(table: str, user_id: str) -> int:
    r = supabase_admin.table(table).select("id", count="exact").eq("user_id", user_id).execute()
    return r.count or 0


def _usage(user_id: str) -> dict:
    lim = ent.set_limits(user_id)
    return {
        "tier": lim["tier"],
        "limits": {"sets": lim["sets"], "cards": lim["cards"], "plans": lim["plans"]},
        "used": {
            "sets": _count("word_sets", user_id),
            "cards": _count("word_set_items", user_id),
            "plans": _count("study_plans", user_id),
        },
        "can_share": ent.TIER_RANK[lim["tier"]] >= ent.TIER_RANK[ent.SET_SHARE_MIN_TIER],
    }


def _item_rows(user_id: str, set_id: str, items: list["ItemIn"], start_pos: int) -> list[dict]:
    return [
        {
            "set_id": set_id, "user_id": user_id, "term": it.term, "meaning": it.meaning,
            "example": it.example, "word_type": it.word_type, "position": start_pos + i,
        }
        for i, it in enumerate(items)
    ]


def _insert_items(rows: list[dict]) -> int:
    n = 0
    for i in range(0, len(rows), 200):
        chunk = rows[i:i + 200]
        supabase_admin.table("word_set_items").insert(chunk).execute()
        n += len(chunk)
    return n


def _new_code() -> str:
    for _ in range(10):
        code = "".join(secrets.choice(CODE_ALPHABET) for _ in range(8))
        if not supabase_admin.table("word_sets").select("id").eq("share_code", code).execute().data:
            return code
    raise HTTPException(status_code=500, detail="Kod üretilemedi")


# ---------- şemalar ----------
class ItemIn(BaseModel):
    term: str = Field(min_length=1, max_length=200)
    meaning: str = Field(min_length=1, max_length=1000)
    example: str | None = Field(default=None, max_length=500)
    word_type: str | None = Field(default=None, max_length=30)

    @field_validator("term", "meaning")
    @classmethod
    def _strip(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("boş olamaz")
        return v

    @field_validator("example", "word_type")
    @classmethod
    def _opt(cls, v: str | None) -> str | None:
        v = (v or "").strip()
        return v or None


class SetCreate(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    source_lang: str = Field(min_length=2, max_length=10)
    target_lang: str = Field(min_length=2, max_length=10)
    plan_id: str | None = None
    items: list[ItemIn] = Field(default_factory=list, max_length=MAX_IMPORT)


class SetPatch(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=80)
    plan_id: str | None = None
    clear_plan: bool = False


class PlanIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)


class ItemsIn(BaseModel):
    items: list[ItemIn] = Field(min_length=1, max_length=MAX_IMPORT)


class ItemPatch(BaseModel):
    term: str | None = Field(default=None, min_length=1, max_length=200)
    meaning: str | None = Field(default=None, min_length=1, max_length=1000)
    example: str | None = Field(default=None, max_length=500)
    word_type: str | None = Field(default=None, max_length=30)


class Result(BaseModel):
    item_id: str
    correct: bool


class ProgressIn(BaseModel):
    results: list[Result] = Field(min_length=1, max_length=500)


class SplitIn(BaseModel):
    size: int = Field(ge=3, le=100)


# ---------- liste ----------
@router.get("")
async def list_sets(current_user=Depends(get_current_user)):
    uid = current_user.id
    sets = _all(lambda a, b: supabase_admin.table("word_sets").select("*").eq("user_id", uid).order("position").range(a, b))
    plans = _all(lambda a, b: supabase_admin.table("study_plans").select("*").eq("user_id", uid).order("position").range(a, b))
    items = _all(lambda a, b: supabase_admin.table("word_set_items").select("id,set_id").eq("user_id", uid).range(a, b))
    prog = _all(lambda a, b: supabase_admin.table("word_set_progress").select("item_id,box").eq("user_id", uid).range(a, b))
    box = {p["item_id"]: p["box"] for p in prog}
    total: dict[str, int] = {}
    known: dict[str, int] = {}
    for it in items:
        total[it["set_id"]] = total.get(it["set_id"], 0) + 1
        if box.get(it["id"], 0) >= KNOWN_BOX:
            known[it["set_id"]] = known.get(it["set_id"], 0) + 1
    out_sets = [
        {
            "id": s["id"], "name": s["name"], "source_lang": s["source_lang"], "target_lang": s["target_lang"],
            "plan_id": s["plan_id"], "share_code": s["share_code"],
            "count": total.get(s["id"], 0), "known": known.get(s["id"], 0),
        }
        for s in sets
    ]
    plan_info = []
    for p in plans:
        mine = [s for s in out_sets if s["plan_id"] == p["id"]]
        plan_info.append({
            "id": p["id"], "name": p["name"], "set_count": len(mine),
            "count": sum(s["count"] for s in mine), "known": sum(s["known"] for s in mine),
        })
    return {"sets": out_sets, "plans": plan_info, **_usage(uid)}


# ---------- planlar (sabit yollar /{id}'den önce) ----------
@router.post("/plans")
async def create_plan(body: PlanIn, current_user=Depends(get_current_user)):
    uid = current_user.id
    ent.require_set_room(uid, "plans", _count("study_plans", uid))
    r = supabase_admin.table("study_plans").insert({"user_id": uid, "name": body.name.strip(), "position": _count("study_plans", uid)}).execute()
    return r.data[0]


@router.patch("/plans/{plan_id}")
async def rename_plan(plan_id: str, body: PlanIn, current_user=Depends(get_current_user)):
    _own_plan(current_user.id, plan_id)
    r = supabase_admin.table("study_plans").update({"name": body.name.strip()}).eq("id", plan_id).execute()
    return r.data[0]


@router.delete("/plans/{plan_id}")
async def delete_plan(plan_id: str, current_user=Depends(get_current_user)):
    """Plan silinir; içindeki setler SİLİNMEZ (plan_id boşalır)."""
    _own_plan(current_user.id, plan_id)
    supabase_admin.table("study_plans").delete().eq("id", plan_id).execute()
    return {"ok": True}


# ---------- paylaşılan set (sabit yollar) ----------
@router.get("/shared/{code}")
async def shared_preview(code: str, current_user=Depends(get_current_user)):
    r = supabase_admin.table("word_sets").select("id,name,source_lang,target_lang").eq("share_code", code.strip().upper()).execute().data
    if not r:
        raise HTTPException(status_code=404, detail="Kod bulunamadı")
    s = r[0]
    items = _all(lambda a, b: supabase_admin.table("word_set_items").select("term,meaning").eq("set_id", s["id"]).order("position").range(a, b))
    return {"name": s["name"], "source_lang": s["source_lang"], "target_lang": s["target_lang"], "count": len(items), "sample": items[:5]}


@router.post("/shared/{code}/join")
async def shared_join(code: str, current_user=Depends(get_current_user)):
    uid = current_user.id
    r = supabase_admin.table("word_sets").select("*").eq("share_code", code.strip().upper()).execute().data
    if not r:
        raise HTTPException(status_code=404, detail="Kod bulunamadı")
    src = r[0]
    items = _all(lambda a, b: supabase_admin.table("word_set_items").select("term,meaning,example,word_type,position").eq("set_id", src["id"]).order("position").range(a, b))
    ent.require_set_room(uid, "sets", _count("word_sets", uid))
    ent.require_set_room(uid, "cards", _count("word_set_items", uid), len(items))
    new = supabase_admin.table("word_sets").insert({
        "user_id": uid, "name": src["name"], "source_lang": src["source_lang"], "target_lang": src["target_lang"],
        "position": _count("word_sets", uid), "copied_from": src["id"],
    }).execute().data[0]
    _insert_items([{**it, "set_id": new["id"], "user_id": uid} for it in items])
    return {"id": new["id"], "name": new["name"], "count": len(items)}


# ---------- set CRUD ----------
@router.post("")
async def create_set(body: SetCreate, current_user=Depends(get_current_user)):
    uid = current_user.id
    _check_lang(body.source_lang)
    _check_lang(body.target_lang)
    if body.plan_id:
        _own_plan(uid, body.plan_id)
    ent.require_set_room(uid, "sets", _count("word_sets", uid))
    if body.items:
        ent.require_set_room(uid, "cards", _count("word_set_items", uid), len(body.items))
    s = supabase_admin.table("word_sets").insert({
        "user_id": uid, "name": body.name.strip(), "source_lang": body.source_lang, "target_lang": body.target_lang,
        "plan_id": body.plan_id, "position": _count("word_sets", uid),
    }).execute().data[0]
    if body.items:
        _insert_items(_item_rows(uid, s["id"], body.items, 0))
    return {**s, "count": len(body.items)}


@router.get("/{set_id}")
async def get_set(set_id: str, current_user=Depends(get_current_user)):
    uid = current_user.id
    s = _own_set(uid, set_id)
    items = _all(lambda a, b: supabase_admin.table("word_set_items").select("id,term,meaning,example,word_type,position").eq("set_id", set_id).order("position").range(a, b))
    pm = _progress_for(uid, [i["id"] for i in items])
    for it in items:
        p = pm.get(it["id"])
        it["box"] = p["box"] if p else 0
        it["correct"] = p["correct"] if p else 0
        it["wrong"] = p["wrong"] if p else 0
    plan = None
    if s["plan_id"]:
        pr = supabase_admin.table("study_plans").select("id,name").eq("id", s["plan_id"]).execute().data
        plan = pr[0] if pr else None
    return {
        "id": s["id"], "name": s["name"], "source_lang": s["source_lang"], "target_lang": s["target_lang"],
        "plan": plan, "share_code": s["share_code"], "items": items,
        "known": sum(1 for i in items if i["box"] >= KNOWN_BOX),
    }


@router.patch("/{set_id}")
async def patch_set(set_id: str, body: SetPatch, current_user=Depends(get_current_user)):
    uid = current_user.id
    _own_set(uid, set_id)
    upd: dict = {"updated_at": datetime.now(UTC).isoformat()}
    if body.name is not None:
        upd["name"] = body.name.strip()
    if body.clear_plan:
        upd["plan_id"] = None
    elif body.plan_id:
        _own_plan(uid, body.plan_id)
        upd["plan_id"] = body.plan_id
    r = supabase_admin.table("word_sets").update(upd).eq("id", set_id).execute()
    return r.data[0]


@router.delete("/{set_id}")
async def delete_set(set_id: str, current_user=Depends(get_current_user)):
    _own_set(current_user.id, set_id)
    supabase_admin.table("word_sets").delete().eq("id", set_id).execute()
    return {"ok": True}


# ---------- kartlar ----------
@router.post("/{set_id}/items")
async def add_items(set_id: str, body: ItemsIn, current_user=Depends(get_current_user)):
    uid = current_user.id
    _own_set(uid, set_id)
    ent.require_set_room(uid, "cards", _count("word_set_items", uid), len(body.items))
    last = supabase_admin.table("word_set_items").select("position").eq("set_id", set_id).order("position", desc=True).limit(1).execute().data
    start = (last[0]["position"] + 1) if last else 0
    n = _insert_items(_item_rows(uid, set_id, body.items, start))
    supabase_admin.table("word_sets").update({"updated_at": datetime.now(UTC).isoformat()}).eq("id", set_id).execute()
    return {"added": n}


@router.patch("/items/{item_id}")
async def patch_item(item_id: str, body: ItemPatch, current_user=Depends(get_current_user)):
    upd = {k: (v.strip() if isinstance(v, str) else v) for k, v in body.model_dump(exclude_unset=True).items()}
    for k in ("example", "word_type"):
        if k in upd and not upd[k]:
            upd[k] = None
    if not upd:
        raise HTTPException(status_code=400, detail="Değişiklik yok")
    r = supabase_admin.table("word_set_items").update(upd).eq("id", item_id).eq("user_id", current_user.id).execute().data
    if not r:
        raise HTTPException(status_code=404, detail="Kart bulunamadı")
    return r[0]


@router.delete("/items/{item_id}")
async def delete_item(item_id: str, current_user=Depends(get_current_user)):
    r = supabase_admin.table("word_set_items").delete().eq("id", item_id).eq("user_id", current_user.id).execute().data
    if not r:
        raise HTTPException(status_code=404, detail="Kart bulunamadı")
    return {"ok": True}


# ---------- çalışma ilerlemesi ----------
@router.post("/{set_id}/progress")
async def save_progress(set_id: str, body: ProgressIn, current_user=Depends(get_current_user)):
    uid = current_user.id
    _own_set(uid, set_id)
    ids = list({r.item_id for r in body.results})
    own = {r["id"] for r in _all(lambda a, b: supabase_admin.table("word_set_items").select("id").eq("set_id", set_id).range(a, b))}
    valid = [i for i in ids if i in own]
    cur = _progress_for(uid, valid)
    now = datetime.now(UTC).isoformat()
    rows: dict[str, dict] = {}
    for r in body.results:
        if r.item_id not in own:
            continue
        p = rows.get(r.item_id) or {**(cur.get(r.item_id) or {"box": 0, "correct": 0, "wrong": 0}), "user_id": uid, "item_id": r.item_id}
        if r.correct:
            p["box"] = min(5, p["box"] + 1)
            p["correct"] += 1
        else:
            p["box"] = 0
            p["wrong"] += 1
        p["last_seen"] = now
        rows[r.item_id] = p
    if rows:
        supabase_admin.table("word_set_progress").upsert(list(rows.values())).execute()
    return {"saved": len(rows)}


# ---------- seti böl ----------
@router.post("/{set_id}/split")
async def split_set(set_id: str, body: SplitIn, current_user=Depends(get_current_user)):
    """Seti N'er kartlık setlere böler; hepsini yeni bir Çalışma Planı altında toplar. Kartlar KOPYALANMAZ, taşınır."""
    uid = current_user.id
    s = _own_set(uid, set_id)
    items = _all(lambda a, b: supabase_admin.table("word_set_items").select("id").eq("set_id", set_id).order("position").range(a, b))
    if len(items) <= body.size:
        raise HTTPException(status_code=400, detail="Set zaten bu boyuttan küçük")
    chunks = [items[i:i + body.size] for i in range(0, len(items), body.size)]
    ent.require_set_room(uid, "plans", _count("study_plans", uid))
    # orijinal set silineceği için net artış = parça sayısı - 1
    ent.require_set_room(uid, "sets", _count("word_sets", uid) - 1, len(chunks))
    plan = supabase_admin.table("study_plans").insert({"user_id": uid, "name": s["name"], "position": _count("study_plans", uid)}).execute().data[0]
    base = _count("word_sets", uid)
    created = []
    for n, ch in enumerate(chunks, start=1):
        ns = supabase_admin.table("word_sets").insert({
            "user_id": uid, "plan_id": plan["id"], "name": f'{s["name"]} {n}'[:80],
            "source_lang": s["source_lang"], "target_lang": s["target_lang"], "position": base + n,
        }).execute().data[0]
        ids = [c["id"] for c in ch]
        for i in range(0, len(ids), 100):
            supabase_admin.table("word_set_items").update({"set_id": ns["id"]}).in_("id", ids[i:i + 100]).execute()
        created.append({"id": ns["id"], "name": ns["name"], "count": len(ch)})
    supabase_admin.table("word_sets").delete().eq("id", set_id).execute()
    return {"plan": {"id": plan["id"], "name": plan["name"]}, "sets": created}


# ---------- mevcut oyunlara bağla ----------
@router.post("/{set_id}/to-words")
async def to_words(set_id: str, current_user=Depends(get_current_user)):
    """Set kartlarını 'kelimelerim'e (words) ekler: Kelime Oyunu, Adam Asmaca, Harf Çemberi, Kartlar, Test ve Pekiştir etkinlikleri set kelimeleriyle çalışır."""
    uid = current_user.id
    s = _own_set(uid, set_id)
    items = _all(lambda a, b: supabase_admin.table("word_set_items").select("term,meaning,example,word_type").eq("set_id", set_id).order("position").range(a, b))
    have = {w["word"].lower() for w in _all(lambda a, b: supabase_admin.table("words").select("word").eq("user_id", uid).eq("source_lang", s["source_lang"]).range(a, b))}
    rows, seen = [], set()
    for it in items:
        key = it["term"].lower()
        if key in have or key in seen:
            continue
        seen.add(key)
        row = {
            "user_id": uid, "word": it["term"][:200], "meaning": it["meaning"], "example": it["example"],
            "word_type": it["word_type"], "source_lang": s["source_lang"], "target_lang": s["target_lang"],
        }
        # words tablosunda meaning_tr/meaning_en kolonu yok (500 hatası veriyordu);
        # oyunlar meaning_native'i okuyor, anlam dili hedef dil olduğu için oraya da yaz.
        row["meaning_native"] = it["meaning"]
        rows.append(row)
    for i in range(0, len(rows), 200):
        supabase_admin.table("words").insert(rows[i:i + 200]).execute()
    return {"added": len(rows), "skipped": len(items) - len(rows)}


@router.post("/{set_id}/autofill")
async def autofill(set_id: str, current_user=Depends(get_current_user)):
    """Boş örnek cümle / kelime türünü kendi kelime havuzumuzdan (general_word_pool) doldurur. Üçüncü taraf servis yok."""
    uid = current_user.id
    s = _own_set(uid, set_id)
    items = _all(lambda a, b: supabase_admin.table("word_set_items").select("id,term,example,word_type").eq("set_id", set_id).order("position").range(a, b))
    todo = [it for it in items if not it["example"] or not it["word_type"]]
    pos_map = {"noun": "noun", "verb": "verb", "adjective": "adjective", "adverb": "adverb"}
    filled = 0
    for it in todo:
        term = it["term"].strip()
        rows = (
            supabase_admin.table("general_word_pool")
            .select("example,part_of_speech,target_lang")
            .eq("source_lang", s["source_lang"]).ilike("word", term.replace("%", "").replace("_", r"\_"))
            .limit(10).execute().data or []
        )
        if not rows:
            continue
        rows.sort(key=lambda r: r["target_lang"] != s["target_lang"])
        patch: dict = {}
        if not it["example"]:
            ex = next((r["example"] for r in rows if r.get("example")), None)
            if ex:
                patch["example"] = ex[:500]
        if not it["word_type"]:
            pos = next((r["part_of_speech"] for r in rows if r.get("part_of_speech")), None)
            if pos:
                patch["word_type"] = pos_map.get(pos, "other")
        if patch:
            supabase_admin.table("word_set_items").update(patch).eq("id", it["id"]).execute()
            filled += 1
    return {"filled": filled, "checked": len(todo)}


# ---------- paylaşım ----------
@router.post("/{set_id}/share")
async def share_set(set_id: str, current_user=Depends(get_current_user)):
    uid = current_user.id
    s = _own_set(uid, set_id)
    ent.require_set_share(uid)
    code = s["share_code"] or _new_code()
    if not s["share_code"]:
        supabase_admin.table("word_sets").update({"share_code": code}).eq("id", set_id).execute()
    return {"share_code": code}


@router.delete("/{set_id}/share")
async def unshare_set(set_id: str, current_user=Depends(get_current_user)):
    _own_set(current_user.id, set_id)
    supabase_admin.table("word_sets").update({"share_code": None}).eq("id", set_id).execute()
    return {"ok": True}
