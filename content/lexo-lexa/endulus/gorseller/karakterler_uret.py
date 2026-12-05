"""Endulus (Hikaye 3) - insan karakterleri (Dede ve her sezonun yerel dostlari; S19-S27). Basit, sevimli, kalin cizgili SVG.
Kullanim: python karakterler_uret.py -> karakterler.html + karakterler.png (+ karakterler/*.svg)"""
from pathlib import Path
OUT = Path(__file__).resolve().parent
LINE = "#2b2230"
SK = {"a": "#f2c9a0", "b": "#e0a878", "c": "#c98b5c", "d": "#a96f44"}

def person(name, role, season, skin="a", kid=False, body="#6f8fd0", bodyType="coat", hair="#3a2a22", hairStyle="short",
           head=None, headColor="#ffffff", extra=(), prop="", beard=None, robeLong=False, apron=None, eyeKind="round"):
    hr = 54 if kid else 60
    hy = 140 if kid else 128
    top = 196 if kid else 188
    bot = 326 if kid else 340
    s = []
    # arka sac
    if hairStyle in ("long", "braids", "curls") and head not in ("scarf",):
        s.append(f'<path d="M{150-hr-8} {hy} Q{150-hr-10} {hy+95} {150-hr+8} {hy+100} L{150+hr-8} {hy+100} Q{150+hr+10} {hy+95} {150+hr+8} {hy}Z" fill="{hair}" stroke="{LINE}" stroke-width="4"/>')
    # govde
    wid = 66 if kid else 76
    if robeLong:
        s.append(f'<path d="M{150-wid+6} {top} Q150 {top-16} {150+wid-6} {top} L{150+wid+22} {bot+10} Q150 {bot+26} {150-wid-22} {bot+10}Z" fill="{body}" stroke="{LINE}" stroke-width="4"/>')
    else:
        s.append(f'<path d="M{150-wid+6} {top} Q150 {top-16} {150+wid-6} {top} L{150+wid+10} {bot} Q150 {bot+14} {150-wid-10} {bot}Z" fill="{body}" stroke="{LINE}" stroke-width="4"/>')
        s.append(f'<ellipse cx="{150-32}" cy="{bot+16}" rx="28" ry="13" fill="#4a3b3a" stroke="{LINE}" stroke-width="4"/><ellipse cx="{150+32}" cy="{bot+16}" rx="28" ry="13" fill="#4a3b3a" stroke="{LINE}" stroke-width="4"/>')
    if apron:
        s.append(f'<path d="M{150-48} {top+14} L{150+48} {top+14} L{150+58} {bot-4} Q150 {bot+8} {150-58} {bot-4}Z" fill="{apron}" stroke="{LINE}" stroke-width="3.5"/>')
    if bodyType == "vest":
        s.append(f'<path d="M150 {top-6} L150 {bot}" stroke="{LINE}" stroke-width="3"/>')
    # kollar
    ay = top + 50
    s.append(f'<ellipse cx="{150-wid-8}" cy="{ay}" rx="16" ry="30" transform="rotate(14 {150-wid-8} {ay})" fill="{body}" stroke="{LINE}" stroke-width="4"/><circle cx="{150-wid-16}" cy="{ay+30}" r="13" fill="{SK[skin]}" stroke="{LINE}" stroke-width="4"/>')
    s.append(f'<ellipse cx="{150+wid+8}" cy="{ay}" rx="16" ry="30" transform="rotate(-14 {150+wid+8} {ay})" fill="{body}" stroke="{LINE}" stroke-width="4"/><circle cx="{150+wid+16}" cy="{ay+30}" r="13" fill="{SK[skin]}" stroke="{LINE}" stroke-width="4"/>')
    # kafa
    s.append(f'<ellipse cx="150" cy="{hy}" rx="{hr}" ry="{hr-2}" fill="{SK[skin]}" stroke="{LINE}" stroke-width="4"/>')
    # sac ustu
    if hairStyle == "short":
        s.append(f'<path d="M{150-hr} {hy-6} Q{150-hr+4} {hy-hr-4} 150 {hy-hr} Q{150+hr-4} {hy-hr-4} {150+hr} {hy-6} Q150 {hy-34} {150-hr} {hy-6}Z" fill="{hair}" stroke="{LINE}" stroke-width="4"/>')
    elif hairStyle in ("long", "braids"):
        s.append(f'<path d="M{150-hr-2} {hy+4} Q{150-hr} {hy-hr-6} 150 {hy-hr-2} Q{150+hr} {hy-hr-6} {150+hr+2} {hy+4} Q{150+30} {hy-30} 150 {hy-34} Q{150-30} {hy-30} {150-hr-2} {hy+4}Z" fill="{hair}" stroke="{LINE}" stroke-width="4"/>')
        if hairStyle == "braids":
            for sx in (-1, 1):
                s.append(f'<path d="M{150+sx*(hr+6)} {hy+20} q{sx*10} 30 0 56 q{-sx*6} 16 0 28" stroke="{LINE}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M{150+sx*(hr+6)} {hy+20} q{sx*10} 30 0 56 q{-sx*6} 16 0 28" stroke="{hair}" stroke-width="10" fill="none" stroke-linecap="round"/>')
    elif hairStyle == "curls":
        for cx, cy in [(-44, -30), (-22, -48), (0, -54), (22, -48), (44, -30), (-54, -4), (54, -4)]:
            s.append(f'<circle cx="{150+cx}" cy="{hy+cy}" r="17" fill="{hair}" stroke="{LINE}" stroke-width="4"/>')
        s.append(f'<ellipse cx="150" cy="{hy}" rx="{hr-4}" ry="{hr-8}" fill="{SK[skin]}"/>')
    elif hairStyle == "bald":
        s.append(f'<path d="M{150-hr+4} {hy-6} Q{150-hr-6} {hy+14} {150-hr+8} {hy+22}" stroke="{hair}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M{150+hr-4} {hy-6} Q{150+hr+6} {hy+14} {150+hr-8} {hy+22}" stroke="{hair}" stroke-width="10" fill="none" stroke-linecap="round"/>')
    # yuz
    ey = hy + 6
    s.append(f'<ellipse cx="124" cy="{ey}" rx="12" ry="14" fill="#fff" stroke="{LINE}" stroke-width="3"/><ellipse cx="176" cy="{ey}" rx="12" ry="14" fill="#fff" stroke="{LINE}" stroke-width="3"/><circle cx="127" cy="{ey+3}" r="7" fill="{LINE}"/><circle cx="173" cy="{ey+3}" r="7" fill="{LINE}"/><circle cx="129" cy="{ey}" r="2.4" fill="#fff"/><circle cx="175" cy="{ey}" r="2.4" fill="#fff"/>')
    s.append(f'<ellipse cx="108" cy="{ey+24}" rx="11" ry="7" fill="#f08a8a" opacity=".45"/><ellipse cx="192" cy="{ey+24}" rx="11" ry="7" fill="#f08a8a" opacity=".45"/>')
    s.append(f'<path d="M138 {ey+30} Q150 {ey+42} 162 {ey+30}" stroke="{LINE}" stroke-width="4" fill="none" stroke-linecap="round"/>')
    if "freckles" in extra:
        for fx in (-34, -26, -18, 18, 26, 34): s.append(f'<circle cx="{150+fx}" cy="{ey+20+(fx%3)*3}" r="2.2" fill="#b4693f"/>')
    if "mustache" in extra:
        s.append(f'<path d="M122 {ey+26} Q136 {ey+14} 150 {ey+24} Q164 {ey+14} 178 {ey+26} Q164 {ey+30} 150 {ey+28} Q136 {ey+30} 122 {ey+26}Z" fill="{beard or hair}" stroke="{LINE}" stroke-width="3"/>')
    if beard and "mustache" not in extra:
        s.append(f'<path d="M96 {ey+8} Q100 {ey+70} 150 {ey+76} Q200 {ey+70} 204 {ey+8} Q190 {ey+36} 150 {ey+38} Q110 {ey+36} 96 {ey+8}Z" fill="{beard}" stroke="{LINE}" stroke-width="4"/><path d="M130 {ey+34} Q150 {ey+46} 170 {ey+34}" stroke="{LINE}" stroke-width="4" fill="none" stroke-linecap="round"/>')
    if "glasses" in extra:
        s.append(f'<circle cx="124" cy="{ey}" r="18" fill="none" stroke="#7a5a2a" stroke-width="4"/><circle cx="176" cy="{ey}" r="18" fill="none" stroke="#7a5a2a" stroke-width="4"/><path d="M142 {ey} H158" stroke="#7a5a2a" stroke-width="4"/>')
    if "eyebrows" in extra:
        s.append(f'<path d="M110 {ey-22} Q124 {ey-30} 138 {ey-22}M162 {ey-22} Q176 {ey-30} 190 {ey-22}" stroke="{beard or hair}" stroke-width="5" fill="none" stroke-linecap="round"/>')
    # basliklar
    if head == "cap":
        s.append(f'<path d="M{150-hr} {hy-26} Q{150-hr+2} {hy-hr-10} 150 {hy-hr-6} Q{150+hr-2} {hy-hr-10} {150+hr} {hy-26} Z" fill="{headColor}" stroke="{LINE}" stroke-width="4"/><path d="M{150-hr-6} {hy-26} Q150 {hy-10} {150+hr+6} {hy-26} L{150+hr+22} {hy-16} Q150 {hy-2} {150-hr-22} {hy-16}Z" fill="{headColor}" stroke="{LINE}" stroke-width="4"/>')
    elif head == "scarf":
        s.append(f'<path d="M{150-hr-8} {hy+34} Q{150-hr-14} {hy-hr-12} 150 {hy-hr-10} Q{150+hr+14} {hy-hr-12} {150+hr+8} {hy+34} Q{150+hr+2} {hy+52} {150+hr-10} {hy+62} Q{150+hr-4} {hy+4} 150 {hy-26} Q{150-hr+4} {hy+4} {150-hr+10} {hy+62} Q{150-hr-2} {hy+52} {150-hr-8} {hy+34}Z" fill="{headColor}" stroke="{LINE}" stroke-width="4"/>')
        s.append(f'<path d="M{150-hr+10} {hy-30} Q150 {hy-50} {150+hr-10} {hy-30}" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="5 6" opacity=".7"/>')
    elif head == "keffiyeh":
        s.append(f'<path d="M{150-hr-4} {hy+10} Q{150-hr-8} {hy-hr-10} 150 {hy-hr-8} Q{150+hr+8} {hy-hr-10} {150+hr+4} {hy+10} L{150+hr+14} {hy+66} L{150+hr-12} {hy+58} Q{150+hr-2} {hy-30} 150 {hy-40} Q{150-hr+2} {hy-30} {150-hr+12} {hy+58} L{150-hr-14} {hy+66}Z" fill="#f6f1e6" stroke="{LINE}" stroke-width="4"/><g stroke="#c8423f" stroke-width="2.5" opacity=".8"><path d="M{150-hr+8} {hy-30}H{150+hr-8}M{150-hr+4} {hy-14}H{150+hr-4}"/></g><path d="M{150-hr-2} {hy-34} Q150 {hy-18} {150+hr+2} {hy-34}" stroke="{LINE}" stroke-width="7" fill="none"/>')
    elif head == "felt":
        s.append(f'<path d="M{150-40} {hy-hr+10} L{150-34} {hy-hr-34} L{150+34} {hy-hr-34} L{150+40} {hy-hr+10}Z" fill="{headColor}" stroke="{LINE}" stroke-width="4"/><rect x="{150-44}" y="{hy-hr+4}" width="88" height="12" rx="6" fill="#b8a07a" stroke="{LINE}" stroke-width="3"/>')
    s.append(prop)
    svg = f'<svg viewBox="0 0 300 392" width="260" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="392" rx="24" fill="#fbf6ea"/>{"".join(s)}</svg>'
    return dict(name=name, role=role, season=season, svg=svg)

