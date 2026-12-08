"""
backend/app/services/clip_rules.py

Lexis Clip (muzikle ogrenme) saf kurallari -- disaridan bagimlilik YOK (test edilebilir).
Tasarim: content/muzikle-ogrenme/PROJE.md §4e. Cagiran: api/routes/clips.py.
"""

FREE_LIVES = 5
CONTINUE_LIVES = 3   # devam hakkiyla verilen can
CONTINUE_XP_STEP = 25  # 2. devam 25 XP, 3. devam 50 XP ... (her seferinde artar)
XP_PER_CORRECT = 10
MAX_QUESTIONS = 200
SONG_LEVELS = ("A1", "A2", "B1", "B2", "C1", "C2")  # sarkinin dil seviyesi
# Oyun zorlugu (sarki seviyesinden BAGIMSIZ) -> puan carpani
MULTIPLIER = {"basic": 2, "normal": 4, "advance": 6, "extreme": 8, "pro": 10}
# Karaoke (3) soru icermez; diger puanli modlarda hatasiz bitis carpan kazandirir.
MULT_MODELS = (1, 2, 4, 5, 6)


def lives_left(used: int, premium: bool) -> int | None:
    """Premium sinirsiz (None). Ucretsiz: gunluk 5 can - harcanan, en az 0."""
    if premium:
        return None
    return max(0, FREE_LIVES - max(0, used))


def next_used(used: int, count: int) -> int:
    """Can harcama sonrasi 'used' degeri (5'i gecmez)."""
    return min(FREE_LIVES, max(0, used) + max(1, count))


def compute_reward(difficulty: str, model: int, good: int, total: int, first_today: bool) -> dict:
    """Sunucu tarafi XP: 10/dogru; hatasiz (good == total > 0) ve carpanli modda zorluk carpani.
    Ayni sarki+mod+zorluk icin gunde ILK oyun XP verir; sonrakiler alistirmadir (0 XP)."""
    if difficulty not in MULTIPLIER:
        raise ValueError("gecersiz zorluk")
    if good < 0 or total < 0 or good > total:
        raise ValueError("gecersiz sonuc")
    flawless = total > 0 and good == total
    mult = MULTIPLIER[difficulty] if (flawless and model in MULT_MODELS) else 1
    xp = good * XP_PER_CORRECT * mult if first_today else 0
    return {"xp": xp, "multiplier": mult, "flawless": flawless}


def continue_plan(n: int, xp_balance: int) -> dict:
    """Canlar bitince sarkiya devam: ayni sarkida 1. devam = reklam (XP 0), sonrakiler
    CONTINUE_XP_STEP * (n-1) XP (her seferinde artar). Bakiye yetmezse devam yok, sarkidan cikilir."""
    if n < 1:
        raise ValueError("gecersiz devam sayisi")
    cost = 0 if n == 1 else CONTINUE_XP_STEP * (n - 1)
    return {
        "n": n,
        "method": "ad" if n == 1 else "xp",
        "cost": cost,
        "allowed": xp_balance >= cost,
    }
