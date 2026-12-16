"""YouTube yukleme bilgisi uretici (baslik, aciklama, etiketler, oynatma listesi).
Kullanim: python content/muzikle-ogrenme/tools/make_youtube_meta.py en-b1-101-a-light-within [...]
Cikti: clips/<id>/youtube.md  (kanaldaki mevcut videolarla ayni kalip)
"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
NAME = {"A1": "Beginner", "A2": "Elementary", "B1": "Intermediate", "B2": "Upper-Intermediate"}
LEVEL_TR = {"A1": "başlangıç", "A2": "temel", "B1": "orta", "B2": "orta-üstü"}
PLAYLIST = {k: f"Lexis Müzikle Öğren – {k} ({v})" for k, v in NAME.items()}
TAGS = ["lexis", "dil öğrenme", "kelime öğrenme", "İngilizce", "vocabulary", "language learning", "english songs",
        "learn english with music", "{lv} english", "{nm} english", "english lyrics", "müzikle ingilizce öğren",
        "ingilizce şarkılar", "sing along", "{t}"]


def mmss(s):
    s = int(s); return f"{s // 60}:{s % 60:02d}"


def chapters(lines):
    seen = {}
    for l in lines: seen[l["text"][:22].lower()] = seen.get(l["text"][:22].lower(), 0) + 1
    n = len(lines); step = 4
    starts = list(range(0, n, step))
    if len(starts) > 1 and n - starts[-1] < 2: starts.pop()
    out, v = [], 0
    for k, i in enumerate(starts):
        chorus = seen[lines[i]["text"][:22].lower()] > 1 and k > 0
        if chorus: label = "Chorus"
        else: v += 1; label = f"Verse {v}"
        t = 0 if k == 0 else lines[i]["start"]
        out.append(f"{mmss(t)} {label} - {lines[i]['text'].rstrip(',.;')}")
    return out


def make(song):
    folder = ROOT / song.split("-")[0] / song
    d = json.loads((folder / "lyrics.json").read_text(encoding="utf-8"))
    lv, t, ttr = d["level"], d["title"], d.get("title_tr", "")
    nm, ltr = NAME[lv], LEVEL_TR[lv]
    title = f"{t} – Beautiful {lv} English Song (Turkish Subtitles)"
    desc = f"""{t} — {ttr}
{lv} ({nm}) English song with English lyrics and Turkish translation.
{lv} ({nm}) seviye İngilizce şarkı — İngilizce söz ve Türkçe çeviri.

Learn English with music! Original lyrics written by Lexis, music AI-generated (Suno). Sing along and learn new words.
Müzikle İngilizce öğren! Sözler Lexis'e aittir, müzik yapay zekâ ile üretilmiştir.

Play the fill-in-the-blank song games for free / Şarkı oyunlarını ücretsiz oyna: https://lexiswords.com
Lexis on social media / Sosyal medya: @lexisappinfo

Learn English through songs: this {lv} {nm.lower()} English song "{t}" has English lyrics, Turkish subtitles and useful vocabulary for English learners. Sing along, read the lyrics, learn new English words and improve your listening, pronunciation and reading.
{lv} {ltr} seviye İngilizce şarkıyla İngilizce öğren: Türkçe altyazılı, sözlü, yeni kelimelerle İngilizce öğrenme.

""" + "\n".join(chapters(d["lines"])) + f"""

AI disclosure: the music and vocals in this video are AI-generated.

#LearnEnglish #EnglishSongs #{lv} #Lexis #MüzikleÖğren"""
    tags = [x.format(lv=lv.lower(), nm=nm.lower(), t=t.lower()) for x in TAGS]
    md = f"# {song}\n\n**Başlık:** {title}\n\n**Oynatma listesi:** {PLAYLIST[lv]}\n\n**Etiketler:** {', '.join(tags)}\n\n**Küçük resim:** thumb.png\n\n**Açıklama:**\n\n```\n{desc}\n```\n"
    (ROOT / "clips" / song / "youtube.md").write_text(md, encoding="utf-8"); print(song, "ok")


if __name__ == "__main__":
    for s in sys.argv[1:]: make(s)
