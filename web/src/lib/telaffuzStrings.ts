// web/src/lib/telaffuzStrings.ts — mobile/src/i18n/telaffuzStrings.ts ile AYNI metinler + web'e özel dört metin
// (tarayıcı ses onayı ve tarayıcı desteği). Ortak metni değiştirirsen iki dosyayı birlikte güncelle.
// Telaffuz sayfası (telaffuz/page.tsx) metinleri, 13 arayüz dilinin hepsi (Aralık 2026).
// KURAL: bir özellik tüm dillerde görünür; o öğrenme dilinde henüz yoksa gizlenmez/silikleştirilmez,
// "Yakında" rozeti ve açıklaması gösterilir (kullanıcı isteği, 7 Aralık 2026).
// Çeviriler ilk sürüm; ana dil konuşuru gözden geçirmeli.

export interface TelaffuzStrings {
  title: string; sub: string;
  listenPick: string; listenPickDesc: string;
  speaking: string; speakingDesc: string;
  speakRecall: string; speakRecallDesc: string;
  soonBadge: string; soonMsg: string;
  childOff: string; noSupport: string;
  tapMic: string; listening: string; heard: string; again: string; next: string; skip: string; hear: string;
  good: string; miss: string; answerWas: string; scoreLbl: string;
  noHear: string; denied: string; langNo: string; genericErr: string; practiceNote: string;
  doneTitle: string; doneScore: string; doneXp: string; playAgain: string; loading: string; retry: string;
}

const tr: TelaffuzStrings = {
  title: 'Haydi Konuşalım', sub: 'Dinle, söyle, anında geri bildirim al.',
  listenPick: 'Duy ve Bul', listenPickDesc: 'Kelimeyi duy, anlamını bul. Mikrofon gerekmez.',
  speaking: 'Yankı', speakingDesc: 'Kelimeyi duy ve sen de söyle.',
  speakRecall: 'Dilin Ucunda', speakRecallDesc: 'Anlamı gör, kelimeyi söyle. Daha zor.',
  soonBadge: 'Yakında', soonMsg: 'Bu dil için konuşma etkinliği yakında gelecek. Şimdilik Türkçe ve İngilizce öğrenenlere açık.',
  childOff: 'Konuşma etkinlikleri bu hesapta kapalı.', noSupport: 'Bu cihaz cihaz içi konuşma tanımayı desteklemiyor.',
  tapMic: 'Mikrofona dokun ve söyle', listening: 'Dinliyorum…', heard: 'Duyduğum',
  again: 'Tekrar dene (pratik)', next: 'Sonraki', skip: 'Geç', hear: 'Dinle',
  good: 'Harika!', miss: 'Neredeyse', answerWas: 'Doğrusu', scoreLbl: 'Puan',
  noHear: 'Seni duyamadım, tekrar dene.', denied: 'Mikrofon veya konuşma tanıma izni gerekli. Ayarlardan açabilirsin.',
  langNo: 'Bu dil cihazında çevrimdışı desteklenmiyor.', genericErr: 'Bir sorun oluştu.',
  practiceNote: 'Bu deneme pratik, puana yazılmaz.',
  doneTitle: 'Tamamlandı', doneScore: 'Doğru', doneXp: 'Kazanılan XP', playAgain: 'Tekrar oyna', loading: 'Hazırlanıyor…', retry: 'Tekrar dene',
};

const en: TelaffuzStrings = {
  title: 'Let’s Talk', sub: 'Listen, speak, get instant feedback.',
  listenPick: 'Hear & Find', listenPickDesc: 'Hear the word, find its meaning. No microphone needed.',
  speaking: 'Echo', speakingDesc: 'Hear the word and say it yourself.',
  speakRecall: 'On the Tip of Your Tongue', speakRecallDesc: 'See the meaning, say the word. Harder.',
  soonBadge: 'Coming soon', soonMsg: 'Speaking activities for this language are coming soon. For now they are available when learning English or Turkish.',
  childOff: 'Speaking activities are turned off for this account.', noSupport: 'This device does not support on-device speech recognition.',
  tapMic: 'Tap the microphone and speak', listening: 'Listening…', heard: 'I heard',
  again: 'Try again (practice)', next: 'Next', skip: 'Skip', hear: 'Listen',
  good: 'Great!', miss: 'Almost', answerWas: 'Correct', scoreLbl: 'Score',
  noHear: 'I could not hear you, try again.', denied: 'Microphone and speech recognition permission is required. You can enable it in Settings.',
  langNo: 'This language is not supported offline on your device.', genericErr: 'Something went wrong.',
  practiceNote: 'This try is practice only and is not scored.',
  doneTitle: 'Finished', doneScore: 'Correct', doneXp: 'XP earned', playAgain: 'Play again', loading: 'Getting ready…', retry: 'Try again',
};

