"""
backend/app/services/xp_service.py

Merkezi XP servisi. Tum aktiviteler (quiz, flashcard review, schedule
tamamlama, kelime tahmin oyunlari) buradan XP kazandirir.

app/core/database.py'deki gercek pattern'e uygun: supabase_admin dogrudan
modul seviyesinde bir Client instance'i (streak.py'deki kullanimla birebir
ayni stil).
"""

from __future__ import annotations

import math
from typing import Any, Literal

from app.core.database import supabase_admin
from app.services.badge_service import award_badge

XPSourceType = Literal[
    "flashcard_review",
    "schedule_complete",
    "daily_goal_bonus",
    "game_wordle",
    # "Lingo" (26 Kasim 2026) -- games.py::lingo_guess dinamik degil,
    # wordle (adam asmaca) ile AYNI sabit-isim deseniyle (dedike uc nokta
    # kendi XP cagrisini yapiyor, submit_attempt uzerinden gecmiyor) sabit
    # "game_lingo" kullanir -- bkz. 123_lingo_game_mode.sql.
    "game_lingo",
    "game_multiple_choice",
    "game_multiple_choice_reverse",
    "game_multiple_choice_definition",
    "game_typing",
    "game_matching",
    "game_listening",
    "game_sprint",
    # Telaffuz modlari (Aralik 2026) -- games.py dinamik f"game_{mode}"
    # deseniyle uretilir, bkz. 142_speaking_game_modes.sql.
    "game_speaking",
    "game_speak_recall",
    # "Cümle Kurma" (24 Eylül 2026, Madde 2 — üçüncü seçim) — games.py'nin
    # dinamik f"game_{session['mode']}" deseniyle (submit_attempt) otomatik
    # üretilir, diğer oyun modlarıyla AYNI şekilde.
    "game_sentence_building",
    # Boşluk Doldurma / Doğru mu Yanlış mı / Kelime Zinciri (28 Eylül 2026) --
    # games.py'nin dinamik f"game_{session['mode']}" deseniyle (submit_attempt)
    # otomatik üretilir, diğer oyun modlarıyla AYNI şekilde.
    "game_fill_blank",
    "game_true_false",
    "game_word_chain",
    # "Gramer Cümle Kurma" (23 Ekim 2026, Behçet'in kullanıcı isteği) --
    # games.py'nin dinamik f"game_{session['mode']}" deseniyle
    # (submit_attempt) otomatik üretilir, diğer oyun modlarıyla AYNI şekilde.
    "game_grammar_sentence",
    # Ödül sistemi (bkz. badge_service.py / distribute_leaderboard_rewards.py) —
    # streak.py içinde seri kilometre taşına (7/30/100/365 gün) ulaşınca,
    # ya da haftalık/aylık liderlik tablosu ödülleri dağıtılırken kullanılır.
    "streak_milestone",
    "leaderboard_reward",
    # Sınav Hazırlık Alanı (V2 §1.1, 9 Eylül 2026) — exams.py'den çağrılır.
    # "exam_question": bir sınav sorusu ilk kez doğru cevaplanınca.
    # "exam_mock_complete": tam süreli (timed_mock) bir deneme sınavı bitirilince,
    # soru başına verilen XP'ye ek TEK SEFERLİK tamamlama bonusu.
    "exam_question",
    "exam_mock_complete",
    # Gerçek Zamanlı Düello (V2 §6.3 Faz 3) — round-servis uçları henüz
    # bağlanmadı (bkz. duels.py modül docstring'i, alt-faz 3e), ama
    # flashcard_review/schedule_complete/daily_goal_bonus emsaliyle
    # tutarlı şekilde önceden tanımlanıyor: "duel_participation" düello
    # bitince TÜM katılımcılara, "duel_win" ise sadece kazanana ekstra
    # verilecek.
    "duel_participation",
    "duel_win",
    # Görev haritası (V2 §6.3 Faz 3c) — quests.py bir görevi otomatik
    # tamamlarken quest_nodes.reward_xp kadar bonus verir (0 ise hiç
    # çağrılmaz, XP_AMOUNTS'taki değer bu yüzden sadece "eksik amount"
    # savunması, gerçek miktar HER ZAMAN quest_nodes'tan geliyor).
    "quest_complete",
    # Referans/Davet Programı (V2 öncelik #8, 12 Eylül 2026) —
    # process_referral_rewards.py'den çağrılır. Davet eden ve davet edilen
    # FARKLI miktarlarda alır (amount her zaman açıkça geçilir, bkz. o
    # script), buradaki değer sadece "eksik amount" savunması.
    "referral_bonus",
    # Kullanıcı Soru Önerisi (V2 backlog #10, 14 Eylül 2026) — exams.py
    # suggest_question/approve_question'dan çağrılır. "_suggested": soru
    # gönderilir gönderilmez (katılımı teşvik eden küçük anlık ödül).
    # "_approved": admin soruyu onaylayınca EK olarak verilir (sadece
    # source_type='user' + submitted_by dolu olan sorular için — AI
    # sorularında ödül yok, katkıyı yapan kullanıcı yok).
    "exam_question_suggested",
    "exam_question_approved",
    # "Gunluk Kelime Avi" (24 Eylul 2026, Madde 2 secimi) --
    # daily_challenge_service.py'nin guess_letter()'inda, gunun kelimesi
    # ILK KEZ tamamlaninca (o gun icin ikinci kez verilmez) cagrilir.
    "daily_word_challenge",
    # Lexo & Lexa bölüm quizi (3 Aralık 2026) — api/routes/cartoon.py, bölüm başına İLK tamamlamada.
    "cartoon_quiz",
    # Lexo & Lexa oyunları (4 Aralık 2026): sıradan oyun (günlük sınırlı) ve Günlük Macera (günde 1).
    "cartoon_game",
    "cartoon_daily",
    # Lexis Clip -- muzikle ogrenme (8 Aralik 2026), api/routes/clips.py; miktar sunucuda hesaplanir.
    "clip_play",
    # Haftalik Makale (8 Aralik 2026) -- api/routes/articles.py; makale basina ILK tamamlamada, miktar sunucuda hesaplanir.
    "article_read",
    # Odak Odasi (14 Aralik 2026) -- api/routes/focus.py; yalnizca TAMAMLANAN oturumda, miktar sunucuda hesaplanir.
    "focus_session",
    # Harf Cemberi (15 Aralik 2026) -- api/routes/harf.py; miktar sunucuda hesaplanir.
    "game_harf_cemberi",
    # Kandir Beni (26 Aralik 2026) -- api/routes/bluff.py; miktar sunucuda hesaplanir.
    "game_bluff",
    "game_match",
    "game_arena",
    "game_babel",
    "game_phone",
    "game_gold",
    "game_teamlive",
    "game_lava",
    "game_escape",
    # "Roleplay/diyalog botu" (24 Eylul 2026 ilk surum; 25 Kasim 2026'da
    # dallanan diyalog agacina gecis) -- roleplay_service.py'nin
    # choose_option()'inda, oturum senaryonun DOGAL SONUNA ulastiginda
    # (secilen secenegin next=None oldugu an) VE bu oturumda daha once XP
    # verilmediyse (roleplay_sessions.xp_awarded) cagrilir.
    "roleplay_session",
    # Odullu reklam (13 Ekim 2026) -- api/routes/ads.py.
    "ad_reward",
    # Cengel Bulmaca (18 Kasim 2026, kullanici istegi) -- crossword_service.py
    # / api/routes/crossword.py'den cagrilir. "_word": bulmacadaki bir kelime
    # ilk kez dogru tamamlaninca (puzzle_id+word_id basina TEK SEFER,
    # user_crossword_sessions.solved_word_ids ile korunur). "_complete": TUM
    # bulmaca bitince EK bonus -- miktar her zaman tier'a gore acikca
    # gecilir (exam_mock_complete/streak_milestone emsaliyle ayni, asagidaki
    # deger sadece eksik-amount savunmasi).
    "game_crossword_word",
    "game_crossword_complete",
    # 27 Kasim 2026 -- cengel bulmaca harf carki ipucu sistemi: bir kelime
    # icin ILK ipucu XP HARCAR (award_xp'ye NEGATIF amount ile cagrilir) --
    # kelime cozme odulunden (game_crossword_word) AYRI loglanir ki analitikte
    # karismasin (bkz. backend/app/api/routes/crossword.py get_hint).
    "game_crossword_hint",
    # 27 Kasim 2026 -- Lingo suresi + final/double-or-nothing sistemi
    # (TRT1 "Lingo Turkiye" formati). Normal kelimelerdeki odul HALA
    # "game_lingo" ile loglanir (degismedi) -- bu YENI kaynak SADECE final
    # bolumunde (4/5/6/7 harfli, dizinin son 4 elemani) kazanilan/bankaya
    # yatirilan puanlar icin kullanilir, ki analitikte normal Lingo
    # turlarindan ayrilsin (bkz. backend/app/api/routes/games.py
    # lingo_guess / lingo_timeout / lingo_final_choice).
    "game_lingo_final",
]

