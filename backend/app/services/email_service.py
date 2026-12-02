import base64
import smtplib
import socket
from email import encoders
from email.mime.base import MIMEBase
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

import httpx

from app.core.config import settings
from app.core.tokens import make_action_token
from app.services.notification_log import log_notification


def _send_via_resend(to_email: str, subject: str, html_body: str) -> None:
    """
    Resend HTTPS API'si ile mail gönderir (port 443) — RESEND_API_KEY doluysa
    tercih edilen yol, çünkü Railway'den ham SMTP (587) bağlantıları
    engelleniyor. Başarısızlıkta exception fırlatır, çağıran yakalar.
    """
    resp = httpx.post(
        "https://api.resend.com/emails",
        headers={"Authorization": f"Bearer {settings.RESEND_API_KEY}"},
        json={
            "from": settings.RESEND_FROM_EMAIL or f"{settings.SMTP_FROM_NAME} <onboarding@resend.dev>",
            "to": [to_email],
            "subject": subject,
            "html": html_body,
        },
        timeout=15,
    )
    resp.raise_for_status()


def _send_via_resend_with_attachment(
    to_email: str,
    subject: str,
    html_body: str,
    attachment_filename: str,
    attachment_bytes: bytes,
    attachment_content_type: str,
) -> None:
    """_send_via_resend ile aynı, tek farkla: Resend'in "attachments" alanı
    (İstatistik & Raporlama V2 öncelik #3, Faz 3 madde F — rapor export
    e-postası). Resend base64 içerik bekliyor (veri URI ÖNEKİ OLMADAN, ham
    base64 string)."""
    resp = httpx.post(
        "https://api.resend.com/emails",
        headers={"Authorization": f"Bearer {settings.RESEND_API_KEY}"},
        json={
            "from": settings.RESEND_FROM_EMAIL or f"{settings.SMTP_FROM_NAME} <onboarding@resend.dev>",
            "to": [to_email],
            "subject": subject,
            "html": html_body,
            "attachments": [
                {
                    "filename": attachment_filename,
                    "content": base64.b64encode(attachment_bytes).decode("ascii"),
                }
            ],
        },
        timeout=30,
    )
    resp.raise_for_status()


class _IPv4SMTP(smtplib.SMTP):
    """
    smtplib.SMTP, ama bağlantıyı HER ZAMAN IPv4 üzerinden açar.

    31 Ağustos 2026 — production'da TÜM OTP e-postaları "[Errno 101] Network
    is unreachable" ile başarısız oluyordu (bkz. notification_log tablosu).
    Bu hata, standart socket.create_connection'ın smtp.gmail.com için önce
    IPv6 adresini denemesi ama Railway container'ının IPv6 rotası olmaması
    yüzünden anında oluşuyor — Railway'de bilinen bir davranış. IPv4'e
    zorlamak bu class'ın tek amacı; TLS/HELO hostname'i (settings.SMTP_HOST)
    değişmediği için sertifika doğrulaması etkilenmiyor.
    """

    def _get_socket(self, host, port, timeout):
        err = None
        for family, socktype, proto, _canonname, sockaddr in socket.getaddrinfo(
            host, port, socket.AF_INET, socket.SOCK_STREAM
        ):
            sock = None
            try:
                sock = socket.socket(family, socktype, proto)
                if timeout is not None:
                    sock.settimeout(timeout)
                sock.connect(sockaddr)
                return sock
            except OSError as e:
                err = e
                if sock is not None:
                    sock.close()
        raise err or OSError(f"{host} için IPv4 adresi bulunamadı")


def send_otp_email(to_email: str, code: str, purpose: str) -> None:
    """
    OTP kodunu e-posta ile gönderir.

    OTP_MODE=fixed (test/geliştirme) iken hiçbir mail atılmaz, kod sadece
    backend log'una yazılır — böylece gerçek bir e-posta kutusu olmayan test
    hesapları da rahatça giriş/kayıt olabilir (kod her zaman "123456").
    OTP_MODE=real (production) iken SMTP üzerinden gerçek e-posta gönderilir.

    purpose: "login" | "register" | "reset_password"
    """
    is_test = bool(settings.OTP_TEST_EMAIL_SUFFIX) and to_email.lower().endswith(settings.OTP_TEST_EMAIL_SUFFIX.lower())
    if settings.OTP_MODE != "real" or is_test:
        print(f"[OTP-DEV] {to_email} ({purpose}) → kod: {code}")
        log_notification("email", "otp", to_email, "skipped", {"purpose": purpose, "reason": "OTP_MODE=fixed"})
        return

    if not settings.RESEND_API_KEY and (not settings.SMTP_USER or not settings.SMTP_PASSWORD):
        print(f"[OTP] Mail sağlayıcısı ayarlanmamış (RESEND_API_KEY/SMTP boş), kod gönderilemedi: {to_email} → {code}")
        log_notification("email", "otp", to_email, "failed", {"purpose": purpose, "reason": "no email provider configured"})
        return

    if purpose == "login":
        subject = "Lexis Giriş Doğrulama Kodu"
        action_text = "Giriş yapmak için"
    elif purpose == "reset_password":
        subject = "Lexis Şifre Sıfırlama Kodu"
        action_text = "Şifreni sıfırlamak için"
    else:
        subject = "Lexis Hesabını Doğrula"
        action_text = "Hesabını doğrulamak için"

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
      <h2 style="color:#0284c7; margin-bottom: 4px;">Lexis</h2>
      <p style="color:#334155; font-size: 15px;">
        {action_text} aşağıdaki kodu kullan:
      </p>
      <p style="font-size: 34px; font-weight: bold; letter-spacing: 10px; color:#0f172a; margin: 20px 0;">
        {code}
      </p>
      <p style="color:#64748b; font-size: 13px;">
        Bu kod {settings.OTP_EXPIRE_MINUTES} dakika geçerlidir. Bu isteği sen yapmadıysan
        bu e-postayı yok sayabilirsin.
      </p>
    </div>
    """

    if settings.RESEND_API_KEY:
        try:
            _send_via_resend(to_email, subject, html_body)
            log_notification("email", "otp", to_email, "sent", {"purpose": purpose, "via": "resend"})
        except Exception as e:
            print(f"OTP EMAIL SEND ERROR via Resend ({to_email}): {e}")
            log_notification("email", "otp", to_email, "failed", {"purpose": purpose, "error": str(e), "via": "resend"})
        return

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_USER}>"
    msg["To"] = to_email
    msg.attach(MIMEText(html_body, "html"))

    try:
        with _IPv4SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_USER, [to_email], msg.as_string())
        log_notification("email", "otp", to_email, "sent", {"purpose": purpose, "via": "smtp"})
    except Exception as e:
        print(f"OTP EMAIL SEND ERROR via SMTP ({to_email}): {e}")
        log_notification("email", "otp", to_email, "failed", {"purpose": purpose, "error": str(e), "via": "smtp"})


def send_schedule_reminder_email(to_email: str, activity: str, time_slot: str, lead_label: str) -> None:
    """
    Program (schedule) hatırlatma e-postası — Madde 3a.

    OTP e-postalarıyla aynı SMTP/OTP_MODE altyapısını yeniden kullanır:
    OTP_MODE=fixed iken gerçek mail atılmaz, sadece log'a yazılır. OTP
    e-postalarıyla aynı şekilde (bkz. send_otp_email) içerik her zaman
    Türkçe — kullanıcı arayüz diline göre çeviri yapılmıyor (mevcut
    OTP e-postası da aynı sınırlamaya sahip, tutarlılık için korundu).

    lead_label: kullanıcıya gösterilecek hazır Türkçe metin, örn.
    "15 dakika sonra", "1 saat sonra", "bugün".
    """
    if settings.OTP_MODE != "real":
        print(f"[REMINDER-DEV] {to_email} → '{activity}' ({time_slot}) {lead_label} başlıyor")
        log_notification("email", "schedule_reminder", to_email, "skipped", {"activity": activity, "reason": "OTP_MODE=fixed"})
        return

    if not settings.RESEND_API_KEY and (not settings.SMTP_USER or not settings.SMTP_PASSWORD):
        print(f"[REMINDER] Mail sağlayıcısı ayarlanmamış, hatırlatma gönderilemedi: {to_email} → {activity}")
        log_notification("email", "schedule_reminder", to_email, "failed", {"activity": activity, "reason": "no email provider configured"})
        return

    subject = f"Lexis Hatırlatma: {activity}"

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
      <h2 style="color:#0284c7; margin-bottom: 4px;">Lexis</h2>
      <p style="color:#334155; font-size: 15px;">
        Program görevin <strong>{lead_label}</strong> başlıyor:
      </p>
      <p style="font-size: 20px; font-weight: bold; color:#0f172a; margin: 16px 0 4px;">
        {activity}
      </p>
      <p style="color:#64748b; font-size: 13px; margin-top: 0;">
        Saat: {time_slot}
      </p>
      <p style="color:#94a3b8; font-size: 12px; margin-top: 20px;">
        Bu hatırlatma tercihini Program sayfasından değiştirebilir veya kapatabilirsin.
      </p>
    </div>
    """

    if settings.RESEND_API_KEY:
        try:
            _send_via_resend(to_email, subject, html_body)
            log_notification("email", "schedule_reminder", to_email, "sent", {"activity": activity, "via": "resend"})
        except Exception as e:
            print(f"REMINDER EMAIL SEND ERROR via Resend ({to_email}): {e}")
            log_notification("email", "schedule_reminder", to_email, "failed", {"activity": activity, "error": str(e), "via": "resend"})
        return

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_USER}>"
    msg["To"] = to_email
    msg.attach(MIMEText(html_body, "html"))

    try:
        with _IPv4SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_USER, [to_email], msg.as_string())
        log_notification("email", "schedule_reminder", to_email, "sent", {"activity": activity, "via": "smtp"})
    except Exception as e:
        print(f"REMINDER EMAIL SEND ERROR via SMTP ({to_email}): {e}")
        log_notification("email", "schedule_reminder", to_email, "failed", {"activity": activity, "error": str(e), "via": "smtp"})


