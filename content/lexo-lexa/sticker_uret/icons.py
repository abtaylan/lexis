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

DENIZ = [
 ('JUNK SHIP', f'<path d="M6 66 L94 66 Q86 88 68 88 L32 88 Q14 88 6 66Z" fill="#a8693d" {S}/><path d="M50 8 L50 66" stroke="#2b2230" stroke-width="3.2" stroke-linecap="round"/><path d="M52 12 L86 20 L82 62 L52 62Z" fill="#e8594a" {S}/><path d="M52 28 L84 32 M52 44 L83 47" fill="none" {S}/><path d="M48 22 L22 28 L26 62 L48 62Z" fill="#f2b441" {S}/><path d="M48 38 L24 40 M48 50 L25 52" fill="none" {S}/><path d="M2 94 Q14 88 26 94 Q38 100 50 94 Q62 88 74 94 Q86 100 98 94" fill="none" stroke="#2e78a0" stroke-width="3.4" stroke-linecap="round"/>'),
 ('COMPASS', f'<circle cx="50" cy="50" r="40" fill="#f2c24a" {S}/><circle cx="50" cy="50" r="30" fill="#fff8ea" {S}/><path d="M50 22 L58 50 L50 78 L42 50Z" fill="#d6405a" {S}/><path d="M50 22 L58 50 L42 50Z" fill="#2e78a0" {S}/><circle cx="50" cy="50" r="4" fill="#2b2230"/><path d="M50 10 L50 16 M50 84 L50 90 M10 50 L16 50 M84 50 L90 50" stroke="#2b2230" stroke-width="3.2" stroke-linecap="round"/>'),
 ('PEARL', f'<path d="M8 56 Q8 90 50 90 Q92 90 92 56Z" fill="#c9a37a" {S}/><path d="M8 56 Q14 22 50 20 Q86 22 92 56Z" fill="#e6c9a2" {S}/><path d="M24 52 Q50 40 76 52 M30 40 Q50 30 70 40" fill="none" {S}/><circle cx="50" cy="52" r="15" fill="#fff8ea" {S}/><circle cx="45" cy="47" r="4.5" fill="#fff" opacity=".9"/>'),
 ('ANCHOR', f'<circle cx="50" cy="16" r="9" fill="none" stroke="#2b2230" stroke-width="7"/><circle cx="50" cy="16" r="9" fill="none" stroke="#5b6b8c" stroke-width="3.6"/><path d="M50 25 L50 82" stroke="#2b2230" stroke-width="11" stroke-linecap="round"/><path d="M50 25 L50 82" stroke="#5b6b8c" stroke-width="5.4" stroke-linecap="round"/><path d="M30 38 L70 38" stroke="#2b2230" stroke-width="11" stroke-linecap="round"/><path d="M30 38 L70 38" stroke="#5b6b8c" stroke-width="5.4" stroke-linecap="round"/><path d="M12 62 Q16 86 50 88 Q84 86 88 62" fill="none" stroke="#2b2230" stroke-width="11" stroke-linecap="round"/><path d="M12 62 Q16 86 50 88 Q84 86 88 62" fill="none" stroke="#5b6b8c" stroke-width="5.4" stroke-linecap="round"/>'),
 ('SEASHELL', f'<path d="M50 90 L8 44 Q10 14 50 10 Q90 14 92 44Z" fill="#f4a8b8" {S}/><path d="M50 90 L22 24 M50 90 L36 14 M50 90 L50 10 M50 90 L64 14 M50 90 L78 24" fill="none" {S}/><path d="M38 90 L62 90 L56 96 L44 96Z" fill="#e6c9a2" {S}/>'),
 ('TEAPOT', f'<path d="M22 44 Q22 24 50 24 Q78 24 78 44 L76 72 Q72 84 50 84 Q28 84 24 72Z" fill="#4a90c2" {S}/><path d="M44 24 Q50 12 56 24" fill="#f7efdc" {S}/><circle cx="50" cy="14" r="5" fill="#f7efdc" {S}/><path d="M78 40 Q96 36 92 52 Q88 62 77 60" fill="none" {S}/><path d="M23 48 L8 36 Q6 32 12 32 L24 38" fill="#4a90c2" {S}/><path d="M32 46 Q50 38 68 46" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>'),
 ('PORCELAIN VASE', f'<path d="M38 10 L62 10 L60 24 Q84 38 80 64 Q78 90 50 90 Q22 90 20 64 Q16 38 40 24Z" fill="#f7f4ec" {S}/><path d="M36 34 Q50 42 64 34 M26 56 Q50 66 74 56" fill="none" stroke="#2e6fb0" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="74" r="7" fill="none" stroke="#2e6fb0" stroke-width="4"/><path d="M36 10 L64 10" stroke="#2e6fb0" stroke-width="5" stroke-linecap="round"/>'),
 ('BOOK', BOZKIR[7][1]),
 ('MINARET LIGHT', f'<path d="M36 88 L40 36 L60 36 L64 88Z" fill="#f7efdc" {S}/><rect x="34" y="28" width="32" height="10" rx="3" fill="#b5483a" {S}/><path d="M40 28 Q50 6 60 28Z" fill="#f2b441" {S}/><path d="M30 16 L14 8 M70 16 L86 8 M28 24 L10 24 M72 24 L90 24" stroke="#f2b441" stroke-width="4" stroke-linecap="round"/><path d="M44 54 L56 54 M44 70 L56 70" stroke="#2b2230" stroke-width="3.2" stroke-linecap="round"/>'),
 ('COCONUT PALM', f'<path d="M48 90 Q44 60 52 30" fill="none" stroke="#2b2230" stroke-width="12" stroke-linecap="round"/><path d="M48 90 Q44 60 52 30" fill="none" stroke="#a8693d" stroke-width="6" stroke-linecap="round"/><path d="M52 30 Q30 10 8 26 Q32 20 52 30Z" fill="#3fae6f" {S}/><path d="M52 30 Q74 8 94 24 Q70 18 52 30Z" fill="#3fae6f" {S}/><path d="M52 30 Q40 6 20 4 Q40 14 52 30Z" fill="#2f8f5b" {S}/><path d="M52 30 Q64 6 82 6 Q62 14 52 30Z" fill="#2f8f5b" {S}/><circle cx="46" cy="36" r="6" fill="#8a5a2f" {S}/><circle cx="58" cy="36" r="6" fill="#8a5a2f" {S}/>'),
 ('LANTERN', BOZKIR[8][1]),
 STAR,
]
AFRIKA = [
 ('CAMEL', BOZKIR[10][1]),
 ('GOLD INGOT', f'<path d="M10 70 L26 36 L74 36 L90 70Z" fill="#f2c24a" {S}/><path d="M10 70 L90 70 L90 80 L10 80Z" fill="#d9a021" {S}/><path d="M26 36 L34 52 L66 52 L74 36" fill="none" {S}/><path d="M38 44 L48 44" stroke="#fff8dc" stroke-width="4" stroke-linecap="round"/><path d="M78 16 L80 24 L88 26 L80 28 L78 36 L76 28 L68 26 L76 24Z" fill="#fff8dc" {S}/>'),
 ('DHOW BOAT', HINT[9][1]),
 ('MUD MINARET', f'<path d="M34 90 L40 34 L60 34 L66 90Z" fill="#c8643a" {S}/><path d="M40 34 Q50 8 60 34Z" fill="#b5532f" {S}/><path d="M50 8 L50 0" {S}/><circle cx="50" cy="4" r="3" fill="#f2c24a" {S}/><path d="M26 52 L40 52 M60 52 L74 52 M28 70 L38 70 M62 70 L72 70" {S}/><path d="M44 90 L44 76 Q50 68 56 76 L56 90Z" fill="#2b2230" {S}/>'),
 ('SAND DUNE', f'<circle cx="74" cy="28" r="13" fill="#f7c948" {S}/><path d="M2 84 Q26 36 52 60 Q70 44 98 84Z" fill="#e2a24a" {S}/><path d="M2 84 Q30 64 52 76 Q74 62 98 84" fill="none" {S}/><path d="M18 70 Q30 64 40 70" fill="none" stroke="#b8742c" stroke-width="3"/>'),
 ('CLOVES', f'<path d="M50 14 L50 62" stroke="#6b3a1a" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="16" r="10" fill="#a8532a" {S}/><path d="M44 62 Q50 92 56 62Z" fill="#6b3a1a" {S}/><path d="M22 28 L30 56 M78 28 L70 56" stroke="#6b3a1a" stroke-width="6" stroke-linecap="round"/><circle cx="21" cy="26" r="7" fill="#a8532a" {S}/><circle cx="79" cy="26" r="7" fill="#a8532a" {S}/>'),
 ('DATE PALM', f'<path d="M48 92 Q44 62 50 34" fill="none" stroke="#2b2230" stroke-width="11" stroke-linecap="round"/><path d="M48 92 Q44 62 50 34" fill="none" stroke="#a8693d" stroke-width="5.5" stroke-linecap="round"/><path d="M50 34 Q26 18 8 34 Q30 30 50 38Z" fill="#3fae6f" {S}/><path d="M50 34 Q74 18 92 34 Q70 30 50 38Z" fill="#3fae6f" {S}/><path d="M50 34 Q36 8 18 10 Q38 16 50 38Z" fill="#2f8f5b" {S}/><path d="M50 34 Q64 8 82 10 Q62 16 50 38Z" fill="#2f8f5b" {S}/><circle cx="46" cy="44" r="4" fill="#b5483a" {S}/><circle cx="56" cy="46" r="4" fill="#b5483a" {S}/>'),
 ('INK & PEN', f'<path d="M24 56 Q24 40 50 40 Q76 40 76 56 L76 82 Q76 90 50 90 Q24 90 24 82Z" fill="#2f3a6a" {S}/><rect x="38" y="30" width="24" height="12" rx="3" fill="#f7efdc" {S}/><path d="M58 40 L86 6 L92 12 L68 46Z" fill="#f7efdc" {S}/><path d="M86 6 L92 12 L96 2Z" fill="#2b2230" {S}/><path d="M30 62 Q50 70 70 62" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>'),
 ('BOOK', BOZKIR[7][1]),
 ('LANTERN', BOZKIR[8][1]),
 ('RIVER CANOE', f'<path d="M4 58 Q50 84 96 58 L88 70 Q50 92 12 70Z" fill="#8a5a2f" {S}/><path d="M30 56 L52 20 L74 56Z" fill="#f7efdc" {S}/><path d="M52 20 L52 56" {S}/><path d="M2 88 Q14 82 26 88 T50 88 T74 88 T98 88" fill="none" stroke="#4a90c2" stroke-width="4" stroke-linecap="round"/>'),
 STAR,
]
AFRIKA = [(n, g(b)) for n, b in AFRIKA]
DENIZ = [(n, g(b)) for n, b in DENIZ]

