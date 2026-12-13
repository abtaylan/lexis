// mobile/src/lib/kidCheerStrings.ts — Lexo/Lexa konuşma baloncuğu metinleri + yeni soru tipi başlıkları (13 dil).
export interface CheerPack {
  good: string[];
  streak: string[];
  sad: string[];
  listen: string;
  type: string;
  picture: string;
  check: string;
  placeholder: string;
}
const P: Record<string, CheerPack> = {
  en: { good: ['Great job!', "You're a star!", 'Awesome!', 'Perfect!'], streak: ['3 in a row! Amazing!', "You're on fire!", 'Unstoppable!'], sad: ["It's okay, try again!", 'Almost! You can do it!', 'Mistakes help us learn!'], listen: 'Listen and pick the word', type: 'Listen and type the word', picture: 'Which word matches the picture?', check: 'Check', placeholder: 'Type here…' },
  tr: { good: ['Harikasın!', 'Aferin sana!', 'Süpersin!', 'Mükemmel!'], streak: ['Üst üste 3! Muhteşem!', 'Ateş gibisin!', 'Durdurulamıyorsun!'], sad: ['Önemli değil, tekrar dene!', 'Neredeyse! Yapabilirsin!', 'Hatalar öğretir!'], listen: 'Dinle ve doğru kelimeyi bul', type: 'Dinle ve kelimeyi yaz', picture: 'Resme uygun kelime hangisi?', check: 'Kontrol et', placeholder: 'Buraya yaz…' },
  ar: { good: ['رائع!', 'أحسنت!', 'ممتاز!', 'مذهل!'], streak: ['٣ متتالية! مذهل!', 'أنت نار!', 'لا أحد يوقفك!'], sad: ['لا بأس، حاول مجددًا!', 'كدت! أنت قادر!', 'الأخطاء تعلّمنا!'], listen: 'استمع واختر الكلمة', type: 'استمع واكتب الكلمة', picture: 'أي كلمة تناسب الصورة؟', check: 'تحقق', placeholder: 'اكتب هنا…' },
  ru: { good: ['Отлично!', 'Молодец!', 'Супер!', 'Идеально!'], streak: ['3 подряд! Потрясающе!', 'Ты в огне!', 'Тебя не остановить!'], sad: ['Ничего, попробуй ещё!', 'Почти! Ты сможешь!', 'Ошибки учат!'], listen: 'Послушай и выбери слово', type: 'Послушай и напиши слово', picture: 'Какое слово подходит к картинке?', check: 'Проверить', placeholder: 'Пиши здесь…' },
  de: { good: ['Super gemacht!', 'Du bist ein Star!', 'Klasse!', 'Perfekt!'], streak: ['3 in Folge! Wow!', 'Du bist on fire!', 'Nicht zu stoppen!'], sad: ["Nicht schlimm, versuch's nochmal!", 'Fast! Du schaffst das!', 'Fehler helfen beim Lernen!'], listen: 'Hör zu und wähle das Wort', type: 'Hör zu und schreibe das Wort', picture: 'Welches Wort passt zum Bild?', check: 'Prüfen', placeholder: 'Hier tippen…' },
  fr: { good: ['Bravo !', 'Tu es une étoile !', 'Génial !', 'Parfait !'], streak: ["3 d'affilée ! Incroyable !", 'Tu es en feu !', "Rien ne t'arrête !"], sad: ["Ce n'est pas grave, réessaie !", 'Presque ! Tu peux le faire !', 'Les erreurs font apprendre !'], listen: 'Écoute et choisis le mot', type: 'Écoute et écris le mot', picture: "Quel mot correspond à l'image ?", check: 'Vérifier', placeholder: 'Écris ici…' },
  es: { good: ['¡Muy bien!', '¡Eres una estrella!', '¡Genial!', '¡Perfecto!'], streak: ['¡3 seguidas! ¡Increíble!', '¡Estás en racha!', '¡Imparable!'], sad: ['¡No pasa nada, inténtalo otra vez!', '¡Casi! ¡Tú puedes!', '¡Los errores enseñan!'], listen: 'Escucha y elige la palabra', type: 'Escucha y escribe la palabra', picture: '¿Qué palabra corresponde a la imagen?', check: 'Comprobar', placeholder: 'Escribe aquí…' },
  it: { good: ['Bravo!', 'Sei una stella!', 'Fantastico!', 'Perfetto!'], streak: ['3 di fila! Incredibile!', 'Sei infuocato!', 'Inarrestabile!'], sad: ['Non fa niente, riprova!', 'Quasi! Ce la puoi fare!', 'Gli errori insegnano!'], listen: 'Ascolta e scegli la parola', type: 'Ascolta e scrivi la parola', picture: "Quale parola corrisponde all'immagine?", check: 'Controlla', placeholder: 'Scrivi qui…' },
  pt: { good: ['Muito bem!', 'Você é uma estrela!', 'Incrível!', 'Perfeito!'], streak: ['3 seguidas! Demais!', 'Você está on fire!', 'Imparável!'], sad: ['Tudo bem, tente de novo!', 'Quase! Você consegue!', 'Errar ajuda a aprender!'], listen: 'Ouça e escolha a palavra', type: 'Ouça e escreva a palavra', picture: 'Qual palavra combina com a imagem?', check: 'Verificar', placeholder: 'Escreva aqui…' },
  nl: { good: ['Goed gedaan!', 'Je bent een ster!', 'Geweldig!', 'Perfect!'], streak: ['3 op een rij! Wauw!', 'Je bent on fire!', 'Niet te stoppen!'], sad: ['Geen probleem, probeer opnieuw!', 'Bijna! Jij kunt dit!', 'Fouten helpen leren!'], listen: 'Luister en kies het woord', type: 'Luister en schrijf het woord', picture: 'Welk woord hoort bij het plaatje?', check: 'Controleren', placeholder: 'Typ hier…' },
  ja: { good: ['すごい！', 'やったね！', 'さいこう！', 'かんぺき！'], streak: ['3れんぞく！すごい！', 'ぜっこうちょう！', 'とまらないね！'], sad: ['だいじょうぶ、もういちど！', 'おしい！できるよ！', 'まちがいはべんきょうだよ！'], listen: 'きいてことばをえらぼう', type: 'きいてことばをかこう', picture: 'えにあうことばは？', check: 'チェック', placeholder: 'ここにかいてね…' },
  ko: { good: ['잘했어요!', '넌 스타야!', '최고예요!', '완벽해요!'], streak: ['3연속! 대단해요!', '불타오르네요!', '멈출 수 없어요!'], sad: ['괜찮아요, 다시 해봐요!', '아깝다! 할 수 있어요!', '실수는 배움이에요!'], listen: '듣고 단어를 고르세요', type: '듣고 단어를 쓰세요', picture: '그림에 맞는 단어는?', check: '확인', placeholder: '여기에 쓰세요…' },
  zh: { good: ['太棒了！', '你真是明星！', '好极了！', '完美！'], streak: ['连对3题！太厉害了！', '势不可挡！', '谁也拦不住你！'], sad: ['没关系，再试一次！', '差一点！你可以的！', '错误让我们学习！'], listen: '听一听，选出单词', type: '听一听，写出单词', picture: '哪个词和图片相符？', check: '检查', placeholder: '在这里输入…' },
};
export function cheerT(locale: string): CheerPack {
  return P[locale] ?? P.en;
}
export const pickLine = (a: string[], n: number) => a[Math.abs(n) % a.length];