# Günün kelimesi e-postasının çevresel arayüz metinleri (başlık, etiketler,
# buton, abonelikten çıkma cümlesi) — kullanıcının ANA DİLİNE (native_lang)
# göre seçilir. Kelime/örnek cümleler zaten content['target_lang']'da geliyor
# (bkz. migration 020, çok dilli yeniden yapılandırma — 6 Eylül 2026). Bir
# native_lang burada yoksa İngilizce'ye düşülür (fallback).
_DAILY_WORD_UI_STRINGS: dict[str, dict[str, str]] = {
    "tr": {"subject": "Lexis — Günün Kelimesi: {word}", "meaning": "Anlamı", "examples": "Örnek Cümleler",
               "grammar": "📘 Dilbilgisi Notu", "tip": "💡 İpucu", "open_app": "Lexis'i Aç", "follow_us": "Bizi takip et",
               "unsub": "Bu e-postayı her gün almak istemiyorsan {link} kapatabilirsin.", "unsub_link": "buradan", "exam_title": "🎯 YDS/YÖKDİL Tarzı Soru", "exam_cta": "Cevabı Telegram'da Öğren"},
    "en": {"subject": "Lexis — Word of the Day: {word}", "meaning": "Meaning", "examples": "Example Sentences",
               "grammar": "📘 Grammar Note", "tip": "💡 Tip", "open_app": "Open Lexis", "follow_us": "Follow us",
               "unsub": "If you don't want to receive this email every day, you can turn it off {link}.", "unsub_link": "here", "exam_title": "🎯 YDS/YÖKDİL-Style Question", "exam_cta": "See the Answer on Telegram"},
    "es": {"subject": "Lexis — Palabra del Día: {word}", "meaning": "Significado", "examples": "Frases de Ejemplo",
               "grammar": "📘 Nota Gramatical", "tip": "💡 Consejo", "open_app": "Abrir Lexis", "follow_us": "Síguenos",
               "unsub": "Si no quieres recibir este correo todos los días, puedes desactivarlo {link}.", "unsub_link": "aquí", "exam_title": "🎯 Pregunta Estilo Examen", "exam_cta": "Ver la Respuesta en Telegram"},
    "ar": {"subject": "Lexis — كلمة اليوم: {word}", "meaning": "المعنى", "examples": "جمل توضيحية",
               "grammar": "📘 ملاحظة نحوية", "tip": "💡 نصيحة", "open_app": "افتح Lexis", "follow_us": "تابعنا",
               "unsub": "إذا كنت لا تريد استلام هذا البريد الإلكتروني كل يوم، يمكنك إيقافه {link}.", "unsub_link": "من هنا", "exam_title": "🎯 سؤال بأسلوب الاختبار", "exam_cta": "شاهد الإجابة على تيليجرام"},
    "ja": {"subject": "Lexis — 今日の単語: {word}", "meaning": "意味", "examples": "例文",
               "grammar": "📘 文法メモ", "tip": "💡 ヒント", "open_app": "Lexisを開く", "follow_us": "フォローする",
               "unsub": "このメールを毎日受け取りたくない場合は、{link}で解除できます。", "unsub_link": "こちら", "exam_title": "🎯 試験形式の問題", "exam_cta": "Telegramで答えを見る"},
    "ru": {"subject": "Lexis — Слово дня: {word}", "meaning": "Значение", "examples": "Примеры предложений",
               "grammar": "📘 Грамматическая заметка", "tip": "💡 Совет", "open_app": "Открыть Lexis", "follow_us": "Подписывайтесь на нас",
               "unsub": "Если вы не хотите получать это письмо каждый день, вы можете отключить его {link}.", "unsub_link": "здесь", "exam_title": "🎯 Вопрос в экзаменационном стиле", "exam_cta": "Смотреть ответ в Telegram"},
    "fr": {"subject": "Lexis — Mot du Jour : {word}", "meaning": "Signification", "examples": "Phrases d'Exemple",
               "grammar": "📘 Note de Grammaire", "tip": "💡 Astuce", "open_app": "Ouvrir Lexis", "follow_us": "Suivez-nous",
               "unsub": "Si tu ne veux pas recevoir cet e-mail tous les jours, tu peux le désactiver {link}.", "unsub_link": "ici", "exam_title": "🎯 Question Type Examen", "exam_cta": "Voir la Réponse sur Telegram"},
    "it": {"subject": "Lexis — Parola del Giorno: {word}", "meaning": "Significato", "examples": "Frasi di Esempio",
               "grammar": "📘 Nota Grammaticale", "tip": "💡 Consiglio", "open_app": "Apri Lexis", "follow_us": "Seguici",
               "unsub": "Se non vuoi ricevere questa email ogni giorno, puoi disattivarla {link}.", "unsub_link": "qui", "exam_title": "🎯 Domanda in Stile Esame", "exam_cta": "Vedi la Risposta su Telegram"},
    "de": {"subject": "Lexis — Wort des Tages: {word}", "meaning": "Bedeutung", "examples": "Beispielsätze",
               "grammar": "📘 Grammatikhinweis", "tip": "💡 Tipp", "open_app": "Lexis öffnen", "follow_us": "Folge uns",
               "unsub": "Wenn du diese E-Mail nicht jeden Tag erhalten möchtest, kannst du sie {link} abschalten.", "unsub_link": "hier", "exam_title": "🎯 Prüfungsstil-Frage", "exam_cta": "Antwort auf Telegram ansehen"},
    "pt": {"subject": "Lexis — Palavra do Dia: {word}", "meaning": "Significado", "examples": "Frases de Exemplo",
               "grammar": "📘 Nota Gramatical", "tip": "💡 Dica", "open_app": "Abrir Lexis", "follow_us": "Segue-nos",
               "unsub": "Se não quiseres receber este e-mail todos os dias, podes desativá-lo {link}.", "unsub_link": "aqui", "exam_title": "🎯 Pergunta Estilo Exame", "exam_cta": "Ver a Resposta no Telegram"},
    "nl": {"subject": "Lexis — Woord van de Dag: {word}", "meaning": "Betekenis", "examples": "Voorbeeldzinnen",
               "grammar": "📘 Grammaticanotitie", "tip": "💡 Tip", "open_app": "Lexis openen", "follow_us": "Volg ons",
               "unsub": "Wil je deze e-mail niet elke dag ontvangen? Je kunt hem {link} uitschakelen.", "unsub_link": "hier", "exam_title": "🎯 Vraag in Examenstijl", "exam_cta": "Bekijk het antwoord op Telegram"},
}

