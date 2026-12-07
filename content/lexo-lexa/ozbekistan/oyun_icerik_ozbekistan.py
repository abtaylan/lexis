"""Hikâye 5 Özbekistan (S37-S45) kelime/cümle/hikâye içeriğini oyun havuzuna ekler.
YAYIN ÖNCESİ BEKLER: oyun havuzu yayın durumuna bakmaz (kelimeler hemen oyuna girer). Bu yüzden varsayılan KURU ÇALIŞMA: yalnız rapor verir.
Kullanım (repo kökünden):
  python content/lexo-lexa/ozbekistan/oyun_icerik_ozbekistan.py          # rapor, dosyaya yazmaz
  python content/lexo-lexa/ozbekistan/oyun_icerik_ozbekistan.py --yaz    # yayın günü: oyun havuzuna yazar
Hedef: backend/app/data/lexo_game_content.json (yalnız S37-S45 yeniden üretilir; diğer sezonlar korunur)."""
import json, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
TARGET = HERE.parents[2] / "backend" / "app" / "data" / "lexo_game_content.json"
FIRST_KY, LAST_KY = 37, 45


def main():
    g = json.loads(TARGET.read_text(encoding="utf-8"))
    g["words"] = [w for w in g["words"] if not FIRST_KY <= w["season"] <= LAST_KY]
    g["stories"] = [s for s in g["stories"] if not FIRST_KY <= s["season"] <= LAST_KY]
    nw = ns = ncloze = 0
    for sn in range(37, 46):
        if not (HERE / f"season-{sn}.json").exists():
            continue  # henuz yazilmamis sezonlar atlanir
        data = json.loads((HERE / f"season-{sn}.json").read_text(encoding="utf-8"))
        for ch in data["chapters"]:
            sents = [s for p in ch["paragraphs"] for s in p]
            for w in ch["words"]:
                cloze = full = None
                for s in sents:
                    for a, b, key in s["highlights"]:
                        if key == w["word"] and s["text"][a:b].lower() == w["word"].lower() and 4 <= len(s["text"].split()) <= 22 and s["text"].count('"') % 2 == 0:
                            cloze = s["text"][:a] + "____" + s["text"][b:]
                            full = s["text"]
                            break
                    if cloze:
                        break
                row = {"word": w["word"], "definition": w["definition"], "type": w["type"],
                       "season": ch["season"], "episode": ch["episode"], "level": ch["level"]}
                if cloze:
                    row["cloze"], row["full"] = cloze, full
                    ncloze += 1
                g["words"].append(row)
                nw += 1
            g["stories"].append({"season": ch["season"], "episode": ch["episode"], "title": ch["title"],
                                 "lines": [s["text"] for s in sents]})
            ns += 1
    if "--yaz" not in sys.argv:
        print("KURU CALISMA (yazilmadi). Yayin gunu --yaz ile calistir.")
        print(f"kelime +{nw} (cloze'lu {ncloze}), hikaye +{ns}")
        return
    TARGET.write_text(json.dumps(g, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"kelime +{nw} (cloze'lu {ncloze}), hikaye +{ns}; toplam kelime {len(g['words'])}, hikaye {len(g['stories'])}")


if __name__ == "__main__":
    main()
