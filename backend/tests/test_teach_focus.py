from app.services.teach_focus import weak_sections, weak_words


def test_weak_words_orders_by_frequency_then_recency():
    subs = [
        {"finished_at": "2027-01-01", "detail": {"first_wrong": ["old", "both"]}},
        {"finished_at": "2027-01-02", "detail": {"first_wrong": ["new", "both", "both"]}},
        {"finished_at": None, "detail": None},
    ]
    assert weak_words(subs) == ["both", "new", "old"]


def test_weak_sections_needs_enough_questions_and_low_accuracy():
    sessions = [
        {"by_category": {"cloze": {"correct": 1, "total": 2}, "reading": {"correct": 9, "total": 10}, "vocab": {"correct": 0, "total": 2}}},
        {"by_category": {"cloze": {"correct": 0, "total": 2}, "writing": {"correct": 0, "total": 5}}},
    ]
    assert weak_sections(sessions) == [{"category": "cloze", "pct": 25}]