const es: TelaffuzStrings = {
  title: 'Hablemos', sub: 'Escucha, habla y recibe comentarios al instante.',
  listenPick: 'Oye y encuentra', listenPickDesc: 'Oye la palabra y encuentra su significado. No necesitas micrófono.',
  speaking: 'Eco', speakingDesc: 'Oye la palabra y dila tú.',
  speakRecall: 'En la punta de la lengua', speakRecallDesc: 'Mira el significado y di la palabra. Más difícil.',
  soonBadge: 'Próximamente', soonMsg: 'Las actividades de habla para este idioma llegarán pronto. Por ahora están disponibles al aprender inglés o turco.',
  childOff: 'Las actividades de habla están desactivadas en esta cuenta.', noSupport: 'Este dispositivo no admite el reconocimiento de voz en el dispositivo.',
  tapMic: 'Toca el micrófono y habla', listening: 'Escuchando…', heard: 'Entendí',
  again: 'Intentar de nuevo (práctica)', next: 'Siguiente', skip: 'Omitir', hear: 'Escuchar',
  good: '¡Genial!', miss: 'Casi', answerWas: 'Correcto', scoreLbl: 'Puntos',
  noHear: 'No te oí, inténtalo de nuevo.', denied: 'Se necesita permiso de micrófono y reconocimiento de voz. Puedes activarlo en Ajustes.',
  langNo: 'Este idioma no es compatible sin conexión en tu dispositivo.', genericErr: 'Algo salió mal.',
  practiceNote: 'Este intento es de práctica y no puntúa.',
  doneTitle: 'Terminado', doneScore: 'Correctas', doneXp: 'XP ganado', playAgain: 'Jugar de nuevo', loading: 'Preparando…', retry: 'Reintentar',
};

const fr: TelaffuzStrings = {
  title: 'Parlons !', sub: 'Écoute, parle et reçois un retour immédiat.',
  listenPick: 'Écoute et trouve', listenPickDesc: 'Écoute le mot et trouve son sens. Pas besoin de micro.',
  speaking: 'Écho', speakingDesc: 'Écoute le mot et dis-le toi-même.',
  speakRecall: 'Sur le bout de la langue', speakRecallDesc: 'Vois le sens et dis le mot. Plus difficile.',
  soonBadge: 'Bientôt', soonMsg: "Les activités orales pour cette langue arrivent bientôt. Pour l'instant, elles sont disponibles pour l'anglais et le turc.",
  childOff: 'Les activités orales sont désactivées pour ce compte.', noSupport: "Cet appareil ne prend pas en charge la reconnaissance vocale sur l'appareil.",
  tapMic: 'Touche le micro et parle', listening: "J'écoute…", heard: "J'ai entendu",
  again: 'Réessayer (entraînement)', next: 'Suivant', skip: 'Passer', hear: 'Écouter',
  good: 'Super !', miss: 'Presque', answerWas: 'Correct', scoreLbl: 'Score',
  noHear: "Je ne t'ai pas entendu, réessaie.", denied: "L'autorisation du micro et de la reconnaissance vocale est nécessaire. Tu peux l'activer dans Réglages.",
  langNo: "Cette langue n'est pas prise en charge hors ligne sur ton appareil.", genericErr: "Un problème est survenu.",
  practiceNote: "Cet essai est un entraînement, il n'est pas noté.",
  doneTitle: 'Terminé', doneScore: 'Correctes', doneXp: 'XP gagnés', playAgain: 'Rejouer', loading: 'Préparation…', retry: 'Réessayer',
};

const de: TelaffuzStrings = {
  title: 'Lass uns sprechen', sub: 'Hören, sprechen, sofort Feedback erhalten.',
  listenPick: 'Hören und finden', listenPickDesc: 'Höre das Wort und finde die Bedeutung. Kein Mikrofon nötig.',
  speaking: 'Echo', speakingDesc: 'Höre das Wort und sprich es nach.',
  speakRecall: 'Auf der Zunge', speakRecallDesc: 'Sieh die Bedeutung und sprich das Wort. Schwieriger.',
  soonBadge: 'Bald verfügbar', soonMsg: 'Sprechaufgaben für diese Sprache kommen bald. Derzeit sind sie beim Lernen von Englisch oder Türkisch verfügbar.',
  childOff: 'Sprechaufgaben sind für dieses Konto deaktiviert.', noSupport: 'Dieses Gerät unterstützt keine Spracherkennung auf dem Gerät.',
  tapMic: 'Tippe auf das Mikrofon und sprich', listening: 'Ich höre zu…', heard: 'Verstanden',
  again: 'Nochmal (Übung)', next: 'Weiter', skip: 'Überspringen', hear: 'Anhören',
  good: 'Super!', miss: 'Fast', answerWas: 'Richtig', scoreLbl: 'Punkte',
  noHear: 'Ich habe dich nicht gehört, versuche es erneut.', denied: 'Mikrofon- und Spracherkennungsberechtigung erforderlich. Du kannst sie in den Einstellungen aktivieren.',
  langNo: 'Diese Sprache wird auf deinem Gerät offline nicht unterstützt.', genericErr: 'Etwas ist schiefgelaufen.',
  practiceNote: 'Dieser Versuch ist nur Übung und zählt nicht.',
  doneTitle: 'Fertig', doneScore: 'Richtig', doneXp: 'Erhaltene XP', playAgain: 'Nochmal spielen', loading: 'Wird vorbereitet…', retry: 'Erneut versuchen',
};

