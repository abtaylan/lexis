"""
backend/app/schemas/teach.py

Lexis Teach istek şemaları (bkz. routes/teach.py, migration 175_teach.sql).
"""

from datetime import date, datetime
from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, Field, model_validator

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
    # Çocuk modundan katılımda istemci veli PIN'ini doğruladıysa True.
    guardian_consent: bool = False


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


class TimetableEntry(BaseModel):
    weekday: int = Field(ge=1, le=7)  # 1 = Pazartesi
    start_time: str = Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    end_time: str = Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    title: str = Field(min_length=1, max_length=80)
    room: str | None = Field(default=None, max_length=40)
    note: str | None = Field(default=None, max_length=200)

    @model_validator(mode="after")
    def _order(self):
        if self.end_time <= self.start_time:
            raise ValueError("Bitiş saati başlangıçtan sonra olmalı.")
        return self


class TimetableSave(BaseModel):
    entries: list[TimetableEntry] = Field(max_length=100)


class StudyPlanItem(BaseModel):
    day_of_week: int = Field(ge=0, le=6)  # 0 = Pazar (exam_calendar planlarıyla aynı)
    time_slot: str = Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    activity: str = Field(min_length=1, max_length=120)
    duration_min: int = Field(default=30, ge=5, le=600)


class StudyPlanSave(BaseModel):
    exam_calendar_id: UUID | None = None
    exam_name: str | None = Field(default=None, max_length=100)
    exam_date: date | None = None
    start_date: date
    items: list[StudyPlanItem] = Field(min_length=1, max_length=80)


class AttendanceMark(BaseModel):
    user_id: UUID
    status: Literal["present", "absent", "late", "excused"]


class AttendanceSave(BaseModel):
    day: date
    items: list[AttendanceMark] = Field(max_length=500)


class AnnouncementCreate(BaseModel):
    class_id: UUID
    title: str = Field(min_length=2, max_length=120)
    body: str = Field(min_length=1, max_length=2000)


class GroupCreate(BaseModel):
    class_id: UUID
    name: str = Field(min_length=1, max_length=60)


class GroupMember(BaseModel):
    user_id: UUID
    group_id: UUID | None = None


class ReportNote(BaseModel):
    note: str = Field(max_length=1000)


class GradeSave(BaseModel):
    score: int | None = Field(default=None, ge=0, le=100)
    feedback: str | None = Field(default=None, max_length=1000)


class GoalIn(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    target: int = Field(ge=1, le=100000)
    due: date | None = None


class MotivationSave(BaseModel):
    league_visible: bool | None = None
    goal: GoalIn | None = None  # alan gönderilip null ise hedef kaldırılır


class BadgeCreate(BaseModel):
    class_id: UUID
    user_id: UUID
    badge: Literal["star", "effort", "punctual", "progress", "champion", "helper"]
    note: str | None = Field(default=None, max_length=300)


class TemplateCreate(BaseModel):
    assignment_id: UUID


class Criterion(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    points: int = Field(ge=1, le=100)


class RubricCreate(BaseModel):
    title: str = Field(min_length=2, max_length=80)
    criteria: list[Criterion] = Field(min_length=1, max_length=10)


class LessonPlanCreate(BaseModel):
    class_id: UUID
    title: str = Field(min_length=2, max_length=120)
    lesson_date: date | None = None
    duration_min: int | None = Field(default=None, ge=5, le=600)
    goals: str | None = Field(default=None, max_length=2000)
    flow: str | None = Field(default=None, max_length=4000)
    homework: str | None = Field(default=None, max_length=1000)


class QuestionCreate(BaseModel):
    class_id: UUID
    body: str = Field(min_length=2, max_length=1000)


class QuestionAnswer(BaseModel):
    answer: str = Field(min_length=1, max_length=2000)


class BankQuestionCreate(BaseModel):
    question: str = Field(min_length=2, max_length=500)
    options: list[str] = Field(min_length=2, max_length=6)
    answer_index: int = Field(ge=0, le=5)
    tag: str | None = Field(default=None, max_length=40)


class ExitTicketCreate(BaseModel):
    class_id: UUID
    question: str = Field(min_length=2, max_length=300)


class ExitAnswer(BaseModel):
    answer: str = Field(min_length=1, max_length=500)


class QuizCreate(BaseModel):
    class_id: UUID
    question_ids: list[UUID] = Field(min_length=1, max_length=30)


class QuizAdvance(BaseModel):
    index: int = Field(ge=0)
    revealed: bool


class QuizAnswer(BaseModel):
    index: int = Field(ge=0)
    choice: int = Field(ge=0, le=5)


class NotifyPrefs(BaseModel):
    on_question: bool
    on_submission: bool
    tell_assignment: bool
    tell_announcement: bool
