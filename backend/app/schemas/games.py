from datetime import datetime
from enum import Enum

from pydantic import BaseModel, Field


class GameMode(str, Enum):
    wordle = "wordle"
    multiple_choice = "multiple_choice"
    typing = "typing"
    matching = "matching"
    listening = "listening"
    sprint = "sprint"
    # "Cümle Kurma" (24 Eylül 2026, Madde 2 — üçüncü seçim) — bkz.
    # 084_sentence_building_mode.sql modül notu.
    sentence_building = "sentence_building"
    # Boşluk Doldurma / Doğru mu Yanlış mı / Kelime Zinciri (28 Eylül 2026,
    # kullanıcı isteği: "yeni oyun önerisi bekliyorum senden" -- üç yeni mod,
    # bkz. games.py modül docstring'indeki güncellenmiş liste).
    fill_blank = "fill_blank"
    true_false = "true_false"
    word_chain = "word_chain"
    # "Lingo" (26 Kasim 2026, kullanici istegi: "Lingo Turkiye" TRT1
    # formatindan uyarlama) -- bkz. 123_lingo_game_mode.sql modul notu.
    lingo = "lingo"
    # "Gramer Cümle Kurma" (23 Ekim 2026, Behçet'in kullanıcı isteği) —
    # sentence_building ile AYNI next-word/attempt akışı ama pool_source'a
    # BAĞLI DEĞİL -- her zaman game_grammar_sentences'tan beslenir (bkz.
    # 092_topic_translation_practice.sql modül notu).
    grammar_sentence = "grammar_sentence"
    # "Telaffuz" (Aralik 2026, kullanici istegi: Duolingo benzeri sesli
    # konusma) -- ikisi de typing/listening ile AYNI next-word/attempt
    # akisini kullanir (ek uc nokta yok); fark: cevap yazilmak yerine
    # cihazin konusma tanimasiyla SOYLENIR ve is_correct istemcide
    # hesaplanip /attempt'e gonderilir. Ses kaydi sunucuya GITMEZ.
    #   speaking     -> kelime seslendirilir (expo-speech), kullanici tekrar eder
    #   speak_recall -> anlam gosterilir, kullanici hedef dildeki kelimeyi soyler
    # Bkz. 142_speaking_game_modes.sql ve docs/telaffuz-plani.md.
    speaking = "speaking"
    speak_recall = "speak_recall"


class PoolSource(str, Enum):
    own = "own"        # kullanıcının kendi words tablosu (öğrendiği kelimeler)
    general = "general"  # general_word_pool (genel havuz)


class Direction(str, Enum):
    """multiple_choice modunda soru yönü. wordle modunda kullanılmaz (her zaman
    anlam gösterilip kelime bulunur)."""
    word_to_meaning = "word_to_meaning"  # kelime göster, anlamı bul (varsayılan)
    meaning_to_word = "meaning_to_word"  # anlamı göster, kelimeyi bul
    definition_to_word = "definition_to_word"  # İngilizce tanım göster, İngilizce kelimeyi bul
    # (Faz 2 — monolingual, en zor yön; sadece pool_source="general" ve
    # general_word_pool.definition dolu olan kelimelerle çalışır, çünkü
    # kullanıcının kendi "words" tablosunda İngilizce tanım tutulmaz.)


class GameSessionCreate(BaseModel):
    mode: GameMode
    pool_source: PoolSource = PoolSource.general
    direction: Direction = Direction.word_to_meaning
    # Sınav Listesi (15 Aralık 2026): yds/yokdil/ielts/toefl — yalnızca pool_source=general ile
    exam: str | None = None


class GameSessionResponse(BaseModel):
    id: str
    mode: str
    pool_source: str
    direction: str
    score: int
    xp_earned: int
    started_at: datetime
    ended_at: datetime | None = None


class GameWordOption(BaseModel):
    id: str
    text: str


