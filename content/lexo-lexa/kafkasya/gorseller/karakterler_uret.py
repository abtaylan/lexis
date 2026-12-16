"""Kafkasya (Hikaye 12) - insan karakterleri (her sezonun yerel dostlari; S100-S108). Basit, sevimli, kalin cizgili SVG.
Kullanim: python karakterler_uret.py -> karakterler.html + karakterler.png (+ karakterler/*.svg)"""
import re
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
    elif head == "doppi":
        s.append(f'<path d="M{150-hr+6} {hy-hr+22} L{150-hr+14} {hy-hr-14} L{150+hr-14} {hy-hr-14} L{150+hr-6} {hy-hr+22} Q150 {hy-hr+34} {150-hr+6} {hy-hr+22}Z" fill="{headColor}" stroke="{LINE}" stroke-width="4"/><path d="M{150-26} {hy-hr+6} Q150 {hy-hr-8} {150+26} {hy-hr+6}" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="4 5"/>')
    s.append(prop)
    svg = f'<svg viewBox="0 0 300 392" width="260" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="392" rx="24" fill="#fbf6ea"/>{"".join(s)}</svg>'
    return dict(name=name, role=role, season=season, svg=svg)

def sesame(cx, cy, r): return "".join(f'<circle cx="{cx+dx}" cy="{cy+dy}" r="1.8" fill="#fff4cf"/>' for dx, dy in [(-r+8, -4), (0, -r+6), (r-8, -2), (-6, r-8), (8, r-10)])
def cane(x): return f'<path d="M{x} 270 V372" stroke="#6b4a1a" stroke-width="8" stroke-linecap="round"/><path d="M{x} 270 Q{x} 252 {x+14} 254" stroke="#6b4a1a" stroke-width="8" fill="none" stroke-linecap="round"/>'
notebook = f'<g transform="rotate(-8 232 262)"><rect x="206" y="238" width="52" height="42" rx="6" fill="#b3262e" stroke="{LINE}" stroke-width="4"/><rect x="206" y="254" width="52" height="8" fill="#f2c14e"/></g>'



