"""YÖKDİL Sağlık Almanca: 41-80 arası soruların elle yazılmış tamamlayıcıları."""
import importlib

COMPLETE = {}
for _n, _m in ((1, "sd1"), (2, "sd2"), (3, "sd3"), (4, "sd4"), (5, "sd5")):
    try:
        COMPLETE[("saglik_de", _n)] = importlib.import_module(_m).build()
    except ModuleNotFoundError:
        pass
