#!/usr/bin/env python3
"""season-NN.<dil>.txt -> season-NN.<dil>.json (EN json ile cumle bazli hizali ceviri katmani).

Kullanim (bu klasorde):  python build_ceviri.py de 1 2 3
Not: ja/zh cumleleri bosluksuz yazildigi icin bu bolme kurali onlarda yetmez, o dillerde genisletilecek.
"""
import json, pathlib, re, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from build_book import parse  # noqa: E402

END = re.compile(r'(?<=[.!?\u2026\u061f])["\u201d\u201c\u00bb]?\s+')


def sentences(par):
    out, start = [], 0
    for m in END.finditer(par):
        c = par[m.end():m.end() + 1]
        if c and (c in '"\u201c\u201e\u00ab\u00bf\u00a1' or c.isdigit() or (c.isalpha() and not c.islower())):
            out.append(par[start:m.start()])
            start = m.end()
    out.append(par[start:])
    return [s.strip() for s in out if s.strip()]


def main():
    here, dil, ok = pathlib.Path(__file__).parent, sys.argv[1], True
    for n in sys.argv[2:]:
        n = f"{int(n):02d}"
        en = json.loads((here / f"season-{n}.json").read_text(encoding="utf-8"))["chapters"]
        src = parse(here / f"season-{n}.{dil}.txt")
        if len(src) != len(en):
            print(f"season-{n}: bolum sayisi EN {len(en)}, {dil} {len(src)}"); ok = False; continue
        out, hata = [], False
        for e, t in zip(en, src):
            tag = f"S{e['season']}E{e['episode']}"
            if (e["season"], e["episode"]) != (t["season"], t["episode"]) or len(e["paragraphs"]) != len(t["paragraphs"]):
                print(tag, "bolum/paragraf sayisi farkli", len(e["paragraphs"]), len(t["paragraphs"])); hata = True; continue
            if [w["word"] for w in e["words"]] != [w["word"] for w in t["words"]] or len(e["quiz"]) != len(t["quiz"]):
                print(tag, "kelime/quiz farkli"); hata = True
            pars = []
            for i, (pe, pt) in enumerate(zip(e["paragraphs"], t["paragraphs"]), 1):
                ss = sentences(pt)
                if len(ss) != len(pe):
                    print(f"{tag} p{i}: EN {len(pe)} cumle, {dil} {len(ss)} cumle -> {pt[:80]}"); hata = True
                pars.append([dict(text=s) for s in ss])
            out.append(dict(season=t["season"], episode=t["episode"], title=t["title"],
                            paragraphs=pars, words=t["words"], quiz=t["quiz"]))
        if hata:
            ok = False
            continue
        (here / f"season-{n}.{dil}.json").write_text(
            json.dumps(dict(chapters=out), ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"season-{n}.{dil}: {len(out)} bolum")
    print("TAMAM" if ok else "HATA VAR")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