BOZKIR = [(n, g(b)) for n, b in BOZKIR]
HINT = [(n, g(b)) for n, b in HINT]

NIL = [
 ('FELUCCA', f'<path d="M6 66 Q50 92 94 66 L86 76 Q50 96 14 76Z" fill="#8a5a2f" {S}/><path d="M48 62 V14" stroke="#2b2230" stroke-width="4"/><path d="M50 16 Q88 34 90 62 H50Z" fill="#fbf4e2" {S}/><path d="M46 28 Q20 44 18 62 H46Z" fill="#f2e3c0" {S}/><path d="M2 90 Q14 84 26 90 T50 90 T74 90 T98 90" fill="none" stroke="#4a90c2" stroke-width="4" stroke-linecap="round"/>'),
 ('SIMIT', f'<circle cx="50" cy="52" r="36" fill="#d9993f" {S}/><circle cx="50" cy="52" r="15" fill="white" {S}/><circle cx="30" cy="34" r="2" fill="#fff4cf"/><circle cx="50" cy="22" r="2" fill="#fff4cf"/><circle cx="72" cy="34" r="2" fill="#fff4cf"/><circle cx="80" cy="54" r="2" fill="#fff4cf"/><circle cx="70" cy="76" r="2" fill="#fff4cf"/><circle cx="48" cy="84" r="2" fill="#fff4cf"/><circle cx="26" cy="72" r="2" fill="#fff4cf"/><circle cx="20" cy="52" r="2" fill="#fff4cf"/>'),
 ('ARCH GATE', f'<path d="M10 90 V40 Q10 8 50 8 Q90 8 90 40 V90Z" fill="#c9a06a" {S}/><path d="M28 90 V48 Q28 28 50 28 Q72 28 72 48 V90Z" fill="#3a2410" {S}/><path d="M50 28 V18" {S}/><circle cx="50" cy="14" r="3" fill="#f2c24a" {S}/>'),
 ('LIGHTHOUSE', f'<path d="M34 90 L40 38 L60 38 L66 90Z" fill="#f7efdc" {S}/><rect x="36" y="26" width="28" height="12" rx="3" fill="#b5483a" {S}/><path d="M40 26 Q50 6 60 26Z" fill="#f2b441" {S}/><path d="M30 16 L14 8 M70 16 L86 8 M28 24 L10 24 M72 24 L90 24" stroke="#f2b441" stroke-width="4" stroke-linecap="round"/><path d="M42 60 H58 M40 74 H60" {S}/>'),
 ('INK & PEN', AFRIKA[7][1]),
 ('RED CAP', f'<path d="M24 74 Q20 28 50 24 Q80 28 76 74Z" fill="#c0392b" {S}/><path d="M18 74 H82 L80 84 H20Z" fill="#8a2a22" {S}/><path d="M50 24 Q60 10 72 18" fill="none" stroke="#2b2230" stroke-width="3"/><path d="M72 18 L70 40" stroke="#2b2230" stroke-width="5" stroke-linecap="round"/>'),
 ('OLIVE BRANCH', f'<path d="M10 82 Q50 62 90 22" fill="none" stroke="#6b4a1a" stroke-width="5" stroke-linecap="round"/><path d="M30 68 Q22 50 38 48 Q44 60 30 68Z M52 56 Q46 38 62 36 Q66 48 52 56Z M72 40 Q68 24 82 22 Q86 34 72 40Z" fill="#6f9a3a" {S}/><ellipse cx="34" cy="78" rx="8" ry="11" fill="#3a4a2a" {S}/><ellipse cx="60" cy="68" rx="8" ry="11" fill="#2f3a24" {S}/>'),
 ('BOOK', BOZKIR[7][1]),
 ('LANTERN', BOZKIR[8][1]),
 ('COMPASS', DENIZ[1][1]),
 ('FISH', f'<path d="M12 50 Q40 20 72 40 L92 24 L88 50 L92 76 L72 60 Q40 80 12 50Z" fill="#7ab0c8" {S}/><circle cx="30" cy="46" r="4" fill="#2b2230"/><path d="M44 36 Q52 50 44 64" fill="none" {S}/>'),
 STAR,
]
NIL = [(n, g(b)) if isinstance(b, str) and not b.startswith('<svg') else (n, b) for n, b in NIL]

