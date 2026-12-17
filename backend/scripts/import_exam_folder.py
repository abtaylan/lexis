"""Gemini'den gelen deneme dosyalarını (Lexis Sınavlar klasörü) sistem biçimine çevirir.

Kullanım (backend klasöründe):
  python scripts/import_exam_folder.py --src "C:/.../Lexis Sınavlar" [--dry]
Ne yapar:
  - Kod bloğu/çoklu JSON/parça (1-40, 41-80) biçimlerini tek denemede birleştirir.
  - Gemini'nin hep A'ya koyduğu doğru cevabı şıkları karıştırarak dengeler (aynı denemede harfler eşit dağılır),
    açıklamalardaki "A şıkkı" gibi harf atıflarını yeni harfe çevirir.
  - Eksik/bozuk veya kopya denemeleri atlar, nedenini import_raporu.json'a yazar.
Çıktı: app/data/mock_exams/<tür>-en[-alan]-<no>.json (+ scripts/mockgen/import_raporu.json)
"""
import argparse
import hashlib
import json
import random
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

L = "abcde"
ROM = ["I", "II", "III", "IV", "V"]
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from app.services.mock_blueprints import blueprint_for  # noqa: E402
OUT = HERE.parent / "app" / "data" / "mock_exams"
TRACKS = {  # anahtar: (klasör, exam_type, field, lang)
    "yds": ("1-YDS/1-İngilizce", "yds", None, "en"),
    "fen": ("2-Yökdil/Fen Bilimleri/1-İngilizce", "yokdil", "fen", "en"),
    "saglik": ("2-Yökdil/Sağlık Bilimleri/1-İngilizce", "yokdil", "saglik", "en"),
    "sosyal": ("2-Yökdil/Sosyal Bilimler/1-İngilizce", "yokdil", "sosyal", "en"),
    # İngilizce dışı diller (16 Aralık 2026): klasör adındaki sıra numarası dil sırasıdır
    "yds_de": ("1-YDS/2-Almanca", "yds", None, "de"),
    "yds_ar": ("1-YDS/3-Arapça", "yds", None, "ar"),
    "yds_fr": ("1-YDS/4-Fransızca", "yds", None, "fr"),
    "yds_ru": ("1-YDS/5-Rusça", "yds", None, "ru"),
    "fen_de": ("2-Yökdil/Fen Bilimleri/2-Almanca", "yokdil", "fen", "de"),
    "saglik_de": ("2-Yökdil/Sağlık Bilimleri/2-Almanca", "yokdil", "saglik", "de"),
    "sosyal_de": ("2-Yökdil/Sosyal Bilimler/2-Almanca", "yokdil", "sosyal", "de"),
    "sosyal_ar": ("2-Yökdil/Sosyal Bilimler/3-Arapça", "yokdil", "sosyal", "ar"),
    # Gemini ile üretilecek yeni diller (17 Aralık 2026)
    "fen_ar": ("2-Yökdil/Fen Bilimleri/3-Arapça", "yokdil", "fen", "ar"),
    "saglik_ar": ("2-Yökdil/Sağlık Bilimleri/3-Arapça", "yokdil", "saglik", "ar"),
    "fen_fr": ("2-Yökdil/Fen Bilimleri/4-Fransızca", "yokdil", "fen", "fr"),
    "saglik_fr": ("2-Yökdil/Sağlık Bilimleri/4-Fransızca", "yokdil", "saglik", "fr"),
    "sosyal_fr": ("2-Yökdil/Sosyal Bilimler/4-Fransızca", "yokdil", "sosyal", "fr"),
    "yds_es": ("1-YDS/6-İspanyolca", "yds", None, "es"),
    "yds_it": ("1-YDS/7-İtalyanca", "yds", None, "it"),
}
sys.path.insert(0, str(HERE / "mockgen" / "patches"))
from apply import patch as patch_raw, extra_exams  # noqa: E402  (Gemini'nin eksik/bozuk bıraktığı soruların yamaları)
TRCH = set("çğıöşüÇĞİÖŞÜ")
IRR_Q = "Which one of the numbered sentences disrupts the flow of the paragraph?"


_OPT_CLOSE = re.compile(r'("E"\s*:\s*"(?:[^"\\]|\\.)*")\s*,\s*"correct_answer"')
_OPT_OPEN = re.compile(r'"options"\s*:\s*"A"\s*:')