# code -> (kendi dilindeki adı, bayrak emoji) — languages tablosuyla aynı veriler.
_LANGUAGE_META: dict[str, tuple[str, str]] = {
    "tr": ("Türkçe", "🇹🇷"), "en": ("English", "🇬🇧"), "es": ("Español", "🇪🇸"),
    "ar": ("العربية", "🇸🇦"), "ja": ("日本語", "🇯🇵"), "ru": ("Русский", "🇷🇺"),
    "fr": ("Français", "🇫🇷"), "it": ("Italiano", "🇮🇹"), "de": ("Deutsch", "🇩🇪"),
    "pt": ("Português", "🇵🇹"), "nl": ("Nederlands", "🇳🇱"),
}

# landing/src/lib/config.ts::SOCIAL_LINKS ile aynı gerçek adresler (6 Eylül
# 2026, kullanıcı isteği: "mail içeriğinde ... sosyal medya linklerimiz de
# olsun, onların iconları olsun"). İkon dosyaları web/public/email-assets/
# altında (kendi çizdiğimiz basit, marka renginde rozet ikonlar — harici bir
# servise bağımlı olmadan, e-posta istemcilerinin güvenilir şekilde
# gösterebileceği PNG'ler). label evrensel özel isim olduğu için dile göre
# çevrilmiyor.
# NOT (14 Eylül 2026): Slack linki lexisappinfo workspace'inin DAVET linki —
# 14 Ekim 2026'da sona eriyor, o tarihte yeni bir davet linki alınıp
# güncellenmesi gerekiyor (bkz. landing/src/lib/config.ts'teki aynı not).
_SOCIAL_LINKS: list[tuple[str, str, str]] = [
    # (icon dosya adı, label, href) — landing Footer.tsx'teki SOCIAL_LINKS ile aynı sıra.
    ("telegram", "Telegram", "https://t.me/lexis_words"),
    ("slack", "Slack", "https://join.slack.com/t/lexisappinfo/shared_invite/zt-49wjqh3ec-4D2Xn5X04h9xDm7OQ_duVw"),
    ("youtube", "YouTube", "https://www.youtube.com/@lexiswordsapp"),
    ("instagram", "Instagram", "https://www.instagram.com/lexisappinfo/"),
    ("x", "X", "https://x.com/lexis_words"),
    ("linkedin", "LinkedIn", "https://www.linkedin.com/company/lexiswords/"),
    ("facebook", "Facebook", "https://www.facebook.com/profile.php?id=61594442907047"),
    ("tiktok", "TikTok", "https://www.tiktok.com/@lexiswordsapp"),
    ("whatsapp", "WhatsApp Kanalı", "https://whatsapp.com/channel/0029VbE0RHbKrWR55ZdnoE3n"),
    ("threads", "Threads", "https://www.threads.com/@lexisappinfo"),
    ("pinterest", "Pinterest", "https://www.pinterest.com/lexisappinfo/"),
]

# Günün kelimesi mailindeki YDS/YÖKDİL soru CTA'sı için -- _SOCIAL_LINKS'teki
# telegram girişiyle AYNI adres (13 Ekim 2026, kullanıcı isteği: soru CTA'sı
# telegram kanalına yönlensin).
_TELEGRAM_CHANNEL_URL = next(href for icon, _label, href in _SOCIAL_LINKS if icon == "telegram")


