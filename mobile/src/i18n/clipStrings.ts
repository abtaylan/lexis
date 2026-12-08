// clipStrings.ts — "Lexis Clip" (müzikle dil öğrenme) arayüz metinleri (Aralık 2026).
// BU DOSYA web ve mobilde BİREBİR AYNIDIR: web/src/lib/clipStrings.ts <-> mobile/src/i18n/clipStrings.ts
// DURUM: tr + en tam; diğer 11 arayüz dili şimdilik İngilizceye düşer (clipT fallback). Çeviriler eklenecek.
// KURAL (7 Aralık 2026): özellik tüm dillerde görünür; o öğrenme dilinde şarkı yoksa gizlenmez, "Yakında" gösterilir (soonMsg).

export interface ClipStrings {
  title: string; sub: string; soonBadge: string; soonMsg: string; loading: string; retry: string; genericErr: string;
  allLevels: string; songLevelLbl: string; gameDiffLbl: string; pickSong: string; pickMode: string; start: string; changeSong: string;
  adminTest: string; premiumLbl: string; livesLbl: string;
  m1: string; m1d: string; m2: string; m2d: string; m3: string; m3d: string; m4: string; m4d: string; m5: string; m5d: string; m6: string; m6d: string;
  d_basic: string; d_normal: string; d_advance: string; d_extreme: string; d_pro: string;
  dd_basic: string; dd_normal: string; dd_advance: string; dd_extreme: string; dd_pro: string;
  multLbl: string;
  chooseWord: string; musicStopped: string; secLeft: string; correct: string; wrong: string; timeUp: string; answerWas: string; plusXp: string;
  tapWordHint: string; noGloss: string; karaokeDone: string;
  sortInfo: string; listen: string; slow: string; check: string; newRound: string; reset: string; yourOrder: string; fillAll: string; ofRight: string;
  pairsInfo: string; timeLbl: string; pairsDone: string;
  dictInfo: string; typeHere: string; listensLeft: string; nextLbl: string; finishLbl: string; wordsLbl: string; ofWords: string;
  lifeOutTitle: string; lifeOutAd: string; lifeOutAdBtn: string; lifeOutXp: string; lifeOutXpBtn: string; lifeOutNoXp: string; exitSong: string; adNotReady: string; adWait: string;
  resultTitle: string; correctOf: string; flawlessMult: string; noMultNote: string; xpEarned: string; practiceNote: string; playAgain: string; otherSong: string; exitedTitle: string;
  ageNote: string;
}

const tr: ClipStrings = {
  title: 'Müzikle Öğren', sub: 'Şarkı dinle, boşlukları doldur, kelimeleri kap.',
  soonBadge: 'Yakında', soonMsg: 'Bu dil için şarkılar yakında gelecek. Şimdilik İngilizce öğrenenlere açık.',
  loading: 'Yükleniyor…', retry: 'Tekrar dene', genericErr: 'Bir sorun oluştu.',
  allLevels: 'Hepsi', songLevelLbl: 'Şarkı seviyesi', gameDiffLbl: 'Oyun zorluğu', pickSong: 'Bir şarkı seç', pickMode: 'Oyun modu', start: 'Başla', changeSong: 'Şarkıyı değiştir',
  adminTest: 'Test (yayında değil)', premiumLbl: 'Premium', livesLbl: 'Can',
  m1: 'Durdurmalı', m1d: 'Boşluğa gelince müzik durur, doğru kelimeyi seç.',
  m2: 'Akışlı', m2d: 'Kelime söylenir, sonraki kelime başlarken müzik durur; 60 saniyen var.',
  m3: 'Karaoke', m3d: 'Sözler akar, kelimeye dokununca anlamı çıkar. Soru yok.',
  m4: 'Sıralama', m4d: 'Satırları dinle, doğru sıraya diz.',
  m5: 'Eşleştirme', m5d: 'Kelimeleri anlamlarıyla eşleştir.',
  m6: 'Dinle ve yaz', m6d: 'Satırı dinle, duyduğunu yaz.',
  d_basic: 'Basic', d_normal: 'Normal', d_advance: 'Advance', d_extreme: 'Extreme', d_pro: 'Pro',
  dd_basic: 'Kolay: az boşluk, çeviri açık', dd_normal: 'Daha çok boşluk, çeviri açık', dd_advance: 'Hızlı, çok boşluk', dd_extreme: 'Çok hızlı, çeviri yok, süre baskısı', dd_pro: 'Sözler gizli, kulaktan, en hızlı',
  multLbl: 'Hatasız bitirirsen XP çarpanı',
  chooseWord: 'Doğru kelimeyi seç', musicStopped: 'Müzik durdu. Söylenen kelime hangisiydi?', secLeft: 'sn', correct: 'Doğru!', wrong: 'Yanlış.', timeUp: 'Süre doldu.', answerWas: 'Doğrusu', plusXp: '+10 XP',
  tapWordHint: 'Bir kelimeye dokun, anlamını gör.', noGloss: '(sözlükte yok)', karaokeDone: 'Şarkı bitti.',
  sortInfo: 'Satırları ▶ ile dinle, tıklayarak doğru sıraya diz.', listen: 'Dinle', slow: 'Yavaş', check: 'Kontrol et', newRound: 'Yeni tur', reset: 'Sıfırla', yourOrder: 'Sıran', fillAll: 'Önce tüm satırları diz.', ofRight: 'doğru yerde',
  pairsInfo: 'Soldaki kelimeyi sağdaki anlamıyla eşleştir.', timeLbl: 'Süre', pairsDone: 'çift eşleşti',
  dictInfo: 'Satırı dinle, duyduğunu yaz.', typeHere: 'Duyduğun cümleyi yaz…', listensLeft: 'Dinleme hakkı', nextLbl: 'Sonraki', finishLbl: 'Bitir', wordsLbl: 'kelime', ofWords: 'kelime doğru',
  lifeOutTitle: 'Canların bitti', lifeOutAd: 'Kısa bir reklam izleyip 3 canla kaldığın yerden devam edebilirsin.', lifeOutAdBtn: 'Reklam izle ve devam et',
  lifeOutXp: 'Devam etmek için {cost} XP harcayabilirsin (bakiyen: {bal} XP). Her devamda bedel artar.', lifeOutXpBtn: '{cost} XP harca ve devam et',
  lifeOutNoXp: 'Devam için {cost} XP gerekiyor, bakiyen {bal} XP. Şarkıdan çıkman gerekiyor.', exitSong: 'Şarkıdan çık', adNotReady: 'Reklam şu an hazır değil, biraz sonra tekrar dene.', adWait: 'Reklam oynatılıyor…',
  resultTitle: 'Bitti!', correctOf: '{good} / {total} doğru', flawlessMult: 'Hatasız! Çarpan X{mult}', noMultNote: 'Hatasız bitirmediğin için çarpan yok.', xpEarned: 'XP kazandın', practiceNote: 'Bu şarkı, mod ve zorlukta bugün XP aldın; tekrar alıştırma sayılır.', playAgain: 'Tekrar oyna', otherSong: 'Başka şarkı', exitedTitle: 'Şarkıdan çıktın',
  ageNote: 'Şarkılar yapay zekâ ile üretilmiştir.',
};