def sesame(cx, cy, r): return "".join(f'<circle cx="{cx+dx}" cy="{cy+dy}" r="1.8" fill="#fff4cf"/>' for dx, dy in [(-r+8, -4), (0, -r+6), (r-8, -2), (-6, r-8), (8, r-10)])
def cane(x): return f'<path d="M{x} 270 V372" stroke="#6b4a1a" stroke-width="8" stroke-linecap="round"/><path d="M{x} 270 Q{x} 252 {x+14} 254" stroke="#6b4a1a" stroke-width="8" fill="none" stroke-linecap="round"/>'
notebook = f'<g transform="rotate(-8 232 262)"><rect x="206" y="238" width="52" height="42" rx="6" fill="#8b5a2b" stroke="{LINE}" stroke-width="4"/><rect x="206" y="254" width="52" height="8" fill="#f2c14e"/></g>'

C = [
 person("Dede", "Defterin sahibi (ikinci cilt), S19E1 ve S27E10", "S19, S27", skin="a", body="#c9a77a", hair="#e9e6e0", hairStyle="bald", beard="#ece9e4", extra=("glasses", "eyebrows"), prop=notebook + cane(66)),
 person("Idris", "Balikci, Tanca", "S19", skin="c", body="#3d6f8f", hair="#2a1f1c", head="cap", headColor="#d9d2bf", extra=("mustache", "eyebrows")),
 person("Amina", "Idris'in torunu, Tanca", "S19", skin="c", kid=True, body="#d98a3a", hair="#2a1f1c", hairStyle="braids"),
 person("Layla", "Kurtubali rehber kiz", "S20, S21", skin="b", kid=True, body="#8a5fa8", hair="#2a1f1c", hairStyle="long"),
 person("Karim", "Tas ustasi, Layla'nin babasi", "S20", skin="b", body="#a58b6a", hair="#2a1f1c", extra=("mustache",), apron="#8b7355"),
 person("Rashid", "Musteinsih (el yazmasi kopyacisi), Kurtuba", "S21", skin="b", body="#6f6a9a", hair="#d9d5cf", hairStyle="bald", beard="#d9d5cf", extra=("glasses", "eyebrows"), head="felt", headColor="#c9a24a"),
 person("Samira", "Bahcivan, Medinetuzzehra", "S21", skin="b", body="#5f9a6f", hair="#2a1f1c", hairStyle="long", head="scarf", headColor="#e8e0cf", apron="#d8c7a4"),
 person("Marta", "Limanci kiz, Sevilla", "S22", skin="a", kid=True, body="#3f8fb0", hair="#7a4a2a", hairStyle="braids"),
 person("Elena", "Marta'nin annesi, tekne ve depo", "S22", skin="a", body="#c8423f", hair="#4a2f22", hairStyle="long", apron="#e6d8b8"),
 person("Rosa", "Marta'nin buyukannesi, dokumaci", "S22", skin="a", body="#9a7fb0", hair="#e9e6e0", hairStyle="long", extra=("glasses",)),
 person("Senora Pilar", "Firinci, Sevilla", "S22", skin="a", body="#e8d9b8", hair="#4a2f22", hairStyle="curls", apron="#fff"),
 person("Hamid Bey", "Limoncu, Sevilla", "S22", skin="b", body="#e8b93a", hair="#cfcfcf", hairStyle="bald", beard="#cfcfcf", extra=("eyebrows",), head="felt", headColor="#b84a3a"),
 person("Antonio", "Cini ustasi, Sevilla", "S22", skin="a", body="#3f6fb0", hair="#2a1f1c", extra=("mustache",), apron="#e6d8b8"),
 person("Clara", "Rehber kiz, Toledo", "S23", skin="a", kid=True, body="#b04a6f", hair="#3a2a22", hairStyle="long"),
 person("Ines", "Clara'nin annesi, cevirmen", "S23", skin="a", body="#4a6f9a", hair="#3a2a22", hairStyle="short", extra=("glasses",)),
 person("Teo", "Usturlap ustasi, Toledo", "S23", skin="b", body="#6b5a3a", hair="#6a5a4a", hairStyle="bald", beard="#6a5a4a", extra=("glasses", "eyebrows"), apron="#a58b6a"),
 person("Rafael", "Damasken ustasi, Toledo", "S23", skin="a", body="#4a4a5a", hair="#2a1f1c", extra=("mustache",), apron="#7a6a5a"),
 person("Lucia", "Rehber kiz, Gırnata", "S24", skin="a", kid=True, body="#c86f4a", hair="#2a1f1c", hairStyle="curls"),
 person("Salvador", "Cini ustasi, Lucia'nin babasi", "S24", skin="a", body="#3f8f8f", hair="#2a1f1c", extra=("mustache",), apron="#e6d8b8"),
 person("Dona Amparo", "Generalife bahcivani", "S24", skin="a", body="#6f9a5a", hair="#cfcfcf", hairStyle="long", head="cap", headColor="#d9c98a"),
 person("Mister Hamza", "Cay evi sahibi, Gırnata", "S24", skin="b", body="#a85a3a", hair="#2a1f1c", extra=("mustache",), head="felt", headColor="#b84a3a"),
 person("Dani", "12 yasinda Mursiyeli cocuk", "S25", skin="a", kid=True, body="#5a9a6f", hair="#3a2a22", hairStyle="short", extra=("freckles",)),
 person("Remedios", "Dani'nin buyukannesi, masalci", "S25", skin="a", body="#b07a9a", hair="#e9e6e0", hairStyle="long"),
 person("Vicent", "Kagit ustasi, Xativa", "S25", skin="a", body="#8a7a5a", hair="#4a3a2a", extra=("mustache",), apron="#d8c7a4"),
 person("Carmen", "Kuyumcu, Xativa", "S25", skin="a", body="#9a4a6f", hair="#2a1f1c", hairStyle="long", extra=("glasses",)),
 person("Imane", "Rehber kiz, Safsavan", "S26", skin="b", kid=True, body="#3f6fb0", hair="#2a1f1c", hairStyle="long", head="scarf", headColor="#e8e0cf"),
 person("Si Hassan", "Dokumaci, Imane'nin dedesi", "S26", skin="c", body="#6b8fb0", hair="#e9e6e0", hairStyle="bald", beard="#ece9e4", extra=("eyebrows",), head="felt", headColor="#e8e0cf", robeLong=True),
 person("Lalla Khadija", "Ortak camasirhanede kadin, Safsavan", "S26", skin="c", body="#5a8fb0", hair="#2a1f1c", head="scarf", headColor="#c8423f"),
 person("Lalla Rahma", "Imane'nin teyzesi, yun ve boya", "S26", skin="c", body="#4a6fb0", hair="#2a1f1c", head="scarf", headColor="#e8e0cf", apron="#cfe0f0"),
 person("Youssef", "Badanaci, Safsavan", "S26", skin="c", body="#e8e0cf", hair="#2a1f1c", extra=("mustache",), head="cap", headColor="#e8e0cf"),
 person("Mustapha", "Sofor, Rif yolu", "S26", skin="c", body="#5a6a7a", hair="#2a1f1c", extra=("mustache",), head="cap", headColor="#3a3a4a"),
 person("Salma", "Karaviyyin kutuphanecisi, Fes", "S27", skin="b", body="#3d8f8a", hair="#2a1f1c", hairStyle="long", head="scarf", headColor="#e8e0cf", extra=("glasses",)),
 person("Brahim", "Bakirci, Seffarin Meydani", "S27", skin="c", body="#8a5a3a", hair="#cfcfcf", extra=("mustache", "eyebrows"), apron="#6a4a2a"),
 person("Ilyas", "Brahim'in cirak cocugu", "S27", skin="c", kid=True, body="#c86f3a", hair="#2a1f1c", hairStyle="short"),
 person("Rachid", "Tabak ve rehber, Chouara", "S27", skin="c", body="#6f9a5a", hair="#2a1f1c", hairStyle="short"),
]