def send_daily_word_email(to_email: str, user_id: str, content: dict, exam_question: dict | None = None) -> None:
    """
    Günün kelimesi e-postası — kullanıcı isteği (6 Eylül 2026, çok dilli
    güncelleme): her gün üyelere kayıtlı e-postalarına, ÖĞRENDİKLERİ dilde
    kelime + anlam + 2 örnek cümle (+ ana dillerine çevirisi) ve o dile özgü
    dilbilgisi analizi içeren öğretici e-posta gönderilir. E-postanın tüm
    çevresel metni (başlık, etiketler, buton, abonelikten çıkma cümlesi)
    kullanıcının ANA DİLİNDE gösterilir (bkz. _DAILY_WORD_UI_STRINGS).

    content: daily_word_content tablosundan gelen bir satır (migration 020) —
    word, meaning_target, meaning_native, example_1_target, example_1_native,
    example_2_target, example_2_native, grammar_note_native, level,
    target_lang, native_lang anahtarlarını içerir. target_lang = kullanıcının
    öğrendiği dil, native_lang = ana dili. example_2_target/native boş
    string olabilir (send_daily_word_email.py'nin general_word_pool
    yedeğinden gelen içerikte tek örnek cümle olur — 6 Eylül 2026, "10
    dilin tümü" güncellemesi) — bu durumda ikinci örnek satırı basılmaz.
    content['note_kind'] == 'tip' ise grammar_note_native bir dilbilgisi
    analizi değil, genel bir çalışma ipucudur (general_word_pool'da
    dilbilgisi notu yok) — bu durumda "📘 Dilbilgisi Notu" yerine
    "💡 İpucu" başlığı kullanılır.

    Diğer e-postalarla aynı OTP_MODE/RESEND/SMTP altyapısını kullanır.
    Ayrıca girişsiz "tek tık" abonelikten çıkma linki içerir (bkz.
    app/core/tokens.py + notifications.py::unsubscribe) — profil
    ayarlarında henüz görsel bir toggle yok, bu link kullanıcının bu
    e-postaları kapatabileceği tek yol. Logo ve sosyal medya ikonları
    (bkz. _SOCIAL_LINKS) web/public/email-assets/ altından, FRONTEND_URL
    üzerinden mutlak URL ile gösterilir (6 Eylül 2026, kullanıcı isteği).
    """
    target_lang = content.get("target_lang", "en")
    native_lang = content.get("native_lang", "tr")
    ui = _DAILY_WORD_UI_STRINGS.get(native_lang, _DAILY_WORD_UI_STRINGS["en"])
    target_name, target_flag = _LANGUAGE_META.get(target_lang, (target_lang.upper(), "🌐"))
    native_name, native_flag = _LANGUAGE_META.get(native_lang, (native_lang.upper(), "🌐"))
    note_label = ui["tip"] if content.get("note_kind") == "tip" else ui["grammar"]

    if settings.OTP_MODE != "real":
        print(f"[DAILY-WORD-DEV] {to_email} → '{content['word']}' ({target_lang}→{native_lang})")
        log_notification("email", "daily_word", to_email, "skipped",
                          {"word": content["word"], "target_lang": target_lang, "native_lang": native_lang, "reason": "OTP_MODE=fixed"})
        return

    if not settings.RESEND_API_KEY and (not settings.SMTP_USER or not settings.SMTP_PASSWORD):
        print(f"[DAILY-WORD] Mail sağlayıcısı ayarlanmamış, gönderilemedi: {to_email} → {content['word']}")
        log_notification("email", "daily_word", to_email, "failed", {"word": content["word"], "reason": "no email provider configured"})
        return

    subject = ui["subject"].format(word=content["word"])
    unsub_token = make_action_token(user_id, "daily_word")
    unsub_url = (
        f"{settings.BACKEND_PUBLIC_URL}/api/v1/notifications/unsubscribe"
        f"?uid={user_id}&token={unsub_token}&cat=daily_word"
    )
    unsub_link_html = f'<a href="{unsub_url}" style="color:#94a3b8;">{ui["unsub_link"]}</a>'
    dir_attr = ' dir="rtl"' if native_lang == "ar" else ""

    example_2_html = ""
    if content.get("example_2_target"):
        example_2_html = f"""
      <p style="margin:0 0 2px; color:#0f172a; font-size:14px;">2. {content['example_2_target']}</p>
      <p style="margin:0 0 4px; color:#64748b; font-size:13px; font-style: italic;">— {content.get('example_2_native', '')}</p>"""


    exam_question_html = ""
    if exam_question:
        _opt_labels = ["A", "B", "C", "D"]
        _opts_html = "".join(
            f'<p style="margin:0 0 4px; color:#1e293b; font-size:13px;">'
            f'<strong>{_opt_labels[i] if i < len(_opt_labels) else i + 1}.</strong> {opt.get("text", "")}</p>'
            for i, opt in enumerate(exam_question.get("options") or [])
        )
        exam_question_html = f"""
      <div style="margin: 20px 0; padding: 14px 16px; background:#eef2ff; border-radius: 10px;">
        <p style="margin:0 0 8px; color:#312e81; font-size: 13px; font-weight:bold;">{ui.get('exam_title', '🎯')}</p>
        <p style="margin:0 0 10px; color:#1e293b; font-size:14px;">{exam_question.get('question_text', '')}</p>
        {_opts_html}
        <a href="{_TELEGRAM_CHANNEL_URL}" style="display:inline-block; margin-top: 10px; background:#4338ca; color:#fff; text-decoration:none; padding:8px 16px; border-radius:8px; font-size:13px; font-weight:bold;">
          {ui.get('exam_cta', 'Telegram')}
        </a>
      </div>"""

    social_icons_html = "".join(
        f'<a href="{href}" style="display:inline-block; margin:0 5px; text-decoration:none;" title="{label}">'
        f'<img src="{settings.FRONTEND_URL}/email-assets/{icon}.png" width="30" height="30" alt="{label}" '
        f'style="display:block; border-radius:50%;"></a>'
        for icon, label, href in _SOCIAL_LINKS
    )

    html_body = f"""
    <div{dir_attr} style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
      <div style="display:flex; align-items:center; gap:8px; margin-bottom: 4px;">
        <img src="{settings.FRONTEND_URL}/logo-icon.png" width="32" height="32" alt="Lexis" style="border-radius:8px; vertical-align:middle;">
        <h2 style="color:#0284c7; margin:0; display:inline-block; vertical-align:middle;">Lexis</h2>
      </div>
      <p style="color:#94a3b8; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin: 12px 0 4px;">
        {content.get('level') or f'{target_flag} {target_name}'}
      </p>
      <h1 style="font-size: 32px; color:#0f172a; margin: 0 0 4px;">{content['word']}</h1>

      <div style="margin: 16px 0; padding: 14px 16px; background:#f0f9ff; border-radius: 10px;">
        <p style="margin:0 0 4px; color:#334155; font-size: 14px;"><strong>{target_flag} {target_name} ({ui['meaning']}):</strong> {content['meaning_target']}</p>
        <p style="margin:0; color:#334155; font-size: 14px;"><strong>{native_flag} {native_name} ({ui['meaning']}):</strong> {content['meaning_native']}</p>
      </div>

      <h3 style="color:#0f172a; font-size: 15px; margin: 20px 0 8px;">{ui['examples']}</h3>
      <p style="margin:0 0 2px; color:#0f172a; font-size:14px;">1. {content['example_1_target']}</p>{('<p style="margin:0 0 12px; color:#64748b; font-size:13px; font-style: italic;">— ' + content['example_1_native'] + '</p>') if content.get('example_1_native') else ''}{example_2_html}

      <div style="margin: 20px 0; padding: 14px 16px; background:#fef9c3; border-radius: 10px;">
        <p style="margin:0 0 4px; color:#78350f; font-size: 13px; font-weight:bold;">{note_label}</p>
        <p style="margin:0; color:#78350f; font-size: 13px; line-height:1.5;">{content['grammar_note_native']}</p>
      </div>
      {exam_question_html}
      <a href="{settings.FRONTEND_URL}/dashboard" style="display:inline-block; margin-top: 8px; background:#0284c7; color:#fff; text-decoration:none; padding:10px 18px; border-radius:8px; font-size:14px; font-weight:bold;">
        {ui['open_app']}
      </a>

      <div style="margin-top: 28px; padding-top: 20px; border-top: 1px solid #f1f5f9; text-align:center;">
        <p style="color:#94a3b8; font-size: 11px; text-transform:uppercase; letter-spacing:1px; margin: 0 0 10px;">{ui['follow_us']}</p>
        <div>{social_icons_html}</div>
      </div>

      <p style="color:#94a3b8; font-size: 11px; margin-top: 20px;">
        {ui['unsub'].format(link=unsub_link_html)}
      </p>
    </div>
    """

    if settings.RESEND_API_KEY:
        try:
            _send_via_resend(to_email, subject, html_body)
            log_notification("email", "daily_word", to_email, "sent",
                              {"word": content["word"], "target_lang": target_lang, "native_lang": native_lang, "via": "resend"})
        except Exception as e:
            print(f"DAILY WORD EMAIL SEND ERROR via Resend ({to_email}): {e}")
            log_notification("email", "daily_word", to_email, "failed", {"word": content["word"], "error": str(e), "via": "resend"})
        return

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_USER}>"
    msg["To"] = to_email
    msg.attach(MIMEText(html_body, "html"))

    try:
        with _IPv4SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_USER, [to_email], msg.as_string())
        log_notification("email", "daily_word", to_email, "sent",
                          {"word": content["word"], "target_lang": target_lang, "native_lang": native_lang, "via": "smtp"})
    except Exception as e:
        print(f"DAILY WORD EMAIL SEND ERROR via SMTP ({to_email}): {e}")
        log_notification("email", "daily_word", to_email, "failed", {"word": content["word"], "error": str(e), "via": "smtp"})


