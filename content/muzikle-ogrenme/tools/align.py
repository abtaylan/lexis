"""Sarki sozlerini audio.mp3 ile hizalar (kelime zaman damgasi).

Kullanim (PowerShell, repo kokunden):
  pip install faster-whisper
  python content/muzikle-ogrenme/tools/align.py content/muzikle-ogrenme/en/en-a1-001-morning

Girdi : <klasor>/audio.mp3 + <klasor>/lyrics.json (lines[].text, lang)
Cikti : lyrics.json icinde lines[].start/end ve words[] guncellenir.
Eslesme orani dusuk satirlar "check": true ile isaretlenir (elle duzeltme).
"""
import json, re, sys, difflib, unicodedata
from pathlib import Path


def norm(w: str) -> str:
    w = unicodedata.normalize("NFKC", w).lower()
    return re.sub(r"[^\w]", "", w)


def main(folder: str, model_size: str = "small"):
    from faster_whisper import WhisperModel

    d = Path(folder)
    data = json.loads((d / "lyrics.json").read_text(encoding="utf-8"))
    model = WhisperModel(model_size, compute_type="int8")
    segs, _ = model.transcribe(str(d / data.get("audio", "audio.mp3")),
                               language=data["lang"], word_timestamps=True)
    heard = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]

    toks = []  # (norm, orijinal, satir_i)
    for ln in data["lines"]:
        for raw in ln["text"].split():
            if norm(raw):
                toks.append((norm(raw), raw.strip(",.!?;:"), ln["i"]))

    sm = difflib.SequenceMatcher(None, [t[0] for t in toks], [h[0] for h in heard], autojunk=False)
    times = [None] * len(toks)
    for a, b, n in sm.get_matching_blocks():
        for k in range(n):
            times[a + k] = (heard[b + k][1], heard[b + k][2])
    matched = [t is not None for t in times]

    # eslesmeyenleri komsular arasinda dagit
    i = 0
    while i < len(times):
        if times[i] is None:
            j = i
            while j < len(times) and times[j] is None:
                j += 1
            lo = times[i - 1][1] if i > 0 else 0.0
            hi = times[j][0] if j < len(times) else (heard[-1][2] if heard else lo)
            step = (hi - lo) / (j - i + 1) if hi > lo else 0.3
            for k in range(i, j):
                s = lo + step * (k - i + 0.5)
                times[k] = (round(s, 2), round(s + step, 2))
            i = j
        else:
            i += 1

    words = [{"w": t[1], "line": t[2], "start": round(times[k][0], 2),
              "end": round(times[k][1], 2), "matched": matched[k]}
             for k, t in enumerate(toks)]
    for ln in data["lines"]:
        ws = [w for w in words if w["line"] == ln["i"]]
        ln["start"], ln["end"] = ws[0]["start"], ws[-1]["end"]
        ratio = sum(w["matched"] for w in ws) / len(ws)
        ln["check"] = ratio < 0.7
    for w in words:
        w.pop("matched")
    data["words"] = words
    (d / "lyrics.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    bad = [ln["i"] for ln in data["lines"] if ln["check"]]
    print(f"{len(words)} kelime, genel eslesme {sum(matched)/len(matched):.0%}; elle kontrol: {bad or 'yok'}")


if __name__ == "__main__":
    main(sys.argv[1], *(sys.argv[2:3]))
