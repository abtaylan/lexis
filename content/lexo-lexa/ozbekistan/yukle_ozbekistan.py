#!/usr/bin/env python3
"""Ozbekistan (Hikaye 5) EN+TR iceriklerini ve seslerini Supabase'e yukler.
Tablo: cartoon_books / cartoon_book_chapters (migration 138: *_tr kolonlari), ses: book-audio bucket.

Kullanim (PowerShell, bu klasorde):
  $env:SUPABASE_URL = "https://mrxeuxscyztpiuagsumh.supabase.co"
  $env:SUPABASE_SERVICE_KEY = "<service_role anahtari>"
  python yukle_ozbekistan.py                      # S37-S45, KAPALI (is_published=false)
  python yukle_ozbekistan.py --sezon 37           # yalniz bu sezon(lar)
  python yukle_ozbekistan.py --yayinla            # yuklerken yayina da ac
  python yukle_ozbekistan.py --ses-yok            # mp3 yukleme, yalniz metin/kelime/quiz

Tekrar calistirilabilir (upsert). --yayinla verilmezse is_published'a dokunulmaz (yeni satirlar kapali baslar, yayindakiler kapanmaz). Once `python build_tr.py 37 ... 45` ve ses uretimi (ses_uret_ozbekistan.py) yapilmis olmali;
ses dosyasi olmayan dil icin ilgili ses alanlari bos kalir (metin yine yuklenir).
"""
import argparse, json, os, sys, urllib.error, urllib.request
from pathlib import Path

HERE = Path(__file__).parent
URL = os.environ.get("SUPABASE_URL", "").rstrip("/")
KEY = os.environ.get("SUPABASE_SERVICE_KEY", "")
BUCKET = "book-audio"
SERIES, STORY_NO = "ozbekistan", 5


def req(method, path, body=None, headers=None, raw=False):
    h = {"apikey": KEY, "Authorization": f"Bearer {KEY}"}
    h.update(headers or {})
    data = body if raw else (json.dumps(body).encode() if body is not None else None)
    if body is not None and not raw:
        h["Content-Type"] = "application/json"
    r = urllib.request.Request(URL + path, data=data, method=method, headers=h)
    try:
        with urllib.request.urlopen(r, timeout=180) as resp:
            t = resp.read().decode() or "null"
            return json.loads(t) if t.strip().startswith(("[", "{")) else t
    except urllib.error.HTTPError as e:
        sys.exit(f"HATA {e.code} {method} {path}: {e.read().decode()[:400]}")


def load(name):
    p = HERE / name
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sezon", type=int, nargs="*", default=list(range(37, 46)))
    ap.add_argument("--yayinla", action="store_true")
    ap.add_argument("--ses-yok", action="store_true")
    ap.add_argument("--tr-ses", action="store_true", help="TR seslendirmeyi de yukle (varsayilan: yuklenmez, TR yalniz metin)")
    a = ap.parse_args()
    if not URL or not KEY:
        sys.exit("SUPABASE_URL ve SUPABASE_SERVICE_KEY ortam degiskenleri gerekli.")

    for s in a.sezon:
        nn = f"{s:02d}"
        en = json.loads((HERE / f"season-{nn}.json").read_text(encoding="utf-8"))["chapters"]
        tr_path = HERE / f"season-{nn}.tr.json"
        if not tr_path.exists():
            sys.exit(f"{tr_path.name} yok. Once: python build_tr.py {s}")
        tr = {c["episode"]: c for c in json.loads(tr_path.read_text(encoding="utf-8"))["chapters"]}
        meta = {"en": load(f"season-{nn}.audio.en.json"), "tr": load(f"season-{nn}.audio.tr.json")}

        book = req("POST", "/rest/v1/cartoon_books?on_conflict=series,season&select=id",
                   [{"series": SERIES, "story_no": STORY_NO, "season": s, "title": f"Season {s}", "title_tr": f"Sezon {s}",
                     "level": en[0]["level"], **({"is_published": True} if a.yayinla else {})}],
                   {"Prefer": "resolution=merge-duplicates,return=representation"})[0]["id"]

        rows = []
        for c in en:
            ep = c["episode"]
            t = tr.get(ep)
            if not t:
                sys.exit(f"S{s}E{ep}: TR bolum yok")
            tag = f"s{s:02d}e{ep:02d}"
            body = "\n\n".join(" ".join(x["text"] for x in p) for p in c["paragraphs"])
            row = {"book_id": book, "episode": ep, "title": c["title"], "body": body,
                   "words": c["words"], "paragraphs": c["paragraphs"], "quiz": c["quiz"],
                   "stats": c["stats"], "level": c["level"], **({"is_published": True} if a.yayinla else {}),
                   "title_tr": t["title"], "paragraphs_tr": t["paragraphs"], "words_tr": t["words"], "quiz_tr": t["quiz"]}
            if not a.tr_ses:  # TR yalniz metin: ses alanlarini bosalt (onceki yuklemeyi de temizler)
                row["audio_path_tr"] = None; row["timeline_tr"] = None; row["audio_duration_ms_tr"] = None
            for lang, sfx in (("en", ""), ("tr", "_tr")):
                if lang == "tr" and not a.tr_ses:
                    continue
                m = meta[lang].get(tag)
                if not m:
                    continue
                row["timeline" + sfx] = m["timeline"]
                row["audio_duration_ms" + sfx] = int(m["seconds"] * 1000)
                if not a.ses_yok:
                    f = HERE / "audio" / lang / m["file"]
                    if not f.exists():
                        sys.exit(f"mp3 yok: {f}")
                    path = f"{SERIES}/{lang}/{m['file']}"
                    req("POST", f"/storage/v1/object/{BUCKET}/{path}", f.read_bytes(),
                        {"Content-Type": "audio/mpeg", "x-upsert": "true"}, raw=True)
                    row["audio_path" + sfx] = path
            rows.append(row)

        keys = set().union(*[r.keys() for r in rows])  # PostgREST toplu insert: tum satirlarda ayni anahtarlar
        rows = [{k: r.get(k) for k in keys} for r in rows]
        req("POST", "/rest/v1/cartoon_book_chapters?on_conflict=book_id,episode", rows,
            {"Prefer": "resolution=merge-duplicates"})
        print(f"Sezon {s}: {len(rows)} bolum yuklendi" + (" (yayinda)" if a.yayinla else " (kapali)"), flush=True)


if __name__ == "__main__":
    main()
