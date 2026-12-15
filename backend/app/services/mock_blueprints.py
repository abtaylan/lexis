"""YDS / YÖKDİL deneme sınavı şablonları (15 Aralık 2026).

Resmi (ÖSYM kılavuzu): 80 soru, 180 dk, 5 şık, yanlış doğruyu götürmez, 100 üzerinden puan;
resmi soru TÜRÜ dağılımı yayımlanmaz. Aşağıdaki dağılım hazırlık kaynaklarındaki tipik dağılımdır
(yaklaşık) — arayüzde "tipik dağılım" olarak sunulur.
"""

TOTAL = 80
DURATION_MIN = 180
SHORT_TOTAL = 20
SHORT_DURATION_MIN = 45
MOCKS_PER_TYPE = 25
OPTION_IDS = ["a", "b", "c", "d", "e"]

# (kategori, soru sayısı, ortak metin grup boyutu; 1 = bağımsız)
YDS_BLUEPRINT: list[tuple[str, int, int]] = [
    ("vocab", 6, 1),
    ("grammar", 10, 1),
    ("cloze", 10, 5),
    ("sentence_completion", 10, 1),
    ("translation_en_tr", 3, 1),
    ("translation_tr_en", 3, 1),
    ("reading", 20, 5),
    ("dialogue", 5, 1),
    ("close_meaning", 4, 1),
    ("paragraph_completion", 4, 1),
    ("irrelevant_sentence", 5, 1),
]
# YÖKDİL: hazır (Gemini) denemelerde en sık görülen dağılım (16 Aralık 2026). Deneme dosyalarında dağılım birebir
# bu olmak zorunda değil (yalnızca YDS katı); canlı sınav yüklemesi bu dağılımı ister.
YOKDIL_BLUEPRINT: list[tuple[str, int, int]] = [
    ("vocab_grammar", 20, 1),
    ("cloze", 10, 5),
    ("sentence_completion", 11, 1),
    ("translation_en_tr", 3, 1),
    ("translation_tr_en", 3, 1),
    ("reading", 12, 3),
    ("dialogue", 4, 1),
    ("close_meaning", 4, 1),
    ("paragraph_completion", 6, 1),
    ("irrelevant_sentence", 7, 1),
]
# YÖKDİL deneme havuzunda kabul edilen kategoriler (dağılım serbest, toplam 80)
YOKDIL_ALLOWED = {c for c, _, _ in YOKDIL_BLUEPRINT}
BLUEPRINTS = {"yds": YDS_BLUEPRINT, "yokdil": YOKDIL_BLUEPRINT}
FIELDS = ("fen", "saglik", "sosyal")

CATEGORY_HELP = {
    "vocab": "Kelime bilgisi (eş anlam, phrasal verb, collocation)",
    "grammar": "Dil bilgisi (zaman, edat, bağlaç, yapı)",
    "vocab_grammar": "Kelime ve dil bilgisi",
    "cloze": "Cloze test (boşluk doldurma metni)",
    "sentence_completion": "Cümle tamamlama",
    "translation_en_tr": "Çeviri (yabancı dil → Türkçe)",
    "translation_tr_en": "Çeviri (Türkçe → yabancı dil)",
    "reading": "Okuduğunu anlama (paragraf)",
    "dialogue": "Diyalog tamamlama",
    "close_meaning": "Yakın anlamlı cümle",
    "paragraph_completion": "Paragraf tamamlama",
    "irrelevant_sentence": "Anlam bütünlüğünü bozan cümle",
}


def blueprint_for(exam_type: str) -> list[tuple[str, int, int]]:
    return BLUEPRINTS[exam_type]


def short_quota(exam_type: str) -> dict[str, int]:
    """20 soruluk kısa test: kategori başına en büyük kalan yöntemiyle oransal pay."""
    bp = blueprint_for(exam_type)
    raw = {c: n * SHORT_TOTAL / TOTAL for c, n, _ in bp}
    quota = {c: int(v) for c, v in raw.items()}
    left = SHORT_TOTAL - sum(quota.values())
    for c in sorted(raw, key=lambda k: raw[k] - quota[k], reverse=True)[:left]:
        quota[c] += 1
    return quota


def quota_from_counts(counts: dict[str, int], total: int = SHORT_TOTAL) -> dict[str, int]:
    """Bir denemenin gerçek kategori sayılarından 20 soruluk kısa test kotası (en büyük kalan yöntemi)."""
    n = sum(counts.values()) or 1
    raw = {c: k * total / n for c, k in counts.items()}
    quota = {c: int(v) for c, v in raw.items()}
    left = total - sum(quota.values())
    for c in sorted(raw, key=lambda k: raw[k] - quota[k], reverse=True)[:left]:
        quota[c] += 1
    return quota
