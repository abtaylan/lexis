"""e-YDS İspanyolca: elle yazılmış denemeler (Claude yazımı)."""
import importlib

EXTRA = {"yds_es": {}}
for _n in range(1, 11):
    try:
        EXTRA["yds_es"][_n] = importlib.import_module(f"es{_n:02d}").build()
    except ModuleNotFoundError:
        pass
