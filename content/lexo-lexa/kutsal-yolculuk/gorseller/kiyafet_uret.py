"""Lexo/Lexa yolculuk kiyafetleri: mevcut maskot PNG'lerinin ustune SVG giysi katmanlari.
Kullanim: python kiyafet_uret.py  ->  kiyafetler.html (+ playwright varsa kiyafetler.png)
Maskot PNG'leri: web/public/mascots (351x382)."""
import base64, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
M = ROOT / "web" / "public" / "mascots"
OUT = Path(__file__).resolve().parent
b64 = lambda n: "data:image/png;base64," + base64.b64encode((M / n).read_bytes()).decode()
LINE = "#2b2230"
ANT = {"lexo": "#FFB02E", "lexa": "#FF5FA2"}

def antenna(who, top):  # sapka altinda kalan anteni yeniden cizer
    return f'<path d="M177 {top} Q181 50 184 28" stroke="{LINE}" stroke-width="3" fill="none"/><circle cx="185" cy="20" r="14" fill="{ANT[who]}" stroke="{LINE}" stroke-width="3"/>'

def backpack():
    back = f'<rect x="40" y="125" width="265" height="205" rx="46" fill="#9a6a38" stroke="{LINE}" stroke-width="4"/><rect x="26" y="205" width="30" height="62" rx="12" fill="#8a5a2b" stroke="{LINE}" stroke-width="3"/><rect x="290" y="205" width="30" height="62" rx="12" fill="#8a5a2b" stroke="{LINE}" stroke-width="3"/>'
    front = f'<path d="M84 140 Q60 215 82 292" stroke="#7a4a1f" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M270 140 Q294 215 272 292" stroke="#7a4a1f" stroke-width="10" fill="none" stroke-linecap="round"/>'
    return back, front

def notebook():  # defter kilifi: sag kalcada
    return f'<path d="M272 150 Q298 220 264 300" stroke="#5a3a1a" stroke-width="7" fill="none"/><rect x="236" y="296" width="46" height="38" rx="6" fill="#8b5a2b" stroke="{LINE}" stroke-width="3" transform="rotate(8 259 315)"/><rect x="236" y="310" width="46" height="7" fill="#f2c14e" transform="rotate(8 259 315)"/>'

def telescope():
    return f'<g transform="rotate(-18 130 312)"><rect x="74" y="302" width="40" height="18" rx="5" fill="#c9a24a" stroke="{LINE}" stroke-width="3"/><rect x="108" y="298" width="40" height="26" rx="6" fill="#a97c2f" stroke="{LINE}" stroke-width="3"/><rect x="142" y="295" width="12" height="32" rx="5" fill="#6b4a1a" stroke="{LINE}" stroke-width="3"/></g>'

def beanie(who):
    return f'<path d="M100 152 Q100 84 176 80 Q252 84 252 152 Z" fill="#d9553b" stroke="{LINE}" stroke-width="4"/><rect x="96" y="136" width="160" height="28" rx="12" fill="#b53e28" stroke="{LINE}" stroke-width="4"/><g stroke="#f4a08c" stroke-width="3"><path d="M120 128 V100M140 128 V92M160 128 V88M180 128 V88M200 128 V90M220 128 V98M236 128 V108"/></g>' + antenna(who, 82)

def scarf():
    return f'<path d="M70 292 Q176 322 284 292 L286 318 Q176 348 68 318 Z" fill="#c8423f" stroke="{LINE}" stroke-width="4"/><path d="M230 322 L256 320 L264 364 L236 368 Z" fill="#c8423f" stroke="{LINE}" stroke-width="4"/><path d="M82 306 Q176 334 276 306" stroke="#f1b0a0" stroke-width="3" fill="none" stroke-dasharray="6 6"/>'

def mittens():
    return ''

