#!/usr/bin/env python3
"""
build_timing.py — uzun video kismi icin timing.js uretir (ses_uret_uzun.py ciktisindan).
Kullanim:
  python build_timing.py lang/es/s01-k1.json [--out ../film-klasoru/timing.js]
Girdi: cevrilmis kisim JSON'u (ses_uret_uzun.py ile ayni) + ses/<dil>/<kisim>.audio.json (ayni klasor duzeninde aranir).
Cikti: timing.js  ->  VT = { lang, part, lines:[{text,t0,t1,c,p,s}], chapters:[{c,season,episode,title,t0,t1,cardEnd}], end, audio }
 - lines: tum bolumlerdeki cumleler sirayla (ses cizelgesindeki 'sentence' kayitlariyla birebir); c = bolum indeksi
 - chapters: baslik karti zamanlari (t0..cardEnd = baslik karti, t1 = bolumun son cumle bitisi)
Sahneler at(cumleNo) yerine bolum bazli yardimci kullanabilsin diye VT.byChapter(c) = o bolumun cumle dizisi araligi [i0,i1) de eklenir.
"""
import json, pathlib, sys

def build(src, out=None):
    src = pathlib.Path(src); data = json.loads(src.read_text(encoding="utf-8"))
    lang, part = data["lang"], data["part"]
    audio = None
    for cand in (src.parent.parent.parent / "ses" / lang / f"{part}.audio.json", src.parent / f"{part}.audio.json"):
        if cand.exists(): audio = json.loads(cand.read_text(encoding="utf-8")); break
    if audio is None: raise SystemExit(f"ses cizelgesi bulunamadi: ses/{lang}/{part}.audio.json (once ses_uret_uzun.py calistir)")
    sents = [x for ch in data["chapters"] for par in ch["paragraphs"] for x in par]
    tl = [x for x in audio["timeline"] if x["kind"] == "sentence"]
    if len(sents) != len(tl): raise SystemExit(f"cumle sayisi uyusmuyor: metin {len(sents)} != ses {len(tl)}")
    lines = [dict(text=s["text"], t0=x["start"], t1=x["end"], c=x["c"], p=x["p"], s=x["s"]) for s, x in zip(sents, tl)]
    chapters = []
    for ci, ch in enumerate(data["chapters"]):
        card = next(x for x in audio["timeline"] if x["kind"] == "chapter" and x["c"] == ci)
        idx = [i for i, l in enumerate(lines) if l["c"] == ci]
        chapters.append(dict(c=ci, season=ch["season"], episode=ch["episode"], title=ch["title"], t0=card["start"], cardEnd=card["end"], t1=lines[idx[-1]]["t1"], i0=idx[0], i1=idx[-1] + 1))
    vt = dict(lang=lang, part=part, lines=lines, chapters=chapters, end=lines[-1]["t1"], audio=audio["seconds"])
    js = "(function(){const VT=%s;VT.byChapter=(c)=>VT.chapters[c];if(typeof module!=='undefined')module.exports=VT;else globalThis.VT=VT;})();\n" % json.dumps(vt, ensure_ascii=False)
    dest = pathlib.Path(out) if out else src.parent / f"{part}.timing.js"
    dest.write_text(js, encoding="utf-8")
    print(f"ok {dest} | {len(lines)} cumle | {len(chapters)} bolum | {vt['audio']/60:.1f} dk")

if __name__ == "__main__":
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(0)
    build(a[0], a[a.index("--out") + 1] if "--out" in a else None)
