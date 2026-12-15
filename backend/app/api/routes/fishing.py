"""
backend/app/api/routes/fishing.py

Olta Düellosu -- "sisteme karşı" yol haritası (15 Aralık 2026,
docs/OLTA_DUELLOSU_PROJE.md). Maçın kendisi duels.py'de (mode='fishing');
burası sadece 5 bölümlü ilerleme haritası + yol haritasından maç başlatma.

Kurallar (Behçet onaylı): 5 bölüm; ilk üçü bot kolay/orta/zor, 4.-5. bölüm
zorluk ve gölü artırır (bkz. services/fishing_config.py). Her düğüm bir maç;
botu KESİN farkla yenince düğüm tamamlanır ve sıradaki açılır (ilerleme
yazımı duels.py::_record_roadmap_result, maç bitişinde). Ücretsiz kullanıcı
günde 3 maç, premium sınırsız (entitlements 'fishing').
"""

import random
from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.api.routes.duels import (
    _add_participant,
    _generate_fishing_rounds,
    _get_learning_lang,
    _to_duel_response,
)
from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.schemas.duels import DuelResponse
from app.services import entitlements
from app.services import fishing_config as fc

router = APIRouter()


class FishingNode(BaseModel):
    node: int
    status: str  # done | current | locked
    best_score: int | None = None


class FishingStage(BaseModel):
    stage: int
    key: str
    bot: str
    nodes: list[FishingNode]
    completed: int
    total: int
    unlocked: bool


class FishingRoadmapResponse(BaseModel):
    stages: list[FishingStage]
    current_stage: int | None = None
    current_node: int | None = None
    all_done: bool = False
    # Son bölümden sonra "Yakında" kartı gösterilir.
    next_section_soon: bool = True
    quota_limit: int | None = None  # None = sınırsız
    quota_used: int = 0


class FishingPlayRequest(BaseModel):
    stage: int = Field(ge=1)
    node: int = Field(ge=1)


def _progress(user_id: str) -> dict[tuple[int, int], int]:
    rows = (
        supabase_admin.table("fishing_roadmap_progress")
        .select("stage, node, best_score")
        .eq("user_id", user_id)
        .execute()
        .data
    ) or []
    return {(r["stage"], r["node"]): r["best_score"] for r in rows}


def _current_position(done: dict[tuple[int, int], int]) -> tuple[int, int] | None:
    """Sıradaki (tamamlanmamış ilk) düğüm; hepsi bittiyse None."""
    for cfg in fc.FISHING_STAGES:
        for node in range(1, fc.FISHING_NODES_PER_STAGE + 1):
            if (cfg["stage"], node) not in done:
                return cfg["stage"], node
    return None


@router.get("/roadmap", response_model=FishingRoadmapResponse)
async def get_roadmap(current_user=Depends(get_current_user)):
    done = _progress(current_user.id)
    current = _current_position(done)
    stages: list[FishingStage] = []
    for cfg in fc.FISHING_STAGES:
        nodes: list[FishingNode] = []
        for node in range(1, fc.FISHING_NODES_PER_STAGE + 1):
            key = (cfg["stage"], node)
            if key in done:
                nodes.append(FishingNode(node=node, status="done", best_score=done[key]))
            elif current == key:
                nodes.append(FishingNode(node=node, status="current"))
            else:
                nodes.append(FishingNode(node=node, status="locked"))
        completed = sum(1 for n in nodes if n.status == "done")
        stages.append(
            FishingStage(
                stage=cfg["stage"],
                key=cfg["key"],
                bot=cfg["bot"],
                nodes=nodes,
                completed=completed,
                total=len(nodes),
                unlocked=current is None or cfg["stage"] <= current[0],
            )
        )
    quota = entitlements.quota_snapshot(current_user.id)["features"].get("fishing", {})
    return FishingRoadmapResponse(
        stages=stages,
        current_stage=current[0] if current else None,
        current_node=current[1] if current else None,
        all_done=current is None,
        quota_limit=quota.get("limit"),
        quota_used=quota.get("used", 0),
    )


@router.post("/roadmap/play", response_model=DuelResponse, status_code=201)
async def play_roadmap_node(body: FishingPlayRequest, current_user=Depends(get_current_user)):
    """Yol haritası düğümü için botla maç açar ve HEMEN başlatır (rakip
    zaten hazır). Sadece tamamlanmış (tekrar) veya sıradaki düğüm
    oynanabilir; kilitli düğüm 403."""
    cfg = fc.stage_config(body.stage)
    if cfg is None or body.node > fc.FISHING_NODES_PER_STAGE:
        raise HTTPException(status_code=404, detail="Böyle bir düğüm yok.")

    done = _progress(current_user.id)
    current = _current_position(done)
    key = (body.stage, body.node)
    if key not in done and current != key:
        raise HTTPException(status_code=403, detail="Bu düğüm henüz kilitli.")

    bots = (
        supabase_admin.table("profiles")
        .select("id")
        .eq("is_bot", True)
        .eq("bot_difficulty", cfg["bot"])
        .execute()
        .data
    ) or []
    if not bots:
        bots = supabase_admin.table("profiles").select("id").eq("is_bot", True).execute().data or []
    if not bots:
        raise HTTPException(status_code=503, detail="Şu an rakip bot bulunamadı.")
    bot_id = random.choice(bots)["id"]

    now = datetime.now(UTC).isoformat()
    learning_lang = _get_learning_lang(current_user.id)
    created = (
        supabase_admin.table("duels")
        .insert(
            {
                "learning_lang": learning_lang,
                "mode": "fishing",
                "created_by": current_user.id,
                "max_players": 2,
                "round_count": fc.FISHING_MAX_ROUNDS,
                "is_private": True,
                "roadmap_stage": body.stage,
                "roadmap_node": body.node,
            }
        )
        .execute()
        .data
    )
    if not created:
        raise HTTPException(status_code=500, detail="Maç oluşturulamadı.")
    duel = created[0]

    def _cancel() -> None:
        supabase_admin.table("duels").update({"status": "cancelled"}).eq("id", duel["id"]).execute()

    generated = _generate_fishing_rounds(duel["id"], learning_lang, cfg["weights"], cfg["golden"])
    if generated == 0:
        _cancel()
        raise HTTPException(
            status_code=400, detail="Bu dil için yeterli kelime havuzu yok, maç başlatılamıyor."
        )
    try:
        entitlements.consume(current_user.id, "fishing")  # ücretsiz günde 3 maç
    except HTTPException:
        _cancel()
        raise

    _add_participant(duel["id"], current_user.id)
    _add_participant(duel["id"], bot_id)
    started = (
        supabase_admin.table("duels")
        .update({"status": "active", "started_at": now})
        .eq("id", duel["id"])
        .execute()
        .data[0]
    )
    return _to_duel_response(started)
