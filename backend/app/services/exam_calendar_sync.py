"""ÖSYM sınav takvimini okuyup exam_calendar tablosunu günceller (haftalık cron).

Yalnız YDS, YÖKDİL, e-YDS, e-YÖKDİL ve e-TEP. Diğer sınavlar (JLPT, HSK, DELE...)
elle girilmiş sabit tarihlerdir. Satır SİLİNMEZ: eşleşen satırın tarihleri
güncellenir, takvimde yeni görünen oturum eklenir. Okunamayan sayfada hiçbir şey
değiştirilmez, hata verilir.
"""

import re
from datetime import UTC, date, datetime
from zoneinfo import ZoneInfo

import httpx
from bs4 import BeautifulSoup

from app.core.database import supabase_admin

SOURCE_URL = "https://www.osym.gov.tr/Sayfa/SinavTakvimi"
DATE = r"(\d{2})\.(\d{2})\.(\d{4})"
# Oturum adı: "2027-YDS/1", "e-YDS 2027/3 İspanyolca", "e-YÖKDİL 2027/1 İngilizce-...", "e-TEP 2027/1"
SESSION = re.compile(
    r"(?:(?P<y1>20\d{2})-(?P<k1>YÖKDİL|YDS)/(?P<n1>\d{1,2})"
    r"|(?P<k2>e-YÖKDİL|e-YDS|e-TEP)\s+(?P<y2>20\d{2})/(?P<n2>\d{1,2}))(?P<rest>[^\n()*]*)"
)
ISTANBUL = ZoneInfo("Europe/Istanbul")
DEFAULT_TIME = "10:15"  # takvimde saat yazmıyorsa yeni satır için
CODES = {"YDS": "yds", "YÖKDİL": "yokdil", "e-YDS": "e-yds", "e-YÖKDİL": "e-yokdil", "e-TEP": "e-tep"}


def _dates(cell) -> list[tuple[str, str]]:
    """Hücredeki tarihler: [(YYYY-MM-DD, "SS:DD" ya da "")]."""
    if cell is None:
        return []
    return [(f"{y}-{m}-{d}", hm) for d, m, y, hm in re.findall(DATE + r"(?:\s+(\d{2}:\d{2}))?", cell.get_text(" "))]


def parse_calendar(html: str, today: date | None = None) -> list[dict]:
    """Liste görünümündeki satırları okur; geçmiş oturumlar alınmaz."""
    today = today or datetime.now(ISTANBUL).date()
    soup = BeautifulSoup(html, "html.parser")
    out: dict[str, dict] = {}
    for tr in soup.select('tr.st-takvim-list-row[data-liste-tur="sinav"]'):
        title = tr.select_one(".st-takvim-list-sinav-adi")
        m = SESSION.search(" ".join(title.get_text(" ").split())) if title else None
        if not m:
            continue
        cells = {td.get("data-label"): td for td in tr.find_all("td")}
        exam = _dates(cells.get("Sınav Tarihi"))
        if not exam or date.fromisoformat(exam[0][0]) < today:
            continue
        day, clock = exam[0]
        kind = m["k1"] or m["k2"]
        year, no = m["y1"] or m["y2"], m["n1"] or m["n2"]
        name = f"{year}-{kind}/{no}" if m["k1"] else f"{kind} {year}/{no}"
        rest = (m["rest"] or "").strip(" -–")
        if kind == "e-YÖKDİL" and rest:
            name = f"{name} {rest}"
        row = {"code": CODES[kind], "name": name, "exam_at": f"{day}T{clock or DEFAULT_TIME}:00+03:00", "has_time": bool(clock)}
        apply = _dates(cells.get("Başvuru Tarihi"))
        if len(apply) >= 2:
            row["apply_start"], row["apply_end"] = apply[0][0], apply[-1][0]
        for key, label in (("late_apply", "Geç Başvuru Tarihi"), ("result_date", "Sonuç Tarihi")):
            found = _dates(cells.get(label))
            if found:
                row[key] = found[0][0]
        out.setdefault(name, row)
    return list(out.values())


def _match(row: dict, existing: list[dict]) -> dict | None:
    for e in existing:
        if e["name"] == row["name"]:
            return e
    if row["code"] == "e-tep":  # eski satır adları ay ile: "e-TEP 2027 (Ocak)"
        for e in existing:
            if e["code"] == "e-tep" and e["exam_at"][:7] == row["exam_at"][:7]:
                return e
    if row["code"] == "e-yokdil":  # "e-YÖKDİL 2027/1 ..." önekine göre
        prefix = " ".join(row["name"].split()[:2])
        for e in existing:
            if e["name"] == prefix or e["name"].startswith(prefix + " "):
                return e
    return None


def _same(old: dict, key: str, value: str) -> bool:
    current = old.get(key)
    if key == "exam_at" and current:
        return datetime.fromisoformat(current) == datetime.fromisoformat(value)
    return current == value


def _keep_time(row: dict, old: dict) -> dict:
    """Takvim saat vermiyorsa kayıtlı saat korunur; yalnız gün değişirse tarih kayar."""
    values = {k: v for k, v in row.items() if k not in ("name", "code", "has_time")}
    if not row.get("has_time") and old.get("exam_at"):
        clock = datetime.fromisoformat(old["exam_at"]).astimezone(ISTANBUL).strftime("%H:%M")
        values["exam_at"] = f"{row['exam_at'][:10]}T{clock}:00+03:00"
    return values


def plan_changes(parsed: list[dict], existing: list[dict]) -> tuple[list[tuple[str, dict]], list[dict]]:
    updates, inserts = [], []
    for row in parsed:
        old = _match(row, existing)
        if old is None:
            inserts.append({k: v for k, v in row.items() if k != "has_time"})
            continue
        values = {**_keep_time(row, old), "source_url": SOURCE_URL}
        diff = {k: v for k, v in values.items() if not _same(old, k, v)}
        if diff:
            updates.append((old["id"], diff))
    return updates, inserts


def sync_exam_calendar() -> dict:
    res = httpx.get(SOURCE_URL, timeout=40, follow_redirects=True, headers={"User-Agent": "Mozilla/5.0 (Lexis sinav takvimi)"})
    res.raise_for_status()
    parsed = parse_calendar(res.text)
    if not parsed:
        raise RuntimeError("ÖSYM sayfasında tanınan sınav bulunamadı; sayfa yapısı değişmiş olabilir.")
    existing = supabase_admin.table("exam_calendar").select("*").limit(1000).execute().data or []
    updates, inserts = plan_changes(parsed, existing)
    now = datetime.now(UTC).isoformat()
    for row_id, diff in updates:
        supabase_admin.table("exam_calendar").update({**diff, "fetched_at": now, "verified": True}).eq("id", row_id).execute()
        if "exam_at" in diff:  # tarih değiştiyse kişisel ve sınıf planları da kayar
            for table in ("user_exam_plans", "teach_study_plans"):
                supabase_admin.table(table).update({"exam_at": diff["exam_at"]}).eq("exam_calendar_id", row_id).execute()
    for row in inserts:
        year = row["exam_at"][:4]
        supabase_admin.table("exam_calendar").insert({
            **row, "language": None, "time_approx": True,
            "source_name": f"ÖSYM {year} Sınav Takvimi", "source_url": SOURCE_URL,
        }).execute()
    return {"parsed": len(parsed), "updated": len(updates), "added": len(inserts)}
