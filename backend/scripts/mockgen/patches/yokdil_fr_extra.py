import importlib
EXTRA = {"sosyal_fr": {}}
for _n in range(1, 11):
    try:
        EXTRA["sosyal_fr"][_n] = importlib.import_module(f"sfr{_n:02d}").build()
    except ModuleNotFoundError:
        pass
