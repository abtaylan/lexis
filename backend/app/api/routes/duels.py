"""
backend/app/api/routes/duels.py

V2 Yol Haritası §6.3 (Faz 3a) — Gerçek Zamanlı Düello, oda yaşam döngüsü.

KAPSAM: Faz 3a'da (bkz. eski docstring notu) oda oluştur/listele/katıl/
ayrıl/durum uçları eklenmişti; round üretimi ve oyun akışı BİLİNÇLİ OLARAK
YARIM bırakılmıştı çünkü duel_rounds çok-oyunculu bir modelde her
katılımcının FARKLI native_lang'i olabilir ve hangi dilde anlam
gösterileceği netleşmemişti.

Faz 3e ürün kararı (10 Eylül 2026, kullanıcıyla netleştirildi): sorular
SADECE hedef dilde sorulur (games.py'deki "definition_to_word" yönüyle
aynı desen — tanım gösterilir, doğru kelime 4 seçenekten bulunur), ana
dile hiç referans verilmez. Bu karar round-servis uçlarını (aşağıda)
KİLİTLEDİ — artık bu modül round üretimi (start_duel içinde, oda
başlarken TÜM turlar önceden üretilir) + round-servis (current/begin/
answer/advance) uçlarını da içeriyor.

HÂLÂ BİLİNÇLİ OLARAK YOK: frontend UI (mobil/web duel ekranı) ve
gerçek zamanlı yayın (Realtime broadcast/presence) — istemciler şimdilik
GET .../rounds/current'ı POLLING ile çekmeli. Bu ikisi ayrı bir alt-adım
(plan, "tüm özelliği tek seferde yapma" uyarısına uygun olarak
bölünmeye devam ediyor).

"""

import random
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from app.services import entitlements
from app.core.auth import get_current_user
from app.core.database import supabase_admin
from app.schemas.duels import (
    DuelAnswerRequest,
    DuelAnswerResponse,
    DuelCreate,
    DuelFishResponse,
    DuelGuessLetterRequest,
    DuelGuessLetterResponse,
    DuelInviteCreate,
    DuelInviteItem,
    DuelInvitesListResponse,
    DuelLingoGuessRequest,
    DuelLingoGuessResponse,
    DuelListResponse,
    DuelParticipantItem,
    DuelResponse,
    DuelRoundPublic,
    DuelStatusResponse,
)
from app.schemas.social import UserCard
from app.services import badge_service
from app.services import fishing_config as fc
from app.services.friends_service import friendship_status_map
from app.services.notify import notify_user
from app.services.xp_service import award_xp

router = APIRouter()

# Faz 3e round-servis sabitleri — games.py'deki CANDIDATE_FETCH_LIMIT /
# DISTRACTOR_FETCH_LIMIT deseniyle tutarlı.
ROUND_CANDIDATE_FETCH_LIMIT = 300
ROUND_DURATION_SECONDS = 15
ANSWER_SCORE_POINTS = 10

# Faz 3h (18 Eylul 2026 kullanici istegi -- "adam asmacada duello olmali")
# -- mode='wordle' duellolarina ozel sabitler. games.py::MAX_WRONG_GUESSES
# ile AYNI deger (tek-oyunculu adam asmaca ile tutarli oyun hissi).
# Sure quiz turundan (15sn, tek tikla cevap) daha uzun -- harf harf
# tahmin gerektirdigi icin.
MAX_WRONG_GUESSES = 6
WORDLE_ROUND_DURATION_SECONDS = 45
WORDLE_COMPLETE_POINTS = 10
WORDLE_FIRST_FINISH_BONUS = 5

# Faz 3f (10 Eylul 2026 kullanici istegi -- "rakip bulunamiyor") -- bekleyen
# odaya rakip yoksa bot otomatik katilir, ve turlarda cevap vermeyen bot
# katilimcilar icin otomatik cevap uretilir (bkz. asagidaki yardimcilar).
BOT_FILL_INITIAL_DELAY_SECONDS = 10
BOT_FILL_INTERVAL_SECONDS = 20
BOT_FILL_MAX_TOTAL = 4
BOT_ANSWER_ACCURACY = {"kolay": 0.5, "orta": 0.7, "zor": 0.85, "usta": 0.95}

# Faz 3i (26 Kasim 2026 kullanici istegi -- "sadece sisteme karsi degil,
# sistemdeki kullanicilarla da oynanacak") -- mode='lingo' duellolarina
# ozel sabitler. games.py::LINGO_MAX_GUESSES/LINGO_START_POT/
# LINGO_LENGTH_SEQUENCE ile AYNI degerler (tek-oyunculu Lingo ile tutarli
# oyun hissi) -- cross-module import yerine bilincli tekrar, bu dosyadaki
# MAX_WRONG_GUESSES / _reveal_pattern ile AYNI ilke (route modulleri
# arasinda bagimlilik kurulmuyor).
LINGO_MAX_GUESSES = 5
LINGO_START_POT = 10
# 27 Kasim 2026 (Behcet'in format duzeltmesi) -- games.py::LINGO_LENGTH_
# SEQUENCE ile AYNI 12 adimlik (uzunluk, bonus_mu) dizisi: 3x4 -> bonus(4)
# -> 3x5 -> bonus(5) -> final: 4,5,6,7. Hangi round'un bonus oldugu
# round URETILIRKEN duel_rounds.lingo_is_bonus'a YAZILIR (bkz.
# 125_lingo_bonus_rounds.sql) -- length'ten geri turetilemez cunku ayni
# uzunluk hem normal hem bonus basamakta tekrar eder.
LINGO_BONUS_MULTIPLIER = 2
LINGO_LENGTH_SEQUENCE: list[tuple[int, bool]] = [
    (4, False), (4, False), (4, False), (4, True),
    (5, False), (5, False), (5, False), (5, True),
    (4, False), (5, False), (6, False), (7, False),
]
# Tam kelime yazmak tek harf tiklamaktan daha uzun surdugu icin wordle
# duellosundan (45sn) biraz daha uzun bir sure. 27 Kasim 2026 guncellemesi
# sonrasi bu artik OYUNCUYA GOSTERILEN/UYGULANAN bir sayac DEGIL -- sadece
# begin_current_round'un round_row.ends_at'ini doldurmak icin kullaniliyor,
# ki advance_round bir katilimci hic tahmin göndermeden ortadan kaybolursa
# turu sonsuza kadar bekletmesin (arka plan guvenlik agi). Oyuncunun
# GERCEKTEN hissettigi sure artik SADECE asagidaki LINGO_ATTEMPT_SECONDS --
# kullanicinin kendi istegi ("lingo da sure de olmasi lazim, her kelime
# icin 10 saniye ... yanlis olursa 2. deneme icin tekrardan 10 saniye
# baslayacak") uzerine, games.py::LINGO_ATTEMPT_SECONDS ile AYNI deger
# (cross-module import yerine bilincli tekrar, bu dosyadaki diger
# sabitlerle ayni ilke). ONEMLI KAPSAM KARARI (27 Kasim 2026): kullanicinin
# tarif ettigi TRT1 "Lingo Turkiye" final/risk-bank (double-or-nothing)
# bolumu SADECE tek-oyunculu modda (games.py) uygulandi -- duello
# round'lari duel-seviyesinde PAYLASILAN tek bir current_round_index
# uzerinden senkron ilerledigi icin (bir oyuncu "banka yatirip" diger
# oyuncu devam ederken round'lar ayrisir -- mevcut mimari buna uygun
# degil), bu pass'te duelloya SADECE 10 sn/deneme sayaci eklendi; final/
# risk-bank mekanigi duello icin AYRI bir takip isi olarak ERTELENDI.
LINGO_ROUND_DURATION_SECONDS = 60
LINGO_ATTEMPT_SECONDS = 10
LINGO_COMPLETE_POINTS = 10
LINGO_FIRST_FINISH_BONUS = 5


def _get_learning_lang(user_id: str) -> str:
    profile = (
        supabase_admin.table("profiles")
        .select("learning_lang")
        .eq("id", user_id)
        .single()
        .execute()
    )
    return (profile.data or {}).get("learning_lang", "en")


def _get_duel_or_404(duel_id: str) -> dict:
    duel = (
        supabase_admin.table("duels")
        .select("*")
        .eq("id", duel_id)
        .single()
        .execute()
    )
    if not duel.data:
        raise HTTPException(status_code=404, detail="Düello odası bulunamadı.")
    return duel.data


def _participant_count(duel_id: str) -> int:
    result = (
        supabase_admin.table("duel_participants")
        .select("user_id", count="exact")
        .eq("duel_id", duel_id)
        .is_("left_at", "null")
        .execute()
    )
    return result.count or 0


def _profile_card(user_id: str) -> UserCard | None:
    row = (
        supabase_admin.table("profiles")
        .select("id, username, display_name, avatar_url, level")
        .eq("id", user_id)
        .limit(1)
        .execute()
        .data
    )
    if not row:
        return None
    p = row[0]
    return UserCard(
        id=p["id"],
        username=p.get("username"),
        display_name=p.get("display_name"),
        avatar_url=p.get("avatar_url"),
        level=p.get("level", 1),
    )


def _add_participant(duel_id: str, user_id: str) -> None:
    """join_duel VE davet kabul akisinin ORTAK katilimci-ekleme mantigi
    (Faz 3f oncesi sadece join_duel icindeydi, tekrar kullanim icin
    ayrildi) -- zaten katilimciysa (ayrilmissa) left_at'i temizler,
    degilse yeni satir ekler. Kapasite kontrolu CAGIRANIN
    sorumlulugunda (join_duel ve accept_duel_invite ayri ayri, farkli
    hata mesajlariyla kontrol ediyor)."""
    existing = (
        supabase_admin.table("duel_participants")
        .select("user_id, left_at")
        .eq("duel_id", duel_id)
        .eq("user_id", user_id)
        .execute()
        .data
    )
    if existing:
        if existing[0].get("left_at"):
            supabase_admin.table("duel_participants").update(
                {"left_at": None}
            ).eq("duel_id", duel_id).eq("user_id", user_id).execute()
        return
    supabase_admin.table("duel_participants").insert(
        {"duel_id": duel_id, "user_id": user_id}
    ).execute()


def _to_duel_response(duel: dict) -> DuelResponse:
    return DuelResponse(
        id=duel["id"],
        mode=duel["mode"],
        status=duel["status"],
        learning_lang=duel["learning_lang"],
        created_by=duel["created_by"],
        max_players=duel["max_players"],
        round_count=duel["round_count"],
        created_at=duel["created_at"],
        started_at=duel.get("started_at"),
        ended_at=duel.get("ended_at"),
        participant_count=_participant_count(duel["id"]),
        roadmap_stage=duel.get("roadmap_stage"),
        roadmap_node=duel.get("roadmap_node"),
    )


# Faz 3e zorluk kademesi (10 Eylül 2026 ürün kararı): hem düelloda hem
# ligde (bkz. Faz 3b) seviye ilerledikçe zorlaşmalı. general_word_pool
# difficulty_level'ı zaten 3 kademeli (beginner/intermediate/advanced,
# her dil için ~900 kelime/kademe, definition backfill %100 — bkz.
# istatistik sorgusu 10 Eylül 2026) — yeni bir üretim altyapısı kurmaya
# gerek kalmadan, mevcut havuz kademeye göre bölünerek kullanılıyor.
DIFFICULTY_PROGRESSION = ["beginner", "intermediate", "advanced"]


def _difficulty_band_for_round(round_index: int, total_rounds: int) -> str:
    """Tur sırasına göre zorluk kademesi: ilk 1/3 kolay, orta 1/3 orta,
    son 1/3 zor — düello/lig ilerledikçe zorlaşsın diye. NOT: bu, TEK bir
    düello/maç İÇİNDEKİ ilerlemeyi kademelendirir; kullanıcının genel
    hesap seviyesine (profiles.level) göre başlangıç kademesini kaydırma
    (ör. seviye 30 oyuncuya hep 'advanced' ile başlama) BİLİNÇLİ OLARAK
    bu ilk versiyonda YOK — çok-oyunculu bir düelloda katılımcıların
    seviyeleri farklı olabileceği için "kimin seviyesi baz alınacak"
    netleşmeden eklenmedi; gerçek kullanım verisiyle değerlendirilecek."""
    if total_rounds <= 1:
        return DIFFICULTY_PROGRESSION[0]
    progress = round_index / total_rounds
    if progress < 1 / 3:
        return DIFFICULTY_PROGRESSION[0]
    if progress < 2 / 3:
        return DIFFICULTY_PROGRESSION[1]
    return DIFFICULTY_PROGRESSION[2]


def _fetch_band_candidates(learning_lang: str, difficulty_level: str) -> list[dict]:
    """Bir zorluk kademesindeki kelimeleri (id, word, definition) çeker,
    metin bazlı dedupe eder (aynı kelimenin farklı target_lang satırları
    olabilir)."""
    rows = (
        supabase_admin.table("general_word_pool")
        .select("id, word, definition")
        .eq("source_lang", learning_lang)
        .eq("is_active", True)
        .eq("difficulty_level", difficulty_level)
        .not_.is_("definition", "null")
        .limit(ROUND_CANDIDATE_FETCH_LIMIT)
        .execute()
        .data
    ) or []
    unique: dict[str, dict] = {}
    for row in rows:
        key = row["word"].strip().lower()
        if key not in unique:
            unique[key] = row
    return list(unique.values())


