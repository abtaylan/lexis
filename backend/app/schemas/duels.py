from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.social import UserCard


class DuelCreate(BaseModel):
    """POST /duels gövdesi. learning_lang verilmezse kullanıcının profilindeki
    aktif öğrenme dili kullanılır (games.py::_get_profile_langs deseniyle
    tutarlı).

    mode (18 Eylül 2026 -- kullanıcı isteği "adam asmacada düello olmalı"):
    'multiple_choice' (varsayılan, mevcut tanım->kelime düellosu) veya
    'wordle' (adam asmaca düellosu -- aynı kelimede yarışarak harf tahmini,
    bkz. duels.py round-servis uçlarındaki mode dallanması). games.py'deki
    GameMode enum'uyla AYNI sözleşim ama burada string olarak tutuluyor ki
    DuelCreate, games.py şemalarına bağımlı olmasın (mevcut kod tabanı
    deseniyle tutarlı, DB tarafında zaten aynı public.game_mode enum'u)."""

    learning_lang: str | None = None
    mode: str = Field(default="multiple_choice", pattern="^(multiple_choice|wordle|lingo|fishing)$")
    max_players: int = Field(default=8, ge=2, le=20)
    round_count: int = Field(default=10, ge=1, le=50)


class DuelParticipantItem(BaseModel):
    user_id: str
    username: str | None = None
    avatar_url: str | None = None
    score: int
    joined_at: datetime
    left_at: datetime | None = None


class DuelResponse(BaseModel):
    id: str
    mode: str
    status: str
    learning_lang: str
    created_by: str
    max_players: int
    round_count: int
    created_at: datetime
    started_at: datetime | None = None
    ended_at: datetime | None = None
    participant_count: int = 0
    # Olta Düellosu (15 Aralık 2026) -- "sisteme karşı" yol haritasından
    # açılan maçta bölüm/düğüm; normal odada None.
    roadmap_stage: int | None = None
    roadmap_node: int | None = None


class DuelListResponse(BaseModel):
    items: list[DuelResponse]


class DuelStatusResponse(DuelResponse):
    """GET /duels/{id} cevabı — oda bilgisi + katılımcı listesi (canlı
    skor tablosu). Round içeriği (soru/doğru cevap) BİLİNÇLİ OLARAK bu
    yanıtta YOK — duel_rounds tablosunun RLS'i zaten client'a kapalı
    (bkz. migration 037), round-servis uçları ayrı bir alt-fazda (3e)
    eklenecek."""

    participants: list[DuelParticipantItem]


