#!/usr/bin/env python3
"""kitap/season-NN.<dil>.json (tr disindaki diller, Hikaye 1) -> cartoon_book_chapter_translations.
Yayin durumuna (is_published) dokunmaz; yeni satir yayinsiz baslar. Metin degismediyse yazmaz,
degistiyse eski sesi bosaltir (kitap_ses.py --dil yeniden uretir).
Gerekli: SUPABASE_URL, SUPABASE_SERVICE_KEY."""
import json
from kitap_ses import DILLER, HERE, T_TABLE, api

for f in sorted((HERE / "kitap").glob("season-*.json")):
    parts = f.name.split(".")
    if len(parts) != 3 or parts[1] not in DILLER:
        continue
    dil = parts[1]
    chs = json.loads(f.read_text(encoding="utf-8"))["chapters"]
    season = chs[0]["season"]
    books = api("GET", f"/rest/v1/cartoon_books?series=eq.lexo-lexa&season=eq.{season}&select=id")
    if not books:
        raise SystemExit(f"Sezon {season}: kitap satiri yok")
    rows = {r["episode"]: r for r in api("GET", f"/rest/v1/cartoon_book_chapters?book_id=eq.{books[0]['id']}"
                                                "&select=id,episode,paragraphs")}
    n = 0
    for c in chs:
        r = rows[c["episode"]]
        if [len(p) for p in r["paragraphs"]] != [len(p) for p in c["paragraphs"]]:
            raise SystemExit(f"{dil} S{season}E{c['episode']}: cumleler canlidaki EN metniyle hizali degil")
        yeni = {k: c[k] for k in ("title", "paragraphs", "words", "quiz")}
        eski = api("GET", f"{T_TABLE}?chapter_id=eq.{r['id']}&lang=eq.{dil}&select=title,paragraphs,words,quiz")
        if eski and eski[0] == yeni:
            continue
        if eski and (eski[0]["title"], eski[0]["paragraphs"]) != (c["title"], c["paragraphs"]):
            yeni.update(audio_path=None, audio_duration_ms=None, timeline=None)
        api("POST", f"{T_TABLE}?on_conflict=chapter_id,lang", dict(yeni, chapter_id=r["id"], lang=dil),
            {"Prefer": "resolution=merge-duplicates"})
        n += 1
    print(f"{dil} sezon {season}: {n} bolum yazildi", flush=True)