# XP miktarlari - tek yerden ayarlanabilir (ilk kullanim sonrasi dengeleme gerekebilir)
#
# NOT (teknik borc maddesi cozuldu): "quiz" kaynagi buradan kaldirildi. Kod
# taramasi gosterdi ki award_xp() SADECE games.py icinden, source_type olarak
# ya dinamik f"game_{session['mode']}" (wordle/multiple_choice/typing/matching/
# listening/sprint) ya da sabit "game_wordle" ile cagriliyor -- "quiz" hicbir
# kod yolunda uretilmiyordu. Oyun modlari (games.py) ayrilmadan onceki eski,
# genel "quiz" kavraminin kalintisiydi; artik onun yerini
# game_multiple_choice / game_multiple_choice_reverse /
# game_multiple_choice_definition aliyor. flashcard_review / schedule_complete /
# daily_goal_bonus ise su an icin de cagrilmiyor ama bunlar planlanan,
# henuz route'lara baglanmamis ozellikler (kelime tekrari, program tamamlama,
# gunluk hedef bonusu) icin bilerek tutuluyor -- kaldirilmadi.
XP_AMOUNTS: dict[str, int] = {
    "game_bluff": 10,
    "game_match": 10,  # Eşleştirme Çılgınlığı: gerçek miktar match.py'de hesaplanır
    "game_arena": 10,  # Kelime Arenası: gerçek miktar arena.py'de hesaplanır
    "game_escape": 10,  # Ortak Kaçış Odası: gerçek miktar escape.py'de hesaplanır
    "game_lava": 10,  # Lav Kaçışı: gerçek miktar lava.py'de hesaplanır
    "game_teamlive": 10,  # Takım Canlı: gerçek miktar teamlive.py'de hesaplanır
    "game_gold": 10,  # Altın Avı: gerçek miktar gold.py'de hesaplanır
    "game_phone": 10,  # Bozuk Telefon: gerçek miktar phone.py'de hesaplanır
    "game_babel": 10,  # Babil Düellosu: gerçek miktar babel.py'de hesaplanır
    "flashcard_review": 3,
    "schedule_complete": 10,
    "daily_goal_bonus": 20,
    "game_wordle": 15,
    # Gercek XP miktari games.py::lingo_guess tarafindan HER ZAMAN acik
    # `amount=` olarak gecilir (kalan kasa puanina gore degisir) -- bu
    # deger sadece guvenlik agi/varsayilan (amount verilmeden cagrilirsa).
    "game_lingo": 10,
    # Final bolumunde gercek miktar HER ZAMAN acik `amount=` olarak gecilir
    # (bankaya yatirilan kasa + varsa buyuk odul) -- bu deger sadece
    # guvenlik agi/varsayilan.
    "game_lingo_final": 20,
    "game_multiple_choice": 3,
    "game_multiple_choice_reverse": 6,
    # Faz 2 — İngilizce tanım -> İngilizce kelime (monolingual, en zor yön)
    "game_multiple_choice_definition": 9,
    "game_typing": 8,
    "game_matching": 6,
    "game_listening": 8,
    # Telaffuz: dinleyip TEKRAR etmek (uretim, listening'den bir tik ustte);
    # anlamdan hedef kelimeyi SOYLEMEK (hatirlama + uretim, en zoru).
    "game_speaking": 10,
    "game_speak_recall": 12,
    "game_sprint": 4,
    # Cümle Kurma — game_typing (8) ile aynı büyüklükte: tek kelimelik
    # modlardan (multiple_choice/matching/sprint) daha fazla dil üretimi/
    # cümle yapısı kavrayışı gerektiriyor.
    "game_sentence_building": 8,
    # Boşluk Doldurma -- game_typing (8) ile aynı serbest-metin/yazma mekaniği,
    # üstüne cümle içi bağlam okuma/anlama gerektirdiği için bir tık üstünde.
    "game_fill_blank": 9,
    # Doğru mu Yanlış mı -- game_multiple_choice (3) ile aynı mekanik
    # (kelime + anlam eşleşmesi), ama sadece iki seçenek arasından seçim
    # yapıldığı için (şansla doğru bilme ihtimali daha yüksek) biraz daha az.
    "game_true_false": 2,
    # Kelime Zinciri -- game_matching (6) ile aynı büyüklükte: hem kelime
    # hatırlama hem de zincir kısıtına (önceki kelimenin son harfi) uyma
    # gerektiriyor, tek kelimelik modlardan (multiple_choice/true_false) daha
    # zor kabul ediliyor.
    "game_word_chain": 6,
    # Gramer Cümle Kurma -- game_sentence_building (8) ile AYNI büyüklükte:
    # aynı next-word/attempt serbest-metin mekaniği, üstüne gramer konusuna
    # (topic_tag) özel bir cümle kalıbı üretimi gerektiriyor.
    "game_grammar_sentence": 8,
    # Bu ikisi için çağıran kod (streak.py / distribute_leaderboard_rewards.py)
    # her zaman kendi `amount`ını açıkça geçer (kilometre taşı / sıralamaya göre
    # değişken miktar) — buradaki değerler sadece olası bir eksik-amount çağrısına
    # karşı güvenli bir varsayılan.
    "streak_milestone": 20,
    "leaderboard_reward": 20,
    # Sınav Hazırlık Alanı — game_multiple_choice_definition (9) ile aynı
    # bandın biraz üstü (sınav sorusu, oyun kelime sorusundan daha zor kabul
    # edilir). Mock tamamlama bonusu streak/leaderboard ödülleriyle aynı
    # büyüklükte (20) tutuldu.
    "exam_question": 5,
    "exam_mock_complete": 20,
    # Düello — katılım bonusu game_sprint (4) ile game_wordle (15) arası bir
    # canlı-oyun ödülü; kazanma bonusu leaderboard_reward (20) ile aynı
    # büyüklükte. Round-servis uçları bağlandığında (3e) kullanılacak.
    "duel_participation": 8,
    "duel_win": 20,
    "quest_complete": 20,
    "cartoon_quiz": 10,
    "cartoon_game": 2,
    "cartoon_daily": 10,
    "clip_play": 10,
    "article_read": 10,
    "focus_session": 10,
    # Referral: davet eden 30 (yüksek değerli, seyrek bir aksiyon — leaderboard_
    # reward/duel_win'in (20) biraz üstü), davet edilen 15 (game_wordle (15)
    # ile aynı, bir "hoş geldin" bonusu). process_referral_rewards.py bu iki
    # değeri `amount` parametresiyle açıkça geçer, burası sadece varsayılan.
    "referral_bonus": 30,
    # Kullanıcı Soru Önerisi — gönderince küçük/anlık (flashcard_review (3)
    # ile game_multiple_choice (3) bandında), onaylanınca ek/büyük
    # (exam_mock_complete/duel_win/quest_complete (20) ile aynı büyüklükte —
    # gerçekten havuza giren bir katkı, mock sınav tamamlamayla eşdeğer emek).
    "exam_question_suggested": 3,
    "exam_question_approved": 20,
    # Gunluk Kelime Avi -- game_wordle (15) ile ayni buyuklukte: ayni harf-
    # tahmin mekanigi, ama gunde sadece BIR kez kazanilabilir (klasik
    # Wordle'in "gunde bir bulmaca" kisitiyla tutarli bir odul buyuklugu).
    "daily_word_challenge": 15,
    # Roleplay -- duel_win/exam_mock_complete/quest_complete (20) ile ayni
    # buyuklukte: dallanan diyalog senaryosunu (5-8 adim) dogal sonuna
    # kadar tamamlamak -- tek bir wordle turundan (15) daha fazla emek.
    "roleplay_session": 20,
    # Odullu reklam izleme bonusu -- kucuk (gunde en fazla 5 kez, bkz. ads.py).
    "ad_reward": 10,
    # Cengel Bulmaca -- game_typing (8) ile ayni serbest-yazma mekanigi ama
    # kesisen harfler zaten dolu geldigi icin biraz daha kolay; game_matching
    # (6) ile ayni bantta tutuldu. "_complete" burada sadece varsayilan --
    # gercek miktar her zaman tier'a gore crossword_service.py'de hesaplanip
    # acikca gecilir (bkz. yukaridaki Literal yorum notu).
    "game_crossword_word": 6,
    "game_crossword_complete": 20,
    # NEGATIF -- bu bir odul degil, ipucu MALIYETI (bkz. yukaridaki not).
    # Çağıran kod (get_hint) her zaman açık amount=-HINT_XP_COST geçer; bu
    # sadece eksik-amount çağrısına karşı güvenlik ağı.
    "game_crossword_hint": -10,
}

