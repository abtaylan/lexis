"""Temali sarkilara bosluk (blank), target_words, glossary ekler.
Kullanim: python tools/add_blanks.py [--list]   (--list: yalniz sozluk icin kelime listesi)
Sozluk: tools/glossary_tr.json  (kelime -> Turkce)"""
import json, re, glob, os, random, sys
ROOT = os.path.join(os.path.dirname(__file__), "..", "en")
STOP = set("""a an the and or but so if of to in on at by for with from as is are was were be been am i you he she it we they me my your his her our their us them this that these those there here not no do does did can could would will shall should may might have has had just than then too very more most some any all each every into onto over under up down out off again still ever never always when where who what why how which while because about after before through between like once only own same such what's i'm it's don't oh yeah la""".split())
def toks(t): return t.split()
def clean(w): return re.sub(r"[^A-Za-z']", "", w).lower().strip("'")
def main():
    glos = {}
    gp = os.path.join(os.path.dirname(__file__), "glossary_tr.json")
    if os.path.exists(gp): glos = json.load(open(gp, encoding="utf-8"))
    need = {}
    listonly = "--list" in sys.argv
    for p in sorted(glob.glob(os.path.join(ROOT, "en-*-[12]0?-*", "lyrics.json"))):
        d = json.load(open(p, encoding="utf-8"))
        if not d.get("words"): continue
        rnd = random.Random(d["id"])
        pool = []
        for ln in d["lines"]:
            for w in toks(ln["text"]):
                c = clean(w)
                if len(c) >= 4 and c not in STOP and c not in pool: pool.append(c)
        gl = {}
        n = len(d["lines"])
        for idx, ln in enumerate(d["lines"]):
            ts = toks(ln["text"])
            ws = [w for w in d["words"] if w["line"] == ln["i"]]
            cands = []
            for k, w in enumerate(ts):
                c = clean(w)
                if len(c) >= 4 and c not in STOP and k < len(ws) and k > 0 and (ws[k]["end"] - ws[k]["start"]) < 1.8:
                    cands.append((k, c))
            if not cands:
                for k, w in enumerate(ts):
                    c = clean(w)
                    if len(c) >= 3 and c not in STOP and k < len(ws): cands.append((k, c))
            ln["target_words"] = []
            ln.pop("blanks", None)
            if not cands: continue
            sec = "verse" if idx < n else "x"
            ln["section"] = ln.get("section") or ("verse1")
            ln["target_words"] = list(dict.fromkeys(c for _, c in cands))[:3]
            if ln.get("check"): continue  # supheli satir: bosluk koyma, elle bakilacak
            k, ans = cands[len(cands)//2 if len(cands) > 1 else 0] if idx % 2 else cands[0]
            inline = {clean(x) for x in ts}
            others = [w for w in pool if w != ans and w not in inline and abs(len(w)-len(ans)) <= 3]
            rnd.shuffle(others)
            ds = others[:3]
            w = ws[k]
            ln["blanks"] = [{"word_index": k, "answer": ans, "distractors": ds,
                             "pause_at": w["start"], "resume_from": w["start"], "word_end": w["end"]}]
            for c in ln["target_words"] + [ans]: gl[c] = glos.get(c, "")
        for c in pool:
            if len(gl) >= 22: break
            gl.setdefault(c, glos.get(c, ""))
        for c, v in gl.items():
            if not v: need[c] = need.get(c, 0) + 1
        d["glossary"] = gl
        d["game"] = {"type": "pause_and_choose", "pause_before_word": True}
        d["ui_translations"] = ["tr"]
        if not listonly:
            json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(d["id"], "bos:", sum(1 for l in d["lines"] if l.get("blanks")), "/", n, "sozluk:", len(gl))
    miss = sorted(need)
    print("CEVIRI GEREKEN:", len(miss)); print(json.dumps(miss, ensure_ascii=False))
main()
