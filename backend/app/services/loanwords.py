"""
backend/app/services/loanwords.py

D4 "Ödünç Kelime Dedektifi": Türkçedeki alıntı kelimenin kaynak dilini ve hedef dildeki karşılığını bul.
Her satır: Türkçe kelime, kaynak dil, kaynak biçimi, havuzdaki İngilizce başlık. Veritabanı erişimi yok.
"""

import random

from app.services.daily_groups import clean

ROUNDS = 10
ORIGINS = ["ar", "fa", "fr", "it", "el"]
OPTIONS = 4

_RAW = {
    "ar": "kitap|كتاب (kitāb)|book; saat|ساعة (sāʿa)|clock; hediye|هدية (hadiyya)|gift; misafir|مسافر (musāfir)|guest;"
          " sokak|زقاق (zuqāq)|street; cümle|جملة (jumla)|sentence; ticaret|تجارة (tijāra)|trade; millet|ملة (milla)|nation;"
          " hürriyet|حرية (ḥurriyya)|freedom; adalet|عدالة (ʿadāla)|justice; sabır|صبر (ṣabr)|patience; zaman|زمان (zamān)|time;"
          " kalp|قلب (qalb)|heart; sabah|صباح (ṣabāḥ)|morning; dünya|دنيا (dunyā)|world; ruh|روح (rūḥ)|soul",
    "fa": "pencere|پنجره (panjere)|window; ayna|آینه (āyene)|mirror; şehir|شهر (šahr)|city; bahçe|باغچه (bāghche)|garden;"
          " dost|دوست (dūst)|friend; hafta|هفته (hafte)|week; pazar|بازار (bāzār)|market; meyve|میوه (mive)|fruit;"
          " sebze|سبزه (sabze)|vegetable; ateş|آتش (ātaš)|fire; rüzgâr|روزگار (rūzgār)|wind; peynir|پنیر (panir)|cheese;"
          " perşembe|پنجشنبه (panjšanbe)|thursday; hoca|خواجه (khāje)|teacher; duvar|دیوار (divār)|wall; köşe|گوشه (gūše)|corner",
    "fr": "kuaför|coiffeur|hairdresser; bagaj|bagage|luggage; bilet|billet|ticket; pantolon|pantalon|trousers;"
          " randevu|rendez-vous|appointment; müze|musée|museum; sinema|cinéma|cinema; duş|douche|shower; plaj|plage|beach;"
          " ceket|jaquette|jacket; otobüs|autobus|bus; tren|train|train; bisiklet|bicyclette|bicycle",
    "it": "fatura|fattura|invoice; fabrika|fabbrica|factory; lokanta|locanda|restaurant; fırtına|fortuna|storm;"
          " pusula|bussola|compass; kaptan|capitano|captain",
    "el": "kutu|κουτί (kutí)|box; anahtar|ανοιχτήρι (anihtíri)|key; kiraz|κεράσι (kerási)|cherry",
}

WORDS = [
    {"word": w.strip(), "origin": origin, "source": src.strip(), "en": en.strip()}
    for origin, raw in _RAW.items()
    for w, src, en in (item.split("|") for item in raw.split(";"))
]


def pick(rng: random.Random | None = None) -> list[dict]:
    rng = rng or random.Random()
    return rng.sample(WORDS, len(WORDS))


def build(picked: list[dict], answers: dict[str, str], meanings: dict[str, str], rng: random.Random | None = None) -> list[dict]:
    """answers/meanings: {İngilizce kelime: cevap dilinde / arayüz dilinde karşılığı}."""
    rng = rng or random.Random()
    usable = [(x, clean(answers.get(x["en"], ""))) for x in picked]
    usable = [(x, a) for x, a in usable if a]
    pool = list(dict.fromkeys(a for _, a in usable))
    if len(usable) < ROUNDS or len(pool) < OPTIONS:
        return []
    rounds = []
    for item, answer in usable[:ROUNDS]:
        options = [answer, *rng.sample([p for p in pool if p.casefold() != answer.casefold()], OPTIONS - 1)]
        rng.shuffle(options)
        origins = [item["origin"], *rng.sample([o for o in ORIGINS if o != item["origin"]], OPTIONS - 1)]
        rng.shuffle(origins)
        rounds.append({
            "word": item["word"], "source": item["source"], "origin": item["origin"], "origins": origins,
            "meaning": clean(meanings.get(item["en"], "")), "answer": answer, "options": options,
        })
    return rounds
