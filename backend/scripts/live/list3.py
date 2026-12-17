"""3 çeldiricili soruları listeler: python scripts/live/list3.py <anahtar>  (ex başlangıcıyla birlikte)"""
import sys, importlib
from pathlib import Path
R = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(R / "scripts" / "mockgen" / "patches"), str(Path(__file__).parent / "authored")]
import authoring
orig = authoring.q
miss = []
def q(num, typ, stem, ok, ds, ex, passage=""):
    if len(ds) == 3:
        miss.append((num, stem[:70], ok[:60], ex[:28]))
        ds = list(ds) + ["__X__"]
    return orig(num, typ, stem, ok, ds, ex, passage)
authoring.q = q
mod = importlib.import_module(sys.argv[1].replace("-", "_"))
mod.build()
for m in miss: print(m)
print(len(miss), "adet")
