#!/usr/bin/env python3
"""season-NN.tr.txt -> season-NN.tr.json  (EN json ile cumle bazli hizali Turkce katman)

Kullanim (bu klasorde):  python build_tr.py 10 11 ... 18
Cikti: season-NN.tr.json -> {"chapters":[{season,episode,title,paragraphs:[[{text}]],words,quiz}]}
Kontrol: her paragraftaki cumle sayisi season-NN.json (EN) ile ayni olmali; degilse hata verir.
"""
import json, pathlib, re, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "kitap"))
from build_book import parse  # noqa: E402

# build_book.SPLIT ile ayni kural; tek fark: Turkce buyuk harfler de cumle basi sayilir.
SPLIT_TR = re.compile(r'(?<=[.!?…])["”]?\s+(?=["“A-ZÇĞİÖŞÜÂÎÛ0-9])')


def sentences(par):
    return [s.strip() for s in SPLIT_TR.split(par) if s.strip()]


def main():
    here = pathlib.Path(__file__).parent
    ok = True
    for n in sys.argv[1:]:
        n = f"{int(n):02d}"
        en = json.loads((here / f"season-{n}.json").read_text(encoding="utf-8"))["chapters"]
        tr = parse(here / f"season-{n}.tr.txt")
        out = []
        for e, t in zip(en, tr):
            tag = f"S{e['season']}E{e['episode']}"
            if (e["season"], e["episode"]) != (t["season"], t["episode"]):
                print(tag, "bolum sirasi farkli"); ok = False; continue
            if len(e["paragraphs"]) != len(t["paragraphs"]):
                print(tag, "paragraf sayisi", len(e["paragraphs"]), len(t["paragraphs"])); ok = False; continue
            pars = []
            for i, (pe, pt) in enumerate(zip(e["paragraphs"], t["paragraphs"]), 1):
                ss = sentences(pt)
                if len(ss) != len(pe):
                    print(f"{tag} p{i}: EN {len(pe)} cumle, TR {len(ss)} cumle -> {pt[:70]}"); ok = False
                pars.append([dict(text=s) for s in ss])
            out.append(dict(season=t["season"], episode=t["episode"], title=t["title"],
                            level=t["level"], paragraphs=pars, words=t["words"], quiz=t["quiz"]))
        (here / f"season-{n}.tr.json").write_text(json.dumps(dict(chapters=out), ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"season-{n}: {len(out)} bolum")
    print("TAMAM" if ok else "HATA VAR")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