def repair(t: str) -> str:
    """Gemini'nin sık yaptığı iki yapısal hatayı düzeltir: şık nesnesinin kapanış '}' eksikliği ve açılış '{' eksikliği."""
    t = _OPT_CLOSE.sub(r'\1}, "correct_answer"', t)
    return _OPT_OPEN.sub('"options": {"A":', t)


def load_docs(p: Path) -> list:
    t = repair(p.read_text(encoding="utf-8-sig"))
    dec = json.JSONDecoder()
    out = []
    for part in re.split(r"```(?:json)?", t):
        i = 0
        while i < len(part):
            while i < len(part) and part[i] in " \r\n\t":
                i += 1
            if i >= len(part):
                break
            if part[i] not in "{[":
                i += 1
                continue
            try:
                o, j = dec.raw_decode(part, i)
                out.append(o)
                i = j
            except Exception:
                i += 1
    return out


def chunks(d):
    if "exams" in d:
        for e in d["exams"]:
            yield e.get("exam_number"), e["questions"]
    elif "questions" in d:
        n = d.get("exam_number") or (d.get("batch_info") or {}).get("exam_number") or (d.get("batch_part") or {}).get("exam_number")
        yield n, d["questions"]


def collect(track_dir: Path):
    res, src = defaultdict(list), defaultdict(set)
    for p in sorted(track_dir.glob("*.txt")):
        for d in load_docs(p):
            if isinstance(d, dict):
                for n, qs in chunks(d):
                    res[n].extend(qs)
                    src[n].add(p.name)
    return res, src


def q_sig(q):
    return hashlib.md5(((q.get("stem") or "") + (q.get("passage") or "")[:80]).encode()).hexdigest()


# ---------- açıklamalardaki şık harfi atıfları ----------
_LET = r"[A-E]"
_LIST = rf"(?:{_LET}(?:\s*,\s*|\s+ve\s+|\s+ile\s+|\s*/\s*))*{_LET}"
_OPT_WORD = r"(?:şık\w*|seçene\w*)"
PAT_A = re.compile(rf"(?<![A-Za-z'’\-/]) ({_LIST}) (?=\s*{_OPT_WORD})".replace(" ", ""), re.U)
PAT_B = re.compile(rf"({_OPT_WORD}\s+)({_LET})(?![A-Za-z\-/])", re.U | re.I)
PAT_C = re.compile(r"\(([A-E])\)")


def remap_expl(text: str, m: dict) -> str:
    def sub_letters(s):
        return re.sub(r"[A-E]", lambda x: m[x.group(0)].upper(), s)
    text = PAT_A.sub(lambda x: sub_letters(x.group(1)), text)
    text = PAT_B.sub(lambda x: x.group(1) + m[x.group(2).upper()].upper(), text)
    text = PAT_C.sub(lambda x: "(" + m[x.group(1)].upper() + ")", text)
    return text


TR_WORDS = re.compile(r"\b(ve|bir|için|olarak|ile|daha|çok|gibi|ancak|veya|kadar|göre)\b")


def is_turkish(text: str, lang: str) -> bool:
    if lang == "en":
        return any(c in TRCH for c in text)
    if lang in ("ru", "ar"):  # Kiril/Arap harfli metin yabancı dil, Latin harfli metin Türkçe
        letters = [c for c in text if c.isalpha()]
        return bool(letters) and sum(("a" <= c.lower() <= "z") or c in TRCH for c in letters) / len(letters) > 0.6
    if any(c in "ğışĞİŞı" for c in text):  # de/fr: ö, ü, ç ortak olduğundan yalnız Türkçeye özgü harfler
        return True
    return len(TR_WORDS.findall(text.lower())) >= 2


def norm_category(q, exam_type, lang="en"):
    t = q.get("question_type")
    if isinstance(t, str) and t.startswith("translation_") and t not in ("translation_en_tr", "translation_tr_en"):
        return "translation_en_tr" if t.endswith("_tr") else "translation_tr_en"  # translation_de_tr / translation_tr_de ...
    if t == "translation":
        return "translation_tr_en" if is_turkish(q.get("stem") or "", lang) else "translation_en_tr"
    if t in ("vocabulary", "grammar"):
        if exam_type == "yokdil":
            return "vocab_grammar"
        return "vocab" if t == "vocabulary" else "grammar"
    if t == "restatement":
        return "close_meaning"
    return t


ROMAN_OPT = re.compile(r"^(only\s+)?[IVX]+(\s*(,|and|ve|ile)\s*[IVX]+)*(\s+only)?$", re.I)


