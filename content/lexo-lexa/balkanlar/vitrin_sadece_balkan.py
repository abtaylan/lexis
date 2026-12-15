#!/usr/bin/env python3
"""web/src/lib/bookApi.ts ve mobile/src/api/books.ts icin SADECE Balkanlar girisini
git index'ine alir (calisma klasorundeki Ozbekistan girisi commit disi kalir, dosyalar degismez).
Sonra: git commit ve git push.  Kullanim (repo kokunde): python content/lexo-lexa/balkanlar/vitrin_sadece_balkan.py
"""
import re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
FILES = ["web/src/lib/bookApi.ts", "mobile/src/api/books.ts"]


def git(*a, inp=None):
    return subprocess.run(["git", *a], cwd=str(ROOT), input=inp, capture_output=True, check=True).stdout


for f in FILES:
    work = (ROOT / f).read_bytes().decode("utf-8").replace("\r\n", "\n")
    m = re.search(r"  \{\n    slug: 'balkanlar',.*?\n  \},\n", work, re.S)
    if not m:
        sys.exit(f"{f}: balkanlar girisi bulunamadi")
    head = git("show", f"HEAD:{f}").decode("utf-8")
    if "slug: 'balkanlar'" in head:
        print(f, "- HEAD'de zaten var"); continue
    crlf = "\r\n" in head
    block = m.group(0).replace("\n", "\r\n") if crlf else m.group(0)
    nl = "\r\n" if crlf else "\n"
    i = head.index(nl + "];", head.index("export const SERIES"))
    new = head[:i + len(nl)] + block + head[i + len(nl):]
    sha = git("hash-object", "-w", "--stdin", inp=new.encode("utf-8")).decode().strip()
    git("update-index", "--cacheinfo", f"100644,{sha},{f}")
    print(f, "- Balkanlar girisi indexe alindi")