notebook = f'<g transform="rotate(-8 232 262)"><rect x="206" y="238" width="52" height="42" rx="6" fill="#9f1239" stroke="{LINE}" stroke-width="4"/><circle cx="232" cy="259" r="6" fill="#f2c14e"/><path d="M214 268 q6 -6 12 0 t12 0" stroke="#f2c14e" stroke-width="2.5" fill="none"/></g>'
KALPAK="#f4efe2"
C = [
 person('Gunel', 'Nar satıcısı kız, Gence, S100', 'S100', skin='b', kid=True, body='#c8423a', hair='#2a1f1c', hairStyle='braids', head='scarf', headColor='#f4efe2'),
 person('Ammo Sabir', 'Bahçıvan, Gence, S100', 'S100', skin='c', body='#6a8a5a', hair='#cfcac0', hairStyle='short', extra=('mustache', 'eyebrows'), head='cap', headColor='#d8c9a8'),
 person('Nigar', 'Halıcı kadın, Gence, S100', 'S100', skin='b', body='#9f1239', hair='#3a2a22', hairStyle='short', head='scarf', headColor='#e0a030'),
 person('Teyze Aysel', 'Misafir kapısı ev sahibi, S100', 'S100', skin='b', body='#7a4a8a', hair='#cfcac0', hairStyle='short', head='scarf', headColor='#f4efe2'),
 person('Elnur', 'İpek böceği yetiştiren çocuk, Şeki, S101-S102', 'S101-S102', skin='b', kid=True, body='#6a9a4a', hair='#2a1f1c', hairStyle='short', head='cap', headColor='#f4efe2', prop='<ellipse cx="226" cy="300" rx="30" ry="14" fill="#c9a06a" stroke="#2b2230" stroke-width="4"/><ellipse cx="226" cy="294" rx="24" ry="10" fill="#4f8a3a" stroke="#2b2230" stroke-width="3"/>'),
 person('Teyze Fidan', 'Baklava ustası, Şeki, S101', 'S101', skin='b', body='#c8628a', hair='#3a2a22', hairStyle='short', apron='#f4efe2', head='scarf', headColor='#ffffff'),
 person('Usta Tural', 'Şebeke ustası, Şeki, S101', 'S101', skin='c', body='#8a6a4a', hair='#cfcac0', hairStyle='short', extra=('mustache', 'eyebrows'), apron='#d8c9a8', head='cap', headColor='#f4efe2'),
 person('Ammo Aslan', 'Kervansaray bekçisi, S101', 'S101', skin='c', body='#4a6a8a', hair='#e8e6e0', hairStyle='short', beard='#ece9e4', extra=('eyebrows',), head='felt', headColor='#8a6a4a'),
 person('Murad', 'Şehir rehberi çocuk, Bakü, S102', 'S102', skin='b', kid=True, body='#2f6b9a', hair='#2a1f1c', hairStyle='short', head='cap', headColor='#ffffff'),
 person('Teyze Sevil', 'Hamamcı, Bakü, S102', 'S102', skin='b', body='#2f9a8a', hair='#3a2a22', hairStyle='short', head='scarf', headColor='#f4efe2'),
 person('Kaptan Rafik', 'Balıkçı, Bakü, S102', 'S102', skin='c', body='#3b5b8a', hair='#cfcac0', hairStyle='short', extra=('mustache', 'eyebrows'), head='cap', headColor='#1f2f66'),
 person('Dede Rasul', 'Kapı bekçisi, Derbent, S103', 'S103', skin='c', body='#8a7a5a', hair='#e8e6e0', hairStyle='short', beard='#ece9e4', extra=('eyebrows',), head='felt', headColor='#8a6a4a'),
 person('Patimat', 'Üzüm bağı kızı, Derbent, S103', 'S103', skin='b', kid=True, body='#7a4a8a', hair='#2a1f1c', hairStyle='braids', head='scarf', headColor='#f4efe2'),
 person('Teyze Zarema', 'Pilav ve misafir, Derbent, S103', 'S103', skin='b', body='#c8823a', hair='#3a2a22', hairStyle='short', head='scarf', headColor='#ffffff'),
 person('Bulat', 'Kayıkçı çocuk, Bulgar, S104', 'S104', skin='a', kid=True, body='#6a7a9a', hair='#4a3a2a', hairStyle='short', head='felt', headColor='#8a6a4a'),
 person('Alsu', 'Kürk tüccarının kızı, Bulgar, S104', 'S104', skin='a', kid=True, body='#2f7f8a', hair='#6a4a2a', hairStyle='braids', head='scarf', headColor='#e0a030'),
 person('Usta Rinat', 'Kürk tüccarı, Bulgar, S104', 'S104', skin='a', body='#7a5a3a', hair='#cfcac0', hairStyle='short', extra=('mustache', 'eyebrows'), head='felt', headColor='#6a4a2a'),
 person('Gabdel', 'Çadır kâhyası, Bulgar, S104', 'S104', skin='b', body='#4a7a6a', hair='#3a2a22', hairStyle='short', extra=('mustache',), head='cap', headColor='#d8c9a8'),
 person('Gülsüm', 'Öğretmen kızı, yol arkadaşı (S105-S108)', 'S105-S108', skin='a', kid=True, body='#2f6b9a', hair='#4a3a2a', hairStyle='braids', head='scarf', headColor='#f4efe2', prop='<rect x="204" y="270" width="50" height="38" rx="5" fill="#2f7f5a" stroke="#2b2230" stroke-width="4"/>'),
 person('Usta Marat', 'Matbaacı, Kazan, S105', 'S105', skin='a', body='#5a4a7a', hair='#cfcac0', hairStyle='short', extra=('glasses', 'mustache', 'eyebrows'), apron='#d8c9a8', head='cap', headColor='#f4efe2'),
 person('Teyze Zilya', 'Bere nakışçısı, Kazan, S105', 'S105', skin='a', body='#c8628a', hair='#cfcac0', hairStyle='short', head='scarf', headColor='#e0a030'),
 person('Kerim', 'Çan parlatıcısı, Kazan, S105', 'S105', skin='b', kid=True, body='#8a6a4a', hair='#2a1f1c', hairStyle='short', head='cap', headColor='#d8c9a8'),
 person('Dede Akhmet', 'Arıcı, Başkurdistan, S106', 'S106', skin='b', body='#8a7a3a', hair='#e8e6e0', hairStyle='short', beard='#ece9e4', extra=('eyebrows',), head='felt', headColor='#8a6a4a'),
 person('Aygul', 'Arıcının torunu, Başkurdistan, S106', 'S106', skin='b', kid=True, body='#c8823a', hair='#2a1f1c', hairStyle='braids', head='scarf', headColor='#ffffff'),
 person('İldus', 'Amca, Başkurdistan, S106', 'S106', skin='b', body='#4a6a8a', hair='#3a2a22', hairStyle='short', extra=('mustache',), head='felt', headColor='#6a4a2a'),
 person('Edem', 'Bahçesaraylı çocuk (S107-S108)', 'S107-S108', skin='b', kid=True, body='#6a9a4a', hair='#2a1f1c', hairStyle='short', head='cap', headColor='#f4efe2'),
 person('Hoca Server', 'Yeni usul öğretmeni, S107', 'S107', skin='b', body='#3b5b8a', hair='#3a2a22', hairStyle='short', extra=('glasses', 'mustache'), head='cap', headColor='#d8c9a8'),
 person('Teyze Aliye', 'Çarşı teyzesi, Bahçesaray, S107', 'S107', skin='b', body='#7a4a8a', hair='#cfcac0', hairStyle='short', head='scarf', headColor='#e8e0cf'),
 person('Remzi', 'Matbaa çırağı, Bahçesaray, S107', 'S107', skin='b', kid=True, body='#8a3a2a', hair='#2a1f1c', hairStyle='short', apron='#f4efe2', head='cap', headColor='#d8c9a8'),
 person('Kaptan Yılmaz', 'Gemi kaptanı (kadın), S108', 'S108', skin='c', body='#1f2f66', hair='#3a2a22', hairStyle='long', extra=('eyebrows',), head='cap', headColor='#1f2f66'),
 person('Cabbar', 'Yaşlı dümenci, S108', 'S108', skin='d', body='#4a6a8a', hair='#e8e6e0', hairStyle='short', beard='#ece9e4', extra=('eyebrows',), head='cap', headColor='#d8c9a8'),
 person('Sevda', 'Genç güverte tayfası, S108', 'S108', skin='b', kid=True, body='#2f9a8a', hair='#2a1f1c', hairStyle='braids', head='scarf', headColor='#f4efe2'),
 person('Nazife', 'Gemi aşçısı, S108', 'S108', skin='b', body='#c8423a', hair='#3a2a22', hairStyle='short', apron='#f4efe2', head='scarf', headColor='#ffffff'),
]
SLUG = str.maketrans({"ı":"i","ş":"s","ç":"c","ğ":"g","ü":"u","ö":"o","İ":"i","Ş":"s","Ç":"c","Ğ":"g","Ü":"u","Ö":"o"})