class NextWordResponse(BaseModel):
    finished: bool = False
    # pool_source='own' ise word_id, 'general' ise general_word_id dolu olur
    word_id: str | None = None
    general_word_id: str | None = None
    word: str | None = None
    meaning: str | None = None
    example: str | None = None
    options: list[GameWordOption] | None = None  # multiple_choice modunda dolu
    direction: str | None = None  # multiple_choice modunda dolu
    # ── wordle (adam asmaca) moduna özel alanlar ──
    word_length: int | None = None
    revealed: str | None = None  # örn. "_ e _ _ e" (harf aralarında boşluk)
    max_wrong_guesses: int | None = None
    # ── lingo moduna özel alanlar (26 Kasım 2026) — bkz.
    # 123_lingo_game_mode.sql modül notu + GuessLetterResponse altındaki
    # LingoGuessRequest/LingoGuessResponse. Harf-harf değil TAM KELİME
    # tahmini — wordle (adam asmaca) ile aynı güvenlik modeli (kelime
    # metni istemciye asla erken gönderilmez), ama farklı geri bildirim.
    lingo_word_length: int | None = None
    lingo_locked: list[str | None] | None = None  # pozisyon başına kilitli (doğrulanmış) harf, yoksa None
    lingo_max_guesses: int | None = None
    lingo_guesses_used: int | None = None
    lingo_pot: int | None = None  # kalan "kasa" puanı — kelimeyi ne kadar erken bulursan o kadar yüksek kalır
    # 27 Kasım 2026 (Behçet'in format düzeltmesi): bu kelime 12 adımlık
    # LINGO_LENGTH_SEQUENCE'ın bir "bonus" basamağında mı ("3x4 → bonus →
    # 3x5 → bonus → final 4-5-6-7") — true ise tamamlama ödülü 2 katı.
    lingo_is_bonus: bool | None = None
    # 27 Kasim 2026 kullanici istegi -- her deneme icin 10 saniyelik sure
    # (yanlis/sure-asimi yeni bir 10 saniye baslatir) + final (4-5-6-7 harf)
    # bolumunde PAYLASILAN 120 saniyelik tek bir saat (kelimeler arasinda
    # SIFIRLANMAZ) + 7 harfliye gecmeden "hepsini riske at ya da bankaya
    # at" secimi (bkz. LINGO_FINAL_* sabitleri, lingo_guess, lingo_timeout,
    # lingo_final_choice).
    lingo_attempt_ends_at: datetime | None = None
    lingo_is_final: bool = False
    lingo_final_pot: int | None = None
    lingo_final_clock_ends_at: datetime | None = None
    lingo_awaiting_final_choice: bool = False
    lingo_final_result: str | None = None
    # "stage_won" (4/5 harfli final kelimesi bilindi) | "grand_prize_won"
    # (7 harfli bilindi) | "grand_prize_lost" (risk secilip 7 harflide
    # sure doldu -- tum final kasasi gitti) | "final_timeout" (4/5/6
    # harflide sure doldu -- o ana kadarki kasa kalir) | "banked"
    # (6 harfliden sonra bank secildi) | "risked" (6 harfliden sonra
    # risk secildi, 7 harfliye geciliyor)
    xp_awarded: int = 0
    leveled_up: bool = False
    new_level: int | None = None
    # ── sentence_building (cümle kurma) moduna özel alan ──
    # DOĞRU sırada gönderilir (word_to_meaning'de kelimenin kendisinin
    # gönderilmesiyle AYNI güven modeli) — istemci kendi karıştırır, kendi
    # kontrol eder.
    sentence_tokens: list[str] | None = None
    # ── grammar_sentence (gramer cümle kurma) moduna özel alanlar (23 Ekim
    # 2026) — exams.py::TopicTranslationQuestionItem ile AYNI hesaplama
    # sözleşmesi (prompt_sentence/correct_sentence question_type'a göre
    # sunucuda hesaplanır, istemci yöne göre dallanmaz). Bu alan adları
    # başka bir ajanla paylaşılan sözleşme — DEĞİŞTİRİLMEMELİ.
    grammar_sentence_id: str | None = None
    question_type: str | None = None  # "tr_en" | "en_tr"
    prompt_sentence: str | None = None
    correct_sentence: str | None = None
    acceptable_answers: list[str] | None = None
    word_hints: list[dict] | None = None
    topic_tag: str | None = None
    level: str | None = None


class AttemptCreate(BaseModel):
    word_id: str | None = None
    general_word_id: str | None = None
    # grammar_sentence modu (23 Ekim 2026) — word_id/general_word_id'nin
    # ÜÇÜNCÜ, birbirini dışlayan alternatifi (bkz. game_attempts_word_ref_check,
    # 092_topic_translation_practice.sql).
    grammar_sentence_id: str | None = None
    is_correct: bool
    attempts_count: int = Field(default=1, ge=1)
    time_taken_ms: int | None = None


class AttemptResponse(BaseModel):
    id: str
    is_correct: bool
    xp_awarded: int
    session_score: int
    leveled_up: bool
    new_level: int | None = None


