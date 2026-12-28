from app.services.exam_calendar_sync import parse_calendar, plan_changes

PAGE = """
<div><h3>e-YÖKDİL</h3><p>(e-YÖKDİL 2027/1 İngilizce-Sosyal Bilimler) ******</p>
<p>Sınav Tarihi:</p><p>29.05.2027 13:45</p><p>Başvuru Tarihleri:</p><p>04.05.2027 14:00</p><p>12.05.2027 23:59</p>
<p>Sonuç Tarihi:</p><p>29.05.2027</p></div>
<div><h3>YDS</h3><p>2027-YDS/1</p><p>Sınav Tarihi:</p><p>04.04.2027 10:15</p>
<p>Başvuru Tarihleri:</p><p>03.02.2027</p><p>11.02.2027</p><p>Geç Başvuru Tarihi:</p><p>18.02.2027</p></div>
"""


def test_parse_calendar_reads_sessions():
    rows = {r["name"]: r for r in parse_calendar(PAGE)}
    assert rows["e-YÖKDİL 2027/1 İngilizce-Sosyal Bilimler"]["exam_at"] == "2027-05-29T13:45:00+03:00"
    yds = rows["2027-YDS/1"]
    assert (yds["apply_start"], yds["apply_end"], yds["late_apply"]) == ("2027-02-03", "2027-02-11", "2027-02-18")


def test_plan_changes_updates_only_differences_and_never_deletes():
    existing = [{"id": "1", "code": "yds", "name": "2027-YDS/1", "exam_at": "2027-03-28T07:15:00+00:00",
                 "apply_start": "2027-02-03", "apply_end": "2027-02-11", "late_apply": "2027-02-18", "result_date": "2027-04-21"}]
    updates, inserts = plan_changes(parse_calendar(PAGE), existing)
    assert updates == [("1", {"exam_at": "2027-04-04T10:15:00+03:00"})]
    assert [r["code"] for r in inserts] == ["e-yokdil"]


def test_unknown_page_parses_to_nothing():
    assert parse_calendar("<html><body>Bakım çalışması</body></html>") == []