const it: TelaffuzStrings = {
  title: 'Parliamo!', sub: 'Ascolta, parla e ricevi un riscontro immediato.',
  listenPick: 'Ascolta e trova', listenPickDesc: 'Ascolta la parola e trova il significato. Non serve il microfono.',
  speaking: 'Eco', speakingDesc: 'Ascolta la parola e ripetila.',
  speakRecall: 'Sulla punta della lingua', speakRecallDesc: 'Guarda il significato e di’ la parola. Più difficile.',
  soonBadge: 'In arrivo', soonMsg: "Le attività di conversazione per questa lingua arriveranno presto. Per ora sono disponibili per chi studia inglese o turco.",
  childOff: 'Le attività di conversazione sono disattivate per questo account.', noSupport: 'Questo dispositivo non supporta il riconoscimento vocale sul dispositivo.',
  tapMic: 'Tocca il microfono e parla', listening: 'Ascolto…', heard: 'Ho sentito',
  again: 'Riprova (pratica)', next: 'Avanti', skip: 'Salta', hear: 'Ascolta',
  good: 'Ottimo!', miss: 'Quasi', answerWas: 'Corretto', scoreLbl: 'Punti',
  noHear: 'Non ti ho sentito, riprova.', denied: "Serve il permesso per microfono e riconoscimento vocale. Puoi attivarlo in Impostazioni.",
  langNo: 'Questa lingua non è supportata offline sul tuo dispositivo.', genericErr: 'Qualcosa è andato storto.',
  practiceNote: 'Questo tentativo è solo pratica e non conta.',
  doneTitle: 'Completato', doneScore: 'Corrette', doneXp: 'XP guadagnati', playAgain: 'Gioca ancora', loading: 'Preparazione…', retry: 'Riprova',
};

const pt: TelaffuzStrings = {
  title: 'Vamos falar', sub: 'Ouça, fale e receba feedback na hora.',
  listenPick: 'Ouça e encontre', listenPickDesc: 'Ouça a palavra e encontre o significado. Não precisa de microfone.',
  speaking: 'Eco', speakingDesc: 'Ouça a palavra e repita.',
  speakRecall: 'Na ponta da língua', speakRecallDesc: 'Veja o significado e diga a palavra. Mais difícil.',
  soonBadge: 'Em breve', soonMsg: 'As atividades de fala para este idioma chegam em breve. Por enquanto, estão disponíveis para quem aprende inglês ou turco.',
  childOff: 'As atividades de fala estão desativadas nesta conta.', noSupport: 'Este dispositivo não oferece reconhecimento de voz no próprio aparelho.',
  tapMic: 'Toque no microfone e fale', listening: 'Ouvindo…', heard: 'Entendi',
  again: 'Tentar de novo (prática)', next: 'Próxima', skip: 'Pular', hear: 'Ouvir',
  good: 'Ótimo!', miss: 'Quase', answerWas: 'Correto', scoreLbl: 'Pontos',
  noHear: 'Não consegui ouvir, tente de novo.', denied: 'É preciso permitir microfone e reconhecimento de voz. Você pode ativar em Ajustes.',
  langNo: 'Este idioma não é compatível offline no seu aparelho.', genericErr: 'Algo deu errado.',
  practiceNote: 'Esta tentativa é só prática e não conta pontos.',
  doneTitle: 'Concluído', doneScore: 'Corretas', doneXp: 'XP ganho', playAgain: 'Jogar de novo', loading: 'Preparando…', retry: 'Tentar de novo',
};

