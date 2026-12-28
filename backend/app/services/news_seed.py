"""News in Lexis haberlerini app/data/news/*.json dosyalarından yükler.

Yalnızca veritabanında olmayan slug'lar eklenir ve doğrudan YAYINDA girer (onay beklemez; admin geri çekebilir).
Var olan habere dokunmaz. Yeni haber eklemek = klasöre yeni bir json dosyası koymak.
"""

import json
from pathlib import Path

from app.core.database import supabase_admin

DATA_DIR = Path(__file__).resolve().parent.parent / "data" / "news"
FIELDS = ("slug", "publish_date", "category", "title_tr", "sources", "content")


def seed_news() -> None:
    try:
        have = {r["slug"] for r in supabase_admin.table("news_articles").select("slug").execute().data or []}
        for path in sorted(DATA_DIR.glob("*.json")):
            item = json.loads(path.read_text(encoding="utf-8"))
            if item["slug"] in have:
                continue
            supabase_admin.table("news_articles").insert({k: item[k] for k in FIELDS} | {"status": "published"}).execute()
    except Exception as exc:  # tablo yoksa / bağlantı hatası: API yine açılsın
        print(f"news seed atlandi: {exc}")
