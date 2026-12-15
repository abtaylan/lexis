"""app/services/fishing_config.py birim testleri (Olta Duellosu kurallari). Dis bagimlilik yok."""
from app.services import fishing_config as fc


def test_match_limits_match_the_approved_decisions():
    assert fc.FISHING_ROUND_SECONDS == 10
    assert fc.FISHING_TARGET_FISH == 10
    assert fc.FISHING_MATCH_SECONDS == 180
    assert fc.FISHING_MAX_ROUNDS == 18


def test_fish_points_by_kind():
    assert fc.FISHING_FISH_POINTS == {"small": 1, "medium": 2, "big": 3, "golden": 5}


def test_roadmap_has_five_stages_with_bot_progression():
    assert [s["stage"] for s in fc.FISHING_STAGES] == [1, 2, 3, 4, 5]
    assert [s["bot"] for s in fc.FISHING_STAGES[:3]] == ["kolay", "orta", "zor"]
    for s in fc.FISHING_STAGES:
        assert abs(sum(s["weights"]) - 1.0) < 1e-9
        assert fc.stage_config(s["stage"]) is s
    assert fc.stage_config(6) is None
    # 4. ve 5. bolum zorlugu artirir: zor kelime agirligi ve altin balik sansi yukselir
    assert fc.FISHING_STAGES[4]["weights"][2] > fc.FISHING_STAGES[2]["weights"][2]
    assert fc.FISHING_STAGES[4]["golden"] > fc.FISHING_STAGES[2]["golden"]


def test_bot_offset_is_deterministic():
    a = fc.bot_claim_offset("round-1", "bot-1", "orta")
    assert a == fc.bot_claim_offset("round-1", "bot-1", "orta")


def test_bot_speed_and_accuracy_follow_the_table():
    n = 2000
    for diff, (lo, hi, acc) in fc.FISHING_BOT_PROFILE.items():
        offsets = [fc.bot_claim_offset(f"r{i}", "b", diff) for i in range(n)]
        caught = [o for o in offsets if o is not None]
        # hicbir bot dusunme suresinden once tutamaz, tur suresini asamaz
        assert all(lo <= o < fc.FISHING_ROUND_SECONDS for o in caught)
        # ilk deneme dogruluguna yakin tutma orani (kolay botta sure siniri bunu dusurur)
        if diff in ("zor", "usta"):
            assert len(caught) / n >= acc - 0.05
    easy = [fc.bot_claim_offset(f"r{i}", "b", "kolay") for i in range(n)]
    hard = [fc.bot_claim_offset(f"r{i}", "b", "zor") for i in range(n)]
    easy_ok = [o for o in easy if o is not None]
    hard_ok = [o for o in hard if o is not None]
    assert sum(easy_ok) / len(easy_ok) > sum(hard_ok) / len(hard_ok) + 3