def _generate_rounds(duel_id: str, learning_lang: str, round_count: int) -> int:
    """Oda başlarken (start_duel) TÜM turları önceden üretir — round içeriği
    zamana göre değil, oda açılışında bir kerede belirlenir (games.py'deki
    canlı/adaptif next-word akışından farklı olarak, burada tüm oyuncuların
    AYNI soruları AYNI sırada görmesi gerekiyor).

    Faz 3e ürün kararı gereği SADECE hedef dilde: general_word_pool.definition
    (tanım) gösterilir, doğru "word" 4 seçenekten bulunur — games.py'deki
    "definition_to_word" yönüyle birebir aynı desen, ama native_lang'e HİÇ
    bakılmaz. Ayrıca zorluk _difficulty_band_for_round'a göre round_index
    ilerledikçe kolay->orta->zor kademeleniyor (bkz. yukarısı).

    Havuz tazeliği (10 Eylül 2026 kullanıcı sorusu — "hep aynı sorular
    olmamalı"): her çağrıda o kademenin havuzundan random.sample ile
    seçiliyor, sabit/statik bir soru seti YOK — ama bu, AYNI kullanıcının
    GEÇMİŞ düellolarında gördüğü kelimeleri hatırlayıp DIŞLAMIYOR (games.py
    _attempted_ids desenindeki gibi bir kullanıcı-bazlı geçmiş takibi
    BİLİNÇLİ OLARAK bu ilk versiyonda YOK). Havuz zaten dil başına
    kademe başına ~900 kelime olduğu için (definition backfill %100)
    kısa vadede pratikte tekrar riski düşük; gerçek kullanım verisi tekrarın
    fark edildiğini gösterirse eklenecek.

    Havuzda (tüm kademeler toplam) yeterli farklı kelime yoksa (< 4, bir
    soru için bile distractor yetmez) 0 döner — çağıran taraf (start_duel)
    bunu 400'e çevirir. round_count'tan AZ ama >=4 farklı kelime varsa,
    üretilebilen kadar tur üretilir (duel.round_count DEĞİŞTİRİLMEZ, sadece
    fiilen üretilen tur sayısı bundan az olabilir — advance ucu buna göre
    davranır, bkz. aşağı).
    """
    band_pools = {
        level: _fetch_band_candidates(learning_lang, level) for level in DIFFICULTY_PROGRESSION
    }
    combined_unique: dict[str, dict] = {}
    for pool in band_pools.values():
        for w in pool:
            combined_unique.setdefault(w["word"].strip().lower(), w)
    combined_pool = list(combined_unique.values())

    if len(combined_pool) < 4:
        return 0

    actual_round_count = min(round_count, len(combined_pool))
    used_words: set[str] = set()
    rounds_to_insert = []

    for index in range(actual_round_count):
        band = _difficulty_band_for_round(index, actual_round_count)
        band_pool = [w for w in band_pools[band] if w["word"] not in used_words]
        if not band_pool:
            # Bu kademede kelime tükendi (küçük bir dil/kademe için olası) —
            # tekrar olmasın diye tüm havuza (zorluk farkı gözetmeksizin) düş.
            band_pool = [w for w in combined_pool if w["word"] not in used_words]
        if not band_pool:
            break

        chosen = random.choice(band_pool)
        used_words.add(chosen["word"])

        distractor_pool = [w for w in band_pools[band] if w["word"] != chosen["word"]]
        if len(distractor_pool) < 3:
            extra = [
                w
                for w in combined_pool
                if w["word"] != chosen["word"] and w not in distractor_pool
            ]
            distractor_pool = distractor_pool + extra
        distractor_picks = random.sample(distractor_pool, min(3, len(distractor_pool)))
        options = [chosen["word"]] + [d["word"] for d in distractor_picks]
        random.shuffle(options)

        rounds_to_insert.append(
            {
                "duel_id": duel_id,
                "round_index": index,
                "general_word_id": chosen["id"],
                "options": options,
                "correct_option": chosen["word"],
            }
        )

    supabase_admin.table("duel_rounds").insert(rounds_to_insert).execute()
    return len(rounds_to_insert)


def _get_round_or_404(duel_id: str, round_index: int) -> dict:
    row = (
        supabase_admin.table("duel_rounds")
        .select("*")
        .eq("duel_id", duel_id)
        .eq("round_index", round_index)
        .single()
        .execute()
    )
    if not row.data:
        raise HTTPException(status_code=404, detail="Tur bulunamadı.")
    return row.data


def _active_participant_ids(duel_id: str) -> list[str]:
    rows = (
        supabase_admin.table("duel_participants")
        .select("user_id")
        .eq("duel_id", duel_id)
        .is_("left_at", "null")
        .execute()
        .data
    ) or []
    return [r["user_id"] for r in rows]


def _definition_for_round(round_row: dict) -> str:
    """duel_rounds satırından tanımı çeker. general_word_id NOT NULL FK
    olduğu için tek bir SELECT ile general_word_pool.definition okunur —
    round üretiminde (bkz. _generate_rounds) options/correct_option zaten
    metin olarak gömüldüğü için burada SADECE definition eksik kalıyordu."""
    row = (
        supabase_admin.table("general_word_pool")
        .select("definition")
        .eq("id", round_row["general_word_id"])
        .single()
        .execute()
    )
    return (row.data or {}).get("definition") or ""


def _reveal_pattern(word: str, guessed_letters: list[str]) -> str:
    """games.py::_reveal_pattern ile BIREBIR AYNI -- 'apple', ['a','p'] ->
    'a p p _ _'. Duel'in kendi round-servis modulunde kucuk bir saf
    fonksiyonu tekrar tanimlamak (games.py'den import etmek yerine),
    route modulleri arasinda capraz bagimlilik olusturmamak icin bilincli
    bir tercih -- ayni ilke bu dosyanin baska yerlerinde de var (ornegin
    _definition_for_round, games.py'deki desenle ayni ama bagimsiz)."""
    guessed_lower = {g.lower() for g in guessed_letters}
    chars = []
    for ch in word:
        if not ch.isalpha() or ch.lower() in guessed_lower:
            chars.append(ch)
        else:
            chars.append("_")
    return " ".join(chars)


def _get_user_native_lang(user_id: str) -> str:
    """games.py::_get_profile_langs'in SADECE native_lang doneni --
    cross-module import yerine bilincli tekrar (bu dosyadaki diger
    sabit/yardimcilarla AYNI ilke). 27 Kasim 2026 -- SADECE Lingo modunun
    anlam gosterimi icin eklendi (bkz. _round_public_response lingo dali);
    modulun geri kalani BILINCLI OLARAK native_lang KULLANMAZ (yukaridaki
    modul docstring'ine bkz. -- katilimcilarin FARKLI ana dili olabilir)."""
    profile = (
        supabase_admin.table("profiles")
        .select("native_lang")
        .eq("id", user_id)
        .single()
        .execute()
    )
    return (profile.data or {}).get("native_lang", "tr")


def _fetch_lingo_meaning(learning_lang: str, word_text: str, native_lang: str) -> str | None:
    """27 Kasim 2026, kullanici istegi: "kelimenin turkcesinin gozukmesi
    iyi bir sey ... normalde kelime ile ilgili hic kopya olmamasi lazim"
    -- Lingo'da (diger duello modlarinin aksine) kelimenin anlami BILEREK
    gosteriliyor (pedagojik amac: zayif Ingilizce/kelime bilgisi). Ancak
    general_word_pool satirlari (source_lang, target_lang) ciftine gore
    AYRI AYRI tutuluyor ve round URETILIRKEN hangi target_lang'tan
    secildigi rastgele/ongorulemez (bkz. _fetch_length_candidates --
    target_lang'a hic bakmiyor) -- o yuzden round_row.general_word_id'den
    DOGRUDAN okumuyoruz, BU KULLANICININ KENDI native_lang'ine gore AYRI
    bir satir ariyoruz. O dil icin ceviri hic backfill edilmemisse (kucuk
    bir dil icin olasi) sessizce None doner (anlam kutusu hic gosterilmez,
    kelimeyi tahmin etmeye engel olmaz)."""
    row = (
        supabase_admin.table("general_word_pool")
        .select("meaning")
        .eq("source_lang", learning_lang)
        .eq("target_lang", native_lang)
        .eq("word", word_text)
        .eq("is_active", True)
        .limit(1)
        .execute()
        .data
    )
    return (row[0].get("meaning") if row else None) or None


def _fetch_round_word_text(round_row: dict) -> str:
    """duel_rounds.general_word_id NOT NULL FK oldugu icin tek SELECT."""
    row = (
        supabase_admin.table("general_word_pool")
        .select("word")
        .eq("id", round_row["general_word_id"])
        .single()
        .execute()
    )
    word = (row.data or {}).get("word")
    if not word:
        raise HTTPException(status_code=404, detail="Tur kelimesi bulunamadi.")
    return word


def _lingo_feedback(guess: str, target: str) -> list[str]:
    """games.py::_lingo_feedback ile BIREBIR AYNI -- iki geçişli Wordle
    algoritması (tekrarlı harfleri doğru ele alır). Cross-module import
    yerine bilinçli tekrar, bu dosyadaki _reveal_pattern ile AYNI ilke."""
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


def _fetch_length_candidates(learning_lang: str, length: int) -> list[dict]:
    """Lingo duellolari icin uzunluga gore kelime adaylari -- games.py::
    _choose_word_by_length'teki AYNI LIKE "_" (tek karakter = tek harf)
    deseni, ama burada TEK bir rastgele secim yerine TUM adaylari ceker
    ki _generate_lingo_rounds turlar arasinda TEKRARSIZ secim yapabilsin
    (_fetch_band_candidates ile AYNI ilke)."""
    pattern = "_" * length
    rows = (
        supabase_admin.table("general_word_pool")
        .select("id, word")
        .eq("source_lang", learning_lang)
        .eq("is_active", True)
        .like("word", pattern)
        .limit(ROUND_CANDIDATE_FETCH_LIMIT)
        .execute()
        .data
    ) or []
    unique: dict[str, dict] = {}
    for row in rows:
        key = row["word"].strip().lower()
        if key not in unique:
            unique[key] = row
    return list(unique.values())


def _generate_wordle_rounds(duel_id: str, learning_lang: str, round_count: int) -> int:
    """mode='wordle' duellolari icin tur uretimi -- _generate_rounds ile
    AYNI havuz/kademe (_difficulty_band_for_round, _fetch_band_candidates)
    mantigini kullanir, ama distractor/options GEREKMEZ -- her turda
    SADECE bir kelime secilir. duel_rounds.options/correct_option NOT
    NULL oldugu icin (bkz. 037_duels_schema.sql) semaya YENI migration
    eklemeden bu iki alani su sekilde doldurur: options=[] (bos dizi,
    gecerli jsonb), correct_option=secilen kelime (kayit/analiz icin --
    quiz turundeki 'kullanicinin isaretledigi sik' alaniyla ayni ruhta,
    round-servis uclari bu degeri wordle icin ASLA istemciye erken
    donmez, bkz. _round_public_response)."""
    band_pools = {
        level: _fetch_band_candidates(learning_lang, level) for level in DIFFICULTY_PROGRESSION
    }
    combined_unique: dict[str, dict] = {}
    for pool in band_pools.values():
        for w in pool:
            combined_unique.setdefault(w["word"].strip().lower(), w)
    combined_pool = list(combined_unique.values())

    if not combined_pool:
        return 0

    actual_round_count = min(round_count, len(combined_pool))
    used_words: set[str] = set()
    rounds_to_insert = []

    for index in range(actual_round_count):
        band = _difficulty_band_for_round(index, actual_round_count)
        band_pool = [w for w in band_pools[band] if w["word"] not in used_words]
        if not band_pool:
            band_pool = [w for w in combined_pool if w["word"] not in used_words]
        if not band_pool:
            break

        chosen = random.choice(band_pool)
        used_words.add(chosen["word"])

        rounds_to_insert.append(
            {
                "duel_id": duel_id,
                "round_index": index,
                "general_word_id": chosen["id"],
                "options": [],
                "correct_option": chosen["word"],
            }
        )

    supabase_admin.table("duel_rounds").insert(rounds_to_insert).execute()
    return len(rounds_to_insert)


def _generate_lingo_rounds(duel_id: str, learning_lang: str, round_count: int) -> int:
    """mode='lingo' duellolari icin tur uretimi -- _generate_wordle_rounds
    ile AYNI ilke (distractor/options gerekmez: options=[] correct_option=
    secilen kelime), ama kelime uzunlugu _difficulty_band_for_round'a
    DEGIL, TV formatindaki gibi round_index'e gore LINGO_LENGTH_SEQUENCE'a
    (4->4->5->5->6->6, games.py'deki AYNI dizi) gore belirlenir -- Lingo
    Turkiye'de zorluk sadece kelime uzunlugundan gelir, kolay/orta/zor
    kademesi (diger modlardaki gibi) YOK.

    Bir uzunlukta havuzda hic aday kalmamissa (kucuk bir dil icin olasi)
    o round_index ATLANIR (round_count'tan AZ tur uretilebilir -- diger
    uretici fonksiyonlarla AYNI, advance_round zaten "uretilen tur sayisi
    kadar" davraniyor)."""
    used_words: set[str] = set()
    rounds_to_insert = []
    actual_index = 0

    for index in range(round_count):
        length, is_bonus = LINGO_LENGTH_SEQUENCE[index % len(LINGO_LENGTH_SEQUENCE)]
        candidates = [
            w
            for w in _fetch_length_candidates(learning_lang, length)
            if w["word"].strip().lower() not in used_words
        ]
        if not candidates:
            continue

        chosen = random.choice(candidates)
        used_words.add(chosen["word"].strip().lower())

        rounds_to_insert.append(
            {
                "duel_id": duel_id,
                "round_index": actual_index,
                "general_word_id": chosen["id"],
                "options": [],
                "correct_option": chosen["word"],
                "lingo_is_bonus": is_bonus,
            }
        )
        actual_index += 1

    if rounds_to_insert:
        supabase_admin.table("duel_rounds").insert(rounds_to_insert).execute()
    return len(rounds_to_insert)


