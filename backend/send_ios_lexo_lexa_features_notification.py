"""
backend/send_ios_lexo_lexa_features_notification.py

7 Aralik 2026 -- kullanici istegi: iOS'ta 1.0.10 yayina girince Lexo & Lexa
bolumundeki yenilikleri anlatan genel bir "yenilikler" bildirimi (baslik genel
icerik, govde alt ozellikler). SADECE iOS token'larina gider (Android 1.0.10
Google onayi bekliyor). push_tokens'ta surum bilgisi yok; iOS'taki tum cihazlara gider.

Tek seferlik, elle (workflow_dispatch) tetiklenir, already_ran_today korumasi YOK.
"""

from app.core.database import supabase_admin
from app.services.job_log import job_run
from app.services.push_service import send_push_batch

TITLE = "Lexo & Lexa dünyası Lexis'te 🌍"
BODY = (
    "Çizgi film bölümleri, sesli Dijital Kitap, kelime oyunları, rozetler, "
    "yeni hikâyeler ve Sticker & Hobi Atölyesi seni bekliyor. Keşfetmeye başla!"
)


def main() -> dict:
    tokens_result = (
        supabase_admin.table("push_tokens").select("token").eq("platform", "ios").execute()
    ).data or []
    tokens = [t["token"] for t in tokens_result]

    if not tokens:
        print("Kayitli iOS push token yok, gonderilecek cihaz bulunamadi.")
        return {"sent_count": 0, "failed_count": 0, "title": TITLE}

    result = send_push_batch(tokens, TITLE, BODY, category="announcement_ios_lexo_lexa_features")
    print(
        f"iOS Lexo & Lexa yenilikler bildirimi gonderildi: '{TITLE}' -- "
        f"{result['sent']} basarili, {result['failed']} basarisiz ({len(tokens)} token)."
    )
    return {"sent_count": result["sent"], "failed_count": result["failed"], "title": TITLE}


if __name__ == "__main__":
    with job_run("send_ios_lexo_lexa_features_notification") as run:
        res = main()
        run.detail = res
