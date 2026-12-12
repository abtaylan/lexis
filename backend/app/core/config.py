
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # App
    DEBUG: bool = False
    SECRET_KEY: str
    ALLOWED_ORIGINS: list[str] = ["http://localhost:3000"]

    # Supabase
    SUPABASE_URL: str
    SUPABASE_ANON_KEY: str
    SUPABASE_SERVICE_KEY: str  # admin işlemler için

    # Cambridge scraping
    SCRAPE_TIMEOUT: int = 10
    SCRAPE_CACHE_TTL: int = 3600

    # Çok dilli sözlük — MyMemory çeviri API (opsiyonel, günlük limiti yükseltir)
    MYMEMORY_EMAIL: str = ""

    # URL'ler — iyzico callback ve frontend yönlendirmeleri için
    BACKEND_PUBLIC_URL: str = "http://localhost:8000"
    FRONTEND_URL: str = "http://localhost:3000"

    # iyzico — Abonelik (Subscription API v2)
    IYZICO_API_KEY: str = ""
    IYZICO_SECRET_KEY: str = ""
    IYZICO_BASE_URL: str = "https://sandbox-api.iyzipay.com"  # canlıda: https://api.iyzipay.com
    IYZICO_MONTHLY_PLAN_REF: str = ""
    IYZICO_YEARLY_PLAN_REF: str = ""
    PREMIUM_MONTHLY_PRICE: float = 49.99
    PREMIUM_YEARLY_PRICE: float = 449.99

    # Döviz bazlı fiyatlandırma (USD/EUR) — Premium sayfasında birden fazla
    # para birimi seçeneği sunmak için (kullanıcı talebi). iyzico'da HER para
    # birimi için ayrı bir "pricing plan" oluşturulması gerekiyor (iyzico
    # panelinden) — o yüzden her para birimi kendi PLAN_REF'ine sahip.
    # Fiyat veya ref boş/0 bırakılırsa o para birimi /subscription/plans
    # listesinde hiç görünmez — TRY-only mevcut davranış korunur, yeni bir
    # şey kırılmaz. iyzico canlı doğrulaması yapılmadan (bkz. proje durum
    # notları) bu ref'ler sandbox'ta bile test edilmemiştir.
    IYZICO_MONTHLY_PLAN_REF_USD: str = ""
    IYZICO_YEARLY_PLAN_REF_USD: str = ""
    IYZICO_MONTHLY_PLAN_REF_EUR: str = ""
    IYZICO_YEARLY_PLAN_REF_EUR: str = ""
    PREMIUM_MONTHLY_PRICE_USD: float = 0.0
    PREMIUM_YEARLY_PRICE_USD: float = 0.0
    PREMIUM_MONTHLY_PRICE_EUR: float = 0.0
    PREMIUM_YEARLY_PRICE_EUR: float = 0.0

    # ── Mobil Apple/Google IAP — kullanıcı kararı: web'de iyzico kalıyor,
    # mobilde store kuralları nedeniyle native IAP kullanılıyor. Aşağıdaki
    # değerler Apple Developer Program (26 Ağustos'ta aktive edilecek) ve
    # Google Play Console'da ürün/kimlik oluşturulduktan SONRA doldurulur —
    # boş bırakıldığı sürece app/services/apple_appstore.py ve
    # google_play.py "yapılandırılmadı" hatası döner, ASLA sessizce premium
    # vermez (bkz. o dosyalardaki NotConfiguredError).
    APPLE_BUNDLE_ID: str = "app.lexis.mobile"
    APPLE_ISSUER_ID: str = ""          # App Store Connect > Users and Access > Integrations
    APPLE_KEY_ID: str = ""
    APPLE_PRIVATE_KEY_P8: str = ""     # .p8 dosyasının TAM içeriği (PEM), .env'de \n kaçışlı tek satır
    APPLE_USE_SANDBOX: bool = False    # TestFlight/Xcode test ortamı için True

    GOOGLE_PLAY_PACKAGE_NAME: str = "app.lexis.mobile"
    GOOGLE_PLAY_SERVICE_ACCOUNT_JSON: str = ""  # Play Console service account key JSON'ın TAM içeriği (tek satır)

    IAP_PRODUCT_MONTHLY: str = "app.lexis.mobile.premium.monthly"
    IAP_PRODUCT_YEARLY: str = "app.lexis.mobile.premium.yearly"

    # ── OTP doğrulama (giriş + kayıt sonrası) ──────────────────────
    # "fixed"  → test/geliştirme: kod her zaman OTP_FIXED_CODE, mail atılmaz, sadece log'a yazılır.
    # "real"   → production: rastgele 6 haneli kod üretilir ve SMTP ile e-postaya gönderilir.
    OTP_MODE: str = "fixed"
    OTP_FIXED_CODE: str = "123456"
    OTP_EXPIRE_MINUTES: int = 10
    OTP_MAX_ATTEMPTS: int = 5
    OTP_RESEND_COOLDOWN_SECONDS: int = 60
    # OTP_MODE=real olsa bile bu uzantıyla biten e-postalar HER ZAMAN sabit
    # kod alır ve gerçek mail atılmaz (test hesapları prod SMTP'ye bağımlı
    # kalmasın diye). Boş bırakılırsa (varsayılan) bu istisna hiç uygulanmaz.
    OTP_TEST_EMAIL_SUFFIX: str = ""

    # SMTP — production'da OTP e-postası göndermek için (Gmail App Password önerilir,
    # uzlaş.io'daki io.uzlasinfo@gmail.com deseniyle aynı — ücretsiz)
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_NAME: str = "Lexis"

    # Resend (HTTPS tabanlı e-posta API'si) — 31 Ağustos 2026: Railway'den
    # smtp.gmail.com:587'ye giden ham SMTP bağlantıları "Network is
    # unreachable" / "timed out" ile başarısız oluyor (port 587 muhtemelen
    # Railway/Gmail tarafında filtreleniyor — bulut platformlarında yaygın
    # bir kısıtlama). RESEND_API_KEY doluysa email_service.py SMTP yerine
    # HTTPS (443) üzerinden Resend API'sini kullanır — bu port neredeyse
    # hiçbir yerde engellenmiyor. Boş bırakılırsa eski SMTP yoluna düşer,
    # hiçbir şey kırılmaz.
    RESEND_API_KEY: str = ""
    RESEND_FROM_EMAIL: str = ""  # örn. "Lexis <bildirim@lexiswords.com>" — Resend'de doğrulanmış alan adı gerekir

    # ── Sosyal medya günlük içerik paylaşımı (Madde 3b, revize) ────
    # "fixed" → test/geliştirme: gerçek paylaşım yapılmaz, üretilen içerik ve
    #           hedef sadece log'a yazılır (OTP_MODE ile aynı desen).
    # "real"  → production: Telegram Bot API + Slack webhook'a gerçekten gönderilir.
    SOCIAL_POST_MODE: str = "fixed"
    TELEGRAM_BOT_TOKEN: str = ""
    TELEGRAM_CHANNEL_ID: str = ""  # örn. "@lexis_kelime" ya da "-1001234567890"
    SLACK_WEBHOOK_URL: str = ""

    # Kullanıcı isteği (16 Eylül 2026): yeni üye / hesap silme günlük
    # bildirim e-postası kime gitsin (bkz. notify_membership_changes.py).
    ADMIN_NOTIFICATION_EMAIL: str = "ahmetbehcettaylan@gmail.com"

    # ── Dış tetikleyicili cron endpoint'leri (app/api/routes/cron.py) ──
    # Bu sandbox'ın (ve Claude scheduled task'larının) Supabase dışında
    # gerçek internet erişimi yok — SMTP (send_schedule_reminders.py) ve
    # Telegram/Slack (post_daily_content.py) gerektiren job'lar bu yüzden
    # Claude tarafında zamanlanamıyor. Bunun yerine Railway'deki bu backend'e
    # secret-korumalı HTTP endpoint'ler eklendi; Vercel Cron (post-daily-content,
    # günde 1 kez — Hobby planıyla uyumlu) ve GitHub Actions (send-schedule-
    # reminders, 5 dakikada bir — Vercel Hobby'nin günde-1 sınırını aştığı için)
    # bu endpoint'leri dışarıdan tetikliyor. Boşken /internal/cron/* rotaları
    # HER ZAMAN 401 döner — kazayla açık bırakılmış bir endpoint olmaz.
    CRON_SECRET: str = ""

    # ── Sınav Hazırlık — İstatistik & İçerik Motoru Faz 2b: AI ile soru
    # üretimi (admin panelinden tetiklenir, bkz. app/services/
    # exam_question_generator.py). Boş bırakılırsa POST /admin/questions/
    # generate-ai 500 döner ("yapılandırılmadı") — üretilen sorular her
    # durumda status='pending' ile moderasyon kuyruğuna girer, admin onayı
    # olmadan kullanıcıya asla gösterilmez.
    ANTHROPIC_API_KEY: str = ""
    ANTHROPIC_MODEL: str = "claude-sonnet-5"

    # Görsel Tara (OCR+çeviri) Anthropic token harcar. 12 Aralık 2026: gelirler
    # artana kadar KAPALI ("Yakında"). Açmak için ortam değişkeni IMAGE_SCAN_ENABLED=true.
    IMAGE_SCAN_ENABLED: bool = False

    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"  # .env'de Settings'te tanımsız ek alanlar (IYZICO_*, OTP_*, SMTP_*, TELEGRAM_*, vb.) olabiliyor; bunlar başka yerlerde os.getenv ile okunuyor

settings = Settings()

