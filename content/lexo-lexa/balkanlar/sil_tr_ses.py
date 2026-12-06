#!/usr/bin/env python3
"""book-audio/balkanlar/tr altindaki Turkce mp3'leri siler (Balkanlar'da TR ses yok).
Kullanim: SUPABASE_URL ve SUPABASE_SERVICE_KEY ayarli iken  python sil_tr_ses.py
"""
import json, os, sys, urllib.request

URL = os.environ.get("SUPABASE_URL", "").rstrip("/")
KEY = os.environ.get("SUPABASE_SERVICE_KEY", "")
if not URL or not KEY:
    sys.exit("SUPABASE_URL ve SUPABASE_SERVICE_KEY gerekli.")
H = {"apikey": KEY, "Authorization": f"Bearer {KEY}", "Content-Type": "application/json"}


def call(method, path, body):
    r = urllib.request.Request(URL + path, data=json.dumps(body).encode(), method=method, headers=H)
    with urllib.request.urlopen(r, timeout=120) as resp:
        return json.loads(resp.read().decode() or "null")


items = call("POST", "/storage/v1/object/list/book-audio", {"prefix": "balkanlar/tr", "limit": 500})
names = [f"balkanlar/tr/{i['name']}" for i in items if i.get("name", "").endswith(".mp3")]
print(len(names), "dosya bulundu")
if names:
    call("DELETE", "/storage/v1/object/book-audio", {"prefixes": names})
    print("silindi")
left = call("POST", "/storage/v1/object/list/book-audio", {"prefix": "balkanlar/tr", "limit": 500})
print("kalan:", len(left))