const nl: TelaffuzStrings = {
  title: 'Laten we praten', sub: 'Luister, spreek en krijg direct feedback.',
  listenPick: 'Hoor en vind', listenPickDesc: 'Hoor het woord en vind de betekenis. Geen microfoon nodig.',
  speaking: 'Echo', speakingDesc: 'Hoor het woord en zeg het zelf.',
  speakRecall: 'Op het puntje van mijn tong', speakRecallDesc: 'Zie de betekenis en zeg het woord. Moeilijker.',
  soonBadge: 'Binnenkort', soonMsg: 'Spreekoefeningen voor deze taal komen binnenkort. Nu zijn ze beschikbaar bij het leren van Engels of Turks.',
  childOff: 'Spreekoefeningen staan uit voor dit account.', noSupport: 'Dit apparaat ondersteunt geen spraakherkenning op het apparaat.',
  tapMic: 'Tik op de microfoon en spreek', listening: 'Ik luister…', heard: 'Ik hoorde',
  again: 'Opnieuw (oefening)', next: 'Volgende', skip: 'Overslaan', hear: 'Luisteren',
  good: 'Geweldig!', miss: 'Bijna', answerWas: 'Juist', scoreLbl: 'Score',
  noHear: 'Ik kon je niet horen, probeer opnieuw.', denied: 'Toestemming voor microfoon en spraakherkenning is nodig. Je kunt dit aanzetten in Instellingen.',
  langNo: 'Deze taal wordt offline niet ondersteund op je apparaat.', genericErr: 'Er ging iets mis.',
  practiceNote: 'Deze poging is alleen oefening en telt niet mee.',
  doneTitle: 'Klaar', doneScore: 'Goed', doneXp: 'Verdiende XP', playAgain: 'Opnieuw spelen', loading: 'Voorbereiden…', retry: 'Opnieuw proberen',
};

const ru: TelaffuzStrings = {
  title: 'Давай поговорим', sub: 'Слушайте, говорите и сразу получайте оценку.',
  listenPick: 'Услышь и найди', listenPickDesc: 'Услышьте слово и найдите его значение. Микрофон не нужен.',
  speaking: 'Эхо', speakingDesc: 'Услышьте слово и повторите его.',
  speakRecall: 'На кончике языка', speakRecallDesc: 'Посмотрите значение и скажите слово. Сложнее.',
  soonBadge: 'Скоро', soonMsg: 'Речевые задания для этого языка скоро появятся. Пока они доступны при изучении английского или турецкого.',
  childOff: 'Речевые задания отключены для этого аккаунта.', noSupport: 'Это устройство не поддерживает распознавание речи на устройстве.',
  tapMic: 'Нажмите на микрофон и говорите', listening: 'Слушаю…', heard: 'Я услышал',
  again: 'Ещё раз (практика)', next: 'Далее', skip: 'Пропустить', hear: 'Слушать',
  good: 'Отлично!', miss: 'Почти', answerWas: 'Правильно', scoreLbl: 'Баллы',
  noHear: 'Не расслышал, попробуйте ещё раз.', denied: 'Нужно разрешение на микрофон и распознавание речи. Включите его в настройках.',
  langNo: 'Этот язык не поддерживается офлайн на вашем устройстве.', genericErr: 'Что-то пошло не так.',
  practiceNote: 'Эта попытка тренировочная и не засчитывается.',
  doneTitle: 'Готово', doneScore: 'Верно', doneXp: 'Получено XP', playAgain: 'Играть снова', loading: 'Подготовка…', retry: 'Повторить',
};

const ja: TelaffuzStrings = {
  title: '話してみよう', sub: '聞いて、話して、すぐにフィードバック。',
  listenPick: '聞いて探す', listenPickDesc: '単語を聞いて意味を選びます。マイクは不要です。',
  speaking: 'エコー', speakingDesc: '単語を聞いて、自分でも言ってみましょう。',
  speakRecall: 'のどまで出かかった', speakRecallDesc: '意味を見て単語を言います。やや難しめ。',
  soonBadge: '近日公開', soonMsg: 'この言語の会話アクティビティは近日公開予定です。現在は英語またはトルコ語を学習中の方が利用できます。',
  childOff: 'このアカウントでは会話アクティビティはオフです。', noSupport: 'この端末は端末内の音声認識に対応していません。',
  tapMic: 'マイクをタップして話してください', listening: '聞き取り中…', heard: '認識結果',
  again: 'もう一度（練習）', next: '次へ', skip: 'スキップ', hear: '聞く',
  good: 'すばらしい！', miss: 'おしい', answerWas: '正解', scoreLbl: 'スコア',
  noHear: '聞き取れませんでした。もう一度お試しください。', denied: 'マイクと音声認識の許可が必要です。設定から有効にできます。',
  langNo: 'この言語は端末のオフライン認識に対応していません。', genericErr: '問題が発生しました。',
  practiceNote: 'この挑戦は練習のみで、採点されません。',
  doneTitle: '完了', doneScore: '正解', doneXp: '獲得XP', playAgain: 'もう一度', loading: '準備中…', retry: '再試行',
};