def straw(who):
    return f'<path d="M116 116 Q118 56 176 54 Q236 56 238 116 Z" fill="#ecc96e" stroke="{LINE}" stroke-width="4"/><ellipse cx="177" cy="116" rx="132" ry="22" fill="#e3bb55" stroke="{LINE}" stroke-width="4"/><path d="M116 106 Q177 126 238 106 L238 116 Q177 136 116 116Z" fill="#d94f4f" stroke="{LINE}" stroke-width="3"/>' + antenna(who, 56)

def shemagh(who):
    return (f'<path d="M96 156 Q98 82 176 78 Q254 82 258 156 Z" fill="#f4efe4" stroke="{LINE}" stroke-width="4"/>'
            f'<g stroke="#c8423f" stroke-width="3"><path d="M120 150V96M140 150V86M160 150V82M180 150V82M200 150V84M220 150V92M238 150V104"/><path d="M104 120H250M110 140H252"/></g>'
            f'<path d="M96 156 L66 238 L100 236 L116 166Z" fill="#f4efe4" stroke="{LINE}" stroke-width="4"/><path d="M258 156 L286 238 L252 236 L238 166Z" fill="#f4efe4" stroke="{LINE}" stroke-width="4"/>'
            f'<ellipse cx="177" cy="146" rx="84" ry="11" fill="none" stroke="#2b2230" stroke-width="7"/>') + antenna(who, 80)

def headscarf(color="#ffffff"):  # yuz acik; ust kisimda kapatan ortu
    return f'<path d="M64 236 Q50 112 176 94 Q302 112 288 236 Q276 130 176 122 Q76 130 64 236Z" fill="{color}" stroke="#8b8b99" stroke-width="4"/><path d="M64 236 Q56 280 78 310 Q74 270 90 232Z" fill="{color}" stroke="#8b8b99" stroke-width="3"/><path d="M288 236 Q296 280 274 310 Q278 270 262 232Z" fill="{color}" stroke="#8b8b99" stroke-width="3"/>'

def robe(color, trim, hem=True):
    s = f'<path d="M62 292 Q176 282 290 292 L306 350 Q176 368 46 350Z" fill="{color}" stroke="#8b8b99" stroke-width="4"/>'
    if hem: s += f'<path d="M48 342 Q176 360 304 342" stroke="{trim}" stroke-width="5" fill="none"/>'
    return s

def ihram_lexo():
    return (robe("#f7f4ec", "#8a63d2") +
            '<path d="M60 200 Q62 150 100 126 Q128 140 120 168 Q96 190 98 232 L86 264 Q60 250 60 200Z" fill="#f7f4ec" stroke="#8b8b99" stroke-width="4"/><path d="M64 214 Q70 250 86 262" stroke="#8a63d2" stroke-width="4" fill="none"/>')

def tile(who, name, back="", front="", note=""):
    return (f'<div class="t"><svg viewBox="0 0 351 382" width="240"><rect width="351" height="382" rx="24" fill="#fbf6ea"/>'
            f'{back}<image href="{b64(f"{who}-merhaba.png")}" width="351" height="382"/>{front}</svg><b>{name}</b><i>{note}</i></div>')

def outfits(who):
    bp_b, bp_f = backpack()
    base_b, base_f = bp_b, bp_f + notebook() + (telescope() if who == "lexo" else "")
    t = []
    t.append(tile(who, "Temel yolculuk", base_b, base_f, "S10-S18 boyunca"))
    t.append(tile(who, "S10 Istanbul", base_b, base_f + beanie(who), "yun bere"))
    t.append(tile(who, "S11 Konya", base_b, base_f + scarf(), "kalin atki"))
    t.append(tile(who, "S12 Urfa / S16", base_b, base_f + straw(who), "hasir sapka"))
    t.append(tile(who, "S17 Medine yolu", base_b, base_f + shemagh(who), "col basligi"))
    if who == "lexa":
        t.append(tile(who, "Camide", "", robe("#e9efe6", "#27b3a5", False) + headscarf(), "basortusu, ayakkabi cikar"))
        t.append(tile(who, "S18 Mekke", "", robe("#fbf8f1", "#27b3a5") + headscarf(), "beyaz ortu, yuz acik"))
    else:
        t.append(tile(who, "Camide", "", robe("#e3e9dc", "#8a63d2", False), "uzun sade giysi"))
        t.append(tile(who, "S18 ihram", "", ihram_lexo(), "iki beyaz ortu"))
    return "".join(t)

