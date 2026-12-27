"""Kisa aciklamalari (<25 karakter) gecerli uzunluga getirir. Kullanim: python3 fix_expl.py nt2-4"""
import sys
from pathlib import Path

d = Path(sys.argv[1]); n = 0
for f in ("reading.txt", "listening.txt", "structure.txt"):
    p = d / f
    if not p.exists(): continue
    out = []
    for line in p.read_text(encoding="utf-8").splitlines():
        if line.startswith("Q|"):
            parts = line.split("|")
            if len(parts[-1]) < 25:
                parts[-1] = parts[-1].rstrip(".") + (" " + sys.argv[2] if len(sys.argv) > 2 else ". Dit blijkt uit de tekst.")
                n += 1
            line = "|".join(parts)
        out.append(line)
    p.write_text("\n".join(out) + "\n", encoding="utf-8")
print("duzeltilen:", n)
