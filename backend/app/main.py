import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import (
    admin,
    admin_platform,
    ads,
    arena,
    articles,
    reading_lab,
    auth,
    babel,
    bluff,
    books,
    cartoon,
    cert_mocks,
    character,
    clips,
    cron,
    crossword,
    custom_leagues,
    daily_challenge,
    dictionary,
    duels,
    error_workshop,
    escape,
    essay,
    exam_calendar,
    exam_reminders,
    exams,
    fishing,
    focus,
    games,
    gold,
    grammar,
    harf,
    image_scan,
    kid_tour,
    languages,
    lava,
    leagues,
    level_goal,
    live_exams,
    match,
    mock_exams,
    news,
    notifications,
    organizations,
    phone,
    premium_program,
    push_tokens,
    quests,
    referrals,
    roleplay,
    schedule,
    shop,
    social,
    stats,
    study_notes,
    study_program,
    subscription,
    teach,
    teach_link,
    teamlive,
    user_languages,
    word_cards,
    word_lab,
    word_sets,
    words,
)
from app.core.config import settings
from app.services.exam_cards_seed import seed_exam_cards, seed_exam_game_pool
from app.services.mock_seed import seed_mock_exams
from app.services.news_seed import seed_news


def _seed_exam_all() -> None:
    seed_exam_cards()
    seed_exam_game_pool()
    seed_mock_exams()
    seed_news()


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 Lexis API starting...")
    # Harf Çemberi sınav kartlarını arka planda yükle (eksikleri ekler; bkz. exam_cards_seed.py)
    asyncio.get_running_loop().run_in_executor(None, _seed_exam_all)
    yield
    print("👋 Lexis API shutting down...")

app = FastAPI(
    title="Lexis API",
    description="Vocabulary learning platform API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Auth"])
