# YouTube baslik + aciklama uretici (PROJE.md §8). Kullanim (uzun-video klasorunde): python ortak/aciklama_uret.py [--lang en es ...] [--part s01-k1]
# Girdi: lang/<dil>/<kisim>.json (bolum basliklari), h1-s01-k1/lang/<dil>.js (5 kelime), ses/<dil>/<kisim>.audio.json (gercek bolum zamanlari)
# Cikti: yayin-kuyrugu/<dil>/H1-S01-K1-aciklama.md  ->  "TITLE: ..." satiri + "---" + aciklama govdesi (yukleme gorevi bunu aynen kullanir)
import argparse, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ru', 'ar', 'nl', 'ja', 'ko', 'zh']
NAME = {'en': 'English', 'es': 'Spanish', 'de': 'German', 'fr': 'French', 'it': 'Italian', 'pt': 'Portuguese', 'ru': 'Russian', 'ar': 'Arabic', 'nl': 'Dutch', 'ja': 'Japanese', 'ko': 'Korean', 'zh': 'Chinese'}
T = {  # baslik parcalari: kisim adi, sezon/kisim etiketi, "<dil> ogren"
 'en': ('High Seas', 'Season 1, Part 1 (Episodes 1–5)', 'Learn English with Lexo & Lexa'),
 'es': ('Alta mar', 'Temporada 1, Parte 1 (Episodios 1–5)', 'Aprende español con Lexo & Lexa'),
 'de': ('Auf hoher See', 'Staffel 1, Teil 1 (Folgen 1–5)', 'Deutsch lernen mit Lexo & Lexa'),
 'fr': ('En haute mer', 'Saison 1, Partie 1 (Ép. 1–5)', 'Apprendre le français avec Lexo & Lexa'),
 'it': ('Alto mare', 'Stagione 1, Parte 1 (Episodi 1–5)', "Impara l'italiano con Lexo & Lexa"),
 'pt': ('Alto-mar', 'Temporada 1, Parte 1 (Episódios 1–5)', 'Aprenda português com Lexo & Lexa'),
 'ru': ('В открытом море', 'Сезон 1, часть 1 (серии 1–5)', 'Учим русский с Lexo & Lexa'),
 'ar': ('في أعالي البحار', 'الموسم 1، الجزء 1 (الحلقات 1–5)', 'تعلّم العربية مع Lexo & Lexa'),
 'nl': ('Open zee', 'Seizoen 1, deel 1 (afleveringen 1–5)', 'Leer Nederlands met Lexo & Lexa'),
 'ja': ('大海原', 'シーズン1 パート1（第1〜5話）', 'Lexo & Lexaで日本語を学ぼう'),
 'ko': ('넓은 바다', '시즌 1 파트 1 (1–5화)', 'Lexo & Lexa와 함께 한국어 배우기'),
 'zh': ('茫茫大海', '第1季 第1部分（第1–5集）', '和 Lexo & Lexa 一起学中文'),
}
SUM = {
 'en': "Lexo and his little sister Lexa join Captain Rook's crew for a wild first voyage: a haunted ghost ship, a mutiny over lunch, a map that lies and the storm of the century. Five episodes in one story, with every new word highlighted on screen.",
 'es': "Lexo y su hermanita Lexa se unen a la tripulación del capitán Rook en un primer viaje disparatado: un barco fantasma encantado, un motín a la hora del almuerzo, un mapa que miente y la tormenta del siglo. Cinco episodios en una sola historia, con cada palabra nueva resaltada en pantalla.",
 'de': "Lexo und seine kleine Schwester Lexa heuern bei Kapitän Rook an – zu einer wilden ersten Reise: ein Geisterschiff, eine Meuterei zur Mittagszeit, eine Karte, die lügt, und der Sturm des Jahrhunderts. Fünf Folgen in einer Geschichte, jedes neue Wort wird im Bild hervorgehoben.",
 'fr': "Lexo et sa petite sœur Lexa rejoignent l'équipage du capitaine Rook pour une première traversée folle : un vaisseau fantôme hanté, une mutinerie à l'heure du déjeuner, une carte qui ment et la tempête du siècle. Cinq épisodes en une seule histoire, avec chaque nouveau mot mis en évidence à l'écran.",
 'it': "Lexo e la sua sorellina Lexa si uniscono all'equipaggio del capitano Rook per un primo viaggio scatenato: una nave fantasma stregata, un ammutinamento all'ora di pranzo, una mappa che mente e la tempesta del secolo. Cinque episodi in un'unica storia, con ogni parola nuova evidenziata sullo schermo.",
 'pt': "Lexo e a irmãzinha Lexa se juntam à tripulação do capitão Rook numa primeira viagem maluca: um navio-fantasma assombrado, um motim na hora do almoço, um mapa que mente e a tempestade do século. Cinco episódios numa só história, com cada palavra nova destacada na tela.",
 'ru': "Lexo и его младшая сестра Lexa отправляются в первое безумное плавание с командой капитана Rook: призрачный корабль, бунт во время обеда, карта, которая врёт, и буря века. Пять серий в одной истории, а каждое новое слово подсвечивается на экране.",
 'ar': "ينضم Lexo وأخته الصغيرة Lexa إلى طاقم القبطان Rook في رحلة أولى جامحة: سفينة أشباح مسكونة، وتمرّد وقت الغداء، وخريطة تكذب، وعاصفة القرن. خمس حلقات في قصة واحدة، وتظهر كل كلمة جديدة مميَّزة على الشاشة.",
 'nl': "Lexo en zijn kleine zusje Lexa monsteren aan bij kapitein Rook voor een wilde eerste reis: een spookschip, een muiterij tijdens de lunch, een kaart die liegt en de storm van de eeuw. Vijf afleveringen in één verhaal, met elk nieuw woord gemarkeerd op het scherm.",
 'ja': "Lexoと妹のLexaは、Rook船長の海賊船に乗って初めての大冒険へ。幽霊船、お昼ごはんの反乱、うそをつく地図、そして世紀の嵐。5つのお話が1本になった物語で、新しいことばは画面でハイライトされます。",
 'ko': "Lexo와 동생 Lexa는 Rook 선장의 선원이 되어 정신없는 첫 항해에 나섭니다. 유령선, 점심시간의 반란, 거짓말하는 지도, 그리고 세기의 폭풍까지. 다섯 편이 하나로 이어진 이야기이며 새로운 낱말은 화면에서 강조됩니다.",
 'zh': "Lexo和妹妹Lexa加入Rook船长的船队，开始了一场疯狂的首次航行：一艘闹鬼的幽灵船、午饭时的哗变、一张会撒谎的地图，还有世纪风暴。五集合成一个完整故事，每个新词都会在屏幕上高亮显示。",
}
L = {  # chapters, words, cta, daily, subscribe, shorts, app, ai
 'en': ('Chapters', '5 words from this story', 'Pause the video, spot the highlighted words and use one in a sentence in the comments!', 'A new full story every day, in 12 languages.', 'Subscribe so you never miss a story:', 'Watch the daily Lexo & Lexa Shorts:', 'Learn these words for real with the Lexis app: spaced repetition, games and exam prep in 12 languages.', 'Created with the help of AI tools.'),
 'es': ('Capítulos', '5 palabras de esta historia', '¡Pausa el vídeo, busca las palabras resaltadas y usa una en una frase en los comentarios!', 'Una historia completa nueva cada día, en 12 idiomas.', 'Suscríbete para no perderte ninguna historia:', 'Mira los Shorts diarios de Lexo & Lexa:', 'Aprende estas palabras de verdad con la app Lexis: repetición espaciada, juegos y preparación de exámenes en 12 idiomas.', 'Creado con la ayuda de herramientas de IA.'),
 'de': ('Kapitel', '5 Wörter aus dieser Geschichte', 'Pausiere das Video, finde die hervorgehobenen Wörter und benutze eines in einem Satz in den Kommentaren!', 'Jeden Tag eine neue ganze Geschichte, in 12 Sprachen.', 'Abonniere, damit du keine Geschichte verpasst:', 'Schau die täglichen Lexo & Lexa Shorts:', 'Lerne diese Wörter richtig mit der Lexis-App: Spaced Repetition, Spiele und Prüfungsvorbereitung in 12 Sprachen.', 'Mit Hilfe von KI-Tools erstellt.'),
 'fr': ('Chapitres', '5 mots de cette histoire', 'Mets la vidéo en pause, repère les mots en surbrillance et utilise-en un dans une phrase en commentaire !', 'Une nouvelle histoire complète chaque jour, en 12 langues.', 'Abonne-toi pour ne manquer aucune histoire :', 'Regarde les Shorts quotidiens de Lexo & Lexa :', "Apprends vraiment ces mots avec l'application Lexis : répétition espacée, jeux et préparation aux examens en 12 langues.", "Créé avec l'aide d'outils d'IA."),
 'it': ('Capitoli', '5 parole di questa storia', 'Metti in pausa il video, trova le parole evidenziate e usane una in una frase nei commenti!', 'Ogni giorno una nuova storia completa, in 12 lingue.', 'Iscriviti per non perdere nessuna storia:', 'Guarda gli Shorts quotidiani di Lexo & Lexa:', "Impara davvero queste parole con l'app Lexis: ripetizione spaziata, giochi e preparazione agli esami in 12 lingue.", "Creato con l'aiuto di strumenti di IA."),
 'pt': ('Capítulos', '5 palavras desta história', 'Pause o vídeo, encontre as palavras destacadas e use uma numa frase nos comentários!', 'Uma história completa nova todos os dias, em 12 idiomas.', 'Inscreva-se para não perder nenhuma história:', 'Assista aos Shorts diários de Lexo & Lexa:', 'Aprenda essas palavras de verdade com o app Lexis: repetição espaçada, jogos e preparação para exames em 12 idiomas.', 'Criado com a ajuda de ferramentas de IA.'),
 'ru': ('Главы', '5 слов из этой истории', 'Поставь видео на паузу, найди подсвеченные слова и используй одно из них в предложении в комментариях!', 'Каждый день новая целая история, на 12 языках.', 'Подпишись, чтобы не пропустить ни одной истории:', 'Смотри ежедневные Shorts про Lexo & Lexa:', 'Выучи эти слова по-настоящему в приложении Lexis: интервальное повторение, игры и подготовка к экзаменам на 12 языках.', 'Создано с помощью инструментов ИИ.'),
 'ar': ('الفصول', '5 كلمات من هذه القصة', 'أوقف الفيديو، وابحث عن الكلمات المميَّزة، واستخدم إحداها في جملة داخل التعليقات!', 'قصة كاملة جديدة كل يوم، بـ 12 لغة.', 'اشترك كي لا تفوتك أي قصة:', 'شاهد مقاطع Shorts اليومية عن Lexo & Lexa:', 'تعلّم هذه الكلمات فعلًا مع تطبيق Lexis: التكرار المتباعد والألعاب والتحضير للامتحانات بـ 12 لغة.', 'أُنشئ بمساعدة أدوات الذكاء الاصطناعي.'),
 'nl': ('Hoofdstukken', '5 woorden uit dit verhaal', 'Pauzeer de video, zoek de gemarkeerde woorden en gebruik er één in een zin in de reacties!', 'Elke dag een nieuw volledig verhaal, in 12 talen.', 'Abonneer je zodat je geen verhaal mist:', 'Bekijk de dagelijkse Lexo & Lexa Shorts:', 'Leer deze woorden echt met de Lexis-app: gespreid herhalen, spelletjes en examentraining in 12 talen.', 'Gemaakt met behulp van AI-tools.'),
 'ja': ('チャプター', 'このお話の5つのことば', '動画を止めて、ハイライトされたことばを見つけ、1つ使った文をコメントに書いてみよう！', '毎日、新しい1本まるごとのお話を12言語で。', 'チャンネル登録で、お話を見逃さないでね：', '毎日のLexo & Lexa Shortsはこちら：', 'Lexisアプリでこれらのことばを本当に身につけよう：間隔反復、ゲーム、試験対策を12言語で。', 'AIツールの助けを借りて作成されました。'),
 'ko': ('챕터', '이 이야기의 낱말 5개', '영상을 멈추고 강조된 낱말을 찾아 댓글에 한 문장으로 써 보세요!', '매일 새로운 이야기 한 편을 12개 언어로.', '구독하고 이야기를 놓치지 마세요:', '매일 올라오는 Lexo & Lexa Shorts 보기:', 'Lexis 앱으로 이 낱말들을 제대로 익히세요: 간격 반복, 게임, 시험 대비를 12개 언어로.', 'AI 도구의 도움을 받아 제작되었습니다.'),
 'zh': ('章节', '这个故事里的5个词', '暂停视频，找出高亮的词，并在评论里用其中一个造句吧！', '每天一个全新的完整故事，12种语言。', '订阅频道，不错过任何故事：', '观看每日 Lexo & Lexa Shorts：', '用 Lexis 应用真正学会这些词：间隔重复、游戏和考试备考，支持12种语言。', '由 AI 工具辅助制作。'),
}
TAG = {'en': '#LearnEnglish #EnglishVocabulary', 'es': '#AprenderEspañol #VocabularioEspañol', 'de': '#DeutschLernen #DeutschWortschatz', 'fr': '#ApprendreLeFrançais #VocabulaireFrançais', 'it': '#ImparareItaliano #VocabolarioItaliano', 'pt': '#AprenderPortuguês #VocabulárioPortuguês', 'ru': '#РусскийЯзык #УчимРусский', 'ar': '#تعلم_العربية #مفردات_عربية', 'nl': '#NederlandsLeren #NederlandseWoorden', 'ja': '#日本語学習 #日本語の勉強', 'ko': '#한국어공부 #한국어어휘', 'zh': '#学中文 #中文词汇'}

