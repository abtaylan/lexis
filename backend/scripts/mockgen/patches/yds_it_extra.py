import importlib
EXTRA = {"yds_it": {}}
for _n in range(1, 11):
    try:
        EXTRA["yds_it"][_n] = importlib.import_module(f"it{_n:02d}").build()
    except ModuleNotFoundError:
        pass