app.include_router(words.router, prefix="/api/v1/words", tags=["Words"])
app.include_router(dictionary.router, prefix="/api/v1/dictionary", tags=["Dictionary"])
app.include_router(stats.router, prefix="/api/v1/stats", tags=["Stats"])
app.include_router(schedule.router, prefix="/api/v1/schedule", tags=["Schedule"])
app.include_router(admin.router, prefix="/api/v1/admin", tags=["Admin"])
app.include_router(admin_platform.router, prefix="/api/v1/admin", tags=["Admin Platform"])
app.include_router(languages.router, prefix="/api/v1/languages", tags=["Languages"])
app.include_router(games.router, prefix="/api/v1/games", tags=["Games"])
app.include_router(crossword.router, prefix="/api/v1/crossword", tags=["Crossword"])
app.include_router(
    daily_challenge.router, prefix="/api/v1/daily-challenge", tags=["Daily Challenge"]
)
# V2 madde #6/#7 Faz 3a+3e -- Gercek Zamanli Duello (oda yasam dongusu +
# round-servis uclari, bkz. duels.py modul docstring'i).
app.include_router(duels.router, prefix="/api/v1/duels", tags=["Duels"])
# Olta Düellosu yol haritası (15 Aralık 2026) -- maç mantığı duels.py'de.
app.include_router(fishing.router, prefix="/api/v1/fishing", tags=["Fishing"])
app.include_router(custom_leagues.router, prefix="/api/v1/custom-leagues", tags=["Custom Leagues"])
app.include_router(subscription.router, prefix="/api/v1/subscription", tags=["Subscription"])
app.include_router(user_languages.router, prefix="/api/v1/me/languages", tags=["User Languages"])
app.include_router(notifications.router, prefix="/api/v1/notifications", tags=["Notifications"])
app.include_router(social.router, prefix="/api/v1/social", tags=["Social"])
# Mobil uygulama Faz 1 — push bildirim token kaydı (bkz. migration 017_push_tokens.sql)
app.include_router(push_tokens.router, prefix="/api/v1/me", tags=["Push Tokens"])
# Kullanıcı isteği (8 Eylül 2026) — tüm yabancı dil sınavları için sınav hatırlatıcısı
app.include_router(exam_reminders.router, prefix="/api/v1/exam-reminders", tags=["Exam Reminders"])
app.include_router(exam_calendar.router, prefix="/api/v1/exam-calendar", tags=["Exam Calendar"])
app.include_router(exams.router, prefix="/api/v1/exams", tags=["Exams"])
app.include_router(mock_exams.router, prefix="/api/v1/mock", tags=["MockExams"])
app.include_router(cert_mocks.router, prefix="/api/v1/cert-mock", tags=["CertMocks"])
app.include_router(error_workshop.router, prefix="/api/v1/mock/workshop", tags=["ErrorWorkshop"])
app.include_router(live_exams.router, prefix="/api/v1/live", tags=["LiveExams"])
app.include_router(grammar.router, prefix="/api/v1/grammar", tags=["Grammar"])
# Yazma Atölyesi (Essay Dersleri) — bkz. LEXIS_ESSAY_GOREV.md
app.include_router(essay.router, prefix="/api/v1/essay", tags=["Essay"])
# V2 Faz 3b — haftalık kademe ligleri (bkz. leagues.py modül docstring'i;
# haftalık kapanış/terfi-düşme burada DEĞİL, Claude scheduled task ile).
app.include_router(leagues.router, prefix="/api/v1/leagues", tags=["Leagues"])
# V2 Faz 3c — görev haritası, sunucu taraflı ilerleme (bkz. quests.py modül docstring'i).
app.include_router(quests.router, prefix="/api/v1/quests", tags=["Quests"])
# Lexo & Lexa çizgi film entegrasyonu (3 Aralık 2026)
app.include_router(articles.router, prefix="/api/v1/articles", tags=["Articles"])
app.include_router(reading_lab.router, prefix="/api/v1/reading-lab", tags=["ReadingLab"])
# News in Lexis — herkese açık seviyeli haberler (28 Aralık 2026)
app.include_router(news.router, prefix="/api/v1/news", tags=["News"])
app.include_router(premium_program.router, prefix="/api/v1/premium-program", tags=["PremiumProgram"])
app.include_router(cartoon.router, prefix="/api/v1/cartoon", tags=["Cartoon"])
# Lexis Clip — müzikle dil öğrenme (8 Aralık 2026, bkz. content/muzikle-ogrenme/PROJE.md)
app.include_router(clips.router, prefix="/api/v1/clips", tags=["Clips"])
app.include_router(word_lab.router, prefix="/api/v1/word-lab", tags=["WordLab"])
# Dijital Kitap okuma uc noktalari (mobil, 4 Aralik 2026)
app.include_router(books.router, prefix="/api/v1/books", tags=["Books"])
# V2 Faz 3d — B2B/kurumsal ligler, en dusuk oncelik (bkz. organizations.py modül docstring'i).
app.include_router(organizations.router, prefix="/api/v1/organizations", tags=["Organizations"])
app.include_router(referrals.router, prefix="/api/v1/referrals", tags=["Referrals"])
app.include_router(ads.router, prefix="/api/v1/ads", tags=["Ads"])
app.include_router(roleplay.router, prefix="/api/v1/roleplay", tags=["Roleplay"])
app.include_router(study_program.router, prefix="/api/v1/study-program", tags=["Study Program"])
app.include_router(kid_tour.router, prefix="/api/v1/me/kid-tour", tags=["Kid Tour"])
app.include_router(level_goal.router, prefix="/api/v1/me/level-goal", tags=["Level Goal"])
app.include_router(study_notes.router, prefix="/api/v1/study-notes", tags=["Study Notes"])
# Premium özellik (10 Kasım 2026 kullanıcı isteği) — görsel metin tarama:
# OCR + çeviri + kelime listesi (bkz. image_scan.py modül docstring'i).
app.include_router(image_scan.router, prefix="/api/v1/image-scan", tags=["Image Scan"])
# Kelime Kartı Oluştur (Aralık 2026) — basılabilir kelime kartı PDF'i
# (sistem havuzu veya kullanıcının kendi listesi, 3 şablon). Bkz. word_cards.py
app.include_router(focus.router, prefix="/api/v1/focus", tags=["Focus Rooms"])
app.include_router(harf.router, prefix="/api/v1/harf", tags=["Harf Cemberi"])
app.include_router(bluff.router, prefix="/api/v1/bluff", tags=["Kandir Beni"])
app.include_router(match.router, prefix="/api/v1/match", tags=["Eslestirme Cilginligi"])
app.include_router(arena.router, prefix="/api/v1/arena", tags=["Kelime Arenasi"])
app.include_router(phone.router, prefix="/api/v1/phone", tags=["Bozuk Telefon"])
app.include_router(gold.router, prefix="/api/v1/gold", tags=["Altin Avi"])
app.include_router(teamlive.router, prefix="/api/v1/teamlive", tags=["Takim Canli"])
app.include_router(lava.router, prefix="/api/v1/lava", tags=["Lav Kacisi"])
app.include_router(escape.router, prefix="/api/v1/escape", tags=["Kacis Odasi"])
app.include_router(shop.router, prefix="/api/v1/shop", tags=["Dukkan"])
app.include_router(babel.router, prefix="/api/v1/babel", tags=["Babil Duellosu"])
app.include_router(character.router, prefix="/api/v1/character", tags=["Character"])
app.include_router(word_cards.router, prefix="/api/v1/word-cards", tags=["Word Cards"])
# "Kelime Setlerim" (24 Aralık 2026) — Pekiştir > Kelime Setlerim. Bkz. word_sets.py
app.include_router(word_sets.router, prefix="/api/v1/word-sets", tags=["Word Sets"])
# Lexis Teach — kurum/öğretmen platformu. Bkz. teach.py
app.include_router(teach.router, prefix="/api/v1/teach", tags=["Teach"])
app.include_router(teach_link.router, prefix="/api/v1/teach", tags=["Teach Link"])
# Vercel Cron / GitHub Actions'tan secret-korumalı tetikleme — bkz. app/api/routes/cron.py
app.include_router(cron.router, prefix="/internal/cron", tags=["Internal Cron"])

@app.get("/health")
async def health():
    return {"status": "ok", "version": "1.0.0"}
