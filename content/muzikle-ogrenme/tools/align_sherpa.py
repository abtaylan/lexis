"""Sarki sozlerini audio.mp3 ile hizalar (sherpa-onnx + NeMo parakeet CTC, internetsiz modelle).
align.py (faster-whisper) ile ayni cikti semasi: lines[].start/end/check, words[].
Kullanim: python align_sherpa.py <model_dizini> <sarki klasoru> [<sarki klasoru> ...]
Model: sherpa-onnx-nemo-parakeet_tdt_ctc_110m-en-36000-int8 (GitHub releases/asr-models)."""
import json, re, sys, subprocess, tempfile, unicodedata
from pathlib import Path
import numpy as np, soundfile as sf, sherpa_onnx
from difflib import SequenceMatcher


def norm(w):
    return re.sub(r"[^\w]", "", unicodedata.normalize("NFKC", w).lower())


def hear(rec, wav):
    a, sr = sf.read(wav, dtype="float32")
    CH, OV = 40 * sr, 4 * sr
    toks = []
    pos = 0
    while pos < len(a):
        seg = a[pos:pos + CH + OV]
        s = rec.create_stream(); s.accept_waveform(sr, seg); rec.decode_stream(s)
        r = s.result
        base = pos / sr
        for t, ts in zip(r.tokens, r.timestamps):
            T = base + ts
            if pos > 0 and ts < OV / sr * 0.5 + 0.0 and False:
                continue
            toks.append((t, T))
        pos += CH
    # tekrar eden (overlap) tokenlari ayikla: ayni zaman +-0.3sn ve ayni token
    toks.sort(key=lambda x: x[1])
    ded = []
    for t, T in toks:
        if ded and ded[-1][0] == t and abs(ded[-1][1] - T) < 0.3:
            continue
        ded.append((t, T))
    words = []
    for t, T in ded:
        if t.startswith(" ") or not words:
            words.append([t.strip(), T, T + 0.2])
        else:
            words[-1][0] += t
            words[-1][2] = T + 0.2
    out = []
    for w, s0, e0 in words:
        n = norm(w)
        if n:
            out.append((n, s0, e0))
    for i in range(len(out) - 1):
        if out[i][2] > out[i + 1][1]:
            out[i] = (out[i][0], out[i][1], out[i + 1][1])
    return out


def sim(a, b):
    if a == b:
        return 2
    r = SequenceMatcher(None, a, b).ratio()
    return 1 if r >= 0.6 else -1


def nw(A, B):
    n, m = len(A), len(B)
    S = np.zeros((n + 1, m + 1), dtype=np.float32)
    S[:, 0] = -np.arange(n + 1); S[0, :] = -np.arange(m + 1)
    P = np.zeros((n + 1, m + 1), dtype=np.int8)
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            d = S[i - 1, j - 1] + sim(A[i - 1], B[j - 1]); u = S[i - 1, j] - 1; l = S[i, j - 1] - 1
            if d >= u and d >= l: S[i, j], P[i, j] = d, 0
            elif u >= l: S[i, j], P[i, j] = u, 1
            else: S[i, j], P[i, j] = l, 2
    i, j, pairs = n, m, {}
    while i > 0 and j > 0:
        if P[i, j] == 0:
            if sim(A[i - 1], B[j - 1]) > 0: pairs[i - 1] = j - 1
            i -= 1; j -= 1
        elif P[i, j] == 1: i -= 1
        else: j -= 1
    return pairs


def align(rec, folder):
    d = Path(folder)
    data = json.loads((d / "lyrics.json").read_text(encoding="utf-8"))
    with tempfile.TemporaryDirectory() as tmp:
        wav = f"{tmp}/a.wav"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(d / "audio.mp3"), "-ar", "16000", "-ac", "1", wav], check=True)
        heard = hear(rec, wav)
        dur = sf.info(wav).duration
    toks = []
    for ln in data["lines"]:
        for raw in ln["text"].split():
            if norm(raw):
                toks.append((norm(raw), raw.strip(",.!?;:"), ln["i"]))
    pairs = nw([t[0] for t in toks], [h[0] for h in heard])
    times = [None] * len(toks)
    for i, j in pairs.items():
        times[i] = (heard[j][1], heard[j][2])
    matched = [t is not None for t in times]
    i = 0
    while i < len(times):
        if times[i] is None:
            j = i
            while j < len(times) and times[j] is None: j += 1
            lo = times[i - 1][1] if i > 0 else 0.0
            hi = times[j][0] if j < len(times) else dur
            step = (hi - lo) / (j - i + 1) if hi > lo else 0.3
            for k in range(i, j):
                s = lo + step * (k - i + 0.5)
                times[k] = (round(s, 2), round(s + step, 2))
            i = j
        else:
            i += 1
    words = [{"w": t[1], "line": t[2], "start": round(times[k][0], 2), "end": round(times[k][1], 2), "matched": matched[k]} for k, t in enumerate(toks)]
    for ln in data["lines"]:
        ws = [w for w in words if w["line"] == ln["i"]]
        if not ws: ln["check"] = True; continue
        ln["start"], ln["end"] = ws[0]["start"], ws[-1]["end"]
        ln["check"] = (sum(w["matched"] for w in ws) / len(ws)) < 0.6
    for w in words: w.pop("matched")
    data["words"] = words
    data["align_tool"] = "sherpa-onnx nemo parakeet ctc 110m (offline)"
    (d / "lyrics.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    bad = [ln["i"] for ln in data["lines"] if ln["check"]]
    print(f"{d.name}: {len(words)} kelime, eslesme {sum(matched)/len(matched):.0%}, supheli satir {len(bad)}/{len(data['lines'])}", flush=True)
    return sum(matched) / len(matched)


if __name__ == "__main__":
    md = sys.argv[1].rstrip("/") + "/"
    rec = sherpa_onnx.OfflineRecognizer.from_nemo_ctc(md + "model.int8.onnx", md + "tokens.txt", num_threads=4)
    for f in sys.argv[2:]:
        align(rec, f)
