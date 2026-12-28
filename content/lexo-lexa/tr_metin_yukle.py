#!/usr/bin/env python3
"""kitap/season-NN.tr.json (Hikaye 1 Turkce metni) -> Supabase. Yalniz *_tr alanlarini yazar.
Metin degismediyse dokunmaz; degistiyse o bolumun eski TR sesini bosaltir (kitap_ses.py yeniden uretir).
Gerekli: SUPABASE_URL, SUPABASE_SERVICE_KEY."""
import json
from kitap_ses import HERE, api

for f in sorted((HERE / "kitap").glob("season-??.tr.json")):
    chs = json.loads(f.read_text(encoding="utf-8"))["chapters"]
    season = chs[0]["season"]
    books = api("GET", f"/rest/v1/cartoon_books?series=eq.lexo-lexa&season=eq.{season}&select=id")
    if not books:
        raise SystemExit(f"Sezon {season}: kitap satiri yok")
    bid = books[0]["id"]
    api("PATCH", f"/rest/v1/cartoon_books?id=eq.{bid}", {"title_tr": f"Sezon {season}"})
    rows = {r["episode"]: r for r in api("GET", f"/rest/v1/cartoon_book_chapters?book_id=eq.{bid}"
                                                "&select=id,episode,paragraphs,paragraphs_tr,title_tr,words_tr,quiz_tr")}
    n = 0
    for c in chs:
        r = rows[c["episode"]]
        if [len(p) for p in r["paragraphs"]] != [len(p) for p in c["paragraphs"]]:
            raise SystemExit(f"S{season}E{c['episode']}: TR cumleleri canlidaki EN metniyle hizali degil")
        yeni = {"title_tr": c["title"], "paragraphs_tr": c["paragraphs"], "words_tr": c["words"], "quiz_tr": c["quiz"]}
        if all(r[k] == v for k, v in yeni.items()):
            continue
        if r["paragraphs_tr"] != c["paragraphs"] or r["title_tr"] != c["title"]:
            yeni.update(audio_path_tr=None, audio_duration_ms_tr=None, timeline_tr=None)
        api("PATCH", f"/rest/v1/cartoon_book_chapters?id=eq.{r['id']}", yeni)
        n += 1
    print(f"Sezon {season}: {n} bolumun TR metni yazildi", flush=True)
