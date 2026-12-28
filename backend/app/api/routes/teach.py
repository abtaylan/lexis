"""
backend/app/api/routes/teach.py

Lexis Teach — kurum/öğretmen platformu (bkz. LEXIS_TEACH_KURUM_PLATFORMU_GOREV.md,
tablolar: supabase/migrations/175_teach.sql).

Yetki: Teach anlaşması olan kurumda (organizations.teach_enabled) owner/admin tüm
sınıfları, teacher yalnız kendi sınıflarını yönetir; öğrenci = 'member'. Anlaşma
süresi dolunca okuma sürer, yeni sınıf/kod/ödev/katılım durur. Hiçbir uç e-posta
döndürmez.

  GET    /me                                   öğretmen olduğum kurumlar + öğrencilik
  POST   /classes, GET /classes
  GET    /classes/{id}, PATCH /classes/{id}
  POST   /classes/{id}/invite                  yeni davet kodu (eskisi kapanır)
  DELETE /classes/{id}/students/{uid}
  GET    /join/{code}                          katılmadan önce önizleme
  POST   /join                                 {code, accept_share}
  POST   /assignments, GET /assignments?class_id=
  GET    /assignments/{id}/results, DELETE /assignments/{id}
  GET    /my/classes, DELETE /my/classes/{id}
  GET    /my/assignments, GET /my/assignments/{id}
  POST   /my/assignments/{id}/submit
  GET    /timetable?class_id=, PUT /timetable/{class_id}, GET /my/timetable
  GET/PUT/DELETE /study-plans/{class_id}, GET /my/study-plans
  GET    /reports/class/{class_id}?days=
"""

import json
import secrets
from datetime import UTC, date, datetime, timedelta, timezone
from urllib.parse import quote
from uuid import UUID

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    Form,
    HTTPException,
    Query,
    UploadFile,
)

from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.schemas.teach import (
    AnnouncementCreate,
    AssignmentCreate,
    AttendanceSave,
    BadgeCreate,
    BankQuestionCreate,
    ClassCreate,
    ClassUpdate,
    ExitAnswer,
    ExitTicketCreate,
    GradeSave,
    GroupCreate,
    GroupMember,
    InviteCreate,
    JoinRequest,
    LessonPlanCreate,
    MotivationSave,
    NotifyPrefs,
    QuestionAnswer,
    QuestionCreate,
    QuizAdvance,
    QuizAnswer,
    QuizCreate,
    ReportNote,
    RubricCreate,
    StudyPlanSave,
    SubmissionCreate,
    TemplateCreate,
    TimetableSave,
)
from app.services.notify import notify_user
from app.services.teach_focus import weak_sections, weak_words

router = APIRouter()

STAFF_ROLES = {"owner", "admin", "teacher"}
MANAGE_ALL_ROLES = {"owner", "admin"}
CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # karışan karakterler (0/O, 1/I) yok
CODE_LENGTH = 8
MAX_PAYLOAD_BYTES = 20_000
MAX_SET_ITEMS = 500

# teach_join_class() SQL fonksiyonunun hata adları -> (HTTP kodu, mesaj)
JOIN_ERRORS = {
    "TEACH_CODE_INVALID": (404, "Davet kodu geçersiz."),
    "TEACH_CODE_EXPIRED": (410, "Davet kodunun süresi dolmuş."),
    "TEACH_CODE_FULL": (409, "Davet kodunun kullanım sınırı dolmuş."),
    "TEACH_OWN_CLASS": (400, "Kendi sınıfına öğrenci olarak katılamazsın."),
    "TEACH_NOT_ACTIVE": (403, "Bu kurumun Teach aboneliği etkin değil."),
}


# ---------- yardımcılar ----------
def _all(build) -> list[dict]:
    """Supabase 1000 satır sınırı için sayfalayarak okur. build() -> sorgu."""
    out: list[dict] = []
    lo = 0
    while True:
        rows = build().range(lo, lo + 999).execute().data or []
        out.extend(rows)
        if len(rows) < 1000:
            return out
        lo += 1000


def _in(table: str, columns: str, key: str, ids: list[str]) -> list[dict]:
    """in_() sorgusu — URL uzamasın diye 100'lük parçalar; boş listede sorgu yok."""
    out: list[dict] = []
    for i in range(0, len(ids), 100):
        chunk = ids[i:i + 100]
        out.extend(_all(lambda c=chunk: supabase_admin.table(table).select(columns).in_(key, c)))
    return out


def _one(table: str, key: str, value: str) -> dict | None:
    rows = supabase_admin.table(table).select("*").eq(key, value).execute().data
    return rows[0] if rows else None


def _usernames(user_ids: list[str]) -> dict[str, str | None]:
    return {p["id"]: p.get("username") for p in _in("profiles", "id,username", "id", user_ids)}


def _is_active(org: dict) -> bool:
    if not org.get("teach_enabled"):
        return False
    expires = org.get("expires_at")
    return not expires or datetime.fromisoformat(str(expires)) >= datetime.now(UTC)


def _require_active(org_id: str) -> None:
    org = _one("organizations", "id", org_id)
    if not org or not _is_active(org):
        raise HTTPException(status_code=403, detail="Bu kurumun Teach aboneliği etkin değil.")


def _staff_memberships(user_id: str) -> dict[str, str]:
    rows = (
        supabase_admin.table("organization_members")
        .select("org_id,role")
        .eq("user_id", user_id)
        .execute()
        .data
    ) or []
    return {r["org_id"]: r["role"] for r in rows if r["role"] in STAFF_ROLES}


def _can_manage(cls: dict, user_id: str, memberships: dict[str, str]) -> bool:
    role = memberships.get(cls["org_id"])
    return role in MANAGE_ALL_ROLES or (role == "teacher" and cls.get("owner_id") == user_id)


def _managed_class(class_id: str, user_id: str) -> dict:
    cls = _one("teach_classes", "id", class_id)
    if not cls or not _can_manage(cls, user_id, _staff_memberships(user_id)):
        raise HTTPException(status_code=404, detail="Sınıf bulunamadı.")
    return cls


def _managed_classes(user_id: str, include_archived: bool = False) -> list[dict]:
    memberships = _staff_memberships(user_id)
    rows = _in("teach_classes", "*", "org_id", list(memberships))
    return sorted(
        (c for c in rows if _can_manage(c, user_id, memberships) and (include_archived or not c["archived"])),
        key=lambda c: c["created_at"],
        reverse=True,
    )


def _student_ids(class_id: str) -> list[str]:
    rows = _all(lambda: supabase_admin.table("teach_class_members").select("user_id").eq("class_id", class_id))
    return [r["user_id"] for r in rows]


def _check_lang(code: str) -> None:
    if not supabase_admin.table("languages").select("code").eq("code", code).execute().data:
        raise HTTPException(status_code=400, detail="Geçersiz dil kodu.")


def _new_code() -> str:
    for _ in range(10):
        code = "".join(secrets.choice(CODE_ALPHABET) for _ in range(CODE_LENGTH))
        if not _one("teach_invites", "code", code):
            return code
    raise HTTPException(status_code=500, detail="Kod üretilemedi.")


def _invite_view(invite: dict) -> dict:
    return {
        "code": invite["code"],
        "path": f"/join/{invite['code']}",
        "expires_at": invite.get("expires_at"),
        "max_uses": invite.get("max_uses"),
        "uses": invite.get("uses", 0),
    }


def _active_invite(class_id: str) -> dict | None:
    rows = (
        supabase_admin.table("teach_invites")
        .select("*")
        .eq("class_id", class_id)
        .eq("active", True)
        .execute()
        .data
    ) or []
    return _invite_view(rows[0]) if rows else None


def _assignment_summary(a: dict) -> dict:
    return {k: a.get(k) for k in ("id", "class_id", "type", "title", "instructions", "due_at", "targeted", "created_at")}


def _score(sub: dict) -> int | None:
    """Öğretmen puan verdiyse o, vermediyse otomatik puan."""
    teacher = sub.get("teacher_score")
    return teacher if teacher is not None else sub.get("score")


def _target_ids(assignment: dict, student_ids: list[str]) -> list[str]:
    """Ödevin geçerli olduğu öğrenciler (sınıftan ayrılanlar sayılmaz)."""
    if not assignment["targeted"]:
        return student_ids
    rows = _all(
        lambda: supabase_admin.table("teach_assignment_targets")
        .select("user_id")
        .eq("assignment_id", assignment["id"])
    )
    chosen = {r["user_id"] for r in rows}
    return [s for s in student_ids if s in chosen]


def _is_late(due_at: str | None, finished_at: str | None) -> bool:
    if not due_at:
        return False
    finished = datetime.fromisoformat(finished_at) if finished_at else datetime.now(UTC)
    return finished > datetime.fromisoformat(due_at)


# ---------- genel ----------
@router.get("/me")
async def teach_me(current_user=Depends(get_current_user)):
    memberships = _staff_memberships(current_user.id)
    orgs = _in("organizations", "*", "id", list(memberships))
    enrolled = (
        supabase_admin.table("teach_class_members")
        .select("class_id")
        .eq("user_id", current_user.id)
        .limit(1)
        .execute()
        .data
    )
    return {
        "organizations": [
            {"id": o["id"], "name": o["name"], "role": memberships[o["id"]], "active": _is_active(o)}
            for o in orgs
            if o.get("teach_enabled")
        ],
        "is_student": bool(enrolled),
    }


# ---------- sınıflar ----------
@router.post("/classes", status_code=201)
async def create_class(body: ClassCreate, current_user=Depends(get_current_user)):
    org_id = str(body.org_id)
    if org_id not in _staff_memberships(current_user.id):
        raise HTTPException(status_code=403, detail="Bu kurumda sınıf açma yetkin yok.")
    _require_active(org_id)
    _check_lang(body.target_language)
    return supabase_admin.table("teach_classes").insert({
        "org_id": org_id,
        "owner_id": current_user.id,
        "name": body.name.strip(),
        "target_language": body.target_language,
        "level": body.level,
        "exam_type": body.exam_type,
    }).execute().data[0]


@router.get("/classes")
async def list_classes(include_archived: bool = False, current_user=Depends(get_current_user)):
    classes = _managed_classes(current_user.id, include_archived)
    members = _in("teach_class_members", "class_id,user_id", "class_id", [c["id"] for c in classes])
    counts: dict[str, int] = {}
    for m in members:
        counts[m["class_id"]] = counts.get(m["class_id"], 0) + 1
    teachers = _usernames(list({c["owner_id"] for c in classes if c.get("owner_id")}))
    return {
        "items": [
            {**c, "student_count": counts.get(c["id"], 0), "teacher_username": teachers.get(c.get("owner_id"))}
            for c in classes
        ]
    }