ZEYTIN = f'''<svg viewBox="0 0 351 382" width="240"><rect width="351" height="382" rx="24" fill="#fbf6ea"/>
<path d="M258 300 Q330 290 318 224 Q312 200 296 214" stroke="{LINE}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M258 300 Q330 290 318 224 Q312 200 296 214" stroke="#7fa046" stroke-width="14" fill="none" stroke-linecap="round"/>
<path d="M92 120 L112 52 L152 104Z" fill="#7fa046" stroke="{LINE}" stroke-width="4"/><path d="M259 120 L239 52 L199 104Z" fill="#7fa046" stroke="{LINE}" stroke-width="4"/>
<ellipse cx="176" cy="250" rx="118" ry="96" fill="#7fa046" stroke="{LINE}" stroke-width="4"/><ellipse cx="176" cy="290" rx="70" ry="56" fill="#c5d98a"/>
<ellipse cx="176" cy="160" rx="104" ry="80" fill="#7fa046" stroke="{LINE}" stroke-width="4"/>
<g fill="#fff" stroke="{LINE}" stroke-width="3"><ellipse cx="136" cy="160" rx="22" ry="26"/><ellipse cx="216" cy="160" rx="22" ry="26"/></g><g fill="{LINE}"><ellipse cx="140" cy="166" rx="10" ry="14"/><ellipse cx="212" cy="166" rx="10" ry="14"/></g>
<path d="M166 192 L186 192 L176 204Z" fill="#f2909d" stroke="{LINE}" stroke-width="2"/><path d="M176 204 Q166 218 154 210M176 204 Q186 218 198 210" stroke="{LINE}" stroke-width="3" fill="none"/>
<g stroke="{LINE}" stroke-width="2.5"><path d="M110 196 L60 186M110 206 L60 212M242 196 L292 186M242 206 L292 212"/></g>
<ellipse cx="136" cy="330" rx="30" ry="16" fill="#6f9040" stroke="{LINE}" stroke-width="4"/><ellipse cx="216" cy="330" rx="30" ry="16" fill="#6f9040" stroke="{LINE}" stroke-width="4"/></svg><b>Zeytin</b><i>kiyafet giymez; kutsal alanlarda kapida bekler</i>'''

html = f'''<!doctype html><meta charset="utf-8"><style>
body{{margin:0;padding:28px;background:#f3ecdb;font-family:Segoe UI,Arial,sans-serif;color:#2b2230}}
h1{{margin:0 0 4px;font-size:28px}} h2{{margin:26px 0 10px;font-size:20px}} p{{margin:0 0 6px;color:#6a5f70}}
.row{{display:flex;flex-wrap:wrap;gap:14px}} .t{{display:flex;flex-direction:column;width:240px}} .t b{{margin-top:6px}} .t i{{color:#6a5f70;font-size:13px}}
</style><h1>Kutsal Yolculuk - Karakter kiyafetleri</h1><p>Mevcut maskotlarin ustune giysi katmani; govde ve yuz ayni kalir. Kutsal sahsiyetler cizilmez.</p>
<h2>Lexo</h2><div class="row">{outfits("lexo")}</div><h2>Lexa</h2><div class="row">{outfits("lexa")}</div><h2>Zeytin</h2><div class="row"><div class="t">{ZEYTIN}</div></div>'''
(OUT / "kiyafetler.html").write_text(html, encoding="utf-8")
try:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1320, "height": 900}); pg.goto((OUT / "kiyafetler.html").as_uri())
        pg.screenshot(path=str(OUT / "kiyafetler.png"), full_page=True); b.close()
    print("png tamam")
except Exception as e:
    print("png yok:", e)
