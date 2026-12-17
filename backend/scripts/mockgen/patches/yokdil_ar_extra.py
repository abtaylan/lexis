import importlib
EXTRA = {"sosyal_ar": {}}
for _n in range(6, 11):
    try:
        EXTRA["sosyal_ar"][_n] = importlib.import_module(f"sar{_n:02d}").build()
    except ModuleNotFoundError:
        pass
