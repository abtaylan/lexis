from datetime import UTC, datetime, timedelta

from app.services import level_progress as lp

NOW = datetime(2026, 12, 27, 12, tzinfo=UTC)


def _answers(n: int, days_ago: int) -> list[tuple[datetime, bool]]:
    return [(NOW - timedelta(days=days_ago), True)] * n


def test_accuracy_needs_evidence():
    result = lp.compute_accuracy(_answers(12, 0), NOW)
    assert result["pct"] == 60
    assert result["more_needed"] == 8


def test_accuracy_fades_with_time():
    assert lp.compute_accuracy(_answers(12, 30), NOW)["pct"] == 30
    assert lp.compute_accuracy(_answers(12, 60), NOW)["pct"] == 15


def test_overdue_word_fades():
    word = {"next_review_at": (NOW - timedelta(days=30)).isoformat()}
    assert lp.compute_vocab([word] * 100, NOW)["known"] == 50


def test_program_counts_only_due_days():
    planned = {(NOW + timedelta(days=i)).date() for i in range(-9, 10)}
    done = {NOW.date()}
    assert lp.compute_program(planned, done, NOW) == {"pct": 10, "ratio": 0.1, "done": 1, "due": 10}


def test_long_break_drops_percent_and_marks_stale():
    active = {(NOW - timedelta(days=45)).date()}
    result = lp.build_progress([], _answers(20, 45), active, set(), set(), NOW)
    assert result["status"] == "stale"
    assert result["days_inactive"] == 45
    assert result["program"] is None
    assert len(result["trend"]) == lp.TREND_WEEKS + 1
    assert result["percent"] < result["trend"][2]