BAGDAT = [
 ('DHOW', f'<path d="M6 66 Q50 90 94 66 L86 76 Q50 94 14 76Z" fill="#8a5a2f" {S}/><path d="M48 62 V14" stroke="#2b2230" stroke-width="4"/><path d="M50 16 L90 62 H50Z" fill="#fbf4e2" {S}/><path d="M2 90 Q14 84 26 90 T50 90 T74 90 T98 90" fill="none" stroke="#2e8a8a" stroke-width="4" stroke-linecap="round"/>'),
 ('PAPER', f'<path d="M20 78 L14 30 L66 22 L74 70Z" fill="#f7efdc" {S}/><path d="M30 84 L24 36 L76 28 L84 76Z" fill="#fbf4e2" {S}/><path d="M34 48 L68 43 M36 60 L70 55 M38 72 L62 68" stroke="#2b2230" stroke-width="3" stroke-linecap="round"/>'),
 ('ROUND CITY', f'<circle cx="50" cy="50" r="40" fill="#e3c590" {S}/><circle cx="50" cy="50" r="24" fill="#f7efdc" {S}/><circle cx="50" cy="50" r="8" fill="#1fa39a" {S}/><path d="M50 10 V26 M50 74 V90 M10 50 H26 M74 50 H90" {S}/>'),
 ('WATER JUG', f'<path d="M34 16 H66 L62 28 Q86 40 82 66 Q78 88 50 88 Q22 88 18 66 Q14 40 38 28Z" fill="#4a90c2" {S}/><path d="M30 52 Q50 62 70 52" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M82 40 Q96 44 92 62" fill="none" {S}/>'),
 ('INK & PEN', AFRIKA[7][1]),
 ('ASTROLABE', f'<circle cx="50" cy="54" r="34" fill="#d8a45e" {S}/><circle cx="50" cy="54" r="22" fill="#f2c14e" {S}/><path d="M50 32 V76 M28 54 H72 M34 38 L66 70" stroke="#2b2230" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="54" r="4" fill="#2b2230"/><path d="M42 20 Q50 6 58 20" fill="none" {S}/><circle cx="50" cy="12" r="4" fill="#d8a45e" {S}/>'),
 ('BLUE DOME', f'<rect x="26" y="58" width="48" height="28" fill="#e3c590" {S}/><path d="M22 60 Q22 24 50 24 Q78 24 78 60Z" fill="#2e6fb0" {S}/><path d="M50 24 V10" {S}/><circle cx="50" cy="8" r="3.5" fill="#f2c14e" {S}/><path d="M42 86 V72 Q50 62 58 72 V86Z" fill="#14213d" {S}/><path d="M32 52 Q36 36 48 32" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>'),
 ('BOOK', BOZKIR[7][1]),
 ('TILE', f'<rect x="10" y="10" width="80" height="80" rx="8" fill="#1fa39a" {S}/><path d="M50 18 L60 40 L82 50 L60 60 L50 82 L40 60 L18 50 L40 40Z" fill="#f7efdc" {S}/><circle cx="50" cy="50" r="7" fill="#2e6fb0" {S}/>'),
 ('ROSE', HINT[1][1]),
 ('CARPET', f'<rect x="12" y="22" width="76" height="56" rx="4" fill="#9f1239" {S}/><rect x="22" y="32" width="56" height="36" fill="#f2c14e" {S}/><path d="M50 36 L66 50 L50 64 L34 50Z" fill="#1d4ed8" {S}/><path d="M12 22 V14 M24 22 V14 M36 22 V14 M48 22 V14 M60 22 V14 M72 22 V14 M84 22 V14 M12 78 V86 M24 78 V86 M36 78 V86 M48 78 V86 M60 78 V86 M72 78 V86 M84 78 V86" stroke="#2b2230" stroke-width="3" stroke-linecap="round"/>'),
 STAR,
]
BAGDAT = [(n, g(b)) if isinstance(b, str) and not b.startswith('<svg') else (n, b) for n, b in BAGDAT]