def send_report_export_email(
    to_email: str,
    subject: str,
    intro_html: str,
    attachment_filename: str,
    attachment_bytes: bytes,
    attachment_content_type: str,
) -> bool:
    """
    İstatistik & Raporlama V2 öncelik #3, Faz 3 madde F — "rapor e-postayla
    gönder" (isteğe bağlı/on-demand): kullanıcı "Raporum" sayfasında ya da
    kurum admin'i "Kurum Raporu" sayfasında bir butonla, O AN oluşturduğu
    CSV/XLSX/PDF export'unu kendi (ya da kurum admin'inin kendi) e-postasına
    gönderir.

    BİLİNÇLİ KAPSAM SINIRI: bu PERİYODİK/otomatik bir dağıtım sistemi
    DEĞİL — sadece kullanıcının o an bastığı bir "e-posta ile gönder"
    butonunun karşılığı (report_export_service.py'nin V1 kapsamıyla
    tutarlı: export zaten sadece Türkçe render ediyor, bu da aynı V1
    sınırının bir parçası — otomatik/zamanlanmış e-posta dağıtımı, kişiye
    özel abonelik tercihi gibi ek karmaşıklık gerektirdiği için kapsam
    dışı bırakıldı).

    Diğer send_*_email fonksiyonlarından FARKLI olarak bool döner (route
    katmanı bunu senkron bir kullanıcı eylemi olarak 200/502'ye çeviriyor —
    arka plan job'u değil, kullanıcı butona basıp sonucu bekliyor).
    """
    if settings.OTP_MODE != "real":
        print(f"[REPORT-EMAIL-DEV] {to_email} → '{attachment_filename}' ({len(attachment_bytes)} bayt) — gönderilmedi (OTP_MODE=fixed)")
        log_notification("email", "report_export", to_email, "skipped", {"filename": attachment_filename, "reason": "OTP_MODE=fixed"})
        return True  # dev modunda gerçekten mail atılmasa da kullanıcıya "gönderildi" gibi davran

    if not settings.RESEND_API_KEY and (not settings.SMTP_USER or not settings.SMTP_PASSWORD):
        print(f"[REPORT-EMAIL] Mail sağlayıcısı ayarlanmamış, gönderilemedi: {to_email}")
        log_notification("email", "report_export", to_email, "failed", {"filename": attachment_filename, "reason": "no email provider configured"})
        return False

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
      <h2 style="color:#0284c7; margin-bottom: 4px;">Lexis</h2>
      {intro_html}
      <p style="color:#64748b; font-size: 13px; margin-top: 20px;">
        Raporun ekte ({attachment_filename}).
      </p>
    </div>
    """

    if settings.RESEND_API_KEY:
        try:
            _send_via_resend_with_attachment(
                to_email, subject, html_body, attachment_filename, attachment_bytes, attachment_content_type
            )
            log_notification("email", "report_export", to_email, "sent", {"filename": attachment_filename, "via": "resend"})
            return True
        except Exception as e:
            print(f"REPORT EXPORT EMAIL SEND ERROR via Resend ({to_email}): {e}")
            log_notification("email", "report_export", to_email, "failed", {"filename": attachment_filename, "error": str(e), "via": "resend"})
            return False

    msg = MIMEMultipart("mixed")
    msg["Subject"] = subject
    msg["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_USER}>"
    msg["To"] = to_email
    alt_part = MIMEMultipart("alternative")
    alt_part.attach(MIMEText(html_body, "html"))
    msg.attach(alt_part)

    content_type_clean = attachment_content_type.split(";")[0].strip()
    maintype, _, subtype = content_type_clean.partition("/")
    attachment_part = MIMEBase(maintype or "application", subtype or "octet-stream")
    attachment_part.set_payload(attachment_bytes)
    encoders.encode_base64(attachment_part)
    attachment_part.add_header("Content-Disposition", "attachment", filename=attachment_filename)
    msg.attach(attachment_part)

    try:
        with _IPv4SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=20) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_USER, [to_email], msg.as_string())
        log_notification("email", "report_export", to_email, "sent", {"filename": attachment_filename, "via": "smtp"})
        return True
    except Exception as e:
        print(f"REPORT EXPORT EMAIL SEND ERROR via SMTP ({to_email}): {e}")
        log_notification("email", "report_export", to_email, "failed", {"filename": attachment_filename, "error": str(e), "via": "smtp"})
        return False


def send_membership_digest_email(
    to_email: str,
    report_date: str,
    new_users: list[dict],
    deleted_users: list[dict],
) -> bool:
    """
    Gunluk uyelik bildirimi (kullanici istegi, 16 Eylul 2026) -- "yeni uye
    olan veya uyelikten cikanlari her gun bana bildiren bir sistem". Diger
    admin bildirimleriyle ayni OTP_MODE/RESEND altyapisini kullanir (bkz.
    send_schedule_reminder_email). Cagiran taraf: notify_membership_changes.py.

    new_users / deleted_users: her biri {"email": str, "display_name": str|None}
    iceren, zaten siralanmis bir liste -- bos liste "0 kisi" olarak gosterilir.
    """
    subject = f"Lexis Gunluk Uyelik Raporu - {report_date} ({len(new_users)} yeni, {len(deleted_users)} ayrilan)"

    def _list_html(users: list[dict], empty_text: str) -> str:
        if not users:
            return f'<p style="color:#94a3b8; font-size:13px; margin:4px 0 0;">{empty_text}</p>'
        rows = "".join(
            f'<li style="margin-bottom:4px;">{(u.get("display_name") or "(isim yok)")} '
            f'&mdash; <span style="color:#64748b;">{u.get("email") or "(e-posta yok)"}</span></li>'
            for u in users
        )
        return f'<ul style="margin:8px 0 0; padding-left:20px; font-size:14px; color:#0f172a;">{rows}</ul>'

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
      <h2 style="color:#0284c7; margin-bottom: 4px;">Lexis -- Gunluk Uyelik Raporu</h2>
      <p style="color:#64748b; font-size: 13px; margin-top:0;">{report_date} (son 24 saat, bot hesaplari haric)</p>

      <p style="color:#16a34a; font-weight:bold; font-size:15px; margin-bottom:0;">
        Yeni uye olanlar ({len(new_users)})
      </p>
      {_list_html(new_users, "Bugun yeni uye olan yok.")}

      <p style="color:#dc2626; font-weight:bold; font-size:15px; margin-top:20px; margin-bottom:0;">
        Hesabini silenler ({len(deleted_users)})
      </p>
      {_list_html(deleted_users, "Bugun hesabini silen olmadi.")}

      <p style="color:#94a3b8; font-size: 11px; margin-top: 24px;">
        Bu otomatik bir rapordur -- kapsami: yeni kayit (profiles) ve tam hesap silme
        (account_deletions). Premium abonelik iptalleri bu rapora dahil degildir.
      </p>
    </div>
    """

    if settings.OTP_MODE != "real":
        print(f"[MEMBERSHIP-DIGEST-DEV] {to_email} -> {report_date}: +{len(new_users)} yeni, -{len(deleted_users)} silinen")
        log_notification("email", "membership_digest", to_email, "skipped", {"reason": "OTP_MODE=fixed"})
        return True

    if not settings.RESEND_API_KEY and (not settings.SMTP_USER or not settings.SMTP_PASSWORD):
        print(f"[MEMBERSHIP-DIGEST] Mail saglayicisi ayarlanmamis, rapor gonderilemedi: {to_email}")
        log_notification("email", "membership_digest", to_email, "failed", {"reason": "no email provider configured"})
        return False

    if settings.RESEND_API_KEY:
        try:
            _send_via_resend(to_email, subject, html_body)
            log_notification("email", "membership_digest", to_email, "sent", {"new": len(new_users), "deleted": len(deleted_users), "via": "resend"})
            return True
        except Exception as e:
            print(f"MEMBERSHIP DIGEST EMAIL SEND ERROR via Resend ({to_email}): {e}")
            log_notification("email", "membership_digest", to_email, "failed", {"error": str(e), "via": "resend"})
            return False

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_USER}>"
    msg["To"] = to_email
    msg.attach(MIMEText(html_body, "html"))

    try:
        with _IPv4SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_USER, [to_email], msg.as_string())
        log_notification("email", "membership_digest", to_email, "sent", {"new": len(new_users), "deleted": len(deleted_users), "via": "smtp"})
        return True
    except Exception as e:
        print(f"MEMBERSHIP DIGEST EMAIL SEND ERROR via SMTP ({to_email}): {e}")
        log_notification("email", "membership_digest", to_email, "failed", {"error": str(e), "via": "smtp"})
        return False


