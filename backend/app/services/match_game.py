"""
backend/app/services/match_game.py

C1 "Eşleştirme Çılgınlığı" puan kuralları. İstemcideki matchBoard.ts ile aynı formül.
events: oyuncunun denemeleri sırayla; "1" doğru eşleşme, "0" yanlış.
"""

DURATION_SECS = 90
DECK_SIZE = 100
MIN_SECS_PER_MATCH = 0.6  # bundan hızlı eşleştirme insanca mümkün sayılmaz
GRACE_SECS = 60           # ağ gecikmesi / uygulama arka planda
LEVEL_MULT = {"beginner": 1.0, "intermediate": 1.2, "advanced": 1.5}


def score_events(events: str, level: str) -> dict:
    score = combo = best = correct = wrong = 0
    for e in events:
        if e == "1":
            combo += 1
            correct += 1
            best = max(best, combo)
            score += 10 + min(combo - 1, 10)
        else:
            combo = 0
            wrong += 1
            score = max(0, score - 5)
    return {"score": int(score * LEVEL_MULT.get(level, 1.0) + 0.5), "correct": correct, "wrong": wrong, "best_combo": best}


def plausible(events: str, deck_size: int, elapsed: float) -> bool:
    correct = events.count("1")
    return (
        set(events) <= {"0", "1"}
        and elapsed <= DURATION_SECS + GRACE_SECS
        and correct <= deck_size
        and correct <= elapsed / MIN_SECS_PER_MATCH + 1
    )