KAFKASYA = [
 ('POMEGRANATE', f'<circle cx="50" cy="56" r="34" fill="#c8423a" {S}/><path d="M38 24 L44 14 L50 22 L56 14 L62 24Z" fill="#a8322c" {S}/><path d="M30 50 Q50 64 70 50" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/><circle cx="40" cy="44" r="3" fill="#f7c948"/><circle cx="58" cy="52" r="3" fill="#f7c948"/>'),
 ('SILK COCOON', f'<ellipse cx="50" cy="54" rx="26" ry="34" fill="#f7efdc" {S}/><path d="M28 40 Q50 52 72 40 M26 56 Q50 68 74 56 M30 72 Q50 82 70 72" fill="none" stroke="#c9b48a" stroke-width="3"/><path d="M50 20 Q60 8 78 12" fill="none" stroke="#e0a030" stroke-width="4" stroke-linecap="round"/>'),
 ('STONE WALL', f'<path d="M6 88 V40 H18 V30 H30 V40 H42 V30 H54 V40 H66 V30 H78 V40 H94 V88Z" fill="#c9a06a" {S}/><path d="M6 58 H94 M6 74 H94 M30 40 V58 M58 40 V58 M18 58 V74 M46 58 V74 M74 58 V74" fill="none" stroke="#2b2230" stroke-width="2.6"/><path d="M38 88 V70 Q46 60 54 70 V88Z" fill="#2b2230"/>'),
 ('RIVER BOAT', f'<path d="M6 60 H94 L82 82 Q50 90 18 82Z" fill="#8a5a2f" {S}/><path d="M50 60 V22" stroke="#2b2230" stroke-width="4"/><path d="M52 24 L80 56 H52Z" fill="#f7efdc" {S}/><path d="M2 92 Q14 86 26 92 T50 92 T74 92 T98 92" fill="none" stroke="#2e6fb0" stroke-width="4" stroke-linecap="round"/>'),
 ('GOLD TULIP', f'<path d="M50 90 V50" stroke="#4f8a3a" stroke-width="5" stroke-linecap="round"/><path d="M50 78 Q28 74 24 56 Q40 62 50 74Z" fill="#6aa04a" {S}/><path d="M30 20 Q30 52 50 54 Q70 52 70 20 Q60 30 50 22 Q40 30 30 20Z" fill="#f2c14e" {S}/>'),
 ('BOOK', BOZKIR[7][1]),
 ('HONEY JAR', f'<path d="M30 30 H70 V40 Q82 48 80 70 Q78 88 50 88 Q22 88 20 70 Q18 48 30 40Z" fill="#e8a020" {S}/><rect x="28" y="20" width="44" height="12" rx="4" fill="#8a5a2f" {S}/><rect x="34" y="52" width="32" height="22" rx="4" fill="#fbf4e2" {S}/><path d="M40 60 H60 M40 68 H54" stroke="#2b2230" stroke-width="2.4" stroke-linecap="round"/>'),
 ('FOUNTAIN', f'<path d="M20 86 H80 L74 70 H26Z" fill="#c9a06a" {S}/><path d="M50 70 V36" stroke="#2b2230" stroke-width="4"/><path d="M50 36 Q30 30 28 56 M50 36 Q70 30 72 56" fill="none" stroke="#4a90c2" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="30" r="5" fill="#8fc7ee" {S}/>'),
 ('SHIP', f'<path d="M8 62 Q50 84 92 62 L82 76 Q50 90 18 76Z" fill="#8a5a2f" {S}/><path d="M36 60 V12 M64 60 V22" stroke="#2b2230" stroke-width="4"/><path d="M38 14 L16 56 H38Z" fill="#fbf4e2" {S}/><path d="M66 24 L88 56 H66Z" fill="#fbf4e2" {S}/><path d="M2 92 Q14 86 26 92 T50 92 T74 92 T98 92" fill="none" stroke="#2e6fb0" stroke-width="4" stroke-linecap="round"/>'),
 ('KEY', f'<circle cx="30" cy="34" r="20" fill="#d8a45e" {S}/><circle cx="30" cy="34" r="8" fill="#fbf4e2" {S}/><path d="M44 48 L86 90 M70 74 L80 64 M60 64 L68 56" fill="none" stroke="#2b2230" stroke-width="12" stroke-linecap="round"/><path d="M44 48 L86 90 M70 74 L80 64 M60 64 L68 56" fill="none" stroke="#d8a45e" stroke-width="6" stroke-linecap="round"/>'),
 ('LIGHTHOUSE', BOZKIR[8][1]),
 STAR,
]
KAFKASYA = [(n, g(b)) if isinstance(b, str) and not b.startswith('<svg') else (n, b) for n, b in KAFKASYA]