class DuelRoundPublic(BaseModel):
    """Round-servis uçlarının (Faz 3e) döndürdüğü İÇERİK — SADECE
    seçenekler, doğru cevap (correct_option) BİLİNÇLİ OLARAK burada YOK
    (bkz. duels.py round-servis uçları docstring'i / migration 037'nin
    RLS güvenlik notu ile aynı ilke: doğru cevap istemciye asla
    round bitmeden gönderilmez).

    Faz 3e ürün kararı (10 Eylül 2026): oda içindeki katılımcıların ana
    dili (native_lang) farklı olabileceği için sorular SADECE hedef
    dilde (games.py'deki "definition_to_word" yönüyle aynı desen: tanım
    gösterilir, doğru kelime 4 seçenekten bulunur) — ana dile hiç
    referans verilmiyor, matchmaking learning_lang'e göre kalıyor."""

    round_index: int
    mode: str = "multiple_choice"
    # multiple_choice alanları:
    definition: str | None = None
    options: list[str] | None = None
    # 27 Kasim 2026, kullanici istegi -- SADECE lingo modunda doldurulur
    # (digerleri BILEREK anlami hic gondermez, bkz. duels.py modul
    # docstring'i). Bu kullanicinin KENDI native_lang'ine gore (bkz.
    # _fetch_lingo_meaning) -- o dil icin ceviri yoksa null.
    meaning: str | None = None
    # wordle alanları (18 Eylül 2026) -- bu kullanıcının BU turdaki kendi
    # ilerlemesi (duel_answers.guessed_letters/wrong_guesses'ten). revealed,
    # games.py::_reveal_pattern ile AYNI formatta ("a p p _ _").
    revealed: str | None = None
    guessed_letters: list[str] | None = None
    wrong_guesses: int | None = None
    max_wrong_guesses: int | None = None
    # lingo alanlari (26 Kasim 2026 -- "sistemdeki kullanicilarla da
    # oynanacak" kullanici istegi uzerine duello fazi). lingo_guesses, bu
    # kullanicinin BU turda simdiye kadar gonderdigi tam-kelime tahminlerinin
    # tam gecmisi (her biri {"word":..., "feedback":[...]})-- istemci
    # sayfayi yeniden actiginda/katildiginda TUM tahmin tahtasini (Wordle
    # tarzi satirlari) buradan yeniden olusturabilsin diye (wordle
    # modundaki tek "revealed" string'inden farkli olarak burada TAM
    # gecmis donuluyor cunku Lingo'da tahminler tek harf degil, tam
    # kelime -- satir satir goruntulenmesi gerekir).
    lingo_word_length: int | None = None
    lingo_locked: list[str | None] | None = None
    lingo_guesses: list[dict] | None = None
    lingo_pot: int | None = None
    lingo_guesses_used: int | None = None
    lingo_max_guesses: int | None = None
    # 27 Kasım 2026 (Behçet'in format düzeltmesi) -- bu round 12 adımlık
    # LINGO_LENGTH_SEQUENCE'ın bir "bonus" basamağında mı (bkz.
    # 125_lingo_bonus_rounds.sql) -- true ise tamamlama ödülü 2 katı.
    lingo_is_bonus: bool | None = None
    # 27 Kasim 2026 -- deneme basina 10 sn sayac (kullanicinin kendi
    # istegi: "her kelime icin 10 saniye ... yanlis olursa 2. deneme icin
    # tekrardan 10 saniye baslayacak"). Round'un eski duz 60 sn'lik ortak
    # ends_at'i KALDIRILDI (lingo icin) -- bkz. duels.py submit_round_
    # guess_word / lingo_timeout. Bu alan BU KULLANICIYA ozel (duel_answers.
    # lingo_attempt_ends_at'ten), henuz hic tahmin yoksa round'un
    # started_at + 10 sn olarak hesaplanir (bkz. _round_public_response).
    lingo_attempt_ends_at: datetime | None = None
    # Olta Düellosu (mode='fishing', 15 Aralık 2026) -- soru alanları
    # (definition/options) multiple_choice ile AYNI; ek olarak balık bilgisi.
    # correct_option SADECE tur bittiyse (balık tutuldu veya süre doldu)
    # doldurulur -- tur sürerken doğru cevap asla gönderilmez.
    fish_kind: str | None = None
    fish_points: int | None = None
    winner_id: str | None = None
    won_at: datetime | None = None
    lock_until: datetime | None = None  # bu kullanıcının oltası kilitliyse bitiş
    server_now: datetime | None = None  # istemci saat farkını düzeltmek için
    correct_option: str | None = None
    fish_caught: int | None = None
    fish_target: int | None = None
    match_ends_at: datetime | None = None
    scores: dict[str, int] | None = None
    started_at: datetime | None = None
    ends_at: datetime | None = None


class DuelAnswerRequest(BaseModel):
    selected_option: str


class DuelAnswerResponse(BaseModel):
    is_correct: bool
    correct_option: str
    score: int


class DuelFishResponse(BaseModel):
    """POST /{duel_id}/rounds/fish cevabı (Olta Düellosu). caught=True ise
    balığı bu kullanıcı tuttu. locked=True: oltası kilitli (yanlış cevap veya
    kilit sürerken tekrar tıklama) -- lock_until'e kadar cevap geçersiz.
    round_over=True: tur zaten bitti (rakip tuttu) -- bu cevap geçersiz."""

    is_correct: bool
    caught: bool
    locked: bool = False
    lock_until: datetime | None = None
    round_over: bool = False
    winner_id: str | None = None
    fish_kind: str | None = None
    fish_points: int = 0
    correct_option: str | None = None
    score: int = 0
