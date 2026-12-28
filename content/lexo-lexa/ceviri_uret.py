#!/usr/bin/env python3
"""Toplu makine cevirisi: canlidaki EN bolumleri -> cartoon_book_chapter_translations (tum hikayeler, tek dil).
Ucretsiz Google Translate ucu (resmi olmayan). Cumle cumle cevirir, boylece ses hizasi bozulmaz.
Satiri olan bolume dokunmaz (elle yapilan ceviri korunur, kaldigi yerden devam eder). Yeni satir yayinsizdir.
  python ceviri_uret.py --dil de
Gerekli: SUPABASE_URL, SUPABASE_SERVICE_KEY."""
import argparse, json, sys, time, urllib.error, urllib.parse, urllib.request
from kitap_ses import DILLER, SERIES, T_TABLE, api

GOOGLE = {"zh": "zh-CN"}
BEKLE = 3.0  # istekler arasi saniye; ucun hiz sinirina uymak icin


class HizSiniri(Exception):
    pass


def istek(text, dil):
    q = urllib.parse.urlencode({"client": "gtx", "sl": "en", "tl": GOOGLE.get(dil, dil), "dt": "t"})
    req = urllib.request.Request("https://translate.googleapis.com/translate_a/single?" + q,
                                 data=urllib.parse.urlencode({"q": text}).encode(),
                                 headers={"User-Agent": "Mozilla/5.0"})
    time.sleep(BEKLE)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return "".join(s[0] for s in json.loads(r.read())[0] if s[0])
        except urllib.error.HTTPError as e:
            if e.code == 429:  # sinir doldu: israr etme, sonraki zamanlanmis calistirma devam eder
                raise HizSiniri
            if attempt == 2:
                raise
            time.sleep(10)
        except Exception:
            if attempt == 2:
                raise
            time.sleep(10)


def cevir(satirlar, dil, iste=istek):
    """Satir listesini ayni sirada ve sayida cevirir; toplu istek satir sayisini bozarsa tek tek dener."""
    gruplar, grup, boy = [], [], 0
    for s in (" ".join(x.split()) for x in satirlar):
        if grup and boy + len(s) > 3500:
            gruplar.append(grup); grup, boy = [], 0
        grup.append(s); boy += len(s) + 1
    if grup:
        gruplar.append(grup)
    out = []
    for g in gruplar:
        sonuc = [x.strip() for x in iste("\n".join(g), dil).strip().split("\n")]
        if len(sonuc) != len(g) or not all(sonuc):
            sonuc = [iste(x, dil).strip() for x in g]
        if not all(sonuc):
            raise RuntimeError("bos ceviri")
        out += sonuc
    return out


def bolum_cevir(c, dil, iste=istek):
    satirlar = [c["title"]]
    satirlar += [s["text"] for p in c["paragraphs"] for s in p]
    for w in c["words"] or []:
        satirlar += [w["type"], w["definition"]]
    for q in c["quiz"] or []:
        satirlar += [q["question"], *q["options"]]
    it = iter(cevir(satirlar, dil, iste))
    title = next(it)
    paragraphs = [[{"text": next(it)} for _ in p] for p in c["paragraphs"]]
    words = [dict(w, type=next(it), definition=next(it)) for w in c["words"] or []]
    quiz = []
    for q in c["quiz"] or []:
        question = next(it)
        options = [next(it) for _ in q["options"]]
        quiz.append(dict(question=question, options=options, correct=options[q["options"].index(q["correct"])]))
    return dict(title=title, paragraphs=paragraphs, words=words, quiz=quiz)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dil", required=True, choices=list(DILLER))
    dil = ap.parse_args().dil
    yapilan, hata = 0, 0
    for series in SERIES:
        for b in api("GET", f"/rest/v1/cartoon_books?series=eq.{series}&select=id,season&order=season") or []:
            chs = api("GET", f"/rest/v1/cartoon_book_chapters?book_id=eq.{b['id']}"
                             "&select=id,episode,title,paragraphs,words,quiz&order=episode") or []
            ids = ",".join(c["id"] for c in chs)
            var = {r["chapter_id"] for r in api("GET", f"{T_TABLE}?lang=eq.{dil}&chapter_id=in.({ids})&select=chapter_id") or []} if chs else set()
            for c in chs:
                if c["id"] in var or not c["paragraphs"]:
                    continue
                tag = f"{series} s{b['season']:02d}e{c['episode']:02d}"
                try:
                    row = bolum_cevir(c, dil)
                except HizSiniri:
                    print(f"Hiz siniri (429): {yapilan} bolum cevrildi, kalani sonraki calistirmada.")
                    return
                except Exception as e:
                    hata += 1
                    print("HATA", tag, e, flush=True)
                    if hata >= 5:
                        sys.exit("5 bolum hata verdi (hiz siniri olabilir), sonraki calistirmada devam edilir.")
                    continue
                api("POST", f"{T_TABLE}?on_conflict=chapter_id,lang", dict(row, chapter_id=c["id"], lang=dil),
                    {"Prefer": "resolution=ignore-duplicates"})
                yapilan += 1
                print("ok", tag, flush=True)
    print(f"Ceviri bitti ({dil}): {yapilan} yeni bolum, {hata} hata")


if __name__ == "__main__":
    main()
