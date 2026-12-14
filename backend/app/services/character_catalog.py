"""Karakterim katalogu (14 Aralık 2026) — web/src/lib/character.ts ile AYNI kimlikler ve XP eşikleri.

Kural: temel görünüm (ten, saç, renkler, ilk giysiler) ücretsiz ve açık; bazı aksesuar/giysi/masa eşyası toplam XP ile açılır.
Çocuk modundaki Lexo/Lexa giydirmesi (kid_tour_progress.outfit) AYRI bir sistemdir.
"""

# slot -> {seçenek_id: gerekli_toplam_xp}
CATALOG: dict[str, dict[str, int]] = {
    "skin": {"0": 0, "1": 0, "2": 0, "3": 0, "4": 0},
    "hairStyle": {"short": 0, "long": 0, "bun": 0, "twin": 0, "curly": 0, "bald": 0},
    "hairColor": {str(i): 0 for i in range(8)},
    "topStyle": {"tee": 0, "hoodie": 0, "sweater": 150, "jacket": 600, "vest": 1000},
    "topColor": {str(i): 0 for i in range(10)},
    "hat": {"none": 0, "cap": 0, "beanie": 200, "sunhat": 500, "crown": 3000},
    "glasses": {"none": 0, "round": 0, "square": 100, "shades": 400},
    "ears": {"none": 0, "headphones": 300, "catears": 1000},
    "deskItem": {"none": 0, "plant": 0, "mug": 0, "cactus": 250, "globe": 800},
}

DEFAULT_CONFIG: dict[str, str] = {
    "skin": "0",
    "hairStyle": "short",
    "hairColor": "0",
    "topStyle": "tee",
    "topColor": "0",
    "hat": "none",
    "glasses": "none",
    "ears": "none",
    "deskItem": "plant",
}


def normalize(config: dict | None) -> dict[str, str]:
    """Bilinmeyen alanları/seçenekleri atar, eksikleri varsayılanla doldurur."""
    out = dict(DEFAULT_CONFIG)
    for slot, val in (config or {}).items():
        if slot in CATALOG and str(val) in CATALOG[slot]:
            out[slot] = str(val)
    return out


def locked_items(config: dict[str, str], total_xp: int) -> list[str]:
    """Verilen yapılandırmada toplam XP'nin yetmediği parçaların 'slot:seçenek' listesi."""
    return [f"{s}:{v}" for s, v in config.items() if CATALOG[s][v] > total_xp]
