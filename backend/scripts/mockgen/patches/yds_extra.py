"""YDS İngilizce 17-20: elle yazılmış denemeler."""
import importlib

EXTRA = {"yds": {}}
for _n in (17, 18, 19, 20):
    try:
        EXTRA["yds"][_n] = importlib.import_module(f"y{_n}").build()
    except ModuleNotFoundError:
        pass
