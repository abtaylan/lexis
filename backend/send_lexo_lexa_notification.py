"""
backend/send_lexo_lexa_notification.py

2 Aralik 2026 -- kullanici istegi: "mobil de web de alert gonderelim,
'Sizleri Lexo ve Lexa'nin eglenceli hayatina davet ediyoruz' diyerek,
youtube sayfasina yonlendirelim." Lexo & Lexa animasyon dizisi YouTube'da
yayinlaniyor (bir Lexis Yapimi).

send_feature_image_scan_notification.py ile AYNI desen (TUM platformlara,
platform filtresi YOK). Fark: bildirime dokununca uygulama ici bir ekran
degil, YouTube kanali aciliyor -- `data.type == "external_link"` + `data.url`
(bkz. mobile/src/app/(app)/_layout.tsx notification response listener'i;
orada sadece https YouTube adreslerine izin veriliyor).

ONEMLI: `external_link` dokunma isleyicisi uygulamaya OTA/surum ile
yayinlanmadan bu script CALISTIRILMASIN -- eski surumlerde bildirim gider
ama dokununca sadece uygulama acilir, YouTube'a yonlendirme olmaz.

Tek seferlik elle (workflow_dispatch) tetiklenir, already_ran_today korumasi
YOK. Dil: kullanicinin istedigi Turkce metin (push_tokens'ta dil bilgisi yok).

Kullanim (manuel test):
  cd backend
  venv\\Scripts\\activate   (Linux/Mac: source venv/bin/activate)
  python send_lexo_lexa_notification.py
"""

from app.core.database import supabase_admin
from app.services.job_log import job_run
from app.services.push_service import send_push_batch

TITLE = "Lexo & Lexa"
BODY = "Sizleri Lexo ve Lexa'nın eğlenceli hayatına davet ediyoruz!"
YOUTUBE_URL = "https://www.youtube.com/@lexiswordsapp"


def main() -> dict:
    tokens_result = supabase_admin.table("push_tokens").select("token").execute().data or []
    tokens = [t["token"] for t in tokens_result]

    if not tokens:
        print("Kayitli push token yok, gonderilecek cihaz bulunamadi.")
        return {"sent_count": 0, "failed_count": 0, "title": TITLE}

    result = send_push_batch(
        tokens,
        TITLE,
        BODY,
        category="announcement_lexo_lexa",
        data={"type": "external_link", "url": YOUTUBE_URL},
    )
    print(
        f"Lexo & Lexa duyuru bildirimi gonderildi: '{TITLE}' -- "
        f"{result['sent']} basarili, {result['failed']} basarisiz ({len(tokens)} token)."
    )
    return {"sent_count": result["sent"], "failed_count": result["failed"], "title": TITLE}


if __name__ == "__main__":
    with job_run("send_lexo_lexa_notification") as run:
        res = main()
        run.detail = res
