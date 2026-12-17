"""52 canlı sınavı topluca açar ve soruları yükler (kullanıcıya görünmez: anket zamanı gelince otomatik yayınlanır).

Kullanım (backend/ klasöründen, .env ile):
    python scripts/live/go_live_all.py            # kuru çalıştırma: yalnız denetim + neyin yapılacağı
    python scripts/live/go_live_all.py --yaz      # schedule-year (7 dil, 2027) + 52 sınavın sorularını yükler
Tekrar çalıştırmak güvenlidir: açık sınavlar atlanır, sorusu yüklü sınavlar yazılmaz.
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts" / "live"))
import upload_live  # noqa: E402

YEAR = 2027


def main(write: bool) -> int:
    files = sorted((ROOT / "app" / "data" / "live_exams").glob(f"*-{YEAR}-*.json"))
    print(f"{len(files)} dosya")
    if write:
        from app.api.routes.live_exams import LANG_EXAMS, YearBody, schedule_year
        for lang in LANG_EXAMS:
            print("schedule-year", lang, schedule_year(YearBody(year=YEAR, lang=lang), admin=None))
    bad = 0
    for f in files:
        bad += upload_live.main(str(f), write) != 0
    print("Sorunlu/atlanan:", bad)
    return 0


if __name__ == "__main__":
    sys.exit(main("--yaz" in sys.argv))
