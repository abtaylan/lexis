// Harf Çemberi metinleri — 13 dil (kullanıcı kuralı: bir özellik tüm dillerde olmalı). {n} sayı yer tutucusu.
import type { Locale } from '@/lib/i18n';

export type HarfStrings = {
  nav: string; title: string; subtitle: string; source: string; srcExam: string; srcPool: string; srcOwn: string;
  exam: string; examAll: string; time: string; min: string; start: string; starting: string; pass: string; send: string;
  placeholder: string; letters: string; correct: string; wrong: string; passed: string; timeUp: string; done: string;
  xp: string; noXp: string; again: string; error: string; unsupported: string; notEnough: string; answerWas: string;
  yourWords: string; examCards: string; startsWith: string; pos: Record<string, string>;
};

const POS_EN = { noun: 'noun', verb: 'verb', adjective: 'adjective', adverb: 'adverb', other: 'other' };

const TR: HarfStrings = {
  nav: 'Harf Çemberi', title: 'Harf Çemberi', subtitle: "A'dan Z'ye her harf için kelimeyi bul. Süre dolmadan çemberi tamamla!",
  source: 'Kelime kaynağı', srcExam: 'Sınav kelimeleri', srcPool: 'Sistem havuzu', srcOwn: 'Kelimelerim',
  exam: 'Sınav', examAll: 'Hepsi', time: 'Süre', min: 'dk', start: 'Başla', starting: 'Hazırlanıyor…', pass: 'Pas', send: 'Gönder',
  placeholder: 'Kelimeyi yaz…', letters: '{n} harf', correct: 'Doğru', wrong: 'Yanlış', passed: 'Pas', timeUp: 'Süre doldu!', done: 'Çember tamamlandı!',
  xp: '+{n} XP kazandın', noXp: 'Bugünkü XP sınırına ulaştın.', again: 'Tekrar oyna', error: 'Bir sorun oluştu, tekrar dene.',
  unsupported: 'Harf Çemberi bu dilde yakında gelecek.', notEnough: 'Bu kaynakta yeterli kelime yok. Başka bir kaynak seç.',
  answerWas: 'Doğrusu', yourWords: 'Kelimeler', examCards: '{n} sınav kartı', startsWith: '{l} ile başlayan',
  pos: { noun: 'isim', verb: 'fiil', adjective: 'sıfat', adverb: 'zarf', other: 'diğer' },
};
const EN: HarfStrings = {
  nav: 'Letter Wheel', title: 'Letter Wheel', subtitle: 'Find a word for every letter from A to Z. Complete the wheel before time runs out!',
  source: 'Word source', srcExam: 'Exam words', srcPool: 'System pool', srcOwn: 'My words',
  exam: 'Exam', examAll: 'All', time: 'Time', min: 'min', start: 'Start', starting: 'Getting ready…', pass: 'Pass', send: 'Submit',
  placeholder: 'Type the word…', letters: '{n} letters', correct: 'Correct', wrong: 'Wrong', passed: 'Passed', timeUp: "Time's up!", done: 'Wheel complete!',
  xp: 'You earned +{n} XP', noXp: "You've hit today's XP limit.", again: 'Play again', error: 'Something went wrong, try again.',
  unsupported: 'Letter Wheel is coming soon in this language.', notEnough: 'Not enough words in this source. Pick another one.',
  answerWas: 'Answer', yourWords: 'Words', examCards: '{n} exam cards', startsWith: 'Starts with {l}', pos: POS_EN,
};
const ES: HarfStrings = {
  nav: 'Rosco de letras', title: 'Rosco de letras', subtitle: 'Encuentra una palabra para cada letra de la A a la Z. ¡Completa el rosco antes de que se acabe el tiempo!',
  source: 'Origen de palabras', srcExam: 'Palabras de examen', srcPool: 'Banco del sistema', srcOwn: 'Mis palabras',
  exam: 'Examen', examAll: 'Todos', time: 'Tiempo', min: 'min', start: 'Empezar', starting: 'Preparando…', pass: 'Pasapalabra', send: 'Enviar',
  placeholder: 'Escribe la palabra…', letters: '{n} letras', correct: 'Correcta', wrong: 'Incorrecta', passed: 'Pasada', timeUp: '¡Se acabó el tiempo!', done: '¡Rosco completado!',
  xp: 'Ganaste +{n} XP', noXp: 'Alcanzaste el límite de XP de hoy.', again: 'Jugar de nuevo', error: 'Algo salió mal, inténtalo de nuevo.',
  unsupported: 'El Rosco de letras llegará pronto en este idioma.', notEnough: 'No hay suficientes palabras en este origen. Elige otro.',
  answerWas: 'Respuesta', yourWords: 'Palabras', examCards: '{n} tarjetas de examen', startsWith: 'Empieza con {l}',
  pos: { noun: 'sustantivo', verb: 'verbo', adjective: 'adjetivo', adverb: 'adverbio', other: 'otro' },
};
const DE: HarfStrings = {
  nav: 'Buchstabenrad', title: 'Buchstabenrad', subtitle: 'Finde zu jedem Buchstaben von A bis Z ein Wort. Schließe das Rad, bevor die Zeit abläuft!',
  source: 'Wortquelle', srcExam: 'Prüfungswörter', srcPool: 'System-Pool', srcOwn: 'Meine Wörter',
  exam: 'Prüfung', examAll: 'Alle', time: 'Zeit', min: 'Min.', start: 'Start', starting: 'Wird vorbereitet…', pass: 'Passen', send: 'Senden',
  placeholder: 'Wort eingeben…', letters: '{n} Buchstaben', correct: 'Richtig', wrong: 'Falsch', passed: 'Gepasst', timeUp: 'Zeit ist um!', done: 'Rad abgeschlossen!',
  xp: 'Du hast +{n} XP verdient', noXp: 'Du hast das heutige XP-Limit erreicht.', again: 'Nochmal spielen', error: 'Etwas ist schiefgelaufen, versuche es erneut.',
  unsupported: 'Das Buchstabenrad kommt bald in dieser Sprache.', notEnough: 'In dieser Quelle gibt es nicht genug Wörter. Wähle eine andere.',
  answerWas: 'Lösung', yourWords: 'Wörter', examCards: '{n} Prüfungskarten', startsWith: 'Beginnt mit {l}',
  pos: { noun: 'Nomen', verb: 'Verb', adjective: 'Adjektiv', adverb: 'Adverb', other: 'sonstige' },
};
const FR: HarfStrings = {
  nav: 'Roue des lettres', title: 'Roue des lettres', subtitle: 'Trouve un mot pour chaque lettre de A à Z. Termine la roue avant la fin du temps !',
  source: 'Source des mots', srcExam: "Mots d'examen", srcPool: 'Banque du système', srcOwn: 'Mes mots',
  exam: 'Examen', examAll: 'Tous', time: 'Temps', min: 'min', start: 'Commencer', starting: 'Préparation…', pass: 'Passer', send: 'Valider',
  placeholder: 'Écris le mot…', letters: '{n} lettres', correct: 'Correct', wrong: 'Faux', passed: 'Passé', timeUp: 'Temps écoulé !', done: 'Roue terminée !',
  xp: 'Tu as gagné +{n} XP', noXp: "Tu as atteint la limite d'XP du jour.", again: 'Rejouer', error: "Un problème est survenu, réessaie.",
  unsupported: 'La Roue des lettres arrive bientôt dans cette langue.', notEnough: "Pas assez de mots dans cette source. Choisis-en une autre.",
  answerWas: 'Réponse', yourWords: 'Mots', examCards: "{n} cartes d'examen", startsWith: 'Commence par {l}',
  pos: { noun: 'nom', verb: 'verbe', adjective: 'adjectif', adverb: 'adverbe', other: 'autre' },
};
const IT: HarfStrings = {
  nav: 'Ruota delle lettere', title: 'Ruota delle lettere', subtitle: 'Trova una parola per ogni lettera dalla A alla Z. Completa la ruota prima che scada il tempo!',
  source: 'Fonte delle parole', srcExam: "Parole d'esame", srcPool: 'Archivio di sistema', srcOwn: 'Le mie parole',
  exam: 'Esame', examAll: 'Tutti', time: 'Tempo', min: 'min', start: 'Inizia', starting: 'Preparazione…', pass: 'Passo', send: 'Invia',
  placeholder: 'Scrivi la parola…', letters: '{n} lettere', correct: 'Corretta', wrong: 'Sbagliata', passed: 'Saltata', timeUp: 'Tempo scaduto!', done: 'Ruota completata!',
  xp: 'Hai guadagnato +{n} XP', noXp: 'Hai raggiunto il limite di XP di oggi.', again: 'Gioca ancora', error: 'Qualcosa è andato storto, riprova.',
  unsupported: 'La Ruota delle lettere arriverà presto in questa lingua.', notEnough: 'Non ci sono abbastanza parole in questa fonte. Scegline un’altra.',
  answerWas: 'Risposta', yourWords: 'Parole', examCards: "{n} schede d'esame", startsWith: 'Inizia con {l}',
  pos: { noun: 'nome', verb: 'verbo', adjective: 'aggettivo', adverb: 'avverbio', other: 'altro' },
};
const PT: HarfStrings = {
  nav: 'Roda de letras', title: 'Roda de letras', subtitle: 'Encontre uma palavra para cada letra de A a Z. Complete a roda antes que o tempo acabe!',
  source: 'Origem das palavras', srcExam: 'Palavras de exame', srcPool: 'Banco do sistema', srcOwn: 'Minhas palavras',
  exam: 'Exame', examAll: 'Todos', time: 'Tempo', min: 'min', start: 'Começar', starting: 'Preparando…', pass: 'Passar', send: 'Enviar',
  placeholder: 'Digite a palavra…', letters: '{n} letras', correct: 'Certa', wrong: 'Errada', passed: 'Passada', timeUp: 'O tempo acabou!', done: 'Roda completa!',
  xp: 'Você ganhou +{n} XP', noXp: 'Você atingiu o limite de XP de hoje.', again: 'Jogar de novo', error: 'Algo deu errado, tente novamente.',
  unsupported: 'A Roda de letras chegará em breve neste idioma.', notEnough: 'Não há palavras suficientes nesta origem. Escolha outra.',
  answerWas: 'Resposta', yourWords: 'Palavras', examCards: '{n} cartões de exame', startsWith: 'Começa com {l}',
  pos: { noun: 'substantivo', verb: 'verbo', adjective: 'adjetivo', adverb: 'advérbio', other: 'outro' },
};
const NL: HarfStrings = {
  nav: 'Letterwiel', title: 'Letterwiel', subtitle: 'Vind een woord bij elke letter van A tot Z. Voltooi het wiel voordat de tijd om is!',
  source: 'Woordbron', srcExam: 'Examenwoorden', srcPool: 'Systeempool', srcOwn: 'Mijn woorden',
  exam: 'Examen', examAll: 'Alle', time: 'Tijd', min: 'min', start: 'Start', starting: 'Voorbereiden…', pass: 'Pas', send: 'Verstuur',
  placeholder: 'Typ het woord…', letters: '{n} letters', correct: 'Goed', wrong: 'Fout', passed: 'Gepast', timeUp: 'Tijd is om!', done: 'Wiel voltooid!',
  xp: 'Je hebt +{n} XP verdiend', noXp: 'Je hebt de XP-limiet van vandaag bereikt.', again: 'Opnieuw spelen', error: 'Er ging iets mis, probeer het opnieuw.',
  unsupported: 'Het Letterwiel komt binnenkort in deze taal.', notEnough: 'Niet genoeg woorden in deze bron. Kies een andere.',
  answerWas: 'Antwoord', yourWords: 'Woorden', examCards: '{n} examenkaarten', startsWith: 'Begint met {l}',
  pos: { noun: 'zelfstandig naamwoord', verb: 'werkwoord', adjective: 'bijvoeglijk naamwoord', adverb: 'bijwoord', other: 'overig' },
};
const RU: HarfStrings = {
  nav: 'Круг букв', title: 'Круг букв', subtitle: 'Найди слово на каждую букву от A до Z. Пройди круг до конца времени!',
  source: 'Источник слов', srcExam: 'Слова для экзаменов', srcPool: 'Системная база', srcOwn: 'Мои слова',
  exam: 'Экзамен', examAll: 'Все', time: 'Время', min: 'мин', start: 'Начать', starting: 'Подготовка…', pass: 'Пас', send: 'Ответить',
  placeholder: 'Введи слово…', letters: 'Букв: {n}', correct: 'Верно', wrong: 'Неверно', passed: 'Пас', timeUp: 'Время вышло!', done: 'Круг пройден!',
  xp: 'Ты получил +{n} XP', noXp: 'Ты достиг сегодняшнего лимита XP.', again: 'Играть снова', error: 'Что-то пошло не так, попробуй ещё раз.',
  unsupported: 'Круг букв скоро появится на этом языке.', notEnough: 'В этом источнике мало слов. Выбери другой.',
  answerWas: 'Ответ', yourWords: 'Слова', examCards: 'Экзаменационных карточек: {n}', startsWith: 'Начинается на {l}',
  pos: { noun: 'существительное', verb: 'глагол', adjective: 'прилагательное', adverb: 'наречие', other: 'другое' },
};
const AR: HarfStrings = {
  nav: 'دائرة الحروف', title: 'دائرة الحروف', subtitle: 'اعثر على كلمة لكل حرف من A إلى Z. أكمل الدائرة قبل انتهاء الوقت!',
  source: 'مصدر الكلمات', srcExam: 'كلمات الامتحانات', srcPool: 'مخزن النظام', srcOwn: 'كلماتي',
  exam: 'الامتحان', examAll: 'الكل', time: 'الوقت', min: 'د', start: 'ابدأ', starting: 'جارٍ التحضير…', pass: 'تخطَّ', send: 'إرسال',
  placeholder: 'اكتب الكلمة…', letters: '{n} أحرف', correct: 'صحيح', wrong: 'خطأ', passed: 'تم التخطي', timeUp: 'انتهى الوقت!', done: 'اكتملت الدائرة!',
  xp: 'ربحت +{n} XP', noXp: 'وصلت إلى حد XP اليوم.', again: 'العب مجددًا', error: 'حدث خطأ، حاول مرة أخرى.',
  unsupported: 'ستتوفر دائرة الحروف قريبًا بهذه اللغة.', notEnough: 'لا توجد كلمات كافية في هذا المصدر. اختر مصدرًا آخر.',
  answerWas: 'الإجابة', yourWords: 'الكلمات', examCards: '{n} بطاقة امتحان', startsWith: 'تبدأ بالحرف {l}',
  pos: { noun: 'اسم', verb: 'فعل', adjective: 'صفة', adverb: 'ظرف', other: 'أخرى' },
};
const JA: HarfStrings = {
  nav: 'レターホイール', title: 'レターホイール', subtitle: 'AからZまでの各文字で始まる単語を見つけよう。時間切れ前にホイールを完成させよう！',
  source: '単語のソース', srcExam: '試験の単語', srcPool: 'システムプール', srcOwn: 'マイ単語',
  exam: '試験', examAll: 'すべて', time: '時間', min: '分', start: 'スタート', starting: '準備中…', pass: 'パス', send: '送信',
  placeholder: '単語を入力…', letters: '{n}文字', correct: '正解', wrong: '不正解', passed: 'パス', timeUp: '時間切れ！', done: 'ホイール完成！',
  xp: '+{n} XPを獲得しました', noXp: '今日のXP上限に達しました。', again: 'もう一度', error: '問題が発生しました。もう一度お試しください。',
  unsupported: 'レターホイールはこの言語では近日公開です。', notEnough: 'このソースには単語が足りません。別のソースを選んでください。',
  answerWas: '答え', yourWords: '単語', examCards: '試験カード{n}枚', startsWith: '{l}で始まる',
  pos: { noun: '名詞', verb: '動詞', adjective: '形容詞', adverb: '副詞', other: 'その他' },
};
const KO: HarfStrings = {
  nav: '글자 원', title: '글자 원', subtitle: 'A부터 Z까지 각 글자로 시작하는 단어를 찾으세요. 시간이 끝나기 전에 원을 완성하세요!',
  source: '단어 출처', srcExam: '시험 단어', srcPool: '시스템 단어장', srcOwn: '내 단어',
  exam: '시험', examAll: '전체', time: '시간', min: '분', start: '시작', starting: '준비 중…', pass: '패스', send: '제출',
  placeholder: '단어를 입력하세요…', letters: '{n}글자', correct: '정답', wrong: '오답', passed: '패스', timeUp: '시간 종료!', done: '원 완성!',
  xp: '+{n} XP를 획득했어요', noXp: '오늘의 XP 한도에 도달했어요.', again: '다시 하기', error: '문제가 발생했어요. 다시 시도해 주세요.',
  unsupported: '글자 원은 이 언어에서 곧 제공됩니다.', notEnough: '이 출처에는 단어가 부족해요. 다른 출처를 선택하세요.',
  answerWas: '정답', yourWords: '단어', examCards: '시험 카드 {n}장', startsWith: '{l}(으)로 시작',
  pos: { noun: '명사', verb: '동사', adjective: '형용사', adverb: '부사', other: '기타' },
};
const ZH: HarfStrings = {
  nav: '字母轮盘', title: '字母轮盘', subtitle: '为A到Z的每个字母找出一个单词。在时间用完前完成轮盘！',
  source: '单词来源', srcExam: '考试词汇', srcPool: '系统词库', srcOwn: '我的单词',
  exam: '考试', examAll: '全部', time: '时间', min: '分钟', start: '开始', starting: '准备中…', pass: '跳过', send: '提交',
  placeholder: '输入单词…', letters: '{n}个字母', correct: '正确', wrong: '错误', passed: '已跳过', timeUp: '时间到！', done: '轮盘完成！',
  xp: '你获得了 +{n} XP', noXp: '你已达到今日XP上限。', again: '再玩一次', error: '出错了，请重试。',
  unsupported: '字母轮盘即将在该语言推出。', notEnough: '该来源的单词不足，请选择其他来源。',
  answerWas: '答案', yourWords: '单词', examCards: '{n}张考试卡片', startsWith: '以{l}开头',
  pos: { noun: '名词', verb: '动词', adjective: '形容词', adverb: '副词', other: '其他' },
};

