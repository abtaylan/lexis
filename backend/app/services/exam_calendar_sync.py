"""ÖSYM sınav takvimini okuyup exam_calendar tablosunu günceller (haftalık cron).

Yalnız YDS, YÖKDİL, e-YDS, e-YÖKDİL ve e-TEP. Diğer sınavlar (JLPT, HSK, DELE...)
elle girilmiş sabit tarihlerdir. Satır SİLİNMEZ: eşleşen satırın tarihleri
güncellenir, takvimde yeni görünen oturum eklenir. Okunamayan sayfada hiçbir şey
değiştirilmez, hata verilir.
"""

import re
from datetime import UTC, datetime

import httpx
from bs4 import BeautifulSoup

from app.core.database import supabase_admin

SOURCE_URL = "https://www.osym.gov.tr/TR,8797/takvim.html"
DATE = r"(\d{2})\.(\d{2})\.(\d{4})"
# Oturum adı: "2027-YDS/1", "e-YDS 2027/3 İspanyolca", "e-YÖKDİL 2027/1 İngilizce-...", "e-TEP 2027/1"
SESSION = re.compile(
    r"(?:(?P<y1>20\d{2})-(?P<k1>YÖKDİL|YDS)/(?P<n1>\d{1,2})"
    r"|(?P<k2>e-YÖKDİL|e-YDS|e-TEP)\s+(?P<y2>20\d{2})/(?P<n2>\d{1,2}))(?P<rest>[^\n()*]*)"
)
CODES = {"YDS": "yds", "YÖKDİL": "yokdil", "e-YDS": "e-yds", "e-YÖKDİL": "e-yokdil", "e-TEP": "e-tep"}


def _iso(d: str, m: str, y: str) -> str:
    return f"{y}-{m}-{d}"


def parse_calendar(html: str) -> list[dict]:
    text = BeautifulSoup(html, "html.parser").get_text("\n")
    text = "\n".join(line.strip() for line in text.splitlines() if line.strip())
    found = list(SESSION.finditer(text))
    out: dict[str, dict] = {}
    for i, m in enumerate(found):
        block = text[m.end(): found[i + 1].start() if i + 1 < len(found) else m.end() + 600]
        exam = re.search(rf"Sınav Tarihi:?\s*{DATE}(?:\s+(\d{{2}}:\d{{2}}))?", block)
        if not exam:
            continue
        kind = m["k1"] or m["k2"]
        year, no = m["y1"] or m["y2"], m["n1"] or m["n2"]
        name = f"{year}-{kind}/{no}" if m["k1"] else f"{kind} {year}/{no}"
        rest = (m["rest"] or "").strip(" -–")
        if kind == "e-YÖKDİL" and rest:
            name = f"{name} {rest}"
        d, mo, y = exam.group(1), exam.group(2), exam.group(3)
        if y != year and not (int(y) == int(year) + 1 and mo == "01"):
            continue
        row = {
            "code": CODES[kind],
            "name": name,
            "exam_at": f"{_iso(d, mo, y)}T{exam.group(4) or '10:15'}:00+03:00",
        }
        apply = re.search(rf"(?<!Geç )Başvuru Tarihleri:?\s*{DATE}(?:\s+\d{{2}}:\d{{2}})?\s*[-–]?\s*{DATE}", block)
        if apply:
            row["apply_start"] = _iso(*apply.group(1, 2, 3))
            row["apply_end"] = _iso(*apply.group(4, 5, 6))
        for key, label in (("late_apply", "Geç Başvuru"), ("result_date", "Sonuç")):
            found_date = re.search(rf"{label}[^\d\n:]*:?\s*{DATE}", block)
            if found_date:
                row[key] = _iso(*found_date.group(1, 2, 3))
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


def plan_changes(parsed: list[dict], existing: list[dict]) -> tuple[list[tuple[str, dict]], list[dict]]:
    updates, inserts = [], []
    for row in parsed:
        old = _match(row, existing)
        if old is None:
            inserts.append(row)
            continue
        diff = {k: v for k, v in row.items() if k not in ("name", "code") and not _same(old, k, v)}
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