ANADOLU = [
 ('WHEAT', f'<path d="M50 94 V30" stroke="#2b2230" stroke-width="4" stroke-linecap="round" fill="none"/><ellipse cx="50" cy="20" rx="7" ry="13" fill="#e0a830" {S}/><ellipse cx="36" cy="34" rx="7" ry="13" transform="rotate(-28 36 34)" fill="#e0a830" {S}/><ellipse cx="64" cy="34" rx="7" ry="13" transform="rotate(28 64 34)" fill="#e0a830" {S}/><ellipse cx="34" cy="54" rx="7" ry="13" transform="rotate(-28 34 54)" fill="#e8b84a" {S}/><ellipse cx="66" cy="54" rx="7" ry="13" transform="rotate(28 66 54)" fill="#e8b84a" {S}/><ellipse cx="36" cy="74" rx="6" ry="11" transform="rotate(-28 36 74)" fill="#e0a830" {S}/><ellipse cx="64" cy="74" rx="6" ry="11" transform="rotate(28 64 74)" fill="#e0a830" {S}/>'),
 ('STONE BRIDGE', f'<path d="M4 38 H96 V76 H4Z" fill="#c9a06a" {S}/><path d="M12 76 Q28 40 44 76Z" fill="#7fb8d8" {S}/><path d="M56 76 Q72 40 88 76Z" fill="#7fb8d8" {S}/><path d="M4 38 V28 H96 V38" fill="none" {S}/><path d="M2 90 Q14 82 26 90 T50 90 T74 90 T98 90" fill="none" stroke="#4a90c2" stroke-width="4" stroke-linecap="round"/>'),
 ('MOSQUE DOME', f'<path d="M26 80 V54 Q26 18 50 18 Q74 18 74 54 V80Z" fill="#f4e6c4" {S}/><path d="M50 18 V8" stroke="#2b2230" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="8" r="3" fill="#f7c948" {S}/><path d="M12 86 V30 H20 V86Z" fill="#f4e6c4" {S}/><path d="M80 86 V30 H88 V86Z" fill="#f4e6c4" {S}/><path d="M10 30 L16 16 L22 30Z" fill="#c4553a" {S}/><path d="M78 30 L84 16 L90 30Z" fill="#c4553a" {S}/><path d="M42 80 V62 Q50 52 58 62 V80Z" fill="#4a6a8a" {S}/><path d="M8 86 H92" {S}/>'),
 ('BLUE TILE', f'<rect x="10" y="10" width="80" height="80" rx="8" fill="#2f6bb0" {S}/><circle cx="50" cy="30" r="10" fill="#fff" {S}/><circle cx="50" cy="70" r="10" fill="#fff" {S}/><circle cx="30" cy="50" r="10" fill="#fff" {S}/><circle cx="70" cy="50" r="10" fill="#fff" {S}/><circle cx="50" cy="50" r="9" fill="#e8553a" {S}/>'),
 KAFKASYA[1],
 BOZKIR[7],
 ('FISHING BOAT', KAFKASYA[3][1]),
 KAFKASYA[7],
 KAFKASYA[9],
 ('LANTERN', f'<path d="M38 18 H62 L66 28 H34Z" fill="#8a5a2f" {S}/><path d="M50 8 V18" stroke="#2b2230" stroke-width="4" stroke-linecap="round"/><path d="M32 28 H68 V72 Q68 82 50 82 Q32 82 32 72Z" fill="#ffe08a" {S}/><path d="M50 40 Q42 54 50 66 Q58 54 50 40Z" fill="#f08a3a" {S}/><path d="M34 86 H66" {S}/>'),
 ('OPEN DOOR', f'<path d="M20 90 V16 Q50 4 80 16 V90Z" fill="#fff0b8" {S}/><path d="M20 90 V16 L50 28 V80Z" fill="#4d7c0f" {S}/><circle cx="42" cy="52" r="3" fill="#f7c948" {S}/><path d="M60 40 L76 34 M62 56 H80 M60 72 L76 78" stroke="#f7c948" stroke-width="3" stroke-linecap="round" fill="none"/>'),
 STAR,
]
ANADOLU = [(n, g(b)) if isinstance(b, str) and not b.startswith('<svg') else (n, b) for n, b in ANADOLU]
