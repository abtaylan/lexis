"""YDS Rusça/Arapça/Almanca/Fransızca: elle yazılmış denemeler (Claude yazımı)."""
import importlib

EXTRA = {"yds_ru": {}, "yds_ar": {}, "yds_de": {}, "yds_fr": {}}
_PREF = {"yds_ru": "yr", "yds_ar": "ya", "yds_de": "yd", "yds_fr": "yf"}
for _tr, _p in _PREF.items():
    for _n in range(6, 11):
        try:
            EXTRA[_tr][_n] = importlib.import_module(f"{_p}{_n:02d}").build()
        except ModuleNotFoundError:
            pass
