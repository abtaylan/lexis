"""
backend/app/api/routes/games.py

Kelime tahmin oyunu endpoint'leri.

İki kelime kaynağı desteklenir (pool_source):
- "own" -> kullanıcının kendi words tablosu (o an öğrendiği/eklediği kelimeler)
- "general" -> general_word_pool (genel, ortak kelime havuzu, seed script ile doldurulur)

Kaynak havuzun boyutu sabit/sınırlı değildir: next-word her çağrıda o session'da
daha önce sorulmamış kelimeler arasından canlı sorgu ile seçilir. "own" için
kullanıcı kelime ekledikçe havuz büyür; "general" için seed script tekrar
çalıştırılarak istenildiği kadar kelime eklenebilir.

Altı oyun modu desteklenir:
- "multiple_choice" -> kelime gösterilir, doğru anlamı 4 seçenekten seçilir.
  Bu modda ayrıca `direction` (yön) seçilebilir:
    - "word_to_meaning" (varsayılan): kelime gösterilir, anlamı bulunur.
    - "meaning_to_word": anlam gösterilir, doğru kelime 4 seçenekten bulunur.
    - "definition_to_word" (Faz 2, monolingual): öğrenilen dildeki tanım
      gösterilir, doğru kelime (aynı dilde) 4 seçenekten bulunur. Sadece
      pool_source="general" ile çalışır — kullanıcının kendi "words"
      tablosunda tanım metni tutulmaz, sadece general_word_pool.definition
      doldurulur (backfill, 10 dilin tamamı için mevcuttur — bkz. seed script).
      NOT (7 Eylül 2026 düzeltmesi): bu mod başlangıçta sadece İngilizce için
      tasarlanmıştı; UI metinleri "İngilizce tanım" diyordu ama backfill artık
      10 dilin tamamını kapsıyor — metinler dil-nötr hale getirildi (bkz.
      mobile/web dirDefinitionToWordDesc).
  Üç yönün de XP değeri farklıdır (definition_to_word en zor kabul edilir,
  meaning_to_word ondan biraz daha kolay, çünkü öğrenilen dildeki kelimeyi
  üretmeyi/tanımayı gerektirirler).
- "wordle" (adam asmaca) -> anlam gösterilir, kelimenin harfleri tek tek
  tahmin edilerek bulunmaya çalışılır (her zaman meaning->word yönünde;
  Türkçe anlamlar genelde virgülle ayrılmış birden fazla kelime içerdiği için
  harf-harf tahmin modeline uygun değildir). Aktif turun durumu (hangi kelime
  seçildi, hangi harfler tahmin edildi, kaç yanlış hak kaldı)
  game_sessions.state (jsonb) alanında tutulur.
- "typing", "matching", "listening", "sprint" (Faz 3) -> dördü de next-word/attempt
  akışını kullanır (word_to_meaning yönünde); ek uç nokta/şema gerekmez.
  Doğruluk kontrolü (is_correct) istemci tarafında hesaplanıp /attempt'e
  gönderilir (multiple_choice'taki gibi) — "matching" dahil: 4 Eylül 2026'dan
  itibaren yanlış eşleştirmeler de /attempt'e gönderiliyor (önceden sadece
  doğru eşleşme gönderiliyordu, bu bir XP sömürüsüne yol açıyordu — bkz.
  LEXIS_XP_YENI_KURALLAR.md). "listening" kelimeyi istemci üzerinde
  (expo-speech) seslendirir; "sprint" ise "typing" ile aynı akışı süre
  sınırlı (60 sn) kullanır. XP değerleri xp_service.XP_AMOUNTS içinde ayrıca
  tanımlıdır (game_typing, game_matching, game_listening, game_sprint).

Boşluk Doldurma / Doğru mu Yanlış mı / Kelime Zinciri (28 Eylül 2026, kullanıcı
isteği: "yeni oyun önerisi bekliyorum senden" — üç yeni mod):
- "fill_blank" (Boşluk Doldurma) -> next-word/attempt akışını kullanır (typing
  ile AYNI mantık: doğruluk kontrolü current.word ile karşılaştırma), tek
  farkı istemcinin `meaning` yerine `example` alanındaki cümlede kelimeyi
  boşluğa çevirip göstermesi. Örnek cümlesi olmayan kelimeler için (own
  havuzda) tercihen elenir; general havuzda örnek garantisi yok, istemci
  o durumda typing moduna düşer (meaning gösterir).
- "true_false" (Doğru mu Yanlış mı) -> multiple_choice'la BİREBİR aynı
  options/distractor mantığını paylaşır (next_word'de "multiple_choice" ile
  aynı dal); istemci, dönen options listesinden rastgele BİR seçeneği
  "iddia" olarak seçip (bazen doğru anlamı, bazen bir uzaklaştırıcıyı) kelime
  ile birlikte gösterir, kullanıcı Doğru/Yanlış der — doğruluk istemci
  tarafında (iddianın gerçek anlamla eşleşip eşleşmediğine bakılarak)
  hesaplanır.
- "word_chain" (Kelime Zinciri) -> SADECE pool_source="own" ile çalışır (bkz.
  create_session doğrulaması). Her next-word çağrısı, game_sessions.state
  içindeki required_letter alanına göre adayları o harfle başlayanlara
  daraltır (yoksa/aday kalmazsa filtresiz devam eder), seçilen kelimenin SON
  harfini bir SONRAKİ turun required_letter'ı olarak state'e yazar. Turun
  kendisi typing moduyla AYNI (current.meaning gösterilir, kelime yazılır,
  is_correct istemci tarafında hesaplanır) — zincir kısıtı sadece HANGİ
  kelimenin sorulacağını etkiler, doğruluk kontrolünü değil.

"Gramer Cümle Kurma" (23 Ekim 2026, Behçet'in kullanıcı isteği):
- "grammar_sentence" -> sentence_building/typing'le AYNI next-word/attempt
  akışı, ama pool_source'a (own/general) BAĞLI DEĞİL -- words/general_word_pool
  yerine her zaman AYRI bir tablodan (game_grammar_sentences) beslenir, bu
  yüzden next_word()'de own/general dallanmasının TAMAMEN DIŞINDA ele alınır
  ve create_session'da pool_source için özel bir doğrulama/kısıtlama YOK
  (istemci ne gönderirse göndersin kabul edilir). Her satır bir
  native_sentence/target_sentence çifti + question_type ("tr_en"/"en_tr")
  taşır; hangisinin "soru" hangisinin "doğru cevap" olduğu SUNUCUDA
  hesaplanır (bkz. NextWordResponse.prompt_sentence/correct_sentence) --
  istemci yöne göre dallanmaz, hep prompt_sentence'ı gösterip
  acceptable_answers'a karşı serbest-metin kontrolü yapar (typing/fill_blank
  ile AYNI güven modeli). game_attempts'te word_id/general_word_id'nin
  ÜÇÜNCÜ, birbirini dışlayan alternatifi olan grammar_sentence_id kullanılır
  (bkz. 092_topic_translation_practice.sql). Aynı içerik şekli (native/target
  sentence, question_type, grammar_note, acceptable_answers, word_hints),
  Gramer Rehberi'nin "Pratik yap" ekranında topic_tag'e göre hedefli çalışma
  için AYRI bir tablodan (topic_translation_questions, bkz. exams.py) da
  sunulur -- ikisi aynı şekli paylaşır ama bağımsız tablolardır.

XP KURALI ("İlk Doğru Deneme", 4 Eylül 2026): /attempt endpoint'i, bir kelime
için XP vermeden önce bu session'da o kelime için DAHA ÖNCE kaydedilmiş bir
deneme olup olmadığını kontrol eder (bkz. _prior_attempt_count). Varsa —
yanlış bilinip sonra doğru bulunmuş olsa bile — XP verilmez, sadece skor
sayılır. İstemcinin gönderdiği attempts_count alanına güvenilmez; gerçek
sayı sunucudaki game_attempts kayıtlarından türetilir. Detay:
LEXIS_XP_YENI_KURALLAR.md
"""

import logging
import random
import re
from contextvars import ContextVar
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException

from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.schemas.games import (
    AttemptCreate,
    AttemptResponse,
    Direction,
    FinishSessionResponse,
    GameMode,
    GameSessionCreate,
    GameSessionResponse,
    GameWordOption,
    GuessLetterRequest,
    GuessLetterResponse,
    LingoFinalChoiceRequest,
    LingoGuessRequest,
    LingoGuessResponse,
    NextWordResponse,
    PoolSource,
    WeakDifficultyItem,
    WeakDifficultyResult,
)
from app.services import entitlements
from app.services.dictionary_providers.pos_labels import localize_pos
from app.services.spaced_repetition import calculate_next_review
from app.services.streak import update_streak
from app.services.weak_categories_service import get_weak_difficulty_levels
from app.services.xp_service import award_xp

logger = logging.getLogger(__name__)

router = APIRouter()


# --- Sınav Listesi (15 Aralık 2026): sınav kelimeleri general_word_pool'da is_active=false + exam_tags ile durur.
# Oturumun `exam` değeri varsa havuz sorguları yalnızca o sınavın kelimelerini, yoksa yalnızca aktif genel havuzu görür.
from app.services.exam_cards_seed import ALL_EXAM_CODES

EXAM_POOL_CODES = ALL_EXAM_CODES
EXAM_UNSUPPORTED_MODES = {"sentence_building", "fill_blank"}  # örnek cümle gerektirir; sınav kartlarında örnek yok
_EXAM: ContextVar[str | None] = ContextVar("games_exam", default=None)


def _act() -> bool:
    return _EXAM.get() is None


def _tags() -> list[str]:
    e = _EXAM.get()
    return [e] if e else []


# Tek seferde çekilecek aday kelime sayısı üst sınırı (performans içindir,
# oyunun toplam kelime sayısını SINIRLAMAZ — havuzdaki her kelime, session
# başına en fazla bir kez sorulana kadar sırayla erişilebilir olmaya devam eder).
CANDIDATE_FETCH_LIMIT = 500
DISTRACTOR_FETCH_LIMIT = 30

# Adam asmaca (wordle) modu için izin verilen yanlış tahmin hakkı
MAX_WRONG_GUESSES = 6

# Lingo modu sabitleri (26 Kasim 2026, guncelleme 27 Kasim 2026) -- bkz.
# 123_lingo_game_mode.sql + 125_lingo_bonus_rounds.sql. Behcet'in 27 Kasim
# 2026 duzeltmesi uzerine, dizi artik GERCEK TRT1 "Lingo Turkiye" formatina
# BIREBIR uyuyor: 3x4 harf -> bonus(4 harf) -> 3x5 harf -> bonus(5 harf) ->
# final bolumu: 4,5,6,7 harf sirayla. Her eleman (uzunluk, bonus_mu) ikilisi
# -- bonus adimini TAMAMLAYAN kullanici o turun kazancinin 2 katini alir
# (bkz. lingo_guess). Oturum bitmeyen bir akis oldugu icin dizi tekrar eder
# (indeks % len(dizi)) -- kullanici istedigi kadar oynayabilir.
LINGO_MAX_GUESSES = 5
LINGO_START_POT = 10
LINGO_BONUS_MULTIPLIER = 2
LINGO_LENGTH_SEQUENCE: list[tuple[int, bool]] = [
    (4, False), (4, False), (4, False), (4, True),
    (5, False), (5, False), (5, False), (5, True),
    (4, False), (5, False), (6, False), (7, False),
]
# 27 Kasim 2026 kullanici istegi -- "lingoda sure de olmasi lazim, her
# kelime icin 10 saniye": NORMAL (final disi) kelimelerde her TEK deneme
# 10 saniyeyle sinirli -- yanlis tahmin VEYA sure asimi yeni bir 10 saniye
# baslatir (bkz. lingo_guess / lingo_timeout). FINAL bolumunde (dizinin
# son 4 elemani: 4,5,6,7 harf -- indeks % 12 >= LINGO_FINAL_SEGMENT_START)
# bunun yerine TV formatindaki gibi PAYLASILAN, kelimeler arasinda
# SIFIRLANMAYAN 120 saniyelik TEK bir saat kullanilir; 6 harfliyi
# cozdukten sonra 7 harfliye (en degerli kelime) gecmeden once "hepsini
# riske at ya da kazandigini bankaya at" secimi sorulur (bkz.
# LingoFinalChoiceRequest, lingo_final_choice). Kullanicinin kendi
# ifadesiyle TRT1 "Lingo Turkiye" final bolumunun birebir ayni.
#
# BILINCLI SADELESTIRME: bu final/double-or-nothing yapisi su an SADECE
# tek-oyunculu (sisteme karsi) modda var -- duello modunda (duels.py)
# sadece 10 saniyelik deneme sayaci var, final/double-or-nothing yok.
# Sebep: duello turlari TUM katilimcilar icin ONCEDEN tek seferde uretilip
# (bkz. _generate_lingo_rounds) duel.current_round_index ile SENKRON
# ilerliyor -- "bankaya at" secen bir oyuncunun 7 harfli turu hic
# OYNAMAMASI gerekiyor ama diger oyuncu devam edebilmeli, bu da mevcut
# senkron-tur modeline ozenli bir yeniden tasarim gerektiriyor. Ayri bir
# is olarak ele alinacak.
LINGO_ATTEMPT_SECONDS = 10
LINGO_FINAL_SECONDS = 120
LINGO_FINAL_SEGMENT_START = 8  # LINGO_LENGTH_SEQUENCE[8:12] = final: 4,5,6,7 harf
LINGO_FINAL_WORD_XP = {4: 20, 5: 30, 6: 40}  # final'de 4/5/6 harfliyi cozunce kasaya eklenen XP
LINGO_FINAL_GRAND_PRIZE_XP = 100  # 7 harfliyi de cozerse kasaya EK olarak eklenen buyuk odul


