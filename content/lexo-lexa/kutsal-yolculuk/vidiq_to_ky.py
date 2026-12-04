#!/usr/bin/env python3
"""vidIQ (ElevenLabs) ile uretilen Turkce satir sesini kitap formatina cevirir.

vidiq_voiceover_generate(scriptLines=[baslik, cumle1, cumle2, ...]) tek bir mp3 + satir baslangic saniyeleri verir.
Bu betik mp3'u satirlara boler, EN hattiyla ayni aralarla (cumle 0.30 sn, paragraf 0.80 sn, baslik 1.00 sn) yeniden birlestirir ve
audio/tr/sNNeMM.mp3 + season-NN.audio.tr.json (cumle zaman damgalari) yazar. Hikaye 1/EN ses formatiyla birebir ayni.

Kullanim:  python vidiq_to_ky.py job.json [job2.json ...]
job.json:  {"season":10,"episode":1,"audioUrl":"https://...mp3","total":75.755,"starts":[0,3.16,...]}
           starts[0] = baslik satiri, starts[1:] = cumleler (season-NN.tr.json sirasiyla).
"""
import json, pathlib, shutil, subprocess, sys, tempfile, urllib.request

HERE = pathlib.Path(__file__).parent
GAP_SENT, GAP_PAR, GAP_TITLE = 0.30, 0.80, 1.00
SR, BR = 24000, "48k"


def run(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def dur(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True)
    return float(r.stdout.strip())


def silence(path, sec):
    run("ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono", "-t", f"{sec}", "-c:a", "libmp3lame", "-b:a", BR, str(path))


def process(job):
    s, e = job["season"], job["episode"]
    tag = f"s{s:02d}e{e:02d}"
    ch = next(c for c in json.loads((HERE / f"season-{s:02d}.tr.json").read_text(encoding="utf-8"))["chapters"] if c["episode"] == e)
    layout = [(pi, si, si == len(par) - 1) for pi, par in enumerate(ch["paragraphs"]) for si in range(len(par))]
    starts, total = job["starts"], job["total"]
    if len(starts) != len(layout) + 1:
        sys.exit(f"{tag}: {len(starts)} satir geldi, {len(layout) + 1} bekleniyordu")
    ends = starts[1:] + [total]
    tmp = pathlib.Path(tempfile.mkdtemp(prefix=tag))
    src = tmp / "full.mp3"
    urllib.request.urlretrieve(job["audioUrl"], src)

    def cut(i):
        out = tmp / f"c{i:03d}.mp3"
        run("ffmpeg", "-y", "-i", str(src), "-ss", f"{starts[i]:.3f}", "-t", f"{ends[i] - starts[i]:.3f}",
            "-ar", str(SR), "-ac", "1", "-c:a", "libmp3lame", "-b:a", BR, str(out))
        return out

    pieces, timeline, t = [], [], 0.0

    def add(p):
        nonlocal t
        pieces.append(p); t += dur(p)

    add(cut(0)); timeline.append(dict(kind="title", start=0.0, end=round(t, 3)))
    g = tmp / "gt.mp3"; silence(g, GAP_TITLE); add(g)
    for i, (pi, si, last) in enumerate(layout, 1):
        start = t
        add(cut(i))
        timeline.append(dict(kind="sentence", p=pi, s=si, start=round(start, 3), end=round(t, 3)))
        g = tmp / f"g{i:03d}.mp3"; silence(g, GAP_PAR if last else GAP_SENT); add(g)
    lst = tmp / "list.txt"
    lst.write_text("".join(f"file '{x.as_posix()}'\n" for x in pieces), encoding="utf-8")
    outdir = HERE / "audio" / "tr"; outdir.mkdir(parents=True, exist_ok=True)
    final = outdir / f"{tag}.mp3"
    run("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c:a", "libmp3lame", "-b:a", "64k", "-ar", str(SR), "-ac", "1", str(final))
    secs = dur(final)
    shutil.rmtree(tmp, ignore_errors=True)
    mp = HERE / f"season-{s:02d}.audio.tr.json"
    meta = json.loads(mp.read_text(encoding="utf-8")) if mp.exists() else {}
    meta[tag] = dict(file=f"{tag}.mp3", seconds=round(secs, 2), timeline=timeline)
    mp.write_text(json.dumps(meta, indent=1), encoding="utf-8")
    print(f"ok tr {tag} {ch['title']} | {secs:.0f} sn | {len(layout)} cumle")


if __name__ == "__main__":
    for f in sys.argv[1:]:
        process(json.loads(pathlib.Path(f).read_text(encoding="utf-8")))