LEVEL_BASE = 50
LEVEL_EXPONENT = 1.5


def xp_needed_for_level(level: int) -> int:
    """Bu seviyeye ulasmak icin gereken TOPLAM (kumulatif) XP."""
    if level <= 1:
        return 0
    return math.floor(LEVEL_BASE * (level**LEVEL_EXPONENT))


def level_from_total_xp(total_xp: int) -> int:
    level = 1
    while xp_needed_for_level(level + 1) <= total_xp:
        level += 1
    return level


# Ödüller (title/kozmetik ödüller) — bkz. migration 064_title_rewards.sql.
# Achievement rozetlerinden farklı olarak bunlar tek bir olayı değil,
# kullanıcının GÜNCEL seviye rütbesini temsil ediyor, ama award_badge()
# altyapısı aynı (bir kez kazanılır, kalıcıdır — XP hiç azalmadığı için
# bu sorun değil).
_TITLE_LEVEL_THRESHOLDS: dict[int, str] = {
    3: "level_3",
    5: "level_5",
    10: "level_10",
    15: "level_15",
    20: "level_20",
    30: "level_30",
    40: "level_40",
    50: "level_50",
}


async def _award_level_titles(user_id: str, previous_level: int, new_level: int) -> None:
    """Seviye atlandıysa, atlanan ARALIKTAKİ (previous_level, new_level] tüm
    unvan eşiklerini ver. Büyük bir tek seferlik XP artışı (ör. haftalık lig
    ödülü ya da görev tamamlama bonusu) birden fazla eşiği aynı anda
    atlayabilir — hepsi verilmeli, sadece en yükseği değil."""
    for threshold, code in _TITLE_LEVEL_THRESHOLDS.items():
        if previous_level < threshold <= new_level:
            await award_badge(user_id, code)


