#!/usr/bin/env python3
"""season-XX.txt -> season-XX.json (+ kontrol raporu). Kullanim: python build_book.py season-01.txt"""
import re, json, sys, pathlib

def parse(path):
    chapters, cur, mode = [], None, None
    for raw in pathlib.Path(path).read_text(encoding="utf-8").splitlines():
        if raw.startswith("#"): continue
        m = re.match(r"=== S(\d+)E(\d+) \| (.+?) \| (\S+)\s*$", raw)
        if m:
            cur = dict(season=int(m[1]), episode=int(m[2]), title=m[3], level=m[4], words=[], paragraphs=[], quiz=[])
            chapters.append(cur); mode = None; continue
        if raw.strip() in ("@words", "@text", "@quiz"):
            mode = raw.strip()[1:]; continue
        if cur is None or not raw.strip(): continue
        if mode == "words":
            p = [x.strip() for x in raw.split("|")]
            forms = [f.strip() for f in (p[3] if len(p) > 3 else "").split(",") if f.strip()]
            cur["words"].append(dict(word=p[0], type=p[1], definition=p[2], forms=forms))
        elif mode == "text":
            cur["paragraphs"].append(raw.strip())
        elif mode == "quiz":
            q, a = [x.strip() for x in raw.split("|", 1)]
            opts = [o.strip() for o in a.split(";")]
            cur["quiz"].append(dict(question=q, correct=opts[0], options=opts))
    return chapters

SPLIT = re.compile(r'(?<=[.!?…])["”]?\s+(?=["“A-Z0-9])')
def sentences(par):
    return [s.strip() for s in SPLIT.split(par) if s.strip()]

def build(ch):
    pats = []
    for w in ch["words"]:
        forms = sorted({w["word"], *w["forms"]}, key=len, reverse=True)
        pats.append((w["word"], re.compile(r"\b(" + "|".join(map(re.escape, forms)) + r")\b", re.I)))
    counts = {w["word"]: 0 for w in ch["words"]}
    pars = []
    for par in ch["paragraphs"]:
        sents = []
        for s in sentences(par):
            spans = []
            for key, rx in pats:
                for m in rx.finditer(s):
                    spans.append([m.start(), m.end(), key]); counts[key] += 1
            spans.sort()
            sents.append(dict(text=s, highlights=spans))
        pars.append(sents)
    allsent = [s["text"] for p in pars for s in p]
    words = sum(len(s.split()) for s in allsent)
    lens = [len(s.split()) for s in allsent]
    ch["paragraphs"] = pars
    ch["stats"] = dict(words=words, sentences=len(allsent), avg_sentence=round(words / len(allsent), 1),
                       max_sentence=max(lens), minutes_read=round(words / 140, 1), word_counts=counts)
    return ch

if __name__ == "__main__":
    src = sys.argv[1]
    chs = [build(c) for c in parse(src)]
    out = pathlib.Path(src).with_suffix(".json")
    out.write_text(json.dumps(dict(chapters=chs), ensure_ascii=False, indent=1), encoding="utf-8")
    bad = 0
    for c in chs:
        st = c["stats"]
        low = [k for k, v in st["word_counts"].items() if v < 2]
        flag = " !! az kullanilan: " + ",".join(low) if low else ""
        if low: bad += 1
        print(f"S{c['season']}E{c['episode']} {c['title'][:34]:34} {st['words']:4}w  ort {st['avg_sentence']:4}  max {st['max_sentence']:2}  {st['minutes_read']}dk  {st['word_counts']}{flag}")
    print("TOPLAM", sum(c["stats"]["words"] for c in chs), "kelime;", bad, "bolumde uyari")
