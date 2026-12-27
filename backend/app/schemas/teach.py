"""
backend/app/schemas/teach.py

Lexis Teach istek şemaları (bkz. routes/teach.py, migration 175_teach.sql).
"""

from datetime import datetime
from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, Field

Level = Literal["A1", "A2", "B1", "B2", "C1", "C2"]
AssignmentType = Literal["word_set", "exam_set", "game", "lesson", "essay", "book"]


class ClassCreate(BaseModel):
    org_id: UUID
    name: str = Field(min_length=2, max_length=80)
    target_language: str = Field(default="en", min_length=2, max_length=5)
    level: Level | None = None
    exam_type: str | None = Field(default=None, max_length=40)


class ClassUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=80)
    target_language: str | None = Field(default=None, min_length=2, max_length=5)
    level: Level | None = None
    exam_type: str | None = Field(default=None, max_length=40)
    archived: bool | None = None


class InviteCreate(BaseModel):
    expires_in_days: int | None = Field(default=30, ge=1, le=365)  # None = süresiz
    max_uses: int | None = Field(default=None, ge=1)  # None = sınırsız


class JoinRequest(BaseModel):
    code: str = Field(min_length=4, max_length=16)
    # Öğrenci, öğretmenin kullanıcı adını ve ödev sonuçlarını göreceğini onaylar.
    accept_share: bool = False


class AssignmentCreate(BaseModel):
    class_id: UUID
    type: AssignmentType
    title: str = Field(min_length=2, max_length=120)
    instructions: str | None = Field(default=None, max_length=2000)
    payload: dict[str, Any] = Field(default_factory=dict)
    due_at: datetime | None = None
    user_ids: list[UUID] | None = None  # None = tüm sınıf


class SubmissionCreate(BaseModel):
    correct: int = Field(default=0, ge=0, le=10000)
    total: int = Field(default=0, ge=0, le=10000)
    duration_sec: int = Field(default=0, ge=0, le=86400)
    detail: dict[str, Any] = Field(default_factory=dict)