# §11c: videonun dilinde etiketler (TAGS satiri) + aciklamanin ilk cumlesinde anahtar kelimeler
KW = {'en': 'Learn English vocabulary with a story!', 'es': '¡Aprende vocabulario de español con una historia!', 'de': 'Deutsch lernen mit einer Geschichte: neuer Wortschatz!', 'fr': 'Apprends le vocabulaire français avec une histoire !', 'it': 'Impara il vocabolario italiano con una storia!', 'pt': 'Aprenda vocabulário de português com uma história!', 'ru': 'Учите русские слова с помощью истории!', 'ar': 'تعلّم مفردات العربية مع قصة!', 'nl': 'Leer Nederlandse woordenschat met een verhaal!', 'ja': '物語で日本語の語彙を学ぼう！', 'ko': '이야기로 한국어 어휘를 배워요!', 'zh': '用故事学中文词汇！'}
TAGS = {
 'en': 'learn english, english vocabulary, english story, learn english with stories, english listening practice, B1 english, language learning, vocabulary, animated story for learners, Lexo and Lexa, Lexis',
 'es': 'aprender español, vocabulario en español, historia en español, aprender español con historias, comprensión auditiva español, español B1, aprendizaje de idiomas, vocabulario, historia animada para estudiantes, Lexo y Lexa, Lexis',
 'de': 'Deutsch lernen, deutscher Wortschatz, Geschichte auf Deutsch, Deutsch lernen mit Geschichten, Deutsch Hörverstehen, Deutsch B1, Sprachen lernen, Vokabeln, animierte Geschichte für Lernende, Lexo und Lexa, Lexis',
 'fr': 'apprendre le français, vocabulaire français, histoire en français, apprendre le français avec des histoires, compréhension orale français, français B1, apprentissage des langues, vocabulaire, histoire animée pour apprenants, Lexo et Lexa, Lexis',
 'it': "imparare l'italiano, vocabolario italiano, storia in italiano, imparare l'italiano con le storie, ascolto italiano, italiano B1, imparare le lingue, vocabolario, storia animata per chi studia, Lexo e Lexa, Lexis",
 'pt': 'aprender português, vocabulário em português, história em português, aprender português com histórias, compreensão auditiva português, português B1, aprender idiomas, vocabulário, história animada para estudantes, Lexo e Lexa, Lexis',
 'ru': 'учить русский язык, русский словарный запас, история на русском, учить русский с историями, аудирование русский, русский B1, изучение языков, словарный запас, анимационная история для изучающих, Лексо и Лекса, Lexis',
 'ar': 'تعلم العربية, مفردات عربية, قصة بالعربية, تعلم العربية بالقصص, الاستماع بالعربية, عربية B1, تعلم اللغات, مفردات, قصة متحركة للمتعلمين, ليكسو وليكسا, Lexis',
 'nl': 'Nederlands leren, Nederlandse woordenschat, verhaal in het Nederlands, Nederlands leren met verhalen, Nederlands luisteren oefenen, Nederlands B1, talen leren, woordenschat, geanimeerd verhaal voor leerders, Lexo en Lexa, Lexis',
 'ja': '日本語学習, 日本語 語彙, 日本語のお話, 物語で日本語を学ぶ, 日本語 リスニング, 日本語 B1, 語学学習, 語彙, 学習者向けアニメ, レクソとレクサ, Lexis',
 'ko': '한국어 공부, 한국어 어휘, 한국어 이야기, 이야기로 배우는 한국어, 한국어 듣기 연습, 한국어 B1, 언어 학습, 어휘, 학습자를 위한 애니메이션, 렉소와 렉사, Lexis',
 'zh': '学中文, 中文词汇, 中文故事, 用故事学中文, 中文听力练习, 中文 B1, 语言学习, 词汇, 学习者动画故事, Lexo和Lexa, Lexis',
}
def ts(s):
    s = int(s); h, m, x = s // 3600, s % 3600 // 60, s % 60
    return f'{h}:{m:02d}:{x:02d}' if h else f'{m}:{x:02d}'
