"""Kompakt soru tanımlarından mock_exams JSON'u üretir (doğru şık harfi otomatik dengelenir).
Kullanım: python scripts/mockgen/<veri>.py  (veri dosyası mockbuild'i import eder)
"""
import json
import random
from pathlib import Path

L = "abcde"
OUT = Path(__file__).resolve().parent.parent.parent / "app" / "data" / "mock_exams"


class Exam:
    def __init__(self, exam_type, field, mock_no, lang="en"):
        self.meta = dict(exam_type=exam_type, lang=lang, field=field, mock_no=mock_no, source="claude-authored")
        self.items = []  # dict: cat, text, ans, dists, expl, group, passage, fixed(list opts), fixed_correct

    def q(self, cat, text, ans, dists, expl, group=None, passage=None):
        assert len(dists) == 4, (text, dists)
        self.items.append(dict(cat=cat, text=text, ans=ans, dists=dists, expl=expl, group=group, passage=passage))

    def cloze(self, gid, passage, items):
        assert len(items) == 5
        for i, (ans, d, ex) in enumerate(items, 1):
            self.q("cloze", f"Blank ({i})", ans, d, ex, gid, passage)

    def reading(self, gid, passage, items):
        assert len(items) == 5
        for (t, ans, d, ex) in items:
            self.q("reading", t, ans, d, ex, gid, passage)

    def irrelevant(self, sentences, idx, expl):
        assert len(sentences) == 5
        romans = ["I", "II", "III", "IV", "V"]
        passage = "\n".join(f"({romans[i]}) {s}" for i, s in enumerate(sentences))
        self.items.append(dict(cat="irrelevant_sentence", text="Which one of the numbered sentences disrupts the flow of the paragraph?",
                               passage=passage, group=None, expl=expl, fixed=romans, fixed_correct=L[idx]))

    def save(self, name, seed=None):
        rnd = random.Random(seed or name)
        pool = list(L) * (len(self.items) // 5 + 1)
        fixed_letters = [it["fixed_correct"] for it in self.items if "fixed" in it]
        free = [it for it in self.items if "fixed" not in it]
        target = list(L) * 16
        for f in fixed_letters:
            target.remove(f)
        target = target[:len(free)]
        # tamamlama: eksikse rastgele harf ekle
        while len(target) < len(free):
            target.append(rnd.choice(L))
        rnd.shuffle(target)
        qs = []
        k = 0
        for pos, it in enumerate(self.items, 1):
            if "fixed" in it:
                opts = [{"id": L[i], "text": t} for i, t in enumerate(it["fixed"])]
                correct = it["fixed_correct"]
            else:
                correct = target[k]; k += 1
                d = it["dists"][:]; rnd.shuffle(d)
                texts = []
                for letter in L:
                    texts.append(it["ans"] if letter == correct else d.pop())
                opts = [{"id": L[i], "text": t} for i, t in enumerate(texts)]
            qs.append(dict(position=pos, category=it["cat"], group=it["group"], passage=it["passage"],
                           question_text=it["text"], options=opts, correct=correct, explanation=it["expl"]))
        doc = dict(self.meta, questions=qs)
        OUT.mkdir(parents=True, exist_ok=True)
        p = OUT / f"{name}.json"
        p.write_text(json.dumps(doc, ensure_ascii=False, indent=2), encoding="utf-8")
        print("yazıldı:", p)