(OUT / "karakterler").mkdir(exist_ok=True)
cards = ""
for c in C:
    fn = re.sub(r"[^a-z0-9-]", "", c["name"].lower().translate(SLUG).replace(" ", "-"))
    (OUT / "karakterler" / f"{fn}.svg").write_text(c["svg"], encoding="utf-8")
    cards += f'<div class="t">{c["svg"]}<b>{c["name"]}</b><i>{c["role"]} · {c["season"]}</i></div>'
html = f'''<!doctype html><meta charset="utf-8"><style>
body{{margin:0;padding:28px;background:#f3ecdb;font-family:Segoe UI,Arial,sans-serif;color:#2b2230}}
h1{{margin:0 0 4px;font-size:28px}} p{{margin:0 0 14px;color:#6a5f70}}
.row{{display:flex;flex-wrap:wrap;gap:14px}} .t{{display:flex;flex-direction:column;width:260px}} .t b{{margin-top:6px}} .t i{{color:#6a5f70;font-size:13px}}
</style><h1>Kafkasya - yerel dostlar</h1><p>Hikayede adi gecen kurgusal insan karakterler. Tarihi kisiler cizilmez; yalniz ses, kitap, harita, pusula ile anilir.</p><div class="row">{cards}</div>'''
(OUT / "karakterler.html").write_text(html, encoding="utf-8")
try:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1160, "height": 900}); pg.goto((OUT / "karakterler.html").as_uri())
        pg.screenshot(path=str(OUT / "karakterler.png"), full_page=True); b.close()
except Exception as e:
    print("PNG atlandi (playwright yok):", e)
print(len(C), "karakter")
