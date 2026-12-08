"""Ay 1 (Aralik 2026) Ingilizce uretim listesi: 6 mevcut sozun Suno ile yeniden uretimi + 12 yeni sarki = 18 sarki (Suno Pro: 20 indirme).

Kullanim (repo kokunden):
  python content/muzikle-ogrenme/tools/new_song.py            # listeyi ve Suno promptlarini yazar
  python content/muzikle-ogrenme/tools/new_song.py --scaffold # 12 yeni sarki icin klasor + meta.json + lyrics.json (yalniz satirlar) olusturur

Sonraki adimlar her sarki icin: Suno'da uret -> yalniz begendigini INDIR (indirme kotasi!) -> klasore audio.mp3 olarak koy
-> align.py -> (bosluk/sozluk eklenir) -> meta.json status='commercial_ok' -> seed_songs.py --apply.
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "en"

STYLE = {
    "A1": "upbeat simple children's pop, clear {v} vocal, slow-medium tempo, very clear pronunciation, repetitive chorus",
    "A2": "light acoustic pop, clear {v} vocal, medium tempo, clear enunciation, catchy chorus",
    "B1": "warm folk-pop with acoustic guitar, clear {v} vocal, medium tempo, clear enunciation",
    "B2": "modern indie pop, clear {v} vocal, medium tempo, clear enunciation, emotional chorus",
    "C1": "atmospheric indie acoustic, breathy {v} vocal, fingerpicked guitar and soft strings, medium-slow tempo, clear enunciation",
    "C2": "art-pop with piano and strings, expressive {v} vocal, slow-medium tempo, very clear enunciation",
}

# Suno'da: 'Custom' modu -> Lyrics kutusuna sozler, Styles kutusuna STYLES metni (Gemini icin prompt() kullanilir).
# (id, level, baslik, ses, satirlar) -- mevcut=True olanlar zaten klasorde (sozler lyrics.json'da); yalniz yeni ses uretilecek
NEW = [
    ("en-a1-002-family", "A1", "My Family", "female", [
        "I have a mom, I have a dad", "I have a sister, she is six", "We eat together, we are glad",
        "My family, my family, I love my family", "My brother plays, my sister sings", "My dog is big, my cat is small",
        "We live in a house with a red door", "My family, my family, I love my family"]),
    ("en-a1-003-count", "A1", "Count With Me", "male", [
        "One red apple, two blue shoes", "Three green frogs and four white cats", "Five yellow birds are in the tree",
        "Six black dogs, seven pink hats", "Count with me, one, two, three", "Count with me, it is easy",
        "Eight big hands and nine small feet", "Count with me, one, two, three"]),
    ("en-a2-002-bus", "A2", "On the Bus", "female", [
        "Today I am sitting on the bus", "The rain is falling on the window", "Last week I missed it and I was late",
        "My teacher was angry, but she smiled", "I am going to leave home earlier", "Waiting is boring but music helps",
        "Today I am sitting on the bus", "The rain is falling on the window"]),
    ("en-a2-003-dinner", "A2", "Dinner for Two", "male", [
        "I am going to cook a special dinner", "We need some rice, some fish, and tomatoes", "My sister is bringing a big cake",
        "She is better at baking than me", "Do not forget the salt, do not forget the bread", "Everyone is hungry, the table is ready",
        "I am going to cook a special dinner", "Come and sit with me tonight"]),
    ("en-b1-002-train", "B1", "Night Train Home", "female", [
        "I used to dream of leaving this small town", "I have travelled far and seen so many places",
        "If I take the night train, I will be home by dawn", "My mother will be waiting at the station",
        "I have not called her since the spring began", "Maybe she has changed, and maybe I have too",
        "If I take the night train, I will be home by dawn", "My mother will be waiting at the station"]),
    ("en-b1-003-swim", "B1", "Learning to Swim", "male", [
        "When I was young, I was afraid of water", "My father said, you will be fine, just try",
        "I have never forgotten how he held my hand", "Now I swim every morning before work",
        "Whenever I feel scared, I think of him", "The deeper I go, the braver I become",
        "Whenever I feel scared, I think of him", "The deeper I go, the braver I become"]),
    ("en-b2-002-lights", "B2", "City Lights", "female", [
        "They said the old bridge would be torn down", "I wish I had taken more photographs",
        "The lights were switched on at the end of the day", "Nobody told us it was going to change",
        "Although the streets are quiet, memories remain", "Whatever happens, this place will be remembered",
        "I wish I had taken more photographs", "Nobody told us it was going to change"]),
    ("en-b2-003-chances", "B2", "Second Chances", "male", [
        "She asked me whether I would ever come back", "I told her I would think about it carefully",
        "Had it not been for her, I would be lost", "We might have made it if we had tried harder",
        "Not everything that breaks is beyond repair", "Some doors only open from the inside",
        "Had it not been for her, I would be lost", "Not everything that breaks is beyond repair"]),
    ("en-c1-002-hindsight", "C1", "Hindsight", "female", [
        "Seldom do we notice what we are losing", "Were it not for the silence, we would never listen",
        "Little did I know the cost of staying quiet", "It is vital that we speak before the dawn",
        "Rarely has a promise weighed so heavy", "So much for the plans we made in haste",
        "Little did I know the cost of staying quiet", "It is vital that we speak before the dawn"]),
    ("en-c1-003-unfinished", "C1", "Come What May", "male", [
        "Whatever else you do, do not let it fade", "Not only did we build it, we believed it",
        "Come what may, the river finds the sea", "Having lost the map, we learned to read the stars",
        "Scarcely a word was needed to understand", "Be that as it may, the road is ours",
        "Having lost the map, we learned to read the stars", "Come what may, the river finds the sea"]),
    ("en-c2-002-palimpsest", "C2", "Palimpsest", "female", [
        "Beneath the plaster, older voices linger", "Every wall remembers what we scraped away",
        "We are palimpsests of half-forgotten summers", "Time is a patient and unsparing editor",
        "What we call progress often leaves a residue", "Memory, that unreliable archivist, keeps the score",
        "We are palimpsests of half-forgotten summers", "Time is a patient and unsparing editor"]),
    ("en-c2-003-equivocate", "C2", "Velvet Silence", "male", [
        "He spoke in riddles, wrapped in velvet silence", "A tenuous truce between the heart and reason",
        "Ambivalence is the privilege of the comfortable", "We were sanguine, then the winter tightened its grip",
        "Even the loudest certainty eventually wavers", "Let the quiet speak, for it rarely lies",
        "We were sanguine, then the winter tightened its grip", "Let the quiet speak, for it rarely lies"]),
]
REDO = ["en-a1-001-morning", "en-a2-001-saturday", "en-b1-001-letter", "en-b2-001-different", "en-c1-001-tide", "en-c2-001-paper"]


def prompt(level, voice, lines):
    return ("Make a music track. These are my own original lyrics, written by me; please sing every line exactly as written, "
            "in order, with no changes or additions. Style: " + STYLE[level].format(v=voice) + ". Lyrics: " + " / ".join(lines))


def main():
    if "--scaffold" in sys.argv:
        for sid, lvl, title, voice, lines in NEW:
            d = ROOT / sid
            if d.exists():
                print("var, atlandi:", sid); continue
            d.mkdir(parents=True)
            (d / "lyrics.json").write_text(json.dumps({
                "id": sid, "lang": "en", "level": lvl, "title": title, "audio": "audio.mp3",
                "lines": [{"i": i, "text": t} for i, t in enumerate(lines)]}, ensure_ascii=False, indent=2), encoding="utf-8")
            (d / "meta.json").write_text(json.dumps({
                "id": sid, "lang": "en", "level": lvl, "title": title,
                "lyrics_author": "Lexis (original, Claude-assisted draft)",
                "music": {"tool": "Suno Pro", "plan": "pro", "generated_at": None, "prompt": prompt(lvl, voice, lines), "download_proof": None},
                "status": "pending_audio", "native_review": {"done": False, "reviewer": None, "date": None}, "ai_disclosure": True},
                ensure_ascii=False, indent=2), encoding="utf-8")
            print("olusturuldu:", sid)
        return
    print("== YENI 12 SARKI ==")
    for sid, lvl, title, voice, lines in NEW:
        print(f"\n[{sid}] {lvl} - {title}\nSTYLES: {STYLE[lvl].format(v=voice)}\nLYRICS (her satir ayri satir):\n" + "\n".join(lines))
    print("\n== MEVCUT 6 SOZUN YENIDEN URETIMI (sozler klasorlerinde; prompt icin lyrics.json satirlarini kullan) ==")
    for r in REDO:
        print(" -", r)
    print(f"\nToplam indirme: {len(NEW) + len(REDO)} / 20 (Pro)")


main()
