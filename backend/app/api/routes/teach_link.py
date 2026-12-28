"""
backend/app/api/routes/teach_link.py

Lexis Teach — dış sistem bağlantısı (ilk kullanan: Ders Takip, derstakipsistemi.com.tr).

Öğretmen panelinden sınıf için bir "bağlantı anahtarı" üretilir; diğer sistem bu
anahtarla yalnız O SINIFA ödev gönderir ve sonuç okur. Dış sistemden öğrenci adı
ya da kişisel veri alınmaz; sonuçlar Lexis kullanıcı adı ile döner.

  GET/POST/DELETE /classes/{id}/integration-key   (öğretmen oturumu)
  GET  /link/class                                (X-Teach-Key)
  GET  /link/assignments                          (X-Teach-Key)
  POST /link/assignments                          (X-Teach-Key)
"""

import hashlib
import secrets
from datetime import UTC, datetime
from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, Depends, Header, HTTPException
from pydantic import BaseModel, Field

from app.api.routes import teach
from app.core.auth import get_current_user
from app.core.database import supabase_admin

router = APIRouter()

KEY_PREFIX = "lxt_"
MAX_WORDS = 200
MAX_LINK_ASSIGNMENTS = 30


class LinkWord(BaseModel):
    term: str = Field(min_length=1, max_length=120)
    meaning: str = Field(min_length=1, max_length=200)


class LinkAssignment(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    instructions: str | None = Field(default=None, max_length=2000)
    due_at: datetime | None = None
    words: list[LinkWord] = Field(default_factory=list, max_length=MAX_WORDS)


def _hash(key: str) -> str:
    return hashlib.sha256(key.encode()).hexdigest()


def _linked_class(x_teach_key: str | None = Header(default=None, alias="X-Teach-Key")) -> dict:
    """Anahtar -> sınıf. Anahtarı üreten kişi sınıfı artık yönetemiyorsa anahtar da geçersizdir."""
    row = (
        teach._one("teach_integration_keys", "key_hash", _hash(x_teach_key))
        if x_teach_key and x_teach_key.startswith(KEY_PREFIX)
        else None
    )
    cls = teach._one("teach_classes", "id", row["class_id"]) if row else None
    if not cls or cls["archived"] or not teach._can_manage(cls, row["created_by"], teach._staff_memberships(row["created_by"])):
        raise HTTPException(status_code=401, detail="Bağlantı anahtarı geçersiz.")
    supabase_admin.table("teach_integration_keys").update(
        {"last_used_at": datetime.now(UTC).isoformat()}
    ).eq("class_id", cls["id"]).execute()
    return {**cls, "linked_by": row["created_by"]}


# ---------- öğretmen: anahtar yönetimi ----------
@router.get("/classes/{class_id}/integration-key")
async def key_status(class_id: UUID, current_user=Depends(get_current_user)):
    cls = teach._managed_class(str(class_id), current_user.id)
    row = teach._one("teach_integration_keys", "class_id", cls["id"])
    return {"linked": bool(row), "created_at": row and row["created_at"], "last_used_at": row and row["last_used_at"]}


@router.post("/classes/{class_id}/integration-key", status_code=201)
async def create_key(class_id: UUID, current_user=Depends(get_current_user)):
    """Yeni anahtar üretir (eskisi geçersiz olur). Anahtar yalnız bu yanıtta görünür."""
    cls = teach._writable_class(str(class_id), current_user.id)
    key = KEY_PREFIX + secrets.token_urlsafe(32)
    supabase_admin.table("teach_integration_keys").upsert(
        {
            "class_id": cls["id"],
            "key_hash": _hash(key),
            "created_by": current_user.id,
            "created_at": datetime.now(UTC).isoformat(),
            "last_used_at": None,
        },
        on_conflict="class_id",
    ).execute()
    return {"key": key}


@router.delete("/classes/{class_id}/integration-key", status_code=204)
async def delete_key(class_id: UUID, current_user=Depends(get_current_user)):
    cls = teach._managed_class(str(class_id), current_user.id)
    supabase_admin.table("teach_integration_keys").delete().eq("class_id", cls["id"]).execute()


# ---------- dış sistem ----------
@router.get("/link/class")
async def linked_class_info(cls: dict = Depends(_linked_class)):
    invite = teach._active_invite(cls["id"])
    return {
        "class_name": cls["name"],
        "target_language": cls["target_language"],
        "student_count": len(teach._student_ids(cls["id"])),
        "invite_code": invite and invite["code"],
    }


@router.get("/link/assignments")
async def linked_assignments(cls: dict = Depends(_linked_class)):
    student_ids = teach._student_ids(cls["id"])
    names = teach._usernames(student_ids)
    rows = sorted(
        teach._in("teach_assignments", "*", "class_id", [cls["id"]]), key=lambda a: a["created_at"], reverse=True
    )[:MAX_LINK_ASSIGNMENTS]
    subs = {
        (s["assignment_id"], s["user_id"]): s
        for s in teach._in(
            "teach_submissions", "assignment_id,user_id,status,score,teacher_score,finished_at", "assignment_id",
            [a["id"] for a in rows],
        )
    }
    items = []
    for a in rows:
        students = []
        for uid in teach._target_ids(a, student_ids):
            sub = subs.get((a["id"], uid)) or {}
            done = sub.get("status") == "completed"
            students.append({"username": names.get(uid), "done": done, "score": teach._score(sub) if done else None})
        students.sort(key=lambda s: (s["username"] or "").lower())
        items.append({
            "id": a["id"], "title": a["title"], "due_at": a["due_at"], "created_at": a["created_at"],
            "completed": sum(s["done"] for s in students), "total": len(students), "students": students,
        })
    return {"items": items}


@router.post("/link/assignments", status_code=201)
async def linked_create(body: LinkAssignment, background: BackgroundTasks, cls: dict = Depends(_linked_class)):
    teach._require_active(cls["org_id"])
    title = body.title.strip()
    payload: dict = {}
    if body.words:
        payload = {
            "name": title,
            "source_lang": "tr",
            "target_lang": cls["target_language"],
            "items": [{"term": w.term.strip(), "meaning": w.meaning.strip(), "example": None, "word_type": None} for w in body.words],
        }
    row = supabase_admin.table("teach_assignments").insert({
        "class_id": cls["id"],
        "created_by": cls["linked_by"],
        "type": "word_set" if body.words else "lesson",
        "title": title,
        "instructions": body.instructions,
        "payload": payload,
        "due_at": body.due_at.isoformat() if body.due_at else None,
        "targeted": False,
    }).execute().data[0]
    if teach._prefs(cls["linked_by"])["tell_assignment"]:
        background.add_task(teach._tell, teach._student_ids(cls["id"]), cls["name"], f"📝 {title}")
    return {"id": row["id"]}
