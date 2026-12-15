# Sticker ikonları — 100x100 viewBox, kalın koyu kontur (çıkartma stili). (etiket, svg_gövdesi)
S = 'stroke="#2b2230" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"'

def g(body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">{body}</svg>'

STAR = ('STAR', f'<path d="M50 8 L61 37 L92 38 L67 57 L76 88 L50 70 L24 88 L33 57 L8 38 L39 37Z" fill="#f7c948" {S}/>')

BOZKIR = [
 ('YURT', f'<path d="M8 74 L8 54 Q50 8 92 54 L92 74Z" fill="#f7efdc" {S}/><path d="M8 54 Q50 40 92 54" fill="none" {S}/><rect x="40" y="52" width="20" height="22" rx="3" fill="#b5483a" {S}/><circle cx="50" cy="22" r="4" fill="#e7b04a" {S}/><path d="M20 62 L20 74 M80 62 L80 74" {S}/>'),
 ('HORSE', f'<path d="M28 90 L34 52 Q28 30 46 18 L50 6 L58 17 Q82 22 86 46 L90 64 Q80 68 72 58 L62 62 Q60 76 66 90Z" fill="#a8693d" {S}/><path d="M46 18 Q36 30 40 50" fill="none" stroke="#5b3822" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="34" r="3.4" fill="#2b2230"/>'),
 ('DOMBRA', f'<ellipse cx="38" cy="68" rx="24" ry="26" fill="#c98a4b" {S}/><circle cx="38" cy="68" r="8" fill="#5b3822" {S}/><path d="M50 48 L86 12" stroke="#2b2230" stroke-width="11" stroke-linecap="round"/><path d="M50 48 L86 12" stroke="#8a5a2f" stroke-width="6" stroke-linecap="round"/><path d="M26 56 L80 14 M32 62 L84 18" stroke="#f3e6c8" stroke-width="1.6"/>'),
 ('NAN BREAD', f'<circle cx="50" cy="52" r="38" fill="#e8b86a" {S}/><circle cx="50" cy="52" r="22" fill="#f3d089" {S}/><circle cx="50" cy="52" r="5" fill="#c58a3a"/><path d="M50 36 L50 40 M50 64 L50 68 M34 52 L38 52 M62 52 L66 52 M39 41 L42 44 M58 60 L61 63 M61 41 L58 44 M42 60 L39 63" {S}/>'),
 ('TEA BOWL', f'<path d="M14 44 Q14 82 50 82 Q86 82 86 44Z" fill="#4a90c2" {S}/><path d="M14 44 L86 44" {S}/><path d="M30 60 Q50 70 70 60" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M36 34 Q30 24 38 16 M52 34 Q46 24 54 14 M68 34 Q62 24 70 16" fill="none" stroke="#9aa5b1" stroke-width="3.5" stroke-linecap="round"/>'),
 ('TIAN SHAN', f'<path d="M4 84 L36 22 L58 60 L72 40 L96 84Z" fill="#7a8fa6" {S}/><path d="M36 22 L26 42 L34 38 L40 46 L46 38Z" fill="#fff" {S}/><path d="M72 40 L66 52 L72 50 L78 54Z" fill="#fff" {S}/>'),
 ('KALPAK HAT', f'<path d="M20 70 Q16 20 50 16 Q84 20 80 70Z" fill="#f7f4ec" {S}/><path d="M14 70 L86 70 L82 84 L18 84Z" fill="#1f2d5a" {S}/><path d="M44 30 Q50 22 56 30" fill="none" stroke="#c9c2b0" stroke-width="3"/>'),
 ('BOOK', f'<path d="M6 24 Q28 16 50 28 Q72 16 94 24 L94 78 Q72 70 50 82 Q28 70 6 78Z" fill="#f7efdc" {S}/><path d="M50 28 L50 82" {S}/><path d="M16 38 Q30 34 42 40 M16 50 Q30 46 42 52 M58 40 Q70 34 84 38 M58 52 Q70 46 84 50" fill="none" stroke="#b5483a" stroke-width="2.6"/>'),
 ('LANTERN', f'<path d="M38 12 L62 12 L66 22 L34 22Z" fill="#8a5a2f" {S}/><path d="M34 22 L66 22 Q74 50 66 78 L34 78 Q26 50 34 22Z" fill="#f2b441" {S}/><path d="M34 78 L66 78 L62 88 L38 88Z" fill="#8a5a2f" {S}/><path d="M42 24 Q38 50 42 76 M58 24 Q62 50 58 76" fill="none" stroke="#c9801b" stroke-width="2.4"/><circle cx="50" cy="50" r="8" fill="#fff3b0"/>'),
 ('MOSQUE', f'<path d="M24 80 L24 52 Q50 16 76 52 L76 80Z" fill="#4aa8a0" {S}/><rect x="8" y="30" width="9" height="50" fill="#f7efdc" {S}/><path d="M8 30 L12.5 16 L17 30Z" fill="#b5483a" {S}/><rect x="83" y="30" width="9" height="50" fill="#f7efdc" {S}/><path d="M83 30 L87.5 16 L92 30Z" fill="#b5483a" {S}/><path d="M42 80 L42 64 Q50 54 58 64 L58 80Z" fill="#f7efdc" {S}/><circle cx="50" cy="26" r="2.5" fill="#f7c948"/>'),
 ('CAMEL', f'<path d="M10 54 Q10 42 24 42 Q32 30 40 42 Q48 28 56 42 L66 42 Q74 28 80 18 L88 18 Q92 22 86 28 Q80 44 78 52 L78 86 L70 86 L68 62 L28 62 L26 86 L18 86 L16 62 Q10 62 10 54Z" fill="#d8a45e" {S}/><circle cx="84" cy="22" r="2.2" fill="#2b2230"/>'),
 STAR,
]

HINT = [
 ('ELEPHANT', f'<path d="M20 38 Q20 16 46 16 Q72 16 74 40 L78 56 Q92 56 90 72 Q88 80 82 76 L82 62 L74 62 L74 86 L60 86 L58 70 L34 70 L32 86 L18 86 L18 60 Q10 52 20 38Z" fill="#9aa5b8" {S}/><ellipse cx="34" cy="42" rx="13" ry="16" fill="#b8c1d1" {S}/><path d="M72 58 Q70 74 78 78" fill="none" stroke="#f7f4ec" stroke-width="4" stroke-linecap="round"/><circle cx="56" cy="34" r="2.6" fill="#2b2230"/>'),
 ('ROSE', f'<path d="M50 56 L50 92" stroke="#2f8f5b" stroke-width="5" stroke-linecap="round"/><path d="M50 78 Q66 66 78 74 Q66 88 50 84Z" fill="#3fae6f" {S}/><circle cx="50" cy="34" r="26" fill="#d6405a" {S}/><path d="M50 34 m-14 0 a14 14 0 1 1 28 0 a8 8 0 1 1 -16 0 a3 3 0 1 1 6 0" fill="none" stroke="#7a1f33" stroke-width="3" stroke-linecap="round"/>'),
 ('TAJ DOME', f'<rect x="22" y="52" width="56" height="34" fill="#f7efdc" {S}/><path d="M22 52 Q50 -2 78 52Z" fill="#fff8ea" {S}/><path d="M42 86 L42 66 Q50 56 58 66 L58 86Z" fill="#6b7fb8" {S}/><rect x="6" y="40" width="9" height="46" fill="#f7efdc" {S}/><rect x="85" y="40" width="9" height="46" fill="#f7efdc" {S}/><path d="M6 40 L10.5 30 L15 40Z M85 40 L89.5 30 L94 40Z" fill="#f2b441" {S}/><path d="M50 14 L50 6" {S}/>'),
 ('CHAI', f'<path d="M20 38 L70 38 L66 74 Q50 82 34 74Z" fill="#f7efdc" {S}/><path d="M70 46 Q88 44 84 58 Q80 66 68 64" fill="none" {S}/><path d="M24 46 L66 46 L64 60 Q46 66 28 60Z" fill="#b5703a"/><ellipse cx="46" cy="84" rx="34" ry="7" fill="#e8d6b8" {S}/><path d="M36 30 Q30 20 38 12 M52 30 Q46 20 54 10" fill="none" stroke="#9aa5b1" stroke-width="3.5" stroke-linecap="round"/>'),
 ('SPICES', f'<path d="M12 50 Q12 84 50 84 Q88 84 88 50Z" fill="#c9783a" {S}/><path d="M16 50 Q30 20 50 24 Q70 20 84 50Z" fill="#e0a02f" {S}/><path d="M34 40 Q50 28 66 40" fill="none" stroke="#b5483a" stroke-width="6" stroke-linecap="round"/><circle cx="42" cy="34" r="3" fill="#2f8f5b"/><circle cx="62" cy="32" r="3" fill="#d6405a"/>'),
 ('KITE', f'<path d="M50 6 L82 40 L50 78 L18 40Z" fill="#e8594a" {S}/><path d="M50 6 L50 78 M18 40 L82 40" {S}/><path d="M50 78 Q40 86 50 92 Q60 98 50 100" fill="none" stroke="#2b2230" stroke-width="2.4"/><path d="M18 40 L50 78 L82 40Z" fill="#f2b441" opacity=".85"/><path d="M50 6 L50 78 M18 40 L82 40" fill="none" {S}/>'),
 ('LOTUS', f'<path d="M50 80 Q18 74 12 44 Q34 48 50 80Z" fill="#f08fb3" {S}/><path d="M50 80 Q82 74 88 44 Q66 48 50 80Z" fill="#f08fb3" {S}/><path d="M50 82 Q28 62 34 26 Q50 40 50 82Z" fill="#f6a8c4" {S}/><path d="M50 82 Q72 62 66 26 Q50 40 50 82Z" fill="#f6a8c4" {S}/><path d="M50 84 Q38 56 50 14 Q62 56 50 84Z" fill="#f9c2d6" {S}/><path d="M16 88 L84 88" stroke="#3fae6f" stroke-width="5" stroke-linecap="round"/>'),
 ('TABLA DRUM', f'<ellipse cx="50" cy="30" rx="34" ry="12" fill="#f3e6c8" {S}/><path d="M16 30 L24 76 Q50 90 76 76 L84 30" fill="#b5483a" {S}/><path d="M16 30 L24 76 Q50 90 76 76 L84 30 Q50 44 16 30Z" fill="#b5483a" {S}/><ellipse cx="50" cy="30" rx="34" ry="12" fill="#f3e6c8" {S}/><ellipse cx="50" cy="30" rx="12" ry="4.4" fill="#2b2230"/><path d="M26 44 L32 76 M42 48 L44 84 M58 48 L56 84 M74 44 L68 76" stroke="#f3e6c8" stroke-width="2.4"/>'),
 ('BOOK', BOZKIR[7][1]),
 ('DHOW BOAT', f'<path d="M50 8 L50 64 L14 64Z" fill="#f7efdc" {S}/><path d="M54 18 L54 64 L84 64Z" fill="#f2b441" {S}/><path d="M6 66 L94 66 Q86 86 70 86 L30 86 Q14 86 6 66Z" fill="#8a5a2f" {S}/><path d="M2 92 Q14 86 26 92 Q38 98 50 92 Q62 86 74 92 Q86 98 98 92" fill="none" stroke="#4a90c2" stroke-width="3.5" stroke-linecap="round"/>'),
 ('LANTERN', BOZKIR[8][1]),
 STAR,
]

BOZKIR = [(n, g(b)) for n, b in BOZKIR]
HINT = [(n, g(b)) for n, b in HINT]
