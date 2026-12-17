"""Kullanım: python scripts/live/add4th.py <anahtar> <json: [[ex_prefix, extra], ...]>  — ex başlangıcına göre 4. çeldirici ekler"""
import sys, json
from pathlib import Path
p = Path(__file__).parent / "authored" / (sys.argv[1].replace("-", "_") + ".py")
s = p.read_text(encoding="utf-8")
for ex, extra in json.load(open(sys.argv[2], encoding="utf-8")):
    i = s.index('], "' + ex)
    s = s[:i] + ', ' + json.dumps(extra, ensure_ascii=False) + s[i:]
p.write_text(s, encoding="utf-8")
print("eklendi")