def send_weekly_admin_report_email(to_email: str, report_date: str, stats: dict) -> bool:
    """
    Haftalik admin ozet raporu (kullanici istegi, 18 Eylul 2026; sadelestirme
    + gelir bolumu guncellemesi 13 Ekim 2026 -- bkz. weekly_admin_report.py
    dosya basi notu). Artik SADECE uyelik bilgisi (yeni uye + kaynak) ve
    gelir bilgisi (premium tahmini + admob durumu) iceriyor -- onceki
    surumdeki web/mobil kullanim, aktivasyon, bolum kullanimi, sinav
    yanlis/sik orani ve dil dagilimi bolumleri kaldirildi. Diger admin
    bildirimleriyle ayni OTP_MODE/RESEND/SMTP altyapisini kullanir (bkz.
    send_membership_digest_email). Cagiran taraf: weekly_admin_report.py.

    stats: weekly_admin_report.py::main() icinde hesaplanan sozluk -- bkz. o
    dosyadaki alan adlari icin dokumantasyon.
    """
    subject = f"Lexis Haftalik Rapor - {report_date} ({stats.get('new_users_total', 0)} yeni uye)"

    def _kv_rows(counts: dict, empty_text: str) -> str:
        if not counts:
            return f'<p style="color:#94a3b8; font-size:13px; margin:4px 0 0;">{empty_text}</p>'
        rows = "".join(
            f'<li style="margin-bottom:3px;">{k}: <strong>{v}</strong></li>'
            for k, v in sorted(counts.items(), key=lambda kv: kv[1], reverse=True)
        )
        return f'<ul style="margin:8px 0 0; padding-left:20px; font-size:14px; color:#0f172a;">{rows}</ul>'

    new_by_platform = stats.get("new_by_platform") or {}
    premium_by_plan = stats.get("premium_active_by_plan") or {}
    currency = stats.get("premium_currency", "TRY")

    mrr = stats.get("premium_mrr_estimate", 0)
    total_to_date = stats.get("premium_total_to_date_estimate", 0)
    this_week = stats.get("premium_this_week_estimate", 0)
    premium_section = f"""
      <p style="margin:4px 0;">Aktif abonelik (subscriptions tablosu): <strong>{sum(premium_by_plan.values())}</strong>,
      tahmini aylik gelir hizi (MRR): <strong>{mrr} {currency}</strong></p>
      {_kv_rows(premium_by_plan, 'Aktif abonelik yok.')}
      <p style="margin:10px 0 2px; color:#0f172a; font-size:13px;">Bu hafta olusan tahmini gelir: <strong>{this_week} {currency}</strong></p>
      <p style="margin:0; color:#0f172a; font-size:13px;">Bu zamana kadar toplam tahmini gelir: <strong>{total_to_date} {currency}</strong></p>
      <p style="color:#94a3b8; font-size:11px; margin:6px 0 0;">
        Bu rakamlar subscriptions tablosundaki kayitlara ve plan fiyatina gore hesaplanan TAHMINLERDIR --
        gercek tahsilat (App Store/Play Store komisyonu, iade/chargeback) bu tutarlara dahil degildir.
      </p>
    """

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px;">
      <h2 style="color:#0284c7; margin-bottom: 4px;">Lexis -- Haftalik Rapor</h2>
      <p style="color:#64748b; font-size: 13px; margin-top:0;">{stats.get('period_label', report_date)}</p>

      <p style="color:#0f172a; font-weight:bold; font-size:15px; margin-bottom:0;">
        Yeni uyeler ({stats.get('new_users_total', 0)})
      </p>
      {_kv_rows(new_by_platform, 'Bu hafta yeni uye olmadi.')}

      <p style="color:#0f172a; font-weight:bold; font-size:15px; margin-top:20px; margin-bottom:0;">
        Premium geliri
      </p>
      {premium_section}

      <p style="color:#0f172a; font-weight:bold; font-size:15px; margin-top:20px; margin-bottom:0;">
        Reklam geliri (AdMob)
      </p>
      <p style="color:#94a3b8; font-size:13px; margin:4px 0 0;">
        AdMob geliri sistemde henuz otomatik takip edilmiyor -- AdMob Reporting API entegrasyonu
        kurulana kadar AdMob panelinden manuel kontrol gerekiyor.
      </p>

      <p style="color:#94a3b8; font-size: 11px; margin-top: 24px;">
        Bu otomatik bir rapordur, {stats.get('period_label', report_date)} donemini kapsar.
      </p>
    </div>
    """

    if settings.OTP_MODE != "real":
        print(f"[WEEKLY-ADMIN-REPORT-DEV] {to_email} -> {report_date}: {stats.get('new_users_total', 0)} yeni uye")
        log_notification("email", "weekly_admin_report", to_email, "skipped", {"reason": "OTP_MODE=fixed"})
        return True

    if not settings.RESEND_API_KEY and (not settings.SMTP_USER or not settings.SMTP_PASSWORD):
        print(f"[WEEKLY-ADMIN-REPORT] Mail saglayicisi ayarlanmamis, rapor gonderilemedi: {to_email}")
        log_notification("email", "weekly_admin_report", to_email, "failed", {"reason": "no email provider configured"})
        return False

    if settings.RESEND_API_KEY:
        try:
            _send_via_resend(to_email, subject, html_body)
            log_notification("email", "weekly_admin_report", to_email, "sent", {"new_users": stats.get("new_users_total", 0), "via": "resend"})
            return True
        except Exception as e:
            print(f"WEEKLY ADMIN REPORT EMAIL SEND ERROR via Resend ({to_email}): {e}")
            log_notification("email", "weekly_admin_report", to_email, "failed", {"error": str(e), "via": "resend"})
            return False

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_USER}>"
    msg["To"] = to_email
    msg.attach(MIMEText(html_body, "html"))

    try:
        with _IPv4SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_USER, [to_email], msg.as_string())
        log_notification("email", "weekly_admin_report", to_email, "sent", {"new_users": stats.get("new_users_total", 0), "via": "smtp"})
        return True
    except Exception as e:
        print(f"WEEKLY ADMIN REPORT EMAIL SEND ERROR via SMTP ({to_email}): {e}")
        log_notification("email", "weekly_admin_report", to_email, "failed", {"error": str(e), "via": "smtp"})
        return False


def send_monthly_user_report_email(
    to_email: str,
    display_name: str | None,
    report_date: str,
    since_signup: dict,
    last_30_days: dict | None,
) -> bool:
    """
    Aylik kullanici gelisim raporu (kullanici istegi, 18 Eylul 2026) --
    "tum userlara her ay kendi istatistikleri, gelisim durumu, sistemdeki
    diger userlara gore sirlamasindaki yeri ile rapor gonderilecek". Ilk
    rapor (last_30_days=None, hesap 30 gunden yeni) sadece "kayittan
    bugune" bolumunu gosterir; sonraki aylarda hem "kayittan bugune" hem
    "son 30 gun" ayri ayri gosterilir. Diger admin bildirimleriyle ayni
    OTP_MODE/RESEND/SMTP altyapisini kullanir (bkz. send_membership_digest_email
    / send_weekly_admin_report_email). Cagiran taraf: monthly_user_report.py.

    since_signup: user_report_service.get_user_growth_report() ciktisi.
    last_30_days: user_report_service.get_user_report(period="month") ciktisi
    (None ise "ilk rapor" gorunumu).
    """
    name = display_name or "Lexis kullanicisi"
    subject = f"Lexis Aylik Gelisim Raporun - {report_date}"

    def _topic_list(topics: list[dict], label: str) -> str:
        if not topics:
            return ""
        items = "".join(
            f'<li>{t["topic_tag"]}: %{t["accuracy"]} ({t["attempts"]} deneme)</li>' for t in topics
        )
        return f'<p style="margin:6px 0 2px; font-size:13px; color:#64748b;">{label}</p><ul style="margin:0; padding-left:20px; font-size:13px;">{items}</ul>'

    percentile = since_signup.get("platform", {}).get("xp_percentile")
    percentile_text = (
        f"Platformdaki kullanicilarin %{percentile}'inden daha fazla XP kazandin."
        if percentile is not None
        else "Sirlamani gormek icin daha fazla aktif kullanici verisi gerekiyor."
    )

    since_block = f"""
      <p style="color:#0f172a; font-weight:bold; font-size:15px; margin-bottom:0;">Kayit tarihinden bugune</p>
      <ul style="margin:8px 0 0; padding-left:20px; font-size:14px; color:#0f172a;">
        <li>Toplam calisma suresi: <strong>{since_signup.get('study_minutes', 0)} dakika</strong></li>
        <li>Kelime hazinesi: <strong>{since_signup.get('vocabulary', {}).get('total_words', 0)}</strong> kelime,
          %{since_signup.get('vocabulary', {}).get('learned_pct', 0)} ogrenildi</li>
        <li>Guncel seri: <strong>{since_signup.get('streak_current', 0)} gun</strong></li>
        <li>Tamamlanan gorev: <strong>{since_signup.get('quests_completed_in_range', 0)}</strong>,
          kazanilan rozet: <strong>{since_signup.get('badges_earned_in_range', 0)}</strong></li>
        <li>Toplam XP: <strong>{since_signup.get('total_xp', 0)}</strong>, lig: <strong>{since_signup.get('league_current_tier') or '-'}</strong></li>
      </ul>
      {_topic_list(since_signup.get('exam', {}).get('weak_topics', []), 'En cok zorlandigin konular')}
      {_topic_list(since_signup.get('exam', {}).get('strong_topics', []), 'En guclu oldugun konular')}
      <p style="color:#16a34a; font-weight:bold; font-size:13px; margin-top:10px;">{percentile_text}</p>
    """

    last_month_block = ""
    if last_30_days:
        study = last_30_days.get("study", {})
        vocab = last_30_days.get("vocabulary", {})
        games = last_30_days.get("games", {})
        exam = last_30_days.get("exam", {})
        _chg = study.get('minutes_change_pct')
        if _chg is None:
            # Onceki ay 0 dakika ise yuzde tanimsiz -- "+None%" yerine "yeni".
            _chg_text = "onceki ay veri yok" if not study.get('minutes_current') else "yeni"
        else:
            _chg_text = f"{'+' if _chg >= 0 else ''}{_chg}% onceki aya gore"
        last_month_block = f"""
      <p style="color:#0f172a; font-weight:bold; font-size:15px; margin-top:20px; margin-bottom:0;">Son 30 gun</p>
      <ul style="margin:8px 0 0; padding-left:20px; font-size:14px; color:#0f172a;">
        <li>Calisma suresi: <strong>{study.get('minutes_current', 0)} dakika</strong>
          ({_chg_text})</li>
        <li>Yeni eklenen kelime: <strong>{vocab.get('new_words_current', 0)}</strong></li>
        <li>Oyun ortalama skoru: <strong>{games.get('avg_score_current', 0)}</strong></li>
        <li>Sinav/konu dogrulugu: <strong>{f"%{exam.get('accuracy_current')}" if exam.get('accuracy_current') is not None else 'veri yok'}</strong></li>
      </ul>
        """

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px;">
      <h2 style="color:#0284c7; margin-bottom: 4px;">Merhaba {name}, iste gelisim raporun!</h2>
      <p style="color:#64748b; font-size: 13px; margin-top:0;">{report_date}</p>
      {since_block}
      {last_month_block}
      <p style="color:#94a3b8; font-size: 11px; margin-top: 24px;">
        Bu otomatik, aylik bir rapordur. E-posta tercihlerini profil ayarlarindan degistirebilirsin.
      </p>
    </div>
    """

    if settings.OTP_MODE != "real":
        print(f"[MONTHLY-USER-REPORT-DEV] {to_email} -> {report_date}: xp_percentile={percentile}")
        log_notification("email", "monthly_user_report", to_email, "skipped", {"reason": "OTP_MODE=fixed"})
        return True

    if not settings.RESEND_API_KEY and (not settings.SMTP_USER or not settings.SMTP_PASSWORD):
        print(f"[MONTHLY-USER-REPORT] Mail saglayicisi ayarlanmamis, rapor gonderilemedi: {to_email}")
        log_notification("email", "monthly_user_report", to_email, "failed", {"reason": "no email provider configured"})
        return False

    if settings.RESEND_API_KEY:
        try:
            _send_via_resend(to_email, subject, html_body)
            log_notification("email", "monthly_user_report", to_email, "sent", {"via": "resend"})
            return True
        except Exception as e:
            print(f"MONTHLY USER REPORT EMAIL SEND ERROR via Resend ({to_email}): {e}")
            log_notification("email", "monthly_user_report", to_email, "failed", {"error": str(e), "via": "resend"})
            return False

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_USER}>"
    msg["To"] = to_email
    msg.attach(MIMEText(html_body, "html"))

    try:
        with _IPv4SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_USER, [to_email], msg.as_string())
        log_notification("email", "monthly_user_report", to_email, "sent", {"via": "smtp"})
        return True
    except Exception as e:
        print(f"MONTHLY USER REPORT EMAIL SEND ERROR via SMTP ({to_email}): {e}")
        log_notification("email", "monthly_user_report", to_email, "failed", {"error": str(e), "via": "smtp"})
        return False