def _get_profile_langs(user_id: str) -> tuple[str, str]:
    profile = (
        supabase_admin.table("profiles")
        .select("native_lang, learning_lang")
        .eq("id", user_id)
        .single()
        .execute()
    )
    data = profile.data or {}
    return data.get("learning_lang", "en"), data.get("native_lang", "tr")


def _get_current_level(user_id: str, learning_lang: str) -> str | None:
    """user_learning_languages.current_level'i okur (bkz. 079_user_level_
    tracking.sql / app/services/level_assessment_service.py -- periyodik
    olarak yukari/asagi guncellenen 'su anki' CEFR seviyesi). Satir yoksa
    veya hic placement yapilmamissa None doner -- bu durumda yeni kelime
    secimi bant filtresiz yapilir (bkz. _pick_band)."""
    rows = (
        supabase_admin.table("user_learning_languages")
        .select("current_level")
        .eq("user_id", user_id)
        .eq("learning_lang", learning_lang)
        .execute()
        .data
    ) or []
    return rows[0].get("current_level") if rows else None


# general_word_pool.difficulty_level 3 kademeli (beginner/intermediate/
# advanced) -- level_assessment_service.py'deki LEVEL_TO_BAND/BAND_ORDER ile
# AYNI esleme (bilerek kopyalandi, yukaridaki not).
# 2 Aralik 2026: havuz artik 5 CEFR seviyesi (A1/A2/B1/B2/C1, her biri 600
# kelime) iceriyor; bant secimi general_word_pool.cefr_level uzerinden.
# C2 kullanicilar C1 kelimeleriyle calisir (havuzda C2 yok).
_LEVEL_TO_BAND: dict[str, str] = {
    "a1": "A1", "a2": "A2",
    "b1": "B1", "b2": "B2",
    "c1": "C1", "c2": "C1",
}
_BAND_ORDER: list[str] = ["A1", "A2", "B1", "B2", "C1"]

# Kullanici istegi (18 Eylul 2026): "... diger seviyelerden kelimelere
# calismasi gerekecek" -- yani pratik SADECE kullanicinin kendi bandinda
# degil, komsu bantlardan da (agirlikli olarak) gelmeli. Kendi bandi %70,
# bir alt bant %20, bir ust bant %10 -- uc bantlarda (beginner/advanced)
# olmayan komsu bandin agirligi dusurulur ama kendi bandina EKLENMEZ (asagida
# sadece "adayi olan" bantlar tutulup weights yeniden normalize edilir --
# random.choices agirliklari otomatik normalize eder, elle toplam=1 sartina
# gerek yok).
_BAND_WEIGHTS: dict[str, float] = {"current": 0.70, "below": 0.20, "above": 0.10}


