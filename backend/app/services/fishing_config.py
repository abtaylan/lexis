"""
services/fishing_config.py -- Olta Duellosu (mode='fishing') sabitleri ve
sisteme-karsi yol haritasi tanimi. TEK YERDEN YONETIM: rakamlari degistirmek
icin sadece burayi duzenle (docs/OLTA_DUELLOSU_PROJE.md, 15 Aralik 2026).
"""

import random

# Behcet'in onayli kararlari (15 Aralik 2026): mac 10 balik YA DA 3 dakika,
# hangisi once biterse; her kelimeye 10 saniye.
FISHING_ROUND_SECONDS = 10
FISHING_TARGET_FISH = 10          # toplam tutulan balik (iki oyuncu birlikte)
FISHING_MATCH_SECONDS = 180
# 180 sn / 10 sn = 18 tur: kimsenin tutmadigi (balik kacti) turlar da sure yer.
FISHING_MAX_ROUNDS = FISHING_MATCH_SECONDS // FISHING_ROUND_SECONDS

# Yanlis cevap: o oyuncuya kisa kilit (olta dolasir). Rakip hala cevaplayabilir.
FISHING_WRONG_LOCK_SECONDS = 1.8

# Balik turu -> puan. Kolay = kucuk balik 1, orta 2, zor 3, nadir altin balik 5.
FISHING_FISH_POINTS = {"small": 1, "medium": 2, "big": 3, "golden": 5}
FISHING_BAND_KIND = {"beginner": "small", "intermediate": "medium", "advanced": "big"}
FISHING_BANDS = ["beginner", "intermediate", "advanced"]

# Bot: (en az sn, en cok sn, dogruluk). kolay/orta/zor Behcet'in tablosu;
# 'usta' (yol haritasi 4-5. bolum) bu pass'te eklendi.
FISHING_BOT_PROFILE = {
    "kolay": (6.0, 9.0, 0.60),
    "orta": (3.0, 6.0, 0.80),
    "zor": (1.5, 3.0, 0.92),
    "usta": (1.0, 2.0, 0.96),
}

# Sisteme karsi yol haritasi: 5 bolum, bolum basina 5 dugum (her dugum bir mac).
# Ilk uc bolum bot kolay/orta/zor; 4. ve 5. bolum zorlugu ve golu (kelime
# dagilimi + altin balik sansi) artirir. "weights": beginner/intermediate/
# advanced kelime kademesi agirliklari.
FISHING_NODES_PER_STAGE = 5
FISHING_STAGES: list[dict] = [
    {"stage": 1, "key": "pond", "bot": "kolay", "weights": [0.60, 0.30, 0.10], "golden": 0.05},
    {"stage": 2, "key": "river", "bot": "orta", "weights": [0.40, 0.35, 0.25], "golden": 0.07},
    {"stage": 3, "key": "lake", "bot": "zor", "weights": [0.25, 0.40, 0.35], "golden": 0.08},
    {"stage": 4, "key": "deep", "bot": "usta", "weights": [0.15, 0.35, 0.50], "golden": 0.10},
    {"stage": 5, "key": "ocean", "bot": "usta", "weights": [0.05, 0.30, 0.65], "golden": 0.12},
]

DEFAULT_WEIGHTS = [0.40, 0.35, 0.25]
DEFAULT_GOLDEN_CHANCE = 0.08


def stage_config(stage: int) -> dict | None:
    for s in FISHING_STAGES:
        if s["stage"] == stage:
            return s
    return None


def bot_claim_offset(round_id: str, bot_id: str, difficulty: str) -> float | None:
    """Bot bu turda baligi KAC SANIYE sonra tutar (tur basindan itibaren)?
    None = turda hic tutamaz. Tamamen deterministik (round_id+bot_id tohumu)
    -- arka plan isi gerekmeden her cagri ayni plani hesaplar. Bot her
    denemede 'dusunme suresi' harcar; yanlisa duserse (1-dogruluk) insan gibi
    kilitlenir (FISHING_WRONG_LOCK_SECONDS) ve tekrar dener."""
    lo, hi, accuracy = FISHING_BOT_PROFILE.get(difficulty, FISHING_BOT_PROFILE["orta"])
    rng = random.Random(f"{round_id}:{bot_id}")
    t = 0.0
    while True:
        t += rng.uniform(lo, hi)
        if t >= FISHING_ROUND_SECONDS:
            return None
        if rng.random() < accuracy:
            return t
        t += FISHING_WRONG_LOCK_SECONDS
