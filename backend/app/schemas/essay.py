"""
backend/app/schemas/essay.py

Yazma Atölyesi (Essay Dersleri) pydantic şemaları — bkz. app/api/routes/essay.py.
"""

from typing import Any, Literal

from pydantic import BaseModel, Field

PhraseCategory = Literal["opening", "transition", "counter", "recommend", "conclusion"]
Formality = Literal["formal", "neutral", "business"]


class EssayTrack(BaseModel):
    id: str
    slug: str
    name_tr: str
    color: str
    sort_order: int
    lesson_count: int = 0
    completed_count: int = 0


class EssayTracksResponse(BaseModel):
    """available=False ise istemci bölümü gizlemez, "yakında gelecek" yazar."""

    available: bool
    tracks: list[EssayTrack] = []
    continue_lesson_slug: str | None = None


class EssayLessonSummary(BaseModel):
    id: str
    slug: str
    track_slug: str
    title_tr: str
    summary_tr: str
    level: str
    exam_relevance: list[str]
    sort_order: int
    step: int = 0
    completed: bool = False


class EssayLessonDetail(EssayLessonSummary):
    steps: dict[str, Any]
    writing_task: dict[str, Any] | None = None
    next_slug: str | None = None


class EssayTemplate(BaseModel):
    id: str
    slug: str
    track_slug: str
    title_tr: str
    description_tr: str
    blocks: list[dict[str, Any]]
    word_target: int
    time_limit_minutes: int | None = None
    exam: str | None = None
    sample_prompt: str | None = None
    model_essay: dict[str, Any] | None = None
    sort_order: int


class EssayPhrase(BaseModel):
    id: str
    category: PhraseCategory
    text: str
    meaning_tr: str
    formality: Formality
    example: str
    tip_tr: str | None = None
    tracks: list[str]
    blocks: list[str]


class EssayBlockContent(BaseModel):
    key: str = Field(max_length=60)
    text: str = Field(default="", max_length=6000)


class EssayDraftCreate(BaseModel):
    template_slug: str | None = None
    title: str = Field(default="", max_length=200)
    blocks_content: list[EssayBlockContent] = Field(default_factory=list, max_length=12)
    status: Literal["draft", "completed"] = "draft"


class EssayDraftUpdate(BaseModel):
    title: str | None = Field(default=None, max_length=200)
    blocks_content: list[EssayBlockContent] | None = Field(default=None, max_length=12)
    status: Literal["draft", "completed"] | None = None


class EssayDraft(BaseModel):
    id: str
    template_slug: str | None = None
    title: str
    blocks_content: list[EssayBlockContent]
    word_count: int
    status: str
    updated_at: str


class EssayProgressUpdate(BaseModel):
    lesson_slug: str
    step: int = Field(ge=1, le=60)
    completed: bool = False
