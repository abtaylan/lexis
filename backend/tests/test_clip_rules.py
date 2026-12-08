"""app/services/clip_rules.py birim testleri (Lexis Clip puan/can kurallari). Dis bagimlilik yok."""
import pytest

from app.services.clip_rules import compute_reward, lives_left, next_used


def test_flawless_pro_gets_x10_in_streaming_mode():
    r = compute_reward("pro", 2, 8, 8, True)
    assert r == {"xp": 800, "multiplier": 10, "flawless": True}


def test_one_mistake_means_no_multiplier():
    r = compute_reward("extreme", 1, 7, 8, True)
    assert r["multiplier"] == 1 and r["xp"] == 70 and not r["flawless"]


def test_karaoke_has_no_multiplier_even_if_flawless():
    assert compute_reward("pro", 3, 5, 5, True)["multiplier"] == 1


def test_repeat_play_same_day_gives_no_xp():
    assert compute_reward("basic", 1, 8, 8, False)["xp"] == 0


@pytest.mark.parametrize("diff,mult", [("basic", 2), ("normal", 4), ("advance", 6), ("extreme", 8), ("pro", 10)])
def test_multiplier_table(diff, mult):
    assert compute_reward(diff, 4, 4, 4, True)["multiplier"] == mult


def test_empty_play_is_not_flawless():
    assert compute_reward("basic", 1, 0, 0, True)["flawless"] is False


def test_invalid_inputs_rejected():
    with pytest.raises(ValueError):
        compute_reward("hard", 1, 1, 1, True)
    with pytest.raises(ValueError):
        compute_reward("basic", 1, 5, 4, True)


def test_lives():
    assert lives_left(0, False) == 5 and lives_left(7, False) == 0 and lives_left(3, True) is None
    assert next_used(4, 3) == 5 and next_used(0, 1) == 1