def _round_public_response(duel: dict, round_row: dict, user_id: str) -> DuelRoundPublic:
    """get_current_round/begin_current_round icin ORTAK yanit olusturucu --
    duel['mode']'a gore dallanir. wordle modunda bu KULLANICIYA ait
    duel_answers ilerleme satirini (varsa) okuyup revealed/guessed_letters/
    wrong_guesses'i doldurur; satir yoksa (henuz hic harf tahmin
    edilmemis) bos/varsayilan degerlerle (tum kelime '_' olarak) doner."""
    if duel["mode"] == "fishing":
        return _fishing_round_response(duel, round_row, user_id)
    if duel["mode"] == "wordle":
        word_text = _fetch_round_word_text(round_row)
        answer_row = (
            supabase_admin.table("duel_answers")
            .select("guessed_letters, wrong_guesses")
            .eq("duel_round_id", round_row["id"])
            .eq("user_id", user_id)
            .execute()
            .data
        )
        guessed_letters = (answer_row[0]["guessed_letters"] if answer_row else []) or []
        wrong_guesses = (answer_row[0]["wrong_guesses"] if answer_row else 0) or 0

        return DuelRoundPublic(
            round_index=round_row["round_index"],
            mode="wordle",
            revealed=_reveal_pattern(word_text, guessed_letters),
            guessed_letters=guessed_letters,
            wrong_guesses=wrong_guesses,
            max_wrong_guesses=MAX_WRONG_GUESSES,
            started_at=round_row.get("started_at"),
            ends_at=round_row.get("ends_at"),
        )

    if duel["mode"] == "lingo":
        # Faz 3i (26 Kasim 2026) -- wordle dalindaki ayni ilke: SADECE
        # cagiran KULLANICININ KENDI duel_answers satiri okunur (rakibin/
        # botun tahminleri asla bu ucten sizdirilmaz). lingo_guesses'in
        # TAM gecmisi (sadece turetilmis 'locked' degil) donuluyor ki
        # istemci sayfayi yeniden actiginda tum Wordle-tarzi tahmin
        # tahtasini (satir satir) yeniden olusturabilsin.
        word_text = _fetch_round_word_text(round_row)
        length = len(word_text)
        answer_row = (
            supabase_admin.table("duel_answers")
            .select("lingo_guesses, lingo_pot, lingo_attempt_ends_at, is_correct")
            .eq("duel_round_id", round_row["id"])
            .eq("user_id", user_id)
            .execute()
            .data
        )
        guesses = (answer_row[0]["lingo_guesses"] if answer_row else []) or []
        pot = (
            answer_row[0]["lingo_pot"]
            if answer_row and answer_row[0].get("lingo_pot") is not None
            else LINGO_START_POT
        )
        # 27 Kasim 2026 -- deneme basina 10 sn sayac: henuz hic tahmin
        # gonderilmediyse (duel_answers satiri yok) sayac round'un
        # started_at'inden baslamis sayilir (DB'ye yazmadan turetilir);
        # ilk yanlis tahminden SONRA artik duel_answers.lingo_attempt_
        # ends_at'ten okunur (bkz. submit_round_guess_word / lingo_timeout).
        # Tur zaten bu kullanici icin bittiyse (is_correct/pot<=0/max
        # deneme) sayac anlamsiz -- None donulur.
        round_over_for_user = bool(answer_row) and (
            answer_row[0].get("is_correct")
            or len(guesses) >= LINGO_MAX_GUESSES
            or pot <= 0
        )
        if round_over_for_user:
            attempt_ends_at = None
        elif answer_row and answer_row[0].get("lingo_attempt_ends_at"):
            attempt_ends_at = datetime.fromisoformat(answer_row[0]["lingo_attempt_ends_at"])
        elif round_row.get("started_at"):
            attempt_ends_at = datetime.fromisoformat(
                round_row["started_at"]
            ) + timedelta(seconds=LINGO_ATTEMPT_SECONDS)
        else:
            attempt_ends_at = None

        locked: list[str | None] = [None] * length
        for g in guesses:
            for i, f in enumerate(g["feedback"]):
                if f == "correct":
                    locked[i] = g["word"][i]

        native_lang = _get_user_native_lang(user_id)
        meaning = _fetch_lingo_meaning(duel["learning_lang"], word_text, native_lang)

        return DuelRoundPublic(
            round_index=round_row["round_index"],
            mode="lingo",
            meaning=meaning,
            lingo_word_length=length,
            lingo_locked=locked,
            lingo_guesses=guesses,
            lingo_pot=pot,
            lingo_guesses_used=len(guesses),
            lingo_max_guesses=LINGO_MAX_GUESSES,
            lingo_is_bonus=bool(round_row.get("lingo_is_bonus", False)),
            lingo_attempt_ends_at=attempt_ends_at,
            started_at=round_row.get("started_at"),
            ends_at=round_row.get("ends_at"),
        )

    return DuelRoundPublic(
        round_index=round_row["round_index"],
        mode=duel["mode"],
        definition=_definition_for_round(round_row),
        options=round_row["options"],
        started_at=round_row.get("started_at"),
        ends_at=round_row.get("ends_at"),
    )


# ============================================================
# Olta Duellosu (mode='fishing') -- 15 Aralik 2026, docs/OLTA_DUELLOSU_PROJE.md
# Kelimeyi ILK dogru bilen turdaki baligi tutar. Karar SUNUCU zamaniyla ve
# atomik: UPDATE duel_rounds SET winner_id=.. WHERE id=.. AND winner_id IS NULL.
# Sabitler/yol haritasi: app/services/fishing_config.py
# ============================================================
def _generate_fishing_rounds(
    duel_id: str,
    learning_lang: str,
    weights: list[float] | None = None,
    golden_chance: float = fc.DEFAULT_GOLDEN_CHANCE,
) -> int:
    """Olta duellosu icin FISHING_MAX_ROUNDS (18) turu onceden uretir -- 3 dk
    / 10 sn; kimsenin tutmadigi turlar da sure yedigi icin mac 10 baliga
    ulasmadan bitebilir. Kelime kaynagi _generate_rounds ile AYNI havuz
    (general_word_pool, secili seviyeyle SINIRLI DEGIL -- tum kademeler).
    Tur zorlugu rastgele (weights: beginner/intermediate/advanced agirligi):
    kolay = kucuk balik (1), orta (2), zor (3); 'golden' (nadir altin balik,
    5 puan) her zaman zor kelimeden. Ilk tur altin olmaz. Yeterli kelime
    yoksa (<4) 0 doner."""
    weights = weights or fc.DEFAULT_WEIGHTS
    band_pools = {level: _fetch_band_candidates(learning_lang, level) for level in fc.FISHING_BANDS}
    combined_unique: dict[str, dict] = {}
    for pool in band_pools.values():
        for w in pool:
            combined_unique.setdefault(w["word"].strip().lower(), w)
    combined_pool = list(combined_unique.values())
    if len(combined_pool) < 4:
        return 0

    total = min(fc.FISHING_MAX_ROUNDS, len(combined_pool))
    used_words: set[str] = set()
    rows = []
    for index in range(total):
        golden = index > 0 and random.random() < golden_chance
        band = "advanced" if golden else random.choices(fc.FISHING_BANDS, weights=weights)[0]
        band_pool = [w for w in band_pools[band] if w["word"] not in used_words]
        if not band_pool:
            band_pool = [w for w in combined_pool if w["word"] not in used_words]
        if not band_pool:
            break
        chosen = random.choice(band_pool)
        used_words.add(chosen["word"])

        distractor_pool = [w for w in band_pools[band] if w["word"] != chosen["word"]]
        if len(distractor_pool) < 3:
            extra = [w for w in combined_pool if w["word"] != chosen["word"] and w not in distractor_pool]
            distractor_pool = distractor_pool + extra
        picks = random.sample(distractor_pool, min(3, len(distractor_pool)))
        options = [chosen["word"]] + [d["word"] for d in picks]
        random.shuffle(options)

        kind = "golden" if golden else fc.FISHING_BAND_KIND[band]
        rows.append(
            {
                "duel_id": duel_id,
                "round_index": index,
                "general_word_id": chosen["id"],
                "options": options,
                "correct_option": chosen["word"],
                "fish_kind": kind,
                "fish_points": fc.FISHING_FISH_POINTS[kind],
            }
        )

    supabase_admin.table("duel_rounds").insert(rows).execute()
    return len(rows)


def _claim_fish(duel_id: str, round_row: dict, user_id: str, won_at: datetime) -> bool:
    """Baligi atomik tutar: sadece winner_id hala NULL ise yazar (ilk gelen
    kazanir, esitlikte sunucuya once ulasan). True = bu cagri kazandi; skor
    fish_points kadar artirilir."""
    claimed = (
        supabase_admin.table("duel_rounds")
        .update({"winner_id": user_id, "won_at": won_at.isoformat()})
        .eq("id", round_row["id"])
        .is_("winner_id", "null")
        .execute()
        .data
    )
    if not claimed:
        return False
    participant = (
        supabase_admin.table("duel_participants")
        .select("score")
        .eq("duel_id", duel_id)
        .eq("user_id", user_id)
        .single()
        .execute()
    )
    new_score = (participant.data or {}).get("score", 0) + (round_row.get("fish_points") or 0)
    supabase_admin.table("duel_participants").update({"score": new_score}).eq(
        "duel_id", duel_id
    ).eq("user_id", user_id).execute()
    return True


def _resolve_fishing_bots(duel: dict, round_row: dict) -> dict:
    """Turdaki bot katilimcilarin PLANLANAN dogru cevap zamani gelmisse
    (tur basindan beri gecen sure >= plan) baligi onlar adina tutar; won_at
    = planlanan zaman (sunucu saatine gore adil yaris). Insan cevabi,
    polling ve advance tarafindan cagrilir -- insan cevabindan ONCE
    cagrilmasi sart (bot daha once tutmus olabilir). Guncel round_row doner."""
    if round_row.get("winner_id") or not round_row.get("started_at"):
        return round_row
    started = datetime.fromisoformat(round_row["started_at"])
    elapsed = (datetime.now(UTC) - started).total_seconds()
    active_ids = _active_participant_ids(duel["id"])
    if not active_ids:
        return round_row
    bots = (
        supabase_admin.table("profiles")
        .select("id, bot_difficulty")
        .in_("id", active_ids)
        .eq("is_bot", True)
        .execute()
        .data
    ) or []
    best: tuple[float, str] | None = None
    for bot in bots:
        offset = fc.bot_claim_offset(
            round_row["id"], bot["id"], bot.get("bot_difficulty") or "orta"
        )
        if offset is not None and offset <= elapsed and (best is None or offset < best[0]):
            best = (offset, bot["id"])
    if best is None:
        return round_row
    _claim_fish(duel["id"], round_row, best[1], started + timedelta(seconds=best[0]))
    fresh = (
        supabase_admin.table("duel_rounds").select("*").eq("id", round_row["id"]).single().execute()
    )
    return fresh.data or round_row


def _fishing_caught_count(duel_id: str) -> int:
    return (
        supabase_admin.table("duel_rounds")
        .select("id", count="exact")
        .eq("duel_id", duel_id)
        .not_.is_("winner_id", "null")
        .execute()
        .count
        or 0
    )


def _fishing_match_over(duel: dict) -> bool:
    """Mac 10 balik tutulunca VEYA 3 dakika dolunca biter."""
    if _fishing_caught_count(duel["id"]) >= fc.FISHING_TARGET_FISH:
        return True
    if duel.get("started_at"):
        started = datetime.fromisoformat(duel["started_at"])
        if (datetime.now(UTC) - started).total_seconds() >= fc.FISHING_MATCH_SECONDS:
            return True
    return False


def _record_roadmap_result(duel: dict, participant_rows: list[dict]) -> None:
    """Yol haritasindan acilan mac bittiyse: insan oyuncu botu KESIN farkla
    (>) yendiyse dugumu tamamlandi isaretler (berabere = tekrar). En iyi
    skor korunur."""
    stage, node = duel.get("roadmap_stage"), duel.get("roadmap_node")
    if not stage or not node or len(participant_rows) < 2:
        return
    bot_ids = _bot_profile_ids()
    humans = [p for p in participant_rows if p["user_id"] not in bot_ids]
    bots = [p for p in participant_rows if p["user_id"] in bot_ids]
    if len(humans) != 1 or not bots:
        return
    human = humans[0]
    if human["score"] <= max(b["score"] for b in bots):
        return
    existing = (
        supabase_admin.table("fishing_roadmap_progress")
        .select("best_score")
        .eq("user_id", human["user_id"])
        .eq("stage", stage)
        .eq("node", node)
        .execute()
        .data
    )
    best = max(human["score"], existing[0]["best_score"]) if existing else human["score"]
    supabase_admin.table("fishing_roadmap_progress").upsert(
        {
            "user_id": human["user_id"],
            "stage": stage,
            "node": node,
            "best_score": best,
            "completed_at": datetime.now(UTC).isoformat(),
        },
        on_conflict="user_id,stage,node",
    ).execute()