(OUT / "karakterler").mkdir(exist_ok=True)
cards = ""
for c in C:
    fn = c["name"].lower().replace(" ", "-").replace("'", "").replace("ı", "i")
    (OUT / "karakterler" / f"{fn}.svg").write_text(c["svg"], encoding="utf-8")
    cards += f'<div class="t">{c["svg"]}<b>{c["name"]}</b><i>{c["role"]} · {c["season"]}</i></div>'
html = f'''<!doctype html><meta charset="utf-8"><style>
body{{margin:0;padding:28px;background:#f3ecdb;font-family:Segoe UI,Arial,sans-serif;color:#2b2230}}
h1{{margin:0 0 4px;font-size:28px}} p{{margin:0 0 14px;color:#6a5f70}}
.row{{display:flex;flex-wrap:wrap;gap:14px}} .t{{display:flex;flex-direction:column;width:260px}} .t b{{margin-top:6px}} .t i{{color:#6a5f70;font-size:13px}}
</style><h1>Endulus - Dede ve yerel dostlar</h1><p>Hikayede adi gecen insan karakterler; yas ve kiyafetler metne gore. Tarihi kisiler (Resimler Kitabi sayfalari) kitaptaki gibi sade cizilir; peygamber ve kutsal sahsiyet yoktur.</p><div class="row">{cards}</div>'''
(OUT / "karakterler.html").write_text(html, encoding="utf-8")
try:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1160, "height": 900}); pg.goto((OUT / "karakterler.html").as_uri())
        pg.screenshot(path=str(OUT / "karakterler.png"), full_page=True); b.close()
except Exception as e:
    print("PNG atlandi (playwright yok):", e)
print(len(C), "karakter")