def send_weekly_weak_categories_email(
    to_email: str,
    display_name: str | None,
    report_date: str,
    weak_word_types: list[dict],
    weak_difficulty_levels: list[dict],
) -> bool:
    """
    Madde 4b (24 Eylül 2026) — "haftalık AI zayıf kategori özeti e-postası".
    send_monthly_user_report_email ile AYNI OTP_MODE/RESEND/SMTP altyapısı
    ve HTML stili (bu dosyadaki tüm diğer rapor e-postalarıyla tutarlı).

    weak_word_types: app/services/weak_categories_service.py::get_weak_word_types
    çıktısı (kelime türü bazında ortalama ease_factor 2.5 altı olanlar).
    weak_difficulty_levels: aynı dosyadaki get_weak_difficulty_levels çıktısı
    (oyunlarda en çok yanlış yapılan zorluk seviyeleri).

    Çağıran taraf: weekly_weak_categories_email.py. Her iki liste de boşsa
    (kullanıcının o hafta hiç zayıf kategori verisi yoksa) bu fonksiyon
    ÇAĞRILMAZ — script tarafında filtreleniyor, boş bir e-posta
    gönderilmiyor (diğer soft-disable desenleriyle aynı mantık).
    """
    name = display_name or "Lexis kullanicisi"
    subject = f"Lexis Haftalik Zayif Kategori Ozetin - {report_date}"

    def _word_type_list() -> str:
        if not weak_word_types:
            return ""
        items = "".join(
            f'<li>{w["word_type"]}: ortalama kolaylik puani {w["avg_ease_factor"]} '
            f'({w["word_count"]} kelime)</li>'
            for w in weak_word_types
        )
        return f"""
      <p style="color:#0f172a; font-weight:bold; font-size:15px; margin-bottom:0;">En cok zorlandigin kelime turleri</p>
      <ul style="margin:8px 0 0; padding-left:20px; font-size:14px; color:#0f172a;">{items}</ul>
      <p style="color:#64748b; font-size:12px; margin-top:6px;">Bu kelime turlerini flashcard'larla tekrar etmeyi dene.</p>
        """

    def _difficulty_list() -> str:
        if not weak_difficulty_levels:
            return ""
        items = "".join(
            f'<li>{d["difficulty_level"]}: {d["wrong_count"]}/{d["total_count"]} yanlis '
            f'(dogruluk %{round(d["accuracy_ratio"] * 100)})</li>'
            for d in weak_difficulty_levels
        )
        return f"""
      <p style="color:#0f172a; font-weight:bold; font-size:15px; margin-top:18px; margin-bottom:0;">Oyunlarda en cok zorlandigin zorluk seviyeleri</p>
      <ul style="margin:8px 0 0; padding-left:20px; font-size:14px; color:#0f172a;">{items}</ul>
        """

    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px;">
      <h2 style="color:#0284c7; margin-bottom: 4px;">Merhaba {name}, haftalik zayif kategori ozetin hazir!</h2>
      <p style="color:#64748b; font-size: 13px; margin-top:0;">{report_date}</p>
      {_word_type_list()}
      {_difficulty_list()}
      <p style="color:#94a3b8; font-size: 11px; margin-top: 24px;">
        Bu otomatik, haftalik bir ozettir. E-posta tercihlerini profil ayarlarindan degistirebilirsin.
      </p>
    </div>
    """

    if settings.OTP_MODE != "real":
        print(f"[WEEKLY-WEAK-CATEGORIES-DEV] {to_email} -> {report_date}: "
              f"word_types={len(weak_word_types)}, difficulty={len(weak_difficulty_levels)}")
        log_notification("email", "weekly_weak_categories", to_email, "skipped", {"reason": "OTP_MODE=fixed"})
        return True

    if not settings.RESEND_API_KEY and (not settings.SMTP_USER or not settings.SMTP_PASSWORD):
        print(f"[WEEKLY-WEAK-CATEGORIES] Mail saglayicisi ayarlanmamis, rapor gonderilemedi: {to_email}")
        log_notification("email", "weekly_weak_categories", to_email, "failed", {"reason": "no email provider configured"})
        return False

    if settings.RESEND_API_KEY:
        try:
            _send_via_resend(to_email, subject, html_body)
            log_notification("email", "weekly_weak_categories", to_email, "sent", {"via": "resend"})
            return True
        except Exception as e:
            print(f"WEEKLY WEAK CATEGORIES EMAIL SEND ERROR via Resend ({to_email}): {e}")
            log_notification("email", "weekly_weak_categories", to_email, "failed", {"error": str(e), "via": "resend"})
            return False

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_USER}>"
    msg["To"] = to_email
    msg.attach(MIMEText(html_body, "html"))

    try:
        with _IPv4SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_USER, [to_email], msg.as_string())
        log_notification("email", "weekly_weak_categories", to_email, "sent", {"via": "smtp"})
        return True
    except Exception as e:
        print(f"WEEKLY WEAK CATEGORIES EMAIL SEND ERROR via SMTP ({to_email}): {e}")
        log_notification("email", "weekly_weak_categories", to_email, "failed", {"error": str(e), "via": "smtp"})
        return False