# ============================================================
# Faz 3f (10 Eylul 2026 kullanici istegi -- "arkadasa davet gonderme ekle")
# -- ozel (is_private) bir duello odasina arkadas daveti. challenges
# (016) ile AYNI ilke (sadece arkadaslar, notify_user bildirimi) ama
# challenges'in ASENKRON skor-karsilastirma modelini DEGIL, dogrudan
# mevcut CANLI duels/duel_participants akisini kullanir -- bkz.
# 050_duel_invites.sql migration yorumu.
# ============================================================
class DuelInviteCreate(BaseModel):
    """POST /duels/invite govdesi -- hedef kullanici adi + (opsiyonel)
    oda ayarlari. max_players varsayilan 2 (1'e 1 davet) ama daha
    kalabalik bir ozel oda icin yukseltilebilir (orn. birden fazla
    arkadasi ayni davetle degil, ayri davetlerle ayni duel_id'ye davet
    etmek -- accept sirasinda oda dolu degilse eklenir)."""

    username: str
    mode: str = Field(default="multiple_choice", pattern="^(multiple_choice|wordle|lingo|fishing)$")
    max_players: int = Field(default=2, ge=2, le=8)
    round_count: int = Field(default=10, ge=1, le=50)


class DuelInviteItem(BaseModel):
    id: str
    duel_id: str
    status: str
    is_inviter: bool
    other_user: UserCard | None = None
    created_at: datetime
    responded_at: datetime | None = None


class DuelInvitesListResponse(BaseModel):
    items: list[DuelInviteItem]



# ============================================================
# Faz 3h (18 Eylul 2026 kullanici istegi -- "adam asmacada duello")
# -- mode='wordle' duellolarina ozel round-servis uclari.
# ============================================================
class DuelGuessLetterRequest(BaseModel):
    letter: str = Field(min_length=1, max_length=1)


class DuelGuessLetterResponse(BaseModel):
    """POST /{duel_id}/rounds/guess-letter cevabi -- games.py::
    GuessLetterResponse ile AYNI alan adlari (istemci tarafinda tek-oyunculu
    adam asmaca ekraniyla ayni bilesenler yeniden kullanilabilsin diye),
    farki: is_round_over (bu KULLANICI icin bu tur bitti mi -- diger
    katilimcilar hala oynuyor olabilir) ve first_to_finish (yaris bonusu
    kazandi mi) alanlari."""

    letter: str
    correct: bool
    revealed: str
    guessed_letters: list[str]
    wrong_guesses: int
    max_wrong_guesses: int
    is_complete: bool
    is_round_over: bool
    word: str | None = None
    score: int
    first_to_finish: bool = False


# ============================================================
# Faz 3i (26 Kasim 2026 kullanici istegi -- "sadece sisteme karsi degil,
# sistemdeki kullanicilarla da oynanacak") -- mode='lingo' duellolarina
# ozel round-servis uclari. games.py::LingoGuessRequest/Response ile AYNI
# alan adlari (istemci tarafinda tek-oyunculu Lingo ekraniyla ayni
# bilesenler yeniden kullanilabilsin diye), farki: DuelGuessLetterResponse
# ile ayni ilkeyle is_round_over (bu KULLANICI icin bitti mi) ve
# first_to_finish (yaris bonusu) alanlari.
# ============================================================
class DuelLingoGuessRequest(BaseModel):
    word: str = Field(min_length=1, max_length=12)


class DuelLingoGuessResponse(BaseModel):
    guess: str
    feedback: list[str]
    locked: list[str | None]
    guesses_used: int
    max_guesses: int
    pot: int
    is_complete: bool
    is_round_over: bool
    word: str | None = None
    score: int
    first_to_finish: bool = False
    lingo_is_bonus: bool = False
    lingo_attempt_ends_at: datetime | None = None