export const HARF_STRINGS: Record<Locale, HarfStrings> = {
  tr: TR, en: EN, es: ES, de: DE, fr: FR, it: IT, pt: PT, nl: NL, ru: RU, ar: AR, ja: JA, ko: KO, zh: ZH,
};
export const HARF_SECONDS = [180, 300, 480];
export const HARF_EXAMS = ['yds', 'yokdil', 'ielts', 'toefl'];

// Zorluk / rekor / özet satırı metinleri (13 dil). {l} harf sayısı, {s} saniye, {n} sayı.
export type HarfUi = { easy: string; normal: string; fast: string; record: string; summary: string; hint: string; sound: string };
export const HARF_UI: Record<Locale, HarfUi> = {
  tr: { easy: 'Rahat', normal: 'Normal', fast: 'Hızlı', record: 'Rekor: {n}', summary: '{l} harf, {s} saniye', hint: 'Her harf için tanımı oku, kelimeyi yaz. Bilmediğini pas geç, tur sonunda geri gelir. Çemberdeki bir harfe dokunup ona atlayabilirsin.', sound: 'Ses' },
  en: { easy: 'Relaxed', normal: 'Normal', fast: 'Fast', record: 'Record: {n}', summary: '{l} letters, {s} seconds', hint: 'Read the clue for each letter and type the word. Pass on what you don\'t know; it comes back at the end of the round. Tap a letter on the wheel to jump to it.', sound: 'Sound' },
  es: { easy: 'Relajado', normal: 'Normal', fast: 'Rápido', record: 'Récord: {n}', summary: '{l} letras, {s} segundos', hint: 'Lee la pista de cada letra y escribe la palabra. Pasa las que no sepas; vuelven al final de la ronda. Toca una letra del rosco para saltar a ella.', sound: 'Sonido' },
  de: { easy: 'Entspannt', normal: 'Normal', fast: 'Schnell', record: 'Rekord: {n}', summary: '{l} Buchstaben, {s} Sekunden', hint: 'Lies den Hinweis zu jedem Buchstaben und tippe das Wort. Unbekanntes überspringst du; es kommt am Rundenende wieder. Tippe auf einen Buchstaben, um dorthin zu springen.', sound: 'Ton' },
  fr: { easy: 'Détendu', normal: 'Normal', fast: 'Rapide', record: 'Record : {n}', summary: '{l} lettres, {s} secondes', hint: 'Lis l\'indice de chaque lettre et écris le mot. Passe ce que tu ne sais pas ; il revient en fin de tour. Touche une lettre de la roue pour y aller.', sound: 'Son' },
  it: { easy: 'Rilassato', normal: 'Normale', fast: 'Veloce', record: 'Record: {n}', summary: '{l} lettere, {s} secondi', hint: 'Leggi l\'indizio di ogni lettera e scrivi la parola. Passa quelle che non sai: tornano a fine giro. Tocca una lettera della ruota per saltarci.', sound: 'Suono' },
  pt: { easy: 'Tranquilo', normal: 'Normal', fast: 'Rápido', record: 'Recorde: {n}', summary: '{l} letras, {s} segundos', hint: 'Leia a dica de cada letra e escreva a palavra. Passe as que não sabe; voltam no fim da rodada. Toque numa letra da roda para ir até ela.', sound: 'Som' },
  nl: { easy: 'Rustig', normal: 'Normaal', fast: 'Snel', record: 'Record: {n}', summary: '{l} letters, {s} seconden', hint: 'Lees de aanwijzing bij elke letter en typ het woord. Pas wat je niet weet; het komt aan het einde van de ronde terug. Tik op een letter in het wiel om erheen te gaan.', sound: 'Geluid' },
  ru: { easy: 'Спокойно', normal: 'Обычно', fast: 'Быстро', record: 'Рекорд: {n}', summary: '{l} букв, {s} секунд', hint: 'Прочитай подсказку для каждой буквы и впиши слово. Незнакомое пропусти — оно вернётся в конце круга. Нажми на букву в круге, чтобы перейти к ней.', sound: 'Звук' },
  ar: { easy: 'مريح', normal: 'عادي', fast: 'سريع', record: 'الرقم القياسي: {n}', summary: '{l} حرفًا، {s} ثانية', hint: 'اقرأ التلميح لكل حرف واكتب الكلمة. تجاوز ما لا تعرفه وسيعود في نهاية الجولة. المس حرفًا في الدائرة للانتقال إليه.', sound: 'الصوت' },
  ja: { easy: 'ゆったり', normal: 'ふつう', fast: 'はやい', record: '記録: {n}', summary: '{l}文字、{s}秒', hint: '各文字のヒントを読んで単語を入力。分からないものはパスすると、ラウンドの最後に戻ってきます。輪の文字をタップするとそこへ移動できます。', sound: 'サウンド' },
  ko: { easy: '여유', normal: '보통', fast: '빠름', record: '기록: {n}', summary: '{l}글자, {s}초', hint: '각 글자의 힌트를 읽고 단어를 입력하세요. 모르면 패스하면 라운드 끝에 다시 나옵니다. 원의 글자를 누르면 그 글자로 이동합니다.', sound: '소리' },
  zh: { easy: '轻松', normal: '普通', fast: '快速', record: '纪录：{n}', summary: '{l}个字母，{s}秒', hint: '阅读每个字母的提示并输入单词。不会的可以跳过，本轮结束后会再出现。点击轮盘上的字母可直接跳转。', sound: '声音' },
};
export const HARF_LEVELS: { key: 'easy' | 'normal' | 'fast'; seconds: number }[] = [
  { key: 'easy', seconds: 480 }, { key: 'normal', seconds: 300 }, { key: 'fast', seconds: 180 },
];
