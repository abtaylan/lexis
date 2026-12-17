import sys,importlib
sys.path.insert(0,"scripts/mockgen/patches"); sys.path.insert(0,"scripts/live/authored")
m=importlib.import_module(sys.argv[1])
for r in m.build():
    o=r["options"]
    if r["question_type"]=="irrelevant_sentence": continue
    ok=o[r["correct_answer"]]
    ds=[v for k,v in o.items() if k!=r["correct_answer"]]
    if len(ok)>max(map(len,ds)):
        print(r["question_number"], len(ok), [len(d) for d in ds], "|", ok)
