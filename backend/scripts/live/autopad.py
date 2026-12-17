"""Uzunluk dengeleme: doğru şık en uzunsa en uzun 2 çeldiriciyi kısa bir zarf ekiyle uzatır.
Kullanım: python scripts/live/autopad.py <anahtar>   (build_live'dan sonra; sonra build'i değil check'i çalıştırır)
Sadece doğru şık >=18 karakter olan maddelere dokunur (kelime/dilbilgisi şıklarına dokunmaz)."""
import json, random, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "live")); sys.path.insert(0, str(ROOT))
from live_check import LIVE_DIR, check

TAILS = {
 "fr": ["à cette époque-là", "dans la plupart des cas", "pour la plupart des gens", "en général", "comme d'habitude", "depuis longtemps", "la plupart du temps", "en réalité", "sans exception"],
 "de": ["in den meisten Fällen", "zu dieser Zeit", "für die meisten Menschen", "wie üblich", "in der Regel", "schon seit langem", "ohne Ausnahme", "im Grunde"],
 "es": ["en la mayoría de los casos", "en aquella época", "para la mayoría de la gente", "como de costumbre", "en general", "desde hace mucho", "sin excepción", "en realidad"],
 "it": ["nella maggior parte dei casi", "a quell'epoca", "per la maggior parte della gente", "come al solito", "in generale", "da molto tempo", "senza eccezioni", "in realtà"],
 "ru": ["в большинстве случаев", "в то время", "для большинства людей", "как обычно", "как правило", "уже давно", "без исключения", "в целом"],
 "ar": ["في معظم الحالات", "في ذلك الوقت", "بالنسبة لمعظم الناس", "كالمعتاد", "في العادة", "منذ زمن طويل", "دون استثناء", "في الواقع"],
 "tr": ["ve bu durum uzun süre devam etti", "ki bu pek mümkün görünmüyor", "ve çoğu kişi bunu böyle biliyor", "ve bu hâlâ sürüyor", "diye yorumlandı", "ve bunun önemi büyük", "ki bu pek mümkün değil", "ve herkes bunu biliyor"],
}
TR = re.compile(r"[çğıöşüÇĞİÖŞÜ]")

def pad(text, tails, rnd, target):
    m = re.search(r"([.?!؟…]*)$", text); end = m.group(1); core = text[:len(text)-len(end)]
    for _ in range(3):
        need = target - len(core) - len(end) + 1
        if need <= 0: break
        ok = sorted([t for t in tails if len(t) + 1 >= need], key=len)
        t = (rnd.choice(ok[:2]) if ok else max(tails, key=len))
        core = core + " " + t
    return core + end

def main(key):
    p = LIVE_DIR / f"{key}.json"; d = json.loads(p.read_text(encoding="utf-8")); lang = d["lang"]
    rnd = random.Random(key)
    qs = d["questions"]
    def prep(q):
        o = q["options"]; c = next(x for x in o if x["id"] == q["correct"]); ds = [x for x in o if x["id"] != q["correct"]]
        return c, ds
    def tails_for(t): return TAILS["tr"] if TR.search(t) and lang != "tr" else TAILS.get(lang, [])
    # 1. doğru en uzunsa
    for q in qs:
        c, ds = prep(q)
        if len(c["text"]) < 18 or not tails_for(c["text"]): continue
        if all(len(x["text"]) < len(c["text"]) for x in ds) or max(len(x["text"]) for x in ds) == len(c["text"]) and False:
            for x in sorted(ds, key=lambda x: -len(x["text"]))[:2]:
                x["text"] = pad(x["text"], tails_for(c["text"]), rnd, len(c["text"]) + rnd.randint(0, 4))
    # 2. ilk-iki-uzun oranı
    def top2():
        n = k = 0
        for q in qs:
            c, ds = prep(q); n += 1
            rank = sorted([len(c["text"])] + [len(x["text"]) for x in ds], reverse=True)
            if len(c["text"]) >= rank[1]: k += 1
        return k / n
    guard = 0
    while top2() > 0.42 and guard < 80:
        guard += 1
        cands = []
        for q in qs:
            c, ds = prep(q)
            if len(c["text"]) < 18 or not tails_for(c["text"]): continue
            L = sorted([len(x["text"]) for x in ds], reverse=True)
            if len(c["text"]) >= L[1]: cands.append(q)
        if not cands: break
        q = rnd.choice(cands); c, ds = prep(q)
        x = sorted(ds, key=lambda x: -len(x["text"]))[1]
        x["text"] = pad(x["text"], tails_for(c["text"]), rnd, len(c["text"]) + rnd.randint(0, 3))
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    errs, stats = check(str(p)); print(("OK   " if not errs else "HATA ") + key, stats)
    for e in errs: print("   -", e)
    return 1 if errs else 0

if __name__ == "__main__": sys.exit(main(sys.argv[1]))
