from datetime import date

from app.services.exam_calendar_sync import SOURCE_URL, parse_calendar, plan_changes


def _row(year, name, exam, apply="-", late="-", result="-"):
    cells = [("Başvuru Tarihi", apply), ("Geç Başvuru Tarihi", late), ("Sınav Tarihi", exam), ("Sonuç Tarihi", result)]
    tds = "".join(f'<td data-label="{label}"><div>{value}</div></td>' for label, value in cells)
    return (
        f'<tr class="st-takvim-list-row" data-yil="{year}" data-liste-tur="sinav">'
        f'<td data-label="Sınav Adı"><div class="st-takvim-list-sinav-adi">{name}</div></td>{tds}</tr>'
    )


PAGE = "<table>" + "".join([
    _row(2026, "2026-YDS/1", "05.04.2026"),
    _row(2027, "e-YÖKDİL 2027/1 İngilizce-Sosyal Bilimler", "29.05.2027", "04.05.2027<br>12.05.2027", "-", "29.05.2027"),
    _row(2027, "2027-YDS/1", "04.04.2027", "03.02.2027<br>11.02.2027", "18.02.2027 10:00<br>18.02.2027 23:59", "21.04.2027"),
    _row(2027, "e-YDS 2027/12 İngilizce", "18.12.2027 13:45"),
]) + "</table>"
TODAY = date(2026, 12, 28)


def test_parse_calendar_reads_future_sessions():
    rows = {r["name"]: r for r in parse_calendar(PAGE, TODAY)}
    assert set(rows) == {"e-YÖKDİL 2027/1 İngilizce-Sosyal Bilimler", "2027-YDS/1", "e-YDS 2027/12"}
    yds = rows["2027-YDS/1"]
    assert (yds["apply_start"], yds["apply_end"], yds["late_apply"], yds["result_date"]) == (
        "2027-02-03", "2027-02-11", "2027-02-18", "2027-04-21")
    assert rows["e-YDS 2027/12"]["exam_at"] == "2027-12-18T13:45:00+03:00"


def test_plan_changes_keeps_stored_time_when_page_has_none():
    stored = {"id": "1", "code": "yds", "name": "2027-YDS/1", "exam_at": "2027-04-04T07:00:00+00:00",
              "apply_start": "2027-02-03", "apply_end": "2027-02-11", "late_apply": "2027-02-18",
              "result_date": "2027-04-21", "source_url": SOURCE_URL}
    updates, inserts = plan_changes(parse_calendar(PAGE, TODAY), [stored])
    assert updates == []
    assert [r["code"] for r in inserts] == ["e-yokdil", "e-yds"]
    assert all("has_time" not in r for r in inserts)

    updates, _ = plan_changes(parse_calendar(PAGE, TODAY), [{**stored, "exam_at": "2027-03-28T07:00:00+00:00"}])
    assert updates == [("1", {"exam_at": "2027-04-04T10:00:00+03:00"})]


def test_unknown_page_parses_to_nothing():
    assert parse_calendar("<html><body>Bakım çalışması</body></html>", TODAY) == []