const ko: TelaffuzStrings = {
  title: '같이 말해요', sub: '듣고, 말하고, 바로 피드백을 받으세요.',
  listenPick: '듣고 찾기', listenPickDesc: '단어를 듣고 뜻을 찾으세요. 마이크가 필요 없습니다.',
  speaking: '메아리', speakingDesc: '단어를 듣고 직접 말해 보세요.',
  speakRecall: '혀끝에서 맴돌아요', speakRecallDesc: '뜻을 보고 단어를 말하세요. 더 어렵습니다.',
  soonBadge: '곧 제공', soonMsg: '이 언어의 말하기 활동은 곧 제공될 예정입니다. 현재는 영어 또는 터키어를 배울 때 사용할 수 있습니다.',
  childOff: '이 계정에서는 말하기 활동이 꺼져 있습니다.', noSupport: '이 기기는 기기 내 음성 인식을 지원하지 않습니다.',
  tapMic: '마이크를 누르고 말하세요', listening: '듣는 중…', heard: '인식된 말',
  again: '다시 시도 (연습)', next: '다음', skip: '건너뛰기', hear: '듣기',
  good: '훌륭해요!', miss: '아깝네요', answerWas: '정답', scoreLbl: '점수',
  noHear: '목소리를 듣지 못했어요. 다시 시도해 주세요.', denied: '마이크와 음성 인식 권한이 필요합니다. 설정에서 켤 수 있습니다.',
  langNo: '이 언어는 기기에서 오프라인으로 지원되지 않습니다.', genericErr: '문제가 발생했습니다.',
  practiceNote: '이번 시도는 연습이며 점수에 반영되지 않습니다.',
  doneTitle: '완료', doneScore: '정답', doneXp: '획득 XP', playAgain: '다시 하기', loading: '준비 중…', retry: '다시 시도',
};

const zh: TelaffuzStrings = {
  title: '开口说', sub: '听、说，即时获得反馈。',
  listenPick: '听音找词', listenPickDesc: '听单词，找出它的意思。无需麦克风。',
  speaking: '回声', speakingDesc: '听单词，然后自己说一遍。',
  speakRecall: '脱口而出', speakRecallDesc: '看释义，说出单词。难度更高。',
  soonBadge: '即将推出', soonMsg: '该语言的口语练习即将推出。目前学习英语或土耳其语时可用。',
  childOff: '此账号已关闭口语练习。', noSupport: '此设备不支持设备端语音识别。',
  tapMic: '点击麦克风并开口说', listening: '正在听…', heard: '识别到',
  again: '再试一次（练习）', next: '下一个', skip: '跳过', hear: '播放',
  good: '太棒了！', miss: '差一点', answerWas: '正确答案', scoreLbl: '得分',
  noHear: '没听清，请再试一次。', denied: '需要麦克风和语音识别权限，可在设置中开启。',
  langNo: '您的设备不支持该语言的离线识别。', genericErr: '出了点问题。',
  practiceNote: '这次尝试仅作练习，不计分。',
  doneTitle: '完成', doneScore: '答对', doneXp: '获得 XP', playAgain: '再玩一次', loading: '准备中…', retry: '重试',
};

const ar: TelaffuzStrings = {
  title: 'هيا نتحدث', sub: 'استمع وتحدث واحصل على ملاحظات فورية.',
  listenPick: 'استمع وابحث', listenPickDesc: 'استمع إلى الكلمة واعثر على معناها. لا حاجة إلى الميكروفون.',
  speaking: 'صدى', speakingDesc: 'استمع إلى الكلمة ثم انطقها بنفسك.',
  speakRecall: 'على طرف اللسان', speakRecallDesc: 'انظر إلى المعنى وانطق الكلمة. أصعب.',
  soonBadge: 'قريبًا', soonMsg: 'أنشطة التحدث لهذه اللغة قادمة قريبًا. هي متاحة حاليًا عند تعلّم الإنجليزية أو التركية.',
  childOff: 'أنشطة التحدث متوقفة لهذا الحساب.', noSupport: 'هذا الجهاز لا يدعم التعرف على الكلام داخل الجهاز.',
  tapMic: 'اضغط على الميكروفون وتحدث', listening: 'جارٍ الاستماع…', heard: 'سمعتُ',
  again: 'حاول مجددًا (تدريب)', next: 'التالي', skip: 'تخطٍّ', hear: 'استماع',
  good: 'رائع!', miss: 'تقريبًا', answerWas: 'الصحيح', scoreLbl: 'النتيجة',
  noHear: 'لم أسمعك، حاول مرة أخرى.', denied: 'يلزم إذن الميكروفون والتعرف على الكلام. يمكنك تفعيله من الإعدادات.',
  langNo: 'هذه اللغة غير مدعومة دون اتصال على جهازك.', genericErr: 'حدث خطأ ما.',
  practiceNote: 'هذه المحاولة للتدريب فقط ولا تُحتسب.',
  doneTitle: 'اكتمل', doneScore: 'صحيح', doneXp: 'نقاط XP المكتسبة', playAgain: 'العب مجددًا', loading: 'جارٍ التحضير…', retry: 'أعد المحاولة',
};

