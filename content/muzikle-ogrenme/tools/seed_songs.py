"""
Sarki klasorlerini Supabase'e yukler (clip_songs tablosu + clip-audio bucket).

Kullanim (repo kokunden, backend .env'i ve migration 143 UYGULANMIS olmali):
  python content/muzikle-ogrenme/tools/seed_songs.py                # yalniz kuru calisma (ne yapilacagini yazar)
  python content/muzikle-ogrenme/tools/seed_songs.py --apply        # yukle
  python content/muzikle-ogrenme/tools/seed_songs.py --apply --only en-a1-001-morning

KURALLAR:
 - Sadece kelime hizalamasi yapilmis (words dolu) ve audio.mp3'u olan sarkilar yuklenir.
 - license_status 'prototype_noncommercial' ise is_published HER ZAMAN false kalir
   (ucretsiz uretilen sarkilar yayina alinmaz). Yayin: meta.json status='commercial_ok'.
"""
import argparse
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BUCKET = "clip-audio"


def load_env():
    env = Path(__file__).resolve().parents[3] / "backend" / ".env"
    if env.exists():
        for line in env.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def songs(only):
    for lyr in sorted(ROOT.glob("*/*/lyrics.json")):
        folder = lyr.parent
        if only and folder.name != only:
            continue
        d = json.loads(lyr.read_text(encoding="utf-8"))
        meta = json.loads((folder / "meta.json").read_text(encoding="utf-8")) if (folder / "meta.json").exists() else {}
        if meta.get("status") != "commercial_ok":
            print(f"- atlandi (lisans commercial_ok degil): {folder.name}")
            continue
        if not d.get("words") or not (folder / "audio.mp3").exists():
            print(f"- atlandi (hizalama/ses yok): {folder.name}")
            continue
        yield folder, d, meta


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--only")
    a = ap.parse_args()
    load_env()
    sb = None
    if a.apply:
        from supabase import create_client
        sb = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_KEY"])
    n = 0
    for folder, d, meta in songs(a.only):
        status = meta.get("status", "prototype_noncommercial")
        lic = "commercial_ok" if status == "commercial_ok" else "prototype_noncommercial"
        publish = lic == "commercial_ok" and not meta.get("hold_publish")
        dur = max(l["end"] for l in d["lines"])
        print(f"* {d['id']} ({d['lang']} {d['level']}) lisans={lic} yayin={publish}")
        n += 1
        if not sb:
            continue
        path = f"{d['lang']}/{d['id']}.mp3"
        sb.storage.from_(BUCKET).upload(path, (folder / "audio.mp3").read_bytes(), {"content-type": "audio/mpeg", "upsert": "true"})
        url = sb.storage.from_(BUCKET).get_public_url(path)
        row = {
            "slug": d["id"], "lang": d["lang"], "level": d["level"], "title": d["title"],
            "duration_sec": round(dur + 2, 1), "audio_url": url, "lyrics": d,
            "license_status": lic, "is_published": publish,
        }
        sb.table("clip_songs").upsert(row, on_conflict="slug").execute()
    print(f"{n} sarki {'yuklendi' if a.apply else 'kuru calisma (yuklenmedi, --apply ile yukle)'}")


if __name__ == "__main__":
    sys.exit(main())