class XPResult:
    def __init__(
        self,
        amount_awarded: int,
        total_xp: int,
        level: int,
        leveled_up: bool,
        previous_level: int,
    ) -> None:
        self.amount_awarded = amount_awarded
        self.total_xp = total_xp
        self.level = level
        self.leveled_up = leveled_up
        self.previous_level = previous_level

    def to_dict(self) -> dict[str, Any]:
        return {
            "amount_awarded": self.amount_awarded,
            "total_xp": self.total_xp,
            "level": self.level,
            "leveled_up": self.leveled_up,
            "previous_level": self.previous_level,
        }


async def award_xp(
    user_id: str,
    source_type: XPSourceType,
    amount: int | None = None,
    source_id: str | None = None,
    metadata: dict[str, Any] | None = None,
) -> XPResult:
    """
    Kullaniciya XP kazandirir: xp_events'e kayit atar, profiles.total_xp'yi
    gunceller ve seviye atlanip atlanmadigini hesaplar.

    `amount` verilmezse XP_AMOUNTS'taki varsayilan kullanilir. Hiz bonusu,
    ilk deneme bonusu gibi ekstra hesaplamalar cagiran koddan `amount`
    olarak gecilmeli (bu servis sadece kaydi ve seviye hesabini yapar).
    """
    final_amount = amount if amount is not None else XP_AMOUNTS[source_type]

    # 1. Mevcut total_xp / level'i cek
    profile_res = (
        supabase_admin.table("profiles")
        .select("total_xp, level")
        .eq("id", user_id)
        .single()
        .execute()
    )
    current_total = profile_res.data["total_xp"] if profile_res.data else 0
    previous_level = profile_res.data["level"] if profile_res.data else 1

    new_total = current_total + final_amount
    new_level = level_from_total_xp(new_total)
    leveled_up = new_level > previous_level

    # 2. xp_events'e olay kaydi
    supabase_admin.table("xp_events").insert(
        {
            "user_id": user_id,
            "source_type": source_type,
            "source_id": source_id,
            "amount": final_amount,
            "metadata": metadata or {},
        }
    ).execute()

    # 3. profiles guncelle
    supabase_admin.table("profiles").update(
        {"total_xp": new_total, "level": new_level}
    ).eq("id", user_id).execute()

    if leveled_up:
        await _award_level_titles(user_id, previous_level, new_level)

    return XPResult(
        amount_awarded=final_amount,
        total_xp=new_total,
        level=new_level,
        leveled_up=leveled_up,
        previous_level=previous_level,
    )


async def get_xp_summary(user_id: str) -> dict[str, Any]:
    """Profil/istatistik sayfasi icin XP ozeti (mevcut seviye, ilerleme)."""
    profile_res = (
        supabase_admin.table("profiles")
        .select("total_xp, level")
        .eq("id", user_id)
        .single()
        .execute()
    )
    total_xp = profile_res.data["total_xp"] if profile_res.data else 0
    level = profile_res.data["level"] if profile_res.data else 1
    current_level_floor = xp_needed_for_level(level)
    next_level_target = xp_needed_for_level(level + 1)

    return {
        "total_xp": total_xp,
        "level": level,
        "current_level_xp_floor": current_level_floor,
        "next_level_xp_target": next_level_target,
        "xp_into_level": total_xp - current_level_floor,
        "xp_to_next_level": next_level_target - total_xp,
    }