const ALL: Record<string, TelaffuzStrings> = { tr, en, es, fr, de, it, pt, nl, ru, ja, ko, zh, ar };

export interface WebExtra { consentBody: string; consentCheck: string; consentBtn: string; browserNo: string }
const WEB_EXTRA: Record<string, WebExtra> = {
  tr: { consentBody: 'Web’de konuşma tanıma tarayıcının kendi servisiyle çalışır; tarayıcıya göre sesin tarayıcı sağlayıcısının sunucularına gönderilebilir. Lexis sesini kaydetmez ve saklamaz. Mobil uygulamada tanıma cihaz üzerinde yapılır.', consentCheck: '13 yaşında veya daha büyüğüm ve bunu anladım.', consentBtn: 'Devam et', browserNo: 'Bu tarayıcı konuşma tanımayı desteklemiyor. Chrome, Edge veya Safari dene.' },
  en: { consentBody: 'On the web, speech recognition runs through your browser’s own service, so depending on the browser your voice may be sent to the browser provider’s servers. Lexis does not record or store your voice. In the mobile app, recognition happens on your device.', consentCheck: 'I am 13 or older and I understand this.', consentBtn: 'Continue', browserNo: 'This browser does not support speech recognition. Try Chrome, Edge or Safari.' },
  es: { consentBody: 'En la web, el reconocimiento de voz usa el servicio del propio navegador, así que según el navegador tu voz puede enviarse a los servidores de su proveedor. Lexis no graba ni guarda tu voz. En la app móvil el reconocimiento se hace en tu dispositivo.', consentCheck: 'Tengo 13 años o más y lo entiendo.', consentBtn: 'Continuar', browserNo: 'Este navegador no admite el reconocimiento de voz. Prueba Chrome, Edge o Safari.' },
  fr: { consentBody: 'Sur le web, la reconnaissance vocale passe par le service propre au navigateur : selon le navigateur, ta voix peut être envoyée aux serveurs de son éditeur. Lexis n\'enregistre ni ne conserve ta voix. Dans l\'application mobile, la reconnaissance se fait sur ton appareil.', consentCheck: 'J\'ai 13 ans ou plus et je comprends.', consentBtn: 'Continuer', browserNo: 'Ce navigateur ne prend pas en charge la reconnaissance vocale. Essaie Chrome, Edge ou Safari.' },
  de: { consentBody: 'Im Web läuft die Spracherkennung über den Dienst deines Browsers; je nach Browser kann deine Stimme an die Server des Browser-Anbieters gesendet werden. Lexis nimmt deine Stimme weder auf noch speichert sie. In der mobilen App erfolgt die Erkennung auf deinem Gerät.', consentCheck: 'Ich bin 13 oder älter und habe das verstanden.', consentBtn: 'Weiter', browserNo: 'Dieser Browser unterstützt keine Spracherkennung. Probiere Chrome, Edge oder Safari.' },
  it: { consentBody: 'Sul web il riconoscimento vocale usa il servizio del browser: a seconda del browser, la tua voce può essere inviata ai server del suo fornitore. Lexis non registra né conserva la tua voce. Nell\'app mobile il riconoscimento avviene sul dispositivo.', consentCheck: 'Ho 13 anni o più e ho capito.', consentBtn: 'Continua', browserNo: 'Questo browser non supporta il riconoscimento vocale. Prova Chrome, Edge o Safari.' },
  pt: { consentBody: 'Na web, o reconhecimento de voz usa o serviço do próprio navegador; dependendo do navegador, sua voz pode ser enviada aos servidores do fornecedor dele. O Lexis não grava nem armazena sua voz. No app móvel, o reconhecimento é feito no seu aparelho.', consentCheck: 'Tenho 13 anos ou mais e entendo isso.', consentBtn: 'Continuar', browserNo: 'Este navegador não é compatível com reconhecimento de voz. Tente Chrome, Edge ou Safari.' },
  nl: { consentBody: 'Op het web werkt spraakherkenning via de eigen dienst van je browser; afhankelijk van de browser kan je stem naar de servers van de browseraanbieder worden gestuurd. Lexis neemt je stem niet op en slaat deze niet op. In de mobiele app gebeurt herkenning op je apparaat.', consentCheck: 'Ik ben 13 jaar of ouder en begrijp dit.', consentBtn: 'Doorgaan', browserNo: 'Deze browser ondersteunt geen spraakherkenning. Probeer Chrome, Edge of Safari.' },
  ru: { consentBody: 'В веб-версии распознавание речи работает через службу самого браузера: в зависимости от браузера ваш голос может отправляться на серверы его разработчика. Lexis не записывает и не хранит ваш голос. В мобильном приложении распознавание выполняется на устройстве.', consentCheck: 'Мне 13 лет или больше, и я это понимаю.', consentBtn: 'Продолжить', browserNo: 'Этот браузер не поддерживает распознавание речи. Попробуйте Chrome, Edge или Safari.' },
  ja: { consentBody: 'Web版の音声認識はブラウザ自身のサービスで動作し、ブラウザによっては音声がブラウザ提供元のサーバーに送信されることがあります。Lexisは音声を録音・保存しません。モバイルアプリでは認識は端末上で行われます。', consentCheck: '13歳以上であり、内容を理解しました。', consentBtn: '続ける', browserNo: 'このブラウザは音声認識に対応していません。Chrome、Edge、Safariをお試しください。' },
  ko: { consentBody: '웹에서는 음성 인식이 브라우저 자체 서비스로 작동하므로, 브라우저에 따라 음성이 브라우저 제공업체 서버로 전송될 수 있습니다. Lexis는 음성을 녹음하거나 저장하지 않습니다. 모바일 앱에서는 인식이 기기에서 이루어집니다.', consentCheck: '만 13세 이상이며 내용을 이해했습니다.', consentBtn: '계속', browserNo: '이 브라우저는 음성 인식을 지원하지 않습니다. Chrome, Edge 또는 Safari를 사용해 보세요.' },
  zh: { consentBody: '在网页版中，语音识别通过浏览器自带的服务运行，视浏览器而定，您的语音可能会被发送到浏览器提供商的服务器。Lexis 不会录制或保存您的语音。在手机应用中，识别在设备上完成。', consentCheck: '我已年满 13 岁，并了解以上内容。', consentBtn: '继续', browserNo: '此浏览器不支持语音识别。请尝试 Chrome、Edge 或 Safari。' },
  ar: { consentBody: 'في نسخة الويب يعمل التعرف على الكلام عبر خدمة المتصفح نفسه، وقد يُرسَل صوتك إلى خوادم مزوّد المتصفح بحسب المتصفح. لا تسجّل Lexis صوتك ولا تحفظه. في تطبيق الجوال يتم التعرف على الكلام على جهازك.', consentCheck: 'عمري 13 عامًا أو أكثر وأفهم ذلك.', consentBtn: 'متابعة', browserNo: 'هذا المتصفح لا يدعم التعرف على الكلام. جرّب Chrome أو Edge أو Safari.' },
};