def _fishing_round_response(duel: dict, round_row: dict, user_id: str) -> DuelRoundPublic:
    round_row = _resolve_fishing_bots(duel, round_row)
    now = datetime.now(UTC)
    ends_at = round_row.get("ends_at")
    expired = bool(ends_at) and now > datetime.fromisoformat(ends_at)
    over = bool(round_row.get("winner_id")) or expired

    lock_until = None
    answer_row = (
        supabase_admin.table("duel_answers")
        .select("fishing_lock_until")
        .eq("duel_round_id", round_row["id"])
        .eq("user_id", user_id)
        .execute()
        .data
    )
    if answer_row and answer_row[0].get("fishing_lock_until"):
        candidate = datetime.fromisoformat(answer_row[0]["fishing_lock_until"])
        if candidate > now:
            lock_until = candidate

    score_rows = (
        supabase_admin.table("duel_participants")
        .select("user_id, score")
        .eq("duel_id", duel["id"])
        .execute()
        .data
    ) or []
    match_ends_at = None
    if duel.get("started_at"):
        match_ends_at = datetime.fromisoformat(duel["started_at"]) + timedelta(
            seconds=fc.FISHING_MATCH_SECONDS
        )
    return DuelRoundPublic(
        round_index=round_row["round_index"],
        mode="fishing",
        definition=_definition_for_round(round_row),
        options=round_row["options"],
        fish_kind=round_row.get("fish_kind"),
        fish_points=round_row.get("fish_points"),
        winner_id=round_row.get("winner_id"),
        won_at=round_row.get("won_at"),
        lock_until=lock_until,
        server_now=now,
        correct_option=round_row["correct_option"] if over else None,
        fish_caught=_fishing_caught_count(duel["id"]),
        fish_target=fc.FISHING_TARGET_FISH,
        match_ends_at=match_ends_at,
        scores={r["user_id"]: r["score"] for r in score_rows},
        started_at=round_row.get("started_at"),
        ends_at=round_row.get("ends_at"),
    )


def _bot_profile_ids() -> set[str]:
    """Tum bot (is_bot=true) profil id'lerini doner -- oda doldurma ve
    katilimci filtreleme icin kucuk, sik cagrilan bir yardimci (bot
    havuzu ~30 kisi, maliyeti onemsiz)."""
    rows = (
        supabase_admin.table("profiles").select("id").eq("is_bot", True).execute().data
    ) or []
    return {r["id"] for r in rows}


