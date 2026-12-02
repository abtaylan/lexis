"""
backend/send_app_review_notification.py

2 Aralik 2026 -- kullanici istegi: kullanicilardan uygulamaya yorum ve puan
vermelerini istemek (App Store / Google Play gorunurlugu). TUM kayitli push
token'lara (iOS + Android, platform filtresi YOK) tek seferlik bildirim.

Bildirime dokununca `data.type == "store_review"` -- mobil uygulama platformun
magaza "yorum yaz" sayfasini aciyor (bkz. mobile/src/app/(app)/_layout.tsx ve
components/ReviewPromptModal.tsx `openStoreReview`).

ONEMLI: `store_review` dokunma isleyicisi uygulamaya OTA/surum ile ulasmadan
bu script CALISTIRILMASIN -- eski surumlerde bildirim gider ama dokununca
sadece uygulama acilir.

Tek seferlik elle (workflow_dispatch) tetiklenir, already_ran_today korumasi YOK.

Kullanim (manuel test):
  cd backend
  venv\\Scripts\\activate   (Linux/Mac: source venv/bin/activate)
  python send_app_review_notification.py
"""

from app.core.database import supabase_admin
from app.services.job_log import job_run
from app.services.push_service import send_push_batch

TITLE = "Lexis'i beğendiniz mi? ⭐"
BODY = (
    "Mağazada kısa bir yorum ve puan bırakarak bize destek olabilirsiniz. "
    "Her yorum, Lexis'in daha fazla kişiye ulaşmasını sağlıyor — teşekkürler!"
)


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
        category="announcement_app_review",
        data={"type": "store_review"},
    )
    print(
        f"Puan/yorum bildirimi gonderildi: '{TITLE}' -- "
        f"{result['sent']} basarili, {result['failed']} basarisiz ({len(tokens)} token)."
    )
    return {"sent_count": result["sent"], "failed_count": result["failed"], "title": TITLE}


if __name__ == "__main__":
    with job_run("send_app_review_notification") as run:
        res = main()
        run.detail = res
