#!/usr/bin/env python3
"""Kitap iceriklerini Supabase'e yukler (kitaplar, bolumler, zaman cizelgesi, mp3).

Kullanim (PowerShell, bu dosyanin oldugu klasorde):
  $env:SUPABASE_URL = "https://mrxeuxscyztpiuagsumh.supabase.co"
  $env:SUPABASE_SERVICE_KEY = "<service_role anahtari>"
  python yukle_kitap.py                     # tum sezonlar, KAPALI (is_published=false)
  python yukle_kitap.py --sezon 1 2         # yalniz bu sezonlar
  python yukle_kitap.py --yayinla           # yuklerken yayina da ac
  python yukle_kitap.py --ses-yok           # mp3 yukleme, yalniz veri

Tekrar calistirilabilir (upsert). Seri: --seri lexo-lexa (varsayilan).
"""
import argparse, json, os, sys, urllib.request, urllib.error, urllib.parse
from pathlib import Path

HERE = Path(__file__).parent
URL = os.environ.get("SUPABASE_URL", "").rstrip("/")
KEY = os.environ.get("SUPABASE_SERVICE_KEY", "")
BUCKET = "book-audio"


def req(method, path, body=None, headers=None, raw=False):
    h = {"apikey": KEY, "Authorization": f"Bearer {KEY}"}
    h.update(headers or {})
    data = body if raw else (json.dumps(body).encode() if body is not None else None)
    if body is not None and not raw:
        h["Content-Type"] = "application/json"
    r = urllib.request.Request(URL + path, data=data, method=method, headers=h)
    try:
        with urllib.request.urlopen(r, timeout=120) as resp:
            t = resp.read().decode() or "null"
            return json.loads(t) if t.strip().startswith(("[", "{")) else t
    except urllib.error.HTTPError as e:
        sys.exit(f"HATA {e.code} {method} {path}: {e.read().decode()[:400]}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--seri", default="lexo-lexa")
    ap.add_argument("--sezon", type=int, nargs="*", default=list(range(1, 10)))
    ap.add_argument("--yayinla", action="store_true")
    ap.add_argument("--ses-yok", action="store_true")
    a = ap.parse_args()
    if not URL or not KEY:
        sys.exit("SUPABASE_URL ve SUPABASE_SERVICE_KEY ortam degiskenleri gerekli.")

    for s in a.sezon:
        src = HERE / f"season-{s:02d}.json"
        meta = json.loads((HERE / f"season-{s:02d}.audio.json").read_text(encoding="utf-8")) if (HERE / f"season-{s:02d}.audio.json").exists() else {}
        chs = json.loads(src.read_text(encoding="utf-8"))["chapters"]
        story = (s - 1) // 3 + 1
        book = req("POST", "/rest/v1/cartoon_books?on_conflict=series,season&select=id",
                   [{"series": a.seri, "story_no": story, "season": s, "title": f"Season {s}",
                     "level": chs[0]["level"], "is_published": a.yayinla}],
                   {"Prefer": "resolution=merge-duplicates,return=representation"})[0]["id"]
        rows = []
        for c in chs:
            tag = f"s{s:02d}e{c['episode']:02d}"
            m = meta.get(tag)
            path = None
            if m and not a.ses_yok:
                f = HERE / "audio" / m["file"]
                if not f.exists():
                    sys.exit(f"mp3 yok: {f}")
                path = f"{a.seri}/{m['file']}"
                req("POST", f"/storage/v1/object/{BUCKET}/{path}", f.read_bytes(),
                    {"Content-Type": "audio/mpeg", "x-upsert": "true"}, raw=True)
            body = "\n\n".join(" ".join(x["text"] for x in p) if isinstance(p, list) else p["text"] for p in c["paragraphs"])
            row = {"book_id": book, "episode": c["episode"], "title": c["title"], "body": body,
                   "words": c["words"], "paragraphs": c["paragraphs"], "quiz": c["quiz"],
                   "stats": c["stats"], "level": c["level"], "is_published": a.yayinla}
            if m:
                row["timeline"] = m["timeline"]
                row["audio_duration_ms"] = int(m["seconds"] * 1000)
                if path:
                    row["audio_path"] = path
            rows.append(row)
        # PostgREST toplu insert icin tum satirlarin ayni anahtarlari olmali
        keys = set().union(*[r.keys() for r in rows])
        rows = [{k: r.get(k) for k in keys} for r in rows]
        req("POST", "/rest/v1/cartoon_book_chapters?on_conflict=book_id,episode", rows,
            {"Prefer": "resolution=merge-duplicates"})
        print(f"Sezon {s}: {len(rows)} bolum yuklendi" + (" (yayinda)" if a.yayinla else " (kapali)"))


if __name__ == "__main__":
    main()