def build_exam(track, n, raw, exam_type, field, lang="en"):
    """raw: ham soru listesi -> (doc | None, sorunlar)"""
    probs = []
    raw = sorted(raw, key=lambda q: q.get("question_number") or 0)
    nums = [q.get("question_number") for q in raw]
    if nums != list(range(1, 81)):
        return None, [f"soru numaraları 1..80 değil ({len(raw)} soru)"]
    items = []
    for q in raw:
        t = q.get("question_type")
        o = q.get("options")
        cat = norm_category(q, exam_type, lang)
        stem = (q.get("stem") or "").strip()
        passage = q.get("passage")
        if not isinstance(o, dict) or sorted(o) != list("ABCDE"):
            probs.append(f"#{q.get('question_number')}: şıklar eksik/bozuk")
            continue
        if q.get("correct_answer") not in list("ABCDE"):
            probs.append(f"#{q.get('question_number')}: doğru cevap yok")
            continue
        if not (q.get("explanation") or "").strip():
            probs.append(f"#{q.get('question_number')}: açıklama yok")
            continue
        texts = [str(o[k]).strip() for k in "ABCDE"]
        if len({x.lower() for x in texts}) < 5:
            probs.append(f"#{q.get('question_number')}: şıklar benzersiz değil")
            continue
        correct_idx = "ABCDE".index(q["correct_answer"])
        it = dict(cat=cat, expl=q["explanation"].strip(), orig=q["question_number"], group_src=None, passage=None)
        if t == "cloze":
            if not passage:
                probs.append(f"#{q['question_number']}: cloze metni yok"); continue
            m = re.search(r"\d+", stem)
            it.update(text=f"Blank ({m.group(0)})" if m else None, passage=passage, group_src=("c", passage[:60]))
        elif t == "reading":
            if not passage or not stem:
                probs.append(f"#{q['question_number']}: okuma metni/sorusu yok"); continue
            it.update(text=stem, passage=passage, group_src=("r", passage[:60]))
        elif t == "irrelevant_sentence":
            body = passage if (passage and len(passage) > len(stem)) else stem
            if not body or "(I)" not in body:
                probs.append(f"#{q['question_number']}: numaralı cümleler yok"); continue
            body = re.sub(r"\s*\((II|III|IV|V)\)\s*", lambda x: f"\n({x.group(1)}) ", body)
            body = re.sub(r"\s*\(I\)\s*", "\n(I) ", body, count=1).strip()
            if sorted(x.strip() for x in texts) != sorted(ROM):
                probs.append(f"#{q['question_number']}: şıklar I..V değil"); continue
            correct_roman = texts[correct_idx].strip()
            it.update(text=IRR_Q, passage=body, fixed=ROM[:], fixed_correct=L[ROM.index(correct_roman)])
        elif t == "paragraph_completion":
            body = passage if (passage and "----" in passage) else (stem or "")
            if "----" not in body:
                probs.append(f"#{q['question_number']}: boşluk (----) yok"); continue
            it.update(text=body)
        else:
            if not stem:
                probs.append(f"#{q['question_number']}: soru metni yok"); continue
            it.update(text=stem)
        it["opts"] = texts
        it["ci"] = correct_idx
        if t != "irrelevant_sentence" and any(ROMAN_OPT.match(x) for x in texts):
            it["fixed"] = texts[:]  # sıralı şıklar (I only, I and II ...) karıştırılmaz
            it["fixed_correct"] = L[correct_idx]
        items.append(it)
    if probs:
        return None, probs
    # stemsiz cloze: boşluk numarasını metindeki (n) işaretlerinden sırayla al
    by_pass = defaultdict(list)
    for it in items:
        if it["cat"] == "cloze" and it["text"] is None:
            by_pass[it["passage"]].append(it)
    for ps, its in by_pass.items():
        marks = re.findall(r"\((\d+)\)", ps)
        for i, it in enumerate(sorted(its, key=lambda x: x["orig"])):
            it["text"] = f"Blank ({marks[i] if len(marks) == len(its) else i + 1})"
    # --- harfleri dengele ---
    rnd = random.Random(f"{track}-{n}")
    fixed_letters = [it["fixed_correct"] for it in items if "fixed" in it]
    free = [it for it in items if "fixed" not in it]
    target = list(L) * 16
    for f in fixed_letters:
        if f in target:
            target.remove(f)
    target = target[: len(free)]
    while len(target) < len(free):
        target.append(rnd.choice(L))
    rnd.shuffle(target)
    k = 0
    qs, gcount, gmap = [], Counter(), {}
    for pos, it in enumerate(items, 1):
        if "fixed" in it:
            texts, correct = it["fixed"], it["fixed_correct"]
            mp = {a: a.lower() for a in "ABCDE"}
        else:
            correct = target[k]; k += 1
            d = [x for i, x in enumerate(it["opts"]) if i != it["ci"]]
            rnd.shuffle(d)
            texts = [it["opts"][it["ci"]] if letter == correct else d.pop() for letter in L]
            # eski harf -> yeni harf
            mp = {}
            for oldi, old in enumerate("ABCDE"):
                mp[old] = L[texts.index(it["opts"][oldi])]
        expl = remap_expl(it["expl"], mp)
        group = None
        if it["group_src"]:
            key = it["group_src"]
            if key not in gmap:
                gcount[key[0]] += 1
                gmap[key] = f"{key[0]}{gcount[key[0]]}"
            group = gmap[key]
        qs.append(dict(position=pos, category=it["cat"], group=group, passage=it["passage"], question_text=it["text"],
                       options=[{"id": L[i], "text": t} for i, t in enumerate(texts)], correct=correct, explanation=expl))
    return dict(exam_type=exam_type, lang=lang, field=field, mock_no=n, source="gemini-user", questions=qs), []


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--dry", action="store_true")
    a = ap.parse_args()
    src = Path(a.src)
    report = {}
    OUT.mkdir(parents=True, exist_ok=True)
    for track, (rel, et, field, lang) in TRACKS.items():
        res, files = collect(src / rel)
        for n, raw in extra_exams(track).items():  # klasörde olmayan/eksik denemeler (Claude yazımı)
            res.setdefault(n, raw)
            files.setdefault(n, {"claude-yazimi"})
        rep = {}
        seen_global = {}
        for n in sorted(k for k in res if k):
            raw = res[n]
            sig_set = {q_sig(q) for q in raw}
            # aynı numaralı denemeye ait kopya dosyalar (ör. YDS 11-25 = 4. deneme) tekrar eklenmiş olabilir
            if len(raw) > 80 and len(sig_set) <= 80:
                uniq, seen = [], set()
                for q in raw:
                    s = (q.get("question_number"), q_sig(q))
                    if s not in seen:
                        seen.add(s); uniq.append(q)
                raw = uniq
            raw = patch_raw(track, n, raw)
            doc, probs = build_exam(track, n, raw, et, field, lang)
            if doc is None:
                rep[n] = {"durum": "atlandı", "neden": probs[:6], "toplam_sorun": len(probs), "dosyalar": sorted(files[n])}
                continue
            if et == "yds":
                want = {c: k for c, k, _ in blueprint_for("yds")}
                got = Counter(q["category"] for q in doc["questions"])
                if dict(got) != want:
                    diff = {c: f"{got.get(c, 0)}/{want.get(c, 0)}" for c in set(got) | set(want) if got.get(c, 0) != want.get(c, 0)}
                    rep[n] = {"durum": "atlandı", "neden": [f"YDS dağılımı şablona uymuyor (bulunan/olması gereken): {diff}"], "dosyalar": sorted(files[n])}
                    continue
                if n == 1 and lang == "en":
                    rep[n] = {"durum": "atlandı", "neden": ["yds-en-01 sistemde zaten var (çakışma)"], "dosyalar": sorted(files[n])}
                    continue
            name = f"{et}-{lang}-{n:02d}" if et == "yds" else f"{et}-{lang}-{field}-{n:02d}"
            cats = Counter(q["category"] for q in doc["questions"])
            rep[n] = {"durum": "aktarıldı", "dosya": name + ".json", "kategoriler": dict(cats), "dosyalar": sorted(files[n])}
            if not a.dry:
                (OUT / f"{name}.json").write_text(json.dumps(doc, ensure_ascii=False, indent=2), encoding="utf-8")
        report[track] = rep
    (HERE / "mockgen").mkdir(exist_ok=True)
    (HERE / "mockgen" / "import_raporu.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    for tr, rep in report.items():
        ok = [n for n, r in rep.items() if r["durum"] == "aktarıldı"]
        print(tr, "aktarıldı:", ok, "| atlandı:", {n: r["neden"][:1] for n, r in rep.items() if r["durum"] != "aktarıldı"})


if __name__ == "__main__":
    main()