def pack(lang, folder):
    s = open(os.path.join(ROOT, folder, 'lang', lang + '.js'), encoding='utf-8').read()
    words = json.loads('[' + re.search(r'"words": \[(.*?)\]', s, re.S).group(1) + ']')
    defs = json.loads('[' + re.search(r'"defs": \[(.*?)\]', s, re.S).group(1) + ']')
    return words, defs
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--lang', nargs='*', default=LANGS); ap.add_argument('--part', default='s01-k1'); ap.add_argument('--folder', default='h1-s01-k1'); a = ap.parse_args()
    kisim = 'H1-' + a.part.upper(); en_words, defs = pack('en', a.folder)
    for lang in a.lang:
        aj = os.path.join(ROOT, 'ses', lang, a.part + '.audio.json')
        if not os.path.exists(aj): print(lang, 'SES YOK, atlandi'); continue
        tl = json.load(open(aj))['timeline']; starts = [x['start'] for x in tl if x['kind'] == 'chapter']
        titles = [c['title'] if 'title' in c else None for c in json.load(open(os.path.join(ROOT, 'lang', lang, a.part + '.json'), encoding='utf-8'))['chapters']]
        words, _ = pack(lang, a.folder)
        kisimad, sezon, learn = T[lang]; ch, wh, cta, daily, sub, shorts, app, ai = L[lang]
        title = f'Lexo & Lexa: {kisimad} — {sezon} | {learn}'
        assert len(title) <= 100, (lang, len(title))
        chap = '\n'.join(f'{ts(s)} {i + 1}. {t}' for i, (s, t) in enumerate(zip(starts, titles)))
        wl = '\n'.join(f'• {w}' + ('' if lang == 'en' else f' = {e}') + f' — {d}' for w, e, d in zip(words, en_words, defs))
        body = f"""{KW[lang]} {SUM[lang]}

A Lexis Production.

⏱ {ch}
{chap}

📖 {wh} (B1)
{wl}
{cta}

🎬 {daily}
{sub} https://www.youtube.com/@lexiswordsapp?sub_confirmation=1
{shorts} https://www.youtube.com/@lexiswordsapp/shorts

📱 {app}
🌐 https://lexiswords.com
🍎 App Store: https://apps.apple.com/tr/app/id6806612758
🤖 Google Play: https://play.google.com/store/apps/details?id=app.lexis.mobile

{ai}

#LexoAndLexa #Lexis {TAG[lang]} #AnimatedStory
"""
        out = os.path.join(ROOT, 'yayin-kuyrugu', lang); os.makedirs(out, exist_ok=True)
        open(os.path.join(out, kisim + '-aciklama.md'), 'w', encoding='utf-8').write(f'TITLE: {title}\nLANGUAGE: {lang}\nTAGS: {TAGS[lang]}\n---\n{body}')
        print(lang, len(title), 'karakter baslik |', chap.splitlines()[1])
if __name__ == '__main__': main()
