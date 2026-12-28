"""News in Lexis: seed dosyaları yayınlanabilir durumda mı (13 dil × 3 seviye)."""

import json
from pathlib import Path

CATEGORIES = {"science", "space", "nature", "animals", "technology", "health", "sports", "culture", "history", "society", "world"}
LANGS = {"tr", "en", "ar", "ru", "de", "fr", "es", "it", "ja", "pt", "nl", "ko", "zh"}
FILES = sorted((Path(__file__).resolve().parents[1] / "app" / "data" / "news").glob("*.json"))


def test_news_seed_files_complete():
    assert FILES
    slugs = set()
    for path in FILES:
        item = json.loads(path.read_text(encoding="utf-8"))
        assert item["slug"] not in slugs
        slugs.add(item["slug"])
        assert item["category"] in CATEGORIES, path.name
        assert set(item["content"]) == LANGS, path.name
        for body in item["content"].values():
            assert body["title"]
            assert set(body["levels"]) == {"1", "2", "3"}
            for level in body["levels"].values():
                assert level["text"] and level["words"] and level["q"]
