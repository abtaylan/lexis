#!/usr/bin/env python3
"""backend/app/api/routes/cartoon.py icin SADECE Balkanlar degisikligini git index'ine alir
(calisma klasorundeki Ozbekistan satirlari commit disi kalir, dosya degismez) + migration 141'i ekler.
Sonra: git commit ve git push.  Kullanim (repo kokunde): python content/lexo-lexa/balkanlar/backend_sadece_balkan.py
"""
import subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]


def git(*a, inp=None):
    return subprocess.run(["git", *a], cwd=str(ROOT), input=inp, capture_output=True, check=True).stdout


f = "backend/app/api/routes/cartoon.py"
s = git("show", f"HEAD:{f}").decode("utf-8")
crlf = "\r\n" in s
if crlf:
    s = s.replace("\r\n", "\n")
if '"key": "balkanlar"' in s:
    print(f, "- HEAD'de zaten var")
else:
    a = 'in_(\"series\", [\"kutsal-yolculuk\", \"endulus\"])'
    b = 'in_(\"series\", [\"kutsal-yolculuk\", \"endulus\", \"balkanlar\"])'
    c = '''"title": {"tr": "Endülüs'te: Kelimelerin Yolu", "en": "Andalusia: The Road of Words"}},\n'''
    d = c + '''    {"story": 3, "key": "balkanlar", "first_season": 28, "seasons": 9, "title": {"tr": "Balkanlar'da: Köprülerin Yolu", "en": "The Balkans: The Road of Bridges"}},\n'''
    for x in (a, c):
        if s.count(x) != 1:
            sys.exit(f"beklenen satir bulunamadi: {x[:40]}")
    s = s.replace(a, b).replace(c, d).replace("Kutsal Yolculuk (S10+) ve Endülüs (S19+) için", "Kutsal Yolculuk (S10+), Endülüs (S19+) ve Balkanlar (S28+) için")
    if crlf:
        s = s.replace("\n", "\r\n")
    sha = git("hash-object", "-w", "--stdin", inp=s.encode("utf-8")).decode().strip()
    git("update-index", "--cacheinfo", f"100644,{sha},{f}")
    print(f, "- Balkanlar degisikligi indexe alindi")
git("add", "supabase/migrations/141_lexo_story_badges_balkanlar.sql")
print("migration 141 eklendi")