const en: ClipStrings = {
  title: 'Learn with Music', sub: 'Listen to songs, fill the gaps, catch the words.',
  soonBadge: 'Soon', soonMsg: 'Songs for this language are coming soon. For now it is open to English learners.',
  loading: 'Loading…', retry: 'Try again', genericErr: 'Something went wrong.',
  allLevels: 'All', songLevelLbl: 'Song level', gameDiffLbl: 'Game difficulty', pickSong: 'Pick a song', pickMode: 'Game mode', start: 'Start', changeSong: 'Change song',
  adminTest: 'Test (unpublished)', premiumLbl: 'Premium', livesLbl: 'Lives',
  m1: 'Pause & pick', m1d: 'Music pauses at the gap; choose the right word.',
  m2: 'Flow', m2d: 'The word is sung, the music pauses as the next word starts; you get 60 seconds.',
  m3: 'Karaoke', m3d: 'Lyrics flow; tap a word to see its meaning. No questions.',
  m4: 'Line order', m4d: 'Listen to the lines and put them in order.',
  m5: 'Matching', m5d: 'Match words with their meanings.',
  m6: 'Listen & type', m6d: 'Listen to a line and type what you hear.',
  d_basic: 'Basic', d_normal: 'Normal', d_advance: 'Advance', d_extreme: 'Extreme', d_pro: 'Pro',
  dd_basic: 'Easy: few gaps, translation on', dd_normal: 'More gaps, translation on', dd_advance: 'Faster, many gaps', dd_extreme: 'Very fast, no translation, time pressure', dd_pro: 'Lyrics hidden, by ear, fastest',
  multLbl: 'XP multiplier for a flawless run',
  chooseWord: 'Choose the right word', musicStopped: 'Music stopped. Which word was sung?', secLeft: 's', correct: 'Correct!', wrong: 'Wrong.', timeUp: "Time's up.", answerWas: 'Answer', plusXp: '+10 XP',
  tapWordHint: 'Tap a word to see its meaning.', noGloss: '(not in glossary)', karaokeDone: 'Song finished.',
  sortInfo: 'Play the lines with ▶ and tap them into the right order.', listen: 'Listen', slow: 'Slow', check: 'Check', newRound: 'New round', reset: 'Reset', yourOrder: 'Your order', fillAll: 'Put all the lines in order first.', ofRight: 'in the right place',
  pairsInfo: 'Match the word on the left with its meaning on the right.', timeLbl: 'Time', pairsDone: 'pairs matched',
  dictInfo: 'Listen to the line and type what you hear.', typeHere: 'Type the sentence you hear…', listensLeft: 'Listens left', nextLbl: 'Next', finishLbl: 'Finish', wordsLbl: 'words', ofWords: 'words correct',
  lifeOutTitle: 'Out of lives', lifeOutAd: 'Watch a short ad and continue with 3 lives right where you left off.', lifeOutAdBtn: 'Watch ad and continue',
  lifeOutXp: 'You can spend {cost} XP to continue (balance: {bal} XP). The price rises each time.', lifeOutXpBtn: 'Spend {cost} XP and continue',
  lifeOutNoXp: 'You need {cost} XP to continue, your balance is {bal} XP. You have to leave the song.', exitSong: 'Leave song', adNotReady: 'No ad is ready right now, try again in a moment.', adWait: 'Playing ad…',
  resultTitle: 'Done!', correctOf: '{good} / {total} correct', flawlessMult: 'Flawless! Multiplier X{mult}', noMultNote: 'No multiplier because the run was not flawless.', xpEarned: 'XP earned', practiceNote: 'You already earned XP for this song, mode and difficulty today; this counts as practice.', playAgain: 'Play again', otherSong: 'Other song', exitedTitle: 'You left the song',
  ageNote: 'Songs are generated with AI.',
};

const STR: Record<string, ClipStrings> = { tr, en };
export function clipT(locale: string): ClipStrings { return STR[locale] ?? en; }
export function fmt(s: string, v: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
}
