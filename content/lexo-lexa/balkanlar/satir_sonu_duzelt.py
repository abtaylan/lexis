#!/usr/bin/env python3
"""Balkanlar commit'lerinde CRLF'ye donen 3 dosyayi (HEAD'deki surum) LF'e geri cevirip git index'ine alir.
Calisma klasorundeki dosyalara dokunmaz. Sonra: git commit ve git push.
Kullanim (repo kokunde): python content/lexo-lexa/balkanlar/satir_sonu_duzelt.py
"""
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
FILES = ["web/src/lib/bookApi.ts", "mobile/src/api/books.ts", "backend/app/api/routes/cartoon.py"]


def git(*a, inp=None):
    return subprocess.run(["git", *a], cwd=str(ROOT), input=inp, capture_output=True, check=True).stdout


for f in FILES:
    b = git("show", f"HEAD:{f}")
    if b"\r\n" not in b:
        print(f, "- zaten LF"); continue
    sha = git("hash-object", "-w", "--stdin", inp=b.replace(b"\r\n", b"\n")).decode().strip()
    git("update-index", "--cacheinfo", f"100644,{sha},{f}")
    print(f, "- LF'e cevrildi (indexe alindi)")
