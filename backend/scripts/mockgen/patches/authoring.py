"""Claude'un yazdığı soruları Gemini ham biçimine (import_exam_folder.py girdisi) çevirir.
Doğru şık hep A'ya konur; içe aktarıcı şıkları karıştırıp harfleri dengeler (her harf 16 kez)."""
L = "ABCDE"
ROM = ["I", "II", "III", "IV", "V"]


def q(num, typ, stem, ok, ds, ex, passage=""):
    assert len(ds) == 4, (num, stem[:40])
    return dict(question_number=num, question_type=typ, passage=passage, stem=stem,
                options=dict(zip(L, [ok] + list(ds))), correct_answer="A", explanation=ex)


def irr(num, sents, odd, ex):
    """sents: 5 cümle; odd: anlam bütünlüğünü bozan cümlenin numarası (1-5)."""
    assert len(sents) == 5 and 1 <= odd <= 5
    passage = " ".join(f"({r}) {s}" for r, s in zip(ROM, sents))
    return dict(question_number=num, question_type="irrelevant_sentence", passage=passage, stem="",
                options=dict(zip(L, ROM)), correct_answer=L[odd - 1], explanation=ex)


def reading(num0, passage, items):
    """items: [(soru, doğru, [4 çeldirici], açıklama), ...] -> ardışık reading soruları"""
    return [q(num0 + i, "reading", st, ok, ds, ex, passage) for i, (st, ok, ds, ex) in enumerate(items)]


def cloze(num0, passage, items):
    """items: [(doğru, [4 çeldirici], açıklama) x5]; boşluklar metinde (1)..(5)"""
    return [q(num0 + i, "cloze", f"Blank ({i + 1})", ok, ds, ex, passage) for i, (ok, ds, ex) in enumerate(items)]