export function telaffuzT(locale: string): TelaffuzStrings & WebExtra {
  return { ...(ALL[locale] ?? en), ...(WEB_EXTRA[locale] ?? WEB_EXTRA.en) };
}

// Kelime havuzu seçimi (Kendi Kelimelerim / Genel Havuz): Kelime Oyunları'nın 13 dillik metinlerinden alındı.
export interface PoolStrings { poolOwnLabel: string; poolOwnDesc: string; poolGeneralLabel: string; poolGeneralDesc: string; ownEmptyError: string; generalEmptyError: string }
const POOL_STRINGS: Record<string, PoolStrings> = {
  tr: {"poolOwnLabel": "Kendi Kelimelerim", "poolOwnDesc": "Öğrendiğin kelimelerle pratik yap", "poolGeneralLabel": "Genel Havuz", "poolGeneralDesc": "Geniş kelime havuzundan rastgele sorular", "ownEmptyError": "Henüz kelime eklemedin. Önce birkaç kelime ekle.", "generalEmptyError": "Bu dil çifti için genel havuzda kelime yok."},
  en: {"poolOwnLabel": "My Words", "poolOwnDesc": "Practice with the words you are learning", "poolGeneralLabel": "General Pool", "poolGeneralDesc": "Random questions from a large word pool", "ownEmptyError": "You haven't added any words yet. Add a few words first.", "generalEmptyError": "No words available in the general pool for this language pair."},
  es: {"poolOwnLabel": "Mis palabras", "poolOwnDesc": "Practica con las palabras que estás aprendiendo", "poolGeneralLabel": "Grupo general", "poolGeneralDesc": "Preguntas aleatorias de un gran grupo de palabras", "ownEmptyError": "Aún no has añadido palabras. Añade algunas primero.", "generalEmptyError": "No hay palabras disponibles en el grupo general para este par de idiomas."},
  fr: {"poolOwnLabel": "Mes mots", "poolOwnDesc": "Entraîne-toi avec les mots que tu apprends", "poolGeneralLabel": "Pool général", "poolGeneralDesc": "Questions aléatoires issues d'un grand pool de mots", "ownEmptyError": "Tu n'as pas encore ajouté de mots. Ajoute d'abord quelques mots.", "generalEmptyError": "Aucun mot disponible dans le pool général pour cette paire de langues."},
  de: {"poolOwnLabel": "Meine Wörter", "poolOwnDesc": "Übe mit den Wörtern, die du lernst", "poolGeneralLabel": "Allgemeiner Pool", "poolGeneralDesc": "Zufällige Fragen aus einem großen Wortpool", "ownEmptyError": "Du hast noch keine Wörter hinzugefügt. Füge zuerst ein paar Wörter hinzu.", "generalEmptyError": "Für dieses Sprachpaar sind keine Wörter im allgemeinen Pool verfügbar."},
  it: {"poolOwnLabel": "Le mie parole", "poolOwnDesc": "Esercitati con le parole che stai imparando", "poolGeneralLabel": "Pool generale", "poolGeneralDesc": "Domande casuali da un ampio pool di parole", "ownEmptyError": "Non hai ancora aggiunto parole. Aggiungi prima qualche parola.", "generalEmptyError": "Nessuna parola disponibile nel pool generale per questa coppia di lingue."},
  pt: {"poolOwnLabel": "As Minhas Palavras", "poolOwnDesc": "Pratica com as palavras que estás a aprender", "poolGeneralLabel": "Conjunto Geral", "poolGeneralDesc": "Perguntas aleatórias de um grande conjunto de palavras", "ownEmptyError": "Ainda não adicionaste nenhuma palavra. Adiciona algumas palavras primeiro.", "generalEmptyError": "Não há palavras disponíveis no conjunto geral para este par de idiomas."},
  nl: {"poolOwnLabel": "Mijn woorden", "poolOwnDesc": "Oefen met de woorden die je aan het leren bent", "poolGeneralLabel": "Algemene pool", "poolGeneralDesc": "Willekeurige vragen uit een grote woordenpool", "ownEmptyError": "Je hebt nog geen woorden toegevoegd. Voeg eerst een paar woorden toe.", "generalEmptyError": "Er zijn geen woorden beschikbaar in de algemene pool voor dit taalpaar."},
  ru: {"poolOwnLabel": "Мои слова", "poolOwnDesc": "Тренируйся на словах, которые изучаешь", "poolGeneralLabel": "Общий пул", "poolGeneralDesc": "Случайные вопросы из большого пула слов", "ownEmptyError": "Вы ещё не добавили слов. Сначала добавьте несколько слов.", "generalEmptyError": "В общем пуле нет слов для этой языковой пары."},
  ja: {"poolOwnLabel": "自分の単語", "poolOwnDesc": "学習中の単語で練習する", "poolGeneralLabel": "一般プール", "poolGeneralDesc": "大きな単語プールからランダムに出題", "ownEmptyError": "まだ単語を追加していません。まず単語をいくつか追加してください。", "generalEmptyError": "この言語ペアの一般プールに単語がありません。"},
  ko: {"poolOwnLabel": "내 단어", "poolOwnDesc": "배우고 있는 단어로 연습하세요", "poolGeneralLabel": "일반 풀", "poolGeneralDesc": "큰 단어 풀에서 무작위로 출제됩니다", "ownEmptyError": "아직 추가한 단어가 없습니다. 먼저 단어를 몇 개 추가하세요.", "generalEmptyError": "이 언어 쌍에는 일반 풀에 단어가 없습니다."},
  zh: {"poolOwnLabel": "我的单词", "poolOwnDesc": "用你正在学习的单词练习", "poolGeneralLabel": "通用词库", "poolGeneralDesc": "来自大型词库的随机题目", "ownEmptyError": "你还没有添加任何单词。请先添加几个单词。", "generalEmptyError": "通用词库中没有此语言组合的单词。"},
  ar: {"poolOwnLabel": "كلماتي", "poolOwnDesc": "تدرب بالكلمات التي تتعلمها", "poolGeneralLabel": "المجموعة العامة", "poolGeneralDesc": "أسئلة عشوائية من مجموعة كبيرة من الكلمات", "ownEmptyError": "لم تُضف أي كلمة بعد. أضف بعض الكلمات أولًا.", "generalEmptyError": "لا توجد كلمات في المجموعة العامة لهذا الزوج اللغوي."},
};
export function poolT(locale: string): PoolStrings { return POOL_STRINGS[locale] ?? POOL_STRINGS.en; }