def _get_session(session_id: str, user_id: str) -> dict:
    result = (
        supabase_admin.table("game_sessions")
        .select("*")
        .eq("id", session_id)
        .eq("user_id", user_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Oyun oturumu bulunamadı.")
    return result.data[0]


# BUG FIX (27 Eylul 2026, kullanici bildirimi -- "Adam Asmaca oynarken
# bazen bir seyler ters gitti hatasi veriyor"): _attempted_ids() bu oturumda
# denenmis TUM kelime id'lerini SINIRSIZ donduruyordu, next_word()/
# _choose_general_word() bunlari `.not_.in_("id", attempted)` ile her
# next-word cagrisinda SORGUYA GERI GONDERIYORDU. Uzun bir oyun oturumunda
# (tek oturumda onlarca/yuzlerce tur) bu liste surekli buyudugu icin GET
# istegi olarak gonderilen sorgu URL'i (her UUID ~36 karakter) bir sure
# sonra PostgREST/Kong proxy'sinin varsayilan URL/header uzunlugu sinirini
# asip 414/sunucu hatasi olarak geri donuyordu -- istemci bunu jenerik
# "Bir seyler ters gitti" hatasiyla yakaliyordu (bkz. game.tsx loadNext()
# catch bloğu). Cozum: sadece SON ATTEMPTED_IDS_LIMIT denemeyi (en yeni
# `created_at` sirasiyla) tekrar-onleme filtresine sokuyoruz -- cok uzun
# bir oturumda cok eski bir kelimenin bir kez daha gelmesi (nadir, zararsiz)
# oyunun tamamen cokmesinden acikca daha iyi bir basarisizlik modu.
ATTEMPTED_IDS_LIMIT = 200


def _attempted_ids(session_id: str, field: str) -> list[str]:
    result = (
        supabase_admin.table("game_attempts")
        .select(f"{field}, created_at")
        .eq("session_id", session_id)
        .order("created_at", desc=True)
        .limit(ATTEMPTED_IDS_LIMIT)
        .execute()
    )
    return [row[field] for row in (result.data or []) if row.get(field)]


# ── Adaptif Ogrenme Motoru Madde 1 (24 Eylul 2026) -- tekrar + yeni karisimi ──
# Onaylanan tasarim: gunluk calisma = vadesi gelen SM-2 tekrarlari (%70) +
# yeni kelimeler (%30). Tekrar kelimeleri kullanicinin `words` tablosundaki
# next_review_at <= simdi olan kelimeleridir; genel havuz oturumunda bunlar
# general_word_pool'daki karsiliklari uzerinden sorulur (boylece
# game_attempts.general_word_id ve _sync_word_progress akisi degismez,
# SM-2 guncellemesi otomatik olur). Vadesi gelen kelime yoksa oturum
# tamamen yeni kelimelerle devam eder.
REVIEW_SHARE = 0.70
DUE_WORDS_FETCH_LIMIT = 100
KNOWN_WORDS_FETCH_LIMIT = 3000


def _due_word_texts(user_id: str, learning_lang: str) -> list[str]:
    now_iso = datetime.now(UTC).isoformat()
    rows = (
        supabase_admin.table("words")
        .select("word")
        .eq("user_id", user_id)
        .eq("source_lang", learning_lang)
        .neq("status", "archived")
        .lte("next_review_at", now_iso)
        .order("next_review_at")
        .limit(DUE_WORDS_FETCH_LIMIT)
        .execute()
        .data
    ) or []
    return [r["word"] for r in rows if r.get("word")]


def _known_word_texts(user_id: str, learning_lang: str) -> set[str]:
    rows = (
        supabase_admin.table("words")
        .select("word")
        .eq("user_id", user_id)
        .eq("source_lang", learning_lang)
        .limit(KNOWN_WORDS_FETCH_LIMIT)
        .execute()
        .data
    ) or []
    return {r["word"].strip().lower() for r in rows if r.get("word")}


def _general_pool_query(learning_lang: str, native_lang: str, attempted: list[str], direction: str):
    query = (
        supabase_admin.table("general_word_pool")
        .select("id, word, meaning, example, definition, difficulty_level, cefr_level, part_of_speech")
        .eq("source_lang", learning_lang)
        .eq("target_lang", native_lang)
        .eq("is_active", _act()).contains("exam_tags", _tags())
    )
    if attempted:
        query = query.not_.in_("id", attempted)
    if direction == Direction.definition_to_word.value:
        # Sadece tanımı backfill edilmiş kelimeler bu yönde sorulabilir.
        query = query.not_.is_("definition", "null")
    return query


def _band_count(
    learning_lang: str, native_lang: str, attempted: list[str], direction: str, band: str | None
) -> int:
    query = (
        supabase_admin.table("general_word_pool")
        .select("id", count="exact")
        .eq("source_lang", learning_lang)
        .eq("target_lang", native_lang)
        .eq("is_active", _act()).contains("exam_tags", _tags())
    )
    if attempted:
        query = query.not_.in_("id", attempted)
    if direction == Direction.definition_to_word.value:
        query = query.not_.is_("definition", "null")
    if band:
        query = query.eq("cefr_level", band)
    return query.limit(1).execute().count or 0


def _pick_band(current_level: str | None) -> str | None:
    """current_level'e gore agirlikli bant secer (kendi %70 / alt %20 /
    ust %10 -- _BAND_WEIGHTS). Seviye bilinmiyorsa None (bant filtresi yok)."""
    band = _LEVEL_TO_BAND.get(current_level or "")
    if band is None:
        return None
    idx = _BAND_ORDER.index(band)
    options: list[tuple[str, float]] = [(band, _BAND_WEIGHTS["current"])]
    if idx > 0:
        options.append((_BAND_ORDER[idx - 1], _BAND_WEIGHTS["below"]))
    if idx < len(_BAND_ORDER) - 1:
        options.append((_BAND_ORDER[idx + 1], _BAND_WEIGHTS["above"]))
    bands, weights = zip(*options)
    return random.choices(bands, weights=weights, k=1)[0]


def _random_window(
    learning_lang: str, native_lang: str, attempted: list[str], direction: str, band: str | None
) -> list[dict]:
    """Bant icinden RASTGELE bir ofsetle CANDIDATE_FETCH_LIMIT'lik pencere
    ceker.

    24 Eylul 2026 HATA DUZELTMESI: eskiden aday sorgusu siralamasiz
    .limit(CANDIDATE_FETCH_LIMIT) ile yapiliyordu -> Postgres her seferinde
    AYNI fiziksel ilk satirlari donduruyordu. Uretimde en-tr cevaplarinin
    %60'i havuzun ilk 200 satirindan geliyordu, 1.322 kelimenin sadece
    501'i hic gorulmustu. Ayni kelimelerin tekrar tekrar gelmesi hem
    cesitliligi oldurur hem de dogruluk oranini sisirip seviye
    degerlendirmesini yaniltir."""
    total = _band_count(learning_lang, native_lang, attempted, direction, band)
    if total == 0:
        return []
    offset = random.randint(0, max(0, total - CANDIDATE_FETCH_LIMIT))
    query = _general_pool_query(learning_lang, native_lang, attempted, direction)
    if band:
        query = query.eq("cefr_level", band)
    return (
        query.order("id").range(offset, offset + CANDIDATE_FETCH_LIMIT - 1).execute().data
    ) or []


# "Cumle Kurma" (24 Eylul 2026, Madde 2 -- ucuncu secim) icin sabitler --
# general_word_pool.example zaten dogal kaynak (Cambridge-tabanli seed,
# oturumda canli SQL ile dogrulandi: 9 dilde toplam binlerce "temiz" -- kisa,
# tam, egik cizgi/parantez/esittir icermeyen -- ornek cumle var). Cok kisa
# ornekler (2-3 kelime) yeterince "kurulacak" bir cumle olmuyor, cok uzunlar
# (10+) mobilde tek satira/ekrana sigmiyor.
SENTENCE_MIN_WORDS = 4
SENTENCE_MAX_WORDS = 9

# 30 Kasim 2026: ja/zh yazisinda kelimeler bosluksuz -- split() tum cumleyi TEK
# token yapiyordu (ve uzunluk filtresi 0 sonuc donduruyordu). Bu dillerde token
# = tek karakter (kapanis noktalamasi onceki karaktere eklenir); uzunluk
# siniri karakter sayisiyla olculur. ko bosluklu yazildigi icin split() kalir.
CJK_NOSPACE_LANGS = {"ja", "zh"}
SENTENCE_MIN_CJK_TOKENS = 6
SENTENCE_MAX_CJK_TOKENS = 16
_CJK_TRAILING_PUNCT = "。、！？，．」』）…"


def _sentence_tokens(text: str | None, lang: str | None) -> list[str]:
    text = (text or "").strip()
    if lang in CJK_NOSPACE_LANGS:
        tokens: list[str] = []
        for ch in text:
            if ch.isspace():
                continue
            if tokens and ch in _CJK_TRAILING_PUNCT:
                tokens[-1] += ch
            else:
                tokens.append(ch)
        return tokens
    return text.split()


def _sentence_length_ok(text: str | None, lang: str | None) -> bool:
    n = len(_sentence_tokens(text, lang))
    if lang in CJK_NOSPACE_LANGS:
        return SENTENCE_MIN_CJK_TOKENS <= n <= SENTENCE_MAX_CJK_TOKENS
    return SENTENCE_MIN_WORDS <= n <= SENTENCE_MAX_WORDS


def _example_contains_word(example: str, word: str) -> bool:
    """Örnek cümlede hedef kelime geçiyor mu (boşluk doldurma için). Latin
    alfabesinde tam kelime; Arapça/Japonca gibi word-boundary'nin çalışmadığı yazılarda
    düz (büyük/küçük harf duyarsız) alt dize kontrolü."""
    if not example or not word:
        return False
    ex, w = example.lower(), word.lower().strip()
    if not w:
        return False
    if re.search(r"\b" + re.escape(w) + r"\b", ex):
        return True
    return (not w.isascii()) and w in ex


def _choose_sentence_word(learning_lang: str, native_lang: str, attempted: list[str]) -> dict | None:
    """sentence_building modu icin TEMIZ (kisa, tam, alternatif/aciklama
    icermeyen) bir ornek cumleye sahip kelime secer. _random_window'daki
    AYNI "rastgele ofsetli pencere" deseni (Postgres'in her seferinde ayni
    fiziksel ilk satirlari donmesini onlemek icin, bkz. o fonksiyonun 24
    Eylul 2026 hata duzeltmesi notu)."""
    query = (
        supabase_admin.table("general_word_pool")
        .select("id, word, meaning, example")
        .eq("source_lang", learning_lang)
        .eq("target_lang", native_lang)
        .eq("is_active", _act()).contains("exam_tags", _tags())
        .not_.is_("example", "null")
        .not_.like("example", "%/%")
        .not_.like("example", "%(%")
        .not_.like("example", "%=%")
    )
    if attempted:
        query = query.not_.in_("id", attempted)

    count_query = (
        supabase_admin.table("general_word_pool")
        .select("id", count="exact")
        .eq("source_lang", learning_lang)
        .eq("target_lang", native_lang)
        .eq("is_active", _act()).contains("exam_tags", _tags())
        .not_.is_("example", "null")
        .not_.like("example", "%/%")
        .not_.like("example", "%(%")
        .not_.like("example", "%=%")
    )
    if attempted:
        count_query = count_query.not_.in_("id", attempted)
    total = count_query.limit(1).execute().count or 0
    if total == 0:
        return None

    offset = random.randint(0, max(0, total - CANDIDATE_FETCH_LIMIT))
    rows = (
        query.order("id").range(offset, offset + CANDIDATE_FETCH_LIMIT - 1).execute().data
    ) or []

    candidates = [
        r for r in rows
        if _sentence_length_ok(r.get("example"), learning_lang)
    ]
    if not candidates:
        return None
    return random.choice(candidates)


def _choose_grammar_sentence(
    learning_lang: str, native_lang: str, attempted: list[str]
) -> dict | None:
    """"Gramer Cümle Kurma" modu (23 Ekim 2026, bkz. GameMode.grammar_sentence
    yorumu) için cümle seçer.

    29 Kasim 2026: 13 dilin tum cift kombinasyonlari icin yeniden yazildi.
    Cumleler artik dil-bagimsiz bir "kavram" (game_grammar_sentences satiri,
    topic_tag + level) + o kavramin her dildeki karsiligi
    (game_grammar_sentence_translations, bkz. migration 130) olarak
    tutuluyor. pick_grammar_sentence() SQL fonksiyonu, kullanicinin hem
    ogrenilen hem ana dilinde yayinlanmis karsiligi olan rastgele bir
    kavram secer; yon (ana dil -> ogrenilen dil / tersi) burada %50/%50
    rastgele belirlenir (eskiden tr_en/en_tr satirlari ayri ayri
    tutuluyordu). word_hints: ceviri satirlarindaki ipucu listeleri indeks
    hizali; phrase=ogrenilen dil, translation=ana dil.
    Kullanicinin dil ciftinde henuz icerik yoksa None doner."""
    rows = (
        supabase_admin.rpc(
            "pick_grammar_sentence",
            {
                "p_learning": learning_lang,
                "p_native": native_lang,
                "p_attempted": attempted or [],
            },
        )
        .execute()
        .data
    ) or []
    if not rows:
        return None
    r = rows[0]
    native_to_learning = random.random() < 0.5
    learning_hints = r.get("learning_hints") or []
    native_hints = r.get("native_hints") or []
    word_hints = [
        {"phrase": ph, "translation": tr}
        for ph, tr in zip(learning_hints, native_hints)
        if ph and tr
    ]
    if native_to_learning:
        question_type = f"{native_lang}_{learning_lang}"
        prompt_sentence = r["native_sentence"]
        correct_sentence = r["learning_sentence"]
    else:
        question_type = f"{learning_lang}_{native_lang}"
        prompt_sentence = r["learning_sentence"]
        correct_sentence = r["native_sentence"]
    return {
        "id": r["id"],
        "topic_tag": r.get("topic_tag"),
        "level": r.get("level"),
        "question_type": question_type,
        "prompt_sentence": prompt_sentence,
        "correct_sentence": correct_sentence,
        "acceptable_answers": [],
        "word_hints": word_hints,
    }


def _choose_general_word(
    user_id: str,
    learning_lang: str,
    native_lang: str,
    attempted: list[str],
    direction: str,
) -> dict | None:
    # 1) Vadesi gelen tekrar kelimesi (%70 olasilikla)
    if random.random() < REVIEW_SHARE:
        due = _due_word_texts(user_id, learning_lang)
        if due:
            review_candidates = (
                _general_pool_query(learning_lang, native_lang, attempted, direction)
                .in_("word", due)
                .limit(CANDIDATE_FETCH_LIMIT)
                .execute()
                .data
            ) or []
            if review_candidates:
                return random.choice(review_candidates)

    # 2) Yeni kelime: seviyeye gore agirlikli bant + rastgele pencere,
    #    kullanicinin kelime hazinesinde zaten olanlar tercihen elenir.
    current_level = _get_current_level(user_id, learning_lang)
    band = _pick_band(current_level)
    candidates = _random_window(learning_lang, native_lang, attempted, direction, band)
    if not candidates and band is not None:
        candidates = _random_window(learning_lang, native_lang, attempted, direction, None)
    if not candidates:
        return None
    known = _known_word_texts(user_id, learning_lang)
    fresh = [c for c in candidates if (c.get("word") or "").strip().lower() not in known]
    return random.choice(fresh or candidates)


def _choose_word_by_length(
    learning_lang: str, native_lang: str, length: int, attempted: list[str]
) -> dict | None:
    """Lingo modu icin TAM OLARAK `length` harfli bir genel havuz kelimesi
    secer. PostgREST'te hesaplanmis (length()) bir filtre yok -- bunun
    yerine SQL LIKE deseninde `_` tek bir karaktere denk geldigi icin,
    `length` adet alt cizgiden olusan bir desen (ornegin 5 harf icin
    "_____") TAM OLARAK o uzunluktaki kelimeleri eslestirir (ne fazlasini
    ne azini). Birden fazla kelimeden olusan / bosluklu girisler bu
    yuzden -- bilincli olarak -- hic eslesmez (Lingo tek kelimelik bir
    oyun)."""
    pattern = "_" * length
    candidates = (
        _general_pool_query(learning_lang, native_lang, attempted, Direction.word_to_meaning.value)
        .like("word", pattern)
        .limit(CANDIDATE_FETCH_LIMIT)
        .execute()
        .data
    ) or []
    if not candidates:
        return None
    return random.choice(candidates)


def _prior_attempt_count(
    session_id: str,
    word_id: str | None,
    general_word_id: str | None,
    grammar_sentence_id: str | None = None,
) -> int:
    """Bu session'da bu kelime için DAHA ÖNCE kaydedilmiş deneme sayısı.

    XP KURALI (4 Eylül 2026 — "İlk Doğru Deneme" kararı): XP sadece bu sayı
    0 iken (yani bu, o kelime için sunucunun gördüğü ilk deneme ise) verilir.
    İstemcinin gönderdiği `attempts_count` alanına KASITLI OLARAK güvenilmiyor
    (istemci taraflı sayaç manipülasyona açık) — gerçek sayı burada, sunucunun
    kendi `game_attempts` kayıtlarından sayılıyor. Bkz. LEXIS_XP_YENI_KURALLAR.md.

    23 Ekim 2026 -- grammar_sentence_id, grammar_sentence modu için
    word_id/general_word_id'nin ÜÇÜNCÜ, birbirini dışlayan alternatifi.
    """
    # NOT: `count="exact"` yerine kasıtlı olarak `.select(...).execute()` +
    # `len(result.data)` kullanılıyor — bu dosyadaki `_attempted_ids` ile
    # aynı, halihazırda kanıtlanmış desen (bkz. yukarısı); count parametresi
    # kurulu supabase-py sürümünde test edilmedi, riske girilmedi.
    query = supabase_admin.table("game_attempts").select("id").eq(
        "session_id", session_id
    )
    if word_id:
        query = query.eq("word_id", word_id)
    elif general_word_id:
        query = query.eq("general_word_id", general_word_id)
    else:
        query = query.eq("grammar_sentence_id", grammar_sentence_id)
    result = query.execute()
    return len(result.data or [])


def _build_options(correct_text: str, distractor_texts: list[str]) -> list[GameWordOption]:
    picks = random.sample(distractor_texts, min(3, len(distractor_texts)))
    texts = [correct_text] + picks
    random.shuffle(texts)
    return [GameWordOption(id=str(i), text=t) for i, t in enumerate(texts)]


def _reveal_pattern(word: str, guessed_letters: list[str]) -> str:
    """'apple', ['a','p'] -> 'a p p _ _' (harfler arasında boşlukla, kolay okunsun diye)."""
    guessed_lower = {g.lower() for g in guessed_letters}
    chars = []
    for ch in word:
        if not ch.isalpha() or ch.lower() in guessed_lower:
            chars.append(ch)
        else:
            chars.append("_")
    return " ".join(chars)


def _lingo_feedback(guess: str, target: str) -> list[str]:
    """Klasik Wordle/Lingo renk kodlamasi -- iki gecisli, TEKRARLANAN
    harfleri dogru sayan standart algoritma:
    1. gecis: pozisyonu tam dogru olanlari 'correct' isaretle, o harfi
       hedefin kullanilabilir havuzundan dus (tekrar sayilmasin).
    2. gecis: kalan harfler icin, hedefin kalan havuzunda VARSA
       'present', yoksa 'absent'.
    guess ile target ayni uzunlukta olmali (cagiran yerde dogrulanir --
    lingo_guess endpoint'i farkli uzunlugu 422 ile reddeder)."""
    n = len(target)
    result = ["absent"] * n
    pool: list[str | None] = list(target)
    for i in range(min(n, len(guess))):
        if guess[i] == pool[i]:
            result[i] = "correct"
            pool[i] = None
    for i in range(min(n, len(guess))):
        if result[i] == "correct":
            continue
        ch = guess[i]
        if ch in pool:
            result[i] = "present"
            pool[pool.index(ch)] = None
    return result


def _lingo_segment(word_index: int) -> tuple[bool, int]:
    """word_index (12'lik LINGO_LENGTH_SEQUENCE dongusundeki HAM indeks,
    % islemi bu fonksiyonun icinde yapilir) -> (is_final, final_stage).
    final_stage: 0=4 harf, 1=5 harf, 2=6 harf, 3=7 harf (buyuk odul) --
    final disindaysa -1 doner."""
    pos = word_index % len(LINGO_LENGTH_SEQUENCE)
    if pos < LINGO_FINAL_SEGMENT_START:
        return False, -1
    return True, pos - LINGO_FINAL_SEGMENT_START


def _fetch_word_text(word_id: str | None, general_word_id: str | None) -> str:
    # BUG FIX (27 Eylul 2026): `.single()` PostgREST'te 0 (veya 1'den fazla)
    # satir donerse `if not row.data` kontrolune HIC ULASMADAN supabase-py
    # tarafinda bir istisna (APIError) firlatir -- yani kelime silinmis/
    # gecersiz bir id'ye referans varsa (ornegin ayni anda calisan baska bir
    # temizlik islemi, ya da tutarsiz bir eski oturum state'i) bu fonksiyon
    # yakalanmayan bir 500 firlatiyordu (istemci bunu jenerik "Bir seyler
    # ters gitti" hatasi olarak gosteriyordu). Artik bu durum da temiz bir
    # 404'e ceviriliyor.
    try:
        if word_id:
            row = supabase_admin.table("words").select("word").eq("id", word_id).single().execute()
        else:
            row = (
                supabase_admin.table("general_word_pool")
                .select("word")
                .eq("id", general_word_id)
                .single()
                .execute()
            )
    except Exception:
        row = None
    if not row or not row.data:
        raise HTTPException(status_code=404, detail="Kelime bulunamadı.")
    return row.data["word"]


# KULLANICI İSTEĞİ (7 Eylül 2026): "hangi oyunu oynuyorsam kesinlikle benim
# doğru bildiğim kelimeler hazinemde olsun ... yanlış bildiklerim önüme
# tekrar düşsün". Önceden submit_attempt/guess_letter sadece game_attempts'e
# yazıp XP veriyordu; `words` tablosuna (kelime hazinesi + istatistikler +
# spaced repetition) HİÇ dokunmuyordu — bu yüzden oyunlarda doğru bilinen
# genel havuz kelimeleri hazineye hiç eklenmiyor, "own" havuzundaki
# kelimeler de oyun sırasında yanlış bilinse bile tekrar rotasyonuna
# girmiyordu (sadece flashcard/review endpoint'i spaced repetition
# güncelliyordu). Bu fonksiyon her attempt sonrası çağrılarak iki tabloyu
# tutarlı hale getirir:
#   - pool_source="own" (word_id dolu): kelime zaten hazinede — her denemede
#     calculate_next_review ile durumu güncellenir (yanlışsa "learning"a
#     döner ve next_review_at yakınlaşır -> flashcard'larda tekrar önüne düşer).
#   - pool_source="general" (general_word_id dolu): kelime hazinede yoksa
#     SADECE doğru bilindiğinde otomatik eklenir (kullanıcı isteği "doğru
#     bildiğim kelimeler" ile sınırlı); zaten hazindeyse (daha önce eklenmişse)
#     her denemede normal şekilde güncellenir.
def _sync_word_progress(
    user_id: str, word_id: str | None, general_word_id: str | None, is_correct: bool
) -> None:
    if word_id:
        existing = (
            supabase_admin.table("words")
            .select("*")
            .eq("id", word_id)
            .eq("user_id", user_id)
            .execute()
        ).data
        if not existing:
            return
        row = existing[0]
    else:
        pool_row = (
            supabase_admin.table("general_word_pool")
            # BUG FIX (3 Kasim 2026, kullanici bildirimi -- "Kelime Turune
            # Gore Ogrenme Orani grafigi duzgun degil gibi"): part_of_speech
            # burada SECILMIYORDU, bu yuzden oyun icinden (quiz/duello vb.)
            # havuzdan kullaniciya eklenen HER kelime word_type'siz (NULL)
            # kaliyordu -- havuzun cogu kelimesi boylece "Diger" kovasina
            # dusup tur bazli istatistik grafigini anlamsiz hale getiriyordu
            # (bkz. stats.py::get_analytics type_breakdown). part_of_speech
            # artik secilip asagida words.word_type'a kopyalaniyor.
            .select("word, meaning, example, definition, source_lang, target_lang, part_of_speech")
            .eq("id", general_word_id)
            .single()
            .execute()
        ).data
        if not pool_row:
            return

        existing = (
            supabase_admin.table("words")
            .select("*")
            .eq("user_id", user_id)
            .ilike("word", pool_row["word"])
            .eq("source_lang", pool_row["source_lang"])
            .execute()
        ).data
        if existing:
            row = existing[0]
            word_id = row["id"]
        elif is_correct:
            insert_row = {
                "user_id": user_id,
                "word": pool_row["word"],
                "meaning": pool_row["meaning"],
                "meaning_native": pool_row["meaning"],
                "meaning_target": pool_row.get("definition"),
                "example": pool_row.get("example"),
                "source_lang": pool_row["source_lang"],
                "target_lang": pool_row["target_lang"],
            }
            pos = pool_row.get("part_of_speech")
            if pos:
                # target_lang burada kullanicinin ANA dili (source_lang=
                # ogrenilen, target_lang=ana dil -- dosyanin basindaki
                # pool_source aciklamasiyla ayni konvansiyon).
                insert_row["word_type"] = pos
                insert_row["word_type_native"] = localize_pos(pos, pool_row["target_lang"])
            insert_row.update(calculate_next_review(insert_row, True))
            supabase_admin.table("words").insert(insert_row).execute()
            return
        else:
            # Yanlış bilindi ve kelime henüz hazinede değil -> eklenecek/
            # geri döndürülecek bir şey yok, sessizce çık.
            return

    supabase_admin.table("words").update(
        calculate_next_review(row, is_correct)
    ).eq("id", word_id).execute()


@router.post("/sessions", response_model=GameSessionResponse, status_code=201)
async def create_session(
    session_in: GameSessionCreate,
    current_user=Depends(get_current_user),
):
    entitlements.consume(current_user.id, "quiz_rounds")  # ücretsiz: günde 20 tur
    if (
        session_in.direction == Direction.definition_to_word
        and session_in.pool_source == PoolSource.own
    ):
        raise HTTPException(
            status_code=422,
            detail="Bu yön (tanımdan kelime bulma) sadece genel kelime havuzuyla kullanılabilir, "
            "kendi kelimelerinde tanım metni tutulmuyor.",
        )

    # Cümle Kurma (24 Eylül 2026, Madde 2) — sadece genel havuzla çalışır:
    # temiz/kısa örnek cümle filtresi general_word_pool'un Cambridge-tabanlı
    # seed verisine dayanıyor, kullanıcının kendi "words" tablosundaki
    # örnekler bu şekilde kürate edilmemiş.
    if session_in.mode == GameMode.sentence_building and session_in.pool_source == PoolSource.own:
        raise HTTPException(
            status_code=422,
            detail="Cümle kurma modu sadece genel kelime havuzuyla kullanılabilir.",
        )

    # Kelime Zinciri (28 Eylül 2026, üç yeni mod eklendi) — sadece kullanıcının
    # kendi kelime havuzuyla çalışır: zincir kısıtı (bir sonraki kelimenin bir
    # önceki kelimenin SON harfiyle başlaması) havuz genelinde harfe göre
    # filtreleme gerektiriyor; bu filtreleme "own" tablosunda ucuz (kullanıcı
    # başına kelime sayısı küçük), ama "general" havuzda (_choose_general_word
    # paylaşılan yardımcı fonksiyonu, SM-2 ağırlıklı seçim mantığına
    # dokunmadan harf filtresi eklemek invaziv/riskli olurdu) uygulamak çok
    # daha karmaşık olurdu.
    if session_in.mode == GameMode.word_chain and session_in.pool_source == PoolSource.general:
        raise HTTPException(
            status_code=422,
            detail="Kelime zinciri modu sadece kendi kelime havuzunuzla kullanılabilir.",
        )

    # 24 Eylul 2026 HATA DUZELTMESI: game_sessions.learning_lang hic
    # yazilmiyordu (uretimde son 30 gunun 202 oturumunun 0'inda dolu).
    # level_assessment_service.py oyun dogrulugunu TAM bu kolona gore
    # filtreledigi icin dinamik seviye degerlendirmesi hic veri bulamiyordu.
    learning_lang, native_for_exam = _get_profile_langs(current_user.id)
    exam = (session_in.exam or "").lower() or None
    if exam:
        if exam not in EXAM_POOL_CODES or session_in.pool_source != PoolSource.general:
            raise HTTPException(status_code=422, detail="Geçersiz sınav listesi.")
        if session_in.mode.value in EXAM_UNSUPPORTED_MODES or session_in.mode == GameMode.word_chain:
            raise HTTPException(status_code=422, detail="Bu oyun modu sınav listesiyle kullanılamaz.")
        have = (
            supabase_admin.table("general_word_pool").select("id", count="exact")
            .eq("source_lang", learning_lang).eq("target_lang", native_for_exam)
            .eq("is_active", False).contains("exam_tags", [exam]).limit(1).execute().count or 0
        )
        if have < 20:
            raise HTTPException(status_code=409, detail="Bu dil için sınav listesi yakında.")
    row = {
        "user_id": current_user.id,
        "exam": exam,
        "mode": session_in.mode.value,
        "pool_source": session_in.pool_source.value,
        "direction": session_in.direction.value,
        "score": 0,
        "xp_earned": 0,
        "learning_lang": learning_lang,
    }
    result = supabase_admin.table("game_sessions").insert(row).execute()
    if not result.data:
        raise HTTPException(status_code=500, detail="Oturum oluşturulamadı.")
    return result.data[0]


@router.get("/sessions/{session_id}/next-word", response_model=NextWordResponse)
async def next_word(
    session_id: str,
    current_user=Depends(get_current_user),
):
    session = _get_session(session_id, current_user.id)
    if session.get("ended_at"):
        raise HTTPException(status_code=400, detail="Oturum zaten bitmiş.")
    _EXAM.set(session.get("exam") or None)

    try:
        pool_source = session["pool_source"]
        mode = session["mode"]
        direction = session.get("direction", Direction.word_to_meaning.value)

        # "Gramer Cümle Kurma" (23 Ekim 2026, Behçet'in kullanıcı isteği) --
        # pool_source'a BAĞLI DEĞİL (create_session'da bu mod için özel bir
        # doğrulama/dallanma YOK, bkz. GameMode.grammar_sentence yorumu),
        # bu yüzden aşağıdaki own/general dallanmasının TAMAMEN DIŞINDA, en
        # üstte ele alınır -- her zaman game_grammar_sentences'tan beslenir.
        if mode == GameMode.grammar_sentence.value:
            attempted = _attempted_ids(session_id, "grammar_sentence_id")
            gs_learning_lang, gs_native_lang = _get_profile_langs(current_user.id)
            chosen = _choose_grammar_sentence(gs_learning_lang, gs_native_lang, attempted)
            if chosen is None:
                return NextWordResponse(finished=True)
            return NextWordResponse(
                finished=False,
                grammar_sentence_id=chosen["id"],
                question_type=chosen["question_type"],
                prompt_sentence=chosen["prompt_sentence"],
                correct_sentence=chosen["correct_sentence"],
                acceptable_answers=chosen.get("acceptable_answers") or [],
                word_hints=chosen.get("word_hints") or [],
                topic_tag=chosen.get("topic_tag"),
                level=chosen.get("level"),
            )

        # "Lingo" (26 Kasim 2026) -- grammar_sentence ile AYNI nedenle
        # (pool_source'a BAGLI DEGIL -- always general, length-constrained)
        # asagidaki own/general dallanmasinin TAMAMEN DISINDA, en ustte ele
        # alinir. Gizli kelime metni istemciye GONDERILMEZ (wordle modu ile
        # ayni guvenlik modeli) -- bkz. 123_lingo_game_mode.sql.
        if mode == GameMode.lingo.value:
            lingo_learning_lang, lingo_native_lang = _get_profile_langs(current_user.id)
            lingo_attempted = _attempted_ids(session_id, "general_word_id")
            lingo_state = session.get("state") or {}
            if lingo_state.get("lingo_awaiting_final_choice"):
                raise HTTPException(
                    status_code=400,
                    detail="Once final secimini yapin (risk/bank) -- /lingo/final/choice.",
                )
            word_index = int(lingo_state.get("lingo_word_index", 0))
            length, lingo_is_bonus = LINGO_LENGTH_SEQUENCE[word_index % len(LINGO_LENGTH_SEQUENCE)]
            lingo_chosen = _choose_word_by_length(
                lingo_learning_lang, lingo_native_lang, length, lingo_attempted
            )
            if lingo_chosen is None:
                # Bu uzunlukta havuzda kelime kalmadi -- bir sonraki
                # uzunluga gecip bir kez daha dene (dizi dongusel).
                word_index += 1
                length, lingo_is_bonus = LINGO_LENGTH_SEQUENCE[word_index % len(LINGO_LENGTH_SEQUENCE)]
                lingo_chosen = _choose_word_by_length(
                    lingo_learning_lang, lingo_native_lang, length, lingo_attempted
                )
            if lingo_chosen is None:
                return NextWordResponse(finished=True)

            now = datetime.now(UTC)
            is_final, final_stage = _lingo_segment(word_index)
            new_state = {
                "current_word_id": None,
                "current_general_word_id": lingo_chosen["id"],
                "lingo_guesses": [],
                "lingo_pot": LINGO_START_POT,
                "lingo_word_index": word_index + 1,
                "lingo_is_bonus": lingo_is_bonus,
            }
            attempt_ends_at: datetime | None = None
            final_clock_ends_at: datetime | None = None
            final_pot = 0
            if is_final:
                if final_stage == 0:
                    # Final'in ilk kelimesi (4 harf) -- saat ve kasa sifirdan baslar.
                    final_clock_ends_at = now + timedelta(seconds=LINGO_FINAL_SECONDS)
                    final_pot = 0
                else:
                    # 5/6/7 harf -- saat SIFIRLANMAZ, onceki asamadan devam eder
                    # (7 harfliye gecisteki "risk" secimi zaten /lingo/final/
                    # choice icinde kalan sureyle yeni bir ends_at kurup
                    # state'e yaziyor -- burada sadece aynen tasiniyor).
                    final_clock_ends_at = (
                        datetime.fromisoformat(lingo_state["lingo_final_clock_ends_at"])
                        if lingo_state.get("lingo_final_clock_ends_at")
                        else now + timedelta(seconds=LINGO_FINAL_SECONDS)
                    )
                    final_pot = int(lingo_state.get("lingo_final_pot", 0))
                new_state["lingo_final_clock_ends_at"] = final_clock_ends_at.isoformat()
                new_state["lingo_final_pot"] = final_pot
            else:
                attempt_ends_at = now + timedelta(seconds=LINGO_ATTEMPT_SECONDS)
                new_state["lingo_attempt_ends_at"] = attempt_ends_at.isoformat()
                # Savunma: final disi bir kelimeye gecerken eski final
                # state'inden artik bir seyi tasimiyoruz (normalde zaten
                # final_choice/timeout tarafindan temizlenmis olur).
                new_state["lingo_final_pot"] = 0
                new_state["lingo_final_clock_ends_at"] = None
                new_state["lingo_awaiting_final_choice"] = False

            supabase_admin.table("game_sessions").update({"state": new_state}).eq(
                "id", session_id
            ).execute()

            return NextWordResponse(
                finished=False,
                general_word_id=lingo_chosen["id"],
                meaning=lingo_chosen["meaning"],
                lingo_word_length=length,
                lingo_locked=[None] * length,
                lingo_max_guesses=LINGO_MAX_GUESSES,
                lingo_guesses_used=0,
                lingo_pot=LINGO_START_POT,
                lingo_is_bonus=lingo_is_bonus,
                lingo_attempt_ends_at=attempt_ends_at,
                lingo_is_final=is_final,
                lingo_final_pot=final_pot if is_final else None,
                lingo_final_clock_ends_at=final_clock_ends_at,
            )

        if pool_source == "own":
            attempted = _attempted_ids(session_id, "word_id")
            query = (
                supabase_admin.table("words")
                .select("id, word, meaning, meaning_native, example, next_review_at, source_lang, target_lang")
                .eq("user_id", current_user.id)
            )
            if attempted:
                query = query.not_.in_("id", attempted)
            candidates = (query.limit(CANDIDATE_FETCH_LIMIT).execute().data) or []

            if not candidates:
                return NextWordResponse(finished=True)

            # Kelime Zinciri (28 Eylül 2026) -- bir önceki turda seçilen kelimenin
            # SON harfiyle başlayan adaylara daraltılır (game_sessions.state.
            # required_letter, bkz. aşağıdaki state güncellemesi). İlk tur ya da
            # bu harfle başlayan HİÇ aday kalmamışsa (küçük kelime havuzlarında
            # olası), filtre uygulanmaz -- zincir o turda "sıfırlanmış" sayılır,
            # oyun asla tıkanmaz.
            if mode == "word_chain":
                chain_state = session.get("state") or {}
                required_letter = chain_state.get("required_letter")
                if required_letter:
                    filtered = [
                        c for c in candidates
                        if (c.get("word") or "").lower().startswith(required_letter)
                    ]
                    if filtered:
                        candidates = filtered

            # Boşluk Doldurma (28 Eylül 2026) -- cümle içi boşluk doldurma için
            # örnek cümlesi (example) olan kelimeler tercih edilir; hiç örnek
            # cümleli aday kalmazsa filtre uygulanmaz (istemci tarafında typing
            # moduyla aynı akışa (anlamdan kelime bulma) düşülür, bkz. mobile).
            if mode == "fill_blank":
                with_example = [c for c in candidates if c.get("example")]
                if with_example:
                    candidates = with_example

            # 24 Eylul 2026 -- kendi kelimelerinde de vadesi gelen SM-2
            # tekrarlari %70 olasilikla once sorulur.
            now_iso = datetime.now(UTC).isoformat()
            due = [c for c in candidates if c.get("next_review_at") and c["next_review_at"] <= now_iso]
            if due and random.random() < REVIEW_SHARE:
                chosen = random.choice(due)
            else:
                chosen = random.choice(candidates)
            meaning_text = chosen.get("meaning_native") or chosen.get("meaning")
            chosen_word_id = chosen["id"]
            chosen_general_word_id = None

            # Kelime Zinciri -- bu turda seçilen kelimenin SON harfi, bir SONRAKİ
            # next-word çağrısının gerektireceği ilk harf olarak state'e yazılır.
            if mode == "word_chain":
                next_required_letter = (chosen.get("word") or "")[-1:].lower()
                supabase_admin.table("game_sessions").update(
                    {"state": {"required_letter": next_required_letter}}
                ).eq("id", session_id).execute()
        else:
            # pool_source == "general"
            learning_lang, native_lang = _get_profile_langs(current_user.id)
            attempted = _attempted_ids(session_id, "general_word_id")
            if mode == "sentence_building":
                # 24 Eylul 2026, Madde 2 -- ucuncu secim: temiz (kisa, tam) bir
                # ornek cumleye sahip kelime secilir -- bkz. _choose_sentence_word().
                chosen = _choose_sentence_word(learning_lang, native_lang, attempted)
                if chosen is None:
                    return NextWordResponse(finished=True)
                meaning_text = chosen["meaning"]
            elif mode == "fill_blank":
                # 12 Ekim 2026 -- Boşluk Doldurma (seçenekli / harf dizmeli
                # varyantlar): cümlede boşluk açılabilmesi için hedef kelimeyi
                # İÇEREN temiz bir örnek cümle şart. Birkaç denemede bulunamazsa
                # sonuncusu kabul edilir (istemci boşluk açamazsa anlamı gösterir).
                chosen = None
                for _ in range(6):
                    cand = _choose_sentence_word(learning_lang, native_lang, attempted)
                    if cand is None:
                        break
                    chosen = cand
                    if _example_contains_word(cand.get("example") or "", cand.get("word") or ""):
                        break
                if chosen is None:
                    return NextWordResponse(finished=True)
                meaning_text = chosen["meaning"]
            else:
                # 24 Eylul 2026 -- Adaptif Ogrenme Motoru Madde 1: vadesi gelen
                # tekrarlar (%70) + seviyeye gore agirlikli, rastgele pencereden
                # yeni kelimeler (%30). Ayrinti: _choose_general_word().
                chosen = _choose_general_word(
                    current_user.id, learning_lang, native_lang, attempted, direction
                )
                if chosen is None:
                    return NextWordResponse(finished=True)
                meaning_text = (
                    chosen.get("definition") if direction == Direction.definition_to_word.value
                    else chosen["meaning"]
                )
            chosen_word_id = None
            chosen_general_word_id = chosen["id"]

        # ── wordle (adam asmaca) modu: kelime metni İSTEMCİYE GÖNDERİLMEZ ──
        # (her zaman meaning->word yönünde çalışır, direction alanı burada kullanılmaz)
        if mode == "wordle":
            new_state = {
                "current_word_id": chosen_word_id,
                "current_general_word_id": chosen_general_word_id,
                "guessed_letters": [],
                "wrong_guesses": 0,
            }
            supabase_admin.table("game_sessions").update({"state": new_state}).eq(
                "id", session_id
            ).execute()

            word_text = chosen["word"]
            return NextWordResponse(
                finished=False,
                word_id=chosen_word_id,
                general_word_id=chosen_general_word_id,
                meaning=meaning_text,
                word_length=len(word_text),
                revealed=_reveal_pattern(word_text, []),
                max_wrong_guesses=MAX_WRONG_GUESSES,
            )

        # ── sentence_building (cümle kurma) modu: DOĞRU sırada tokenlar
        # gönderilir (word_to_meaning'de kelimenin kendisinin gönderilmesiyle
        # AYNI güven modeli) -- istemci kendi karıştırır, kendi kontrol eder,
        # submit_attempt'e is_correct olarak kendi bildirir. ──
        if mode == "sentence_building":
            return NextWordResponse(
                finished=False,
                general_word_id=chosen_general_word_id,
                meaning=meaning_text,
                example=chosen.get("example"),
                sentence_tokens=_sentence_tokens(
                    chosen.get("example"),
                    chosen.get("source_lang") if pool_source == "own" else learning_lang,
                ),
            )

        # ── multiple_choice modu (direction'a göre iki farklı yön) ──
        options = None
        if mode in ("multiple_choice", "true_false", "fill_blank"):
            if mode == "fill_blank" or direction in (Direction.meaning_to_word.value, Direction.definition_to_word.value):
                # Anlam VEYA tanım gösterilir, doğru KELİME 4 seçenekten bulunur.
                # (definition_to_word'de pool_source her zaman "general" — create_session'da
                # doğrulanıyor — bu yüzden "own" dalı burada pratikte hiç tetiklenmez.)
                correct_text = chosen["word"]
                if pool_source == "own":
                    # BUG FIX (14 Ekim 2026, kullanici bildirimi -- cevap siklarinda
                    # baska bir dildeki kelime/anlam cikiyor): bu sorgu onceden
                    # SADECE user_id'ye gore filtreliyordu, kullanicinin ayni
                    # "words" tablosunda birden fazla dil ciftinde kelimesi varsa
                    # (ornegin hem Arapca hem Ingilizce ogreniyorsa) yanlis dildeki
                    # kelimeler çelen şık olarak sızabiliyordu. Artik secilen
                    # kelimeyle AYNI dil ciftine (source_lang/target_lang) sahip
                    # kelimeler arasindan seciliyor.
                    distractor_query = (
                        supabase_admin.table("words")
                        .select("id, word")
                        .eq("user_id", current_user.id)
                        .eq("source_lang", chosen.get("source_lang"))
                        .eq("target_lang", chosen.get("target_lang"))
                        .neq("id", chosen["id"])
                        .limit(DISTRACTOR_FETCH_LIMIT)
                    )
                    distractor_rows = distractor_query.execute().data or []
                    distractor_texts = [d["word"] for d in distractor_rows]
                else:
                    learning_lang, native_lang = _get_profile_langs(current_user.id)
                    # YDS/YOKDIL onerisi (3 Ekim 2026, kullanicinin esi -- MSU
                    # hazirlik okulu Ingilizce ogretmeni): gercek sinavlarda
                    # yanlis siklar dogru cevapla AYNI part_of_speech'te olur
                    # (fiil sorulursa diger siklar da fiil vb.). Once ayni
                    # part_of_speech'ten secmeye calisilir; yetersiz kalirsa
                    # (yeterli esit-POS kelime yoksa) eski davranisa dusulur.
                    distractor_texts: list[str] = []
                    chosen_pos = chosen.get("part_of_speech")
                    if chosen_pos:
                        pos_query = (
                            supabase_admin.table("general_word_pool")
                            .select("id, word")
                            .eq("source_lang", learning_lang)
                            .eq("target_lang", native_lang)
                            .eq("is_active", _act()).contains("exam_tags", _tags())
                            .eq("part_of_speech", chosen_pos)
                            .neq("id", chosen["id"])
                            .limit(DISTRACTOR_FETCH_LIMIT)
                        )
                        pos_rows = pos_query.execute().data or []
                        distractor_texts = [d["word"] for d in pos_rows]
                    if len(distractor_texts) < 3:
                        distractor_query = (
                            supabase_admin.table("general_word_pool")
                            .select("id, word")
                            .eq("source_lang", learning_lang)
                            .eq("target_lang", native_lang)
                            .eq("is_active", _act()).contains("exam_tags", _tags())
                            .neq("id", chosen["id"])
                            .limit(DISTRACTOR_FETCH_LIMIT)
                        )
                        distractor_rows = distractor_query.execute().data or []
                        distractor_texts = [d["word"] for d in distractor_rows]
                options = _build_options(correct_text, distractor_texts)
            else:
                # word_to_meaning (varsayılan): kelime gösterilir, doğru ANLAM 4 seçenekten bulunur.
                if pool_source == "own":
                    # BUG FIX (14 Ekim 2026) -- bkz. yukarisi (word seceneklerindeki
                    # ayni yorum): dil ciftine gore filtrelenmeden cekilen anlamlar
                    # baska dildeki kelimelerin anlamlarini çelen şık olarak
                    # sizdirabiliyordu. Artik secilen kelimeyle AYNI dil ciftindeki
                    # kelimeler arasindan seciliyor.
                    distractor_query = (
                        supabase_admin.table("words")
                        .select("id, meaning, meaning_native")
                        .eq("user_id", current_user.id)
                        .eq("source_lang", chosen.get("source_lang"))
                        .eq("target_lang", chosen.get("target_lang"))
                        .neq("id", chosen["id"])
                        .limit(DISTRACTOR_FETCH_LIMIT)
                    )
                    distractor_rows = distractor_query.execute().data or []
                    distractor_texts = [
                        (d.get("meaning_native") or d.get("meaning")) for d in distractor_rows
                    ]
                else:
                    learning_lang, native_lang = _get_profile_langs(current_user.id)
                    # YDS/YOKDIL onerisi (3 Ekim 2026) -- bkz. yukarisi (word
                    # seceneklerindeki ayni yorum): dogru anlamla ayni
                    # part_of_speech'teki kelimelerin anlamlari tercih edilir.
                    distractor_texts: list[str] = []
                    chosen_pos = chosen.get("part_of_speech")
                    if chosen_pos:
                        pos_query = (
                            supabase_admin.table("general_word_pool")
                            .select("id, meaning")
                            .eq("source_lang", learning_lang)
                            .eq("target_lang", native_lang)
                            .eq("is_active", _act()).contains("exam_tags", _tags())
                            .eq("part_of_speech", chosen_pos)
                            .neq("id", chosen["id"])
                            .limit(DISTRACTOR_FETCH_LIMIT)
                        )
                        pos_rows = pos_query.execute().data or []
                        distractor_texts = [d["meaning"] for d in pos_rows]
                    if len(distractor_texts) < 3:
                        distractor_query = (
                            supabase_admin.table("general_word_pool")
                            .select("id, meaning")
                            .eq("source_lang", learning_lang)
                            .eq("target_lang", native_lang)
                            .eq("is_active", _act()).contains("exam_tags", _tags())
                            .neq("id", chosen["id"])
                            .limit(DISTRACTOR_FETCH_LIMIT)
                        )
                        distractor_rows = distractor_query.execute().data or []
                        distractor_texts = [d["meaning"] for d in distractor_rows]
                options = _build_options(meaning_text, distractor_texts)

        return NextWordResponse(
            finished=False,
            word_id=chosen_word_id,
            general_word_id=chosen_general_word_id,
            word=chosen["word"],
            meaning=meaning_text,
            example=chosen.get("example"),
            options=options,
            direction=direction if mode in ("multiple_choice", "true_false") else None,
        )
    except HTTPException:
        raise
    except Exception:
        # BUG (3 Ekim 2026, kullanici bildirimi -- "art arda birkac soru
        # sonra 'bir seyler ters gitti' hatasi aliyorum"): next_word() bu
        # satira kadar beklenmeyen bir istisna firlatirsa (ornegin
        # _choose_general_word/_random_window zincirindeki bir sorgu
        # hatasi) FastAPI bunu yakalanmamis 500 olarak donduruyordu ve
        # Railway loglari disinda hicbir iz birakmiyordu -- istemci
        # tarafinda jenerik "Bir seyler ters gitti" hatasindan OTESINE
        # gidip KOK NEDENI teshis etmek mumkun degildi. Artik tam
        # traceback + oturum baglami loglaniyor (bkz. Railway loglari),
        # boylece bir sonraki olusta kok neden buradan okunabilir.
        logger.exception(
            "next_word basarisiz oldu (session_id=%s, pool_source=%s, mode=%s, direction=%s)",
            session_id, session.get("pool_source"), session.get("mode"), session.get("direction"),
        )
        raise HTTPException(status_code=500, detail="Sonraki kelime getirilemedi, tekrar deneyin.")


@router.post("/sessions/{session_id}/attempt", response_model=AttemptResponse, status_code=201)
async def submit_attempt(
    session_id: str,
    attempt_in: AttemptCreate,
    current_user=Depends(get_current_user),
):
    try:
        session = _get_session(session_id, current_user.id)
        if session.get("ended_at"):
            raise HTTPException(status_code=400, detail="Oturum zaten bitmiş.")

        # 23 Ekim 2026 -- grammar_sentence_id, word_id/general_word_id'nin
        # ÜÇÜNCÜ, birbirini dışlayan alternatifi (bkz. AttemptCreate yorumu).
        if not attempt_in.word_id and not attempt_in.general_word_id and not attempt_in.grammar_sentence_id:
            raise HTTPException(
                status_code=422,
                detail="word_id, general_word_id veya grammar_sentence_id gerekli.",
            )

        xp_awarded = 0
        leveled_up = False
        new_level = None

        # "İlk Doğru Deneme" kuralı (4 Eylül 2026): bu kelime için sunucunun daha
        # önce kaydettiği bir deneme varsa (doğru ya da yanlış fark etmez), bu
        # sefer doğru bilinse bile XP verilmez — sadece skor/ilerleme için sayılır.
        # Detay ve gerekçe: LEXIS_XP_YENI_KURALLAR.md
        prior_attempts = _prior_attempt_count(
            session_id,
            attempt_in.word_id,
            attempt_in.general_word_id,
            attempt_in.grammar_sentence_id,
        )
        is_first_attempt = prior_attempts == 0

        if attempt_in.is_correct and is_first_attempt:
            # multiple_choice modunda yöne göre farklı XP kaynağı kullanılır
            # (definition_to_word en zor kabul edilir, meaning_to_word ondan
            # biraz daha kolay — ikisi de word_to_meaning'den daha fazla XP verir).
            session_direction = session.get("direction")
            if session["mode"] == "multiple_choice" and session_direction == Direction.definition_to_word.value:
                source_type = "game_multiple_choice_definition"
            elif session["mode"] == "multiple_choice" and session_direction == Direction.meaning_to_word.value:
                source_type = "game_multiple_choice_reverse"
            else:
                source_type = f"game_{session['mode']}"

            xp_result = await award_xp(
                user_id=current_user.id,
                source_type=source_type,  # type: ignore[arg-type]
                source_id=session_id,
            )
            xp_awarded = xp_result.amount_awarded
            leveled_up = xp_result.leveled_up
            new_level = xp_result.level

        attempt_row = {
            "session_id": session_id,
            "word_id": attempt_in.word_id,
            "general_word_id": attempt_in.general_word_id,
            "grammar_sentence_id": attempt_in.grammar_sentence_id,
            "is_correct": attempt_in.is_correct,
            "attempts_count": prior_attempts + 1,
            "time_taken_ms": attempt_in.time_taken_ms,
            "xp_awarded": xp_awarded,
        }
        attempt_result = supabase_admin.table("game_attempts").insert(attempt_row).execute()
        if not attempt_result.data:
            raise HTTPException(status_code=500, detail="Deneme kaydedilemedi.")

        # Hazine/istatistik/spaced-repetition senkronizasyonu — bkz. yukarısı.
        # 23 Ekim 2026 -- grammar_sentence modunda word_id/general_word_id
        # İKİSİ DE None olur (cümle game_grammar_sentences'tan gelir,
        # words/general_word_pool'la hiç ilişkisi yok); _sync_word_progress
        # general_word_id=None ile çağrılırsa .single() sorgusu patlar, bu
        # yüzden bu modda ÇAĞRILMAZ.
        if attempt_in.word_id or attempt_in.general_word_id:
            _sync_word_progress(
                current_user.id, attempt_in.word_id, attempt_in.general_word_id, attempt_in.is_correct
            )

        # Seri (streak) güncelle — Bug (9 Eylül 2026): bu çağrı hiç yoktu, sadece
        # words.py'deki eski flashcard-review akışı update_streak() çağırıyordu.
        # Sonuç: oyun modlarından (Çoktan Seçmeli/Adam Asmaca) XP kazanılıyor ama
        # seri sayacı hiç ilerlemiyordu — "her gün giriyorum ama seri 0 gösteriyor"
        # şikayetinin kök nedeni buydu.
        game_learning_lang, _ = _get_profile_langs(current_user.id)
        await update_streak(current_user.id, "word_reviewed", learning_lang=game_learning_lang)

        new_score = session["score"] + (1 if attempt_in.is_correct else 0)
        new_xp_earned = session["xp_earned"] + xp_awarded
        supabase_admin.table("game_sessions").update(
            {"score": new_score, "xp_earned": new_xp_earned}
        ).eq("id", session_id).execute()

        return AttemptResponse(
            id=attempt_result.data[0]["id"],
            is_correct=attempt_in.is_correct,
            xp_awarded=xp_awarded,
            session_score=new_score,
            leveled_up=leveled_up,
            new_level=new_level,
        )
    except HTTPException:
        raise
    except Exception:
        # BUG FIX (14 Ekim 2026, kullanici bildirimi -- bir onceki soruda
        # bozuk/capraz-dil cevap siklari cikan oturumda hemen ardindan
        # "Bir seyler ters gitti" hatasi alindi): submit_attempt() burada
        # next_word() ile AYNI korumadan (bkz. yukarisi, 3 Ekim 2026) yoksundu --
        # beklenmeyen bir istisna (orn. award_xp/_sync_word_progress/update_streak
        # zincirinde) Railway loglari disinda hicbir iz birakmadan yakalanmamis
        # 500 olarak donuyordu. Artik tam traceback + oturum baglami loglaniyor.
        logger.exception(
            "submit_attempt basarisiz oldu (session_id=%s, word_id=%s, general_word_id=%s)",
            session_id, attempt_in.word_id, attempt_in.general_word_id,
        )
        raise HTTPException(status_code=500, detail="Deneme kaydedilemedi, tekrar deneyin.")


@router.post(
    "/sessions/{session_id}/guess-letter",
    response_model=GuessLetterResponse,
    status_code=201,
)
async def guess_letter(
    session_id: str,
    req: GuessLetterRequest,
    current_user=Depends(get_current_user),
):
    """Adam asmaca (wordle) modunda tek bir harf tahmini gönderir."""
    session = _get_session(session_id, current_user.id)
    if session.get("ended_at"):
        raise HTTPException(status_code=400, detail="Oturum zaten bitmiş.")
    if session["mode"] != "wordle":
        raise HTTPException(status_code=400, detail="Bu endpoint sadece wordle modu içindir.")

    state = session.get("state") or {}
    word_id = state.get("current_word_id")
    general_word_id = state.get("current_general_word_id")
    if not word_id and not general_word_id:
        raise HTTPException(
            status_code=400, detail="Aktif bir tur yok, önce next-word çağırın."
        )

    word_text = _fetch_word_text(word_id, general_word_id)
    letter = req.letter.strip().lower()
    if not letter:
        raise HTTPException(status_code=422, detail="Geçerli bir harf girin.")

    guessed = list(state.get("guessed_letters", []))
    wrong_guesses = int(state.get("wrong_guesses", 0))
    correct = letter in word_text.lower()

    if letter not in guessed:
        guessed.append(letter)
        if not correct:
            wrong_guesses += 1

    revealed = _reveal_pattern(word_text, guessed)
    is_complete = "_" not in revealed
    is_game_over = wrong_guesses >= MAX_WRONG_GUESSES and not is_complete
    round_ended = is_complete or is_game_over

    xp_awarded = 0
    leveled_up = False
    new_level = None

    if round_ended:
        if is_complete:
            xp_result = await award_xp(
                user_id=current_user.id,
                source_type="game_wordle",
                source_id=session_id,
            )
            xp_awarded = xp_result.amount_awarded
            leveled_up = xp_result.leveled_up
            new_level = xp_result.level

        supabase_admin.table("game_attempts").insert(
            {
                "session_id": session_id,
                "word_id": word_id,
                "general_word_id": general_word_id,
                "is_correct": is_complete,
                "attempts_count": len(guessed),
                "xp_awarded": xp_awarded,
            }
        ).execute()

        # Hazine/istatistik/spaced-repetition senkronizasyonu — bkz. yukarısı.
        _sync_word_progress(current_user.id, word_id, general_word_id, is_complete)

        # Seri (streak) güncelle — bkz. submit_attempt'teki not (9 Eylül 2026 bug fix).
        game_learning_lang, _ = _get_profile_langs(current_user.id)
        await update_streak(current_user.id, "word_reviewed", learning_lang=game_learning_lang)

        new_score = session["score"] + (1 if is_complete else 0)
        new_xp_earned = session["xp_earned"] + xp_awarded
        supabase_admin.table("game_sessions").update(
            {
                "score": new_score,
                "xp_earned": new_xp_earned,
                "state": {
                    "current_word_id": None,
                    "current_general_word_id": None,
                    "guessed_letters": guessed,
                    "wrong_guesses": wrong_guesses,
                },
            }
        ).eq("id", session_id).execute()
    else:
        supabase_admin.table("game_sessions").update(
            {
                "state": {
                    "current_word_id": word_id,
                    "current_general_word_id": general_word_id,
                    "guessed_letters": guessed,
                    "wrong_guesses": wrong_guesses,
                }
            }
        ).eq("id", session_id).execute()

    return GuessLetterResponse(
        letter=letter,
        correct=correct,
        revealed=revealed,
        guessed_letters=guessed,
        wrong_guesses=wrong_guesses,
        max_wrong_guesses=MAX_WRONG_GUESSES,
        is_complete=is_complete,
        is_game_over=is_game_over,
        word=word_text if round_ended else None,
        xp_awarded=xp_awarded,
        leveled_up=leveled_up,
        new_level=new_level,
    )


@router.post(
    "/sessions/{session_id}/lingo/guess",
    response_model=LingoGuessResponse,
    status_code=201,
)
async def lingo_guess(
    session_id: str,
    req: LingoGuessRequest,
    current_user=Depends(get_current_user),
):
    """Lingo modunda tam kelime tahmini gonderir -- TRT1 "Lingo Turkiye"
    formatindan uyarlanmistir (bkz. 123_lingo_game_mode.sql modul notu).
    Harf harf degil, HER SEFERINDE o uzunlukta TAM bir kelime gonderilir;
    sunucu Wordle tarzi pozisyon bazli geri bildirim doner (correct/
    present/absent) ve dogru pozisyonda bulunan harfler bu turdaki TUM
    tahminler boyunca kalici olarak 'locked' kalir -- asil Lingo'nun
    Wordle'dan farki budur.

    27 Kasim 2026 -- sure/final guncellemesi: final disi kelimelerde HER
    denemenin kendi 10 saniyelik sayaci var (yanlis/zaman asimi -> sayac
    yeniden baslar, bkz. LINGO_ATTEMPT_SECONDS). Final bolumunde (dizinin
    son 4 elemani, bkz. _lingo_segment) tek, ORTAK 120 saniyelik bir saat
    var -- bu uc noktada deneme basina sifirlanmaz, sadece yukarida zaten
    gecmis mi diye kontrol edilir (bkz. asagidaki sure kontrolu)."""
    session = _get_session(session_id, current_user.id)
    if session.get("ended_at"):
        raise HTTPException(status_code=400, detail="Oturum zaten bitmiş.")
    if session["mode"] != GameMode.lingo.value:
        raise HTTPException(status_code=400, detail="Bu endpoint sadece lingo modu içindir.")

    state = session.get("state") or {}
    if state.get("lingo_awaiting_final_choice"):
        raise HTTPException(
            status_code=400,
            detail="Önce final seçiminizi yapın (risk/bank) -- /lingo/final/choice.",
        )
    word_id = state.get("current_word_id")
    general_word_id = state.get("current_general_word_id")
    if not word_id and not general_word_id:
        raise HTTPException(
            status_code=400, detail="Aktif bir tur yok, önce next-word çağırın."
        )

    word_text = _fetch_word_text(word_id, general_word_id)
    target = word_text.lower()
    length = len(target)

    word_index_for_segment = max(int(state.get("lingo_word_index", 1)) - 1, 0)
    is_final, final_stage = _lingo_segment(word_index_for_segment)
    now = datetime.now(UTC)

    if not is_final:
        attempt_ends_at_raw = state.get("lingo_attempt_ends_at")
        if attempt_ends_at_raw and now > datetime.fromisoformat(attempt_ends_at_raw):
            raise HTTPException(
                status_code=408, detail="Süre doldu -- /lingo/timeout çağırın."
            )
    else:
        final_ends_at_raw = state.get("lingo_final_clock_ends_at")
        if final_ends_at_raw and now > datetime.fromisoformat(final_ends_at_raw):
            raise HTTPException(
                status_code=408, detail="Final süresi doldu -- /lingo/timeout çağırın."
            )

    guess = req.word.strip().lower()
    if len(guess) != length:
        raise HTTPException(
            status_code=422, detail=f"Tahmininiz {length} harfli olmalı."
        )

    guesses = list(state.get("lingo_guesses", []))
    pot = int(state.get("lingo_pot", LINGO_START_POT))
    lingo_is_bonus = bool(state.get("lingo_is_bonus", False))
    final_pot = int(state.get("lingo_final_pot", 0))

    feedback = _lingo_feedback(guess, target)
    guesses.append({"word": guess, "feedback": feedback})
    if not is_final:
        pot = max(0, pot - 1)

    locked: list[str | None] = [None] * length
    for g in guesses:
        for i, f in enumerate(g["feedback"]):
            if f == "correct":
                locked[i] = g["word"][i]

    is_complete = guess == target
    if is_final:
        # Final bolumunde deneme sayisi SINIRSIZ -- sadece ortak saat
        # sinirlar (bkz. yukaridaki sure kontrolu / /lingo/timeout).
        is_game_over = False
    else:
        is_game_over = (not is_complete) and (
            len(guesses) >= LINGO_MAX_GUESSES or pot <= 0
        )
    round_ended = is_complete or is_game_over

    xp_awarded = 0
    leveled_up = False
    new_level = None
    final_result: str | None = None
    next_attempt_ends_at: datetime | None = None
    awaiting_choice = False
    final_clock_ends_at_out: datetime | None = (
        datetime.fromisoformat(state["lingo_final_clock_ends_at"])
        if state.get("lingo_final_clock_ends_at")
        else None
    )

    new_state = {**state, "lingo_guesses": guesses, "lingo_pot": pot}

    if is_final and is_complete:
        if final_stage in (0, 1):
            final_pot += LINGO_FINAL_WORD_XP[length]
            new_state["lingo_final_pot"] = final_pot
            new_state["lingo_guesses"] = []
            new_state["current_word_id"] = None
            new_state["current_general_word_id"] = None
            final_result = "stage_won"
        elif final_stage == 2:
            # 6 harfliyi de bildi -- 7 harfliye (buyuk odul) gecmeden once
            # risk/bank secimi sunulacak; saat burada "duraklatiliyor"
            # (kalan sure anlik olarak state'e yazilir, bkz.
            # lingo_final_choice).
            final_pot += LINGO_FINAL_WORD_XP[length]
            remaining_ms = 0
            if state.get("lingo_final_clock_ends_at"):
                remaining_ms = max(
                    0,
                    int(
                        (
                            datetime.fromisoformat(state["lingo_final_clock_ends_at"]) - now
                        ).total_seconds()
                        * 1000
                    ),
                )
            new_state["lingo_final_pot"] = final_pot
            new_state["lingo_final_remaining_ms"] = remaining_ms
            new_state["lingo_awaiting_final_choice"] = True
            new_state["lingo_guesses"] = []
            new_state["current_word_id"] = None
            new_state["current_general_word_id"] = None
            awaiting_choice = True
            final_result = "stage_won"
        else:
            # 7 harfli (buyuk odul) bilindi -- final tamamen kazanildi.
            total = final_pot + LINGO_FINAL_GRAND_PRIZE_XP
            xp_result = await award_xp(
                user_id=current_user.id,
                source_type="game_lingo_final",
                amount=total,
                source_id=session_id,
            )
            xp_awarded = xp_result.amount_awarded
            leveled_up = xp_result.leveled_up
            new_level = xp_result.level
            final_result = "grand_prize_won"
            next_cycle_start = ((word_index_for_segment // 12) + 1) * 12
            new_state["lingo_final_pot"] = 0
            new_state["lingo_final_clock_ends_at"] = None
            new_state["lingo_awaiting_final_choice"] = False
            new_state["lingo_word_index"] = next_cycle_start
            new_state["current_word_id"] = None
            new_state["current_general_word_id"] = None
            final_clock_ends_at_out = None

        supabase_admin.table("game_attempts").insert(
            {
                "session_id": session_id,
                "word_id": word_id,
                "general_word_id": general_word_id,
                "is_correct": True,
                "attempts_count": len(guesses),
                "xp_awarded": xp_awarded,
            }
        ).execute()
        _sync_word_progress(current_user.id, word_id, general_word_id, True)
        lingo_learning_lang, _ = _get_profile_langs(current_user.id)
        await update_streak(current_user.id, "word_reviewed", learning_lang=lingo_learning_lang)

        new_score = session["score"] + 1
        new_xp_earned = session["xp_earned"] + xp_awarded
        supabase_admin.table("game_sessions").update(
            {"score": new_score, "xp_earned": new_xp_earned, "state": new_state}
        ).eq("id", session_id).execute()

    elif round_ended:
        # Final disi kelime -- normal kazanma/kaybetme (eski davranis).
        if is_complete:
            xp_result = await award_xp(
                user_id=current_user.id,
                source_type="game_lingo",
                amount=max(1, pot) * (LINGO_BONUS_MULTIPLIER if lingo_is_bonus else 1),
                source_id=session_id,
            )
            xp_awarded = xp_result.amount_awarded
            leveled_up = xp_result.leveled_up
            new_level = xp_result.level

        supabase_admin.table("game_attempts").insert(
            {
                "session_id": session_id,
                "word_id": word_id,
                "general_word_id": general_word_id,
                "is_correct": is_complete,
                "attempts_count": len(guesses),
                "xp_awarded": xp_awarded,
            }
        ).execute()
        _sync_word_progress(current_user.id, word_id, general_word_id, is_complete)
        lingo_learning_lang, _ = _get_profile_langs(current_user.id)
        await update_streak(current_user.id, "word_reviewed", learning_lang=lingo_learning_lang)

        new_score = session["score"] + (1 if is_complete else 0)
        new_xp_earned = session["xp_earned"] + xp_awarded
        new_state["current_word_id"] = None
        new_state["current_general_word_id"] = None
        new_state.pop("lingo_attempt_ends_at", None)
        supabase_admin.table("game_sessions").update(
            {"score": new_score, "xp_earned": new_xp_earned, "state": new_state}
        ).eq("id", session_id).execute()
    else:
        # Tur devam ediyor -- yanlis tahmin: final disinda yeniden 10 sn
        # baslatilir (kullanicinin istedigi mekanik), final'de ortak saat
        # aynen devam eder (hic dokunulmaz).
        if not is_final:
            next_attempt_ends_at = now + timedelta(seconds=LINGO_ATTEMPT_SECONDS)
            new_state["lingo_attempt_ends_at"] = next_attempt_ends_at.isoformat()
        supabase_admin.table("game_sessions").update({"state": new_state}).eq(
            "id", session_id
        ).execute()

    return LingoGuessResponse(
        guess=guess,
        feedback=feedback,
        locked=locked,
        guesses_used=len(guesses),
        max_guesses=LINGO_MAX_GUESSES,
        pot=pot,
        is_complete=is_complete,
        is_game_over=is_game_over,
        word=word_text if (round_ended or (is_final and is_complete)) else None,
        xp_awarded=xp_awarded,
        leveled_up=leveled_up,
        new_level=new_level,
        lingo_is_bonus=lingo_is_bonus,
        lingo_attempt_ends_at=next_attempt_ends_at,
        lingo_is_final=is_final,
        lingo_final_pot=final_pot if is_final else None,
        lingo_final_clock_ends_at=final_clock_ends_at_out,
        lingo_awaiting_final_choice=awaiting_choice,
        lingo_final_result=final_result,
    )


@router.post(
    "/sessions/{session_id}/lingo/timeout",
    response_model=LingoGuessResponse,
    status_code=201,
)
async def lingo_timeout(
    session_id: str,
    current_user=Depends(get_current_user),
):
    """İstemci, kullanıcı süresi içinde (final dışı kelimede 10 sn, final
    bölümünde ortak 120 sn) bir tahmin göndermediğinde bu uç noktayı
    çağırır. Final dışı kelimede bu durum YANLIŞ bir tahmin gibi sayılır
    (kasa 1 azalır, sayaç yeniden başlar -- kullanıcının kendi tarif ettiği
    mekanik). Final bölümünde ortak saat biterse o ana kadar toplanan
    final kasası bankaya yatırılır; 7 harfli (büyük ödül) için 'risk'
    seçilmişken süre biterse TÜM final kasası kaybedilir."""
    session = _get_session(session_id, current_user.id)
    if session.get("ended_at"):
        raise HTTPException(status_code=400, detail="Oturum zaten bitmiş.")
    if session["mode"] != GameMode.lingo.value:
        raise HTTPException(status_code=400, detail="Bu endpoint sadece lingo modu içindir.")

    state = session.get("state") or {}
    if state.get("lingo_awaiting_final_choice"):
        raise HTTPException(
            status_code=400,
            detail="Önce final seçiminizi yapın (risk/bank) -- /lingo/final/choice.",
        )
    word_id = state.get("current_word_id")
    general_word_id = state.get("current_general_word_id")
    if not word_id and not general_word_id:
        raise HTTPException(
            status_code=400, detail="Aktif bir tur yok, önce next-word çağırın."
        )

    word_text = _fetch_word_text(word_id, general_word_id)
    word_index_for_segment = max(int(state.get("lingo_word_index", 1)) - 1, 0)
    is_final, final_stage = _lingo_segment(word_index_for_segment)

    guesses = list(state.get("lingo_guesses", []))
    pot = int(state.get("lingo_pot", LINGO_START_POT))
    lingo_is_bonus = bool(state.get("lingo_is_bonus", False))
    final_pot = int(state.get("lingo_final_pot", 0))

    xp_awarded = 0
    leveled_up = False
    new_level = None
    final_result: str | None = None
    next_attempt_ends_at: datetime | None = None

    new_state = {**state}

    if is_final:
        if final_stage == 3:
            # Riski gormus, buyuk odulu zamaninda bilememis -- TUM final
            # kasasi elinden alinir (kullanicinin kendi tarif ettigi kural).
            final_result = "grand_prize_lost"
            final_pot = 0
        else:
            # 4/5/6 harfli asamada sure bitti -- o ana kadar kazanilmis
            # final kasasi (varsa) korunur, final bolumu burada biter.
            final_result = "final_timeout"
        if final_pot > 0:
            xp_result = await award_xp(
                user_id=current_user.id,
                source_type="game_lingo_final",
                amount=final_pot,
                source_id=session_id,
            )
            xp_awarded = xp_result.amount_awarded
            leveled_up = xp_result.leveled_up
            new_level = xp_result.level
        next_cycle_start = ((word_index_for_segment // 12) + 1) * 12
        new_state["lingo_final_pot"] = 0
        new_state["lingo_final_clock_ends_at"] = None
        new_state["lingo_awaiting_final_choice"] = False
        new_state["lingo_word_index"] = next_cycle_start
        new_state["current_word_id"] = None
        new_state["current_general_word_id"] = None
        new_state["lingo_guesses"] = []

        supabase_admin.table("game_attempts").insert(
            {
                "session_id": session_id,
                "word_id": word_id,
                "general_word_id": general_word_id,
                "is_correct": False,
                "attempts_count": len(guesses),
                "xp_awarded": xp_awarded,
            }
        ).execute()
        _sync_word_progress(current_user.id, word_id, general_word_id, False)

        new_xp_earned = session["xp_earned"] + xp_awarded
        supabase_admin.table("game_sessions").update(
            {"xp_earned": new_xp_earned, "state": new_state}
        ).eq("id", session_id).execute()

        is_complete = False
        is_game_over = True
        locked: list[str | None] = [None] * len(word_text)
        feedback: list[str] = ["absent"] * len(word_text)
    else:
        # Final disi kelime -- suresi gecen deneme YANLIS tahmin gibi sayilir.
        now = datetime.now(UTC)
        pot = max(0, pot - 1)
        guesses.append({"word": "", "feedback": ["absent"] * len(word_text)})
        is_complete = False
        is_game_over = len(guesses) >= LINGO_MAX_GUESSES or pot <= 0

        locked = [None] * len(word_text)
        for g in guesses:
            for i, f in enumerate(g.get("feedback", [])):
                if f == "correct" and g.get("word"):
                    locked[i] = g["word"][i]
        feedback = ["absent"] * len(word_text)

        new_state["lingo_guesses"] = guesses
        new_state["lingo_pot"] = pot

        if is_game_over:
            supabase_admin.table("game_attempts").insert(
                {
                    "session_id": session_id,
                    "word_id": word_id,
                    "general_word_id": general_word_id,
                    "is_correct": False,
                    "attempts_count": len(guesses),
                    "xp_awarded": 0,
                }
            ).execute()
            _sync_word_progress(current_user.id, word_id, general_word_id, False)
            new_state["current_word_id"] = None
            new_state["current_general_word_id"] = None
            new_state.pop("lingo_attempt_ends_at", None)
            supabase_admin.table("game_sessions").update({"state": new_state}).eq(
                "id", session_id
            ).execute()
        else:
            next_attempt_ends_at = now + timedelta(seconds=LINGO_ATTEMPT_SECONDS)
            new_state["lingo_attempt_ends_at"] = next_attempt_ends_at.isoformat()
            supabase_admin.table("game_sessions").update({"state": new_state}).eq(
                "id", session_id
            ).execute()

    return LingoGuessResponse(
        guess="",
        feedback=feedback,
        locked=locked,
        guesses_used=len(guesses),
        max_guesses=LINGO_MAX_GUESSES,
        pot=pot,
        is_complete=is_complete,
        is_game_over=is_game_over,
        word=word_text if (is_game_over or is_final) else None,
        xp_awarded=xp_awarded,
        leveled_up=leveled_up,
        new_level=new_level,
        lingo_is_bonus=lingo_is_bonus,
        lingo_attempt_ends_at=next_attempt_ends_at,
        lingo_is_final=is_final,
        lingo_final_pot=final_pot if is_final else None,
        lingo_final_clock_ends_at=None,
        lingo_awaiting_final_choice=False,
        lingo_final_result=final_result,
    )


@router.post(
    "/sessions/{session_id}/lingo/skip",
    response_model=LingoGuessResponse,
    status_code=201,
)
async def lingo_skip(
    session_id: str,
    current_user=Depends(get_current_user),
):
    """Kullanici 'Pas Gec' dediginde turu bitirir (kasa/XP cezasi yok,
    attempt YANLIS kaydedilir) ve ogrenebilmesi icin dogru kelimeyi doner.
    Final bolumunde desteklenmez (istemci kendi akisini surdurur)."""
    session = _get_session(session_id, current_user.id)
    if session.get("ended_at"):
        raise HTTPException(status_code=400, detail="Oturum zaten bitmiş.")
    if session["mode"] != GameMode.lingo.value:
        raise HTTPException(status_code=400, detail="Bu endpoint sadece lingo modu içindir.")

    state = session.get("state") or {}
    if state.get("lingo_awaiting_final_choice"):
        raise HTTPException(status_code=400, detail="Önce final seçiminizi yapın.")
    word_id = state.get("current_word_id")
    general_word_id = state.get("current_general_word_id")
    if not word_id and not general_word_id:
        raise HTTPException(status_code=400, detail="Aktif bir tur yok.")

    word_index_for_segment = max(int(state.get("lingo_word_index", 1)) - 1, 0)
    is_final, _ = _lingo_segment(word_index_for_segment)
    if is_final:
        raise HTTPException(status_code=400, detail="Final bölümünde pas geçilemez.")

    word_text = _fetch_word_text(word_id, general_word_id)
    guesses = list(state.get("lingo_guesses", []))
    pot = int(state.get("lingo_pot", LINGO_START_POT))

    supabase_admin.table("game_attempts").insert(
        {
            "session_id": session_id,
            "word_id": word_id,
            "general_word_id": general_word_id,
            "is_correct": False,
            "attempts_count": len(guesses),
            "xp_awarded": 0,
        }
    ).execute()
    _sync_word_progress(current_user.id, word_id, general_word_id, False)

    new_state = {**state}
    new_state["current_word_id"] = None
    new_state["current_general_word_id"] = None
    new_state.pop("lingo_attempt_ends_at", None)
    supabase_admin.table("game_sessions").update({"state": new_state}).eq(
        "id", session_id
    ).execute()

    return LingoGuessResponse(
        guess="",
        feedback=["absent"] * len(word_text),
        locked=[None] * len(word_text),
        guesses_used=len(guesses),
        max_guesses=LINGO_MAX_GUESSES,
        pot=pot,
        is_complete=False,
        is_game_over=True,
        word=word_text,
        xp_awarded=0,
        leveled_up=False,
        new_level=None,
        lingo_is_bonus=bool(state.get("lingo_is_bonus", False)),
        lingo_attempt_ends_at=None,
        lingo_is_final=False,
        lingo_final_pot=None,
        lingo_final_clock_ends_at=None,
        lingo_awaiting_final_choice=False,
        lingo_final_result=None,
    )


@router.post(
    "/sessions/{session_id}/lingo/final/choice",
    response_model=LingoGuessResponse,
    status_code=201,
)
async def lingo_final_choice(
    session_id: str,
    req: LingoFinalChoiceRequest,
    current_user=Depends(get_current_user),
):
    """6 harfli kelime bilindikten sonra 7 harfli (büyük ödül) kelimeye
    geçmeden önce sunulan risk/bank seçimi (kullanıcının kendi tarif
    ettiği TRT1 "Lingo Türkiye" final mekaniği). 'risk': kalan süreyle 7
    harfliye devam edilir (bilirse final kasası + büyük ödül kazanılır,
    bilemezse/süre biterse TÜM final kasası kaybedilir). 'bank': o ana
    kadarki final kasası hemen XP olarak ödüllendirilir ve final bölümü
    burada tamamlanır (7 harfli hiç oynanmaz)."""
    session = _get_session(session_id, current_user.id)
    if session.get("ended_at"):
        raise HTTPException(status_code=400, detail="Oturum zaten bitmiş.")
    if session["mode"] != GameMode.lingo.value:
        raise HTTPException(status_code=400, detail="Bu endpoint sadece lingo modu içindir.")

    state = session.get("state") or {}
    if not state.get("lingo_awaiting_final_choice"):
        raise HTTPException(status_code=400, detail="Şu an bekleyen bir final seçimi yok.")

    word_index_for_segment = max(int(state.get("lingo_word_index", 1)) - 1, 0)
    final_pot = int(state.get("lingo_final_pot", 0))
    now = datetime.now(UTC)

    xp_awarded = 0
    leveled_up = False
    new_level = None
    new_state = {**state, "lingo_awaiting_final_choice": False}
    final_clock_ends_at: datetime | None = None
    final_result: str

    if req.choice == "bank":
        if final_pot > 0:
            xp_result = await award_xp(
                user_id=current_user.id,
                source_type="game_lingo_final",
                amount=final_pot,
                source_id=session_id,
            )
            xp_awarded = xp_result.amount_awarded
            leveled_up = xp_result.leveled_up
            new_level = xp_result.level
        next_cycle_start = ((word_index_for_segment // 12) + 1) * 12
        new_state["lingo_final_pot"] = 0
        new_state["lingo_final_clock_ends_at"] = None
        new_state["lingo_word_index"] = next_cycle_start
        new_state["current_word_id"] = None
        new_state["current_general_word_id"] = None
        new_state["lingo_guesses"] = []
        new_xp_earned = session["xp_earned"] + xp_awarded
        supabase_admin.table("game_sessions").update(
            {"xp_earned": new_xp_earned, "state": new_state}
        ).eq("id", session_id).execute()
        final_result = "banked"
    else:
        remaining_ms = max(int(state.get("lingo_final_remaining_ms", 0)), 0)
        final_clock_ends_at = now + timedelta(milliseconds=remaining_ms)
        new_state["lingo_final_clock_ends_at"] = final_clock_ends_at.isoformat()
        supabase_admin.table("game_sessions").update({"state": new_state}).eq(
            "id", session_id
        ).execute()
        final_result = "risked"

    return LingoGuessResponse(
        guess="",
        feedback=[],
        locked=[],
        guesses_used=0,
        max_guesses=LINGO_MAX_GUESSES,
        pot=0,
        is_complete=False,
        is_game_over=False,
        word=None,
        xp_awarded=xp_awarded,
        leveled_up=leveled_up,
        new_level=new_level,
        lingo_is_bonus=False,
        lingo_attempt_ends_at=None,
        lingo_is_final=True,
        lingo_final_pot=0 if req.choice == "bank" else final_pot,
        lingo_final_clock_ends_at=final_clock_ends_at,
        lingo_awaiting_final_choice=False,
        lingo_final_result=final_result,
    )


@router.post("/sessions/{session_id}/finish", response_model=FinishSessionResponse)
async def finish_session(
    session_id: str,
    current_user=Depends(get_current_user),
):
    session = _get_session(session_id, current_user.id)
    if session.get("ended_at"):
        raise HTTPException(status_code=400, detail="Oturum zaten bitmiş.")

    ended_at = datetime.now(UTC).isoformat()
    update_result = (
        supabase_admin.table("game_sessions")
        .update({"ended_at": ended_at})
        .eq("id", session_id)
        .execute()
    )
    if not update_result.data:
        raise HTTPException(status_code=500, detail="Oturum kapatılamadı.")

    updated = update_result.data[0]

    attempts_result = (
        supabase_admin.table("game_attempts")
        .select("is_correct")
        .eq("session_id", session_id)
        .execute()
    )
    attempts = attempts_result.data or []
    word_count = len(attempts)
    correct_count = sum(1 for a in attempts if a.get("is_correct"))

    return FinishSessionResponse(
        id=updated["id"],
        mode=updated["mode"],
        pool_source=updated["pool_source"],
        score=updated["score"],
        xp_earned=updated["xp_earned"],
        started_at=updated["started_at"],
        ended_at=updated["ended_at"],
        word_count=word_count,
        correct_count=correct_count,
    )


@router.get("/stats/weak-difficulty", response_model=WeakDifficultyResult)
async def weak_difficulty_levels(
    days: int = 30,
    limit: int = 5,
    current_user=Depends(get_current_user),
):
    """Oyun tarafinda 'zayif zorluk seviyesi' ozeti (V2 madde #6 -- Faz 2).

    exams.py::weak_topics ile ayni desen (son N gun, en cok yanlis), ama
    boyut "topic_tag" degil "difficulty_level": general_word_pool semasinda
    gramer/sinav tarafindaki gibi bir konu/kategori sutunu yok, sadece
    difficulty_level (beginner/intermediate/advanced) var. game_attempts'in
    word_id ile kullanicinin KENDI kelimesine isaret ettigi satirlar haric
    tutulur (words tablosunda difficulty_level yok) -- sadece general_word_id
    dolu (pool_source="general") denemeler sayilir; 10 Eylul 2026 itibariyla
    bu, tum oyun denemelerinin ~%95'ini kapsiyor.

    Hesaplama mantığı 24 Eylül 2026'da app/services/weak_categories_service.py
    ::get_weak_difficulty_levels'a taşındı (Madde 4b — haftalık zayıf
    kategori e-postası da AYNI fonksiyonu çağırabilsin diye, davranış
    değişikliği yok, bu route artık ince bir sarmalayıcı).
    """
    days = max(1, min(days, 365))
    limit = max(1, min(limit, 20))

    raw_items = get_weak_difficulty_levels(current_user.id, days=days, limit=limit)
    items = [WeakDifficultyItem(**item) for item in raw_items]

    return WeakDifficultyResult(period_days=days, items=items)


@router.get("/exam-pool")
async def exam_pool(current_user=Depends(get_current_user)):
    """Oyun havuzu ekranı için: kullanıcının dil çiftinde hangi sınav listelerinin (ve kaç kelimenin) var olduğu."""
    learning_lang, native_lang = _get_profile_langs(current_user.id)
    out: dict[str, int] = {}
    for code in sorted(EXAM_POOL_CODES):
        out[code] = (
            supabase_admin.table("general_word_pool").select("id", count="exact")
            .eq("source_lang", learning_lang).eq("target_lang", native_lang)
            .eq("is_active", False).contains("exam_tags", [code]).limit(1).execute().count or 0
        )
    return {"learning_lang": learning_lang, "native_lang": native_lang, "counts": out,
            "unsupported_modes": sorted(EXAM_UNSUPPORTED_MODES) + ["word_chain"]}