class FinishSessionResponse(BaseModel):
    id: str
    mode: str
    pool_source: str
    score: int
    xp_earned: int
    started_at: datetime
    ended_at: datetime
    word_count: int
    correct_count: int


# ── Adam asmaca (wordle) moduna özel ────────────────────────────
class GuessLetterRequest(BaseModel):
    letter: str = Field(min_length=1, max_length=1)


class GuessLetterResponse(BaseModel):
    letter: str
    correct: bool
    revealed: str  # örn. "_ e _ _ e"
    guessed_letters: list[str]
    wrong_guesses: int
    max_wrong_guesses: int
    is_complete: bool  # kelime tamamen bulundu
    is_game_over: bool  # yanlış hakkı bitti, kelime bulunamadı
    word: str | None = None  # sadece tur bittiğinde (is_complete/is_game_over) dolu
    xp_awarded: int = 0
    leveled_up: bool = False
    new_level: int | None = None


class LingoGuessRequest(BaseModel):
    word: str = Field(min_length=1, max_length=12)


class LingoGuessResponse(BaseModel):
    """Lingo modunda tam-kelime tahmininin sonucu. `feedback` ve `locked`
    her zaman hedef kelimeyle AYNI uzunlukta dizilerdir; feedback[i] ∈
    {"correct", "present", "absent"} (Wordle tarzı), locked[i] ise bu
    turdaki TÜM tahminler boyunca kümülatif olarak kilitlenmiş (doğru
    pozisyonda doğrulanmış) harftir — bir sonraki tahmin için istemci
    bu pozisyonları önceden doldurup sadece kalanları sorabilir."""

    guess: str
    feedback: list[str]
    locked: list[str | None]
    guesses_used: int
    max_guesses: int
    pot: int
    is_complete: bool  # kelime tamamen bulundu
    is_game_over: bool  # tahmin hakkı/kasa bitti, kelime bulunamadı
    word: str | None = None  # sadece tur bittiğinde (is_complete/is_game_over) dolu
    xp_awarded: int = 0
    leveled_up: bool = False
    new_level: int | None = None
    lingo_is_bonus: bool = False
    lingo_attempt_ends_at: datetime | None = None
    lingo_is_final: bool = False
    lingo_final_pot: int | None = None
    lingo_final_clock_ends_at: datetime | None = None
    lingo_awaiting_final_choice: bool = False
    lingo_final_result: str | None = None
    # "stage_won" (4/5 harfli final kelimesi bilindi) | "grand_prize_won"
    # (7 harfli bilindi) | "grand_prize_lost" (risk secilip 7 harflide
    # sure doldu -- tum final kasasi gitti) | "final_timeout" (4/5/6
    # harflide sure doldu -- o ana kadarki kasa kalir) | "banked"
    # (6 harfliden sonra bank secildi) | "risked" (6 harfliden sonra
    # risk secildi, 7 harfliye geciliyor)


class LingoFinalChoiceRequest(BaseModel):
    """27 Kasim 2026 -- final bolumunde 6 harfli kelime cozulunce, 7 harfli
    "buyuk odul" kelimesine gecmeden once sorulan secim. 'risk': kalan sure
    icinde 7 harfliyi dener, kazanirsa final kasasi + buyuk odul XP'si
    verilir, kaybederse/sure dolarsa HER SEYI kaybeder. 'bank': final
    kasasindaki XP'yi hemen alir, 7 harfliyi hic denemez."""

    choice: str = Field(pattern="^(risk|bank)$")


# ── Zayıf zorluk seviyesi istatistiği (V2 madde #6 — Faz 2) ────────
class WeakDifficultyItem(BaseModel):
    difficulty_level: str
    total_count: int
    wrong_count: int
    accuracy_ratio: float


class WeakDifficultyResult(BaseModel):
    """GET /games/stats/weak-difficulty cevabı.

    exams.py::WeakTopicsResult'ın oyun tarafı analogu — ama "konu" (topic_tag)
    yerine "zorluk seviyesi" (difficulty_level) boyutunda: general_word_pool
    şemasında gramer konularındaki gibi bir topic/kategori sütunu yok, sadece
    difficulty_level (beginner/intermediate/advanced) var; oyun denemelerinin
    de büyük çoğunluğu (10 Eylül 2026 itibarıyla ~%95) general_word_pool
    kaynaklı (pool_source="general") olduğu için bu, gerçek veriyle çalışan
    tek anlamlı boyut."""

    period_days: int
    items: list[WeakDifficultyItem]
