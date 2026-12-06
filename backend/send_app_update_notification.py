"""
backend/send_app_update_notification.py

6 Aralik 2026 -- kullanici istegi: mobil uygulamanin 1.0.9 ve eski surumlerini
kullananlara "yeni surum var, magazadan guncelleyin" bildirimi. push_tokens'ta
uygulama surumu bilgisi OLMADIGI icin hedefleme yapilamiyor; kullanici bilincli
olarak TUM kayitli cihazlara (iOS + Android, platform filtresi YOK) gonderilmesini
secti (guncel surumdekiler de alir).

Eski surumler (1.0.9 ve oncesi) yeni dokunma tipi (data.type) bilmedigi icin
bildirimde yonlendirme yok; sadece metin. Dil: Turkce (push_tokens'ta dil bilgisi
yok, onceki duyurularla ayni).

Tek seferlik elle (workflow_dispatch) tetiklenir, already_ran_today korumasi YOK.
ONEMLI: 1.0.10 Android ve iOS magazalarinda herkese yayinda olmadan CALISTIRMA.

Kullanim (manuel test):
  cd backend
  venv\\Scripts\\activate   (Linux/Mac: source venv/bin/activate)
  python send_app_update_notification.py
"""

from app.core.database import supabase_admin
from app.services.job_log import job_run
from app.services.push_service import send_push_batch

TITLE = "Lexis'in yeni sürümü yayında 🎉"
BODY = (
    "Lexo & Lexa, yeni oyunlar, Dijital Kitap ve daha fazlası için uygulamayı "
    "App Store / Google Play'den güncelleyin."
)


def main() -> dict:
    tokens_result = supabase_admin.table("push_tokens").select("token").execute().data or []
    tokens = [t["token"] for t in tokens_result]

    if not tokens:
        print("Kayitli push token yok, gonderilecek cihaz bulunamadi.")
        return {"sent_count": 0, "failed_count": 0, "title": TITLE}

    result = send_push_batch(tokens, TITLE, BODY, category="announcement_app_update_1_0_10")
    print(
        f"Guncelleme bildirimi gonderildi: '{TITLE}' -- "
        f"{result['sent']} basarili, {result['failed']} basarisiz ({len(tokens)} token)."
    )
    return {"sent_count": result["sent"], "failed_count": result["failed"], "title": TITLE}


if __name__ == "__main__":
    with job_run("send_app_update_notification") as run:
        res = main()
        run.detail = res