@router.get("/classes/{class_id}")
async def get_class(class_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    members = _all(
        lambda: supabase_admin.table("teach_class_members").select("user_id,joined_at").eq("class_id", cls["id"])
    )
    profiles = {
        p["id"]: p
        for p in _in("profiles", "id,username,total_xp,last_seen_at", "id", [m["user_id"] for m in members])
    }
    students = [
        {
            "user_id": m["user_id"],
            "joined_at": m["joined_at"],
            "username": profiles.get(m["user_id"], {}).get("username"),
            "total_xp": profiles.get(m["user_id"], {}).get("total_xp", 0),
            "last_seen_at": profiles.get(m["user_id"], {}).get("last_seen_at"),
        }
        for m in members
    ]
    students.sort(key=lambda s: (s["username"] or "").lower())
    return {**cls, "students": students, "invite": _active_invite(cls["id"])}


@router.patch("/classes/{class_id}")
async def update_class(class_id: UUID, body: ClassUpdate, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    updates = body.model_dump(exclude_unset=True)
    for key in ("name", "target_language", "archived"):  # NOT NULL kolonlar
        if updates.get(key) is None:
            updates.pop(key, None)
    if "name" in updates:
        updates["name"] = updates["name"].strip()
    if "target_language" in updates:
        _check_lang(updates["target_language"])
    if not updates:
        return cls
    return supabase_admin.table("teach_classes").update(updates).eq("id", cls["id"]).execute().data[0]


@router.post("/classes/{class_id}/invite", status_code=201)
async def create_invite(class_id: UUID, body: InviteCreate, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    _require_active(cls["org_id"])
    if cls["archived"]:
        raise HTTPException(status_code=400, detail="Arşivlenmiş sınıfa davet kodu üretilemez.")
    expires = (
        (datetime.now(UTC) + timedelta(days=body.expires_in_days)).isoformat()
        if body.expires_in_days else None
    )
    code = _new_code()
    supabase_admin.table("teach_invites").update({"active": False}).eq("class_id", cls["id"]).execute()
    invite = supabase_admin.table("teach_invites").insert(
        {"class_id": cls["id"], "code": code, "expires_at": expires, "max_uses": body.max_uses}
    ).execute().data[0]
    return _invite_view(invite)


@router.delete("/classes/{class_id}/students/{user_id}", status_code=204)
async def remove_student(class_id: UUID, user_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    supabase_admin.rpc("teach_leave_class", {"p_class": cls["id"], "p_user": str(user_id)}).execute()


# ---------- katılma ----------
@router.get("/join/{code}")
async def join_preview(code: str, current_user=Depends(get_current_user)):
    invite = _one("teach_invites", "code", code.strip().upper())
    cls = _one("teach_classes", "id", invite["class_id"]) if invite and invite["active"] else None
    if not cls or cls["archived"]:
        raise HTTPException(status_code=404, detail="Davet kodu geçersiz.")
    org = _one("organizations", "id", cls["org_id"]) or {}
    teacher = _usernames([cls["owner_id"]]) if cls.get("owner_id") else {}
    return {
        "class_name": cls["name"],
        "org_name": org.get("name"),
        "teacher_username": teacher.get(cls.get("owner_id")),
        "target_language": cls["target_language"],
        "already_joined": current_user.id in _student_ids(cls["id"]),
    }


@router.post("/join")
async def join_class(body: JoinRequest, current_user=Depends(get_current_user)):
    if not body.accept_share:
        raise HTTPException(
            status_code=400,
            detail="Katılmak için öğretmeninin kullanıcı adını ve ödev sonuçlarını görmesini onaylamalısın.",
        )
    try:
        class_id = supabase_admin.rpc(
            "teach_join_class", {"p_code": body.code, "p_user": current_user.id}
        ).execute().data
    except Exception as e:
        for name, (status_code, message) in JOIN_ERRORS.items():
            if name in str(e):
                raise HTTPException(status_code=status_code, detail=message) from e
        raise
    if body.guardian_consent:
        supabase_admin.table("teach_class_members").update(
            {"guardian_consent_at": datetime.now(UTC).isoformat()}
        ).eq("class_id", class_id).eq("user_id", current_user.id).execute()
    return {"class_id": class_id}


# ---------- ödevler (öğretmen) ----------
@router.post("/assignments", status_code=201)
async def create_assignment(
    body: AssignmentCreate, background: BackgroundTasks, current_user=Depends(get_current_user)
):
    cls = _managed_class(str(body.class_id), current_user.id)
    _require_active(cls["org_id"])
    if cls["archived"]:
        raise HTTPException(status_code=400, detail="Arşivlenmiş sınıfa ödev verilemez.")

    payload = body.payload
    if len(json.dumps(payload, ensure_ascii=False).encode()) > MAX_PAYLOAD_BYTES:
        raise HTTPException(status_code=400, detail="Ödev içeriği çok büyük.")

    if body.type == "word_set":
        # Öğrenci öğretmenin setini okuyamaz; kartlar ödeve kopyalanır.
        set_id = str(payload.get("set_id") or "")
        own = (
            supabase_admin.table("word_sets")
            .select("id,name,source_lang,target_lang")
            .eq("user_id", current_user.id)
            .execute()
            .data
        ) or []
        word_set = next((s for s in own if s["id"] == set_id), None)
        if not word_set:
            raise HTTPException(status_code=404, detail="Kelime seti bulunamadı.")
        items = (
            supabase_admin.table("word_set_items")
            .select("term,meaning,example,word_type")
            .eq("set_id", set_id)
            .order("position")
            .limit(MAX_SET_ITEMS)
            .execute()
            .data
        ) or []
        if not items:
            raise HTTPException(status_code=400, detail="Boş kelime seti ödev verilemez.")
        payload = {
            "set_id": set_id,
            "name": word_set["name"],
            "source_lang": word_set["source_lang"],
            "target_lang": word_set["target_lang"],
            "items": items,
        }

    targets: list[str] = []
    if body.user_ids is not None:
        targets = list(dict.fromkeys(str(u) for u in body.user_ids))
        if not targets or set(targets) - set(_student_ids(cls["id"])):
            raise HTTPException(status_code=400, detail="Seçilen öğrenciler bu sınıfta değil.")

    assignment = supabase_admin.table("teach_assignments").insert({
        "class_id": cls["id"],
        "created_by": current_user.id,
        "type": body.type,
        "title": body.title.strip(),
        "instructions": body.instructions,
        "payload": payload,
        "due_at": body.due_at.isoformat() if body.due_at else None,
        "targeted": body.user_ids is not None,
    }).execute().data[0]
    if targets:
        supabase_admin.table("teach_assignment_targets").insert(
            [{"assignment_id": assignment["id"], "user_id": u} for u in targets]
        ).execute()
    if _prefs(current_user.id)["tell_assignment"]:
        background.add_task(_tell, targets or _student_ids(cls["id"]), cls["name"], f"📝 {assignment['title']}")
    return _assignment_summary(assignment)


@router.get("/assignments")
async def list_assignments(class_id: UUID | None = None, current_user=Depends(get_current_user)):
    classes = (
        [_managed_class(str(class_id), current_user.id)]
        if class_id else _managed_classes(current_user.id)
    )
    names = {c["id"]: c["name"] for c in classes}
    rows = _in("teach_assignments", "*", "class_id", list(names))
    students = {cid: _student_ids(cid) for cid in {a["class_id"] for a in rows}}
    done = _in("teach_submissions", "assignment_id,user_id,status", "assignment_id", [a["id"] for a in rows])
    items = []
    for a in sorted(rows, key=lambda r: r["created_at"], reverse=True):
        targets = set(_target_ids(a, students[a["class_id"]]))
        completed = sum(
            1 for s in done
            if s["assignment_id"] == a["id"] and s["status"] == "completed" and s["user_id"] in targets
        )
        items.append({
            **_assignment_summary(a),
            "class_name": names[a["class_id"]],
            "target_count": len(targets),
            "completed_count": completed,
        })
    return {"items": items}


def _managed_assignment(assignment_id: str, user_id: str) -> dict:
    assignment = _one("teach_assignments", "id", assignment_id)
    if not assignment:
        raise HTTPException(status_code=404, detail="Ödev bulunamadı.")
    _managed_class(assignment["class_id"], user_id)
    return assignment


@router.get("/assignments/{assignment_id}/results")
async def assignment_results(assignment_id: UUID, current_user=Depends(get_current_user)):
    assignment = _managed_assignment(str(assignment_id), current_user.id)
    targets = _target_ids(assignment, _student_ids(assignment["class_id"]))
    names = _usernames(targets)
    subs = {
        s["user_id"]: s
        for s in _all(
            lambda: supabase_admin.table("teach_submissions").select("*").eq("assignment_id", assignment["id"])
        )
    }
    items = []
    for uid in targets:
        s = subs.get(uid) or {}
        items.append({
            "user_id": uid,
            "username": names.get(uid),
            "status": s.get("status", "pending"),
            "score": _score(s),
            "correct": s.get("correct"),
            "total": s.get("total"),
            "duration_sec": s.get("duration_sec"),
            "attempts": s.get("attempts", 0),
            "finished_at": s.get("finished_at"),
            "late": _is_late(assignment.get("due_at"), s.get("finished_at")),
        })
    items.sort(key=lambda r: (r["username"] or "").lower())
    return {"assignment": _assignment_summary(assignment), "items": items}


@router.delete("/assignments/{assignment_id}", status_code=204)
async def delete_assignment(assignment_id: UUID, current_user=Depends(get_current_user)):
    assignment = _managed_assignment(str(assignment_id), current_user.id)
    supabase_admin.table("teach_assignments").delete().eq("id", assignment["id"]).execute()


# ---------- öğrenci ----------
def _my_class_ids(user_id: str) -> list[str]:
    rows = _all(lambda: supabase_admin.table("teach_class_members").select("class_id").eq("user_id", user_id))
    return [r["class_id"] for r in rows]


@router.get("/my/classes")
async def my_classes(current_user=Depends(get_current_user)):
    classes = _in("teach_classes", "*", "id", _my_class_ids(current_user.id))
    orgs = {o["id"]: o["name"] for o in _in("organizations", "id,name", "id", list({c["org_id"] for c in classes}))}
    teachers = _usernames(list({c["owner_id"] for c in classes if c.get("owner_id")}))
    return {
        "items": [
            {
                "id": c["id"],
                "name": c["name"],
                "org_name": orgs.get(c["org_id"]),
                "teacher_username": teachers.get(c.get("owner_id")),
                "target_language": c["target_language"],
                "level": c["level"],
                "exam_type": c["exam_type"],
            }
            for c in classes
            if not c["archived"]
        ]
    }


@router.delete("/my/classes/{class_id}", status_code=204)
async def leave_class(class_id: UUID, current_user=Depends(get_current_user)):
    if str(class_id) not in _my_class_ids(current_user.id):
        raise HTTPException(status_code=404, detail="Sınıf bulunamadı.")
    supabase_admin.rpc("teach_leave_class", {"p_class": str(class_id), "p_user": current_user.id}).execute()


def _is_mine(assignment: dict, user_id: str) -> bool:
    return bool(_target_ids(assignment, [user_id]))


def _my_assignment(assignment_id: str, user_id: str) -> dict:
    assignment = _one("teach_assignments", "id", assignment_id)
    if not assignment or assignment["class_id"] not in _my_class_ids(user_id) or not _is_mine(assignment, user_id):
        raise HTTPException(status_code=404, detail="Ödev bulunamadı.")
    return assignment


def _my_submission(assignment_id: str, user_id: str) -> dict | None:
    rows = (
        supabase_admin.table("teach_submissions")
        .select("*")
        .eq("assignment_id", assignment_id)
        .eq("user_id", user_id)
        .execute()
        .data
    )
    return rows[0] if rows else None


def _my_view(assignment: dict, submission: dict | None) -> dict:
    s = submission or {}
    return {
        **_assignment_summary(assignment),
        "status": s.get("status", "pending"),
        "score": _score(s),
        "feedback": s.get("feedback"),
        "attempts": s.get("attempts", 0),
        "finished_at": s.get("finished_at"),
        "late": _is_late(assignment.get("due_at"), s.get("finished_at")),
    }


@router.get("/my/assignments")
async def my_assignments(current_user=Depends(get_current_user)):
    classes = {
        c["id"]: c["name"]
        for c in _in("teach_classes", "id,name,archived", "id", _my_class_ids(current_user.id))
        if not c["archived"]
    }
    rows = _in("teach_assignments", "*", "class_id", list(classes))
    subs = {
        s["assignment_id"]: s
        for s in _all(lambda: supabase_admin.table("teach_submissions").select("*").eq("user_id", current_user.id))
    }
    items = [
        {**_my_view(a, subs.get(a["id"])), "class_name": classes[a["class_id"]]}
        for a in sorted(rows, key=lambda r: r["created_at"], reverse=True)
        if _is_mine(a, current_user.id)
    ]
    return {"items": items}


@router.get("/my/assignments/{assignment_id}")
async def my_assignment_detail(assignment_id: UUID, current_user=Depends(get_current_user)):
    assignment = _my_assignment(str(assignment_id), current_user.id)
    view = _my_view(assignment, _my_submission(assignment["id"], current_user.id))
    return {**view, "payload": assignment["payload"]}


@router.post("/my/assignments/{assignment_id}/submit")
async def submit_assignment(
    assignment_id: UUID,
    body: SubmissionCreate,
    background: BackgroundTasks,
    current_user=Depends(get_current_user),
):
    assignment = _my_assignment(str(assignment_id), current_user.id)
    if body.correct > body.total:
        raise HTTPException(status_code=400, detail="Doğru sayısı toplamdan büyük olamaz.")
    if len(json.dumps(body.detail, ensure_ascii=False).encode()) > MAX_PAYLOAD_BYTES:
        raise HTTPException(status_code=400, detail="Sonuç ayrıntısı çok büyük.")
    score = round(body.correct * 100 / body.total) if body.total else None

    previous = _my_submission(assignment["id"], current_user.id)
    if (previous or {}).get("status") != "completed":
        cls = _one("teach_classes", "id", assignment["class_id"])
        if cls and cls.get("owner_id") and _prefs(cls["owner_id"])["on_submission"]:
            name = _usernames([current_user.id]).get(current_user.id) or "—"
            background.add_task(_tell, [cls["owner_id"]], cls["name"], f"✅ {name} · {assignment['title']}", False)
    # "Zorlanılan kelimeler" ilk denemeye bakar: sonraki denemeler onu ezmez.
    old_detail = (previous or {}).get("detail") or {}
    detail = dict(body.detail)
    first_wrong = old_detail.get("first_wrong") if previous else detail.get("wrong")
    if first_wrong is not None:
        detail["first_wrong"] = first_wrong
    # Tekrar denemede en iyi sonuç (ve onun bitiş zamanı) korunur.
    if previous and previous.get("score") is not None and (score is None or score <= previous["score"]):
        row = {**previous, "attempts": previous["attempts"] + 1}
    else:
        row = {
            **(previous or {}),
            "assignment_id": assignment["id"],
            "user_id": current_user.id,
            "status": "completed",
            "score": score,
            "correct": body.correct,
            "total": body.total,
            "duration_sec": body.duration_sec,
            "attempts": (previous["attempts"] if previous else 0) + 1,
            "detail": detail,
            "finished_at": datetime.now(UTC).isoformat(),
        }
    supabase_admin.table("teach_submissions").upsert(row, on_conflict="assignment_id,user_id").execute()
    return _my_view(assignment, row)


# ---------- ders programı ----------
def _hhmm(value: str) -> str:
    return str(value)[:5]


def _timetable(class_ids: list[str]) -> list[dict]:
    rows = _in("teach_timetable_entries", "*", "class_id", class_ids)
    for r in rows:
        r["start_time"], r["end_time"] = _hhmm(r["start_time"]), _hhmm(r["end_time"])
    return sorted(rows, key=lambda r: (r["weekday"], r["start_time"]))


def _my_active_classes(user_id: str) -> dict[str, str]:
    return {
        c["id"]: c["name"]
        for c in _in("teach_classes", "id,name,archived", "id", _my_class_ids(user_id))
        if not c["archived"]
    }


def _writable_class(class_id: str, user_id: str) -> dict:
    cls = _managed_class(class_id, user_id)
    _require_active(cls["org_id"])
    if cls["archived"]:
        raise HTTPException(status_code=400, detail="Arşivlenmiş sınıf değiştirilemez.")
    return cls


@router.get("/timetable")
async def get_timetable(class_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    return {"items": _timetable([cls["id"]])}


@router.put("/timetable/{class_id}")
async def save_timetable(class_id: UUID, body: TimetableSave, current_user=Depends(get_current_user)):
    cls = _writable_class(str(class_id), current_user.id)
    old = [r["id"] for r in _in("teach_timetable_entries", "id", "class_id", [cls["id"]])]
    # Önce yenisi yazılır, sonra eskisi silinir: ekleme hata verirse program kaybolmaz.
    if body.entries:
        supabase_admin.table("teach_timetable_entries").insert(
            [{**e.model_dump(), "class_id": cls["id"]} for e in body.entries]
        ).execute()
    for i in range(0, len(old), 100):
        supabase_admin.table("teach_timetable_entries").delete().in_("id", old[i:i + 100]).execute()
    return {"items": _timetable([cls["id"]])}


@router.get("/my/timetable")
async def my_timetable(current_user=Depends(get_current_user)):
    classes = _my_active_classes(current_user.id)
    return {"items": [{**r, "class_name": classes[r["class_id"]]} for r in _timetable(list(classes))]}


# ---------- sınıf çalışma programı ----------
@router.get("/study-plans/{class_id}")
async def get_study_plan(class_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    return {"plan": _one("teach_study_plans", "class_id", cls["id"])}


@router.put("/study-plans/{class_id}")
async def save_study_plan(class_id: UUID, body: StudyPlanSave, current_user=Depends(get_current_user)):
    cls = _writable_class(str(class_id), current_user.id)
    if body.exam_calendar_id:
        exam = _one("exam_calendar", "id", str(body.exam_calendar_id))
        if not exam:
            raise HTTPException(status_code=404, detail="Sınav bulunamadı.")
        name, exam_at = exam["name"], exam["exam_at"]
    else:
        name = (body.exam_name or "").strip()
        if not name or not body.exam_date:
            raise HTTPException(status_code=400, detail="Sınav adı ve tarihi gerekli.")
        exam_at = f"{body.exam_date.isoformat()}T09:00:00+03:00"
    exam_day = datetime.fromisoformat(exam_at).astimezone(timezone(timedelta(hours=3))).date()
    if body.start_date > exam_day:
        raise HTTPException(status_code=400, detail="Başlangıç tarihi sınav gününden sonra olamaz.")
    row = supabase_admin.table("teach_study_plans").upsert({
        "class_id": cls["id"],
        "exam_calendar_id": str(body.exam_calendar_id) if body.exam_calendar_id else None,
        "exam_name": name,
        "exam_at": exam_at,
        "start_date": body.start_date.isoformat(),
        "items": [i.model_dump() for i in body.items],
        "updated_at": datetime.now(UTC).isoformat(),
    }, on_conflict="class_id").execute().data[0]
    return {"plan": row}


@router.delete("/study-plans/{class_id}", status_code=204)
async def delete_study_plan(class_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    supabase_admin.table("teach_study_plans").delete().eq("class_id", cls["id"]).execute()


@router.get("/my/study-plans")
async def my_study_plans(current_user=Depends(get_current_user)):
    classes = _my_active_classes(current_user.id)
    rows = _in("teach_study_plans", "*", "class_id", list(classes))
    focus = _study_focus(current_user.id, [r["class_id"] for r in rows])
    return {
        "items": [
            {**r, "class_name": classes[r["class_id"]], "focus": focus.get(r["class_id"])}
            for r in sorted(rows, key=lambda r: r["exam_at"])
        ]
    }


def _study_focus(user_id: str, class_ids: list[str]) -> dict[str, dict]:
    """Sınıf başına öğrencinin zayıf kelimeleri + deneme bölümleri. Hata olursa program yine gösterilir."""
    if not class_ids:
        return {}
    try:
        assignments = _in("teach_assignments", "id,class_id", "class_id", class_ids)
        subs = (
            supabase_admin.table("teach_submissions")
            .select("assignment_id,detail,finished_at")
            .eq("user_id", user_id)
            .order("finished_at", desc=True)
            .limit(300)
            .execute()
            .data
        ) or []
        sessions = (
            supabase_admin.table("mock_sessions")
            .select("by_category")
            .eq("user_id", user_id)
            .eq("status", "finished")
            .order("started_at", desc=True)
            .limit(5)
            .execute()
            .data
        ) or []
        sections = weak_sections(sessions)
        out = {}
        for class_id in class_ids:
            ids = {a["id"] for a in assignments if a["class_id"] == class_id}
            words = weak_words([s for s in subs if s["assignment_id"] in ids])
            if words or sections:
                out[class_id] = {"words": words, "sections": sections}
        return out
    except Exception as e:
        print(f"STUDY_FOCUS ERROR: {e}")
        return {}


# ---------- raporlar ----------
@router.get("/reports/class/{class_id}")
async def class_report(class_id: UUID, days: int = Query(default=0, ge=0, le=730), current_user=Depends(get_current_user)):
    """Sınıf raporu. days=0: tüm zamanlar; aksi halde son N günde verilen ödevler."""
    cls = _managed_class(str(class_id), current_user.id)
    student_ids = _student_ids(cls["id"])
    profiles = {p["id"]: p for p in _in("profiles", "id,username,last_seen_at", "id", student_ids)}
    rows = _in("teach_assignments", "*", "class_id", [cls["id"]])
    if days:
        since = datetime.now(UTC) - timedelta(days=days)
        rows = [a for a in rows if datetime.fromisoformat(a["created_at"]) >= since]
    subs = {
        (s["assignment_id"], s["user_id"]): s
        for s in _in("teach_submissions", "assignment_id,user_id,status,score,teacher_score,finished_at", "assignment_id", [a["id"] for a in rows])
    }
    stats = {uid: {"assigned": 0, "completed": 0, "late": 0, "scores": []} for uid in student_ids}
    for a in rows:
        for uid in _target_ids(a, student_ids):
            st = stats[uid]
            sub = subs.get((a["id"], uid)) or {}
            done = sub.get("status") == "completed"
            st["assigned"] += 1
            st["completed"] += int(done)
            st["late"] += int(_is_late(a.get("due_at"), sub.get("finished_at") if done else None))
            if done and _score(sub) is not None:
                st["scores"].append(_score(sub))

    def avg(values: list[int]) -> int | None:
        return round(sum(values) / len(values)) if values else None

    students = [
        {
            "user_id": uid,
            "username": profiles.get(uid, {}).get("username"),
            "last_seen_at": profiles.get(uid, {}).get("last_seen_at"),
            "assigned": st["assigned"],
            "completed": st["completed"],
            "late": st["late"],
            "avg_score": avg(st["scores"]),
        }
        for uid, st in stats.items()
    ]
    students.sort(key=lambda s: (s["username"] or "").lower())
    assigned = sum(s["assigned"] for s in students)
    completed = sum(s["completed"] for s in students)
    return {
        "class_name": cls["name"],
        "students": students,
        "totals": {
            "assignments": len(rows),
            "completion_rate": round(completed * 100 / assigned) if assigned else 0,
            "avg_score": avg([x for st in stats.values() for x in st["scores"]]),
        },
    }


# ---------- yoklama ----------
@router.get("/attendance/{class_id}")
async def get_attendance(class_id: UUID, day: date, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    student_ids = _student_ids(cls["id"])
    rows = _all(
        lambda: supabase_admin.table("teach_attendance").select("user_id,day,status").eq("class_id", cls["id"])
    )
    names = _usernames(student_ids)
    today = {r["user_id"]: r["status"] for r in rows if r["day"] == day.isoformat()}
    items = [
        {
            "user_id": s,
            "username": names.get(s),
            "status": today.get(s),
            "absent_total": sum(1 for r in rows if r["user_id"] == s and r["status"] == "absent"),
            "late_total": sum(1 for r in rows if r["user_id"] == s and r["status"] == "late"),
        }
        for s in student_ids
    ]
    items.sort(key=lambda i: (i["username"] or "").lower())
    return {"items": items}


@router.put("/attendance/{class_id}", status_code=204)
async def save_attendance(class_id: UUID, body: AttendanceSave, current_user=Depends(get_current_user)):
    cls = _writable_class(str(class_id), current_user.id)
    students = set(_student_ids(cls["id"]))
    marked_at = datetime.now(UTC).isoformat()
    # Sınıftan bu arada ayrılan öğrenci sessizce atlanır.
    rows = {
        str(i.user_id): {
            "class_id": cls["id"],
            "user_id": str(i.user_id),
            "day": body.day.isoformat(),
            "status": i.status,
            "marked_at": marked_at,
        }
        for i in body.items
        if str(i.user_id) in students
    }
    if rows:
        supabase_admin.table("teach_attendance").upsert(list(rows.values()), on_conflict="class_id,user_id,day").execute()


# ---------- duyurular ----------
@router.get("/announcements")
async def list_announcements(class_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    rows = (
        supabase_admin.table("teach_announcements")
        .select("id,class_id,title,body,created_at")
        .eq("class_id", cls["id"])
        .order("created_at", desc=True)
        .limit(50)
        .execute()
        .data
    ) or []
    return {"items": rows}


@router.post("/announcements", status_code=201)
async def create_announcement(
    body: AnnouncementCreate, background: BackgroundTasks, current_user=Depends(get_current_user)
):
    cls = _writable_class(str(body.class_id), current_user.id)
    title, text = body.title.strip(), body.body.strip()
    if len(title) < 2 or not text:
        raise HTTPException(status_code=400, detail="Başlık ve mesaj boş olamaz.")
    row = supabase_admin.table("teach_announcements").insert(
        {"class_id": cls["id"], "author_id": current_user.id, "title": title, "body": text}
    ).execute().data[0]
    if _prefs(current_user.id)["tell_announcement"]:
        background.add_task(_tell, _student_ids(cls["id"]), cls["name"], f"📣 {title}")
    return row


@router.delete("/announcements/{announcement_id}", status_code=204)
async def delete_announcement(announcement_id: UUID, current_user=Depends(get_current_user)):
    row = _one("teach_announcements", "id", str(announcement_id))
    if not row:
        raise HTTPException(status_code=404, detail="Duyuru bulunamadı.")
    _managed_class(row["class_id"], current_user.id)
    supabase_admin.table("teach_announcements").delete().eq("id", row["id"]).execute()


@router.get("/my/announcements")
async def my_announcements(current_user=Depends(get_current_user)):
    classes = _my_active_classes(current_user.id)
    if not classes:
        return {"items": []}
    rows = (
        supabase_admin.table("teach_announcements")
        .select("id,class_id,title,body,created_at")
        .in_("class_id", list(classes))
        .order("created_at", desc=True)
        .limit(20)
        .execute()
        .data
    ) or []
    return {"items": [{**r, "class_name": classes[r["class_id"]]} for r in rows]}


# ---------- gruplar ----------
@router.get("/groups")
async def list_groups(class_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    groups = _all(
        lambda: supabase_admin.table("teach_groups").select("id,name").eq("class_id", cls["id"]).order("created_at")
    )
    members = _all(
        lambda: supabase_admin.table("teach_class_members").select("user_id,group_id").eq("class_id", cls["id"])
    )
    names = _usernames([m["user_id"] for m in members])
    students = [{**m, "username": names.get(m["user_id"])} for m in members]
    students.sort(key=lambda s: (s["username"] or "").lower())
    return {"groups": groups, "students": students}


@router.post("/groups", status_code=201)
async def create_group(body: GroupCreate, current_user=Depends(get_current_user)):
    cls = _writable_class(str(body.class_id), current_user.id)
    name = body.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Grup adı boş olamaz.")
    exists = (
        supabase_admin.table("teach_groups").select("id").eq("class_id", cls["id"]).eq("name", name).execute().data
    )
    if exists:
        raise HTTPException(status_code=409, detail="Bu adda bir grup zaten var.")
    return supabase_admin.table("teach_groups").insert({"class_id": cls["id"], "name": name}).execute().data[0]


@router.delete("/groups/{group_id}", status_code=204)
async def delete_group(group_id: UUID, current_user=Depends(get_current_user)):
    group = _one("teach_groups", "id", str(group_id))
    if not group:
        raise HTTPException(status_code=404, detail="Grup bulunamadı.")
    _writable_class(group["class_id"], current_user.id)
    supabase_admin.table("teach_groups").delete().eq("id", group["id"]).execute()


@router.put("/groups/{class_id}/members", status_code=204)
async def set_group_member(class_id: UUID, body: GroupMember, current_user=Depends(get_current_user)):
    cls = _writable_class(str(class_id), current_user.id)
    group_id = str(body.group_id) if body.group_id else None
    if group_id:
        group = _one("teach_groups", "id", group_id)
        if not group or group["class_id"] != cls["id"]:
            raise HTTPException(status_code=404, detail="Grup bulunamadı.")
    supabase_admin.table("teach_class_members").update({"group_id": group_id}).eq("class_id", cls["id"]).eq(
        "user_id", str(body.user_id)
    ).execute()


# ---------- karne ----------
def _report_card(cls: dict, user_id: str) -> dict:
    student_ids = _student_ids(cls["id"])
    rows = [a for a in _in("teach_assignments", "*", "class_id", [cls["id"]]) if user_id in _target_ids(a, student_ids)]
    rows.sort(key=lambda a: a["created_at"], reverse=True)
    subs = {
        s["assignment_id"]: s
        for s in _all(
            lambda: supabase_admin.table("teach_submissions")
            .select("assignment_id,status,score,teacher_score,finished_at")
            .eq("user_id", user_id)
        )
    }
    items = []
    for a in rows:
        sub = subs.get(a["id"]) or {}
        done = sub.get("status") == "completed"
        items.append(
            {
                "id": a["id"],
                "title": a["title"],
                "due_at": a.get("due_at"),
                "done": done,
                "late": _is_late(a.get("due_at"), sub.get("finished_at") if done else None),
                "score": _score(sub) if done else None,
            }
        )
    scores = [i["score"] for i in items if i["score"] is not None]
    marks = _all(
        lambda: supabase_admin.table("teach_attendance").select("status").eq("class_id", cls["id"]).eq("user_id", user_id)
    )
    note = (
        supabase_admin.table("teach_report_notes")
        .select("note")
        .eq("class_id", cls["id"])
        .eq("user_id", user_id)
        .execute()
        .data
    )
    return {
        "class_id": cls["id"],
        "class_name": cls["name"],
        "username": _usernames([user_id]).get(user_id),
        "assigned": len(items),
        "completed": sum(1 for i in items if i["done"]),
        "late": sum(1 for i in items if i["late"]),
        "avg_score": round(sum(scores) / len(scores)) if scores else None,
        "attendance": {k: sum(1 for m in marks if m["status"] == k) for k in ("present", "absent", "late", "excused")},
        "note": note[0]["note"] if note else "",
        "items": items,
    }


def _require_student(class_id: str, user_id: str) -> None:
    if user_id not in _student_ids(class_id):
        raise HTTPException(status_code=404, detail="Öğrenci bu sınıfta değil.")


@router.get("/reports/card/{class_id}/{user_id}")
async def report_card(class_id: UUID, user_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    _require_student(cls["id"], str(user_id))
    return _report_card(cls, str(user_id))


@router.put("/reports/card/{class_id}/{user_id}/note", status_code=204)
async def save_report_note(class_id: UUID, user_id: UUID, body: ReportNote, current_user=Depends(get_current_user)):
    cls = _writable_class(str(class_id), current_user.id)
    _require_student(cls["id"], str(user_id))
    note = body.note.strip()
    if not note:
        supabase_admin.table("teach_report_notes").delete().eq("class_id", cls["id"]).eq("user_id", str(user_id)).execute()
        return
    supabase_admin.table("teach_report_notes").upsert(
        {"class_id": cls["id"], "user_id": str(user_id), "note": note, "updated_at": datetime.now(UTC).isoformat()},
        on_conflict="class_id,user_id",
    ).execute()


@router.get("/my/report-cards")
async def my_report_cards(current_user=Depends(get_current_user)):
    classes = _my_active_classes(current_user.id)
    return {"items": [_report_card({"id": cid, "name": name}, current_user.id) for cid, name in classes.items()]}


# ---------- analiz ----------
def _avg(values: list[int]) -> int | None:
    return round(sum(values) / len(values)) if values else None


def _rate(part: int, whole: int) -> int | None:
    return round(part * 100 / whole) if whole else None


@router.get("/reports/analytics/{class_id}")
async def class_analytics(class_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    members = _all(
        lambda: supabase_admin.table("teach_class_members").select("user_id,group_id").eq("class_id", cls["id"])
    )
    student_ids = [m["user_id"] for m in members]
    names = _usernames(student_ids)
    rows = sorted(_in("teach_assignments", "*", "class_id", [cls["id"]]), key=lambda a: a["created_at"])
    subs = {
        (s["assignment_id"], s["user_id"]): s
        for s in _in(
            "teach_submissions",
            "assignment_id,user_id,status,score,teacher_score,finished_at,detail",
            "assignment_id",
            [a["id"] for a in rows],
        )
    }
    marks = _all(
        lambda: supabase_admin.table("teach_attendance").select("user_id,status").eq("class_id", cls["id"])
    )

    today = datetime.now(UTC).date()
    this_week = today - timedelta(days=today.weekday())
    weeks = [this_week - timedelta(weeks=i) for i in range(7, -1, -1)]
    weekly = dict.fromkeys(weeks, 0)
    cells: dict[str, dict] = {s: {} for s in student_ids}
    scores: dict[str, list[int]] = {s: [] for s in student_ids}
    assigned = dict.fromkeys(student_ids, 0)
    done_count = dict.fromkeys(student_ids, 0)
    missing = dict.fromkeys(student_ids, 0)
    words: dict[tuple[str, str], dict] = {}

    for a in rows:
        items = (a.get("payload") or {}).get("items") or [] if a["type"] == "word_set" else []
        for uid in _target_ids(a, student_ids):
            sub = subs.get((a["id"], uid)) or {}
            done = sub.get("status") == "completed"
            score = _score(sub) if done else None
            assigned[uid] += 1
            done_count[uid] += int(done)
            overdue = not done and _is_late(a.get("due_at"), None)
            missing[uid] += int(overdue)
            cells[uid][a["id"]] = {"state": "done" if done else "missing" if overdue else "pending", "score": score}
            if score is not None:
                scores[uid].append(score)
            if done and sub.get("finished_at"):
                day = datetime.fromisoformat(sub["finished_at"]).date()
                week = day - timedelta(days=day.weekday())
                if week in weekly:
                    weekly[week] += 1
            wrong = (sub.get("detail") or {}).get("first_wrong")
            if not done or not isinstance(wrong, list):
                continue
            wrong_terms = {w for w in wrong if isinstance(w, str)}
            for item in items:
                key = (item["term"], item["meaning"])
                word = words.setdefault(key, {"attempted": set(), "wrong": set()})
                word["attempted"].add(uid)
                if item["term"] in wrong_terms:
                    word["wrong"].add(uid)

    every_score = [x for s in student_ids for x in scores[s]]
    distribution = [0, 0, 0, 0]
    for x in every_score:
        distribution[0 if x < 50 else 1 if x < 70 else 2 if x < 85 else 3] += 1

    # İzinli günler devam oranına katılmaz.
    counted = [m for m in marks if m["status"] != "excused"]
    attended = sum(1 for m in counted if m["status"] != "absent")

    group_rows = _all(
        lambda: supabase_admin.table("teach_groups").select("id,name").eq("class_id", cls["id"]).order("created_at")
    )
    groups = []
    for g in group_rows:
        ids = [m["user_id"] for m in members if m.get("group_id") == g["id"]]
        groups.append(
            {
                "name": g["name"],
                "size": len(ids),
                "completion_rate": _rate(sum(done_count[i] for i in ids), sum(assigned[i] for i in ids)),
                "avg_score": _avg([x for i in ids for x in scores[i]]),
            }
        )

    students = [
        {
            "user_id": s,
            "username": names.get(s),
            "missing": missing[s],
            "absent": sum(1 for m in marks if m["user_id"] == s and m["status"] == "absent"),
            "avg_score": _avg(scores[s]),
        }
        for s in student_ids
    ]
    students.sort(key=lambda s: (s["username"] or "").lower())
    hard = [
        {"term": t, "meaning": m, "wrong": len(w["wrong"]), "attempted": len(w["attempted"])}
        for (t, m), w in words.items()
        if w["wrong"]
    ]
    hard.sort(key=lambda w: (-w["wrong"] / w["attempted"], -w["wrong"], w["term"]))

    return {
        "students": students,
        "assignments": [{"id": a["id"], "title": a["title"]} for a in rows[-20:]],
        "cells": cells,
        "totals": {
            "completion_rate": _rate(sum(done_count.values()), sum(assigned.values())),
            "avg_score": _avg(every_score),
            "attendance_rate": _rate(attended, len(counted)),
        },
        "weekly": [{"week_start": w.isoformat(), "completed": n} for w, n in weekly.items()],
        "distribution": distribution,
        "groups": groups,
        "hard_words": hard[:50],
    }


# ---------- değerlendirme ----------
@router.get("/grading")
async def grading_list(current_user=Depends(get_current_user)):
    """Yönettiğim sınıflardaki teslimler; en yeni 200."""
    classes = {c["id"]: c["name"] for c in _managed_classes(current_user.id, False)}
    assignments = {a["id"]: a for a in _in("teach_assignments", "*", "class_id", list(classes))}
    subs = [
        s
        for s in _in(
            "teach_submissions",
            "assignment_id,user_id,status,score,teacher_score,feedback,graded_at,finished_at",
            "assignment_id",
            list(assignments),
        )
        if s["status"] == "completed"
    ]
    subs.sort(key=lambda s: s.get("finished_at") or "", reverse=True)
    subs = subs[:200]
    names = _usernames(list({s["user_id"] for s in subs}))
    items = []
    for s in subs:
        a = assignments[s["assignment_id"]]
        items.append(
            {
                "assignment_id": a["id"],
                "user_id": s["user_id"],
                "title": a["title"],
                "class_name": classes[a["class_id"]],
                "username": names.get(s["user_id"]),
                "finished_at": s.get("finished_at"),
                "late": _is_late(a.get("due_at"), s.get("finished_at")),
                "score": s.get("score"),
                "teacher_score": s.get("teacher_score"),
                "feedback": s.get("feedback"),
                "graded": s.get("graded_at") is not None,
            }
        )
    return {"items": items}


@router.put("/assignments/{assignment_id}/submissions/{user_id}/grade", status_code=204)
async def grade_submission(assignment_id: UUID, user_id: UUID, body: GradeSave, current_user=Depends(get_current_user)):
    assignment = _managed_assignment(str(assignment_id), current_user.id)
    _writable_class(assignment["class_id"], current_user.id)
    feedback = (body.feedback or "").strip() or None
    graded = body.score is not None or feedback is not None
    updated = (
        supabase_admin.table("teach_submissions")
        .update(
            {
                "teacher_score": body.score,
                "feedback": feedback,
                "graded_at": datetime.now(UTC).isoformat() if graded else None,
            }
        )
        .eq("assignment_id", assignment["id"])
        .eq("user_id", str(user_id))
        .eq("status", "completed")
        .execute()
        .data
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Teslim bulunamadı.")


# ---------- ödev şablonları ----------
@router.get("/templates")
async def list_templates(current_user=Depends(get_current_user)):
    rows = _all(
        lambda: supabase_admin.table("teach_templates")
        .select("id,title,type,instructions,payload")
        .eq("owner_id", current_user.id)
        .order("created_at", desc=True)
    )
    return {"items": rows}


@router.post("/templates", status_code=201)
async def create_template(body: TemplateCreate, current_user=Depends(get_current_user)):
    a = _managed_assignment(str(body.assignment_id), current_user.id)
    source = a.get("payload") or {}
    # Kelime kartları kopyalanmaz: yeni ödevde setin güncel hali alınır.
    payload = {k: source[k] for k in ("set_id", "path", "name") if k in source}
    return supabase_admin.table("teach_templates").insert(
        {
            "owner_id": current_user.id,
            "title": a["title"],
            "type": a["type"],
            "instructions": a.get("instructions"),
            "payload": payload,
        }
    ).execute().data[0]


@router.delete("/templates/{template_id}", status_code=204)
async def delete_template(template_id: UUID, current_user=Depends(get_current_user)):
    supabase_admin.table("teach_templates").delete().eq("id", str(template_id)).eq("owner_id", current_user.id).execute()


# ---------- motivasyon: sınıf ligi, sınıf hedefi, rozetler ----------
LEAGUE_DAYS = 30


def _motivation(class_id: str) -> dict:
    return _one("teach_class_motivation", "class_id", class_id) or {}


def _class_work(class_id: str) -> tuple[list[str], list[dict], dict]:
    """Sınıfın öğrencileri, ödevleri ve (ödev, öğrenci) -> tamamlanan teslim."""
    student_ids = _student_ids(class_id)
    rows = _in("teach_assignments", "*", "class_id", [class_id])
    subs = {
        (s["assignment_id"], s["user_id"]): s
        for s in _in("teach_submissions", "assignment_id,user_id,status,score,teacher_score,finished_at", "assignment_id", [a["id"] for a in rows])
        if s["status"] == "completed" and s.get("finished_at")
    }
    return student_ids, rows, subs


def _league(student_ids: list[str], rows: list[dict], subs: dict) -> list[dict]:
    """Tamamlanan ödev 10, puan en çok 10, zamanında teslim 5. Eşit puan aynı sırayı alır."""
    since = datetime.now(UTC) - timedelta(days=LEAGUE_DAYS)
    totals = {uid: {"points": 0, "completed": 0} for uid in student_ids}
    due = {a["id"]: a.get("due_at") for a in rows}
    for (aid, uid), sub in subs.items():
        if uid not in totals or datetime.fromisoformat(sub["finished_at"]) < since:
            continue
        points = 10 + round((_score(sub) or 0) / 10)
        if due.get(aid) and not _is_late(due[aid], sub["finished_at"]):
            points += 5
        totals[uid]["points"] += points
        totals[uid]["completed"] += 1
    names = _usernames(student_ids)
    ordered = sorted(totals.items(), key=lambda kv: (-kv[1]["points"], (names.get(kv[0]) or "").lower()))
    out: list[dict] = []
    for index, (uid, total) in enumerate(ordered):
        rank = out[-1]["rank"] if out and out[-1]["points"] == total["points"] else index + 1
        out.append({"user_id": uid, "username": names.get(uid), "rank": rank, **total})
    return out


def _goal(settings: dict, subs: dict) -> dict | None:
    if not settings.get("goal_target"):
        return None
    started = datetime.fromisoformat(settings["goal_started_at"])
    done = sum(1 for s in subs.values() if datetime.fromisoformat(s["finished_at"]) >= started)
    return {"title": settings.get("goal_title"), "target": settings["goal_target"], "due": settings.get("goal_due"), "done": done}


def _badge_view(badge: dict, names: dict) -> dict:
    return {**{k: badge[k] for k in ("id", "user_id", "badge", "note", "created_at")}, "username": names.get(badge["user_id"])}


@router.get("/motivation/{class_id}")
async def get_motivation(class_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    student_ids, rows, subs = _class_work(cls["id"])
    settings = _motivation(cls["id"])
    badges = sorted(_in("teach_badges", "*", "class_id", [cls["id"]]), key=lambda b: b["created_at"], reverse=True)
    names = _usernames(list({b["user_id"] for b in badges}))
    return {
        "class_name": cls["name"],
        "league_visible": bool(settings.get("league_visible")),
        "goal": _goal(settings, subs),
        "league": _league(student_ids, rows, subs),
        "badges": [_badge_view(b, names) for b in badges if b["user_id"] in student_ids],
    }


@router.put("/motivation/{class_id}", status_code=204)
async def save_motivation(class_id: UUID, body: MotivationSave, current_user=Depends(get_current_user)):
    cls = _writable_class(str(class_id), current_user.id)
    old = _motivation(cls["id"])
    changes: dict = {}
    if body.league_visible is not None:
        changes["league_visible"] = body.league_visible
    if "goal" in body.model_fields_set:
        goal = body.goal
        # Ad veya sayı değişirse yeni hedeftir ve sayaç sıfırdan başlar; yalnız tarih değişirse sürer.
        same = goal is not None and (goal.title, goal.target) == (old.get("goal_title"), old.get("goal_target"))
        changes.update(
            goal_title=goal.title if goal else None,
            goal_target=goal.target if goal else None,
            goal_due=goal.due.isoformat() if goal and goal.due else None,
            goal_started_at=old.get("goal_started_at") if same else (datetime.now(UTC).isoformat() if goal else None),
        )
    supabase_admin.table("teach_class_motivation").upsert(
        {"class_id": cls["id"], **changes, "updated_at": datetime.now(UTC).isoformat()}, on_conflict="class_id"
    ).execute()


@router.post("/badges", status_code=201)
async def award_badge(body: BadgeCreate, current_user=Depends(get_current_user)):
    cls = _writable_class(str(body.class_id), current_user.id)
    _require_student(cls["id"], str(body.user_id))
    row = supabase_admin.table("teach_badges").insert(
        {"class_id": cls["id"], "user_id": str(body.user_id), "badge": body.badge,
         "note": (body.note or "").strip() or None, "awarded_by": current_user.id}
    ).execute().data[0]
    return _badge_view(row, _usernames([row["user_id"]]))


@router.delete("/badges/{badge_id}", status_code=204)
async def delete_badge(badge_id: UUID, current_user=Depends(get_current_user)):
    badge = _one("teach_badges", "id", str(badge_id))
    if not badge:
        raise HTTPException(status_code=404, detail="Rozet bulunamadı.")
    _writable_class(badge["class_id"], current_user.id)
    supabase_admin.table("teach_badges").delete().eq("id", badge["id"]).execute()


@router.get("/my/motivation")
async def my_motivation(current_user=Depends(get_current_user)):
    """Öğrenci: hedef, rozetlerim ve (açıksa) ligde ilk 3 kişi ile kendi sıram."""
    classes = _my_active_classes(current_user.id)
    badges = sorted(_in("teach_badges", "*", "user_id", [current_user.id]), key=lambda b: b["created_at"], reverse=True)
    names = _usernames([current_user.id])
    items = []
    for class_id, class_name in classes.items():
        settings = _motivation(class_id)
        league = goal = None
        if settings.get("league_visible") or settings.get("goal_target"):
            student_ids, rows, subs = _class_work(class_id)
            goal = _goal(settings, subs)
            if settings.get("league_visible"):
                league = [
                    {"rank": r["rank"], "username": r["username"], "points": r["points"], "me": r["user_id"] == current_user.id}
                    for i, r in enumerate(_league(student_ids, rows, subs))
                    if i < 3 or r["user_id"] == current_user.id
                ]
        items.append({
            "class_id": class_id, "class_name": class_name, "goal": goal, "league": league,
            "badges": [_badge_view(b, names) for b in badges if b["class_id"] == class_id],
        })
    return {"items": items}


# ─── Puanlama ölçekleri, ders planları, soru kutusu ──────────────────────────

MAX_OPEN_QUESTIONS = 5


@router.get("/rubrics")
async def list_rubrics(current_user=Depends(get_current_user)):
    rows = _all(
        lambda: supabase_admin.table("teach_rubrics")
        .select("id,title,criteria,created_at")
        .eq("owner_id", current_user.id)
        .order("created_at", desc=True)
    )
    return {"items": rows}


@router.post("/rubrics", status_code=201)
async def create_rubric(body: RubricCreate, current_user=Depends(get_current_user)):
    if not _staff_memberships(current_user.id):
        raise HTTPException(status_code=403, detail="Bu işlem için öğretmen olmalısın.")
    return supabase_admin.table("teach_rubrics").insert(
        {"owner_id": current_user.id, "title": body.title.strip(), "criteria": [c.model_dump() for c in body.criteria]}
    ).execute().data[0]


@router.delete("/rubrics/{rubric_id}", status_code=204)
async def delete_rubric(rubric_id: UUID, current_user=Depends(get_current_user)):
    supabase_admin.table("teach_rubrics").delete().eq("id", str(rubric_id)).eq("owner_id", current_user.id).execute()


@router.get("/lesson-plans")
async def list_lesson_plans(class_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    rows = (
        supabase_admin.table("teach_lesson_plans")
        .select("id,class_id,title,lesson_date,duration_min,goals,flow,homework")
        .eq("class_id", cls["id"])
        .order("lesson_date", desc=True)
        .order("created_at", desc=True)
        .limit(100)
        .execute()
        .data
    ) or []
    return {"items": rows}


@router.post("/lesson-plans", status_code=201)
async def create_lesson_plan(body: LessonPlanCreate, current_user=Depends(get_current_user)):
    cls = _writable_class(str(body.class_id), current_user.id)
    row = body.model_dump(mode="json")
    row.update({"class_id": cls["id"], "author_id": current_user.id, "title": body.title.strip()})
    return supabase_admin.table("teach_lesson_plans").insert(row).execute().data[0]


@router.delete("/lesson-plans/{plan_id}", status_code=204)
async def delete_lesson_plan(plan_id: UUID, current_user=Depends(get_current_user)):
    row = _one("teach_lesson_plans", "id", str(plan_id))
    if not row:
        raise HTTPException(status_code=404, detail="Ders planı bulunamadı.")
    _managed_class(row["class_id"], current_user.id)
    supabase_admin.table("teach_lesson_plans").delete().eq("id", row["id"]).execute()


@router.get("/questions")
async def list_questions(class_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    rows = (
        supabase_admin.table("teach_questions")
        .select("id,class_id,student_id,body,answer,answered_at,created_at")
        .eq("class_id", cls["id"])
        .order("created_at", desc=True)
        .limit(100)
        .execute()
        .data
    ) or []
    names = _usernames(list({r["student_id"] for r in rows}))
    return {"items": [{**r, "username": names.get(r["student_id"])} for r in rows]}


def _managed_question(question_id: str, user_id: str) -> dict:
    row = _one("teach_questions", "id", question_id)
    if not row:
        raise HTTPException(status_code=404, detail="Soru bulunamadı.")
    _managed_class(row["class_id"], user_id)
    return row


@router.put("/questions/{question_id}", status_code=204)
async def answer_question(question_id: UUID, body: QuestionAnswer, current_user=Depends(get_current_user)):
    row = _managed_question(str(question_id), current_user.id)
    answer = body.answer.strip()
    if not answer:
        raise HTTPException(status_code=400, detail="Yanıt boş olamaz.")
    supabase_admin.table("teach_questions").update(
        {"answer": answer, "answered_at": datetime.now(UTC).isoformat()}
    ).eq("id", row["id"]).execute()


@router.delete("/questions/{question_id}", status_code=204)
async def delete_question(question_id: UUID, current_user=Depends(get_current_user)):
    row = _managed_question(str(question_id), current_user.id)
    supabase_admin.table("teach_questions").delete().eq("id", row["id"]).execute()


@router.get("/my/questions")
async def my_questions(current_user=Depends(get_current_user)):
    rows = (
        supabase_admin.table("teach_questions")
        .select("id,class_id,body,answer,answered_at,created_at")
        .eq("student_id", current_user.id)
        .order("created_at", desc=True)
        .limit(50)
        .execute()
        .data
    ) or []
    return {"items": rows}


@router.post("/my/questions", status_code=201)
async def ask_question(body: QuestionCreate, background: BackgroundTasks, current_user=Depends(get_current_user)):
    class_id = str(body.class_id)
    if class_id not in _my_active_classes(current_user.id):
        raise HTTPException(status_code=404, detail="Sınıf bulunamadı.")
    text = body.body.strip()
    if len(text) < 2:
        raise HTTPException(status_code=400, detail="Soru boş olamaz.")
    open_rows = (
        supabase_admin.table("teach_questions")
        .select("id")
        .eq("class_id", class_id)
        .eq("student_id", current_user.id)
        .is_("answered_at", "null")
        .execute()
        .data
    ) or []
    if len(open_rows) >= MAX_OPEN_QUESTIONS:
        raise HTTPException(status_code=429, detail="Yanıt bekleyen çok sorun var; önce yanıtlanmalarını bekle.")
    row = supabase_admin.table("teach_questions").insert(
        {"class_id": class_id, "student_id": current_user.id, "body": text}
    ).execute().data[0]
    cls = _one("teach_classes", "id", class_id)
    if cls and cls.get("owner_id") and _prefs(cls["owner_id"])["on_question"]:
        background.add_task(_tell, [cls["owner_id"]], cls["name"], f"❓ {text}", False)
    return row


# ─── Soru bankası ────────────────────────────────────────────────────────────

@router.get("/bank")
async def list_bank(current_user=Depends(get_current_user)):
    rows = _all(
        lambda: supabase_admin.table("teach_bank_questions")
        .select("id,question,options,answer_index,tag")
        .eq("owner_id", current_user.id)
        .order("created_at", desc=True)
    )
    return {"items": rows}


@router.post("/bank", status_code=201)
async def create_bank_question(body: BankQuestionCreate, current_user=Depends(get_current_user)):
    if not _staff_memberships(current_user.id):
        raise HTTPException(status_code=403, detail="Bu işlem için öğretmen olmalısın.")
    options = [o.strip()[:200] for o in body.options]
    if not all(options) or body.answer_index >= len(options):
        raise HTTPException(status_code=400, detail="Seçenekler boş olamaz; doğru cevabı seç.")
    return supabase_admin.table("teach_bank_questions").insert({
        "owner_id": current_user.id,
        "question": body.question.strip(),
        "options": options,
        "answer_index": body.answer_index,
        "tag": (body.tag or "").strip() or None,
    }).execute().data[0]


@router.delete("/bank/{question_id}", status_code=204)
async def delete_bank_question(question_id: UUID, current_user=Depends(get_current_user)):
    supabase_admin.table("teach_bank_questions").delete().eq("id", str(question_id)).eq("owner_id", current_user.id).execute()


# ─── Çıkış bileti ────────────────────────────────────────────────────────────

@router.get("/exit-tickets")
async def list_exit_tickets(class_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    tickets = (
        supabase_admin.table("teach_exit_tickets")
        .select("id,question,closed,created_at")
        .eq("class_id", cls["id"])
        .order("created_at", desc=True)
        .limit(30)
        .execute()
        .data
    ) or []
    answers = _in("teach_exit_answers", "ticket_id,student_id,answer", "ticket_id", [t["id"] for t in tickets])
    names = _usernames(list({a["student_id"] for a in answers}))
    total = len(_student_ids(cls["id"]))
    return {
        "items": [
            {
                **t,
                "student_count": total,
                "answers": [
                    {"username": names.get(a["student_id"]), "answer": a["answer"]}
                    for a in answers if a["ticket_id"] == t["id"]
                ],
            }
            for t in tickets
        ]
    }


@router.post("/exit-tickets", status_code=201)
async def create_exit_ticket(body: ExitTicketCreate, current_user=Depends(get_current_user)):
    cls = _writable_class(str(body.class_id), current_user.id)
    question = body.question.strip()
    if len(question) < 2:
        raise HTTPException(status_code=400, detail="Soru boş olamaz.")
    return supabase_admin.table("teach_exit_tickets").insert({"class_id": cls["id"], "question": question}).execute().data[0]


def _managed_ticket(ticket_id: str, user_id: str) -> dict:
    row = _one("teach_exit_tickets", "id", ticket_id)
    if not row:
        raise HTTPException(status_code=404, detail="Çıkış bileti bulunamadı.")
    _managed_class(row["class_id"], user_id)
    return row


@router.put("/exit-tickets/{ticket_id}/close", status_code=204)
async def close_exit_ticket(ticket_id: UUID, current_user=Depends(get_current_user)):
    row = _managed_ticket(str(ticket_id), current_user.id)
    supabase_admin.table("teach_exit_tickets").update({"closed": True}).eq("id", row["id"]).execute()


@router.delete("/exit-tickets/{ticket_id}", status_code=204)
async def delete_exit_ticket(ticket_id: UUID, current_user=Depends(get_current_user)):
    row = _managed_ticket(str(ticket_id), current_user.id)
    supabase_admin.table("teach_exit_tickets").delete().eq("id", row["id"]).execute()


@router.get("/my/exit-tickets")
async def my_exit_tickets(current_user=Depends(get_current_user)):
    classes = _my_active_classes(current_user.id)
    if not classes:
        return {"items": []}
    tickets = (
        supabase_admin.table("teach_exit_tickets")
        .select("id,class_id,question")
        .in_("class_id", list(classes))
        .eq("closed", False)
        .order("created_at", desc=True)
        .limit(20)
        .execute()
        .data
    ) or []
    mine = {}
    if tickets:
        mine = {
            a["ticket_id"]: a["answer"]
            for a in supabase_admin.table("teach_exit_answers")
            .select("ticket_id,answer")
            .eq("student_id", current_user.id)
            .in_("ticket_id", [t["id"] for t in tickets])
            .execute()
            .data or []
        }
    return {"items": [{**t, "class_name": classes[t["class_id"]], "answer": mine.get(t["id"])} for t in tickets]}


@router.post("/my/exit-tickets/{ticket_id}", status_code=204)
async def answer_exit_ticket(ticket_id: UUID, body: ExitAnswer, current_user=Depends(get_current_user)):
    ticket = _one("teach_exit_tickets", "id", str(ticket_id))
    if not ticket or ticket["class_id"] not in _my_active_classes(current_user.id):
        raise HTTPException(status_code=404, detail="Çıkış bileti bulunamadı.")
    if ticket["closed"]:
        raise HTTPException(status_code=409, detail="Bu soru kapandı.")
    answer = body.answer.strip()
    if not answer:
        raise HTTPException(status_code=400, detail="Cevap boş olamaz.")
    supabase_admin.table("teach_exit_answers").upsert(
        {"ticket_id": ticket["id"], "student_id": current_user.id, "answer": answer},
        on_conflict="ticket_id,student_id",
    ).execute()


# ─── Kurum analizi ve anlaşma (yalnız owner/admin) ───────────────────────────

@router.get("/org/overview")
async def org_overview(current_user=Depends(get_current_user)):
    memberships = _staff_memberships(current_user.id)
    managed = [oid for oid, role in memberships.items() if role in ("owner", "admin")]
    items = []
    for org in _in("organizations", "*", "id", managed):
        if not org.get("teach_enabled"):
            continue
        classes = [c for c in _in("teach_classes", "id,owner_id,archived", "org_id", [org["id"]]) if not c.get("archived")]
        class_ids = [c["id"] for c in classes]
        members = _in("teach_class_members", "class_id,user_id", "class_id", class_ids)
        assignments = _in("teach_assignments", "*", "class_id", class_ids)
        subs = _in("teach_submissions", "assignment_id,user_id,status", "assignment_id", [a["id"] for a in assignments])
        done = {(s["assignment_id"], s["user_id"]) for s in subs if s["status"] == "completed"}
        rows: dict[str, dict] = {}
        for c in classes:
            students = [m["user_id"] for m in members if m["class_id"] == c["id"]]
            row = rows.setdefault(c.get("owner_id") or "", {"classes": 0, "students": set(), "assignments": 0, "assigned": 0, "completed": 0})
            row["classes"] += 1
            row["students"].update(students)
            for a in (a for a in assignments if a["class_id"] == c["id"]):
                targets = _target_ids(a, students)
                row["assignments"] += 1
                row["assigned"] += len(targets)
                row["completed"] += sum((a["id"], uid) in done for uid in targets)
        names = _usernames([uid for uid in rows if uid])

        def rate(completed: int, assigned: int) -> int | None:
            return round(completed * 100 / assigned) if assigned else None

        items.append({
            "org_id": org["id"],
            "name": org["name"],
            "active": _is_active(org),
            "expires_at": org.get("expires_at"),
            "created_at": org.get("created_at"),
            "classes": len(classes),
            "students": len({m["user_id"] for m in members}),
            "assignments": len(assignments),
            "completion_rate": rate(sum(r["completed"] for r in rows.values()), sum(r["assigned"] for r in rows.values())),
            "teachers": [
                {
                    "username": names.get(uid),
                    "classes": r["classes"],
                    "students": len(r["students"]),
                    "assignments": r["assignments"],
                    "completion_rate": rate(r["completed"], r["assigned"]),
                }
                for uid, r in rows.items()
            ],
        })
    return {"items": items}


# ─── Bildirimler ─────────────────────────────────────────────────────────────

DEFAULT_PREFS = {"on_question": True, "on_submission": False, "tell_assignment": True, "tell_announcement": True}


def _prefs(user_id: str) -> dict:
    row = _one("teach_notify_prefs", "user_id", user_id) if user_id else None
    return {k: (row or {}).get(k, v) for k, v in DEFAULT_PREFS.items()}


def _tell(user_ids: list[str], title: str, message: str, to_student: bool = True) -> None:
    """Arka plan görevi; bildirim hatası asıl işlemi etkilemez. Metin öğretmenin yazdığı içeriktir."""
    data = {"type": "feature_announcement", "route": "/(app)/homework"} if to_student else None
    for uid in user_ids:
        try:
            notify_user(uid, "teach", title[:80], message[:160], data=data)
        except Exception as e:
            print(f"TEACH_NOTIFY warning: {e}")


@router.get("/notify-prefs")
async def get_notify_prefs(current_user=Depends(get_current_user)):
    return _prefs(current_user.id)


@router.put("/notify-prefs", status_code=204)
async def save_notify_prefs(body: NotifyPrefs, current_user=Depends(get_current_user)):
    supabase_admin.table("teach_notify_prefs").upsert(
        {"user_id": current_user.id, **body.model_dump()}, on_conflict="user_id"
    ).execute()


# ─── Sınıf dosyaları ─────────────────────────────────────────────────────────

FILE_BUCKET = "teach-files"
MAX_FILE_BYTES = 10 * 1024 * 1024
MAX_CLASS_FILES = 50
# İçerik türü istemciden değil uzantıdan belirlenir; HTML/SVG yüklenemez.
FILE_TYPES = {
    "pdf": "application/pdf",
    "png": "image/png",
    "jpg": "image/jpeg",
    "jpeg": "image/jpeg",
    "webp": "image/webp",
    "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "txt": "text/plain",
    "mp3": "audio/mpeg",
}


def _class_files(class_ids: list[str]) -> list[dict]:
    return _in("teach_files", "id,class_id,name,size,created_at", "class_id", class_ids)


@router.get("/files")
async def list_files(class_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    return {"items": sorted(_class_files([cls["id"]]), key=lambda r: r["created_at"], reverse=True)}


@router.post("/files", status_code=201)
async def upload_file(class_id: UUID = Form(...), file: UploadFile = File(...), current_user=Depends(get_current_user)):
    cls = _writable_class(str(class_id), current_user.id)
    name = (file.filename or "").replace("\\", "/").split("/")[-1].strip()[-150:]
    ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
    if ext not in FILE_TYPES:
        raise HTTPException(status_code=400, detail="Bu dosya türü yüklenemez.")
    data = await file.read(MAX_FILE_BYTES + 1)
    if not data or len(data) > MAX_FILE_BYTES:
        raise HTTPException(status_code=400, detail="Dosya boş veya 10 MB'tan büyük.")
    if len(_class_files([cls["id"]])) >= MAX_CLASS_FILES:
        raise HTTPException(status_code=400, detail="Bu sınıfta dosya sınırına ulaşıldı.")
    path = f"{cls['id']}/{secrets.token_hex(12)}.{ext}"
    supabase_admin.storage.from_(FILE_BUCKET).upload(path, data, {"content-type": FILE_TYPES[ext]})
    supabase_admin.table("teach_files").insert(
        {"class_id": cls["id"], "name": name, "path": path, "size": len(data)}
    ).execute()
    return {"ok": True}


@router.delete("/files/{file_id}", status_code=204)
async def delete_file(file_id: UUID, current_user=Depends(get_current_user)):
    row = _one("teach_files", "id", str(file_id))
    if not row:
        raise HTTPException(status_code=404, detail="Dosya bulunamadı.")
    _managed_class(row["class_id"], current_user.id)
    supabase_admin.storage.from_(FILE_BUCKET).remove([row["path"]])
    supabase_admin.table("teach_files").delete().eq("id", row["id"]).execute()


@router.get("/my/files")
async def my_files(current_user=Depends(get_current_user)):
    classes = _my_active_classes(current_user.id)
    rows = sorted(_class_files(list(classes)), key=lambda r: r["created_at"], reverse=True)
    return {"items": [{**r, "class_name": classes[r["class_id"]]} for r in rows]}


@router.get("/files/{file_id}/url")
async def file_url(file_id: UUID, current_user=Depends(get_current_user)):
    row = _one("teach_files", "id", str(file_id))
    if not row:
        raise HTTPException(status_code=404, detail="Dosya bulunamadı.")
    if row["class_id"] not in _my_active_classes(current_user.id):
        _managed_class(row["class_id"], current_user.id)
    signed = supabase_admin.storage.from_(FILE_BUCKET).create_signed_url(row["path"], 600, {"download": quote(row["name"])})
    return {"url": signed["signedURL"]}


# ─── Canlı quiz ──────────────────────────────────────────────────────────────

QUIZ_HOURS = 12  # unutulan quiz öğrencide asılı kalmasın


def _quiz_answers(quiz_id: str) -> list[dict]:
    return _all(
        lambda: supabase_admin.table("teach_quiz_answers")
        .select("student_id,q_index,choice,correct")
        .eq("quiz_id", quiz_id)
        .order("student_id")
        .order("q_index")
    )


def _latest_quiz(class_ids: list[str], open_only: bool = False) -> dict | None:
    if not class_ids:
        return None
    since = (datetime.now(UTC) - timedelta(hours=QUIZ_HOURS)).isoformat()
    query = supabase_admin.table("teach_quizzes").select("*").in_("class_id", class_ids).gte("created_at", since)
    if open_only:
        query = query.eq("finished", False)
    rows = query.order("created_at", desc=True).limit(1).execute().data
    return rows[0] if rows else None


@router.get("/quiz")
async def quiz_state(class_id: UUID, current_user=Depends(get_current_user)):
    cls = _managed_class(str(class_id), current_user.id)
    quiz = _latest_quiz([cls["id"]])
    if not quiz:
        return {"item": None}
    q = quiz["questions"][quiz["current_index"]]
    answers = _quiz_answers(quiz["id"])
    now = [a for a in answers if a["q_index"] == quiz["current_index"]]
    show = quiz["revealed"] or quiz["finished"]
    scores: dict[str, int] = {}
    for a in answers:
        # Açıklanmamış sorunun puanı sıralamaya girmez (projeksiyonda cevabı ele verir).
        counted = a["q_index"] != quiz["current_index"] or show
        scores[a["student_id"]] = scores.get(a["student_id"], 0) + (1 if a["correct"] and counted else 0)
    names = _usernames(list(scores))
    return {"item": {
        "id": quiz["id"],
        "index": quiz["current_index"],
        "total": len(quiz["questions"]),
        "revealed": quiz["revealed"],
        "finished": quiz["finished"],
        "question": q["question"],
        "options": q["options"],
        "answer_index": q["answer_index"] if show else None,
        "answered": len(now),
        "student_count": len(_student_ids(cls["id"])),
        "counts": [sum(a["choice"] == i for a in now) for i in range(len(q["options"]))] if show else None,
        "leaders": [
            {"username": names.get(uid), "score": s}
            for uid, s in sorted(scores.items(), key=lambda kv: -kv[1])[:10]
        ],
    }}


@router.post("/quiz", status_code=201)
async def start_quiz(body: QuizCreate, current_user=Depends(get_current_user)):
    cls = _writable_class(str(body.class_id), current_user.id)
    ids = [str(i) for i in body.question_ids]
    rows = (
        supabase_admin.table("teach_bank_questions")
        .select("id,question,options,answer_index")
        .eq("owner_id", current_user.id)
        .in_("id", ids)
        .execute()
        .data
    ) or []
    by_id = {r["id"]: r for r in rows}
    questions = [
        {k: by_id[i][k] for k in ("question", "options", "answer_index")} for i in ids if i in by_id
    ]
    if not questions:
        raise HTTPException(status_code=400, detail="Soru seç.")
    supabase_admin.table("teach_quizzes").update({"finished": True}).eq("class_id", cls["id"]).execute()
    supabase_admin.table("teach_quizzes").insert({"class_id": cls["id"], "questions": questions}).execute()
    return {"ok": True}


def _managed_quiz(quiz_id: str, user_id: str) -> dict:
    quiz = _one("teach_quizzes", "id", quiz_id)
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz bulunamadı.")
    _managed_class(quiz["class_id"], user_id)
    return quiz


@router.post("/quiz/{quiz_id}/advance", status_code=204)
async def advance_quiz(quiz_id: UUID, body: QuizAdvance, current_user=Depends(get_current_user)):
    quiz = _managed_quiz(str(quiz_id), current_user.id)
    if not body.revealed:
        change = {"revealed": True}
    elif body.index + 1 < len(quiz["questions"]):
        change = {"current_index": body.index + 1, "revealed": False}
    else:
        change = {"finished": True}
    # İstemcinin gördüğü durum şartı: çift tıklama soru atlamasın.
    supabase_admin.table("teach_quizzes").update(change).eq("id", quiz["id"]).eq(
        "current_index", body.index
    ).eq("revealed", body.revealed).execute()


@router.post("/quiz/{quiz_id}/end", status_code=204)
async def end_quiz(quiz_id: UUID, current_user=Depends(get_current_user)):
    quiz = _managed_quiz(str(quiz_id), current_user.id)
    supabase_admin.table("teach_quizzes").update({"finished": True}).eq("id", quiz["id"]).execute()


@router.get("/my/quiz")
async def my_quiz(current_user=Depends(get_current_user)):
    classes = _my_active_classes(current_user.id)
    quiz = _latest_quiz(list(classes), open_only=True)
    if not quiz:
        return {"item": None}
    index = quiz["current_index"]
    q = quiz["questions"][index]
    mine = (
        supabase_admin.table("teach_quiz_answers")
        .select("choice")
        .eq("quiz_id", quiz["id"])
        .eq("student_id", current_user.id)
        .eq("q_index", index)
        .execute()
        .data
    )
    return {"item": {
        "id": quiz["id"],
        "class_name": classes[quiz["class_id"]],
        "index": index,
        "total": len(quiz["questions"]),
        "question": q["question"],
        "options": q["options"],
        "revealed": quiz["revealed"],
        "answer_index": q["answer_index"] if quiz["revealed"] else None,
        "my_choice": mine[0]["choice"] if mine else None,
    }}


@router.post("/my/quiz/{quiz_id}", status_code=204)
async def answer_quiz(quiz_id: UUID, body: QuizAnswer, current_user=Depends(get_current_user)):
    quiz = _one("teach_quizzes", "id", str(quiz_id))
    if not quiz or quiz["class_id"] not in _my_active_classes(current_user.id):
        raise HTTPException(status_code=404, detail="Quiz bulunamadı.")
    if quiz["finished"] or quiz["revealed"] or quiz["current_index"] != body.index:
        raise HTTPException(status_code=409, detail="Bu soru kapandı.")
    q = quiz["questions"][body.index]
    if body.choice >= len(q["options"]):
        raise HTTPException(status_code=400, detail="Geçersiz seçenek.")
    # İlk cevap geçerli.
    supabase_admin.table("teach_quiz_answers").upsert(
        {
            "quiz_id": quiz["id"],
            "student_id": current_user.id,
            "q_index": body.index,
            "choice": body.choice,
            "correct": body.choice == q["answer_index"],
        },
        on_conflict="quiz_id,student_id,q_index",
        ignore_duplicates=True,
    ).execute()
