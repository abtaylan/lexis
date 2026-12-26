"""
backend/app/services/daily_groups.py

D1 "Günlük Dört Grup": 16 kelime, 4 gizli kategori; her gün herkese aynı kategoriler.
Kelimeler general_word_pool'daki İngilizce başlıklardır, öğrenilen dile çevirileriyle gösterilir;
kategori adları istemcide (groupsStrings.ts). Veritabanı erişimi yok.
"""

import random
import re

CATEGORIES: dict[str, str] = {
    "fruit": "apple banana grape strawberry lemon peach pear cherry watermelon pineapple",
    "vegetable": "potato tomato onion carrot cabbage cucumber garlic spinach",
    "animal": "dog cat horse cow sheep lion tiger elephant bear wolf rabbit monkey goat fox",
    "body": "head hand foot ear nose mouth arm leg finger knee shoulder stomach",
    "family": "mother father sister brother son daughter uncle aunt cousin grandmother grandfather",
    "clothes": "shirt dress hat coat skirt jacket trousers sweater belt",
    "color": "red blue green yellow black white brown pink purple grey",
    "furniture": "table chair bed sofa wardrobe shelf mirror curtain lamp",
    "kitchen": "fork spoon knife cup bowl oven fridge",
    "job": "doctor teacher nurse engineer lawyer farmer police waiter artist",
    "weather": "rain snow wind cloud storm fog thunder lightning frost",
    "city": "hospital library museum market station airport restaurant hotel park church cinema",
    "vehicle": "car bus train ship bicycle boat taxi motorcycle",
    "school": "book pencil eraser notebook dictionary bag map",
    "drink": "water milk tea coffee juice lemonade",
    "emotion": "happy sad angry afraid surprised tired bored excited proud jealous shy lonely",
    "nature": "mountain river sea lake forest desert island valley hill beach cave volcano",
    "time": "hour minute century morning evening night week month year noon",
    "house": "bathroom bedroom garden roof wall window door floor stairs balcony garage ceiling",
    "food": "bread cheese egg rice soup butter honey sugar salt flour",
    "sea": "fish shark whale dolphin turtle",
    "material": "silver wood plastic stone leather cotton wool paper",
    "tech": "phone computer keyboard battery camera screen",
}

# Aynı güne düşerse bir kelime iki gruba da uyabilecek kategori çiftleri.
_CONFLICTS = [
    ("fruit", "vegetable"), ("fruit", "food"), ("vegetable", "food"), ("drink", "food"), ("drink", "fruit"),
    ("animal", "sea"), ("nature", "weather"), ("house", "furniture"), ("house", "kitchen"), ("furniture", "kitchen"),
    ("furniture", "school"), ("material", "school"), ("material", "clothes"), ("material", "nature"),
    ("material", "house"), ("city", "house"), ("food", "kitchen"),
]
CONFLICTS = {frozenset(c) for c in _CONFLICTS}

GROUPS = 4
SIZE = 4


def day_categories(day: str) -> list[str]:
    """Günün aday kategorileri: ilk dördü oynanır, gerisi çevirisi eksik dil için yedektir."""
    order = list(CATEGORIES)
    random.Random(f"groups-{day}").shuffle(order)
    picked: list[str] = []
    for key in order:
        if all(frozenset((key, other)) not in CONFLICTS for other in picked):
            picked.append(key)
    return picked


def words_of(keys: list[str]) -> list[str]:
    return [w for k in keys for w in CATEGORIES[k].split()]


def clean(meaning: str) -> str:
    """Havuz anlamının ilk karşılığı: parantez, virgül sonrası ve "…" kalıpları atılır."""
    text = re.sub(r"[(（][^()（）]*[)）]", "", meaning or "")
    return re.split(r"[,;/，；、。]", text)[0].strip(" .…")


def build(day: str, keys: list[str], texts: dict[str, str], meanings: dict[str, str]) -> list[dict]:
    """texts/meanings: {İngilizce kelime: hedef dilde / arayüz dilinde karşılığı}."""
    rng = random.Random(f"words-{day}")
    seen: set[str] = set()
    groups: list[dict] = []
    for key in keys:
        pool = CATEGORIES[key].split()
        rng.shuffle(pool)
        words, fresh = [], set()
        for w in pool:
            text = clean(texts.get(w, ""))
            low = text.casefold()
            if not text or len(text) > 18 or low in seen or low in fresh:
                continue
            fresh.add(low)
            words.append({"text": text, "meaning": clean(meanings.get(w, ""))})
            if len(words) == SIZE:
                break
        if len(words) == SIZE:
            seen |= fresh
            groups.append({"key": key, "words": words})
        if len(groups) == GROUPS:
            return groups
    return []
