// reviewPromptStrings.ts — uygulama-içi "Lexis'i puanla" (Google Play / App
// Store yorum ve puan isteği) penceresi içeriği. 13 dilin tamamı, kullanıcının
// ANA DİLİNDE (useLocale() → locale) gösterilir.
//
// web/src/lib/reviewPromptStrings.ts ile mobile/src/i18n/reviewPromptStrings.ts
// AYNI içeriktedir — mobil/web birbirinden habersiz, bağımsız derlenir
// (featureAnnounceStrings.ts ile aynı kasıtlı kopya kuralı).

export type ReviewPromptLocale = 'tr' | 'en' | 'ar' | 'ru' | 'de' | 'fr' | 'es' | 'it' | 'ja' | 'pt' | 'nl' | 'ko' | 'zh';

export interface ReviewPromptStrings {
  kicker: string;
  headline: string;
  subtitle: string;
  cta: string;
  later: string;
  never: string;
}

export const REVIEW_PROMPT_STRINGS: Record<ReviewPromptLocale, ReviewPromptStrings> = {
  tr: {
    kicker: 'LEXİS\'İ SEVDİN Mİ?',
    headline: 'Bize 5 yıldız verir misin?',
    subtitle: 'Yorumun ve puanın Lexis\'in daha çok kişiye ulaşmasını sağlıyor. Sadece birkaç saniye sürer.',
    cta: 'Puan ver',
    later: 'Daha sonra',
    never: 'Tekrar gösterme',
  },
  en: {
    kicker: 'ENJOYING LEXIS?',
    headline: 'Would you rate us 5 stars?',
    subtitle: 'Your review and rating help Lexis reach more learners. It only takes a few seconds.',
    cta: 'Rate now',
    later: 'Maybe later',
    never: 'Don\'t ask again',
  },
  nl: {
    kicker: 'BEVALT LEXIS JE?',
    headline: 'Geef je ons 5 sterren?',
    subtitle: 'Je beoordeling helpt Lexis meer mensen te bereiken. Het duurt maar een paar seconden.',
    cta: 'Nu beoordelen',
    later: 'Misschien later',
    never: 'Niet meer vragen',
  },
  ko: {
    kicker: 'LEXIS가 마음에 드셨나요?',
    headline: '별 5개를 주실 수 있나요?',
    subtitle: '리뷰와 평점은 더 많은 학습자가 Lexis를 만나는 데 큰 도움이 됩니다. 몇 초면 충분해요.',
    cta: '평점 남기기',
    later: '나중에',
    never: '다시 묻지 않기',
  },
  zh: {
    kicker: '喜欢 LEXIS 吗？',
    headline: '可以给我们五星好评吗？',
    subtitle: '您的评价和评分能帮助更多学习者发现 Lexis，只需几秒钟。',
    cta: '去评分',
    later: '以后再说',
    never: '不再提示',
  },
  ar: {
    kicker: 'هل يعجبك LEXIS؟',
    headline: 'هل تمنحنا 5 نجوم؟',
    subtitle: 'تقييمك ومراجعتك يساعدان Lexis على الوصول إلى مزيد من المتعلمين. لن يستغرق الأمر سوى ثوانٍ.',
    cta: 'قيّم الآن',
    later: 'لاحقًا',
    never: 'لا تسألني مجددًا',
  },
  ru: {
    kicker: 'НРАВИТСЯ LEXIS?',
    headline: 'Поставите нам 5 звёзд?',
    subtitle: 'Ваш отзыв и оценка помогают Lexis находить новых учеников. Это займёт всего несколько секунд.',
    cta: 'Оценить',
    later: 'Позже',
    never: 'Больше не спрашивать',
  },
  de: {
    kicker: 'GEFÄLLT DIR LEXIS?',
    headline: 'Würdest du uns 5 Sterne geben?',
    subtitle: 'Deine Bewertung hilft Lexis, mehr Lernende zu erreichen. Es dauert nur wenige Sekunden.',
    cta: 'Jetzt bewerten',
    later: 'Vielleicht später',
    never: 'Nicht mehr fragen',
  },
  fr: {
    kicker: 'VOUS AIMEZ LEXIS ?',
    headline: 'Nous donnerez-vous 5 étoiles ?',
    subtitle: 'Votre avis et votre note aident Lexis à toucher plus d\'apprenants. Cela ne prend que quelques secondes.',
    cta: 'Noter maintenant',
    later: 'Plus tard',
    never: 'Ne plus demander',
  },
  es: {
    kicker: '¿TE GUSTA LEXIS?',
    headline: '¿Nos das 5 estrellas?',
    subtitle: 'Tu reseña y tu puntuación ayudan a que Lexis llegue a más estudiantes. Solo toma unos segundos.',
    cta: 'Valorar ahora',
    later: 'Quizás más tarde',
    never: 'No volver a preguntar',
  },
  it: {
    kicker: 'TI PIACE LEXIS?',
    headline: 'Ci dai 5 stelle?',
    subtitle: 'La tua recensione e il tuo voto aiutano Lexis a raggiungere più studenti. Bastano pochi secondi.',
    cta: 'Valuta ora',
    later: 'Più tardi',
    never: 'Non chiedermelo più',
  },
  ja: {
    kicker: 'LEXISを気に入っていただけましたか？',
    headline: '星5つで応援してもらえませんか？',
    subtitle: 'レビューと評価は、より多くの学習者にLexisを届ける力になります。ほんの数秒で完了します。',
    cta: '評価する',
    later: 'あとで',
    never: '今後表示しない',
  },
  pt: {
    kicker: 'ESTÁ GOSTANDO DO LEXIS?',
    headline: 'Você nos daria 5 estrelas?',
    subtitle: 'Sua avaliação ajuda o Lexis a alcançar mais estudantes. Leva apenas alguns segundos.',
    cta: 'Avaliar agora',
    later: 'Talvez depois',
    never: 'Não perguntar novamente',
  },
};