def _fill_duel_with_bot_if_needed(duel: dict) -> None:
    """Bekleyen (status='waiting') bir odada rakip bulunamiyorsa (kullanici
    sorusu, 10 Eylul 2026) zaman icinde bot ekler. Ilk BOT_FILL_INITIAL_
    DELAY_SECONDS saniye gercek bir rakip icin beklenir; sonra kademeli
    olarak (BOT_FILL_INTERVAL_SECONDS'ta bir +1) en fazla
    min(max_players, BOT_FILL_MAX_TOTAL) toplam katilimciya kadar bot
    eklenir -- 8 kisilik bos bir odanin aninda 7 bot ile dolmasi yerine,
    gercekci bir "eslesme" hissi icin."""
    if duel["status"] != "waiting":
        return
    try:
        created_at = datetime.fromisoformat(duel["created_at"])
    except (TypeError, ValueError):
        return
    elapsed = (datetime.now(UTC) - created_at).total_seconds()
    if elapsed < BOT_FILL_INITIAL_DELAY_SECONDS:
        return

    target_total = min(duel["max_players"], BOT_FILL_MAX_TOTAL)
    allowed_bots = min(
        target_total - 1,
        1 + int((elapsed - BOT_FILL_INITIAL_DELAY_SECONDS) // BOT_FILL_INTERVAL_SECONDS),
    )
    if allowed_bots <= 0:
        return

    participant_rows = (
        supabase_admin.table("duel_participants")
        .select("user_id")
        .eq("duel_id", duel["id"])
        .is_("left_at", "null")
        .execute()
        .data
    ) or []
    current_ids = {p["user_id"] for p in participant_rows}
    if len(current_ids) >= duel["max_players"]:
        return

    bot_ids = _bot_profile_ids()
    current_bot_count = len(current_ids & bot_ids)
    if current_bot_count >= allowed_bots:
        return

    available_bots = list(bot_ids - current_ids)
    if not available_bots:
        return

    chosen = random.choice(available_bots)
    supabase_admin.table("duel_participants").insert(
        {"duel_id": duel["id"], "user_id": chosen}
    ).execute()


def _submit_bot_answer(duel_id: str, round_row: dict, bot_id: str, difficulty: str) -> None:
    """Bir bot katilimci icin bu tura otomatik cevap uretir -- gercek
    submit_round_answer ile AYNI skor/kayit mantigi (kasitli kod
    tekrari: bot'lar current_user bagimliligi olmadan, sunucu ic
    cagrisiyla cevapliyor). Dogruluk orani BOT_ANSWER_ACCURACY'den
    zorluga gore gelir."""
    accuracy = BOT_ANSWER_ACCURACY.get(difficulty, BOT_ANSWER_ACCURACY["orta"])
    is_correct = random.random() < accuracy
    if is_correct:
        selected_option = round_row["correct_option"]
    else:
        wrong_options = [o for o in round_row["options"] if o != round_row["correct_option"]]
        selected_option = random.choice(wrong_options) if wrong_options else round_row["correct_option"]

    supabase_admin.table("duel_answers").insert(
        {
            "duel_round_id": round_row["id"],
            "user_id": bot_id,
            "selected_option": selected_option,
            "is_correct": is_correct,
        }
    ).execute()

    if is_correct:
        participant = (
            supabase_admin.table("duel_participants")
            .select("score")
            .eq("duel_id", duel_id)
            .eq("user_id", bot_id)
            .single()
            .execute()
        )
        new_score = (participant.data or {}).get("score", 0) + ANSWER_SCORE_POINTS
        supabase_admin.table("duel_participants").update({"score": new_score}).eq(
            "duel_id", duel_id
        ).eq("user_id", bot_id).execute()


def _auto_answer_bots(duel_id: str, round_row: dict, active_ids: list[str]) -> None:
    """active_ids icindeki bot katilimcilardan bu turu HENUZ cevaplamamis
    olanlara otomatik cevap urettirir -- advance_round'un basinda
    cagrilir, boylece bot'lar gercek kullanicinin cevabini "beklemis"
    gibi gorunur (cagrinin kendisi genelde bir insan cevap verip
    advance_round'u tetikledikten hemen sonra gelir, bkz. mobil/web
    tick() -- stale-closure duzeltmesi sonrasi)."""
    if not active_ids:
        return
    bot_rows = (
        supabase_admin.table("profiles")
        .select("id, bot_difficulty")
        .in_("id", active_ids)
        .eq("is_bot", True)
        .execute()
        .data
    ) or []
    if not bot_rows:
        return

    answered_rows = (
        supabase_admin.table("duel_answers")
        .select("user_id")
        .eq("duel_round_id", round_row["id"])
        .execute()
        .data
    ) or []
    already_answered = {r["user_id"] for r in answered_rows}

    for bot in bot_rows:
        if bot["id"] in already_answered:
            continue
        _submit_bot_answer(duel_id, round_row, bot["id"], bot.get("bot_difficulty") or "orta")


def _submit_bot_hangman_progress(duel_id: str, round_row: dict, bot_id: str, difficulty: str) -> None:
    """mode='wordle' icin _submit_bot_answer'in karsiligi -- bot katilimci
    icin bu turu BASTAN SONA simule eder (gercek guess-letter endpoint'i
    HTTP cagrisi gerektirdigi icin bot'lar oraya ugramaz, ayni tamamlanma/
    skor mantigi burada tekrarlanir -- kasitli kod tekrari, _submit_bot_
    answer ile ayni gerekce). accuracy, dogru harfi secme olasiligi olarak
    kullanilir; yanlis secildiginde kelimede OLMAYAN rastgele bir harf
    secilir."""
    word_text = _fetch_round_word_text(round_row)
    accuracy = BOT_ANSWER_ACCURACY.get(difficulty, BOT_ANSWER_ACCURACY["orta"])
    word_letters = sorted({c.lower() for c in word_text if c.isalpha()})
    alphabet = "abcdefghijklmnopqrstuvwxyz"
    remaining_correct = list(word_letters)
    random.shuffle(remaining_correct)
    guessed: list[str] = []
    wrong_guesses = 0

    while remaining_correct and wrong_guesses < MAX_WRONG_GUESSES:
        if random.random() < accuracy:
            letter = remaining_correct.pop()
        else:
            wrong_candidates = [c for c in alphabet if c not in word_letters and c not in guessed]
            if not wrong_candidates:
                letter = remaining_correct.pop()
            else:
                letter = random.choice(wrong_candidates)
        if letter not in guessed:
            guessed.append(letter)
            if letter not in word_letters:
                wrong_guesses += 1

    revealed = _reveal_pattern(word_text, guessed)
    is_complete = "_" not in revealed
    round_over = is_complete or wrong_guesses >= MAX_WRONG_GUESSES

    first_to_finish = False
    if is_complete:
        prior_finishers = (
            supabase_admin.table("duel_answers")
            .select("id", count="exact")
            .eq("duel_round_id", round_row["id"])
            .eq("is_correct", True)
            .execute()
            .count
            or 0
        )
        first_to_finish = prior_finishers == 0

    supabase_admin.table("duel_answers").insert(
        {
            "duel_round_id": round_row["id"],
            "user_id": bot_id,
            "selected_option": word_text if round_over else None,
            "is_correct": is_complete,
            "guessed_letters": guessed,
            "wrong_guesses": wrong_guesses,
        }
    ).execute()

    if is_complete:
        participant = (
            supabase_admin.table("duel_participants")
            .select("score")
            .eq("duel_id", duel_id)
            .eq("user_id", bot_id)
            .single()
            .execute()
        )
        score = (participant.data or {}).get("score", 0) + WORDLE_COMPLETE_POINTS
        if first_to_finish:
            score += WORDLE_FIRST_FINISH_BONUS
        supabase_admin.table("duel_participants").update({"score": score}).eq(
            "duel_id", duel_id
        ).eq("user_id", bot_id).execute()


def _auto_complete_hangman_bots(duel_id: str, round_row: dict, active_ids: list[str]) -> None:
    """advance_round basinda cagrilir -- _auto_answer_bots'un wordle
    karsiligi: bu turu henuz BITIRMEMIS (ne tamamlamis ne hakki tukenmis)
    bot katilimcilar icin turu simule eder."""
    if not active_ids:
        return
    bot_rows = (
        supabase_admin.table("profiles")
        .select("id, bot_difficulty")
        .in_("id", active_ids)
        .eq("is_bot", True)
        .execute()
        .data
    ) or []
    if not bot_rows:
        return

    progress_rows = (
        supabase_admin.table("duel_answers")
        .select("user_id, is_correct, wrong_guesses")
        .eq("duel_round_id", round_row["id"])
        .execute()
        .data
    ) or []
    finished_ids = {
        r["user_id"]
        for r in progress_rows
        if r.get("is_correct") or (r.get("wrong_guesses") or 0) >= MAX_WRONG_GUESSES
    }

    for bot in bot_rows:
        if bot["id"] in finished_ids:
            continue
        _submit_bot_hangman_progress(duel_id, round_row, bot["id"], bot.get("bot_difficulty") or "orta")


def _submit_bot_lingo_progress(duel_id: str, round_row: dict, bot_id: str, difficulty: str) -> None:
    """mode='lingo' icin _submit_bot_hangman_progress'in karsiligi -- bot
    katilimci icin bu turu BASTAN SONA simule eder. Bu satirin icerigi
    HIC KIMSEYE GOSTERILMEZ (_round_public_response SADECE cagiran
    kullanicinin KENDI satirini okur, bkz. o fonksiyonun docstring'i) --
    bu yuzden yanlis denemeler icin gercek bir sozluk kelimesi aramaya
    gerek yok: hedef kelimenin harfleri KARISTIRILARAK ayni uzunlukta
    gecerli (ama anlamsiz) bir "yanlis tahmin" uretilir, _submit_bot_
    answer'daki basit bernoulli deseniyle AYNI ruhta her denemede
    accuracy olasiligiyla dogru kelime denenir -- LINGO_MAX_GUESSES
    denemede hic tutturamazsa bot o turu TAMAMLAYAMAMIS sayilir (hangman
    bot simulasyonundaki "hakki tukenebilir" olasiligiyla AYNI ilke)."""
    word_text = _fetch_round_word_text(round_row)
    target = word_text.lower()
    accuracy = BOT_ANSWER_ACCURACY.get(difficulty, BOT_ANSWER_ACCURACY["orta"])

    guesses: list[dict] = []
    pot = LINGO_START_POT
    is_complete = False
    for _attempt in range(LINGO_MAX_GUESSES):
        if random.random() < accuracy:
            word_guess = target
        else:
            shuffled = list(target)
            random.shuffle(shuffled)
            word_guess = "".join(shuffled)
        feedback = _lingo_feedback(word_guess, target)
        guesses.append({"word": word_guess, "feedback": feedback})
        pot = max(0, pot - 1)
        if word_guess == target:
            is_complete = True
            break

    first_to_finish = False
    if is_complete:
        prior_finishers = (
            supabase_admin.table("duel_answers")
            .select("id", count="exact")
            .eq("duel_round_id", round_row["id"])
            .eq("is_correct", True)
            .execute()
            .count
            or 0
        )
        first_to_finish = prior_finishers == 0

    supabase_admin.table("duel_answers").insert(
        {
            "duel_round_id": round_row["id"],
            "user_id": bot_id,
            "selected_option": word_text,
            "is_correct": is_complete,
            "lingo_guesses": guesses,
            "lingo_pot": pot,
        }
    ).execute()

    if is_complete:
        participant = (
            supabase_admin.table("duel_participants")
            .select("score")
            .eq("duel_id", duel_id)
            .eq("user_id", bot_id)
            .single()
            .execute()
        )
        lingo_bonus_multiplier = LINGO_BONUS_MULTIPLIER if round_row.get("lingo_is_bonus") else 1
        round_points = LINGO_COMPLETE_POINTS
        if first_to_finish:
            round_points += LINGO_FIRST_FINISH_BONUS
        score = (participant.data or {}).get("score", 0) + round_points * lingo_bonus_multiplier
        supabase_admin.table("duel_participants").update({"score": score}).eq(
            "duel_id", duel_id
        ).eq("user_id", bot_id).execute()


def _auto_complete_lingo_bots(duel_id: str, round_row: dict, active_ids: list[str]) -> None:
    """advance_round basinda cagrilir -- _auto_complete_hangman_bots'un
    lingo karsiligi: bu turu henuz BITIRMEMIS (ne tamamlamis ne hakki
    tukenmis) bot katilimcilar icin turu simule eder."""
    if not active_ids:
        return
    bot_rows = (
        supabase_admin.table("profiles")
        .select("id, bot_difficulty")
        .in_("id", active_ids)
        .eq("is_bot", True)
        .execute()
        .data
    ) or []
    if not bot_rows:
        return

    progress_rows = (
        supabase_admin.table("duel_answers")
        .select("user_id, is_correct, lingo_guesses")
        .eq("duel_round_id", round_row["id"])
        .execute()
        .data
    ) or []
    finished_ids = {
        r["user_id"]
        for r in progress_rows
        if r.get("is_correct") or len(r.get("lingo_guesses") or []) >= LINGO_MAX_GUESSES
    }

    for bot in bot_rows:
        if bot["id"] in finished_ids:
            continue
        _submit_bot_lingo_progress(duel_id, round_row, bot["id"], bot.get("bot_difficulty") or "orta")


@router.post("", response_model=DuelResponse, status_code=201)
async def create_duel(
    duel_in: DuelCreate,
    current_user=Depends(get_current_user),
):
    # ücretsiz: günde 3 düello; Olta Düellosu ayrı kota ("fishing": günde 3 maç,
    # premium sınırsız)
    entitlements.consume(current_user.id, "fishing" if duel_in.mode == "fishing" else "duels")
    """Yeni düello odası aç. Oluşturan kullanıcı otomatik olarak ilk
    katılımcı olarak eklenir."""
    learning_lang = duel_in.learning_lang or _get_learning_lang(current_user.id)
    if duel_in.mode == "fishing":
        # Olta düellosu 1'e 1 (iki iskele); tur sayısı sabit (3 dk / 10 sn)
        duel_in = duel_in.model_copy(
            update={"max_players": 2, "round_count": fc.FISHING_MAX_ROUNDS}
        )

    result = (
        supabase_admin.table("duels")
        .insert(
            {
                "learning_lang": learning_lang,
                "mode": duel_in.mode,
                "created_by": current_user.id,
                "max_players": duel_in.max_players,
                "round_count": duel_in.round_count,
            }
        )
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=500, detail="Düello odası oluşturulamadı.")
    duel = result.data[0]

    supabase_admin.table("duel_participants").insert(
        {"duel_id": duel["id"], "user_id": current_user.id}
    ).execute()

    return _to_duel_response(duel)


@router.get("", response_model=DuelListResponse)
async def list_duels(
    learning_lang: str | None = Query(default=None),
    current_user=Depends(get_current_user),
):
    """Lobi — katılıma açık ('waiting') odaların listesi. Varsayılan olarak
    kullanıcının kendi öğrenme diline göre filtrelenir (farklı dil
    öğrenen kullanıcılarla eşleşme anlamsız — general_word_pool tek bir
    source_lang'e göre round üretecek)."""
    active_lang = learning_lang or _get_learning_lang(current_user.id)

    rows = (
        supabase_admin.table("duels")
        .select("*")
        .eq("status", "waiting")
        .eq("learning_lang", active_lang)
        .eq("is_private", False)
        .order("created_at", desc=True)
        .limit(50)
        .execute()
        .data
    ) or []
    return DuelListResponse(items=[_to_duel_response(d) for d in rows])


@router.get("/{duel_id}", response_model=DuelStatusResponse)
async def get_duel_status(
    duel_id: str,
    current_user=Depends(get_current_user),
):
    """Oda durumu + katılımcı listesi (canlı skor tablosu). Round içeriği
    (soru/doğru cevap) bilinçli olarak burada yok — bkz. modül docstring'i.
    Faz 3f: rakip bulunamayan bekleyen odalara burada bot eklenir (bkz.
    _fill_duel_with_bot_if_needed) — istemciler zaten bu ucu polling ile
    surekli cagiriyor, ayri bir arka plan gorevi gerekmiyor."""
    duel = _get_duel_or_404(duel_id)
    _fill_duel_with_bot_if_needed(duel)

    participant_rows = (
        supabase_admin.table("duel_participants")
        .select("user_id, score, joined_at, left_at")
        .eq("duel_id", duel_id)
        .order("score", desc=True)
        .execute()
        .data
    ) or []

    user_ids = [p["user_id"] for p in participant_rows]
    profiles_by_id: dict[str, dict] = {}
    if user_ids:
        profile_rows = (
            supabase_admin.table("profiles")
            .select("id, username, avatar_url")
            .in_("id", user_ids)
            .execute()
            .data
        ) or []
        profiles_by_id = {p["id"]: p for p in profile_rows}

    participants = [
        DuelParticipantItem(
            user_id=p["user_id"],
            username=profiles_by_id.get(p["user_id"], {}).get("username"),
            avatar_url=profiles_by_id.get(p["user_id"], {}).get("avatar_url"),
            score=p["score"],
            joined_at=p["joined_at"],
            left_at=p.get("left_at"),
        )
        for p in participant_rows
    ]

    base = _to_duel_response(duel)
    return DuelStatusResponse(**base.model_dump(), participants=participants)


@router.post("/{duel_id}/join", response_model=DuelResponse)
async def join_duel(
    duel_id: str,
    current_user=Depends(get_current_user),
):
    duel = _get_duel_or_404(duel_id)
    if duel["status"] != "waiting":
        raise HTTPException(status_code=400, detail="Bu odaya artık katılınamaz.")

    if _participant_count(duel_id) >= duel["max_players"]:
        raise HTTPException(status_code=400, detail="Oda dolu.")

    _add_participant(duel_id, current_user.id)

    return _to_duel_response(duel)


@router.post("/{duel_id}/leave", status_code=204)
async def leave_duel(
    duel_id: str,
    current_user=Depends(get_current_user),
):
    _get_duel_or_404(duel_id)
    supabase_admin.table("duel_participants").update(
        {"left_at": datetime.now(UTC).isoformat()}
    ).eq("duel_id", duel_id).eq("user_id", current_user.id).execute()


@router.post("/{duel_id}/cancel", status_code=204)
async def cancel_duel(
    duel_id: str,
    current_user=Depends(get_current_user),
):
    """Faz 3f (10 Eylul 2026 kullanici istegi -- "duello olusturan
    kisi, odayi silebilmeli"): sadece oda sahibi, sadece hala
    'waiting' durumdaki (henuz baslamamis) bir odayi iptal edebilir.
    Bu odaya bagli bekleyen (pending) davetler varsa (bkz. duel_invites,
    050) onlar da iptal edilir ki davet ekraninda 'hayalet' bir davet
    kalmasin."""
    duel = _get_duel_or_404(duel_id)
    if duel["created_by"] != current_user.id:
        raise HTTPException(status_code=403, detail="Sadece oda sahibi odayı silebilir.")
    if duel["status"] != "waiting":
        raise HTTPException(status_code=400, detail="Sadece bekleyen bir oda silinebilir.")

    supabase_admin.table("duels").update({"status": "cancelled"}).eq("id", duel_id).execute()
    supabase_admin.table("duel_invites").update(
        {"status": "cancelled", "responded_at": datetime.now(UTC).isoformat()}
    ).eq("duel_id", duel_id).eq("status", "pending").execute()


@router.post("/{duel_id}/start", response_model=DuelResponse)
async def start_duel(
    duel_id: str,
    current_user=Depends(get_current_user),
):
    """Sadece odayı açan kullanıcı başlatabilir. En az 2 katılımcı gerekir.

    Faz 3e: artık TÜM turlar burada (tek seferde) üretiliyor (bkz.
    _generate_rounds) — havuzda yeterli farklı kelime yoksa (< 4) durum
    'active'e HİÇ çekilmeden 400 döner (yarım/oynanamaz bir oda
    açılmasın diye). Turların kendisi henüz "başlamış" sayılmaz
    (started_at/ends_at NULL) — ilk tur POST .../rounds/begin ile
    başlatılır (bkz. aşağıdaki round-servis uçları).
    """
    duel = _get_duel_or_404(duel_id)
    if duel["created_by"] != current_user.id:
        raise HTTPException(status_code=403, detail="Sadece oda sahibi başlatabilir.")
    if duel["status"] != "waiting":
        raise HTTPException(status_code=400, detail="Oda zaten başlatılmış veya bitmiş.")
    if _participant_count(duel_id) < 2:
        raise HTTPException(status_code=400, detail="Başlamak için en az 2 katılımcı gerekiyor.")

    if duel["mode"] == "wordle":
        generated = _generate_wordle_rounds(duel_id, duel["learning_lang"], duel["round_count"])
    elif duel["mode"] == "lingo":
        generated = _generate_lingo_rounds(duel_id, duel["learning_lang"], duel["round_count"])
    elif duel["mode"] == "fishing":
        stage_cfg = fc.stage_config(duel.get("roadmap_stage") or 0) or {}
        generated = _generate_fishing_rounds(
            duel_id,
            duel["learning_lang"],
            stage_cfg.get("weights"),
            stage_cfg.get("golden", fc.DEFAULT_GOLDEN_CHANCE),
        )
    else:
        generated = _generate_rounds(duel_id, duel["learning_lang"], duel["round_count"])
    if generated == 0:
        raise HTTPException(
            status_code=400,
            detail="Bu dil için yeterli kelime havuzu yok, düello başlatılamıyor.",
        )

    result = (
        supabase_admin.table("duels")
        .update({"status": "active", "started_at": datetime.now(UTC).isoformat()})
        .eq("id", duel_id)
        .execute()
    )
    return _to_duel_response(result.data[0])


@router.get("/{duel_id}/rounds/current", response_model=DuelRoundPublic)
async def get_current_round(
    duel_id: str,
    current_user=Depends(get_current_user),
):
    """Şu anki turun İÇERİĞİNİ döndürür (doğru cevap HARİÇ — bkz. modül
    docstring'i). İstemciler bunu POLLING ile çeker (Realtime henüz yok).
    Tur henüz "başlamamışsa" (POST .../begin hiç çağrılmamışsa) started_at/
    ends_at null döner — istemci bu durumda begin'i çağırmalı."""
    duel = _get_duel_or_404(duel_id)
    if duel["status"] != "active":
        raise HTTPException(status_code=400, detail="Düello aktif değil.")
    round_row = _get_round_or_404(duel_id, duel["current_round_index"])
    return _round_public_response(duel, round_row, current_user.id)


@router.post("/{duel_id}/rounds/begin", response_model=DuelRoundPublic)
async def begin_current_round(
    duel_id: str,
    current_user=Depends(get_current_user),
):
    """Şu anki tur henüz başlamadıysa (started_at NULL) süresini başlatır —
    İLK kim çağırırsa (host olması gerekmez, katılımcılar odaya farklı
    zamanlarda "hazır" olabilir). Zaten başlamışsa mevcut zamanlamayı
    aynen döner (idempotent — sonradan katılan/yeniden çağıran biri turu
    YENİDEN başlatmaz)."""
    duel = _get_duel_or_404(duel_id)
    if duel["status"] != "active":
        raise HTTPException(status_code=400, detail="Düello aktif değil.")
    round_row = _get_round_or_404(duel_id, duel["current_round_index"])

    if not round_row.get("started_at"):
        now = datetime.now(UTC)
        if duel["mode"] == "wordle":
            duration = WORDLE_ROUND_DURATION_SECONDS
        elif duel["mode"] == "lingo":
            duration = LINGO_ROUND_DURATION_SECONDS
        elif duel["mode"] == "fishing":
            duration = fc.FISHING_ROUND_SECONDS
        else:
            duration = ROUND_DURATION_SECONDS
        ends_at = now + timedelta(seconds=duration)
        updated = (
            supabase_admin.table("duel_rounds")
            .update({"started_at": now.isoformat(), "ends_at": ends_at.isoformat()})
            .eq("id", round_row["id"])
            .execute()
        )
        round_row = updated.data[0]

    return _round_public_response(duel, round_row, current_user.id)


@router.post("/{duel_id}/rounds/answer", response_model=DuelAnswerResponse)
async def submit_round_answer(
    duel_id: str,
    answer_in: DuelAnswerRequest,
    current_user=Depends(get_current_user),
):
    """Şu anki tura cevap gönderir. Bir kullanıcı aynı turu SADECE BİR KEZ
    cevaplayabilir (duel_answers UNIQUE(duel_round_id, user_id) — bkz.
    migration 037); ikinci deneme 400 döner. Süre dolduysa (now > ends_at)
    de 400 döner. Doğruysa duel_participants.score ANSWER_SCORE_POINTS
    kadar artırılır (xp_service.py'deki total_xp güncellemesiyle AYNI
    oku-sonra-yaz deseni — atomik increment değil, bu kod tabanında zaten
    kabul edilen bir sınırlama)."""
    duel = _get_duel_or_404(duel_id)
    if duel["status"] != "active":
        raise HTTPException(status_code=400, detail="Düello aktif değil.")
    # BUG FIX (18 Eylul 2026 kod incelemesi): bu uc nokta mode kontrolu
    # YAPMIYORDU -- _generate_wordle_rounds'un doldurdugu correct_option
    # ALANI, wordle turlarinda dogrudan turun KELIMESI (bkz. o fonksiyonun
    # docstring'i: "correct_option=secilen kelime"). Yani bir istemci bu
    # ucu bir wordle duellosunda cagirip selected_option=kelime gonderirse,
    # harf-harf tahmin mekanigini tamamen atlayip turu tek istekte
    # "tamamlanmis" isaretleyebiliyordu (hile/oyun butunlugu acigi).
    # submit_round_guess_letter zaten simetrik kontrolu yapiyordu
    # (mode != "wordle" -> 400), burasi eksikti.
    if duel["mode"] in ("wordle", "lingo", "fishing"):
        raise HTTPException(status_code=400, detail="Bu uç nokta wordle/lingo/fishing modu için kullanılamaz.")
    round_row = _get_round_or_404(duel_id, duel["current_round_index"])

    if not round_row.get("started_at"):
        raise HTTPException(status_code=400, detail="Tur henüz başlamadı.")
    ends_at = datetime.fromisoformat(round_row["ends_at"])
    if datetime.now(UTC) > ends_at:
        raise HTTPException(status_code=400, detail="Bu tur için süre doldu.")

    existing = (
        supabase_admin.table("duel_answers")
        .select("id")
        .eq("duel_round_id", round_row["id"])
        .eq("user_id", current_user.id)
        .execute()
        .data
    )
    if existing:
        raise HTTPException(status_code=400, detail="Bu turu zaten cevapladınız.")

    is_correct = answer_in.selected_option == round_row["correct_option"]
    supabase_admin.table("duel_answers").insert(
        {
            "duel_round_id": round_row["id"],
            "user_id": current_user.id,
            "selected_option": answer_in.selected_option,
            "is_correct": is_correct,
        }
    ).execute()

    participant = (
        supabase_admin.table("duel_participants")
        .select("score")
        .eq("duel_id", duel_id)
        .eq("user_id", current_user.id)
        .single()
        .execute()
    )
    new_score = (participant.data or {}).get("score", 0)
    if is_correct:
        new_score += ANSWER_SCORE_POINTS
        supabase_admin.table("duel_participants").update({"score": new_score}).eq(
            "duel_id", duel_id
        ).eq("user_id", current_user.id).execute()

    return DuelAnswerResponse(
        is_correct=is_correct,
        correct_option=round_row["correct_option"],
        score=new_score,
    )


@router.post("/{duel_id}/rounds/guess-letter", response_model=DuelGuessLetterResponse)
async def submit_round_guess_letter(
    duel_id: str,
    guess_in: DuelGuessLetterRequest,
    current_user=Depends(get_current_user),
):
    """mode='wordle' duellolarina ozel (18 Eylul 2026 kullanici istegi --
    "adam asmacada duello"): su anki turda TEK bir harf tahmini gonderir.
    games.py::guess_letter ile AYNI harf-harf mantigi, farki: burada
    BIRDEN FAZLA katilimci AYNI kelimede BAGIMSIZ ilerler (yaris) --
    ilerleme duel_answers.guessed_letters/wrong_guesses'te (duel_round_id,
    user_id basina TEK satir, bkz. 076_duel_wordle_mode.sql) birikir.
    Kelimeyi ilk tamamlayan katilimciya WORDLE_FIRST_FINISH_BONUS eklenir."""
    duel = _get_duel_or_404(duel_id)
    if duel["status"] != "active":
        raise HTTPException(status_code=400, detail="Düello aktif değil.")
    if duel["mode"] != "wordle":
        raise HTTPException(status_code=400, detail="Bu uç nokta sadece wordle modu içindir.")
    round_row = _get_round_or_404(duel_id, duel["current_round_index"])

    if not round_row.get("started_at"):
        raise HTTPException(status_code=400, detail="Tur henüz başlamadı.")
    ends_at = datetime.fromisoformat(round_row["ends_at"])
    if datetime.now(UTC) > ends_at:
        raise HTTPException(status_code=400, detail="Bu tur için süre doldu.")

    letter = guess_in.letter.strip().lower()
    if not letter:
        raise HTTPException(status_code=422, detail="Geçerli bir harf girin.")

    word_text = _fetch_round_word_text(round_row)

    existing_rows = (
        supabase_admin.table("duel_answers")
        .select("id, guessed_letters, wrong_guesses, is_correct")
        .eq("duel_round_id", round_row["id"])
        .eq("user_id", current_user.id)
        .execute()
        .data
    )
    existing = existing_rows[0] if existing_rows else None
    if existing and (
        existing.get("is_correct") or (existing.get("wrong_guesses") or 0) >= MAX_WRONG_GUESSES
    ):
        raise HTTPException(status_code=400, detail="Bu turu bu düelloda zaten tamamladınız.")

    guessed = list((existing or {}).get("guessed_letters") or [])
    wrong_guesses = int((existing or {}).get("wrong_guesses") or 0)
    correct = letter in word_text.lower()

    if letter not in guessed:
        guessed.append(letter)
        if not correct:
            wrong_guesses += 1

    revealed = _reveal_pattern(word_text, guessed)
    is_complete = "_" not in revealed
    is_round_over = is_complete or wrong_guesses >= MAX_WRONG_GUESSES
    first_to_finish = False

    if is_complete:
        prior_finishers = (
            supabase_admin.table("duel_answers")
            .select("id", count="exact")
            .eq("duel_round_id", round_row["id"])
            .eq("is_correct", True)
            .execute()
            .count
            or 0
        )
        first_to_finish = prior_finishers == 0

    row_payload = {
        "duel_round_id": round_row["id"],
        "user_id": current_user.id,
        "selected_option": word_text if is_round_over else None,
        "is_correct": is_complete,
        "guessed_letters": guessed,
        "wrong_guesses": wrong_guesses,
    }
    if existing:
        supabase_admin.table("duel_answers").update(row_payload).eq("id", existing["id"]).execute()
    else:
        supabase_admin.table("duel_answers").insert(row_payload).execute()

    participant = (
        supabase_admin.table("duel_participants")
        .select("score")
        .eq("duel_id", duel_id)
        .eq("user_id", current_user.id)
        .single()
        .execute()
    )
    score = (participant.data or {}).get("score", 0)
    if is_complete:
        score += WORDLE_COMPLETE_POINTS
        if first_to_finish:
            score += WORDLE_FIRST_FINISH_BONUS
        supabase_admin.table("duel_participants").update({"score": score}).eq(
            "duel_id", duel_id
        ).eq("user_id", current_user.id).execute()

    return DuelGuessLetterResponse(
        letter=letter,
        correct=correct,
        revealed=revealed,
        guessed_letters=guessed,
        wrong_guesses=wrong_guesses,
        max_wrong_guesses=MAX_WRONG_GUESSES,
        is_complete=is_complete,
        is_round_over=is_round_over,
        word=word_text if is_round_over else None,
        score=score,
        first_to_finish=first_to_finish,
    )


@router.post("/{duel_id}/rounds/guess-word", response_model=DuelLingoGuessResponse)
async def submit_round_guess_word(
    duel_id: str,
    guess_in: DuelLingoGuessRequest,
    current_user=Depends(get_current_user),
):
    """mode='lingo' duellolarina ozel (26 Kasim 2026 kullanici istegi --
    "sistemdeki kullanicilarla da oynanacak"): su anki turda TAM bir
    kelime tahmini gonderir. games.py::lingo_guess ile AYNI mantik
    (_lingo_feedback, kilitli-harf birikimi, azalan kasa), farki:
    submit_round_guess_letter ile AYNI "yaris" deseni -- BIRDEN FAZLA
    katilimci AYNI kelimede BAGIMSIZ ilerler, ilerleme duel_answers.
    lingo_guesses/lingo_pot'ta (duel_round_id, user_id basina TEK satir)
    birikir. Kelimeyi ilk tamamlayan katilimciya LINGO_FIRST_FINISH_BONUS
    eklenir."""
    duel = _get_duel_or_404(duel_id)
    if duel["status"] != "active":
        raise HTTPException(status_code=400, detail="Düello aktif değil.")
    if duel["mode"] != "lingo":
        raise HTTPException(status_code=400, detail="Bu uç nokta sadece lingo modu içindir.")
    round_row = _get_round_or_404(duel_id, duel["current_round_index"])

    if not round_row.get("started_at"):
        raise HTTPException(status_code=400, detail="Tur henüz başlamadı.")

    word_text = _fetch_round_word_text(round_row)
    target = word_text.lower()
    length = len(target)

    guess = guess_in.word.strip().lower()
    if len(guess) != length:
        raise HTTPException(status_code=422, detail=f"Tahmininiz {length} harfli olmalı.")

    existing_rows = (
        supabase_admin.table("duel_answers")
        .select("id, lingo_guesses, lingo_pot, lingo_attempt_ends_at, is_correct")
        .eq("duel_round_id", round_row["id"])
        .eq("user_id", current_user.id)
        .execute()
        .data
    )
    existing = existing_rows[0] if existing_rows else None
    guesses = list((existing or {}).get("lingo_guesses") or [])
    pot = int(
        (existing or {}).get("lingo_pot")
        if existing and existing.get("lingo_pot") is not None
        else LINGO_START_POT
    )
    if existing and (
        existing.get("is_correct") or len(guesses) >= LINGO_MAX_GUESSES or pot <= 0
    ):
        raise HTTPException(status_code=400, detail="Bu turu bu düelloda zaten tamamladınız.")

    # 27 Kasim 2026 -- round'un eski duz ortak ends_at'i yerine KULLANICI
    # BASINA 10 sn/deneme sayaci (bkz. _round_public_response / yukaridaki
    # LINGO_ATTEMPT_SECONDS yorumu). Ilk deneme icin baslangic noktasi
    # round'un started_at'i, sonraki denemeler icin duel_answers'ta
    # saklanan deger.
    if existing and existing.get("lingo_attempt_ends_at"):
        attempt_deadline = datetime.fromisoformat(existing["lingo_attempt_ends_at"])
    else:
        attempt_deadline = datetime.fromisoformat(
            round_row["started_at"]
        ) + timedelta(seconds=LINGO_ATTEMPT_SECONDS)
    if datetime.now(UTC) > attempt_deadline:
        raise HTTPException(
            status_code=408, detail="Süre doldu -- /rounds/lingo-timeout çağırın."
        )

    feedback = _lingo_feedback(guess, target)
    guesses.append({"word": guess, "feedback": feedback})
    pot = max(0, pot - 1)

    locked: list[str | None] = [None] * length
    for g in guesses:
        for i, f in enumerate(g["feedback"]):
            if f == "correct":
                locked[i] = g["word"][i]

    is_complete = guess == target
    is_round_over = is_complete or len(guesses) >= LINGO_MAX_GUESSES or pot <= 0
    first_to_finish = False
    next_attempt_ends_at: datetime | None = None

    if is_complete:
        prior_finishers = (
            supabase_admin.table("duel_answers")
            .select("id", count="exact")
            .eq("duel_round_id", round_row["id"])
            .eq("is_correct", True)
            .execute()
            .count
            or 0
        )
        first_to_finish = prior_finishers == 0

    if not is_round_over:
        next_attempt_ends_at = datetime.now(UTC) + timedelta(seconds=LINGO_ATTEMPT_SECONDS)
    row_payload = {
        "duel_round_id": round_row["id"],
        "user_id": current_user.id,
        "selected_option": word_text if is_round_over else None,
        "is_correct": is_complete,
        "lingo_guesses": guesses,
        "lingo_pot": pot,
        "lingo_attempt_ends_at": (
            next_attempt_ends_at.isoformat() if next_attempt_ends_at else None
        ),
    }
    if existing:
        supabase_admin.table("duel_answers").update(row_payload).eq("id", existing["id"]).execute()
    else:
        supabase_admin.table("duel_answers").insert(row_payload).execute()

    participant = (
        supabase_admin.table("duel_participants")
        .select("score")
        .eq("duel_id", duel_id)
        .eq("user_id", current_user.id)
        .single()
        .execute()
    )
    lingo_is_bonus = bool(round_row.get("lingo_is_bonus", False))
    score = (participant.data or {}).get("score", 0)
    if is_complete:
        round_points = LINGO_COMPLETE_POINTS
        if first_to_finish:
            round_points += LINGO_FIRST_FINISH_BONUS
        score += round_points * (LINGO_BONUS_MULTIPLIER if lingo_is_bonus else 1)
        supabase_admin.table("duel_participants").update({"score": score}).eq(
            "duel_id", duel_id
        ).eq("user_id", current_user.id).execute()

    return DuelLingoGuessResponse(
        guess=guess,
        feedback=feedback,
        locked=locked,
        guesses_used=len(guesses),
        max_guesses=LINGO_MAX_GUESSES,
        pot=pot,
        is_complete=is_complete,
        is_round_over=is_round_over,
        word=word_text if is_round_over else None,
        score=score,
        first_to_finish=first_to_finish,
        lingo_is_bonus=lingo_is_bonus,
        lingo_attempt_ends_at=next_attempt_ends_at,
    )


@router.post("/{duel_id}/rounds/lingo-timeout", response_model=DuelLingoGuessResponse)
async def lingo_round_timeout(
    duel_id: str,
    current_user=Depends(get_current_user),
):
    """İstemci, kullanıcı kendi 10 saniyelik deneme süresi içinde bir
    tahmin göndermediğinde bu uç noktayı çağırır -- games.py::lingo_timeout
    ile AYNI ilke: süresi geçen deneme YANLIŞ bir tahmin gibi sayılır
    (kasa 1 azalır, sayaç yeniden başlar; bkz. submit_round_guess_word'teki
    yorum). Düello final/risk-bank bölümü bu pass'te KAPSAM DIŞI
    bırakıldığı için (bkz. LINGO_ROUND_DURATION_SECONDS yorumu) burada
    sadece normal kelime mantığı var."""
    duel = _get_duel_or_404(duel_id)
    if duel["status"] != "active":
        raise HTTPException(status_code=400, detail="Düello aktif değil.")
    if duel["mode"] != "lingo":
        raise HTTPException(status_code=400, detail="Bu uç nokta sadece lingo modu içindir.")
    round_row = _get_round_or_404(duel_id, duel["current_round_index"])

    if not round_row.get("started_at"):
        raise HTTPException(status_code=400, detail="Tur henüz başlamadı.")

    word_text = _fetch_round_word_text(round_row)
    length = len(word_text)

    existing_rows = (
        supabase_admin.table("duel_answers")
        .select("id, lingo_guesses, lingo_pot, is_correct")
        .eq("duel_round_id", round_row["id"])
        .eq("user_id", current_user.id)
        .execute()
        .data
    )
    existing = existing_rows[0] if existing_rows else None
    guesses = list((existing or {}).get("lingo_guesses") or [])
    pot = int(
        (existing or {}).get("lingo_pot")
        if existing and existing.get("lingo_pot") is not None
        else LINGO_START_POT
    )
    if existing and (
        existing.get("is_correct") or len(guesses) >= LINGO_MAX_GUESSES or pot <= 0
    ):
        raise HTTPException(status_code=400, detail="Bu turu bu düelloda zaten tamamladınız.")

    guesses.append({"word": "", "feedback": ["absent"] * length})
    pot = max(0, pot - 1)
    is_round_over = len(guesses) >= LINGO_MAX_GUESSES or pot <= 0

    locked: list[str | None] = [None] * length
    for g in guesses:
        for i, f in enumerate(g.get("feedback", [])):
            if f == "correct" and g.get("word"):
                locked[i] = g["word"][i]

    next_attempt_ends_at: datetime | None = None
    if not is_round_over:
        next_attempt_ends_at = datetime.now(UTC) + timedelta(seconds=LINGO_ATTEMPT_SECONDS)

    row_payload = {
        "duel_round_id": round_row["id"],
        "user_id": current_user.id,
        "selected_option": word_text if is_round_over else None,
        "is_correct": False,
        "lingo_guesses": guesses,
        "lingo_pot": pot,
        "lingo_attempt_ends_at": (
            next_attempt_ends_at.isoformat() if next_attempt_ends_at else None
        ),
    }
    if existing:
        supabase_admin.table("duel_answers").update(row_payload).eq("id", existing["id"]).execute()
    else:
        supabase_admin.table("duel_answers").insert(row_payload).execute()

    participant = (
        supabase_admin.table("duel_participants")
        .select("score")
        .eq("duel_id", duel_id)
        .eq("user_id", current_user.id)
        .single()
        .execute()
    )
    score = (participant.data or {}).get("score", 0)

    return DuelLingoGuessResponse(
        guess="",
        feedback=["absent"] * length,
        locked=locked,
        guesses_used=len(guesses),
        max_guesses=LINGO_MAX_GUESSES,
        pot=pot,
        is_complete=False,
        is_round_over=is_round_over,
        word=word_text if is_round_over else None,
        score=score,
        first_to_finish=False,
        lingo_is_bonus=bool(round_row.get("lingo_is_bonus", False)),
        lingo_attempt_ends_at=next_attempt_ends_at,
    )


@router.post("/{duel_id}/rounds/fish", response_model=DuelFishResponse)
async def submit_round_fish(
    duel_id: str,
    answer_in: DuelAnswerRequest,
    current_user=Depends(get_current_user),
):
    """Olta Duellosu: şu anki turda bir şık seçer. İLK DOĞRU cevap veren
    balığı tutar (karar sunucu zamanıyla, atomik -- bkz. _claim_fish); ikinci
    oyuncunun o turdaki doğru cevabı geçersiz sayılır (round_over). Yanlış
    cevap oyuncuya FISHING_WRONG_LOCK_SECONDS kilit koyar (oltası dolanır);
    kilit sürerken gelen cevap işlenmez, aynı turda tekrar denenebilir ve
    rakip hâlâ doğru cevaplayabilir. Süre dolduysa balık kaçar (400)."""
    duel = _get_duel_or_404(duel_id)
    if duel["status"] != "active":
        raise HTTPException(status_code=400, detail="Düello aktif değil.")
    if duel["mode"] != "fishing":
        raise HTTPException(status_code=400, detail="Bu uç nokta sadece olta düellosu içindir.")
    if current_user.id not in _active_participant_ids(duel_id):
        raise HTTPException(status_code=403, detail="Bu düelloya katılmıyorsun.")
    round_row = _get_round_or_404(duel_id, duel["current_round_index"])
    if not round_row.get("started_at"):
        raise HTTPException(status_code=400, detail="Tur henüz başlamadı.")

    now = datetime.now(UTC)  # SUNUCU zamanı -- istemci saatine güvenilmez
    if now > datetime.fromisoformat(round_row["ends_at"]):
        raise HTTPException(status_code=400, detail="Balık kaçtı, süre doldu.")

    # Botların planlanan (daha erken) doğru cevabı insandan ÖNCE işlenir.
    round_row = _resolve_fishing_bots(duel, round_row)
    kind = round_row.get("fish_kind")
    points = round_row.get("fish_points") or 0
    is_correct = answer_in.selected_option == round_row["correct_option"]

    def _my_score() -> int:
        row = (
            supabase_admin.table("duel_participants")
            .select("score")
            .eq("duel_id", duel_id)
            .eq("user_id", current_user.id)
            .single()
            .execute()
        )
        return (row.data or {}).get("score", 0)

    if round_row.get("winner_id"):
        return DuelFishResponse(
            is_correct=is_correct,
            caught=False,
            round_over=True,
            winner_id=round_row["winner_id"],
            fish_kind=kind,
            fish_points=points,
            correct_option=round_row["correct_option"],
            score=_my_score(),
        )

    existing = (
        supabase_admin.table("duel_answers")
        .select("id, fishing_wrong_count, fishing_lock_until")
        .eq("duel_round_id", round_row["id"])
        .eq("user_id", current_user.id)
        .execute()
        .data
    )
    answer_row = existing[0] if existing else None
    if answer_row and answer_row.get("fishing_lock_until"):
        locked_until = datetime.fromisoformat(answer_row["fishing_lock_until"])
        if locked_until > now:
            return DuelFishResponse(
                is_correct=False, caught=False, locked=True, lock_until=locked_until,
                fish_kind=kind, fish_points=points, score=_my_score(),
            )

    fields: dict = {"selected_option": answer_in.selected_option, "is_correct": is_correct}
    if not is_correct:
        lock_until = now + timedelta(seconds=fc.FISHING_WRONG_LOCK_SECONDS)
        fields["fishing_lock_until"] = lock_until.isoformat()
        fields["fishing_wrong_count"] = ((answer_row or {}).get("fishing_wrong_count") or 0) + 1
    if answer_row:
        supabase_admin.table("duel_answers").update(fields).eq("id", answer_row["id"]).execute()
    else:
        try:
            supabase_admin.table("duel_answers").insert(
                {"duel_round_id": round_row["id"], "user_id": current_user.id, **fields}
            ).execute()
        except Exception:
            # UNIQUE(duel_round_id, user_id): çift tıklama yarışı -- güncelle
            supabase_admin.table("duel_answers").update(fields).eq(
                "duel_round_id", round_row["id"]
            ).eq("user_id", current_user.id).execute()

    if not is_correct:
        return DuelFishResponse(
            is_correct=False, caught=False, locked=True, lock_until=lock_until,
            fish_kind=kind, fish_points=points, score=_my_score(),
        )

    caught = _claim_fish(duel_id, round_row, current_user.id, now)
    winner_id = current_user.id
    if not caught:
        fresh = (
            supabase_admin.table("duel_rounds").select("winner_id").eq("id", round_row["id"]).single().execute()
        )
        winner_id = (fresh.data or {}).get("winner_id")
    return DuelFishResponse(
        is_correct=True,
        caught=caught,
        round_over=not caught,
        winner_id=winner_id,
        fish_kind=kind,
        fish_points=points,
        correct_option=round_row["correct_option"],
        score=_my_score(),
    )


@router.post("/{duel_id}/rounds/advance", response_model=DuelStatusResponse)
async def advance_round(
    duel_id: str,
    current_user=Depends(get_current_user),
):
    """Şu anki tur bitmişse (süresi dolmuş VEYA aktif tüm katılımcılar
    cevaplamış) bir sonraki tura geçer. Üretilmiş son turdan sonra
    çağrılırsa (bkz. _generate_rounds — havuz yetersizse duel.round_count'tan
    AZ tur üretilmiş olabilir) düelloyu 'finished' yapar ve XP dağıtır:
    her aktif katılımcıya "duel_participation", en yüksek skorlu
    katılımcı(lar)a EK "duel_win" (bkz. xp_service.py — bu iki tip Faz 3f'de
    Python+DB enum'una birlikte eklenmişti, ilk gerçek kullanım burası)."""
    duel = _get_duel_or_404(duel_id)
    if duel["status"] != "active":
        raise HTTPException(status_code=400, detail="Düello aktif değil.")
    round_row = _get_round_or_404(duel_id, duel["current_round_index"])

    active_ids = _active_participant_ids(duel_id)
    # Faz 3f: bu turu henuz cevaplamamis bot katilimcilar icin otomatik
    # cevap uret -- boylece sadece gercek kullanicilar cevaplayinca degil,
    # bot'lar da "cevaplamis" sayilinca tur ilerleyebilir. Faz 3h (wordle):
    # "cevaplamis" burada "turu BITIRMIS" (tamamladi VEYA hakki tukendi)
    # anlamina gelir -- sadece bir satirin VAR OLMASI yetmez, cunku bir
    # satir ilk harf tahmininde (henuz bitirmeden) zaten olusuyor.
    if duel["mode"] == "wordle":
        _auto_complete_hangman_bots(duel_id, round_row, active_ids)
        progress_rows = (
            supabase_admin.table("duel_answers")
            .select("user_id, is_correct, wrong_guesses")
            .eq("duel_round_id", round_row["id"])
            .execute()
            .data
        ) or []
        answered_count = sum(
            1
            for r in progress_rows
            if r.get("is_correct") or (r.get("wrong_guesses") or 0) >= MAX_WRONG_GUESSES
        )
    elif duel["mode"] == "fishing":
        # Tur bitti = balik tutuldu (bot dahil; once planlanan bot cevaplari
        # cozulur) veya sure doldu. answered_count genel kontrole
        # "herkes bitirdi" olarak yansitilir.
        round_row = _resolve_fishing_bots(duel, round_row)
        answered_count = len(active_ids) if round_row.get("winner_id") else 0
    elif duel["mode"] == "lingo":
        _auto_complete_lingo_bots(duel_id, round_row, active_ids)
        progress_rows = (
            supabase_admin.table("duel_answers")
            .select("user_id, is_correct, lingo_guesses, lingo_pot")
            .eq("duel_round_id", round_row["id"])
            .execute()
            .data
        ) or []
        answered_count = sum(
            1
            for r in progress_rows
            if r.get("is_correct")
            or len(r.get("lingo_guesses") or []) >= LINGO_MAX_GUESSES
            or (r.get("lingo_pot") if r.get("lingo_pot") is not None else LINGO_START_POT) <= 0
        )
    else:
        _auto_answer_bots(duel_id, round_row, active_ids)
        answered_count = (
            supabase_admin.table("duel_answers")
            .select("user_id", count="exact")
            .eq("duel_round_id", round_row["id"])
            .execute()
            .count
            or 0
        )
    round_expired = bool(round_row.get("ends_at")) and datetime.now(UTC) > datetime.fromisoformat(
        round_row["ends_at"]
    )
    if not round_expired and answered_count < len(active_ids):
        raise HTTPException(status_code=400, detail="Şu anki tur henüz bitmedi.")

    next_index = duel["current_round_index"] + 1
    has_next = (
        supabase_admin.table("duel_rounds")
        .select("id", count="exact")
        .eq("duel_id", duel_id)
        .eq("round_index", next_index)
        .execute()
        .count
        or 0
    ) > 0
    if duel["mode"] == "fishing" and has_next and _fishing_match_over(duel):
        has_next = False  # 10 balik tutuldu veya 3 dakika doldu

    if has_next:
        result = (
            supabase_admin.table("duels")
            .update({"current_round_index": next_index})
            .eq("id", duel_id)
            .execute()
        )
        duel = result.data[0]
    else:
        result = (
            supabase_admin.table("duels")
            .update({"status": "finished", "ended_at": datetime.now(UTC).isoformat()})
            .eq("id", duel_id)
            .eq("status", "active")
            .execute()
        )
        # Iki istemci ayni anda advance cagirirsa XP/rozet IKI KEZ dagitilmasin:
        # sadece 'active' -> 'finished' gecisini yapan cagri odul dagitir.
        just_finished = bool(result.data)
        duel = result.data[0] if result.data else _get_duel_or_404(duel_id)

        participant_rows = (
            supabase_admin.table("duel_participants")
            .select("user_id, score")
            .eq("duel_id", duel_id)
            .execute()
            .data
        ) or []
        if participant_rows and just_finished:
            top_score = max(p["score"] for p in participant_rows)
            # Faz 3f (migration 048) -- "kusursuz duello" rozeti icin bu
            # oda GERCEKTEN kac tur urettiyse (havuz yetersizse
            # duel.round_count'tan az olabilir, bkz. _generate_rounds) o
            # sayi baz alinir -- istenen round_count degil.
            generated_rounds_result = (
                supabase_admin.table("duel_rounds")
                .select("id", count="exact")
                .eq("duel_id", duel_id)
                .execute()
            )
            # BUG FIX (18 Eylul 2026 kod incelemesi): wordle modunda WORDLE_
            # FIRST_FINISH_BONUS bir turu ilk bitiren katilimcinin skorunu
            # "tam puan" tabanının UZERINE cikartabilir (WORDLE_COMPLETE_POINTS
            # == ANSWER_SCORE_POINTS oldugu icin quiz moduyla aralarinda hicbir
            # fark yokmus gibi gorunuyordu, ama wordle'da bonus VAR). Bu yuzden
            # asagidaki "top_score == max_possible_score" (tam esitlik) kontrolu
            # HER TURU TAMAMLAYAN AMA en az bir turda ilk bitiren -- yani objektif
            # olarak en iyi performansi gosteren -- oyuncuyu 'perfect_duel'
            # rozetinden HARICI tutuyordu. max_possible_score artik moda gore
            # "tam tamamlama" tabanini (bonus HARIC) hesapliyor, asagidaki kontrol
            # de tam esitlik yerine >= kullaniyor (quiz modunda skor bu tabani
            # asamayacagi icin davranis degismiyor, wordle'da ise bonuslu
            # skorlar da 'perfect' sayiliyor).
            if duel["mode"] == "wordle":
                per_round_max_score = WORDLE_COMPLETE_POINTS
            elif duel["mode"] == "lingo":
                per_round_max_score = LINGO_COMPLETE_POINTS
            elif duel["mode"] == "fishing":
                per_round_max_score = 0  # mukemmel duello rozeti balik modunda yok
            else:
                per_round_max_score = ANSWER_SCORE_POINTS
            max_possible_score = (generated_rounds_result.count or 0) * per_round_max_score
            if duel["mode"] == "fishing":
                _record_roadmap_result(duel, participant_rows)
            for p in participant_rows:
                await award_xp(
                    user_id=p["user_id"],
                    source_type="duel_participation",
                    source_id=duel_id,
                )
                participation_count_result = (
                    supabase_admin.table("xp_events")
                    .select("id", count="exact")
                    .eq("user_id", p["user_id"])
                    .eq("source_type", "duel_participation")
                    .execute()
                )
                if (participation_count_result.count or 0) >= 25:
                    await badge_service.award_badge(p["user_id"], "duel_veteran_25")
                if p["score"] == top_score and top_score > 0:
                    await award_xp(
                        user_id=p["user_id"], source_type="duel_win", source_id=duel_id
                    )
                    # Rozetler (10 Eylül 2026 kullanıcı sorusu — "sadece XP
                    # değil, ödül/rozet de olmalı"): award_badge() zaten
                    # idempotent (bkz. badge_service.py) — kazanan her
                    # düellodan sonra "first_duel_win" çağrılması güvenli,
                    # zaten sahipse no-op. 10/50 eşiği sayaç bazlı olduğu
                    # için her galibiyette YENİDEN kontrol ediliyor (o an
                    # tam eşiğe ulaşmış olabilir).
                    await badge_service.award_badge(p["user_id"], "first_duel_win")
                    win_count_result = (
                        supabase_admin.table("xp_events")
                        .select("id", count="exact")
                        .eq("user_id", p["user_id"])
                        .eq("source_type", "duel_win")
                        .execute()
                    )
                    win_count = win_count_result.count or 0
                    if win_count >= 50:
                        await badge_service.award_badge(p["user_id"], "duel_win_50")
                    elif win_count >= 10:
                        await badge_service.award_badge(p["user_id"], "duel_win_10")
                    if max_possible_score > 0 and top_score >= max_possible_score:
                        await badge_service.award_badge(p["user_id"], "perfect_duel")

    participant_rows = (
        supabase_admin.table("duel_participants")
        .select("user_id, score, joined_at, left_at")
        .eq("duel_id", duel_id)
        .order("score", desc=True)
        .execute()
        .data
    ) or []
    user_ids = [p["user_id"] for p in participant_rows]
    profiles_by_id: dict[str, dict] = {}
    if user_ids:
        profile_rows = (
            supabase_admin.table("profiles")
            .select("id, username, avatar_url")
            .in_("id", user_ids)
            .execute()
            .data
        ) or []
        profiles_by_id = {p["id"]: p for p in profile_rows}
    participants = [
        DuelParticipantItem(
            user_id=p["user_id"],
            username=profiles_by_id.get(p["user_id"], {}).get("username"),
            avatar_url=profiles_by_id.get(p["user_id"], {}).get("avatar_url"),
            score=p["score"],
            joined_at=p["joined_at"],
            left_at=p.get("left_at"),
        )
        for p in participant_rows
    ]
    base = _to_duel_response(duel)
    return DuelStatusResponse(**base.model_dump(), participants=participants)


# ------------------------------------------------------------
# Faz 3f (10 Eylul 2026 kullanici istegi -- "genel istatistik ile
# user bazli istatistikler de olmali") -- kullanici bazli duello
# istatistikleri. xp_events'teki duel_participation/duel_win
# kayitlarindan sayiliyor (bkz. advance_round -- her duello sonunda
# yaziliyor), ayri bir sayac tablosu YOK (leagues.py'deki AYNI
# "tek kaynak" tercihi).
# ------------------------------------------------------------
class DuelStatsResponse(BaseModel):
    total_participations: int
    total_wins: int
    win_rate: float
    perfect_wins: int


@router.get("/stats/me", response_model=DuelStatsResponse)
async def get_my_duel_stats(current_user=Depends(get_current_user)):
    participations = (
        supabase_admin.table("xp_events")
        .select("id", count="exact")
        .eq("user_id", current_user.id)
        .eq("source_type", "duel_participation")
        .execute()
        .count
        or 0
    )
    wins = (
        supabase_admin.table("xp_events")
        .select("id", count="exact")
        .eq("user_id", current_user.id)
        .eq("source_type", "duel_win")
        .execute()
        .count
        or 0
    )
    perfect_wins = (
        supabase_admin.table("user_badges")
        .select("id", count="exact")
        .eq("user_id", current_user.id)
        .eq("badge_code", "perfect_duel")
        .execute()
        .count
        or 0
    )
    win_rate = round((wins / participations) * 100, 1) if participations else 0.0
    return DuelStatsResponse(
        total_participations=participations,
        total_wins=wins,
        win_rate=win_rate,
        perfect_wins=perfect_wins,
    )
# ------------------------------------------------------------
# Faz 3f (10 Eylul 2026 kullanici istegi -- "Evet, arkadasa davet
# gonderme ekle") -- arkadasa OZEL duello daveti. Yeni, kucuk bir
# duel_invites tablosu (050) + arka planda is_private=true bir duels
# odasi -- bkz. o migration'in ve bu bolumun ust docstring yorumlari.
# challenge_service.py'deki (016/social.py) AYNI ilke: sadece
# arkadaslar davet edebilir, notify_user ile bildirim.
# ------------------------------------------------------------
def _get_invite_or_404(invite_id: str) -> dict:
    row = (
        supabase_admin.table("duel_invites")
        .select("*")
        .eq("id", invite_id)
        .limit(1)
        .execute()
        .data
    )
    if not row:
        raise HTTPException(status_code=404, detail="Duello daveti bulunamadi.")
    return row[0]


def _to_invite_item(row: dict, current_user_id: str) -> DuelInviteItem:
    is_inviter = row["inviter_id"] == current_user_id
    other_id = row["invitee_id"] if is_inviter else row["inviter_id"]
    return DuelInviteItem(
        id=row["id"],
        duel_id=row["duel_id"],
        status=row["status"],
        is_inviter=is_inviter,
        other_user=_profile_card(other_id),
        created_at=row["created_at"],
        responded_at=row.get("responded_at"),
    )


@router.post("/invite", response_model=DuelInviteItem, status_code=201)
async def invite_friend_to_duel(
    invite_in: DuelInviteCreate,
    current_user=Depends(get_current_user),
):
    """Arkadasi, sadece ikinizin (veya davet edilen ek kisilerin) gorebilecegi
    OZEL bir duello odasina davet eder -- normal lobi listesinde (GET /duels)
    gorunmez (bkz. list_duels'in is_private filtresi)."""
    target = (
        supabase_admin.table("profiles")
        .select("id, username")
        .eq("username", invite_in.username.strip())
        .limit(1)
        .execute()
        .data
    )
    if not target:
        raise HTTPException(status_code=404, detail="Bu kullanici adiyla bir kullanici bulunamadi.")
    other = target[0]
    if other["id"] == current_user.id:
        raise HTTPException(status_code=400, detail="Kendine davet gonderemezsin.")

    rel = friendship_status_map(current_user.id).get(other["id"])
    if not rel or rel["status"] != "friends":
        raise HTTPException(status_code=403, detail="Sadece arkadaslarini duelloya davet edebilirsin.")

    learning_lang = _get_learning_lang(current_user.id)
    duel_result = (
        supabase_admin.table("duels")
        .insert(
            {
                "learning_lang": learning_lang,
                "mode": invite_in.mode,
                "created_by": current_user.id,
                "max_players": 2 if invite_in.mode == "fishing" else invite_in.max_players,
                "round_count": (
                    fc.FISHING_MAX_ROUNDS if invite_in.mode == "fishing" else invite_in.round_count
                ),
                "is_private": True,
            }
        )
        .execute()
    )
    if not duel_result.data:
        raise HTTPException(status_code=500, detail="Duello odasi olusturulamadi.")
    duel = duel_result.data[0]
    _add_participant(duel["id"], current_user.id)

    invite_row = (
        supabase_admin.table("duel_invites")
        .insert(
            {
                "duel_id": duel["id"],
                "inviter_id": current_user.id,
                "invitee_id": other["id"],
                "status": "pending",
            }
        )
        .execute()
    ).data[0]

    inviter = _profile_card(current_user.id)
    inviter_name = (inviter.display_name if inviter else None) or (inviter.username if inviter else None) or "Bir kullanici"
    notify_user(
        other["id"],
        "duel_invite",
        "Yeni duello daveti",
        f"{inviter_name} seni bir duelloya davet etti.",
        data={"type": "duel_invite", "duelId": duel["id"], "inviteId": invite_row["id"]},
    )

    return _to_invite_item(invite_row, current_user.id)


@router.get("/invites/mine", response_model=DuelInvitesListResponse)
async def list_my_duel_invites(current_user=Depends(get_current_user)):
    """Bekleyen (pending) davetler -- hem bana gelenler hem gonderdiklerim,
    en yeni once. Yanitlanmis (accepted/declined/cancelled) davetler
    bilincli olarak burada YOK -- davet ekrani sadece "aksiyon bekleyen"
    listesi, gecmis icin ayri bir uc simdilik gerekmiyor."""
    rows = (
        supabase_admin.table("duel_invites")
        .select("*")
        .eq("status", "pending")
        .or_(f"inviter_id.eq.{current_user.id},invitee_id.eq.{current_user.id}")
        .order("created_at", desc=True)
        .execute()
        .data
    ) or []
    return DuelInvitesListResponse(items=[_to_invite_item(row, current_user.id) for row in rows])


@router.post("/invites/{invite_id}/accept", response_model=DuelResponse)
async def accept_duel_invite(invite_id: str, current_user=Depends(get_current_user)):
    row = _get_invite_or_404(invite_id)
    if row["invitee_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Bu daveti yalnizca davet edilen yanitlayabilir.")
    if row["status"] != "pending":
        raise HTTPException(status_code=409, detail="Bu davet zaten yanitlanmis.")

    duel = _get_duel_or_404(row["duel_id"])
    if duel["status"] != "waiting":
        raise HTTPException(status_code=400, detail="Bu odaya artik katilinamaz.")
    if _participant_count(duel["id"]) >= duel["max_players"]:
        raise HTTPException(status_code=400, detail="Oda dolu.")

    _add_participant(duel["id"], current_user.id)
    supabase_admin.table("duel_invites").update(
        {"status": "accepted", "responded_at": datetime.now(UTC).isoformat()}
    ).eq("id", invite_id).execute()

    accepter = _profile_card(current_user.id)
    accepter_name = (accepter.display_name if accepter else None) or (accepter.username if accepter else None) or "Bir kullanici"
    notify_user(
        row["inviter_id"],
        "duel_invite_accept",
        "Duello daveti kabul edildi",
        f"{accepter_name} duello davetini kabul etti -- oda hazir!",
        data={"type": "duel_invite_accept", "duelId": duel["id"], "inviteId": invite_id},
    )

    return _to_duel_response(duel)


@router.post("/invites/{invite_id}/decline", status_code=204)
async def decline_duel_invite(invite_id: str, current_user=Depends(get_current_user)):
    row = _get_invite_or_404(invite_id)
    if row["invitee_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Bu daveti yalnizca davet edilen yanitlayabilir.")
    if row["status"] != "pending":
        raise HTTPException(status_code=409, detail="Bu davet zaten yanitlanmis.")
    supabase_admin.table("duel_invites").update(
        {"status": "declined", "responded_at": datetime.now(UTC).isoformat()}
    ).eq("id", invite_id).execute()


@router.post("/invites/{invite_id}/cancel", status_code=204)
async def cancel_duel_invite(invite_id: str, current_user=Depends(get_current_user)):
    row = _get_invite_or_404(invite_id)
    if row["inviter_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Bu daveti yalnizca gonderen iptal edebilir.")
    if row["status"] != "pending":
        raise HTTPException(status_code=409, detail="Sadece bekleyen bir davet iptal edilebilir.")
    supabase_admin.table("duel_invites").update(
        {"status": "cancelled", "responded_at": datetime.now(UTC).isoformat()}
    ).eq("id", invite_id).execute()
