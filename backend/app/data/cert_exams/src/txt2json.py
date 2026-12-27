"""Kisa metin bicimini build_cert_mock.py'nin bekledigi JSON'a cevirir.
Kullanim: python txt2json.py ielts 2   (ielts-2/reading.txt, listening.txt, writing.txt -> .json)
reading/listening.txt:
  === key | Baslik
  <pasaj satirlari>
  ---
  T|tag|T/F/N veya Y/N/G|soru|aciklama          (tfng: T,F,N  ynng: Y,N,G)
  Q|tag|a-d|soru|sec1|sec2|sec3|sec4|aciklama   (3-4 secenek)
writing.txt:
  === W | dakika | min_kelime
  PROMPT: ...
  DATA:   (sonraki satirlar RUBRIC:'a kadar)
  RUBRIC: (her satir '- ' ile)
  MODEL:  (kalan satirlar)
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TF = {"T": "a", "F": "b", "N": "c", "Y": "a", "G": "c"}


def parse_rl(path):
    groups, cur, mode = [], None, "pass"
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.rstrip()
        if line.startswith("==="):
            key, _, title = line[3:].partition("|")
            cur = {"key": key.strip(), "title": title.strip(), "passage": "", "qs": []}
            groups.append(cur); mode = "pass"; continue
        if cur is None or not line.strip():
            if cur is not None and mode == "pass" and cur["passage"]:
                cur["passage"] += "\n"
            continue
        if line.strip() == "---":
            mode = "qs"; cur["passage"] = cur["passage"].strip(); continue
        if mode == "pass":
            cur["passage"] += line + "\n"; continue
        p = [x.strip() for x in line.split("|")]
        if p[0] == "T":
            _, tag, ans, q, e = p
            if tag not in ("tfng", "ynng"):
                raise SystemExit(f"{path}: T satiri icin etiket tfng/ynng olmali: {line[:60]}")
            o = ["True", "False", "Not Given"] if tag == "tfng" else ["Yes", "No", "Not Given"]
            cur["qs"].append({"q": q, "o": o, "c": TF[ans], "e": e, "t": tag})
        elif p[0] == "Q":
            tag, c, q = p[1], p[2], p[3]
            e = p[-1]; o = p[4:-1]
            cur["qs"].append({"q": q, "o": o, "c": c, "e": e, "t": tag})
        else:
            raise SystemExit(f"{path}: taninmayan satir: {line[:60]}")
    return {"groups": groups}


def parse_w(path):
    tasks, cur, field = [], None, None
    for raw in path.read_text(encoding="utf-8").splitlines():
        if raw.startswith("==="):
            _, mins, mw = [x.strip() for x in raw[3:].split("|")]
            cur = {"prompt": "", "data": "", "min_words": int(mw), "minutes": int(mins), "rubric": [], "model": ""}
            tasks.append(cur); field = None; continue
        for k in ("PROMPT:", "DATA:", "RUBRIC:", "MODEL:"):
            if raw.startswith(k):
                field = k[:-1].lower(); raw = raw[len(k):].strip(); break
        if cur is None or field is None:
            continue
        if field == "rubric":
            if raw.strip().startswith("- "):
                cur["rubric"].append(raw.strip()[2:])
        else:
            cur[field] += raw + "\n"
    for t in tasks:
        t["prompt"] = t["prompt"].strip(); t["data"] = t["data"].strip() or None; t["model"] = t["model"].strip()
    return {"tasks": tasks}


def main(exam, no):
    d = ROOT / f"{exam}-{no}"
    for sec in ("reading", "listening", "structure"):
        if (d / f"{sec}.txt").exists():
            (d / f"{sec}.json").write_text(json.dumps(parse_rl(d / f"{sec}.txt"), ensure_ascii=False, indent=1), encoding="utf-8")
    if (d / "writing.txt").exists():
        (d / "writing.json").write_text(json.dumps(parse_w(d / "writing.txt"), ensure_ascii=False, indent=1), encoding="utf-8")
    print("txt2json tamam")


if __name__ == "__main__":
    main(sys.argv[1], int(sys.argv[2]))
