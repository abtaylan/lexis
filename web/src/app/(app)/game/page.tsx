'use client';

import { useState, useCallback, useEffect, useRef, type ComponentType } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useBackHandler } from '@/lib/navBack';
import { HARF_STRINGS } from '@/lib/harfStrings';
import { fishStrings } from '@/lib/fishingStrings';
import { EXAM_POOL_STR, EXAM_UNSUPPORTED_MODES } from '@/lib/examPoolStrings';
import { examDisplayName } from '@/lib/examLabels';
import {
  CircleDot,
  CheckCircle2,
  XCircle,
  Loader2,
  RotateCcw,
  Gamepad2,
  Sparkles,
  Heart,
  ListChecks,
  Keyboard,
  ArrowLeftRight,
  Type as TypeIcon,
  Ear,
  Zap,
  Shuffle,
  Volume2,
  Rows3,
  Lightbulb,
  PencilLine,
  Scale,
  Link2,
  Grid3x3,
  AudioLines,
  Music2,
  Fish,
  
} from 'lucide-react';
import {
  gamesApi,
  socialApi,
  type PoolSource,
  type GameMode,
  type Direction,
  type NextWordResult,
  type GameFinishResult,
  type GuessLetterResult,
  type LingoGuessResult,
} from '@/lib/api';
import { useLocale, type Locale } from '@/lib/i18n';
import { useAuth } from '@/store/auth';
import { gamesT } from '@/lib/lexoGames';
import { GameStyles } from '@/components/lexo/GameStyles';
import { Mascot } from '@/components/Mascot';
import { bluffT } from '@/lib/bluffStrings';
import { VenetianMask } from 'lucide-react';
import { useKidMode } from '@/store/kidMode';
import { matchT } from '@/lib/matchStrings';
import { arenaT } from '@/lib/arenaStrings';
import { babelT } from '@/lib/babelStrings';
import { phoneT } from '@/lib/phoneStrings';
import { goldT } from '@/lib/goldStrings';
import { teamliveT } from '@/lib/teamliveStrings';
import { lavaT } from '@/lib/lavaStrings';
import { escapeT } from '@/lib/escapeStrings';
import { Languages, Swords } from 'lucide-react';

type Strings = {
  pageTitle: string;
  pageSubtitle: string;
  chooseModeTitle: string;
  modeMultipleLabel: string;
  modeMultipleDesc: string;
  modeWordleLabel: string;
  modeWordleDesc: string;
  modeTypingLabel: string;
  modeTypingDesc: string;
  typingPromptLabel: string;
  typingInputPlaceholder: string;
  typingCheckBtn: string;
  typingSkipBtn: string;
  modeListeningLabel: string;
  modeListeningDesc: string;
  listeningPromptLabel: string;
  listeningPlayBtn: string;
  modeSprintLabel: string;
  modeSprintDesc: string;
  sprintTimeLeftTpl: string;
  sprintTimeUpTitle: string;
  modeMatchingLabel: string;
  modeMatchingDesc: string;
  matchingPromptLabel: string;
  modeSentenceLabel: string;
  modeSentenceDesc: string;
  sentencePromptLabel: string;
  sentenceEmptyHint: string;
  sentenceResetBtn: string;
  // 23 Ekim 2026, Behçet'in kullanıcı isteği — "Cümle Kurma" oyununda
  // Genel Havuz'a ek, tüm gramer konularını kapsayan serbest-metin modu.
  modeGrammarLabel: string;
  modeGrammarDesc: string;
  grammarPromptLabel: string;
  grammarInputPlaceholder: string;
  grammarHintsLabel: string;
  grammarCorrectSentenceTpl: string;
  chooseDirectionTitle: string;
  dirWordToMeaningLabel: string;
  dirWordToMeaningDesc: string;
  dirMeaningToWordLabel: string;
  dirMeaningToWordDesc: string;
  dirDefinitionToWordLabel: string;
  dirDefinitionToWordDesc: string;
  choosePoolTitle: string;
  poolOwnLabel: string;
  poolOwnDesc: string;
  poolGeneralLabel: string;
  poolGeneralDesc: string;
  backBtn: string;
  exitConfirmMsg: string;
  startBtn: string;
  loadingLabel: string;
  genericError: string;
  ownEmptyError: string;
  generalEmptyError: string;
  questionPrompt: string;
  questionPromptReverse: string;
  questionPromptDefinition: string;
  questionCounterTpl: string;
  scoreLabel: string;
  xpLabel: string;
  levelUpTpl: string;
  finishBtn: string;
  correctLabel: string;
  wrongLabel: string;
  doneTitle: string;
  doneScoreTpl: string;
  doneXpTpl: string;
  playAgainBtn: string;
  backToDashboardBtn: string;
  hangmanHintLabel: string;
  livesLabel: string;
  guessedLabel: string;
  wordleWonTitle: string;
  wordleLostTitle: string;
  correctWordTpl: string;
  exampleHintLabel: string;
  // Lingo (26 Kasım 2026, Behçet'in kullanıcı isteği) -- TRT1 "Lingo
  // Türkiye" uyarlaması: adam asmacadan farklı olarak harf değil TAM
  // kelime tahmin edilir, Wordle tarzı renkli geri bildirim + azalan
  // "kasa" puanı var (bkz. backend games.py docstring'i).
  modeLingoLabel: string;
  modeLingoDesc: string;
  lingoHintLabel: string;
  lingoPotLabel: string;
  lingoGuessesLeftTpl: string;
  lingoInputPlaceholder: string;
  lingoSubmitBtn: string;
  lingoWonTitle: string;
  lingoLostTitle: string;
  lingoInvalidLengthTpl: string;
  lingoBonusLabel: string;
  // 27 Kasım 2026 -- süre/final sistemi (TRT1 "Lingo Türkiye" formatı,
  // Behçet'in kullanıcı isteği): final dışı kelimede deneme başına 10 sn,
  // final bölümünde (4/5/6/7 harfli) ortak 120 sn + 6 harfliden sonra
  // risk/bank seçimi (bkz. backend games.py lingo_guess/lingo_timeout/
  // lingo_final_choice docstring'leri).
  lingoTimeLeftTpl: string;
  lingoFinalBadgeTpl: string;
  lingoFinalPotLabel: string;
  lingoFinalChoiceTitle: string;
  lingoFinalChoicePromptTpl: string;
  lingoFinalRiskBtn: string;
  lingoFinalBankBtn: string;
  lingoTimeoutRowLabel: string;
  lingoGrandPrizeWonTitle: string;
  lingoGrandPrizeLostTitle: string;
  // Boşluk Doldurma / Doğru mu Yanlış mı / Kelime Zinciri (mobile/src/app/(app)/game.tsx
  // ile aynı 3 yeni mod — bkz. backend games.py docstring'i).
  modeFillBlankLabel: string;
  modeFillBlankDesc: string;
  modeTrueFalseLabel: string;
  modeTrueFalseDesc: string;
  modeChainLabel: string;
  modeChainDesc: string;
  modeCrosswordLabel: string;
  modeCrosswordDesc: string;
  fillBlankPromptLabel: string;
  chainPromptLabel: string;
  chainPrevWordTpl: string;
  trueFalsePromptLabel: string;
  trueLabel: string;
  falseLabel: string;
  correctMeaningTpl: string;
  // fill_blank oynanış tarzı seçimi — mobile/src/i18n/fillBlankStrings.ts'teki
  // 'choice'/'typing' varyantlarıyla aynı metinler (web'de ayrı bir i18n
  // modülü yerine bu dosyadaki tek büyük per-locale nesnesine katlandı).
  fbVariantTitle: string;
  fbChoiceLabel: string;
  fbChoiceDesc: string;
  fbTypingLabel: string;
  fbTypingDesc: string;
  fbMeaningHintTpl: string;
  // Madde 6, Faz 3 — Meydan okuma (challenge) entegrasyonu
  challengeModeHint: string;
  challengeSubmittedMsg: string;
  challengeSubmitError: string;
  backToChallengesBtn: string;
};

const STRINGS: Record<Locale, Strings> = {
  tr: {
    pageTitle: 'Kelime Oyunu',
    pageSubtitle: 'Bir oyun modu seç, kelime öğrenirken XP kazan.',
    chooseModeTitle: 'Nasıl oynamak istersin?',
    modeMultipleLabel: 'Çoktan Seçmeli',
    modeMultipleDesc: 'Doğru anlamı 4 seçenek arasından bul',
    modeWordleLabel: 'Adam Asmaca',
    modeWordleDesc: 'Anlamına bakarak kelimeyi harf harf bul',
    modeTypingLabel: 'Yazma',
    modeTypingDesc: 'Anlama bakarak kelimeyi yaz',
    typingPromptLabel: 'Bu anlama gelen kelimeyi yaz',
    typingInputPlaceholder: 'Kelimeyi yaz…',
    typingCheckBtn: 'Kontrol Et',
    typingSkipBtn: 'Pas Geç',
    modeListeningLabel: 'Dinleme',
    modeListeningDesc: 'Kelimeyi dinle, duyduğunu yaz',
    listeningPromptLabel: 'Duyduğun kelimeyi yaz',
    listeningPlayBtn: 'Dinle',
    modeSprintLabel: 'Sprint',
    modeSprintDesc: 'Süre bitmeden olabildiğince çok kelime yaz',
    sprintTimeLeftTpl: 'Kalan süre: {s}sn',
    sprintTimeUpTitle: 'Süre doldu!',
    modeMatchingLabel: 'Eşleştirme',
    modeMatchingDesc: 'Kelimeleri anlamlarıyla eşleştir',
    matchingPromptLabel: 'Kelimeleri doğru anlamlarıyla eşleştir',
    modeSentenceLabel: 'Cümle Kurma',
    modeSentenceDesc: 'Karışık kelimelerden doğru cümleyi kur',
    sentencePromptLabel: 'Kelimeleri doğru sırada diz',
    sentenceEmptyHint: 'Kelimeleri aşağıdan seç',
    sentenceResetBtn: 'Sıfırla',
    modeGrammarLabel: 'Gramer Pratiği',
    modeGrammarDesc: 'Tüm gramer konularından çeviri cümleleri kurarak pratik yap',
    grammarPromptLabel: 'Bu cümleyi çevir',
    grammarInputPlaceholder: 'Cümleni buraya yaz…',
    grammarHintsLabel: 'Yardımcı Kelimeler',
    grammarCorrectSentenceTpl: 'Doğru cümle: {sentence}',
    chooseDirectionTitle: 'Hangi yönde çalışmak istersin?',
    dirWordToMeaningLabel: 'Kelime → Anlam',
    dirWordToMeaningDesc: 'Kelimeyi gör, doğru anlamı seç',
    dirMeaningToWordLabel: 'Anlam → Kelime',
    dirMeaningToWordDesc: 'Anlamı gör, doğru kelimeyi seç (daha zor, daha çok XP)',
    dirDefinitionToWordLabel: 'Tanım → Kelime',
    dirDefinitionToWordDesc: 'Tanımı gör, doğru kelimeyi seç (en zor, en çok XP)',
    choosePoolTitle: 'Hangi kelime havuzuyla oynamak istersin?',
    poolOwnLabel: 'Kendi Kelimelerim',
    poolOwnDesc: 'Öğrendiğin kelimelerle pratik yap',
    poolGeneralLabel: 'Genel Havuz',
    poolGeneralDesc: 'Geniş kelime havuzundan rastgele sorular',
    backBtn: 'Geri',
    exitConfirmMsg: 'Oyundan çıkmak istediğine emin misin? İlerlemen kaybolabilir.',
    startBtn: 'Oyunu Başlat',
    loadingLabel: 'Yükleniyor…',
    genericError: 'Bir şeyler ters gitti, tekrar dene.',
    ownEmptyError: 'Henüz kelime eklemedin. Önce birkaç kelime ekle.',
    generalEmptyError: 'Bu dil çifti için genel havuzda kelime yok.',
    questionPrompt: 'Bu kelimenin anlamı nedir?',
    questionPromptReverse: 'Bu anlama gelen kelime hangisi?',
    questionPromptDefinition: 'Bu tanıma uyan kelime hangisi?',
    questionCounterTpl: '{n}. soru',
    scoreLabel: 'Skor',
    xpLabel: 'XP',
    levelUpTpl: '🎉 Seviye {n}!',
    finishBtn: 'Bitir',
    correctLabel: 'Doğru!',
    wrongLabel: 'Yanlış',
    doneTitle: 'Oturum Tamamlandı!',
    doneScoreTpl: '{correct}/{total} doğru',
    doneXpTpl: '+{xp} XP kazandın',
    playAgainBtn: 'Tekrar Oyna',
    backToDashboardBtn: 'Panele Dön',
    hangmanHintLabel: 'İpucu (anlamı)',
    livesLabel: 'Hak',
    guessedLabel: 'Denenen harfler',
    wordleWonTitle: 'Kelimeyi buldun! 🎉',
    wordleLostTitle: 'Hakların bitti',
    correctWordTpl: 'Doğru kelime: {word}',
    modeLingoLabel: 'Lingo',
    modeLingoDesc: 'Tam kelimeyi tahmin et, doğru harfler yerinde kalır',
    lingoHintLabel: 'İpucu (anlamı)',
    lingoPotLabel: 'Kasa',
    lingoGuessesLeftTpl: '{n} hakkın kaldı',
    lingoInputPlaceholder: '{n} harfli kelimeyi yaz…',
    lingoSubmitBtn: 'Tahmin Et',
    lingoWonTitle: 'Kelimeyi buldun! 🎉',
    lingoLostTitle: 'Kasa bitti',
    lingoInvalidLengthTpl: 'Tahminin {n} harfli olmalı.',
    lingoBonusLabel: 'Bonus Kelime — 2 katı ödül!',
    lingoTimeLeftTpl: '{s} sn',
    lingoFinalBadgeTpl: 'FİNAL • {n} harfli',
    lingoFinalPotLabel: 'Final Kasası',
    lingoFinalChoiceTitle: 'Riske at mı, bankaya mı?',
    lingoFinalChoicePromptTpl: 'Final kasanda {n} puan var. Büyük ödül kelimesine (7 harfli) oynarsan kazanırsan ekstra ödül alırsın, kaybedersen bu puanın TAMAMINI kaybedersin.',
    lingoFinalRiskBtn: 'Büyük Ödüle Oyna',
    lingoFinalBankBtn: 'Puanı Bankaya Yatır',
    lingoTimeoutRowLabel: 'Süre doldu',
    lingoGrandPrizeWonTitle: 'BÜYÜK ÖDÜLÜ KAZANDIN! 🏆',
    lingoGrandPrizeLostTitle: 'Süre doldu, büyük ödül elinden kaçtı 😢',
    exampleHintLabel: 'Örnek cümle:',
    modeFillBlankLabel: 'Boşluk Doldurma',
    modeFillBlankDesc: 'Cümledeki boşluğu doğru kelimeyle doldur',
    modeTrueFalseLabel: 'Doğru mu Yanlış mı',
    modeTrueFalseDesc: 'Kelime ve anlam eşleşmesi doğru mu, çabuk karar ver',
    modeChainLabel: 'Kelime Zinciri',
    modeChainDesc: 'Önceki kelimenin son harfiyle başlayan kelimeyi yaz',
    modeCrosswordLabel: 'Çengel Bulmaca',
    modeCrosswordDesc: 'İpuçlarına bakarak bulmacayı tamamla',
    fillBlankPromptLabel: 'Boşluğu doldur',
    chainPromptLabel: 'Bu anlama gelen kelimeyi yaz',
    chainPrevWordTpl: 'Önceki kelime: {word} (son harf: {letter})',
    trueFalsePromptLabel: 'Bu eşleşme doğru mu?',
    trueLabel: 'Doğru',
    falseLabel: 'Yanlış',
    correctMeaningTpl: 'Doğrusu: {meaning}',
    fbVariantTitle: 'Nasıl oynamak istersin?',
    fbChoiceLabel: 'Seçenekli',
    fbChoiceDesc: 'Cümledeki boşluğa uyan kelimeyi seçeneklerden seç',
    fbTypingLabel: 'Yazarak (en zor)',
    fbTypingDesc: 'Boşluğa gelecek kelimeyi klavyeyle yaz',
    fbMeaningHintTpl: 'İpucu: {meaning}',
    challengeModeHint: 'Bu oyunu bir meydan okuma için oynuyorsun.',
    challengeSubmittedMsg: 'Skorun meydan okumaya gönderildi!',
    challengeSubmitError: 'Skor gönderilemedi, Arkadaşlar sayfasından tekrar deneyebilirsin.',
    backToChallengesBtn: 'Meydan Okumalara Dön',
  },
  en: {
    pageTitle: 'Word Game',
    pageSubtitle: 'Pick a game mode and earn XP while learning words.',
    chooseModeTitle: 'How do you want to play?',
    modeMultipleLabel: 'Multiple Choice',
    modeMultipleDesc: 'Pick the right meaning from 4 options',
    modeWordleLabel: 'Hangman',
    modeWordleDesc: 'Guess the word letter by letter from its meaning',
    modeTypingLabel: 'Typing',
    modeTypingDesc: 'Type the word from its meaning',
    typingPromptLabel: 'Type the word that matches this meaning',
    typingInputPlaceholder: 'Type the word…',
    typingCheckBtn: 'Check',
    typingSkipBtn: 'Skip',
    modeListeningLabel: 'Listening',
    modeListeningDesc: 'Listen to the word and type what you hear',
    listeningPromptLabel: 'Type the word you hear',
    listeningPlayBtn: 'Play',
    modeSprintLabel: 'Sprint',
    modeSprintDesc: 'Type as many words as you can before time runs out',
    sprintTimeLeftTpl: 'Time left: {s}s',
    sprintTimeUpTitle: "Time's up!",
    modeMatchingLabel: 'Matching',
    modeMatchingDesc: 'Match each word with its meaning',
    matchingPromptLabel: 'Match the words with their meanings',
    modeSentenceLabel: 'Sentence Building',
    modeSentenceDesc: 'Arrange the shuffled words into the correct sentence',
    sentencePromptLabel: 'Put the words in the right order',
    sentenceEmptyHint: 'Tap the words below',
    sentenceResetBtn: 'Reset',
    modeGrammarLabel: 'Grammar Practice',
    modeGrammarDesc: 'Practice by writing translation sentences from all grammar topics',
    grammarPromptLabel: 'Translate this sentence',
    grammarInputPlaceholder: 'Type your sentence here…',
    grammarHintsLabel: 'Helpful Words',
    grammarCorrectSentenceTpl: 'Correct sentence: {sentence}',
    chooseDirectionTitle: 'Which direction do you want to practice?',
    dirWordToMeaningLabel: 'Word → Meaning',
    dirWordToMeaningDesc: 'See the word, pick the right meaning',
    dirMeaningToWordLabel: 'Meaning → Word',
    dirMeaningToWordDesc: 'See the meaning, pick the right word (harder, more XP)',
    dirDefinitionToWordLabel: 'Definition → Word',
    dirDefinitionToWordDesc: 'See the definition, pick the right word (hardest, most XP)',
    choosePoolTitle: 'Which word pool do you want to play with?',
    poolOwnLabel: 'My Words',
    poolOwnDesc: 'Practice with the words you are learning',
    poolGeneralLabel: 'General Pool',
    poolGeneralDesc: 'Random questions from a large word pool',
    backBtn: 'Back',
    exitConfirmMsg: 'Are you sure you want to exit the game? Your progress may be lost.',
    startBtn: 'Start Game',
    loadingLabel: 'Loading…',
    genericError: 'Something went wrong, please try again.',
    ownEmptyError: "You haven't added any words yet. Add a few words first.",
    generalEmptyError: 'No words available in the general pool for this language pair.',
    questionPrompt: 'What does this word mean?',
    questionPromptReverse: 'Which word matches this meaning?',
    questionPromptDefinition: 'Which word matches this definition?',
    questionCounterTpl: 'Question {n}',
    scoreLabel: 'Score',
    xpLabel: 'XP',
    levelUpTpl: '🎉 Level {n}!',
    finishBtn: 'Finish',
    correctLabel: 'Correct!',
    wrongLabel: 'Wrong',
    doneTitle: 'Session Complete!',
    doneScoreTpl: '{correct}/{total} correct',
    doneXpTpl: 'You earned +{xp} XP',
    playAgainBtn: 'Play Again',
    backToDashboardBtn: 'Back to Dashboard',
    hangmanHintLabel: 'Hint (meaning)',
    livesLabel: 'Lives',
    guessedLabel: 'Guessed letters',
    wordleWonTitle: 'You got it! 🎉',
    wordleLostTitle: 'Out of lives',
    correctWordTpl: 'Correct word: {word}',
    modeLingoLabel: 'Lingo',
    modeLingoDesc: 'Guess the whole word — correct letters lock in place',
    lingoHintLabel: 'Hint (meaning)',
    lingoPotLabel: 'Pot',
    lingoGuessesLeftTpl: '{n} guesses left',
    lingoInputPlaceholder: 'Type a {n}-letter word…',
    lingoSubmitBtn: 'Guess',
    lingoWonTitle: 'You got it! 🎉',
    lingoLostTitle: 'Out of guesses',
    lingoInvalidLengthTpl: 'Your guess must be {n} letters.',
    lingoBonusLabel: 'Bonus Word — double reward!',
    lingoTimeLeftTpl: '{s}s',
    lingoFinalBadgeTpl: 'FINAL • {n} letters',
    lingoFinalPotLabel: 'Final Pot',
    lingoFinalChoiceTitle: 'Risk it or bank it?',
    lingoFinalChoicePromptTpl: 'You have {n} points in the final pot. Go for the grand-prize word (7 letters) — win extra if you get it, lose it ALL if you don\'t.',
    lingoFinalRiskBtn: 'Go For The Grand Prize',
    lingoFinalBankBtn: 'Bank The Points',
    lingoTimeoutRowLabel: 'Time\'s up',
    lingoGrandPrizeWonTitle: 'YOU WON THE GRAND PRIZE! 🏆',
    lingoGrandPrizeLostTitle: 'Time\'s up — the grand prize slipped away 😢',
    exampleHintLabel: 'Example sentence:',
    modeFillBlankLabel: 'Fill in the Blank',
    modeFillBlankDesc: 'Fill in the missing word in the sentence',
    modeTrueFalseLabel: 'True or False',
    modeTrueFalseDesc: 'Decide quickly whether the word-meaning match is correct',
    modeChainLabel: 'Word Chain',
    modeChainDesc: "Type a word starting with the previous word's last letter",
    modeCrosswordLabel: 'Hook Crossword',
    modeCrosswordDesc: 'Solve the puzzle using the clues',
    fillBlankPromptLabel: 'Fill in the blank',
    chainPromptLabel: 'Type the word that matches this meaning',
    chainPrevWordTpl: 'Previous word: {word} (last letter: {letter})',
    trueFalsePromptLabel: 'Is this match correct?',
    trueLabel: 'True',
    falseLabel: 'False',
    correctMeaningTpl: 'Correct answer: {meaning}',
    fbVariantTitle: 'How do you want to play?',
    fbChoiceLabel: 'Multiple choice',
    fbChoiceDesc: 'Pick the word that fits the blank in the sentence',
    fbTypingLabel: 'Typing (hardest)',
    fbTypingDesc: 'Type the missing word with the keyboard',
    fbMeaningHintTpl: 'Hint: {meaning}',
    challengeModeHint: "You're playing this game for a challenge.",
    challengeSubmittedMsg: 'Your score was submitted to the challenge!',
    challengeSubmitError: 'Could not submit your score — you can retry from the Friends page.',
    backToChallengesBtn: 'Back to Challenges',
  },
  ko: {
    pageTitle: '단어 게임',
    pageSubtitle: '게임 모드를 고르고 단어를 배우며 XP를 얻으세요.',
    chooseModeTitle: '어떻게 플레이하시겠어요?',
    modeMultipleLabel: '객관식',
    modeMultipleDesc: '4개의 보기 중 알맞은 뜻을 고르세요',
    modeWordleLabel: '행맨',
    modeWordleDesc: '뜻을 보고 단어를 한 글자씩 맞혀 보세요',
    modeTypingLabel: '타이핑',
    modeTypingDesc: '뜻을 보고 단어를 입력하세요',
    typingPromptLabel: '이 뜻에 맞는 단어를 입력하세요',
    typingInputPlaceholder: '단어를 입력하세요…',
    typingCheckBtn: '확인',
    typingSkipBtn: '건너뛰기',
    modeListeningLabel: '듣기',
    modeListeningDesc: '단어를 듣고 들리는 대로 입력하세요',
    listeningPromptLabel: '들리는 단어를 입력하세요',
    listeningPlayBtn: '플레이',
    modeSprintLabel: '스프린트',
    modeSprintDesc: '시간이 끝나기 전에 최대한 많은 단어를 입력하세요',
    sprintTimeLeftTpl: '남은 시간: {s}초',
    sprintTimeUpTitle: "시간 종료!",
    modeMatchingLabel: '짝 맞추기',
    modeMatchingDesc: '각 단어를 뜻과 짝지으세요',
    matchingPromptLabel: '단어를 뜻과 짝지으세요',
    modeSentenceLabel: '문장 만들기',
    modeSentenceDesc: '뒤섞인 단어를 올바른 문장으로 배열하세요',
    sentencePromptLabel: '단어를 올바른 순서로 놓으세요',
    sentenceEmptyHint: '아래 단어를 탭하세요',
    sentenceResetBtn: '초기화',
    modeGrammarLabel: '문법 연습',
    modeGrammarDesc: '모든 문법 주제의 번역 문장을 쓰며 연습하세요',
    grammarPromptLabel: '이 문장을 번역하세요',
    grammarInputPlaceholder: '여기에 문장을 입력하세요…',
    grammarHintsLabel: '도움이 되는 단어',
    grammarCorrectSentenceTpl: '올바른 문장: {sentence}',
    chooseDirectionTitle: '어느 방향으로 연습하시겠어요?',
    dirWordToMeaningLabel: '단어 → 뜻',
    dirWordToMeaningDesc: '단어를 보고 알맞은 뜻을 고르세요',
    dirMeaningToWordLabel: '뜻 → 단어',
    dirMeaningToWordDesc: '뜻을 보고 알맞은 단어를 고르세요(더 어려움, XP 더 많음)',
    dirDefinitionToWordLabel: '정의 → 단어',
    dirDefinitionToWordDesc: '정의를 보고 알맞은 단어를 고르세요(가장 어려움, XP 가장 많음)',
    choosePoolTitle: '어떤 단어 풀로 플레이하시겠어요?',
    poolOwnLabel: '내 단어',
    poolOwnDesc: '배우고 있는 단어로 연습하세요',
    poolGeneralLabel: '일반 풀',
    poolGeneralDesc: '큰 단어 풀에서 무작위로 출제됩니다',
    backBtn: '뒤로',
    exitConfirmMsg: '게임을 종료할까요? 진행 상황이 사라질 수 있습니다.',
    startBtn: '게임 시작',
    loadingLabel: '불러오는 중…',
    genericError: '문제가 발생했습니다. 다시 시도해 주세요.',
    ownEmptyError: "아직 추가한 단어가 없습니다. 먼저 단어를 몇 개 추가하세요.",
    generalEmptyError: '이 언어 쌍에는 일반 풀에 단어가 없습니다.',
    questionPrompt: '이 단어는 무슨 뜻일까요?',
    questionPromptReverse: '이 뜻에 맞는 단어는 무엇일까요?',
    questionPromptDefinition: '이 정의에 맞는 단어는 무엇일까요?',
    questionCounterTpl: '문제 {n}',
    scoreLabel: '점수',
    xpLabel: 'XP',
    levelUpTpl: '🎉 레벨 {n}!',
    finishBtn: '완료',
    correctLabel: '정답!',
    wrongLabel: '오답',
    doneTitle: '세션 완료!',
    doneScoreTpl: '{correct}/{total} 정답',
    doneXpTpl: '+{xp} XP를 획득했습니다',
    playAgainBtn: '다시 플레이',
    backToDashboardBtn: '대시보드로 돌아가기',
    hangmanHintLabel: '힌트(뜻)',
    livesLabel: '목숨',
    guessedLabel: '추측한 글자',
    wordleWonTitle: '맞혔어요! 🎉',
    wordleLostTitle: '목숨 소진',
    correctWordTpl: '정답 단어: {word}',
    modeLingoLabel: '링고',
    modeLingoDesc: '단어 전체를 맞혀 보세요 — 맞은 글자는 고정됩니다',
    lingoHintLabel: '힌트(뜻)',
    lingoPotLabel: '상금',
    lingoGuessesLeftTpl: '{n}번 남음',
    lingoInputPlaceholder: '{n}글자 단어를 입력하세요…',
    lingoSubmitBtn: '추측',
    lingoWonTitle: '맞혔어요! 🎉',
    lingoLostTitle: '기회를 모두 사용했습니다',
    lingoInvalidLengthTpl: '{n}글자여야 합니다.',
    lingoBonusLabel: '보너스 단어 — 보상 2배!',
    lingoTimeLeftTpl: '{s}s',
    lingoFinalBadgeTpl: '파이널 • {n}글자',
    lingoFinalPotLabel: '파이널 상금',
    lingoFinalChoiceTitle: '도전할까요, 확정할까요?',
    lingoFinalChoicePromptTpl: '파이널 상금에 {n}점이 있습니다. 대상 단어(7글자)에 도전하세요 — 맞히면 추가 보상, 못 맞히면 전부 잃습니다.',
    lingoFinalRiskBtn: '대상에 도전',
    lingoFinalBankBtn: '점수 확정',
    lingoTimeoutRowLabel: '시간 종료',
    lingoGrandPrizeWonTitle: '대상을 차지했어요! 🏆',
    lingoGrandPrizeLostTitle: '시간 종료 — 대상을 놓쳤어요 😢',
    exampleHintLabel: '예문:',
    modeFillBlankLabel: '빈칸 채우기',
    modeFillBlankDesc: '문장의 빠진 단어를 채우세요',
    modeTrueFalseLabel: '참/거짓',
    modeTrueFalseDesc: '단어와 뜻이 맞는지 빠르게 판단하세요',
    modeChainLabel: '끝말잇기',
    modeChainDesc: "이전 단어의 마지막 글자로 시작하는 단어를 입력하세요",
    modeCrosswordLabel: '훅 크로스워드',
    modeCrosswordDesc: '단서를 보고 퍼즐을 푸세요',
    fillBlankPromptLabel: '빈칸을 채우세요',
    chainPromptLabel: '이 뜻에 맞는 단어를 입력하세요',
    chainPrevWordTpl: '이전 단어: {word} (마지막 글자: {letter})',
    trueFalsePromptLabel: '이 조합이 맞나요?',
    trueLabel: '참',
    falseLabel: '거짓',
    correctMeaningTpl: '정답: {meaning}',
    fbVariantTitle: '어떻게 플레이하시겠어요?',
    fbChoiceLabel: '객관식',
    fbChoiceDesc: '문장의 빈칸에 알맞은 단어를 고르세요',
    fbTypingLabel: '타이핑(가장 어려움)',
    fbTypingDesc: '빠진 단어를 키보드로 입력하세요',
    fbMeaningHintTpl: '힌트: {meaning}',
    challengeModeHint: "챌린지를 위해 이 게임을 플레이 중입니다.",
    challengeSubmittedMsg: '점수가 챌린지에 제출되었습니다!',
    challengeSubmitError: '점수를 제출하지 못했습니다 — 친구 페이지에서 다시 시도할 수 있습니다.',
    backToChallengesBtn: '챌린지로 돌아가기',
  },
  zh: {
    pageTitle: '单词游戏',
    pageSubtitle: '选择游戏模式，在学习单词的同时赚取 XP。',
    chooseModeTitle: '你想怎么玩？',
    modeMultipleLabel: '选择题',
    modeMultipleDesc: '从 4 个选项中选出正确的释义',
    modeWordleLabel: '猜字游戏',
    modeWordleDesc: '根据释义逐个字母猜出单词',
    modeTypingLabel: '打字',
    modeTypingDesc: '根据释义输入单词',
    typingPromptLabel: '输入与此释义对应的单词',
    typingInputPlaceholder: '输入单词…',
    typingCheckBtn: '检查',
    typingSkipBtn: '跳过',
    modeListeningLabel: '听力',
    modeListeningDesc: '听单词并输入你听到的内容',
    listeningPromptLabel: '输入你听到的单词',
    listeningPlayBtn: '开始',
    modeSprintLabel: '冲刺',
    modeSprintDesc: '在时间用完前尽可能多地输入单词',
    sprintTimeLeftTpl: '剩余时间：{s}秒',
    sprintTimeUpTitle: "时间到！",
    modeMatchingLabel: '配对',
    modeMatchingDesc: '把每个单词与其释义配对',
    matchingPromptLabel: '把单词与它们的释义配对',
    modeSentenceLabel: '造句',
    modeSentenceDesc: '把打乱的单词排成正确的句子',
    sentencePromptLabel: '把单词按正确顺序排列',
    sentenceEmptyHint: '点击下面的单词',
    sentenceResetBtn: '重置',
    modeGrammarLabel: '语法练习',
    modeGrammarDesc: '通过书写所有语法主题的翻译句子来练习',
    grammarPromptLabel: '翻译这个句子',
    grammarInputPlaceholder: '在这里输入你的句子…',
    grammarHintsLabel: '有用的单词',
    grammarCorrectSentenceTpl: '正确的句子：{sentence}',
    chooseDirectionTitle: '你想练习哪个方向？',
    dirWordToMeaningLabel: '单词 → 释义',
    dirWordToMeaningDesc: '看单词，选出正确的释义',
    dirMeaningToWordLabel: '释义 → 单词',
    dirMeaningToWordDesc: '看释义，选出正确的单词（更难，XP 更多）',
    dirDefinitionToWordLabel: '定义 → 单词',
    dirDefinitionToWordDesc: '看定义，选出正确的单词（最难，XP 最多）',
    choosePoolTitle: '你想用哪个词库来玩？',
    poolOwnLabel: '我的单词',
    poolOwnDesc: '用你正在学习的单词练习',
    poolGeneralLabel: '通用词库',
    poolGeneralDesc: '来自大型词库的随机题目',
    backBtn: '返回',
    exitConfirmMsg: '确定要退出游戏吗？你的进度可能会丢失。',
    startBtn: '开始游戏',
    loadingLabel: '加载中…',
    genericError: '出了点问题，请重试。',
    ownEmptyError: "你还没有添加任何单词。请先添加几个单词。",
    generalEmptyError: '通用词库中没有此语言组合的单词。',
    questionPrompt: '这个单词是什么意思？',
    questionPromptReverse: '哪个单词符合这个释义？',
    questionPromptDefinition: '哪个单词符合这个定义？',
    questionCounterTpl: '第 {n} 题',
    scoreLabel: '得分',
    xpLabel: 'XP',
    levelUpTpl: '🎉 等级 {n}！',
    finishBtn: '完成',
    correctLabel: '答对了！',
    wrongLabel: '答错了',
    doneTitle: '学习完成！',
    doneScoreTpl: '答对 {correct}/{total}',
    doneXpTpl: '你获得了 +{xp} XP',
    playAgainBtn: '再玩一次',
    backToDashboardBtn: '返回仪表盘',
    hangmanHintLabel: '提示（释义）',
    livesLabel: '生命',
    guessedLabel: '已猜的字母',
    wordleWonTitle: '你答对了！🎉',
    wordleLostTitle: '生命用完了',
    correctWordTpl: '正确单词：{word}',
    modeLingoLabel: 'Lingo',
    modeLingoDesc: '猜出整个单词——猜对的字母会被锁定',
    lingoHintLabel: '提示（释义）',
    lingoPotLabel: '奖池',
    lingoGuessesLeftTpl: '还剩 {n} 次机会',
    lingoInputPlaceholder: '输入一个 {n} 个字母的单词…',
    lingoSubmitBtn: '猜',
    lingoWonTitle: '你答对了！🎉',
    lingoLostTitle: '机会用完了',
    lingoInvalidLengthTpl: '你的猜测必须是 {n} 个字母。',
    lingoBonusLabel: '奖励单词——双倍奖励！',
    lingoTimeLeftTpl: '{s}s',
    lingoFinalBadgeTpl: '决赛 • {n} 个字母',
    lingoFinalPotLabel: '决赛奖池',
    lingoFinalChoiceTitle: '冒险还是落袋为安？',
    lingoFinalChoicePromptTpl: '决赛奖池里有 {n} 分。挑战大奖单词（7 个字母）——猜中赢取额外奖励，猜不中则全部输掉。',
    lingoFinalRiskBtn: '挑战大奖',
    lingoFinalBankBtn: '落袋为安',
    lingoTimeoutRowLabel: '时间到',
    lingoGrandPrizeWonTitle: '你赢得了大奖！🏆',
    lingoGrandPrizeLostTitle: '时间到——大奖溜走了 😢',
    exampleHintLabel: '例句：',
    modeFillBlankLabel: '填空',
    modeFillBlankDesc: '填写句子中缺失的单词',
    modeTrueFalseLabel: '判断对错',
    modeTrueFalseDesc: '快速判断单词与释义的配对是否正确',
    modeChainLabel: '单词接龙',
    modeChainDesc: "输入以上一个单词的最后一个字母开头的单词",
    modeCrosswordLabel: 'Hook 填字游戏',
    modeCrosswordDesc: '根据线索解开谜题',
    fillBlankPromptLabel: '填空',
    chainPromptLabel: '输入与此释义对应的单词',
    chainPrevWordTpl: '上一个单词：{word}（最后一个字母：{letter}）',
    trueFalsePromptLabel: '这个配对正确吗？',
    trueLabel: '对',
    falseLabel: '错',
    correctMeaningTpl: '正确答案：{meaning}',
    fbVariantTitle: '你想怎么玩？',
    fbChoiceLabel: '选择题',
    fbChoiceDesc: '选出适合句子空白处的单词',
    fbTypingLabel: '打字（最难）',
    fbTypingDesc: '用键盘输入缺失的单词',
    fbMeaningHintTpl: '提示：{meaning}',
    challengeModeHint: "你正在为一个挑战玩这个游戏。",
    challengeSubmittedMsg: '你的分数已提交到挑战！',
    challengeSubmitError: '无法提交你的分数——可以在好友页面重试。',
    backToChallengesBtn: '返回挑战',
  },
  nl: { pageTitle: "Woordenspel", pageSubtitle: "Kies een spelmodus en verdien XP terwijl je woorden leert.", chooseModeTitle: "Hoe wil je spelen?", modeMultipleLabel: "Meerkeuze", modeMultipleDesc: "Kies de juiste betekenis uit 4 opties", modeWordleLabel: "Galgje", modeWordleDesc: "Raad het woord letter voor letter aan de hand van de betekenis", modeTypingLabel: "Typen", modeTypingDesc: "Typ het woord bij de betekenis", typingPromptLabel: "Typ het woord dat bij deze betekenis past", typingInputPlaceholder: "Typ het woord…", typingCheckBtn: "Controleren", typingSkipBtn: "Overslaan", modeListeningLabel: "Luisteren", modeListeningDesc: "Luister naar het woord en typ wat je hoort", listeningPromptLabel: "Typ het woord dat je hoort", listeningPlayBtn: "Afspelen", modeSprintLabel: "Sprint", modeSprintDesc: "Typ zoveel mogelijk woorden voordat de tijd om is", sprintTimeLeftTpl: "Resterende tijd: {s}s", sprintTimeUpTitle: "Tijd is om!", modeMatchingLabel: "Koppelen", modeMatchingDesc: "Koppel elk woord aan zijn betekenis", matchingPromptLabel: "Koppel de woorden aan hun betekenis", modeSentenceLabel: "Zinnen bouwen", modeSentenceDesc: "Zet de door elkaar gehusselde woorden in de juiste zinsvolgorde", sentencePromptLabel: "Zet de woorden in de juiste volgorde", sentenceEmptyHint: "Tik op de woorden hieronder", sentenceResetBtn: "Resetten", modeGrammarLabel: "Grammaticaoefening", modeGrammarDesc: "Oefen door vertaalzinnen te schrijven over alle grammaticaonderwerpen", grammarPromptLabel: "Vertaal deze zin", grammarInputPlaceholder: "Typ hier je zin…", grammarHintsLabel: "Handige woorden", grammarCorrectSentenceTpl: "Juiste zin: {sentence}", chooseDirectionTitle: "In welke richting wil je oefenen?", dirWordToMeaningLabel: "Woord → Betekenis", dirWordToMeaningDesc: "Zie het woord, kies de juiste betekenis", dirMeaningToWordLabel: "Betekenis → Woord", dirMeaningToWordDesc: "Zie de betekenis, kies het juiste woord (moeilijker, meer XP)", dirDefinitionToWordLabel: "Definitie → Woord", dirDefinitionToWordDesc: "Zie de definitie, kies het juiste woord (moeilijkst, meeste XP)", choosePoolTitle: "Met welke woordenpool wil je spelen?", poolOwnLabel: "Mijn woorden", poolOwnDesc: "Oefen met de woorden die je aan het leren bent", poolGeneralLabel: "Algemene pool", poolGeneralDesc: "Willekeurige vragen uit een grote woordenpool", backBtn: "Terug", exitConfirmMsg: "Weet je zeker dat je het spel wilt verlaten? Je voortgang kan verloren gaan.", startBtn: "Spel starten", loadingLabel: "Laden…", genericError: "Er is iets misgegaan, probeer het opnieuw.", ownEmptyError: "Je hebt nog geen woorden toegevoegd. Voeg eerst een paar woorden toe.", generalEmptyError: "Er zijn geen woorden beschikbaar in de algemene pool voor dit taalpaar.", questionPrompt: "Wat betekent dit woord?", questionPromptReverse: "Welk woord past bij deze betekenis?", questionPromptDefinition: "Welk woord past bij deze definitie?", questionCounterTpl: "Vraag {n}", scoreLabel: "Score", xpLabel: "XP", levelUpTpl: "🎉 Niveau {n}!", finishBtn: "Afronden", correctLabel: "Goed!", wrongLabel: "Fout", doneTitle: "Sessie voltooid!", doneScoreTpl: "{correct}/{total} goed", doneXpTpl: "Je hebt +{xp} XP verdiend", playAgainBtn: "Opnieuw spelen", backToDashboardBtn: "Terug naar het dashboard", hangmanHintLabel: "Hint (betekenis)", livesLabel: "Levens", guessedLabel: "Geraden letters", wordleWonTitle: "Gelukt! 🎉", wordleLostTitle: "Geen levens meer", correctWordTpl: "Juiste woord: {word}", modeLingoLabel: "Lingo", modeLingoDesc: "Raad het hele woord — juiste letters blijven vastgezet", lingoHintLabel: "Hint (betekenis)", lingoPotLabel: "Pot", lingoGuessesLeftTpl: "Nog {n} pogingen", lingoInputPlaceholder: "Typ een woord van {n} letters…", lingoSubmitBtn: "Raden", lingoWonTitle: "Gelukt! 🎉", lingoLostTitle: "Geen pogingen meer", lingoInvalidLengthTpl: "Je gok moet {n} letters hebben.", lingoBonusLabel: "Bonuswoord — dubbele beloning!", lingoTimeLeftTpl: "{s}s", lingoFinalBadgeTpl: "FINALE • {n} letters", lingoFinalPotLabel: "Finalepot", lingoFinalChoiceTitle: "Wagen of binnenhalen?", lingoFinalChoicePromptTpl: "Je hebt {n} punten in de finalepot. Ga voor het hoofdprijswoord (7 letters) — win extra als je het raadt, verlies ALLES als je het niet raadt.", lingoFinalRiskBtn: "Ga voor de hoofdprijs", lingoFinalBankBtn: "Punten binnenhalen", lingoTimeoutRowLabel: "Tijd is om", lingoGrandPrizeWonTitle: "JE HEBT DE HOOFDPRIJS GEWONNEN! 🏆", lingoGrandPrizeLostTitle: "Tijd is om — de hoofdprijs is je ontglipt 😢", exampleHintLabel: "Voorbeeldzin:", modeFillBlankLabel: "Invuloefening", modeFillBlankDesc: "Vul het ontbrekende woord in de zin in", modeTrueFalseLabel: "Waar of niet waar", modeTrueFalseDesc: "Beslis snel of de koppeling van woord en betekenis klopt", modeChainLabel: "Woordketting", modeChainDesc: "Typ een woord dat begint met de laatste letter van het vorige woord", modeCrosswordLabel: "Kruiswoordpuzzel", modeCrosswordDesc: "Los de puzzel op aan de hand van de aanwijzingen", fillBlankPromptLabel: "Vul de ontbrekende woorden in", chainPromptLabel: "Typ het woord dat bij deze betekenis past", chainPrevWordTpl: "Vorig woord: {word} (laatste letter: {letter})", trueFalsePromptLabel: "Klopt deze koppeling?", trueLabel: "Waar", falseLabel: "Niet waar", correctMeaningTpl: "Juiste antwoord: {meaning}", fbVariantTitle: "Hoe wil je spelen?", fbChoiceLabel: "Meerkeuze", fbChoiceDesc: "Kies het woord dat in de lege plek van de zin past", fbTypingLabel: "Typen (moeilijkst)", fbTypingDesc: "Typ het ontbrekende woord met het toetsenbord", fbMeaningHintTpl: "Hint: {meaning}", challengeModeHint: "Je speelt dit spel voor een uitdaging.", challengeSubmittedMsg: "Je score is ingediend bij de uitdaging!", challengeSubmitError: "Je score kon niet worden ingediend — je kunt het opnieuw proberen via de pagina Vrienden.", backToChallengesBtn: "Terug naar uitdagingen" },
  ar: {
    pageTitle: 'لعبة الكلمات',
    pageSubtitle: 'اختر نمط لعب واكسب نقاط الخبرة أثناء تعلم الكلمات.',
    chooseModeTitle: 'كيف تريد أن تلعب؟',
    modeMultipleLabel: 'اختيار من متعدد',
    modeMultipleDesc: 'اختر المعنى الصحيح من بين 4 خيارات',
    modeWordleLabel: 'المشنقة',
    modeWordleDesc: 'خمّن الكلمة حرفًا بحرف من خلال معناها',
    modeTypingLabel: 'الكتابة',
    modeTypingDesc: 'اكتب الكلمة بالاعتماد على معناها',
    typingPromptLabel: 'اكتب الكلمة التي تطابق هذا المعنى',
    typingInputPlaceholder: 'اكتب الكلمة…',
    typingCheckBtn: 'تحقق',
    typingSkipBtn: 'تخطي',
    modeListeningLabel: 'الاستماع',
    modeListeningDesc: 'استمع إلى الكلمة واكتب ما سمعته',
    listeningPromptLabel: 'اكتب الكلمة التي سمعتها',
    listeningPlayBtn: 'تشغيل',
    modeSprintLabel: 'سباق سريع',
    modeSprintDesc: 'اكتب أكبر عدد ممكن من الكلمات قبل انتهاء الوقت',
    sprintTimeLeftTpl: 'الوقت المتبقي: {s} ثانية',
    sprintTimeUpTitle: 'انتهى الوقت!',
    modeMatchingLabel: 'المطابقة',
    modeMatchingDesc: 'طابق كل كلمة مع معناها',
    matchingPromptLabel: 'طابق الكلمات مع معانيها',
    modeSentenceLabel: 'ترتيب الجملة',
    modeSentenceDesc: 'رتب الكلمات المبعثرة لتكوين الجملة الصحيحة',
    sentencePromptLabel: 'رتب الكلمات بالترتيب الصحيح',
    sentenceEmptyHint: 'اختر الكلمات أدناه',
    sentenceResetBtn: 'إعادة تعيين',
    modeGrammarLabel: 'تمرين القواعد',
    modeGrammarDesc: 'تدرّب بكتابة جمل ترجمة من جميع مواضيع القواعد',
    grammarPromptLabel: 'ترجم هذه الجملة',
    grammarInputPlaceholder: 'اكتب جملتك هنا…',
    grammarHintsLabel: 'كلمات مساعدة',
    grammarCorrectSentenceTpl: 'الجملة الصحيحة: {sentence}',
    chooseDirectionTitle: 'بأي اتجاه تريد التدرب؟',
    dirWordToMeaningLabel: 'كلمة ← معنى',
    dirWordToMeaningDesc: 'شاهد الكلمة، اختر المعنى الصحيح',
    dirMeaningToWordLabel: 'معنى ← كلمة',
    dirMeaningToWordDesc: 'شاهد المعنى، اختر الكلمة الصحيحة (أصعب، خبرة أكثر)',
    dirDefinitionToWordLabel: 'تعريف ← كلمة',
    dirDefinitionToWordDesc: 'شاهد التعريف، اختر الكلمة الصحيحة (الأصعب، أكثر خبرة)',
    choosePoolTitle: 'مع أي مجموعة كلمات تريد اللعب؟',
    poolOwnLabel: 'كلماتي',
    poolOwnDesc: 'تدرب بالكلمات التي تتعلمها',
    poolGeneralLabel: 'المجموعة العامة',
    poolGeneralDesc: 'أسئلة عشوائية من مجموعة كبيرة من الكلمات',
    backBtn: 'رجوع',
    exitConfirmMsg: 'هل أنت متأكد أنك تريد الخروج من اللعبة؟ قد يُفقد تقدمك.',
    startBtn: 'ابدأ اللعبة',
    loadingLabel: 'جارٍ التحميل…',
    genericError: 'حدث خطأ ما، حاول مرة أخرى.',
    ownEmptyError: 'لم تُضف أي كلمة بعد. أضف بعض الكلمات أولًا.',
    generalEmptyError: 'لا توجد كلمات في المجموعة العامة لهذا الزوج اللغوي.',
    questionPrompt: 'ما معنى هذه الكلمة؟',
    questionPromptReverse: 'ما الكلمة التي تطابق هذا المعنى؟',
    questionPromptDefinition: 'ما الكلمة التي تطابق هذا التعريف؟',
    questionCounterTpl: 'السؤال {n}',
    scoreLabel: 'النقاط',
    xpLabel: 'نقاط الخبرة',
    levelUpTpl: '🎉 المستوى {n}!',
    finishBtn: 'إنهاء',
    correctLabel: 'صحيح!',
    wrongLabel: 'خطأ',
    doneTitle: 'اكتملت الجلسة!',
    doneScoreTpl: '{correct}/{total} صحيح',
    doneXpTpl: 'ربحت +{xp} نقطة خبرة',
    playAgainBtn: 'العب مجددًا',
    backToDashboardBtn: 'العودة للوحة التحكم',
    hangmanHintLabel: 'تلميح (المعنى)',
    livesLabel: 'المحاولات',
    guessedLabel: 'الحروف المجرَّبة',
    wordleWonTitle: 'لقد عرفتها! 🎉',
    wordleLostTitle: 'انتهت محاولاتك',
    correctWordTpl: 'الكلمة الصحيحة: {word}',
    modeLingoLabel: 'لينجو',
    modeLingoDesc: 'خمّن الكلمة كاملة، الأحرف الصحيحة تبقى في مكانها',
    lingoHintLabel: 'تلميح (المعنى)',
    lingoPotLabel: 'الرصيد',
    lingoGuessesLeftTpl: 'تبقّى لك {n} محاولات',
    lingoInputPlaceholder: 'اكتب كلمة من {n} أحرف…',
    lingoSubmitBtn: 'خمّن',
    lingoWonTitle: 'لقد عرفتها! 🎉',
    lingoLostTitle: 'انتهى الرصيد',
    lingoInvalidLengthTpl: 'يجب أن تكون كلمتك من {n} أحرف.',
    lingoBonusLabel: 'كلمة إضافية — مكافأة مضاعفة!',
    lingoTimeLeftTpl: '{s} ث',
    lingoFinalBadgeTpl: 'النهائي • {n} أحرف',
    lingoFinalPotLabel: 'رصيد النهائي',
    lingoFinalChoiceTitle: 'المخاطرة أم الحفظ في البنك؟',
    lingoFinalChoicePromptTpl: 'لديك {n} نقطة في رصيد النهائي. جرّب كلمة الجائزة الكبرى (7 أحرف) لتربح أكثر إذا عرفتها، أو تخسر كل شيء إذا لم تعرفها.',
    lingoFinalRiskBtn: 'العب من أجل الجائزة الكبرى',
    lingoFinalBankBtn: 'احفظ النقاط في البنك',
    lingoTimeoutRowLabel: 'انتهى الوقت',
    lingoGrandPrizeWonTitle: 'لقد فزت بالجائزة الكبرى! 🏆',
    lingoGrandPrizeLostTitle: 'انتهى الوقت، فاتتك الجائزة الكبرى 😢',
    exampleHintLabel: 'جملة مثال:',
    modeFillBlankLabel: 'إكمال الفراغ',
    modeFillBlankDesc: 'أكمل الكلمة الناقصة في الجملة',
    modeTrueFalseLabel: 'صح أم خطأ',
    modeTrueFalseDesc: 'قرر بسرعة إن كانت مطابقة الكلمة والمعنى صحيحة',
    modeChainLabel: 'سلسلة الكلمات',
    modeChainDesc: 'اكتب كلمة تبدأ بآخر حرف من الكلمة السابقة',
    modeCrosswordLabel: 'الكلمات المتقاطعة',
    modeCrosswordDesc: 'أكمل الكلمات المتقاطعة باستخدام الأدلة',
    fillBlankPromptLabel: 'أكمل الفراغ',
    chainPromptLabel: 'اكتب الكلمة التي تطابق هذا المعنى',
    chainPrevWordTpl: 'الكلمة السابقة: {word} (آخر حرف: {letter})',
    trueFalsePromptLabel: 'هل هذه المطابقة صحيحة؟',
    trueLabel: 'صحيح',
    falseLabel: 'خطأ',
    correctMeaningTpl: 'الصحيح: {meaning}',
    fbVariantTitle: 'كيف تريد أن تلعب؟',
    fbChoiceLabel: 'اختيار من متعدد',
    fbChoiceDesc: 'اختر الكلمة المناسبة للفراغ في الجملة',
    fbTypingLabel: 'الكتابة (الأصعب)',
    fbTypingDesc: 'اكتب الكلمة الناقصة بلوحة المفاتيح',
    fbMeaningHintTpl: 'تلميح: {meaning}',
    challengeModeHint: 'أنت تلعب هذه اللعبة من أجل مبارزة.',
    challengeSubmittedMsg: 'تم إرسال نتيجتك إلى المبارزة!',
    challengeSubmitError: 'تعذّر إرسال النتيجة — يمكنك المحاولة مرة أخرى من صفحة الأصدقاء.',
    backToChallengesBtn: 'العودة إلى المبارزات',
  },
  ru: {
    pageTitle: 'Словесная игра',
    pageSubtitle: 'Выбери режим игры и получай опыт, изучая слова.',
    chooseModeTitle: 'Как хочешь играть?',
    modeMultipleLabel: 'Множественный выбор',
    modeMultipleDesc: 'Выбери правильное значение из 4 вариантов',
    modeWordleLabel: 'Виселица',
    modeWordleDesc: 'Угадай слово по буквам, глядя на его значение',
    modeTypingLabel: 'Печать',
    modeTypingDesc: 'Напиши слово по его значению',
    typingPromptLabel: 'Напиши слово, соответствующее этому значению',
    typingInputPlaceholder: 'Введите слово…',
    typingCheckBtn: 'Проверить',
    typingSkipBtn: 'Пропустить',
    modeListeningLabel: 'Аудирование',
    modeListeningDesc: 'Прослушай слово и напиши то, что услышал',
    listeningPromptLabel: 'Напиши услышанное слово',
    listeningPlayBtn: 'Слушать',
    modeSprintLabel: 'Спринт',
    modeSprintDesc: 'Напиши как можно больше слов, пока не закончилось время',
    sprintTimeLeftTpl: 'Осталось времени: {s} с',
    sprintTimeUpTitle: 'Время вышло!',
    modeMatchingLabel: 'Сопоставление',
    modeMatchingDesc: 'Сопоставь слова с их значениями',
    matchingPromptLabel: 'Сопоставь слова с их значениями',
    modeSentenceLabel: 'Составление предложений',
    modeSentenceDesc: 'Расставь перемешанные слова в правильном порядке',
    sentencePromptLabel: 'Расставь слова в правильном порядке',
    sentenceEmptyHint: 'Выбери слова ниже',
    sentenceResetBtn: 'Сбросить',
    modeGrammarLabel: 'Грамматическая практика',
    modeGrammarDesc: 'Практикуйся, составляя переводы предложений по всем темам грамматики',
    grammarPromptLabel: 'Переведи это предложение',
    grammarInputPlaceholder: 'Напиши своё предложение здесь…',
    grammarHintsLabel: 'Подсказки слов',
    grammarCorrectSentenceTpl: 'Правильное предложение: {sentence}',
    chooseDirectionTitle: 'В каком направлении хочешь тренироваться?',
    dirWordToMeaningLabel: 'Слово → Значение',
    dirWordToMeaningDesc: 'Смотри слово, выбирай правильное значение',
    dirMeaningToWordLabel: 'Значение → Слово',
    dirMeaningToWordDesc: 'Смотри значение, выбирай правильное слово (сложнее, больше опыта)',
    dirDefinitionToWordLabel: 'Определение → Слово',
    dirDefinitionToWordDesc: 'Смотри определение, выбирай правильное слово (сложнее всего, больше всего опыта)',
    choosePoolTitle: 'С каким пулом слов хочешь играть?',
    poolOwnLabel: 'Мои слова',
    poolOwnDesc: 'Тренируйся на словах, которые изучаешь',
    poolGeneralLabel: 'Общий пул',
    poolGeneralDesc: 'Случайные вопросы из большого пула слов',
    backBtn: 'Назад',
    exitConfirmMsg: 'Вы уверены, что хотите выйти из игры? Ваш прогресс может быть потерян.',
    startBtn: 'Начать игру',
    loadingLabel: 'Загрузка…',
    genericError: 'Что-то пошло не так, попробуйте снова.',
    ownEmptyError: 'Вы ещё не добавили слов. Сначала добавьте несколько слов.',
    generalEmptyError: 'В общем пуле нет слов для этой языковой пары.',
    questionPrompt: 'Что означает это слово?',
    questionPromptReverse: 'Какое слово соответствует этому значению?',
    questionPromptDefinition: 'Какое слово соответствует этому определению?',
    questionCounterTpl: 'Вопрос {n}',
    scoreLabel: 'Счёт',
    xpLabel: 'Опыт',
    levelUpTpl: '🎉 Уровень {n}!',
    finishBtn: 'Завершить',
    correctLabel: 'Верно!',
    wrongLabel: 'Неверно',
    doneTitle: 'Сессия завершена!',
    doneScoreTpl: '{correct}/{total} верно',
    doneXpTpl: 'Вы заработали +{xp} опыта',
    playAgainBtn: 'Играть снова',
    backToDashboardBtn: 'На панель',
    hangmanHintLabel: 'Подсказка (значение)',
    livesLabel: 'Жизни',
    guessedLabel: 'Использованные буквы',
    wordleWonTitle: 'Вы угадали! 🎉',
    wordleLostTitle: 'Жизни закончились',
    correctWordTpl: 'Правильное слово: {word}',
    modeLingoLabel: 'Линго',
    modeLingoDesc: 'Угадай слово целиком — правильные буквы остаются на месте',
    lingoHintLabel: 'Подсказка (значение)',
    lingoPotLabel: 'Банк',
    lingoGuessesLeftTpl: 'Осталось попыток: {n}',
    lingoInputPlaceholder: 'Введите слово из {n} букв…',
    lingoSubmitBtn: 'Угадать',
    lingoWonTitle: 'Вы угадали! 🎉',
    lingoLostTitle: 'Банк исчерпан',
    lingoInvalidLengthTpl: 'Слово должно быть из {n} букв.',
    lingoBonusLabel: 'Бонусное слово — двойная награда!',
    lingoTimeLeftTpl: '{s} с',
    lingoFinalBadgeTpl: 'ФИНАЛ • {n} букв',
    lingoFinalPotLabel: 'Финальный банк',
    lingoFinalChoiceTitle: 'Рискнуть или забрать банк?',
    lingoFinalChoicePromptTpl: 'У вас {n} очков в финальном банке. Сыграйте на суперприз (слово из 7 букв) — выиграете больше, если угадаете, но потеряете ВСЁ, если нет.',
    lingoFinalRiskBtn: 'Играть на суперприз',
    lingoFinalBankBtn: 'Забрать очки в банк',
    lingoTimeoutRowLabel: 'Время вышло',
    lingoGrandPrizeWonTitle: 'ВЫ ВЫИГРАЛИ СУПЕРПРИЗ! 🏆',
    lingoGrandPrizeLostTitle: 'Время вышло, суперприз упущен 😢',
    exampleHintLabel: 'Пример предложения:',
    modeFillBlankLabel: 'Заполни пропуск',
    modeFillBlankDesc: 'Вставь пропущенное слово в предложение',
    modeTrueFalseLabel: 'Правда или ложь',
    modeTrueFalseDesc: 'Быстро реши, верно ли соответствие слова и значения',
    modeChainLabel: 'Цепочка слов',
    modeChainDesc: 'Напиши слово, начинающееся на последнюю букву предыдущего',
    modeCrosswordLabel: 'Кроссворд',
    modeCrosswordDesc: 'Реши кроссворд, используя подсказки',
    fillBlankPromptLabel: 'Заполни пропуск',
    chainPromptLabel: 'Напиши слово, соответствующее этому значению',
    chainPrevWordTpl: 'Предыдущее слово: {word} (последняя буква: {letter})',
    trueFalsePromptLabel: 'Это соответствие верно?',
    trueLabel: 'Верно',
    falseLabel: 'Неверно',
    correctMeaningTpl: 'Правильно: {meaning}',
    fbVariantTitle: 'Как хочешь играть?',
    fbChoiceLabel: 'Выбор ответа',
    fbChoiceDesc: 'Выбери слово, которое подходит в пропуск',
    fbTypingLabel: 'Ввод (самый сложный)',
    fbTypingDesc: 'Введи пропущенное слово с клавиатуры',
    fbMeaningHintTpl: 'Подсказка: {meaning}',
    challengeModeHint: 'Вы играете в эту игру ради состязания.',
    challengeSubmittedMsg: 'Ваш результат отправлен в состязание!',
    challengeSubmitError: 'Не удалось отправить результат — попробуйте снова со страницы «Друзья».',
    backToChallengesBtn: 'Назад к состязаниям',
  },
  de: {
    pageTitle: 'Wortspiel',
    pageSubtitle: 'Wähle einen Spielmodus und sammle XP beim Lernen.',
    chooseModeTitle: 'Wie möchtest du spielen?',
    modeMultipleLabel: 'Multiple Choice',
    modeMultipleDesc: 'Wähle die richtige Bedeutung aus 4 Optionen',
    modeWordleLabel: 'Galgenmännchen',
    modeWordleDesc: 'Errate das Wort anhand der Bedeutung, Buchstabe für Buchstabe',
    modeTypingLabel: 'Tippen',
    modeTypingDesc: 'Schreibe das Wort anhand seiner Bedeutung',
    typingPromptLabel: 'Schreibe das Wort, das zu dieser Bedeutung passt',
    typingInputPlaceholder: 'Wort eingeben…',
    typingCheckBtn: 'Prüfen',
    typingSkipBtn: 'Überspringen',
    modeListeningLabel: 'Hören',
    modeListeningDesc: 'Höre das Wort und schreibe, was du hörst',
    listeningPromptLabel: 'Schreibe das gehörte Wort',
    listeningPlayBtn: 'Abspielen',
    modeSprintLabel: 'Sprint',
    modeSprintDesc: 'Schreibe so viele Wörter wie möglich, bevor die Zeit abläuft',
    sprintTimeLeftTpl: 'Verbleibende Zeit: {s}s',
    sprintTimeUpTitle: 'Zeit ist um!',
    modeMatchingLabel: 'Zuordnen',
    modeMatchingDesc: 'Ordne die Wörter ihrer Bedeutung zu',
    matchingPromptLabel: 'Ordne die Wörter ihrer Bedeutung zu',
    modeSentenceLabel: 'Satzbau',
    modeSentenceDesc: 'Ordne die durcheinandergewürfelten Wörter zum richtigen Satz',
    sentencePromptLabel: 'Bring die Wörter in die richtige Reihenfolge',
    sentenceEmptyHint: 'Wähle die Wörter unten aus',
    sentenceResetBtn: 'Zurücksetzen',
    modeGrammarLabel: 'Grammatikübung',
    modeGrammarDesc: 'Übe, indem du Übersetzungssätze zu allen Grammatikthemen schreibst',
    grammarPromptLabel: 'Übersetze diesen Satz',
    grammarInputPlaceholder: 'Schreibe deinen Satz hier…',
    grammarHintsLabel: 'Hilfswörter',
    grammarCorrectSentenceTpl: 'Richtiger Satz: {sentence}',
    chooseDirectionTitle: 'In welche Richtung möchtest du üben?',
    dirWordToMeaningLabel: 'Wort → Bedeutung',
    dirWordToMeaningDesc: 'Sieh das Wort, wähle die richtige Bedeutung',
    dirMeaningToWordLabel: 'Bedeutung → Wort',
    dirMeaningToWordDesc: 'Sieh die Bedeutung, wähle das richtige Wort (schwerer, mehr XP)',
    dirDefinitionToWordLabel: 'Definition → Wort',
    dirDefinitionToWordDesc: 'Sieh die Definition, wähle das richtige Wort (am schwersten, meiste XP)',
    choosePoolTitle: 'Mit welchem Wortpool möchtest du spielen?',
    poolOwnLabel: 'Meine Wörter',
    poolOwnDesc: 'Übe mit den Wörtern, die du lernst',
    poolGeneralLabel: 'Allgemeiner Pool',
    poolGeneralDesc: 'Zufällige Fragen aus einem großen Wortpool',
    backBtn: 'Zurück',
    exitConfirmMsg: 'Möchtest du das Spiel wirklich verlassen? Dein Fortschritt könnte verloren gehen.',
    startBtn: 'Spiel starten',
    loadingLabel: 'Wird geladen…',
    genericError: 'Etwas ist schiefgelaufen, versuche es erneut.',
    ownEmptyError: 'Du hast noch keine Wörter hinzugefügt. Füge zuerst ein paar Wörter hinzu.',
    generalEmptyError: 'Für dieses Sprachpaar sind keine Wörter im allgemeinen Pool verfügbar.',
    questionPrompt: 'Was bedeutet dieses Wort?',
    questionPromptReverse: 'Welches Wort passt zu dieser Bedeutung?',
    questionPromptDefinition: 'Welches Wort passt zu dieser Definition?',
    questionCounterTpl: 'Frage {n}',
    scoreLabel: 'Punkte',
    xpLabel: 'XP',
    levelUpTpl: '🎉 Level {n}!',
    finishBtn: 'Beenden',
    correctLabel: 'Richtig!',
    wrongLabel: 'Falsch',
    doneTitle: 'Sitzung abgeschlossen!',
    doneScoreTpl: '{correct}/{total} richtig',
    doneXpTpl: 'Du hast +{xp} XP verdient',
    playAgainBtn: 'Nochmal spielen',
    backToDashboardBtn: 'Zurück zum Dashboard',
    hangmanHintLabel: 'Hinweis (Bedeutung)',
    livesLabel: 'Leben',
    guessedLabel: 'Versuchte Buchstaben',
    wordleWonTitle: 'Du hast es erraten! 🎉',
    wordleLostTitle: 'Keine Leben mehr',
    correctWordTpl: 'Richtiges Wort: {word}',
    modeLingoLabel: 'Lingo',
    modeLingoDesc: 'Errate das ganze Wort — richtige Buchstaben bleiben stehen',
    lingoHintLabel: 'Hinweis (Bedeutung)',
    lingoPotLabel: 'Topf',
    lingoGuessesLeftTpl: 'Noch {n} Versuche',
    lingoInputPlaceholder: 'Gib ein {n}-buchstabiges Wort ein…',
    lingoSubmitBtn: 'Raten',
    lingoWonTitle: 'Du hast es erraten! 🎉',
    lingoLostTitle: 'Topf aufgebraucht',
    lingoInvalidLengthTpl: 'Dein Wort muss {n} Buchstaben haben.',
    lingoBonusLabel: 'Bonuswort — doppelte Belohnung!',
    lingoTimeLeftTpl: '{s} s',
    lingoFinalBadgeTpl: 'FINALE • {n} Buchstaben',
    lingoFinalPotLabel: 'Finaltopf',
    lingoFinalChoiceTitle: 'Riskieren oder einsacken?',
    lingoFinalChoicePromptTpl: 'Du hast {n} Punkte im Finaltopf. Spiel um das Hauptgewinn-Wort (7 Buchstaben) — gewinnst du, gibt\'s extra Punkte, verlierst du, ist ALLES weg.',
    lingoFinalRiskBtn: 'Um den Hauptgewinn spielen',
    lingoFinalBankBtn: 'Punkte einsacken',
    lingoTimeoutRowLabel: 'Zeit abgelaufen',
    lingoGrandPrizeWonTitle: 'DU HAST DEN HAUPTGEWINN GEWONNEN! 🏆',
    lingoGrandPrizeLostTitle: 'Zeit abgelaufen — der Hauptgewinn ist futsch 😢',
    exampleHintLabel: 'Beispielsatz:',
    modeFillBlankLabel: 'Lückentext',
    modeFillBlankDesc: 'Fülle die Lücke im Satz mit dem richtigen Wort',
    modeTrueFalseLabel: 'Wahr oder Falsch',
    modeTrueFalseDesc: 'Entscheide schnell, ob die Wort-Bedeutungs-Zuordnung stimmt',
    modeChainLabel: 'Wortkette',
    modeChainDesc: 'Schreibe ein Wort, das mit dem letzten Buchstaben des vorigen beginnt',
    modeCrosswordLabel: 'Kreuzworträtsel',
    modeCrosswordDesc: 'Löse das Rätsel mithilfe der Hinweise',
    fillBlankPromptLabel: 'Fülle die Lücke',
    chainPromptLabel: 'Schreibe das Wort, das zu dieser Bedeutung passt',
    chainPrevWordTpl: 'Vorheriges Wort: {word} (letzter Buchstabe: {letter})',
    trueFalsePromptLabel: 'Ist diese Zuordnung richtig?',
    trueLabel: 'Wahr',
    falseLabel: 'Falsch',
    correctMeaningTpl: 'Richtig wäre: {meaning}',
    fbVariantTitle: 'Wie möchtest du spielen?',
    fbChoiceLabel: 'Multiple Choice',
    fbChoiceDesc: 'Wähle das Wort, das in die Lücke passt',
    fbTypingLabel: 'Tippen (am schwersten)',
    fbTypingDesc: 'Tippe das fehlende Wort mit der Tastatur',
    fbMeaningHintTpl: 'Hinweis: {meaning}',
    challengeModeHint: 'Du spielst dieses Spiel für eine Herausforderung.',
    challengeSubmittedMsg: 'Dein Ergebnis wurde an die Herausforderung gesendet!',
    challengeSubmitError: 'Ergebnis konnte nicht gesendet werden — versuche es erneut über die Freunde-Seite.',
    backToChallengesBtn: 'Zurück zu Herausforderungen',
  },
  fr: {
    pageTitle: 'Jeu de mots',
    pageSubtitle: 'Choisis un mode de jeu et gagne des XP en apprenant des mots.',
    chooseModeTitle: 'Comment veux-tu jouer ?',
    modeMultipleLabel: 'Choix multiple',
    modeMultipleDesc: 'Choisis le bon sens parmi 4 options',
    modeWordleLabel: 'Pendu',
    modeWordleDesc: "Devine le mot lettre par lettre à partir de son sens",
    modeTypingLabel: 'Saisie',
    modeTypingDesc: 'Écris le mot à partir de son sens',
    typingPromptLabel: 'Écris le mot qui correspond à ce sens',
    typingInputPlaceholder: 'Écris le mot…',
    typingCheckBtn: 'Vérifier',
    typingSkipBtn: 'Passer',
    modeListeningLabel: 'Écoute',
    modeListeningDesc: 'Écoute le mot et écris ce que tu entends',
    listeningPromptLabel: 'Écris le mot que tu entends',
    listeningPlayBtn: 'Écouter',
    modeSprintLabel: 'Sprint',
    modeSprintDesc: "Écris autant de mots que possible avant la fin du temps",
    sprintTimeLeftTpl: 'Temps restant : {s}s',
    sprintTimeUpTitle: 'Temps écoulé !',
    modeMatchingLabel: 'Association',
    modeMatchingDesc: 'Associe chaque mot à son sens',
    matchingPromptLabel: 'Associe les mots à leur sens',
    modeSentenceLabel: 'Construction de phrase',
    modeSentenceDesc: 'Remets les mots mélangés dans le bon ordre',
    sentencePromptLabel: 'Place les mots dans le bon ordre',
    sentenceEmptyHint: 'Choisis les mots ci-dessous',
    sentenceResetBtn: 'Réinitialiser',
    modeGrammarLabel: 'Pratique de grammaire',
    modeGrammarDesc: 'Pratique en écrivant des phrases de traduction sur tous les sujets de grammaire',
    grammarPromptLabel: 'Traduis cette phrase',
    grammarInputPlaceholder: 'Écris ta phrase ici…',
    grammarHintsLabel: "Mots d'aide",
    grammarCorrectSentenceTpl: 'Phrase correcte : {sentence}',
    chooseDirectionTitle: 'Dans quel sens veux-tu t\u2019entraîner ?',
    dirWordToMeaningLabel: 'Mot → Sens',
    dirWordToMeaningDesc: 'Vois le mot, choisis le bon sens',
    dirMeaningToWordLabel: 'Sens → Mot',
    dirMeaningToWordDesc: 'Vois le sens, choisis le bon mot (plus difficile, plus de XP)',
    dirDefinitionToWordLabel: 'Définition → Mot',
    dirDefinitionToWordDesc: 'Vois la définition, choisis le bon mot (le plus difficile, le plus de XP)',
    choosePoolTitle: 'Avec quel pool de mots veux-tu jouer ?',
    poolOwnLabel: 'Mes mots',
    poolOwnDesc: "Entraîne-toi avec les mots que tu apprends",
    poolGeneralLabel: 'Pool général',
    poolGeneralDesc: "Questions aléatoires issues d'un grand pool de mots",
    backBtn: 'Retour',
    exitConfirmMsg: 'Voulez-vous vraiment quitter la partie ? Votre progression pourrait être perdue.',
    startBtn: 'Démarrer le jeu',
    loadingLabel: 'Chargement…',
    genericError: 'Une erreur est survenue, réessaie.',
    ownEmptyError: "Tu n'as pas encore ajouté de mots. Ajoute d'abord quelques mots.",
    generalEmptyError: 'Aucun mot disponible dans le pool général pour cette paire de langues.',
    questionPrompt: 'Que signifie ce mot ?',
    questionPromptReverse: 'Quel mot correspond à ce sens ?',
    questionPromptDefinition: 'Quel mot correspond à cette définition ?',
    questionCounterTpl: 'Question {n}',
    scoreLabel: 'Score',
    xpLabel: 'XP',
    levelUpTpl: '🎉 Niveau {n} !',
    finishBtn: 'Terminer',
    correctLabel: 'Correct !',
    wrongLabel: 'Faux',
    doneTitle: 'Session terminée !',
    doneScoreTpl: '{correct}/{total} correctes',
    doneXpTpl: 'Tu as gagné +{xp} XP',
    playAgainBtn: 'Rejouer',
    backToDashboardBtn: 'Retour au tableau de bord',
    hangmanHintLabel: 'Indice (sens)',
    livesLabel: 'Vies',
    guessedLabel: 'Lettres essayées',
    wordleWonTitle: "Tu l'as trouvé ! 🎉",
    wordleLostTitle: 'Plus de vies',
    correctWordTpl: 'Mot correct : {word}',
    modeLingoLabel: 'Lingo',
    modeLingoDesc: 'Devine le mot entier — les lettres correctes restent en place',
    lingoHintLabel: 'Indice (sens)',
    lingoPotLabel: 'Cagnotte',
    lingoGuessesLeftTpl: 'Il te reste {n} essais',
    lingoInputPlaceholder: 'Tape un mot de {n} lettres…',
    lingoSubmitBtn: 'Deviner',
    lingoWonTitle: 'Tu l\'as trouvé ! 🎉',
    lingoLostTitle: 'Cagnotte épuisée',
    lingoInvalidLengthTpl: 'Ton mot doit faire {n} lettres.',
    lingoBonusLabel: 'Mot bonus — récompense doublée !',
    lingoTimeLeftTpl: '{s} s',
    lingoFinalBadgeTpl: 'FINALE • {n} lettres',
    lingoFinalPotLabel: 'Cagnotte finale',
    lingoFinalChoiceTitle: 'Tenter le tout ou tout garder ?',
    lingoFinalChoicePromptTpl: 'Tu as {n} points dans la cagnotte finale. Tente le mot du gros lot (7 lettres) : gagne plus si tu trouves, perds TOUT si tu échoues.',
    lingoFinalRiskBtn: 'Tenter le gros lot',
    lingoFinalBankBtn: 'Garder les points',
    lingoTimeoutRowLabel: 'Temps écoulé',
    lingoGrandPrizeWonTitle: 'TU AS GAGNÉ LE GROS LOT ! 🏆',
    lingoGrandPrizeLostTitle: 'Temps écoulé, le gros lot t\'a échappé 😢',
    exampleHintLabel: "Phrase d'exemple :",
    modeFillBlankLabel: 'Texte à trous',
    modeFillBlankDesc: 'Complète le mot manquant dans la phrase',
    modeTrueFalseLabel: 'Vrai ou Faux',
    modeTrueFalseDesc: "Décide rapidement si l'association mot-sens est correcte",
    modeChainLabel: 'Chaîne de mots',
    modeChainDesc: 'Écris un mot commençant par la dernière lettre du précédent',
    modeCrosswordLabel: 'Mots Croisés',
    modeCrosswordDesc: 'Résous la grille à l’aide des indices',
    fillBlankPromptLabel: 'Complète le trou',
    chainPromptLabel: 'Écris le mot qui correspond à ce sens',
    chainPrevWordTpl: 'Mot précédent : {word} (dernière lettre : {letter})',
    trueFalsePromptLabel: 'Cette association est-elle correcte ?',
    trueLabel: 'Vrai',
    falseLabel: 'Faux',
    correctMeaningTpl: 'Réponse correcte : {meaning}',
    fbVariantTitle: 'Comment veux-tu jouer ?',
    fbChoiceLabel: 'Choix multiple',
    fbChoiceDesc: 'Choisis le mot qui complète la phrase',
    fbTypingLabel: 'Saisie (très difficile)',
    fbTypingDesc: 'Écris le mot manquant au clavier',
    fbMeaningHintTpl: 'Indice : {meaning}',
    challengeModeHint: 'Tu joues cette partie pour un défi.',
    challengeSubmittedMsg: 'Ton score a été envoyé au défi !',
    challengeSubmitError: "Impossible d'envoyer le score — réessaie depuis la page Amis.",
    backToChallengesBtn: 'Retour aux défis',
  },
  es: {
    pageTitle: 'Juego de palabras',
    pageSubtitle: 'Elige un modo de juego y gana XP mientras aprendes palabras.',
    chooseModeTitle: '¿Cómo quieres jugar?',
    modeMultipleLabel: 'Opción múltiple',
    modeMultipleDesc: 'Elige el significado correcto entre 4 opciones',
    modeWordleLabel: 'Ahorcado',
    modeWordleDesc: 'Adivina la palabra letra por letra a partir de su significado',
    modeTypingLabel: 'Escritura',
    modeTypingDesc: 'Escribe la palabra a partir de su significado',
    typingPromptLabel: 'Escribe la palabra que corresponde a este significado',
    typingInputPlaceholder: 'Escribe la palabra…',
    typingCheckBtn: 'Comprobar',
    typingSkipBtn: 'Saltar',
    modeListeningLabel: 'Escucha',
    modeListeningDesc: 'Escucha la palabra y escribe lo que oyes',
    listeningPromptLabel: 'Escribe la palabra que escuchas',
    listeningPlayBtn: 'Reproducir',
    modeSprintLabel: 'Sprint',
    modeSprintDesc: 'Escribe tantas palabras como puedas antes de que se acabe el tiempo',
    sprintTimeLeftTpl: 'Tiempo restante: {s}s',
    sprintTimeUpTitle: '¡Se acabó el tiempo!',
    modeMatchingLabel: 'Emparejar',
    modeMatchingDesc: 'Empareja cada palabra con su significado',
    matchingPromptLabel: 'Empareja las palabras con sus significados',
    modeSentenceLabel: 'Construcción de frases',
    modeSentenceDesc: 'Ordena las palabras mezcladas para formar la frase correcta',
    sentencePromptLabel: 'Coloca las palabras en el orden correcto',
    sentenceEmptyHint: 'Elige las palabras de abajo',
    sentenceResetBtn: 'Reiniciar',
    modeGrammarLabel: 'Práctica de gramática',
    modeGrammarDesc: 'Practica escribiendo frases de traducción de todos los temas de gramática',
    grammarPromptLabel: 'Traduce esta frase',
    grammarInputPlaceholder: 'Escribe tu frase aquí…',
    grammarHintsLabel: 'Palabras de ayuda',
    grammarCorrectSentenceTpl: 'Frase correcta: {sentence}',
    chooseDirectionTitle: '¿En qué dirección quieres practicar?',
    dirWordToMeaningLabel: 'Palabra → Significado',
    dirWordToMeaningDesc: 'Ve la palabra, elige el significado correcto',
    dirMeaningToWordLabel: 'Significado → Palabra',
    dirMeaningToWordDesc: 'Ve el significado, elige la palabra correcta (más difícil, más XP)',
    dirDefinitionToWordLabel: 'Definición → Palabra',
    dirDefinitionToWordDesc: 'Ve la definición, elige la palabra correcta (más difícil, más XP)',
    choosePoolTitle: '¿Con qué grupo de palabras quieres jugar?',
    poolOwnLabel: 'Mis palabras',
    poolOwnDesc: 'Practica con las palabras que estás aprendiendo',
    poolGeneralLabel: 'Grupo general',
    poolGeneralDesc: 'Preguntas aleatorias de un gran grupo de palabras',
    backBtn: 'Atrás',
    exitConfirmMsg: '¿Seguro que quieres salir del juego? Podrías perder tu progreso.',
    startBtn: 'Iniciar juego',
    loadingLabel: 'Cargando…',
    genericError: 'Algo salió mal, inténtalo de nuevo.',
    ownEmptyError: 'Aún no has añadido palabras. Añade algunas primero.',
    generalEmptyError: 'No hay palabras disponibles en el grupo general para este par de idiomas.',
    questionPrompt: '¿Qué significa esta palabra?',
    questionPromptReverse: '¿Qué palabra corresponde a este significado?',
    questionPromptDefinition: '¿Qué palabra corresponde a esta definición?',
    questionCounterTpl: 'Pregunta {n}',
    scoreLabel: 'Puntuación',
    xpLabel: 'XP',
    levelUpTpl: '🎉 ¡Nivel {n}!',
    finishBtn: 'Terminar',
    correctLabel: '¡Correcto!',
    wrongLabel: 'Incorrecto',
    doneTitle: '¡Sesión completada!',
    doneScoreTpl: '{correct}/{total} correctas',
    doneXpTpl: 'Ganaste +{xp} XP',
    playAgainBtn: 'Jugar de nuevo',
    backToDashboardBtn: 'Volver al panel',
    hangmanHintLabel: 'Pista (significado)',
    livesLabel: 'Vidas',
    guessedLabel: 'Letras probadas',
    wordleWonTitle: '¡La adivinaste! 🎉',
    wordleLostTitle: 'Sin vidas',
    correctWordTpl: 'Palabra correcta: {word}',
    modeLingoLabel: 'Lingo',
    modeLingoDesc: 'Adivina la palabra completa — las letras correctas se quedan fijas',
    lingoHintLabel: 'Pista (significado)',
    lingoPotLabel: 'Bote',
    lingoGuessesLeftTpl: 'Te quedan {n} intentos',
    lingoInputPlaceholder: 'Escribe una palabra de {n} letras…',
    lingoSubmitBtn: 'Adivinar',
    lingoWonTitle: '¡La adivinaste! 🎉',
    lingoLostTitle: 'Bote agotado',
    lingoInvalidLengthTpl: 'Tu palabra debe tener {n} letras.',
    lingoBonusLabel: 'Palabra bonus — ¡recompensa doble!',
    lingoTimeLeftTpl: '{s} s',
    lingoFinalBadgeTpl: 'FINAL • {n} letras',
    lingoFinalPotLabel: 'Bote final',
    lingoFinalChoiceTitle: '¿Arriesgar o asegurar?',
    lingoFinalChoicePromptTpl: 'Tienes {n} puntos en el bote final. Ve por la palabra del gran premio (7 letras): ganas más si aciertas, pierdes TODO si fallas.',
    lingoFinalRiskBtn: 'Ir por el gran premio',
    lingoFinalBankBtn: 'Asegurar los puntos',
    lingoTimeoutRowLabel: 'Se acabó el tiempo',
    lingoGrandPrizeWonTitle: '¡GANASTE EL GRAN PREMIO! 🏆',
    lingoGrandPrizeLostTitle: 'Se acabó el tiempo, se escapó el gran premio 😢',
    exampleHintLabel: 'Frase de ejemplo:',
    modeFillBlankLabel: 'Rellenar el Hueco',
    modeFillBlankDesc: 'Completa la palabra que falta en la frase',
    modeTrueFalseLabel: 'Verdadero o Falso',
    modeTrueFalseDesc: 'Decide rápido si la relación palabra-significado es correcta',
    modeChainLabel: 'Cadena de Palabras',
    modeChainDesc: 'Escribe una palabra que empiece con la última letra de la anterior',
    modeCrosswordLabel: 'Crucigrama',
    modeCrosswordDesc: 'Resuelve el crucigrama usando las pistas',
    fillBlankPromptLabel: 'Completa el hueco',
    chainPromptLabel: 'Escribe la palabra que corresponde a este significado',
    chainPrevWordTpl: 'Palabra anterior: {word} (última letra: {letter})',
    trueFalsePromptLabel: '¿Es correcta esta relación?',
    trueLabel: 'Verdadero',
    falseLabel: 'Falso',
    correctMeaningTpl: 'Respuesta correcta: {meaning}',
    fbVariantTitle: '¿Cómo quieres jugar?',
    fbChoiceLabel: 'Opción múltiple',
    fbChoiceDesc: 'Elige la palabra que encaja en el hueco',
    fbTypingLabel: 'Escribir (muy difícil)',
    fbTypingDesc: 'Escribe la palabra que falta con el teclado',
    fbMeaningHintTpl: 'Pista: {meaning}',
    challengeModeHint: 'Estás jugando esta partida para un desafío.',
    challengeSubmittedMsg: '¡Tu puntuación fue enviada al desafío!',
    challengeSubmitError: 'No se pudo enviar la puntuación — puedes reintentar desde la página de Amigos.',
    backToChallengesBtn: 'Volver a los desafíos',
  },
  it: {
    pageTitle: 'Gioco di parole',
    pageSubtitle: 'Scegli una modalità di gioco e guadagna XP imparando parole.',
    chooseModeTitle: 'Come vuoi giocare?',
    modeMultipleLabel: 'Scelta multipla',
    modeMultipleDesc: 'Scegli il significato corretto tra 4 opzioni',
    modeWordleLabel: 'Impiccato',
    modeWordleDesc: 'Indovina la parola lettera per lettera a partire dal suo significato',
    modeTypingLabel: 'Digitazione',
    modeTypingDesc: 'Scrivi la parola a partire dal suo significato',
    typingPromptLabel: 'Scrivi la parola che corrisponde a questo significato',
    typingInputPlaceholder: 'Scrivi la parola…',
    typingCheckBtn: 'Verifica',
    typingSkipBtn: 'Salta',
    modeListeningLabel: 'Ascolto',
    modeListeningDesc: "Ascolta la parola e scrivi quello che senti",
    listeningPromptLabel: 'Scrivi la parola che senti',
    listeningPlayBtn: 'Riproduci',
    modeSprintLabel: 'Sprint',
    modeSprintDesc: 'Scrivi il maggior numero possibile di parole prima che scada il tempo',
    sprintTimeLeftTpl: 'Tempo rimanente: {s}s',
    sprintTimeUpTitle: 'Tempo scaduto!',
    modeMatchingLabel: 'Abbinamento',
    modeMatchingDesc: 'Abbina ogni parola al suo significato',
    matchingPromptLabel: 'Abbina le parole ai loro significati',
    modeSentenceLabel: 'Costruzione di frasi',
    modeSentenceDesc: 'Riordina le parole mescolate nella frase corretta',
    sentencePromptLabel: 'Metti le parole nell\'ordine giusto',
    sentenceEmptyHint: 'Scegli le parole qui sotto',
    sentenceResetBtn: 'Reimposta',
    modeGrammarLabel: 'Pratica di grammatica',
    modeGrammarDesc: 'Pratica scrivendo frasi di traduzione da tutti gli argomenti di grammatica',
    grammarPromptLabel: 'Traduci questa frase',
    grammarInputPlaceholder: 'Scrivi la tua frase qui…',
    grammarHintsLabel: 'Parole di aiuto',
    grammarCorrectSentenceTpl: 'Frase corretta: {sentence}',
    chooseDirectionTitle: 'In quale direzione vuoi esercitarti?',
    dirWordToMeaningLabel: 'Parola → Significato',
    dirWordToMeaningDesc: 'Vedi la parola, scegli il significato corretto',
    dirMeaningToWordLabel: 'Significato → Parola',
    dirMeaningToWordDesc: 'Vedi il significato, scegli la parola corretta (più difficile, più XP)',
    dirDefinitionToWordLabel: 'Definizione → Parola',
    dirDefinitionToWordDesc: 'Vedi la definizione, scegli la parola corretta (più difficile, più XP)',
    choosePoolTitle: 'Con quale pool di parole vuoi giocare?',
    poolOwnLabel: 'Le mie parole',
    poolOwnDesc: 'Esercitati con le parole che stai imparando',
    poolGeneralLabel: 'Pool generale',
    poolGeneralDesc: 'Domande casuali da un ampio pool di parole',
    backBtn: 'Indietro',
    exitConfirmMsg: 'Sei sicuro di voler uscire dal gioco? I tuoi progressi potrebbero andare persi.',
    startBtn: 'Inizia il gioco',
    loadingLabel: 'Caricamento…',
    genericError: 'Qualcosa è andato storto, riprova.',
    ownEmptyError: 'Non hai ancora aggiunto parole. Aggiungi prima qualche parola.',
    generalEmptyError: 'Nessuna parola disponibile nel pool generale per questa coppia di lingue.',
    questionPrompt: 'Cosa significa questa parola?',
    questionPromptReverse: 'Quale parola corrisponde a questo significato?',
    questionPromptDefinition: 'Quale parola corrisponde a questa definizione?',
    questionCounterTpl: 'Domanda {n}',
    scoreLabel: 'Punteggio',
    xpLabel: 'XP',
    levelUpTpl: '🎉 Livello {n}!',
    finishBtn: 'Termina',
    correctLabel: 'Corretto!',
    wrongLabel: 'Sbagliato',
    doneTitle: 'Sessione completata!',
    doneScoreTpl: '{correct}/{total} corrette',
    doneXpTpl: 'Hai guadagnato +{xp} XP',
    playAgainBtn: 'Gioca ancora',
    backToDashboardBtn: 'Torna alla dashboard',
    hangmanHintLabel: 'Indizio (significato)',
    livesLabel: 'Vite',
    guessedLabel: 'Lettere provate',
    wordleWonTitle: "L'hai indovinata! 🎉",
    wordleLostTitle: 'Vite finite',
    correctWordTpl: 'Parola corretta: {word}',
    modeLingoLabel: 'Lingo',
    modeLingoDesc: 'Indovina la parola intera — le lettere corrette restano fisse',
    lingoHintLabel: 'Indizio (significato)',
    lingoPotLabel: 'Montepremi',
    lingoGuessesLeftTpl: 'Ti restano {n} tentativi',
    lingoInputPlaceholder: 'Scrivi una parola di {n} lettere…',
    lingoSubmitBtn: 'Indovina',
    lingoWonTitle: 'L\'hai indovinata! 🎉',
    lingoLostTitle: 'Montepremi esaurito',
    lingoInvalidLengthTpl: 'La tua parola deve avere {n} lettere.',
    lingoBonusLabel: 'Parola bonus — ricompensa doppia!',
    lingoTimeLeftTpl: '{s} s',
    lingoFinalBadgeTpl: 'FINALE • {n} lettere',
    lingoFinalPotLabel: 'Montepremi finale',
    lingoFinalChoiceTitle: 'Rischiare o incassare?',
    lingoFinalChoicePromptTpl: 'Hai {n} punti nel montepremi finale. Tenta la parola del gran premio (7 lettere): vinci di più se indovini, perdi TUTTO se sbagli.',
    lingoFinalRiskBtn: 'Tenta il gran premio',
    lingoFinalBankBtn: 'Incassa i punti',
    lingoTimeoutRowLabel: 'Tempo scaduto',
    lingoGrandPrizeWonTitle: 'HAI VINTO IL GRAN PREMIO! 🏆',
    lingoGrandPrizeLostTitle: 'Tempo scaduto, il gran premio è sfumato 😢',
    exampleHintLabel: 'Frase di esempio:',
    modeFillBlankLabel: 'Completa la Frase',
    modeFillBlankDesc: 'Completa la parola mancante nella frase',
    modeTrueFalseLabel: 'Vero o Falso',
    modeTrueFalseDesc: 'Decidi rapidamente se la corrispondenza parola-significato è corretta',
    modeChainLabel: 'Catena di Parole',
    modeChainDesc: "Scrivi una parola che inizia con l'ultima lettera della precedente",
    modeCrosswordLabel: 'Cruciverba',
    modeCrosswordDesc: 'Risolvi il cruciverba usando gli indizi',
    fillBlankPromptLabel: 'Completa lo spazio',
    chainPromptLabel: 'Scrivi la parola che corrisponde a questo significato',
    chainPrevWordTpl: 'Parola precedente: {word} (ultima lettera: {letter})',
    trueFalsePromptLabel: 'Questa corrispondenza è corretta?',
    trueLabel: 'Vero',
    falseLabel: 'Falso',
    correctMeaningTpl: 'Risposta corretta: {meaning}',
    fbVariantTitle: 'Come vuoi giocare?',
    fbChoiceLabel: 'Scelta multipla',
    fbChoiceDesc: 'Scegli la parola che completa la frase',
    fbTypingLabel: 'Digitando (molto difficile)',
    fbTypingDesc: 'Scrivi la parola mancante con la tastiera',
    fbMeaningHintTpl: 'Suggerimento: {meaning}',
    challengeModeHint: 'Stai giocando questa partita per una sfida.',
    challengeSubmittedMsg: 'Il tuo punteggio è stato inviato alla sfida!',
    challengeSubmitError: 'Impossibile inviare il punteggio — riprova dalla pagina Amici.',
    backToChallengesBtn: 'Torna alle sfide',
  },
  ja: {
    pageTitle: '単語ゲーム',
    pageSubtitle: 'ゲームモードを選んで、単語を学びながらXPを獲得しよう。',
    chooseModeTitle: 'どうやって遊びますか?',
    modeMultipleLabel: '四択',
    modeMultipleDesc: '4つの選択肢から正しい意味を選ぶ',
    modeWordleLabel: 'ハングマン',
    modeWordleDesc: '意味をヒントに一文字ずつ単語を当てる',
    modeTypingLabel: 'タイピング',
    modeTypingDesc: '意味を見て単語を入力する',
    typingPromptLabel: 'この意味に合う単語を入力してください',
    typingInputPlaceholder: '単語を入力…',
    typingCheckBtn: '確認',
    typingSkipBtn: 'スキップ',
    modeListeningLabel: 'リスニング',
    modeListeningDesc: '単語を聞いて、聞こえたとおりに入力する',
    listeningPromptLabel: '聞こえた単語を入力してください',
    listeningPlayBtn: '再生',
    modeSprintLabel: 'スプリント',
    modeSprintDesc: '時間切れになる前にできるだけ多くの単語を入力しよう',
    sprintTimeLeftTpl: '残り時間: {s}秒',
    sprintTimeUpTitle: '時間切れです!',
    modeMatchingLabel: 'マッチング',
    modeMatchingDesc: '単語とその意味を結びつける',
    matchingPromptLabel: '単語をその意味と結びつけてください',
    modeSentenceLabel: '文章組み立て',
    modeSentenceDesc: 'バラバラになった単語を正しい順番に並べよう',
    sentencePromptLabel: '単語を正しい順番に並べてください',
    sentenceEmptyHint: '下から単語を選んでください',
    sentenceResetBtn: 'リセット',
    modeGrammarLabel: '文法練習',
    modeGrammarDesc: 'すべての文法トピックから翻訳文を作って練習しよう',
    grammarPromptLabel: 'この文を訳してください',
    grammarInputPlaceholder: 'ここに文を入力…',
    grammarHintsLabel: 'ヒントの単語',
    grammarCorrectSentenceTpl: '正解の文: {sentence}',
    chooseDirectionTitle: 'どの方向で練習しますか?',
    dirWordToMeaningLabel: '単語 → 意味',
    dirWordToMeaningDesc: '単語を見て正しい意味を選ぶ',
    dirMeaningToWordLabel: '意味 → 単語',
    dirMeaningToWordDesc: '意味を見て正しい単語を選ぶ(難しい、獲得XPアップ)',
    dirDefinitionToWordLabel: '定義 → 単語',
    dirDefinitionToWordDesc: '定義を見て正しい単語を選ぶ(最も難しい、獲得XP最大)',
    choosePoolTitle: 'どの単語プールで遊びますか?',
    poolOwnLabel: '自分の単語',
    poolOwnDesc: '学習中の単語で練習する',
    poolGeneralLabel: '一般プール',
    poolGeneralDesc: '大きな単語プールからランダムに出題',
    backBtn: '戻る',
    exitConfirmMsg: '本当にゲームを終了しますか？進捗が失われる可能性があります。',
    startBtn: 'ゲーム開始',
    loadingLabel: '読み込み中…',
    genericError: '問題が発生しました。もう一度お試しください。',
    ownEmptyError: 'まだ単語を追加していません。まず単語をいくつか追加してください。',
    generalEmptyError: 'この言語ペアの一般プールに単語がありません。',
    questionPrompt: 'この単語の意味は?',
    questionPromptReverse: 'この意味に合う単語はどれ?',
    questionPromptDefinition: 'この定義に合う単語はどれ?',
    questionCounterTpl: '問題 {n}',
    scoreLabel: 'スコア',
    xpLabel: 'XP',
    levelUpTpl: '🎉 レベル{n}!',
    finishBtn: '終了',
    correctLabel: '正解!',
    wrongLabel: '不正解',
    doneTitle: 'セッション完了!',
    doneScoreTpl: '{correct}/{total} 正解',
    doneXpTpl: '+{xp} XP 獲得しました',
    playAgainBtn: 'もう一度プレイ',
    backToDashboardBtn: 'ダッシュボードに戻る',
    hangmanHintLabel: 'ヒント(意味)',
    livesLabel: 'ライフ',
    guessedLabel: '入力した文字',
    wordleWonTitle: '正解です! 🎉',
    wordleLostTitle: 'ライフがなくなりました',
    correctWordTpl: '正解の単語: {word}',
    modeLingoLabel: 'Lingo',
    modeLingoDesc: '単語全体を当てよう — 正解した文字はそのまま固定される',
    lingoHintLabel: 'ヒント(意味)',
    lingoPotLabel: '賞金',
    lingoGuessesLeftTpl: '残り{n}回',
    lingoInputPlaceholder: '{n}文字の単語を入力…',
    lingoSubmitBtn: '回答する',
    lingoWonTitle: '正解です! 🎉',
    lingoLostTitle: '賞金がなくなりました',
    lingoInvalidLengthTpl: '単語は{n}文字である必要があります。',
    lingoBonusLabel: 'ボーナスワード — 報酬2倍!',
    lingoTimeLeftTpl: '残り{s}秒',
    lingoFinalBadgeTpl: 'ファイナル • {n}文字',
    lingoFinalPotLabel: 'ファイナル賞金',
    lingoFinalChoiceTitle: 'リスクを取る?それとも確保する?',
    lingoFinalChoicePromptTpl: 'ファイナル賞金は{n}ポイントです。大賞(7文字の単語)に挑戦すれば当たれば追加報酬、外れれば全て失います。',
    lingoFinalRiskBtn: '大賞に挑戦する',
    lingoFinalBankBtn: 'ポイントを確保する',
    lingoTimeoutRowLabel: '時間切れ',
    lingoGrandPrizeWonTitle: '大賞を獲得しました! 🏆',
    lingoGrandPrizeLostTitle: '時間切れ、大賞を逃しました 😢',
    exampleHintLabel: '例文:',
    modeFillBlankLabel: '穴埋め問題',
    modeFillBlankDesc: '文中の空欄に正しい単語を入力しよう',
    modeTrueFalseLabel: '正誤問題',
    modeTrueFalseDesc: '単語と意味の組み合わせが正しいか素早く判断しよう',
    modeChainLabel: '単語しりとり',
    modeChainDesc: '前の単語の最後の文字で始まる単語を入力しよう',
    modeCrosswordLabel: 'クロスワード',
    modeCrosswordDesc: 'ヒントを見てクロスワードを完成させよう',
    fillBlankPromptLabel: '空欄を埋めてください',
    chainPromptLabel: 'この意味に合う単語を入力してください',
    chainPrevWordTpl: '前の単語: {word}(最後の文字: {letter})',
    trueFalsePromptLabel: 'この組み合わせは正しいですか?',
    trueLabel: '正しい',
    falseLabel: '間違い',
    correctMeaningTpl: '正解: {meaning}',
    fbVariantTitle: 'どうやって遊びますか？',
    fbChoiceLabel: '選択式',
    fbChoiceDesc: '空欄に合う単語を選ぶ',
    fbTypingLabel: '入力（最難）',
    fbTypingDesc: '抜けている単語をキーボードで入力',
    fbMeaningHintTpl: 'ヒント: {meaning}',
    challengeModeHint: 'これはチャレンジのためのプレイです。',
    challengeSubmittedMsg: 'スコアをチャレンジに送信しました!',
    challengeSubmitError: 'スコアを送信できませんでした — フレンドページから再試行できます。',
    backToChallengesBtn: 'チャレンジに戻る',
  },
  pt: {
    pageTitle: 'Jogo de Palavras',
    pageSubtitle: 'Escolhe um modo de jogo e ganha XP enquanto aprendes palavras.',
    chooseModeTitle: 'Como queres jogar?',
    modeMultipleLabel: 'Escolha Múltipla',
    modeMultipleDesc: 'Escolhe o significado certo entre 4 opções',
    modeWordleLabel: 'Forca',
    modeWordleDesc: 'Adivinha a palavra letra a letra a partir do seu significado',
    modeTypingLabel: 'Digitação',
    modeTypingDesc: 'Escreve a palavra a partir do seu significado',
    typingPromptLabel: 'Escreve a palavra que corresponde a este significado',
    typingInputPlaceholder: 'Escreve a palavra…',
    typingCheckBtn: 'Verificar',
    typingSkipBtn: 'Pular',
    modeListeningLabel: 'Audição',
    modeListeningDesc: 'Ouve a palavra e escreve o que ouviste',
    listeningPromptLabel: 'Escreve a palavra que ouviste',
    listeningPlayBtn: 'Reproduzir',
    modeSprintLabel: 'Sprint',
    modeSprintDesc: 'Escreve o máximo de palavras possível antes que o tempo acabe',
    sprintTimeLeftTpl: 'Tempo restante: {s}s',
    sprintTimeUpTitle: 'Tempo esgotado!',
    modeMatchingLabel: 'Correspondência',
    modeMatchingDesc: 'Associa cada palavra ao seu significado',
    matchingPromptLabel: 'Associa as palavras aos seus significados',
    modeSentenceLabel: 'Construção de frases',
    modeSentenceDesc: 'Organize as palavras embaralhadas na frase correta',
    sentencePromptLabel: 'Coloque as palavras na ordem correta',
    sentenceEmptyHint: 'Escolha as palavras abaixo',
    sentenceResetBtn: 'Redefinir',
    modeGrammarLabel: 'Prática de Gramática',
    modeGrammarDesc: 'Pratique escrevendo frases de tradução de todos os tópicos de gramática',
    grammarPromptLabel: 'Traduza esta frase',
    grammarInputPlaceholder: 'Escreva sua frase aqui…',
    grammarHintsLabel: 'Palavras de Ajuda',
    grammarCorrectSentenceTpl: 'Frase correta: {sentence}',
    chooseDirectionTitle: 'Em que direção queres praticar?',
    dirWordToMeaningLabel: 'Palavra → Significado',
    dirWordToMeaningDesc: 'Vê a palavra, escolhe o significado certo',
    dirMeaningToWordLabel: 'Significado → Palavra',
    dirMeaningToWordDesc: 'Vê o significado, escolhe a palavra certa (mais difícil, mais XP)',
    dirDefinitionToWordLabel: 'Definição → Palavra',
    dirDefinitionToWordDesc: 'Vê a definição, escolhe a palavra certa (o mais difícil, o mais XP)',
    choosePoolTitle: 'Com que conjunto de palavras queres jogar?',
    poolOwnLabel: 'As Minhas Palavras',
    poolOwnDesc: 'Pratica com as palavras que estás a aprender',
    poolGeneralLabel: 'Conjunto Geral',
    poolGeneralDesc: 'Perguntas aleatórias de um grande conjunto de palavras',
    backBtn: 'Voltar',
    exitConfirmMsg: 'Tem a certeza de que quer sair do jogo? O teu progresso pode perder-se.',
    startBtn: 'Começar Jogo',
    loadingLabel: 'A carregar…',
    genericError: 'Algo correu mal, tenta novamente.',
    ownEmptyError: 'Ainda não adicionaste nenhuma palavra. Adiciona algumas palavras primeiro.',
    generalEmptyError: 'Não há palavras disponíveis no conjunto geral para este par de idiomas.',
    questionPrompt: 'O que significa esta palavra?',
    questionPromptReverse: 'Que palavra corresponde a este significado?',
    questionPromptDefinition: 'Que palavra corresponde a esta definição?',
    questionCounterTpl: 'Pergunta {n}',
    scoreLabel: 'Pontuação',
    xpLabel: 'XP',
    levelUpTpl: '🎉 Nível {n}!',
    finishBtn: 'Terminar',
    correctLabel: 'Correto!',
    wrongLabel: 'Errado',
    doneTitle: 'Sessão Concluída!',
    doneScoreTpl: '{correct}/{total} corretas',
    doneXpTpl: 'Ganhaste +{xp} XP',
    playAgainBtn: 'Jogar Novamente',
    backToDashboardBtn: 'Voltar ao Painel',
    hangmanHintLabel: 'Dica (significado)',
    livesLabel: 'Vidas',
    guessedLabel: 'Letras tentadas',
    wordleWonTitle: 'Conseguiste! 🎉',
    wordleLostTitle: 'Sem vidas',
    correctWordTpl: 'Palavra correta: {word}',
    modeLingoLabel: 'Lingo',
    modeLingoDesc: 'Adivinha a palavra inteira — as letras certas ficam fixas',
    lingoHintLabel: 'Dica (significado)',
    lingoPotLabel: 'Prémio',
    lingoGuessesLeftTpl: 'Restam-te {n} tentativas',
    lingoInputPlaceholder: 'Escreve uma palavra de {n} letras…',
    lingoSubmitBtn: 'Adivinhar',
    lingoWonTitle: 'Conseguiste! 🎉',
    lingoLostTitle: 'Prémio esgotado',
    lingoInvalidLengthTpl: 'A tua palavra deve ter {n} letras.',
    lingoBonusLabel: 'Palavra Bónus — recompensa em dobro!',
    lingoTimeLeftTpl: '{s} s',
    lingoFinalBadgeTpl: 'FINAL • {n} letras',
    lingoFinalPotLabel: 'Prémio final',
    lingoFinalChoiceTitle: 'Arriscar ou guardar?',
    lingoFinalChoicePromptTpl: 'Tens {n} pontos no prémio final. Tenta a palavra do grande prémio (7 letras): ganhas mais se acertares, perdes TUDO se falhares.',
    lingoFinalRiskBtn: 'Tentar o grande prémio',
    lingoFinalBankBtn: 'Guardar os pontos',
    lingoTimeoutRowLabel: 'Tempo esgotado',
    lingoGrandPrizeWonTitle: 'GANHASTE O GRANDE PRÉMIO! 🏆',
    lingoGrandPrizeLostTitle: 'Tempo esgotado, o grande prémio escapou 😢',
    exampleHintLabel: 'Frase de exemplo:',
    modeFillBlankLabel: 'Preencher a Lacuna',
    modeFillBlankDesc: 'Preenche a palavra em falta na frase',
    modeTrueFalseLabel: 'Verdadeiro ou Falso',
    modeTrueFalseDesc: 'Decide rapidamente se a relação palavra-significado está correta',
    modeChainLabel: 'Cadeia de Palavras',
    modeChainDesc: 'Escreve uma palavra que comece com a última letra da anterior',
    modeCrosswordLabel: 'Palavras Cruzadas',
    modeCrosswordDesc: 'Resolve as palavras cruzadas usando as dicas',
    fillBlankPromptLabel: 'Preenche a lacuna',
    chainPromptLabel: 'Escreve a palavra que corresponde a este significado',
    chainPrevWordTpl: 'Palavra anterior: {word} (última letra: {letter})',
    trueFalsePromptLabel: 'Esta relação está correta?',
    trueLabel: 'Verdadeiro',
    falseLabel: 'Falso',
    correctMeaningTpl: 'Resposta correta: {meaning}',
    fbVariantTitle: 'Como você quer jogar?',
    fbChoiceLabel: 'Múltipla escolha',
    fbChoiceDesc: 'Escolhe a palavra que completa a lacuna',
    fbTypingLabel: 'Digitando (muito difícil)',
    fbTypingDesc: 'Digita a palavra que falta no teclado',
    fbMeaningHintTpl: 'Dica: {meaning}',
    challengeModeHint: 'Estás a jogar este jogo para um desafio.',
    challengeSubmittedMsg: 'A tua pontuação foi enviada para o desafio!',
    challengeSubmitError: 'Não foi possível enviar a tua pontuação — podes tentar novamente na página Amigos.',
    backToChallengesBtn: 'Voltar aos Desafios',
  },
};

const KEYBOARD_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
// KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026): "burada arapça harfler olması
// gerekiyor klavye seçeneği eksik" — bkz. mobile/game.tsx'teki aynı not.
// Gerçek telefon Arapça klavyesiyle birebir aynı dizilim — bkz.
// mobile/src/constants/keyboards.ts'teki kök neden notu (3 Ekim 2026).
const ARABIC_KEYBOARD_ROWS = ['ضصثقفغعهخحج', 'شسيبلاتنمكط', 'ذءؤرئةوزظد'];

// Eşleştirme (matching) modunda kart sırasını karıştırmak için basit
// Fisher-Yates — orijinal diziyi bozmadan yeni bir dizi döndürür.
// KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026 — Arapça öğrenen kullanıcıdan):
// "buradaki kelimeleri hareketsiz yazdığında kabul etmiyor ama kabul etmesi
// lazım ya da üstte harekelerle yazın demesi lazım" — Arapça klavyelerde
// harekeler (tashkeel/i'rab) çoğunlukla hiç yazılmaz, ama doğru cevaplar DB'de
// harekeli tutuluyor. Karşılaştırma öncesi SADECE Arapça harekeler siliniyor
// (diğer dillerdeki aksan farkları — örn. Fransızca "café" vs "cafe" — hâlâ
// yanlış sayılmaya devam ediyor, kapsam bilerek dar tutuldu).
const ARABIC_DIACRITICS_RE = /[\u064B-\u065F\u0670\u06D6-\u06ED\u08D4-\u08E1\u08E3-\u08FF]/g;
// KULLANICI GERİ BİLDİRİMİ (3 Ekim 2026 — eşin ekran görüntüsü, "devlet"
// kelimesi): "arapça klavyede yuvarlak t (ة, taa marbuta) yok, onu
// kullanamadığım için normal t (ت) yazdım ama doğru kabul etmedi" — bazı
// mobil Arapça klavye düzenlerinde ة tuşu gizli/erişimi zor olduğundan (uzun
// basma gerektirebiliyor) veya kullanıcı alışkanlıkla ت yazdığından, DB'deki
// doğru cevap ة ile bitiyorsa kullanıcının ت ile yazdığı doğru cevap yanlış
// sayılıyordu. Bu çok yaygın bir klavye/yazım karışıklığı olduğundan
// karşılaştırma öncesi ikisi TEK bir harfe indirgeniyor (sadece
// typed/correct karşılaştırmasında — DB'deki/ekrandaki asıl yazım
// değişmiyor, kullanıcı hâlâ doğru haliyle ة görür).
const ARABIC_TEH_VARIANTS_RE = /[ةت]/g;
function LingoTilesIcon({ className }: { className?: string }) {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="1.5" y="9" width="4.5" height="6" rx="1.2" fill="currentColor" stroke="none" />
      <rect x="7" y="9" width="4.5" height="6" rx="1.2" />
      <rect x="12.5" y="9" width="4.5" height="6" rx="1.2" fill="currentColor" stroke="none" />
      <rect x="18" y="9" width="4.5" height="6" rx="1.2" />
    </svg>
  );
}

function normalizeTypedAnswer(s: string): string {
  return s
    .trim()
    .toLocaleLowerCase()
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(ARABIC_TEH_VARIANTS_RE, 'ت');
}

// KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026): "kelimeyi okumuyor ki bu" —
// SpeechSynthesisUtterance.lang hiç ayarlanmıyordu, tarayıcı varsayılan
// sesini (genelde TR/EN) kullanıyordu ve bu Arapça metni okuyamıyordu.
// Artık öğrenilen dile göre BCP-47 kodu geçiliyor. Desteklenen öğrenme
// dilleri (supabase/seeds/001_languages.sql) ile birebir.
const SPEECH_LANG_MAP: Record<string, string> = {
  en: 'en-US',
  tr: 'tr-TR',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES',
  it: 'it-IT',
  ja: 'ja-JP',
  ar: 'ar-SA',
  ru: 'ru-RU',
  pt: 'pt-PT',
  nl: 'nl-NL',
  ko: 'ko-KR',
  zh: 'zh-CN',
};

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Boşluk Doldurma (fill_blank) -- örnek cümledeki hedef kelimeyi boşluğa
// çevirir (büyük/küçük harf duyarsız, tam kelime sınırıyla). Eşleşme
// bulunamazsa (ör. çekimli/farklı biçim) cümle olduğu gibi döner. Mobile
// (mobile/src/app/(app)/game.tsx) ile birebir aynı mantık.
function buildClozeText(example: string, word: string): string {
  if (!example || !word) return example;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`\\b${escaped}\\b`, 'i');
  if (re.test(example)) return example.replace(re, '_____');
  // \b sadece ASCII "kelime" karakterleriyle çalışır; Arapça/Japonca/Kiril
  // gibi yazılarda düz (büyük/küçük harf duyarsız) alt dize aranır.
  const plain = new RegExp(escaped, 'i');
  return plain.test(example) ? example.replace(plain, '_____') : example;
}

const MATCHING_BATCH_SIZE = 4;

type MatchingItem = {
  uid: string;
  word: string;
  meaning: string;
  word_id?: string;
  general_word_id?: string;
};

type Stage = 'mode' | 'direction' | 'fillvariant' | 'setup' | 'loading' | 'playing' | 'error' | 'done';

// Telaffuz kartı etiketi (Aralık 2026) -- 13 dillik gameStrings'e dokunmadan tek yerde tutulur
// (mobile/src/app/(app)/game.tsx'teki TELAFFUZ_LABEL ile AYNI).
const TELAFFUZ_LABEL: Record<string, string> = {
  tr: "Haydi Konuşalım", en: "Let's Talk", es: "Hablemos", fr: "Parlons !", de: "Lass uns sprechen", it: "Parliamo!", pt: "Vamos falar", nl: "Laten we praten", ru: "Давай поговорим", ja: "話してみよう", ko: "같이 말해요", zh: "开口说", ar: "هيا نتحدث",
};

// "Müzikle Öğren" (Lexis Clip, Aralık 2026) kart etiketi -- mobile/src/app/(app)/game.tsx'teki CLIP_LABEL ile AYNI.
const CLIP_LABEL: Record<string, string> = {
  tr: "Müzikle Öğren", en: "Learn with Music", es: "Aprende con música", fr: "Apprendre en musique", de: "Mit Musik lernen", it: "Impara con la musica", pt: "Aprenda com música", nl: "Leer met muziek", ru: "Учись с музыкой", ja: "音楽で学ぶ", ko: "음악으로 배우기", zh: "用音乐学习", ar: "تعلّم بالموسيقى",
};


// Mod seçim ekranı kategori başlıkları ve açıklamasız kalan kartların kısa açıklamaları (15 Aralık 2026) --
// 13 dillik STRINGS'e dokunmadan tek yerde tutulur.
const MODE_SECTION_TITLE: Record<'core' | 'puzzle' | 'sentence' | 'speed' | 'audio', Record<string, string>> = {
  core: { tr: 'Temel Oyunlar', en: 'Core games', de: 'Klassiker', fr: 'Les classiques', es: 'Clásicos', it: 'Classici', pt: 'Clássicos', nl: 'Klassiekers', ru: 'Классика', ar: 'الألعاب الأساسية', ja: '定番ゲーム', zh: '经典玩法', ko: '기본 게임' },
  puzzle: { tr: 'Kelime Bulmacaları', en: 'Word puzzles', de: 'Worträtsel', fr: 'Jeux de mots', es: 'Rompecabezas de palabras', it: 'Enigmi di parole', pt: 'Quebra-cabeças de palavras', nl: 'Woordpuzzels', ru: 'Словесные головоломки', ar: 'ألغاز الكلمات', ja: 'ワードパズル', zh: '单词谜题', ko: '단어 퍼즐' },
  sentence: { tr: 'Cümle ve Anlam', en: 'Sentences & meaning', de: 'Sätze & Bedeutung', fr: 'Phrases et sens', es: 'Frases y significado', it: 'Frasi e significato', pt: 'Frases e significado', nl: 'Zinnen & betekenis', ru: 'Предложения и смысл', ar: 'الجمل والمعنى', ja: '文と意味', zh: '句子与词义', ko: '문장과 의미' },
  speed: { tr: 'Hız ve Rekabet', en: 'Speed & competition', de: 'Tempo & Wettkampf', fr: 'Vitesse et compétition', es: 'Velocidad y competición', it: 'Velocità e sfida', pt: 'Velocidade e competição', nl: 'Snelheid & competitie', ru: 'Скорость и соревнование', ar: 'السرعة والمنافسة', ja: 'スピードと対戦', zh: '速度与竞技', ko: '속도와 경쟁' },
  audio: { tr: 'Ses ve Konuşma', en: 'Listening & speaking', de: 'Hören & Sprechen', fr: 'Écoute et oral', es: 'Escucha y habla', it: 'Ascolto e parlato', pt: 'Ouvir e falar', nl: 'Luisteren & spreken', ru: 'Слушание и речь', ar: 'الاستماع والتحدث', ja: '聞く・話す', zh: '听与说', ko: '듣기와 말하기' },
};

const MODE_DESC: Record<'telaffuz' | 'harf' | 'clip', Record<string, string>> = {
  telaffuz: { tr: 'Dinle, tekrar et, telaffuzunu geliştir', en: 'Listen, repeat and sharpen your pronunciation', de: 'Hören, nachsprechen, Aussprache verbessern', fr: 'Écoute, répète, perfectionne ta prononciation', es: 'Escucha, repite y mejora tu pronunciación', it: 'Ascolta, ripeti e migliora la pronuncia', pt: 'Ouve, repete e melhora a pronúncia', nl: 'Luister, herhaal en verbeter je uitspraak', ru: 'Слушай, повторяй, улучшай произношение', ar: 'استمع وكرّر وحسّن نطقك', ja: '聞いて、繰り返して、発音を磨こう', zh: '听、跟读，提升发音', ko: '듣고 따라 말하며 발음을 다듬어요' },
  harf: { tr: "A'dan Z'ye çemberdeki harflerle kelimeleri bul", en: 'Find words for every letter on the A–Z wheel', de: 'Finde Wörter zu jedem Buchstaben des A–Z-Rads', fr: 'Trouve un mot pour chaque lettre de la roue A–Z', es: 'Encuentra palabras para cada letra de la rueda A–Z', it: 'Trova le parole per ogni lettera della ruota A–Z', pt: 'Encontra palavras para cada letra da roda A–Z', nl: 'Vind woorden voor elke letter van het A–Z-wiel', ru: 'Найди слова на каждую букву круга A–Z', ar: 'اعثر على كلمة لكل حرف في دائرة الحروف', ja: 'A〜Zの輪の文字ごとに単語を探そう', zh: '为A–Z转盘上的每个字母找出单词', ko: 'A–Z 바퀴의 글자마다 단어를 찾아요' },
  clip: { tr: 'Şarkılarla ve klip sözleriyle kelime öğren', en: 'Learn vocabulary through songs and clips', de: 'Lerne Wörter mit Songs und Clips', fr: 'Apprends du vocabulaire avec des chansons et clips', es: 'Aprende vocabulario con canciones y clips', it: 'Impara il lessico con canzoni e clip', pt: 'Aprende vocabulário com músicas e clips', nl: 'Leer woorden met liedjes en clips', ru: 'Учи слова с помощью песен и клипов', ar: 'تعلّم المفردات عبر الأغاني والمقاطع', ja: '歌とクリップで語彙を学ぼう', zh: '通过歌曲和短片学词汇', ko: '노래와 클립으로 어휘를 익혀요' },
};

export default function GamePage() {
  const { locale } = useLocale();
  const t = STRINGS[locale];
  const router = useRouter();
  const { kidMode: isKid } = useKidMode();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  // Madde 6, Faz 3 — Meydan okuma (challenge) entegrasyonu. Yeni bir oyun
  // akışı yok: /game?challengeId=...&mode=... ile açılınca mod seçimi
  // atlanır (challenge'ın modu zorunlu), oyun normal şekilde oynanır,
  // bitince bitmiş session otomatik olarak challenge'a "sonucum bu" diye
  // gönderilir (bkz. challenge_service.submit_score).
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [challengeSubmitted, setChallengeSubmitted] = useState(false);
  const [challengeSubmitError, setChallengeSubmitError] = useState('');
  // loadNext/handleFinish, mount sırasında useCallback([]) ile bir kez
  // memoize ediliyor (bkz. aşağıdaki eslint-disable'lar) — bu yüzden
  // challengeId/challengeSubmitted state'lerini DEĞİL, her zaman güncel
  // olan ref'leri okuyoruz; aksi halde ilk render'daki (henüz null olan)
  // challengeId closure'a "donmuş" olarak takılır ve gönderim hiç
  // çalışmazdı.
  const challengeIdRef = useRef<string | null>(null);
  const challengeSubmittedRef = useRef(false);

  const [stage, setStage] = useState<Stage>('mode');
  const [gameMode, setGameMode] = useState<GameMode>('multiple_choice');
  const [direction, setDirection] = useState<Direction>('word_to_meaning');
  const [poolSource, setPoolSource] = useState<PoolSource>('general');
  const [examCounts, setExamCounts] = useState<Record<string, number> | null>(null);
  useEffect(() => { gamesApi.examPool().then((r) => setExamCounts(r.counts)).catch(() => setExamCounts({})); }, []);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [current, setCurrent] = useState<NextWordResult | null>(null);

  // ── çoktan seçmeli state ──
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<boolean | null>(null);

  // ── adam asmaca state ──
  const [revealed, setRevealed] = useState('');
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [maxWrongGuesses, setMaxWrongGuesses] = useState(6);
  const [roundResult, setRoundResult] = useState<'won' | 'lost' | null>(null);
  const [revealedWord, setRevealedWord] = useState<string | null>(null);
  const [letterBusy, setLetterBusy] = useState(false);

  // ── Lingo state (26 Kasım 2026, Behçet'in kullanıcı isteği) -- TRT1
  // "Lingo Türkiye" uyarlaması: adam asmacadan farklı olarak TEK harf
  // değil TAM kelime tahmin edilir. lingoGuesses, bu turdaki TÜM
  // tahminlerin (ve her birinin pozisyon bazlı Wordle-tarzı geri
  // bildiriminin) sırayla biriktiği liste -- ekranda satır satır
  // gösterilir. lingoLocked, doğru pozisyonda bulunup bir SONRAKİ
  // tahminde sabit kalan harfleri tutar (asıl Lingo mekaniği, bkz.
  // backend 123_lingo_game_mode.sql yorumu). roundResult/revealedWord
  // ile AYNI state wordle ile PAYLAŞILIYOR (ikisi de "tur bitti" anlamına
  // geliyor, aynı anda sadece biri aktif olabilir). ──
  const [lingoWordLength, setLingoWordLength] = useState(5);
  const [lingoLocked, setLingoLocked] = useState<(string | null)[]>([]);
  const [lingoGuesses, setLingoGuesses] = useState<{ word: string; feedback: string[] }[]>([]);
  const [lingoPot, setLingoPot] = useState(10);
  const [lingoMaxGuesses, setLingoMaxGuesses] = useState(5);
  const [lingoInput, setLingoInput] = useState('');
  const [lingoBusy, setLingoBusy] = useState(false);
  const [lingoInputError, setLingoInputError] = useState('');
  const [lingoIsBonus, setLingoIsBonus] = useState(false);
  // 27 Kasım 2026 -- süre/final sistemi (TRT1 "Lingo Türkiye" formatı,
  // Behçet'in kullanıcı isteği). lingoAttemptEndsAt: final DIŞI kelimede
  // bu denemenin 10 sn'lik bitiş zamanı (ISO). lingoIsFinal/lingoFinalPot/
  // lingoFinalClockEndsAt: dizinin son 4 basamağı (4/5/6/7 harfli) --
  // ORTAK, sıfırlanmayan 120 sn'lik saat + o ana kadar biriken kasa.
  // lingoAwaitingFinalChoice: 6 harfli bilindi, 7 harfliye (büyük ödül)
  // geçmeden önce risk/bank seçimi bekleniyor -- next-word bu sırada
  // çağrılmaz (bkz. backend guard'ı). lingoFinalResult: son /lingo/guess
  // ya da /lingo/timeout ya da /lingo/final/choice yanıtının
  // lingo_final_result'ı -- SADECE "grand_prize_won"/"grand_prize_lost"
  // için özel bir başlık göstermek amacıyla tutuluyor (diğerleri normal
  // won/lost rozetini kullanıyor). lingoSecondsLeft, lingoTimerRef ve
  // lingoTimeoutFiredRef aşağıdaki sprintSecondsLeft/sprintTimerRef ile
  // AYNI interval deseni (farkı: mutlak ISO zaman damgasından
  // HESAPLANIYOR, kendi başına azalan bir sayaç değil -- sekme arka
  // planda kalıp geri geldiğinde bile doğru kalsın diye).
  const [lingoAttemptEndsAt, setLingoAttemptEndsAt] = useState<string | null>(null);
  const [lingoIsFinal, setLingoIsFinal] = useState(false);
  const [lingoFinalPot, setLingoFinalPot] = useState<number | null>(null);
  const [lingoFinalClockEndsAt, setLingoFinalClockEndsAt] = useState<string | null>(null);
  const [lingoAwaitingFinalChoice, setLingoAwaitingFinalChoice] = useState(false);
  const [lingoFinalChoiceBusy, setLingoFinalChoiceBusy] = useState(false);
  const [lingoFinalResult, setLingoFinalResult] = useState<string | null>(null);
  const [lingoSecondsLeft, setLingoSecondsLeft] = useState<number | null>(null);
  const lingoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lingoTimeoutFiredRef = useRef(false);

  // ── yazma (typing) state — dinleme ve sprint modları da bunu paylaşır,
  // çünkü doğruluk kontrolü üçünde de aynı: current.word ile karşılaştırma ──
  const [typedAnswer, setTypedAnswer] = useState('');
  const [typingResult, setTypingResult] = useState<'correct' | 'wrong' | null>(null);

  // KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026): "burada arapça harfler olması
  // gerekiyor klavye seçeneği eksik" — bkz. mobile/game.tsx'teki aynı not.
  const insertArabicChar = (ch: string) => setTypedAnswer((prev) => prev + ch);
  const backspaceArabic = () => setTypedAnswer((prev) => prev.slice(0, -1));
  // Lingo icin ayni Arapca sanal klavye -- typedAnswer yerine lingoInput'u
  // hedefler (bkz. yukaridaki Lingo state notu).
  const insertArabicCharLingo = (ch: string) => setLingoInput((prev) => prev + ch);
  const backspaceArabicLingo = () => setLingoInput((prev) => prev.slice(0, -1));

  // ── sprint state — tüm oturum için tek bir geri sayım ──
  const [sprintSecondsLeft, setSprintSecondsLeft] = useState(60);
  const sprintTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const SPRINT_DURATION_SECS = 60;

  // ── eşleştirme (matching) state — tek seferde birden fazla kelime çekilip
  // iki sütun halinde gösterilir, kullanıcı kelime + anlam çiftini tıklayarak
  // eşleştirir. Backend next-word endpoint'i tek tek çağrılarak havuz
  // dolduruluyor (bkz. loadMatchingBatch) — ek bir backend değişikliği yok. ──
  const [matchingItems, setMatchingItems] = useState<MatchingItem[]>([]);
  const [matchingWordSlots, setMatchingWordSlots] = useState<string[]>([]);
  const [matchingMeaningSlots, setMatchingMeaningSlots] = useState<string[]>([]);
  const [matchedUids, setMatchedUids] = useState<string[]>([]);
  const [selectedWordUid, setSelectedWordUid] = useState<string | null>(null);
  const [selectedMeaningUid, setSelectedMeaningUid] = useState<string | null>(null);
  const [wrongPairFlash, setWrongPairFlash] = useState<{ w: string; m: string } | null>(null);

  // ── cümle kurma (sentence_building) state — backend next-word yanıtında
  // gelen `sentence_tokens` (örnek cümlenin kelimeleri, doğru sırada)
  // istemci tarafında karıştırılıp fişler halinde gösteriliyor; kullanıcı
  // fişlere sırayla tıklayıp cümleyi yeniden kurmaya çalışıyor. Doğruluk
  // (matching/typing ile aynı desen) istemci tarafında belirleniyor. ──
  const [sentenceTiles, setSentenceTiles] = useState<{ uid: string; text: string; originalIndex: number }[]>([]);
  const [sentencePicked, setSentencePicked] = useState<string[]>([]);
  const [sentenceResult, setSentenceResult] = useState<'correct' | 'wrong' | null>(null);

  // ── Gramer Pratiği (grammar_sentence) state — 23 Ekim 2026, Behçet'in
  // kullanıcı isteği: "Cümleleri kurarken kelimeleri ben yazayım. kutu
  // içinden kelimeleri tıklayarak olmasın." Serbest metin girişi, backend
  // current.correct_sentence/acceptable_answers ile istemci tarafında
  // karşılaştırılır (typing moduyla aynı güven modeli). ──
  const [grammarSentenceInput, setGrammarSentenceInput] = useState('');
  const [grammarSentenceResult, setGrammarSentenceResult] = useState<'correct' | 'wrong' | null>(null);

  // ── Boşluk Doldurma varyantı (fill_blank) — 'choice' = seçeneklerden kelime
  // seç, 'typing' = klavyeyle yaz. Backend'de mod hepsi için aynı:
  // 'fill_blank'. Mobile'daki 'letters' (harf dizme) varyantı web'e
  // taşınmadı — bkz. bu dosyanın sonundaki final rapor notu (ek tile
  // state'i ve handler'ları gerektirdiği için faydaya kıyasla kapsamı
  // gereksiz büyütüyordu; 'choice' ve 'typing' zaten kolay↔zor yelpazesini
  // kapsıyor). ──
  const [fillVariant, setFillVariant] = useState<'choice' | 'typing'>('choice');

  // ── Doğru mu Yanlış mı (true_false) state -- loadNext her yeni kelimede
  // current.options'tan rastgele BİR seçeneği "iddia" olarak seçer (bazen
  // doğru anlamı, bazen bir uzaklaştırıcıyı); kullanıcı Doğru/Yanlış der. ──
  const [tfClaimText, setTfClaimText] = useState('');
  const [tfClaimIsTrue, setTfClaimIsTrue] = useState(true);

  // ── Kelime Zinciri (word_chain) state -- bir önceki turda gösterilen
  // kelimeyi SADECE görsel bağlam için ("önceki kelime: ...") hatırlar;
  // zincir kısıtının kendisi backend'de (game_sessions.state.required_letter)
  // uygulanıyor, bkz. games.py next_word. ──
  const [chainPrevWord, setChainPrevWord] = useState<string | null>(null);
  // loadNext useCallback([]) ile sabit kimlikli olduğu için (bkz. yukarıdaki
  // challengeIdRef notu) gameMode/current state'lerini DOĞRUDAN okuyamaz —
  // bunun yerine her zaman güncel tutulan ref'ler okunuyor.
  const gameModeRef = useRef<GameMode>('multiple_choice');
  const currentWordRef = useRef<string | null>(null);
  useEffect(() => {
    gameModeRef.current = gameMode;
  }, [gameMode]);

  const [score, setScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [questionNum, setQuestionNum] = useState(0);
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [finishResult, setFinishResult] = useState<GameFinishResult | null>(null);

  // URL'den challenge parametrelerini oku — varsa mod seçimi atlanır ve
  // challenge'ın modu zorunlu kılınır (bkz. friends/page.tsx "Oyna" butonu).
  useEffect(() => {
    const cid = searchParams.get('challengeId');
    const modeParam = searchParams.get('mode') as GameMode | null;
    if (!cid || !modeParam) return;
    challengeIdRef.current = cid;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mount/parametre değişiminde veri çekme (fetch-on-effect) deseni; senkron setState çağrısı kasıtlı, davranış değiştirilmedi
    setChallengeId(cid);
    setGameMode(modeParam);
    if (modeParam === 'wordle') {
      setDirection('meaning_to_word');
      setStage('setup');
    } else {
      setStage('direction');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Bitmiş bir oyun oturumunu challenge'a "sonucum bu" diye gönder —
  // sadece challengeId varsa ve daha önce gönderilmediyse çalışır.
  const submitChallengeIfNeeded = useCallback(async (sid: string) => {
    const cid = challengeIdRef.current;
    if (!cid || challengeSubmittedRef.current) return;
    try {
      await socialApi.submitChallengeScore(cid, sid);
      challengeSubmittedRef.current = true;
      setChallengeSubmitted(true);
    } catch {
      setChallengeSubmitError(t.challengeSubmitError);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadNext = useCallback(async (sid: string, hadAnswered: boolean, pool: PoolSource) => {
    try {
      // Kelime Zinciri -- bir SONRAKİ kelime çekilmeden ÖNCE, ekranda o ana
      // kadar gösterilmiş olan kelimeyi "önceki kelime" bağlamı için sakla
      // (zincir kısıtının kendisi backend'de uygulanıyor, bu sadece görsel).
      if (gameModeRef.current === 'word_chain') {
        setChainPrevWord(currentWordRef.current);
      }
      const nw = await gamesApi.nextWord(sid);
      if (nw.finished) {
        if (!hadAnswered) {
          setErrorMsg(pool === 'own' ? t.ownEmptyError : t.generalEmptyError);
          setStage('error');
          return;
        }
        try {
          const res = await gamesApi.finishSession(sid);
          setFinishResult(res);
        } catch {
          /* sessiz */
        }
        await submitChallengeIfNeeded(sid);
        setStage('done');
        return;
      }
      setCurrent(nw);
      currentWordRef.current = nw.word ?? null;
      setSelectedId(null);
      setFeedback(null);
      // Doğru mu Yanlış mı -- her yeni kelimede %50 ihtimalle GERÇEK anlam,
      // %50 ihtimalle bir uzaklaştırıcı "iddia" olarak gösterilir (options
      // boşsa ya da uzaklaştırıcı yoksa her zaman gerçek anlam gösterilir).
      if (gameModeRef.current === 'true_false') {
        const correctMeaning = nw.meaning ?? '';
        const distractors = (nw.options || []).map((o) => o.text).filter((txt) => txt !== correctMeaning);
        const showTrue = distractors.length === 0 || Math.random() < 0.5;
        setTfClaimIsTrue(showTrue);
        setTfClaimText(showTrue ? correctMeaning : distractors[Math.floor(Math.random() * distractors.length)]);
      }
      setRevealed(nw.revealed ?? '');
      setGuessedLetters([]);
      setWrongGuesses(0);
      setMaxWrongGuesses(nw.max_wrong_guesses ?? 6);
      setRoundResult(null);
      setRevealedWord(null);
      setLingoWordLength(nw.lingo_word_length ?? 5);
      setLingoLocked(nw.lingo_locked ?? []);
      setLingoGuesses([]);
      setLingoPot(nw.lingo_pot ?? 10);
      setLingoMaxGuesses(nw.lingo_max_guesses ?? 5);
      setLingoIsBonus(!!nw.lingo_is_bonus);
      setLingoInput('');
      setLingoInputError('');
      setLingoAttemptEndsAt(nw.lingo_attempt_ends_at ?? null);
      setLingoIsFinal(!!nw.lingo_is_final);
      setLingoFinalPot(nw.lingo_final_pot ?? null);
      setLingoFinalClockEndsAt(nw.lingo_final_clock_ends_at ?? null);
      setLingoAwaitingFinalChoice(false);
      setLingoFinalResult(null);
      lingoTimeoutFiredRef.current = false;
      setTypedAnswer('');
      setTypingResult(null);
      setSentenceTiles(
        nw.sentence_tokens
          ? shuffleArray(
              nw.sentence_tokens.map((w, i) => ({
                uid: `${i}-${Math.random().toString(36).slice(2)}`,
                text: w,
                originalIndex: i,
              }))
            )
          : []
      );
      setSentencePicked([]);
      setSentenceResult(null);
      // Gramer Pratiği (grammar_sentence) — her yeni cümlede serbest metin
      // girişi ve sonucu sıfırlanır (bkz. 23 Ekim 2026 kullanıcı isteği).
      setGrammarSentenceInput('');
      setGrammarSentenceResult(null);
      setQuestionNum((n) => n + 1);
      setStage('playing');
    } catch {
      setErrorMsg(t.genericError);
      setStage('error');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── eşleştirme (matching) — tek next-word yerine MATCHING_BATCH_SIZE kadar
  // kelimeyi arka arkaya çekip bir "tur" oluşturur. Havuz biterse (nw.finished)
  // ve elimizde hiç kelime yoksa loadNext'teki ile aynı boş-havuz hatası
  // gösterilir; en az bir kelime toplandıysa elimizdekiyle devam edilir.
  //
  // ÖNEMLİ: backend next-word, bir kelimeyi sadece o kelime için gerçek bir
  // "attempt" (games.py -> submit_attempt) kaydedilince havuzdan çıkarıyor
  // (bkz. _attempted_ids). Aynı anda birden fazla next-word çağrısı arasında
  // henüz attempt gönderilmediği için havuz küçükse (ör. test hesaplarındaki
  // 4 kelimelik "own" havuzu) random.choice aynı kelimeyi birden fazla kez
  // seçebilir. Bu yüzden burada word_id/general_word_id'ye göre istemci
  // tarafında tekilleştirme yapılıyor; tekrar gelirse atlanıp yeniden çekiliyor
  // (üst sınır: MATCHING_BATCH_SIZE'ın birkaç katı deneme). ──
  const loadMatchingBatch = useCallback(async (sid: string, hadAnswered: boolean, pool: PoolSource) => {
    setStage('loading');
    try {
      const items: MatchingItem[] = [];
      const seenKeys = new Set<string>();
      const maxTries = MATCHING_BATCH_SIZE * 6;
      let tries = 0;
      while (items.length < MATCHING_BATCH_SIZE && tries < maxTries) {
        tries++;
        const nw = await gamesApi.nextWord(sid);
        if (nw.finished) break;
        const key = nw.word_id ?? nw.general_word_id ?? null;
        if (key && seenKeys.has(key)) continue; // aynı turda zaten var, atla
        if (key) seenKeys.add(key);
        items.push({
          uid: `${items.length}-${key ?? 'x'}-${Math.random().toString(36).slice(2)}`,
          word: nw.word ?? '',
          meaning: nw.meaning ?? '',
          word_id: nw.word_id ?? undefined,
          general_word_id: nw.general_word_id ?? undefined,
        });
      }
      if (items.length === 0) {
        if (!hadAnswered) {
          setErrorMsg(pool === 'own' ? t.ownEmptyError : t.generalEmptyError);
          setStage('error');
          return;
        }
        try {
          const res = await gamesApi.finishSession(sid);
          setFinishResult(res);
        } catch {
          /* sessiz */
        }
        await submitChallengeIfNeeded(sid);
        setStage('done');
        return;
      }
      setMatchingItems(items);
      setMatchedUids([]);
      setSelectedWordUid(null);
      setSelectedMeaningUid(null);
      setWrongPairFlash(null);
      setMatchingWordSlots(shuffleArray(items.map((it) => it.uid)));
      setMatchingMeaningSlots(shuffleArray(items.map((it) => it.uid)));
      setQuestionNum((n) => n + items.length);
      setStage('playing');
    } catch {
      setErrorMsg(t.genericError);
      setStage('error');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = async (mode: GameMode, pool: PoolSource, dir: Direction, exam: string | null = null) => {
    setGameMode(mode);
    setPoolSource(pool);
    setStage('loading');
    setErrorMsg('');
    setScore(0);
    setXpEarned(0);
    setQuestionNum(0);
    setLevelUp(null);
    setFinishResult(null);
    if (mode === 'sprint') setSprintSecondsLeft(SPRINT_DURATION_SECS);
    if (mode === 'word_chain') {
      setChainPrevWord(null);
      currentWordRef.current = null;
    }
    if (mode === 'matching') {
      setMatchingItems([]);
      setMatchedUids([]);
      setSelectedWordUid(null);
      setSelectedMeaningUid(null);
      setWrongPairFlash(null);
      setMatchingWordSlots([]);
      setMatchingMeaningSlots([]);
    }
    try {
      const session = await gamesApi.createSession(mode, pool, dir, exam);
      setSessionId(session.id);
      if (mode === 'matching') {
        await loadMatchingBatch(session.id, false, pool);
      } else {
        await loadNext(session.id, false, pool);
      }
    } catch {
      setErrorMsg(t.genericError);
      setStage('error');
    }
  };

  // Program (Çalışma Programı) kartlarından tek dokunuşla oyuna geçiş —
  // 15 Ekim 2026, kullanıcı isteği: "kelime tekrarı lexis oyun demişsin,
  // hangi oyunu oynayım, genel liste mi kendi listem mi?" belirsizliği
  // için Program sayfası artık ?mode=&pool= ile buraya link veriyor; bu
  // etki, challengeId akışından bağımsız olarak mod+havuz seçim
  // ekranlarını atlayıp direkt oyunu başlatır. challengeId varsa (üstteki
  // efekt) önceliklidir, bu yüzden o durumda hiçbir şey yapmaz.
  useEffect(() => {
    if (searchParams.get('challengeId')) return;
    const presetMode = searchParams.get('mode') as GameMode | null;
    const presetPool = searchParams.get('pool') as PoolSource | null;
    const VALID_MODES: GameMode[] = [
      'wordle', 'multiple_choice', 'typing', 'matching', 'listening', 'sprint', 'sentence_building',
      'fill_blank', 'true_false', 'word_chain', 'grammar_sentence', 'lingo',
    ];
    if (!presetMode || !VALID_MODES.includes(presetMode)) return;
    const pool: PoolSource = presetPool === 'own' ? 'own' : 'general';
    const dir: Direction = presetMode === 'wordle' || presetMode === 'lingo' ? 'meaning_to_word' : 'word_to_meaning';
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mount/parametre değişiminde veri çekme (fetch-on-effect) deseni; senkron setState çağrısı kasıtlı, davranış değiştirilmedi (bkz. üstteki challengeId efektindeki aynı not)
    setDirection(dir);
    start(presetMode, pool, dir);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── çoktan seçmeli cevap (yöne göre doğru metin değişir) ──
  const handleAnswer = async (optionId: string, optionText: string) => {
    if (selectedId || !current || !sessionId) return;
    setSelectedId(optionId);
    const currentDirection = current.direction ?? direction;
    const correctText =
      gameMode === 'fill_blank' ||
      currentDirection === 'meaning_to_word' ||
      currentDirection === 'definition_to_word'
        ? current.word
        : current.meaning;
    const isCorrect = optionText === correctText;
    setFeedback(isCorrect);
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        word_id: current.word_id ?? undefined,
        general_word_id: current.general_word_id ?? undefined,
        is_correct: isCorrect,
      });
      setScore(res.session_score);
      setXpEarned((x) => x + res.xp_awarded);
      if (res.leveled_up) setLevelUp(res.new_level);
    } catch {
      /* sessiz */
    }

    setTimeout(() => {
      loadNext(sessionId, true, poolSource);
    }, 900);
  };

  // ── Doğru mu Yanlış mı (true_false) cevap gönderimi -- ground truth
  // tfClaimIsTrue'da: kullanıcının seçimi bununla eşleşiyorsa doğru. ──
  const handleTrueFalseAnswer = async (userSaysTrue: boolean) => {
    if (selectedId || !current || !sessionId) return;
    setSelectedId(userSaysTrue ? 'true' : 'false');
    const isCorrect = userSaysTrue === tfClaimIsTrue;
    setFeedback(isCorrect);
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        word_id: current.word_id ?? undefined,
        general_word_id: current.general_word_id ?? undefined,
        is_correct: isCorrect,
      });
      setScore(res.session_score);
      setXpEarned((x) => x + res.xp_awarded);
      if (res.leveled_up) setLevelUp(res.new_level);
    } catch {
      /* sessiz */
    }

    setTimeout(() => {
      loadNext(sessionId, true, poolSource);
    }, 900);
  };

  // ── yazma (typing) cevap kontrolü — doğruluk istemci tarafında belirlenir,
  // aynı multiple_choice'ta olduğu gibi (backend next-word yanıtında zaten
  // doğru kelimeyi düz metin olarak döndürüyor, bkz. games.py). ──
  const handleTypingSubmit = async () => {
    if (typingResult || !current || !sessionId || !typedAnswer.trim()) return;
    const correctWord = normalizeTypedAnswer(current.word ?? '');
    const isCorrect = normalizeTypedAnswer(typedAnswer) === correctWord;
    setTypingResult(isCorrect ? 'correct' : 'wrong');
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        word_id: current.word_id ?? undefined,
        general_word_id: current.general_word_id ?? undefined,
        is_correct: isCorrect,
      });
      setScore(res.session_score);
      setXpEarned((x) => x + res.xp_awarded);
      if (res.leveled_up) setLevelUp(res.new_level);
    } catch {
      /* sessiz */
    }

    setTimeout(
      () => {
        loadNext(sessionId, true, poolSource);
      },
      isCorrect ? 900 : 1600
    );
  };

  // KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026): "bilmiyorsan direkt bitir demeye
  // hakkın var pas geçme gibi bir şey olması lazım" — "Kontrol Et" butonu
  // boş cevapla devre dışı kaldığı için, kelimeyi bilmeyen kullanıcının tek
  // seçeneği tüm oturumu bitirmekti. Artık "Pas Geç" ile bu soru yanlış
  // sayılıp oturum bitmeden bir sonraki kelimeye geçilebiliyor.
  const handleSkip = async () => {
    if (typingResult || !current || !sessionId) return;
    setTypingResult('wrong');
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        word_id: current.word_id ?? undefined,
        general_word_id: current.general_word_id ?? undefined,
        is_correct: false,
      });
      setScore(res.session_score);
    } catch {
      /* sessiz */
    }
    setTimeout(() => {
      loadNext(sessionId, true, poolSource);
    }, 1600);
  };

  // ── cümle kurma (sentence_building) — kullanıcı karışık fişlere sırayla
  // tıklıyor; tüm fişler seçilince istemci tarafında sıra kontrolü yapılıp
  // sonuç otomatik gönderiliyor (matching modundaki "tüm çiftler eşleşince
  // otomatik yeni tur" deseniyle aynı mantık). ──
  const handleSentenceTileClick = (uid: string) => {
    if (sentenceResult || sentencePicked.includes(uid) || !sessionId || !current) return;
    const nextPicked = [...sentencePicked, uid];
    setSentencePicked(nextPicked);
    if (nextPicked.length === sentenceTiles.length) {
      const isCorrect = nextPicked.every(
        (u, i) => sentenceTiles.find((tl) => tl.uid === u)?.originalIndex === i
      );
      setSentenceResult(isCorrect ? 'correct' : 'wrong');
      gamesApi
        .submitAttempt(sessionId, {
          word_id: current.word_id ?? undefined,
          general_word_id: current.general_word_id ?? undefined,
          is_correct: isCorrect,
        })
        .then((res) => {
          setScore(res.session_score);
          setXpEarned((x) => x + res.xp_awarded);
          if (res.leveled_up) setLevelUp(res.new_level);
        })
        .catch(() => {
          /* sessiz */
        });
      setTimeout(
        () => {
          loadNext(sessionId, true, poolSource);
        },
        isCorrect ? 900 : 1600
      );
    }
  };

  const handleSentenceSkip = async () => {
    if (sentenceResult || !current || !sessionId) return;
    setSentenceResult('wrong');
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        word_id: current.word_id ?? undefined,
        general_word_id: current.general_word_id ?? undefined,
        is_correct: false,
      });
      setScore(res.session_score);
    } catch {
      /* sessiz */
    }
    setTimeout(() => {
      loadNext(sessionId, true, poolSource);
    }, 1600);
  };

  // ── Gramer Pratiği (grammar_sentence) cevap kontrolü — cümle karşılaştırması
  // büyük/küçük harf, noktalama ve fazladan boşluk farklarını tolere eder
  // (serbest metin girişi olduğu için typing modundaki tek-kelime
  // normalizasyonundan farklı, bkz. normalizeTypedAnswer). ──
  const normalizeSentenceAnswer = (s: string): string =>
    s
      .trim()
      .toLocaleLowerCase()
      .replace(/[-–—]/g, ' ')
      // 23 Kasım 2026 -- sadece nokta/virgül değil, tırnak, parantez,
      // köşeli/süslü parantez, üç nokta ve eğik çizgi gibi diğer noktalama
      // farkları da doğru cevabı yanlış saymasın.
      .replace(/[.,!?;:"'’‘“”()[\]{}…/\\]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  // 23 Kasım 2026 -- word_hints içinde kopya/tekrar ifadeleri filtreler.
  const dedupeWordHints = <T extends { phrase: string }>(hints: T[]): T[] => {
    const seen = new Set<string>();
    const result: T[] = [];
    for (const hint of hints) {
      const key = hint.phrase.trim().toLocaleLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(hint);
    }
    return result;
  };

  const handleGrammarSentenceSubmit = async () => {
    if (grammarSentenceResult || !current || !sessionId || !grammarSentenceInput.trim()) return;
    const candidates = [current.correct_sentence ?? '', ...(current.acceptable_answers ?? [])];
    const normalizedInput = normalizeSentenceAnswer(grammarSentenceInput);
    const isCorrect = candidates.some((c) => normalizeSentenceAnswer(c) === normalizedInput);
    setGrammarSentenceResult(isCorrect ? 'correct' : 'wrong');
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        grammar_sentence_id: current.grammar_sentence_id ?? undefined,
        is_correct: isCorrect,
      });
      setScore(res.session_score);
      setXpEarned((x) => x + res.xp_awarded);
      if (res.leveled_up) setLevelUp(res.new_level);
    } catch {
      /* sessiz */
    }
    setTimeout(
      () => {
        loadNext(sessionId, true, poolSource);
      },
      isCorrect ? 900 : 1600
    );
  };

  const handleGrammarSentenceSkip = async () => {
    if (grammarSentenceResult || !current || !sessionId) return;
    setGrammarSentenceResult('wrong');
    try {
      const res = await gamesApi.submitAttempt(sessionId, {
        grammar_sentence_id: current.grammar_sentence_id ?? undefined,
        is_correct: false,
      });
      setScore(res.session_score);
    } catch {
      /* sessiz */
    }
    setTimeout(() => {
      loadNext(sessionId, true, poolSource);
    }, 1600);
  };

  // ── dinleme (listening) — kelimeyi tarayıcının SpeechSynthesis API'siyle
  // sesli okur. KULLANICI GERİ BİLDİRİMİ (7 Eylül 2026): "kelimeyi okumuyor
  // ki bu" — artık öğrenilen dile göre utter.lang ayarlanıyor; tarayıcıda o
  // dil için ses yoksa (onerror) lang belirtmeden bir kez daha deneniyor. ──
  const speakWord = useCallback(
    (text: string) => {
      if (typeof window === 'undefined' || !window.speechSynthesis || !text) return;
      const langCode = SPEECH_LANG_MAP[user?.learning_lang ?? ''];
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        if (langCode) utter.lang = langCode;
        utter.onerror = () => {
          if (langCode) {
            try {
              window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
            } catch {
              /* sessiz */
            }
          }
        };
        window.speechSynthesis.speak(utter);
      } catch {
        /* sessiz — tarayıcı TTS desteklemiyor olabilir */
      }
    },
    [user?.learning_lang]
  );

  // ── eşleştirme (matching) — kelime/anlam çifti tıklanınca kontrol ──
  const attemptMatch = useCallback(
    async (wordUid: string, meaningUid: string) => {
      if (wordUid === meaningUid) {
        const newMatched = [...matchedUids, wordUid];
        setMatchedUids(newMatched);
        setSelectedWordUid(null);
        setSelectedMeaningUid(null);
        setScore((s) => s + 1);
        const item = matchingItems.find((it) => it.uid === wordUid);
        if (sessionId && item) {
          try {
            const res = await gamesApi.submitAttempt(sessionId, {
              word_id: item.word_id,
              general_word_id: item.general_word_id,
              is_correct: true,
            });
            setXpEarned((x) => x + res.xp_awarded);
            if (res.leveled_up) setLevelUp(res.new_level);
          } catch {
            /* sessiz */
          }
        }
        if (newMatched.length === matchingItems.length && sessionId) {
          setTimeout(() => loadMatchingBatch(sessionId, true, poolSource), 600);
        }
      } else {
        setWrongPairFlash({ w: wordUid, m: meaningUid });
        setTimeout(() => {
          setWrongPairFlash(null);
          setSelectedWordUid(null);
          setSelectedMeaningUid(null);
        }, 600);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [matchedUids, matchingItems, sessionId, poolSource]
  );

  const handleMatchWordClick = (uid: string) => {
    if (matchedUids.includes(uid) || wrongPairFlash) return;
    setSelectedWordUid(uid);
    if (selectedMeaningUid) {
      attemptMatch(uid, selectedMeaningUid);
    }
  };

  const handleMatchMeaningClick = (uid: string) => {
    if (matchedUids.includes(uid) || wrongPairFlash) return;
    setSelectedMeaningUid(uid);
    if (selectedWordUid) {
      attemptMatch(selectedWordUid, uid);
    }
  };

  // ── adam asmaca harf tahmini ──
  const handleGuessLetter = async (letter: string) => {
    if (letterBusy || roundResult || !sessionId || guessedLetters.includes(letter)) return;
    setLetterBusy(true);
    try {
      const res: GuessLetterResult = await gamesApi.guessLetter(sessionId, letter);
      setRevealed(res.revealed);
      setGuessedLetters(res.guessed_letters);
      setWrongGuesses(res.wrong_guesses);
      setMaxWrongGuesses(res.max_wrong_guesses);
      setXpEarned((x) => x + res.xp_awarded);
      if (res.leveled_up) setLevelUp(res.new_level);

      if (res.is_complete) {
        setScore((s) => s + 1);
        setRoundResult('won');
        setRevealedWord(res.word ?? null);
        setTimeout(() => {
          if (sessionId) loadNext(sessionId, true, poolSource);
        }, 1400);
      } else if (res.is_game_over) {
        setRoundResult('lost');
        setRevealedWord(res.word ?? null);
        setTimeout(() => {
          if (sessionId) loadNext(sessionId, true, poolSource);
        }, 1800);
      }
    } catch {
      /* sessiz */
    } finally {
      setLetterBusy(false);
    }
  };

  // KULLANICI GERİ BİLDİRİMİ (3 Ekim 2026): "adam asmaca oyununda pas hakkı
  // olsun, tüm diller için" — bkz. mobile/src/app/(app)/game.tsx'teki aynı
  // isimli fonksiyonun yorumu (handleWordleSkip) için kök neden. Backend'de
  // wordle için ayrı bir "pes et" endpoint'i olmadığından istemci tarafında
  // oturumu kaybedildi işaretleyip doğru kelimeyi gösteriyoruz.
  const handleWordleSkip = () => {
    if (letterBusy || roundResult || !sessionId) return;
    setRoundResult('lost');
    setRevealedWord(current?.word ?? null);
    setTimeout(() => {
      if (sessionId) loadNext(sessionId, true, poolSource);
    }, 1800);
  };

  // ── Lingo tam-kelime tahmini (26 Kasım 2026, 27 Kasım 2026 süre/final
  // güncellemesi) -- her yanıttan sonra yeni deneme/final sayaç
  // alanlarını da günceller (bkz. yukarıdaki state yorumu). ──
  const applyLingoTimerFields = (res: LingoGuessResult) => {
    setLingoAttemptEndsAt(res.lingo_attempt_ends_at ?? null);
    setLingoIsFinal(!!res.lingo_is_final);
    if (res.lingo_final_pot !== undefined && res.lingo_final_pot !== null) {
      setLingoFinalPot(res.lingo_final_pot);
    }
    setLingoFinalClockEndsAt(res.lingo_final_clock_ends_at ?? null);
    setLingoFinalResult(res.lingo_final_result ?? null);
  };

  const handleLingoGuess = async () => {
    if (lingoBusy || roundResult || !sessionId) return;
    const guess = lingoInput.trim().toLowerCase();
    if (guess.length !== lingoWordLength) {
      setLingoInputError(t.lingoInvalidLengthTpl.replace('{n}', String(lingoWordLength)));
      return;
    }
    setLingoInputError('');
    setLingoBusy(true);
    try {
      const res: LingoGuessResult = await gamesApi.lingoGuess(sessionId, guess);
      setLingoGuesses((prev) => [...prev, { word: res.guess, feedback: res.feedback }]);
      setLingoLocked(res.locked);
      setLingoPot(res.pot);
      setLingoInput('');
      setXpEarned((x) => x + res.xp_awarded);
      if (res.leveled_up) setLevelUp(res.new_level);
      applyLingoTimerFields(res);

      if (res.is_complete) {
        setScore((s) => s + 1);
        setRoundResult('won');
        setRevealedWord(res.word ?? null);
        if (res.lingo_awaiting_final_choice) {
          // 6 harfli final kelimesi bilindi -- 7 harfliye (büyük ödül)
          // geçmeden önce risk/bank seçimi gösterilecek, next-word'ü
          // kullanıcı seçim yapana kadar ÇAĞIRMIYORUZ (bkz. backend guard'ı).
          setLingoAwaitingFinalChoice(true);
        } else {
          setTimeout(() => {
            if (sessionId) loadNext(sessionId, true, poolSource);
          }, 1600);
        }
      } else if (res.is_game_over) {
        setRoundResult('lost');
        setRevealedWord(res.word ?? null);
        setTimeout(() => {
          if (sessionId) loadNext(sessionId, true, poolSource);
        }, 2000);
      } else {
        lingoTimeoutFiredRef.current = false;
      }
    } catch {
      /* sessiz */
    } finally {
      setLingoBusy(false);
    }
  };

  // 27 Kasım 2026 -- kullanıcı kendi süresi (final dışı 10 sn / final
  // ortak 120 sn) içinde bir tahmin göndermezse çağrılır (bkz. aşağıdaki
  // sayaç useEffect'i). handleLingoGuess ile AYNI yanıt şekli, farkı
  // sunucuya "word" göndermemesi.
  const handleLingoTimeout = useCallback(async () => {
    if (!sessionId || lingoBusy || roundResult || lingoTimeoutFiredRef.current) return;
    lingoTimeoutFiredRef.current = true;
    setLingoBusy(true);
    try {
      const res: LingoGuessResult = await gamesApi.lingoTimeout(sessionId);
      if (!res.lingo_is_final) {
        setLingoGuesses((prev) => [...prev, { word: res.guess, feedback: res.feedback }]);
        setLingoLocked(res.locked);
        setLingoPot(res.pot);
      }
      setXpEarned((x) => x + res.xp_awarded);
      if (res.leveled_up) setLevelUp(res.new_level);
      applyLingoTimerFields(res);

      if (res.is_game_over) {
        setRoundResult('lost');
        setRevealedWord(res.word ?? null);
        setTimeout(() => {
          if (sessionId) loadNext(sessionId, true, poolSource);
        }, 2000);
      } else {
        lingoTimeoutFiredRef.current = false;
      }
    } catch {
      /* sessiz */
    } finally {
      setLingoBusy(false);
    }
  }, [sessionId, lingoBusy, roundResult, poolSource, loadNext]);

  // 27 Kasım 2026 -- final'in 6 harflisinden sonraki risk/bank seçimi.
  const handleLingoFinalChoice = async (choice: 'risk' | 'bank') => {
    if (!sessionId || lingoFinalChoiceBusy) return;
    setLingoFinalChoiceBusy(true);
    try {
      const res: LingoGuessResult = await gamesApi.lingoFinalChoice(sessionId, choice);
      setXpEarned((x) => x + res.xp_awarded);
      if (res.leveled_up) setLevelUp(res.new_level);
      setLingoFinalResult(res.lingo_final_result ?? null);
      setLingoAwaitingFinalChoice(false);
      if (choice === 'bank') {
        setLingoFinalPot(0);
        setTimeout(() => {
          if (sessionId) loadNext(sessionId, true, poolSource);
        }, 1400);
      } else if (sessionId) {
        // Risk: kalan süreyle 7 harfli (büyük ödül) hemen çekilir.
        loadNext(sessionId, true, poolSource);
      }
    } catch {
      /* sessiz */
    } finally {
      setLingoFinalChoiceBusy(false);
    }
  };

  const handleLingoSkip = () => {
    if (lingoBusy || roundResult || !sessionId) return;
    setRoundResult('lost');
    setRevealedWord(current?.word ?? null);
    setTimeout(() => {
      if (sessionId) loadNext(sessionId, true, poolSource);
    }, 1800);
  };

  const handleFinish = async () => {
    if (!sessionId) return;
    if (sprintTimerRef.current) {
      clearInterval(sprintTimerRef.current);
      sprintTimerRef.current = null;
    }
    if (lingoTimerRef.current) {
      clearInterval(lingoTimerRef.current);
      lingoTimerRef.current = null;
    }
    setStage('loading');
    try {
      const res = await gamesApi.finishSession(sessionId);
      setFinishResult(res);
    } catch {
      /* sessiz */
    }
    await submitChallengeIfNeeded(sessionId);
    setStage('done');
  };

  // ── sprint geri sayımı — 'playing' aşamasına girince başlar, süre 0'a
  // inince oturumu otomatik bitirir. Sekme değişince/oyun bitince temizlenir. ──
  useEffect(() => {
    if (gameMode !== 'sprint' || stage !== 'playing') return;
    if (sprintTimerRef.current) return;
    sprintTimerRef.current = setInterval(() => {
      setSprintSecondsLeft((s) => {
        if (s <= 1) {
          if (sprintTimerRef.current) {
            clearInterval(sprintTimerRef.current);
            sprintTimerRef.current = null;
          }
          handleFinish();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (sprintTimerRef.current) {
        clearInterval(sprintTimerRef.current);
        sprintTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameMode, stage]);

  // 27 Kasım 2026 -- Lingo süre sayacı: final DIŞI kelimede
  // lingoAttemptEndsAt'i, final bölümünde (lingoIsFinal) ortak
  // lingoFinalClockEndsAt'i izler. Mutlak ISO zaman damgasından her
  // saniye YENİDEN hesaplanır (sprintSecondsLeft gibi kendi başına
  // azalan bir sayaç değil) ki sekme arka plana alınıp geri gelindiğinde
  // bile doğru kalsın. Risk/bank seçimi beklenirken (lingoAwaitingFinalChoice)
  // saat DURAKLATILMIŞ sayılır -- hiç işlemez.
  useEffect(() => {
    // NOT: burada senkron setState YOK (react-hooks/set-state-in-effect) --
    // devre dışı kalan durumlarda lingoSecondsLeft'i sıfırlamıyoruz, çünkü
    // JSX zaten rozeti SADECE "!roundResult" iken gösteriyor (bkz. render
    // kısmı), bu yüzden eski bir sayı burada kalsa bile hiç görünmüyor.
    if (
      gameMode !== 'lingo' ||
      stage !== 'playing' ||
      roundResult ||
      lingoAwaitingFinalChoice
    ) {
      if (lingoTimerRef.current) {
        clearInterval(lingoTimerRef.current);
        lingoTimerRef.current = null;
      }
      return;
    }
    const deadlineStr = lingoIsFinal ? lingoFinalClockEndsAt : lingoAttemptEndsAt;
    if (!deadlineStr) {
      return;
    }
    const deadline = new Date(deadlineStr).getTime();
    const tick = () => {
      const secs = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLingoSecondsLeft(secs);
      if (secs <= 0) {
        handleLingoTimeout();
      }
    };
    tick();
    lingoTimerRef.current = setInterval(tick, 1000);
    return () => {
      if (lingoTimerRef.current) {
        clearInterval(lingoTimerRef.current);
        lingoTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    gameMode,
    stage,
    roundResult,
    lingoAwaitingFinalChoice,
    lingoIsFinal,
    lingoFinalClockEndsAt,
    lingoAttemptEndsAt,
  ]);

  // ── dinleme (listening) — her yeni kelimede otomatik bir kez seslendir ──
  useEffect(() => {
    if (gameMode === 'listening' && stage === 'playing' && current?.word) {
      speakWord(current.word);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameMode, stage, current?.word]);

  // ── Mod seçimi ──
  // Geri kuralı (12 Aralık 2026): alttaki Geri butonu bir ÜST aşamaya döner.
  // Kelime Oyunu (mod listesi) → oyun/yön/havuz aşamaları → Geri → Kelime Oyunu.
  // Mod listesindeyken (en üst aşama) false döner; BackHomeBar Dashboard'a gider.
  useBackHandler(() => {
    if (challengeId) {
      // Arkadaş meydan okumasından gelindi: üst sayfa Arkadaşlar.
      router.push('/friends');
      return true;
    }
    if (stage === 'mode') return false;
    if (stage === 'direction' || stage === 'fillvariant') {
      setStage('mode');
      return true;
    }
    if (stage === 'setup') {
      setStage(gameMode === 'multiple_choice' ? 'direction' : gameMode === 'fill_blank' ? 'fillvariant' : 'mode');
      return true;
    }
    if (stage === 'playing' && !window.confirm(t.exitConfirmMsg)) return true;
    setStage('mode');
    return true;
  });

  // Seçilen oyunun gerçek adı (Adam Asmaca, Çoktan Seçmeli…). Önceden yön/havuz
  // ekranlarında her oyunda "Kelime Oyunu" yazıyordu.
  const modeTitleOf = (m: GameMode): string => {
    switch (m) {
      case 'wordle': return t.modeWordleLabel;
      case 'multiple_choice': return t.modeMultipleLabel;
      case 'typing': return t.modeTypingLabel;
      case 'matching': return t.modeMatchingLabel;
      case 'listening': return t.modeListeningLabel;
      case 'sprint': return t.modeSprintLabel;
      case 'sentence_building': return t.modeSentenceLabel;
      case 'grammar_sentence': return t.modeGrammarLabel;
      case 'fill_blank': return t.modeFillBlankLabel;
      case 'true_false': return t.modeTrueFalseLabel;
      case 'word_chain': return t.modeChainLabel;
      case 'lingo': return t.modeLingoLabel;
      default: return t.pageTitle;
    }
  };

  if (stage === 'mode') {
    // Mod seçim ekranı (15 Aralık 2026 yeniden tasarım): tek sütunlu uzun liste yerine
    // kategorilere ayrılmış kart ızgarası; her kartın ikonu, adı ve kısa açıklaması var.
    type ModeCard = {
      key: string;
      icon: ComponentType<{ className?: string }>;
      tint: string; // ikon kutusu arka planı
      fg: string; // ikon rengi
      label: string;
      desc: string;
      onClick: () => void;
    };
    const pick = (mode: GameMode, dir: Direction, next: Stage = 'setup', extra?: () => void) => () => {
      setGameMode(mode);
      setDirection(dir);
      extra?.();
      setStage(next);
    };
    const fish = fishStrings(locale);
    const sections: { key: string; title: string; cards: ModeCard[] }[] = [
      {
        key: 'core',
        title: MODE_SECTION_TITLE.core[locale] ?? MODE_SECTION_TITLE.core.en,
        cards: [
          { key: 'multiple_choice', icon: ListChecks, tint: '#E6F1FB', fg: '#378ADD', label: t.modeMultipleLabel, desc: t.modeMultipleDesc, onClick: pick('multiple_choice', direction, 'direction') },
          { key: 'typing', icon: TypeIcon, tint: '#FDEAF0', fg: '#9F1D53', label: t.modeTypingLabel, desc: t.modeTypingDesc, onClick: pick('typing', 'meaning_to_word') },
          { key: 'listening', icon: Ear, tint: '#E6F1FB', fg: '#378ADD', label: t.modeListeningLabel, desc: t.modeListeningDesc, onClick: pick('listening', 'meaning_to_word') },
          { key: 'matching', icon: Shuffle, tint: '#E4F5EA', fg: '#1D7A46', label: t.modeMatchingLabel, desc: t.modeMatchingDesc, onClick: pick('matching', 'meaning_to_word') },
        ],
      },
      {
        key: 'puzzle',
        title: MODE_SECTION_TITLE.puzzle[locale] ?? MODE_SECTION_TITLE.puzzle.en,
        cards: [
          { key: 'wordle', icon: Keyboard, tint: '#FAEEDA', fg: '#854F0B', label: t.modeWordleLabel, desc: t.modeWordleDesc, onClick: pick('wordle', 'meaning_to_word') },
          { key: 'lingo', icon: LingoTilesIcon, tint: '#FDEAF0', fg: '#9F1D53', label: t.modeLingoLabel, desc: t.modeLingoDesc, onClick: pick('lingo', 'meaning_to_word') },
          { key: 'crossword', icon: Grid3x3, tint: '#FFF1D6', fg: '#9A6400', label: t.modeCrosswordLabel, desc: t.modeCrosswordDesc, onClick: () => router.push('/crossword') },
          { key: 'harf', icon: CircleDot, tint: '#E1F5EE', fg: '#0F9D58', label: HARF_STRINGS[locale]?.nav ?? HARF_STRINGS.en.nav, desc: MODE_DESC.harf[locale] ?? MODE_DESC.harf.en, onClick: () => router.push('/harf') },
          { key: 'word_chain', icon: Link2, tint: '#EEEDFE', fg: '#534AB7', label: t.modeChainLabel, desc: t.modeChainDesc, onClick: pick('word_chain', 'word_to_meaning') },
        ],
      },
      {
        key: 'sentence',
        title: MODE_SECTION_TITLE.sentence[locale] ?? MODE_SECTION_TITLE.sentence.en,
        cards: [
          { key: 'sentence_building', icon: Rows3, tint: '#FDEAF0', fg: '#9F1D53', label: t.modeSentenceLabel, desc: t.modeSentenceDesc, onClick: pick('sentence_building', 'meaning_to_word') },
          { key: 'fill_blank', icon: PencilLine, tint: '#E4F5EA', fg: '#1D7A46', label: t.modeFillBlankLabel, desc: t.modeFillBlankDesc, onClick: pick('fill_blank', 'meaning_to_word', 'fillvariant') },
          { key: 'true_false', icon: Scale, tint: '#FDECEC', fg: '#C0392B', label: t.modeTrueFalseLabel, desc: t.modeTrueFalseDesc, onClick: pick('true_false', 'word_to_meaning') },
        ],
      },
      {
        key: 'speed',
        title: MODE_SECTION_TITLE.speed[locale] ?? MODE_SECTION_TITLE.speed.en,
        cards: [
          { key: 'sprint', icon: Zap, tint: '#FFF1D6', fg: '#9A6400', label: t.modeSprintLabel, desc: t.modeSprintDesc, onClick: pick('sprint', 'meaning_to_word', 'setup', () => setSprintSecondsLeft(SPRINT_DURATION_SECS)) },
          { key: 'fishing', icon: Fish, tint: '#E0F4FB', fg: '#0284C7', label: fish.title, desc: fish.subtitle, onClick: () => router.push('/fishing') },
          { key: 'match', icon: Shuffle, tint: '#E4F5EA', fg: '#1D7A46', label: matchT(locale).title, desc: matchT(locale).subtitle, onClick: () => router.push('/match') },
          ...(isKid ? [] : [{ key: 'arena', icon: Swords, tint: '#FDECEC', fg: '#C0392B', label: arenaT(locale).title, desc: arenaT(locale).subtitle, onClick: () => router.push('/arena') }]),
          ...(isKid ? [] : [{ key: 'babel', icon: Languages, tint: '#E8F0FE', fg: '#1D4ED8', label: babelT(locale).title, desc: babelT(locale).subtitle, onClick: () => router.push('/babel') }]),
          ...(isKid ? [] : [{ key: 'teamlive', icon: Swords, tint: '#E6F7F2', fg: '#0F766E', label: teamliveT(locale).title, desc: teamliveT(locale).subtitle, onClick: () => router.push('/team-live') }]),
          ...(isKid ? [] : [{ key: 'lava', icon: Swords, tint: '#FFEDD5', fg: '#C2410C', label: lavaT(locale).title, desc: lavaT(locale).subtitle, onClick: () => router.push('/lava') }]),
          ...(isKid ? [] : [{ key: 'escape', icon: Swords, tint: '#EDE9FE', fg: '#6D28D9', label: escapeT(locale).title, desc: escapeT(locale).subtitle, onClick: () => router.push('/escape') }]),
          ...(isKid ? [] : [{ key: 'gold', icon: Swords, tint: '#FEF7E0', fg: '#A16207', label: goldT(locale).title, desc: goldT(locale).subtitle, onClick: () => router.push('/gold') }]),
          ...(isKid ? [] : [{ key: 'phone', icon: Languages, tint: '#FFF1E0', fg: '#B45309', label: phoneT(locale).title, desc: phoneT(locale).subtitle, onClick: () => router.push('/phone') }]),
          // Kandır Beni (B1): oyuncular serbest metin yazdığı için çocuk modunda gösterilmez.
          ...(isKid ? [] : [{ key: 'bluff', icon: VenetianMask, tint: '#EEEDFE', fg: '#534AB7', label: bluffT(locale).title, desc: bluffT(locale).subtitle, onClick: () => router.push('/bluff') }]),
        ],
      },
      {
        key: 'audio',
        title: MODE_SECTION_TITLE.audio[locale] ?? MODE_SECTION_TITLE.audio.en,
        cards: [
          { key: 'telaffuz', icon: AudioLines, tint: '#E6F1FB', fg: '#378ADD', label: TELAFFUZ_LABEL[locale] ?? TELAFFUZ_LABEL.en, desc: MODE_DESC.telaffuz[locale] ?? MODE_DESC.telaffuz.en, onClick: () => router.push('/telaffuz') },
          { key: 'clip', icon: Music2, tint: '#EEEDFE', fg: '#534AB7', label: CLIP_LABEL[locale] ?? CLIP_LABEL.en, desc: MODE_DESC.clip[locale] ?? MODE_DESC.clip.en, onClick: () => router.push('/clip') },
        ],
      },
    ];

    // Her oyunun kart rengi / maskotu / emojisi (Lexo & Lexa oyunlar sayfasıyla aynı görünüm — 16 Aralık 2026).
    const LOOK: Record<string, { emoji: string; from: string; to: string; who: 'lexo' | 'lexa'; pose: 'merhaba' | 'mutlu' | 'dusunuyor' | 'bekliyor' }> = {
      multiple_choice: { emoji: '✅', from: '#3B82F6', to: '#1D4ED8', who: 'lexo', pose: 'merhaba' },
      typing: { emoji: '⌨️', from: '#EC4899', to: '#BE185D', who: 'lexa', pose: 'merhaba' },
      listening: { emoji: '🎧', from: '#0EA5E9', to: '#0369A1', who: 'lexo', pose: 'dusunuyor' },
      matching: { emoji: '🔀', from: '#10B981', to: '#047857', who: 'lexa', pose: 'mutlu' },
      wordle: { emoji: '🔡', from: '#F59E0B', to: '#D97706', who: 'lexo', pose: 'merhaba' },
      lingo: { emoji: '🟩', from: '#F43F5E', to: '#E11D48', who: 'lexa', pose: 'mutlu' },
      crossword: { emoji: '🧩', from: '#F97316', to: '#EA580C', who: 'lexo', pose: 'dusunuyor' },
      harf: { emoji: '🔤', from: '#06B6D4', to: '#0E7490', who: 'lexa', pose: 'merhaba' },
      word_chain: { emoji: '🔗', from: '#8B5CF6', to: '#6D28D9', who: 'lexo', pose: 'mutlu' },
      sentence_building: { emoji: '🧱', from: '#84CC16', to: '#4D7C0F', who: 'lexa', pose: 'dusunuyor' },
      fill_blank: { emoji: '✏️', from: '#2FB8A8', to: '#1F8C80', who: 'lexo', pose: 'merhaba' },
      true_false: { emoji: '⚖️', from: '#7B5CD6', to: '#534AB7', who: 'lexa', pose: 'mutlu' },
      sprint: { emoji: '⚡', from: '#EF4444', to: '#B91C1C', who: 'lexo', pose: 'bekliyor' },
      fishing: { emoji: '🎣', from: '#0EA5E9', to: '#1D4ED8', who: 'lexa', pose: 'mutlu' },
      match: { emoji: '🧲', from: '#14B8A6', to: '#0F766E', who: 'lexa', pose: 'mutlu' },
      arena: { emoji: '⚔️', from: '#DC2626', to: '#7F1D1D', who: 'lexo', pose: 'bekliyor' },
      babel: { emoji: '🗼', from: '#2563EB', to: '#1E3A8A', who: 'lexa', pose: 'mutlu' },
      teamlive: { emoji: '🤝', from: '#10B981', to: '#0F766E', who: 'lexa', pose: 'mutlu' },
      lava: { emoji: '🌋', from: '#F97316', to: '#B91C1C', who: 'lexo', pose: 'mutlu' },
      escape: { emoji: '🔐', from: '#8B5CF6', to: '#4C1D95', who: 'lexa', pose: 'mutlu' },
      gold: { emoji: '🪙', from: '#EAB308', to: '#A16207', who: 'lexa', pose: 'mutlu' },
      phone: { emoji: '📞', from: '#F59E0B', to: '#92400E', who: 'lexo', pose: 'mutlu' },
      bluff: { emoji: '🎭', from: '#6366F1', to: '#7E22CE', who: 'lexo', pose: 'dusunuyor' },
      telaffuz: { emoji: '🎙️', from: '#64748B', to: '#334155', who: 'lexo', pose: 'bekliyor' },
      clip: { emoji: '🎵', from: '#A855F7', to: '#7E22CE', who: 'lexa', pose: 'merhaba' },
    };
    const SEC_EMOJI: Record<string, string> = { core: '🎯', puzzle: '🧩', sentence: '💬', speed: '⚡', audio: '🎧' };
    const playLabel = gamesT(locale).play;

    return (
      <div className="mx-auto w-full max-w-4xl p-4 md:p-8 space-y-6 pb-10">
        <GameStyles />
        <div className="text-center">
          <div className="flex justify-center -space-x-3">
            <Mascot who="lexo" pose="merhaba" size={72} className="lx-float" />
            <Mascot who="lexa" pose="mutlu" size={72} className="lx-float" />
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-gray-900 dark:text-white">{t.pageTitle}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">{t.pageSubtitle}</p>
        </div>

        {sections.map((sec) => (
          <section key={sec.key} aria-label={sec.title} className="space-y-3">
            <h2 className="text-xs font-extrabold tracking-wider uppercase text-gray-400 dark:text-slate-500">{SEC_EMOJI[sec.key] ?? '🎮'} {sec.title}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {sec.cards.map((c) => {
                const k = LOOK[c.key] ?? { emoji: '🎮', from: '#6366F1', to: '#4338CA', who: 'lexo' as const, pose: 'merhaba' as const };
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={c.onClick}
                    className="group text-left rounded-2xl p-3.5 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                    style={{ background: `linear-gradient(135deg,${k.from},${k.to})` }}
                  >
                    <span className="flex items-start justify-between">
                      <Mascot who={k.who} pose={k.pose} size={44} />
                      <span className="text-2xl leading-none">{k.emoji}</span>
                    </span>
                    <span className="mt-2 block text-sm font-extrabold leading-tight">{c.label}</span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-white/85 line-clamp-2">{c.desc}</span>
                    <span className="mt-2 inline-block rounded-full bg-white/95 px-3 py-0.5 text-[11px] font-bold" style={{ color: '#2D2A6E' }}>{playLabel} ▶</span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    );
  }

  // ── Boşluk Doldurma: oynanış tarzı seçimi ──
  if (stage === 'fillvariant') {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[70vh]">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-8 w-full max-w-md text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#E4F5EA] flex items-center justify-center mx-auto mb-4">
            <PencilLine className="w-7 h-7 text-[#1D7A46]" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">{t.modeFillBlankLabel}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1 mb-6">{t.fbVariantTitle}</p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                setFillVariant('choice');
                setStage('setup');
              }}
              className="w-full text-left border-2 border-gray-200 dark:border-slate-700 hover:border-[#378ADD] hover:bg-[#E6F1FB] rounded-xl px-4 py-3.5 transition-all"
            >
              <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{t.fbChoiceLabel}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{t.fbChoiceDesc}</p>
            </button>
            <button
              onClick={() => {
                setFillVariant('typing');
                setStage('setup');
              }}
              className="w-full text-left border-2 border-gray-200 dark:border-slate-700 hover:border-[#378ADD] hover:bg-[#E6F1FB] rounded-xl px-4 py-3.5 transition-all"
            >
              <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{t.fbTypingLabel}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{t.fbTypingDesc}</p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Yön seçimi (sadece çoktan seçmeli) ──
  if (stage === 'direction') {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[70vh]">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-8 w-full max-w-md text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#EEEDFE] flex items-center justify-center mx-auto mb-4">
            <ArrowLeftRight className="w-7 h-7 text-[#534AB7]" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">{t.modeMultipleLabel}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1 mb-6">{t.chooseDirectionTitle}</p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                setDirection('word_to_meaning');
                setStage('setup');
              }}
              className="w-full text-left border-2 border-gray-200 dark:border-slate-700 hover:border-[#378ADD] hover:bg-[#E6F1FB] rounded-xl px-4 py-3.5 transition-all"
            >
              <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{t.dirWordToMeaningLabel}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{t.dirWordToMeaningDesc}</p>
            </button>
            <button
              onClick={() => {
                setDirection('meaning_to_word');
                setStage('setup');
              }}
              className="w-full text-left border-2 border-gray-200 dark:border-slate-700 hover:border-[#378ADD] hover:bg-[#E6F1FB] rounded-xl px-4 py-3.5 transition-all"
            >
              <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{t.dirMeaningToWordLabel}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{t.dirMeaningToWordDesc}</p>
            </button>
            <button
              onClick={() => {
                setDirection('definition_to_word');
                setStage('setup');
              }}
              className="w-full text-left border-2 border-gray-200 dark:border-slate-700 hover:border-[#378ADD] hover:bg-[#E6F1FB] rounded-xl px-4 py-3.5 transition-all"
            >
              <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{t.dirDefinitionToWordLabel}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{t.dirDefinitionToWordDesc}</p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Havuz seçimi / Yükleniyor ──
  if (stage === 'setup' || stage === 'loading') {
    const examStr = EXAM_POOL_STR[locale] ?? EXAM_POOL_STR.en;
    const examTotal = examCounts ? Object.values(examCounts).filter((n) => n >= 20).length : 0;
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[70vh]">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-8 w-full max-w-md text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#EEEDFE] flex items-center justify-center mx-auto mb-4">
            <Gamepad2 className="w-7 h-7 text-[#534AB7]" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">{modeTitleOf(gameMode)}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1 mb-6">{t.choosePoolTitle}</p>

          {stage === 'loading' ? (
            <div className="flex flex-col items-center gap-3 text-gray-400 dark:text-slate-500 py-6">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-sm">{t.loadingLabel}</span>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-3">
                {gameMode !== 'word_chain' && (
                  <button
                    onClick={() => start(gameMode, 'general', direction)}
                    className="w-full text-left border-2 border-gray-200 dark:border-slate-700 hover:border-[#378ADD] hover:bg-[#E6F1FB] rounded-xl px-4 py-3.5 transition-all"
                  >
                    <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{t.poolGeneralLabel}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{t.poolGeneralDesc}</p>
                  </button>
                )}
                {!EXAM_UNSUPPORTED_MODES.includes(gameMode) && examCounts !== null && (
                  <div className="w-full text-left border-2 border-indigo-200 dark:border-indigo-900 rounded-xl px-4 py-3.5 bg-indigo-50/50 dark:bg-indigo-950/20">
                    <p className="text-sm font-semibold text-indigo-800 dark:text-indigo-200">🎓 {examStr.label}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{examTotal > 0 ? examStr.desc : examStr.soon}</p>
                    {examTotal > 0 && (
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {Object.keys(examCounts).filter((c) => (examCounts[c] ?? 0) >= 20).map((c) => (
                          <button key={c} onClick={() => start(gameMode, 'general', direction, c)}
                            className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-indigo-700 dark:text-indigo-200 hover:border-indigo-500">
                            {examDisplayName(c)} <span className="block text-[11px] font-normal text-gray-400">{examCounts[c]} {examStr.words}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {direction !== 'definition_to_word' && gameMode !== 'sentence_building' && (
                  <button
                    onClick={() => start(gameMode, 'own', direction)}
                    className="w-full text-left border-2 border-gray-200 dark:border-slate-700 hover:border-[#378ADD] hover:bg-[#E6F1FB] rounded-xl px-4 py-3.5 transition-all"
                  >
                    <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{t.poolOwnLabel}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{t.poolOwnDesc}</p>
                  </button>
                )}
                {/* 23 Ekim 2026, Behçet'in kullanıcı isteği — Cümle Kurma'da
                    Genel Havuz'a ek, tüm gramer konularını kapsayan serbest-
                    metin seçeneği ("Tense" yerine genel bir isim: Gramer
                    Pratiği). Ayrı bir GameMode olduğu için start() farklı
                    mode ile çağrılır; pool parametresi backend'de bu mod
                    için yok sayılır (bkz. games.py next_word branch). */}
                {gameMode === 'sentence_building' && (
                  <button
                    onClick={() => start('grammar_sentence', 'general', direction)}
                    className="w-full text-left border-2 border-gray-200 dark:border-slate-700 hover:border-[#378ADD] hover:bg-[#E6F1FB] rounded-xl px-4 py-3.5 transition-all"
                  >
                    <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{t.modeGrammarLabel}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{t.modeGrammarDesc}</p>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // ── Hata ──
  if (stage === 'error') {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[70vh] gap-4">
        <div className="bg-[#FAEEDA] text-[#854F0B] rounded-2xl px-4 py-3 text-sm max-w-md text-center">
          {errorMsg}
        </div>
        <button
          onClick={() => setStage('mode')}
          className="flex items-center gap-2 bg-[#378ADD] hover:bg-[#2d73c4] text-white rounded-xl px-5 py-2.5 text-sm font-medium transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          {t.playAgainBtn}
        </button>
      </div>
    );
  }

  // ── Bitti ──
  if (stage === 'done') {
    const total = finishResult?.word_count ?? questionNum;
    const correct = finishResult?.correct_count ?? score;
    const xp = finishResult?.xp_earned ?? xpEarned;
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[70vh]">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-10 flex flex-col items-center gap-5 w-full max-w-sm text-center">
          {/* Sonuç ekranı: başarıya göre Lexo sevinir ya da Lexa düşünür. */}
          <Mascot
            who={total > 0 && correct / total >= 0.6 ? 'lexo' : 'lexa'}
            pose={total > 0 && correct / total >= 0.6 ? 'mutlu' : 'dusunuyor'}
            size={110}
          />
          <div>
            <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">{t.doneTitle}</p>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
              {t.doneScoreTpl.replace('{correct}', String(correct)).replace('{total}', String(total))}
            </p>
          </div>
          <div className="w-full rounded-xl p-4 bg-[#EEEDFE] flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-[#534AB7]" />
            <p className="text-sm font-semibold text-[#534AB7]">{t.doneXpTpl.replace('{xp}', String(xp))}</p>
          </div>

          {challengeId && (
            <div
              className={`w-full rounded-xl p-3 text-xs font-medium text-center ${
                challengeSubmitError
                  ? 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                  : challengeSubmitted
                    ? 'bg-[#EAF3DE] text-[#3B6D11]'
                    : 'bg-gray-50 dark:bg-slate-800 text-gray-400 dark:text-slate-500'
              }`}
            >
              {challengeSubmitError || (challengeSubmitted ? t.challengeSubmittedMsg : t.challengeModeHint)}
            </div>
          )}

          <div className="w-full flex flex-col gap-2">
            <button
              onClick={() => setStage('mode')}
              className="w-full flex items-center justify-center gap-2 bg-[#378ADD] hover:bg-[#2d73c4] text-white rounded-xl py-3 text-sm font-medium transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              {t.playAgainBtn}
            </button>
            {challengeId ? (
              <Link href="/friends" className="w-full text-center text-sm text-gray-500 dark:text-slate-400 hover:text-gray-700 hover:dark:text-slate-300 py-2">
                {t.backToChallengesBtn}
              </Link>
            ) : (
              <Link href="/dashboard" className="w-full text-center text-sm text-gray-500 dark:text-slate-400 hover:text-gray-700 hover:dark:text-slate-300 py-2">
                {t.backToDashboardBtn}
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Oynanış: eşleştirme (matching) — current tekil kelime state'i
  // kullanmıyor (matchingItems kullanıyor), bu yüzden tamamen ayrı, erken
  // bir return olarak ele alınıyor; böylece aşağıdaki `current` null-check'i
  // diğer tüm modlar için temiz kalıyor. ──
  if (gameMode === 'matching') {
    if (matchingItems.length === 0) return null;
    return (
      <div className="p-6 flex flex-col items-center gap-6 max-w-2xl mx-auto">
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#EEEDFE] flex items-center justify-center">
              <Gamepad2 className="w-4 h-4 text-[#534AB7]" />
            </div>
            <span className="text-sm font-semibold text-gray-700 dark:text-slate-300">
              {t.questionCounterTpl.replace('{n}', String(questionNum))}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-medium">
            <span className="flex items-center gap-1 text-[#3B6D11]">
              <span className="w-2 h-2 rounded-full bg-[#3B6D11] inline-block" />
              {t.scoreLabel}: {score}
            </span>
            <span className="flex items-center gap-1 text-[#534AB7]">
              <Sparkles className="w-3 h-3" />
              {xpEarned} {t.xpLabel}
            </span>
          </div>
        </div>

        {levelUp !== null && (
          <div className="w-full bg-[#EEEDFE] text-[#534AB7] rounded-xl px-4 py-2 text-sm font-semibold text-center">
            {t.levelUpTpl.replace('{n}', String(levelUp))}
          </div>
        )}

        <p className="w-full text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide text-center">
          {t.matchingPromptLabel}
        </p>

        <div className="w-full grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-2">
            {matchingWordSlots.map((uid) => {
              const item = matchingItems.find((it) => it.uid === uid);
              if (!item) return null;
              const isMatched = matchedUids.includes(uid);
              const isSelected = selectedWordUid === uid;
              const isWrong = wrongPairFlash?.w === uid;
              let cls = 'border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:border-[#378ADD] hover:bg-[#E6F1FB]';
              if (isMatched) cls = 'border-[#3B6D11] bg-[#EAF3DE] text-[#3B6D11] opacity-60 cursor-default';
              else if (isWrong) cls = 'border-red-400 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400';
              else if (isSelected) cls = 'border-[#378ADD] bg-[#E6F1FB] text-[#378ADD]';
              return (
                <button
                  key={uid}
                  onClick={() => handleMatchWordClick(uid)}
                  disabled={isMatched}
                  className={`w-full border-2 rounded-xl px-3 py-3 text-sm font-medium transition-all ${cls}`}
                >
                  {item.word}
                </button>
              );
            })}
          </div>
          <div className="flex flex-col gap-2">
            {matchingMeaningSlots.map((uid) => {
              const item = matchingItems.find((it) => it.uid === uid);
              if (!item) return null;
              const isMatched = matchedUids.includes(uid);
              const isSelected = selectedMeaningUid === uid;
              const isWrong = wrongPairFlash?.m === uid;
              let cls = 'border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:border-[#378ADD] hover:bg-[#E6F1FB]';
              if (isMatched) cls = 'border-[#3B6D11] bg-[#EAF3DE] text-[#3B6D11] opacity-60 cursor-default';
              else if (isWrong) cls = 'border-red-400 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400';
              else if (isSelected) cls = 'border-[#378ADD] bg-[#E6F1FB] text-[#378ADD]';
              return (
                <button
                  key={uid}
                  onClick={() => handleMatchMeaningClick(uid)}
                  disabled={isMatched}
                  className={`w-full border-2 rounded-xl px-3 py-3 text-sm font-medium transition-all ${cls}`}
                >
                  {item.meaning}
                </button>
              );
            })}
          </div>
        </div>

        <button onClick={handleFinish} className="text-xs text-gray-400 dark:text-slate-500 hover:text-gray-600 hover:dark:text-slate-400 underline">
          {t.finishBtn}
        </button>
      </div>
    );
  }

  // ── Oynanış: diğer modlar ──
  if (!current) return null;

  const isWordle = gameMode === 'wordle';
  const isLingo = gameMode === 'lingo';
  const isTyping = gameMode === 'typing';
  const isListening = gameMode === 'listening';
  const isSprint = gameMode === 'sprint';
  const isSentence = gameMode === 'sentence_building';
  const isGrammarSentence = gameMode === 'grammar_sentence';
  const isMultipleChoice = gameMode === 'multiple_choice';
  const isFillBlank = gameMode === 'fill_blank';
  // Seçenekli varyantta backend seçenek göndermediyse (olağan dışı) yazma
  // varyantına düşülür; oyun asla boş ekranda kalmaz (bkz. mobile'daki aynı
  // fillMode hesaplaması).
  const fillMode: 'choice' | 'typing' | null = !isFillBlank
    ? null
    : fillVariant === 'choice' && !(current.options && current.options.length > 0)
      ? 'typing'
      : fillVariant;
  const isTrueFalse = gameMode === 'true_false';
  const isWordChain = gameMode === 'word_chain';
  // fill_blank: current.example yoksa (özellikle general havuzda olabilir)
  // typing moduna düşüldüğü gibi burada da meaning gösterilir (bkz. backend
  // games.py docstring'indeki "fill_blank" bölümü).
  const fillPromptText = isFillBlank && current.example ? buildClozeText(current.example, current.word ?? '') : current.meaning;
  const keyboardRows = user?.learning_lang === 'ar' ? ARABIC_KEYBOARD_ROWS : KEYBOARD_ROWS;
  const activeDirection = current.direction ?? direction;
  const isDefinition = activeDirection === 'definition_to_word';
  const isReverse = !isWordle && (activeDirection === 'meaning_to_word' || isDefinition);

  return (
    <div className="p-6 flex flex-col items-center gap-6 max-w-2xl mx-auto">
      <div className="w-full flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#EEEDFE] flex items-center justify-center">
            <Gamepad2 className="w-4 h-4 text-[#534AB7]" />
          </div>
          <span className="text-sm font-semibold text-gray-700 dark:text-slate-300">
            {t.questionCounterTpl.replace('{n}', String(questionNum))}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="flex items-center gap-1 text-[#3B6D11]">
            <span className="w-2 h-2 rounded-full bg-[#3B6D11] inline-block" />
            {t.scoreLabel}: {score}
          </span>
          <span className="flex items-center gap-1 text-[#534AB7]">
            <Sparkles className="w-3 h-3" />
            {xpEarned} {t.xpLabel}
          </span>
          {isSprint && (
            <span className="flex items-center gap-1 text-[#9A6400]">
              <Zap className="w-3 h-3" />
              {t.sprintTimeLeftTpl.replace('{s}', String(sprintSecondsLeft))}
            </span>
          )}
        </div>
      </div>

      {levelUp !== null && (
        <div className="w-full bg-[#EEEDFE] text-[#534AB7] rounded-xl px-4 py-2 text-sm font-semibold text-center">
          {t.levelUpTpl.replace('{n}', String(levelUp))}
        </div>
      )}

      {isMultipleChoice && (
        <>
          <div className="w-full bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm p-8 text-center">
            <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide mb-3">
              {isDefinition ? t.questionPromptDefinition : isReverse ? t.questionPromptReverse : t.questionPrompt}
            </p>
            <p className="text-4xl font-bold text-gray-900 dark:text-slate-100 tracking-tight">
              {isReverse ? current.meaning : current.word}
            </p>
            {!isReverse && current.example && (
              <p className="text-sm text-gray-400 dark:text-slate-500 mt-3 italic">&ldquo;{current.example}&rdquo;</p>
            )}
          </div>

          <div className="w-full grid grid-cols-1 gap-3">
            {(current.options || []).map((opt) => {
              const correctText = isReverse ? current.word : current.meaning;
              const isCorrectOption = opt.text === correctText;
              const isSelected = opt.id === selectedId;
              const answered = selectedId !== null;

              let cls = 'border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:border-[#378ADD] hover:bg-[#E6F1FB]';
              let icon: React.ReactNode = null;

              if (answered) {
                if (isCorrectOption) {
                  cls = 'border-[#3B6D11] bg-[#EAF3DE] text-[#3B6D11]';
                  icon = <CheckCircle2 className="w-4 h-4 shrink-0 text-[#3B6D11]" />;
                } else if (isSelected) {
                  cls = 'border-red-400 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400';
                  icon = <XCircle className="w-4 h-4 shrink-0 text-red-400 dark:text-red-300" />;
                } else {
                  cls = 'border-gray-100 dark:border-slate-800 text-gray-300 dark:text-slate-600';
                }
              }

              return (
                <button
                  key={opt.id}
                  onClick={() => handleAnswer(opt.id, opt.text)}
                  disabled={answered}
                  className={`w-full flex items-center gap-3 border-2 rounded-xl px-4 py-3.5 text-sm font-medium text-left transition-all ${cls}`}
                >
                  <span className="flex-1">{opt.text}</span>
                  {icon}
                </button>
              );
            })}
          </div>

          {feedback !== null && (
            <p className={`text-sm font-semibold ${feedback ? 'text-[#3B6D11]' : 'text-red-500 dark:text-red-400'}`}>
              {feedback ? t.correctLabel : t.wrongLabel}
            </p>
          )}

          {/* Yanlış cevap sonrası mikro-açıklama (24 Eylül 2026, Madde 4) —
              `isReverse` (anlamdan kelimeye / tanımdan kelimeye) yönünde
              örnek cümle hiçbir yerde gösterilmiyordu (word_to_meaning'de
              yukarıda zaten gösteriliyor, bkz. satır ~2003) — client-trust
              modelinde NextWordResponse.example zaten backend'den geliyor,
              yeni bir backend/LLM çağrısı gerekmedi. */}
          {feedback === false && isReverse && current.example && (
            <div className="w-full flex items-start gap-2.5 rounded-xl bg-[#FFF8E8] dark:bg-amber-500/10 border border-[#FDE9B8] dark:border-amber-500/20 px-3.5 py-3">
              <Lightbulb className="w-4 h-4 text-[#B8860B] dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-[#8A6416] dark:text-amber-300 leading-relaxed">
                <span className="font-semibold">{t.exampleHintLabel}</span> &ldquo;{current.example}&rdquo;
              </p>
            </div>
          )}
        </>
      )}

      {isTrueFalse && (
        <>
          <div className="w-full bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm p-8 text-center">
            <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide mb-3">
              {t.trueFalsePromptLabel}
            </p>
            <p className="text-4xl font-bold text-gray-900 dark:text-slate-100 tracking-tight">{current.word}</p>
            <p className="text-base text-gray-500 dark:text-slate-400 mt-3">= {tfClaimText}</p>
          </div>

          <div className="w-full grid grid-cols-2 gap-3">
            <button
              onClick={() => handleTrueFalseAnswer(true)}
              disabled={selectedId !== null}
              className={`w-full flex items-center justify-center gap-2 border-2 rounded-xl px-4 py-3.5 text-sm font-semibold transition-all ${
                selectedId === 'true'
                  ? feedback
                    ? 'border-[#3B6D11] bg-[#EAF3DE] text-[#3B6D11]'
                    : 'border-red-400 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                  : 'border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:border-[#378ADD] hover:bg-[#E6F1FB]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {t.trueLabel}
            </button>
            <button
              onClick={() => handleTrueFalseAnswer(false)}
              disabled={selectedId !== null}
              className={`w-full flex items-center justify-center gap-2 border-2 rounded-xl px-4 py-3.5 text-sm font-semibold transition-all ${
                selectedId === 'false'
                  ? feedback
                    ? 'border-[#3B6D11] bg-[#EAF3DE] text-[#3B6D11]'
                    : 'border-red-400 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                  : 'border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:border-[#378ADD] hover:bg-[#E6F1FB]'
              }`}
            >
              <XCircle className="w-4 h-4" />
              {t.falseLabel}
            </button>
          </div>

          {feedback !== null && (
            <p className={`text-sm font-semibold ${feedback ? 'text-[#3B6D11]' : 'text-red-500 dark:text-red-400'}`}>
              {feedback ? t.correctLabel : `${t.wrongLabel} — ${t.correctMeaningTpl.replace('{meaning}', current.meaning ?? '')}`}
            </p>
          )}
        </>
      )}

      {isWordle && (
        <>
          {/* İpucu / anlam */}
          <div className="w-full bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm p-6 text-center">
            <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide mb-2">
              {t.hangmanHintLabel}
            </p>
            <p className="text-lg font-semibold text-gray-800 dark:text-slate-200">{current.meaning}</p>
          </div>

          {/* Canlar */}
          <div className="w-full flex items-center justify-center gap-2">
            <span className="text-xs font-medium text-gray-400 dark:text-slate-500 mr-1">{t.livesLabel}</span>
            {Array.from({ length: maxWrongGuesses }).map((_, i) => (
              <Heart
                key={i}
                className={`w-5 h-5 ${
                  i < maxWrongGuesses - wrongGuesses
                    ? 'text-red-400 dark:text-red-300 fill-red-400'
                    : 'text-gray-200 dark:text-slate-700 fill-gray-200'
                }`}
              />
            ))}
          </div>

          {/* Boşluklu kelime gösterimi */}
          <div className="w-full flex items-center justify-center flex-wrap gap-2 py-4">
            {revealed.replace(/\s+/g, '').split('').map((ch, i) => (
              <span
                key={i}
                className={`w-9 h-11 flex items-center justify-center rounded-lg text-xl font-bold uppercase ${
                  ch === '_'
                    ? 'bg-gray-50 dark:bg-slate-800 border-2 border-gray-200 dark:border-slate-700 text-transparent'
                    : 'bg-[#EAF3DE] border-2 border-[#3B6D11]/30 text-[#3B6D11]'
                }`}
              >
                {ch === '_' ? '·' : ch}
              </span>
            ))}
          </div>

          {/* Sonuç rozeti */}
          {roundResult && (
            <div
              className={`w-full rounded-xl px-4 py-3 text-sm font-semibold text-center ${
                roundResult === 'won' ? 'bg-[#EAF3DE] text-[#3B6D11]' : 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'
              }`}
            >
              <p>{roundResult === 'won' ? t.wordleWonTitle : t.wordleLostTitle}</p>
              {roundResult === 'lost' && revealedWord && (
                <p className="mt-1 font-normal">{t.correctWordTpl.replace('{word}', revealedWord)}</p>
              )}
            </div>
          )}

          {/* Klavye */}
          {!roundResult && (
            <div className="w-full flex flex-col items-center gap-2">
              {keyboardRows.map((row, i) => (
                <div key={i} className="flex gap-1.5">
                  {row.split('').map((letter) => {
                    const lower = letter.toLowerCase();
                    const isGuessed = guessedLetters.includes(lower);
                    const isCorrectGuess = isGuessed && revealed.toLowerCase().includes(lower);
                    return (
                      <button
                        key={letter}
                        onClick={() => handleGuessLetter(lower)}
                        disabled={isGuessed || letterBusy}
                        className={`w-8 h-10 sm:w-9 sm:h-11 rounded-lg text-sm font-semibold transition-all ${
                          isGuessed
                            ? isCorrectGuess
                              ? 'bg-[#EAF3DE] text-[#3B6D11] border-2 border-[#3B6D11]/30'
                              : 'bg-gray-100 dark:bg-slate-800 text-gray-300 dark:text-slate-600 border-2 border-gray-100 dark:border-slate-800'
                            : 'bg-white dark:bg-slate-900 border-2 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:border-[#378ADD] hover:bg-[#E6F1FB]'
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>
              ))}
              <button
                onClick={handleWordleSkip}
                className="text-xs text-gray-400 dark:text-slate-500 hover:text-gray-600 hover:dark:text-slate-400 underline mt-1"
              >
                {t.typingSkipBtn}
              </button>
            </div>
          )}

          {/* Denenen harfler */}
          {guessedLetters.length > 0 && (
            <p className="text-xs text-gray-400 dark:text-slate-500 text-center">
              {t.guessedLabel}: {guessedLetters.join(', ').toUpperCase()}
            </p>
          )}
        </>
      )}

      {isLingo && (
        <>
          {/* Bonus Kelime rozeti (27 Kasım 2026, Behçet'in format
              düzeltmesi) -- 12 adımlık sekansta 2 bonus basamak var
              (3x4 sonrası ve 3x5 sonrası), bu turu tamamlarsan ödül 2
              katına çıkar -- bkz. backend LINGO_BONUS_MULTIPLIER. */}
          {lingoIsBonus && !lingoIsFinal && (
            <div className="w-full flex items-center justify-center">
              <span className="inline-flex items-center gap-1.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-bold px-3 py-1.5 rounded-full">
                ✨ {t.lingoBonusLabel}
              </span>
            </div>
          )}

          {/* FİNAL rozeti (27 Kasım 2026) -- dizinin son 4 basamağı
              (4/5/6/7 harfli), ORTAK 120 sn'lik saat + risk/bank seçimi
              burada başlıyor (bkz. backend _lingo_segment). */}
          {lingoIsFinal && (
            <div className="w-full flex items-center justify-center">
              <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-400 to-yellow-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
                🏁 {t.lingoFinalBadgeTpl.replace('{n}', String(lingoWordLength))}
              </span>
            </div>
          )}

          {/* İpucu / anlam -- Lingo'da kullanıcı isteği üzerine anlam
              HER ZAMAN gösterilir (diğer modların aksine, bkz. backend
              NextWordResponse.meaning -- 27 Kasım 2026 notu). */}
          <div className="w-full bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm p-6 text-center">
            <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide mb-2">
              {t.lingoHintLabel}
            </p>
            <p className="text-lg font-semibold text-gray-800 dark:text-slate-200">{current.meaning}</p>
          </div>

          {/* Kasa + kalan hak + süre sayacı (27 Kasım 2026) */}
          <div className="w-full flex items-center justify-center gap-3 flex-wrap">
            {!lingoIsFinal && (
              <span className="text-xs font-medium text-gray-400 dark:text-slate-500">
                {t.lingoPotLabel}: <span className="font-bold text-gray-700 dark:text-slate-200">{lingoPot}</span>
              </span>
            )}
            {lingoIsFinal && lingoFinalPot !== null && (
              <span className="text-xs font-medium text-gray-400 dark:text-slate-500">
                {t.lingoFinalPotLabel}: <span className="font-bold text-amber-600 dark:text-amber-400">{lingoFinalPot}</span>
              </span>
            )}
            {!lingoIsFinal && (
              <span className="text-xs font-medium text-gray-400 dark:text-slate-500">
                {t.lingoGuessesLeftTpl.replace('{n}', String(Math.max(0, lingoMaxGuesses - lingoGuesses.length)))}
              </span>
            )}
            {lingoSecondsLeft !== null && !roundResult && (
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  lingoSecondsLeft <= 3
                    ? 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400'
                    : 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400'
                }`}
              >
                ⏱ {t.lingoTimeLeftTpl.replace('{s}', String(lingoSecondsLeft))}
              </span>
            )}
          </div>

          {/* Tahmin tahtası -- her satır önceki bir tahmin, Wordle tarzı
              renkli geri bildirim (bkz. backend games.py::_lingo_feedback).
              Boş (henüz gönderilmemiş) satırda kilitli (daha önce doğru
              pozisyonda bulunmuş) harfler önden dolu gösterilir -- asıl
              Lingo mekaniği budur, bkz. 123_lingo_game_mode.sql yorumu. */}
          <div className="w-full flex flex-col items-center gap-1.5 py-2">
            {lingoGuesses.map((g, rowIdx) =>
              g.word === '' ? (
                // 27 Kasım 2026 -- süresi geçen deneme (/lingo/timeout),
                // YANLIŞ bir tahmin gibi sayılır ama gösterilecek harf yok.
                <div key={rowIdx} className="flex gap-1.5">
                  <span className="px-4 h-11 flex items-center justify-center rounded-lg text-xs font-bold uppercase bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-500 border-2 border-dashed border-gray-300 dark:border-slate-600">
                    ⏱ {t.lingoTimeoutRowLabel}
                  </span>
                </div>
              ) : (
                <div key={rowIdx} className="flex gap-1.5">
                  {g.word.split('').map((ch, i) => {
                    const fb = g.feedback[i];
                    const cls =
                      fb === 'correct'
                        ? 'bg-[#3B6D11] border-[#3B6D11] text-white'
                        : fb === 'present'
                          ? 'bg-[#C98A1A] border-[#C98A1A] text-white'
                          : 'bg-gray-200 dark:bg-slate-700 border-gray-200 dark:border-slate-700 text-gray-500 dark:text-slate-300';
                    return (
                      <span
                        key={i}
                        className={`w-9 h-11 flex items-center justify-center rounded-lg text-xl font-bold uppercase border-2 ${cls}`}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </div>
              )
            )}
            {!roundResult && (
              <div className="flex gap-1.5">
                {Array.from({ length: lingoWordLength }).map((_, i) => {
                  const lockedChar = lingoLocked[i];
                  const typedChar = lingoInput[i];
                  return (
                    <span
                      key={i}
                      className={`w-9 h-11 flex items-center justify-center rounded-lg text-xl font-bold uppercase border-2 ${
                        lockedChar
                          ? 'bg-[#EAF3DE] border-[#3B6D11]/40 text-[#3B6D11]'
                          : typedChar
                            ? 'border-[#378ADD] text-gray-800 dark:text-slate-100'
                            : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-transparent'
                      }`}
                    >
                      {lockedChar ?? typedChar ?? '·'}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sonuç rozeti -- büyük ödül kazanma/kaybetme (27 Kasım 2026)
              için ayrı, daha belirgin başlıklar kullanılır. */}
          {roundResult && (
            <div
              className={`w-full rounded-xl px-4 py-3 text-sm font-semibold text-center ${
                roundResult === 'won' ? 'bg-[#EAF3DE] text-[#3B6D11]' : 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'
              }`}
            >
              <p>
                {lingoFinalResult === 'grand_prize_won'
                  ? t.lingoGrandPrizeWonTitle
                  : lingoFinalResult === 'grand_prize_lost'
                    ? t.lingoGrandPrizeLostTitle
                    : roundResult === 'won'
                      ? t.lingoWonTitle
                      : t.lingoLostTitle}
              </p>
              {roundResult === 'lost' && revealedWord && (
                <p className="mt-1 font-normal">{t.correctWordTpl.replace('{word}', revealedWord)}</p>
              )}
            </div>
          )}

          {/* Risk/bank seçimi (27 Kasım 2026) -- 6 harfli final kelimesi
              bilindikten sonra, 7 harfliye (büyük ödül) geçmeden önce. */}
          {lingoAwaitingFinalChoice && (
            <div className="w-full bg-amber-50 dark:bg-amber-500/10 border-2 border-amber-300 dark:border-amber-500/30 rounded-2xl p-5 flex flex-col items-center gap-3 text-center">
              <p className="text-sm font-bold text-amber-800 dark:text-amber-300">{t.lingoFinalChoiceTitle}</p>
              <p className="text-xs text-amber-700 dark:text-amber-400">
                {t.lingoFinalChoicePromptTpl.replace('{n}', String(lingoFinalPot ?? 0))}
              </p>
              <div className="w-full flex flex-col gap-2">
                <button
                  onClick={() => handleLingoFinalChoice('risk')}
                  disabled={lingoFinalChoiceBusy}
                  className="w-full bg-[#9F1D53] hover:bg-[#7e1742] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl py-3 text-sm font-bold transition-colors"
                >
                  {t.lingoFinalRiskBtn}
                </button>
                <button
                  onClick={() => handleLingoFinalChoice('bank')}
                  disabled={lingoFinalChoiceBusy}
                  className="w-full bg-white dark:bg-slate-800 border-2 border-amber-400 dark:border-amber-500/40 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl py-3 text-sm font-bold transition-colors"
                >
                  {t.lingoFinalBankBtn}
                </button>
              </div>
            </div>
          )}

          {/* Giriş */}
          {!roundResult && !lingoAwaitingFinalChoice && (
            <div className="w-full flex flex-col gap-3">
              <input
                type="text"
                value={lingoInput}
                onChange={(e) => {
                  setLingoInput(e.target.value.slice(0, lingoWordLength));
                  setLingoInputError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleLingoGuess();
                }}
                disabled={lingoBusy}
                autoFocus
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder={t.lingoInputPlaceholder.replace('{n}', String(lingoWordLength))}
                className="w-full border-2 rounded-xl px-4 py-3.5 text-base text-center font-medium transition-all outline-none border-gray-200 dark:border-slate-700 focus:border-[#378ADD]"
              />

              {lingoInputError && (
                <p className="text-xs text-red-500 dark:text-red-400 text-center">{lingoInputError}</p>
              )}

              {user?.learning_lang === 'ar' && (
                <div className="flex flex-col items-center gap-1.5">
                  {ARABIC_KEYBOARD_ROWS.map((row, i) => (
                    <div key={i} className="flex gap-1">
                      {row.split('').map((letter) => (
                        <button
                          key={letter}
                          type="button"
                          onClick={() => insertArabicCharLingo(letter)}
                          className="w-7 h-9 rounded-md border border-gray-200 dark:border-slate-700 text-sm font-semibold text-gray-800 dark:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                        >
                          {letter}
                        </button>
                      ))}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={backspaceArabicLingo}
                    className="w-16 h-9 rounded-md border border-gray-200 dark:border-slate-700 text-sm font-semibold text-gray-800 dark:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    ⌫
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <button
                  onClick={handleLingoGuess}
                  disabled={lingoInput.trim().length !== lingoWordLength || lingoBusy}
                  className="w-full bg-[#378ADD] hover:bg-[#2d73c4] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl py-3 text-sm font-medium transition-colors"
                >
                  {t.lingoSubmitBtn}
                </button>
                <button
                  onClick={handleLingoSkip}
                  className="w-full text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 rounded-xl py-2 text-sm font-medium transition-colors"
                >
                  {t.typingSkipBtn}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {isFillBlank && fillMode === 'choice' && (
        <>
          <div className="w-full bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm p-8 text-center">
            <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide mb-3">
              {t.fillBlankPromptLabel}
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-slate-100 tracking-tight">{fillPromptText}</p>
            {current.example && current.meaning && (
              <p className="text-sm text-gray-400 dark:text-slate-500 mt-3">
                {t.fbMeaningHintTpl.replace('{meaning}', current.meaning)}
              </p>
            )}
          </div>

          <div className="w-full grid grid-cols-1 gap-3">
            {(current.options || []).map((opt) => {
              const isCorrectOption = opt.text === current.word;
              const isSelected = opt.id === selectedId;
              const answered = selectedId !== null;

              let cls = 'border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:border-[#378ADD] hover:bg-[#E6F1FB]';
              let icon: React.ReactNode = null;

              if (answered) {
                if (isCorrectOption) {
                  cls = 'border-[#3B6D11] bg-[#EAF3DE] text-[#3B6D11]';
                  icon = <CheckCircle2 className="w-4 h-4 shrink-0 text-[#3B6D11]" />;
                } else if (isSelected) {
                  cls = 'border-red-400 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400';
                  icon = <XCircle className="w-4 h-4 shrink-0 text-red-400 dark:text-red-300" />;
                } else {
                  cls = 'border-gray-100 dark:border-slate-800 text-gray-300 dark:text-slate-600';
                }
              }

              return (
                <button
                  key={opt.id}
                  onClick={() => handleAnswer(opt.id, opt.text)}
                  disabled={answered}
                  className={`w-full flex items-center gap-3 border-2 rounded-xl px-4 py-3.5 text-sm font-medium text-left transition-all ${cls}`}
                >
                  <span className="flex-1">{opt.text}</span>
                  {icon}
                </button>
              );
            })}
          </div>

          {feedback !== null && (
            <p className={`text-sm font-semibold ${feedback ? 'text-[#3B6D11]' : 'text-red-500 dark:text-red-400'}`}>
              {feedback ? t.correctLabel : t.wrongLabel}
            </p>
          )}
        </>
      )}

      {(isTyping || isSprint || (isFillBlank && fillMode === 'typing') || isWordChain) && (
        <>
          <div className="w-full bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm p-8 text-center">
            <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide mb-3">
              {isFillBlank ? t.fillBlankPromptLabel : isWordChain ? t.chainPromptLabel : t.typingPromptLabel}
            </p>
            <p className="text-3xl font-bold text-gray-900 dark:text-slate-100 tracking-tight">
              {isFillBlank ? fillPromptText : current.meaning}
            </p>
            {isFillBlank && current.example && current.meaning && (
              <p className="text-sm text-gray-400 dark:text-slate-500 mt-3">
                {t.fbMeaningHintTpl.replace('{meaning}', current.meaning)}
              </p>
            )}
            {isWordChain && chainPrevWord && (
              <p className="text-sm font-semibold text-[#534AB7] mt-3">
                {t.chainPrevWordTpl
                  .replace('{word}', chainPrevWord.toUpperCase())
                  .replace('{letter}', chainPrevWord.slice(-1).toUpperCase())}
              </p>
            )}
          </div>

          <div className="w-full flex flex-col gap-3">
            <input
              type="text"
              value={typedAnswer}
              onChange={(e) => setTypedAnswer(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleTypingSubmit();
              }}
              disabled={typingResult !== null}
              autoFocus
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder={t.typingInputPlaceholder}
              className={`w-full border-2 rounded-xl px-4 py-3.5 text-base text-center font-medium transition-all outline-none ${
                typingResult === 'correct'
                  ? 'border-[#3B6D11] bg-[#EAF3DE] text-[#3B6D11]'
                  : typingResult === 'wrong'
                    ? 'border-red-400 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                    : 'border-gray-200 dark:border-slate-700 focus:border-[#378ADD]'
              }`}
            />

            {user?.learning_lang === 'ar' && typingResult === null && (
              <div className="flex flex-col items-center gap-1.5">
                {ARABIC_KEYBOARD_ROWS.map((row, i) => (
                  <div key={i} className="flex gap-1">
                    {row.split('').map((letter) => (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => insertArabicChar(letter)}
                        className="w-7 h-9 rounded-md border border-gray-200 dark:border-slate-700 text-sm font-semibold text-gray-800 dark:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        {letter}
                      </button>
                    ))}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={backspaceArabic}
                  className="w-16 h-9 rounded-md border border-gray-200 dark:border-slate-700 text-sm font-semibold text-gray-800 dark:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                >
                  ⌫
                </button>
              </div>
            )}

            {typingResult === null && (
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleTypingSubmit}
                  disabled={!typedAnswer.trim()}
                  className="w-full bg-[#378ADD] hover:bg-[#2d73c4] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl py-3 text-sm font-medium transition-colors"
                >
                  {t.typingCheckBtn}
                </button>
                <button
                  onClick={handleSkip}
                  className="w-full text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 rounded-xl py-2 text-sm font-medium transition-colors"
                >
                  {t.typingSkipBtn}
                </button>
              </div>
            )}
          </div>

          {typingResult !== null && (
            <p
              className={`text-sm font-semibold text-center ${
                typingResult === 'correct' ? 'text-[#3B6D11]' : 'text-red-500 dark:text-red-400'
              }`}
            >
              {typingResult === 'correct'
                ? t.correctLabel
                : `${t.wrongLabel} — ${t.correctWordTpl.replace('{word}', current.word ?? '')}`}
            </p>
          )}

          {/* Yanlış cevap sonrası mikro-açıklama (24 Eylül 2026, Madde 4) —
              typing/sprint modunda örnek cümle hiç gösterilmiyordu (sadece
              anlam soru olarak gösteriliyor, bkz. yukarıdaki current.meaning). */}
          {typingResult === 'wrong' && current.example && (
            <div className="w-full flex items-start gap-2.5 rounded-xl bg-[#FFF8E8] dark:bg-amber-500/10 border border-[#FDE9B8] dark:border-amber-500/20 px-3.5 py-3">
              <Lightbulb className="w-4 h-4 text-[#B8860B] dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-[#8A6416] dark:text-amber-300 leading-relaxed">
                <span className="font-semibold">{t.exampleHintLabel}</span> &ldquo;{current.example}&rdquo;
              </p>
            </div>
          )}
        </>
      )}

      {isListening && (
        <>
          <div className="w-full bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm p-8 text-center">
            <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide mb-4">
              {t.listeningPromptLabel}
            </p>
            <button
              type="button"
              onClick={() => current.word && speakWord(current.word)}
              className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-[#E6F1FB] hover:bg-[#d3e7fa] transition-colors"
              aria-label={t.listeningPlayBtn}
            >
              <Volume2 className="w-7 h-7 text-[#378ADD]" />
            </button>
            {current.meaning && <p className="text-xs text-gray-400 dark:text-slate-500 mt-4 italic">{current.meaning}</p>}
          </div>

          <div className="w-full flex flex-col gap-3">
            <input
              type="text"
              value={typedAnswer}
              onChange={(e) => setTypedAnswer(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleTypingSubmit();
              }}
              disabled={typingResult !== null}
              autoFocus
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder={t.typingInputPlaceholder}
              className={`w-full border-2 rounded-xl px-4 py-3.5 text-base text-center font-medium transition-all outline-none ${
                typingResult === 'correct'
                  ? 'border-[#3B6D11] bg-[#EAF3DE] text-[#3B6D11]'
                  : typingResult === 'wrong'
                    ? 'border-red-400 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                    : 'border-gray-200 dark:border-slate-700 focus:border-[#378ADD]'
              }`}
            />

            {user?.learning_lang === 'ar' && typingResult === null && (
              <div className="flex flex-col items-center gap-1.5">
                {ARABIC_KEYBOARD_ROWS.map((row, i) => (
                  <div key={i} className="flex gap-1">
                    {row.split('').map((letter) => (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => insertArabicChar(letter)}
                        className="w-7 h-9 rounded-md border border-gray-200 dark:border-slate-700 text-sm font-semibold text-gray-800 dark:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        {letter}
                      </button>
                    ))}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={backspaceArabic}
                  className="w-16 h-9 rounded-md border border-gray-200 dark:border-slate-700 text-sm font-semibold text-gray-800 dark:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                >
                  ⌫
                </button>
              </div>
            )}

            {typingResult === null && (
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleTypingSubmit}
                  disabled={!typedAnswer.trim()}
                  className="w-full bg-[#378ADD] hover:bg-[#2d73c4] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl py-3 text-sm font-medium transition-colors"
                >
                  {t.typingCheckBtn}
                </button>
                <button
                  onClick={handleSkip}
                  className="w-full text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 rounded-xl py-2 text-sm font-medium transition-colors"
                >
                  {t.typingSkipBtn}
                </button>
              </div>
            )}
          </div>

          {typingResult !== null && (
            <p
              className={`text-sm font-semibold text-center ${
                typingResult === 'correct' ? 'text-[#3B6D11]' : 'text-red-500 dark:text-red-400'
              }`}
            >
              {typingResult === 'correct'
                ? t.correctLabel
                : `${t.wrongLabel} — ${t.correctWordTpl.replace('{word}', current.word ?? '')}`}
            </p>
          )}

          {/* Yanlış cevap sonrası mikro-açıklama (24 Eylül 2026, Madde 4) —
              listening modunda da örnek cümle hiç gösterilmiyordu. */}
          {typingResult === 'wrong' && current.example && (
            <div className="w-full flex items-start gap-2.5 rounded-xl bg-[#FFF8E8] dark:bg-amber-500/10 border border-[#FDE9B8] dark:border-amber-500/20 px-3.5 py-3">
              <Lightbulb className="w-4 h-4 text-[#B8860B] dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-[#8A6416] dark:text-amber-300 leading-relaxed">
                <span className="font-semibold">{t.exampleHintLabel}</span> &ldquo;{current.example}&rdquo;
              </p>
            </div>
          )}
        </>
      )}

      {isSentence && (
        <>
          <div className="w-full bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm p-8 text-center">
            <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide mb-3">
              {t.sentencePromptLabel}
            </p>
            <p className="text-sm text-gray-500 dark:text-slate-400">{current.meaning}</p>
          </div>

          <div className="w-full min-h-[3.5rem] flex flex-wrap items-center gap-2 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3">
            {sentencePicked.length === 0 && (
              <span className="text-xs text-gray-300 dark:text-slate-600">{t.sentenceEmptyHint}</span>
            )}
            {sentencePicked.map((uid) => {
              const tile = sentenceTiles.find((tl) => tl.uid === uid);
              if (!tile) return null;
              return (
                <button
                  key={uid}
                  type="button"
                  disabled={sentenceResult !== null}
                  onClick={() => setSentencePicked((prev) => prev.filter((u) => u !== uid))}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    sentenceResult === null
                      ? 'bg-[#E6F1FB] text-[#378ADD]'
                      : sentenceResult === 'correct'
                        ? 'bg-[#EAF3DE] text-[#3B6D11]'
                        : 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                  }`}
                >
                  {tile.text}
                </button>
              );
            })}
          </div>

          <div className="w-full flex flex-wrap justify-center gap-2">
            {sentenceTiles
              .filter((tl) => !sentencePicked.includes(tl.uid))
              .map((tile) => (
                <button
                  key={tile.uid}
                  type="button"
                  onClick={() => handleSentenceTileClick(tile.uid)}
                  disabled={sentenceResult !== null}
                  className="px-3 py-1.5 rounded-lg border-2 border-gray-200 dark:border-slate-700 text-sm font-medium text-gray-700 dark:text-slate-300 hover:border-[#378ADD] hover:bg-[#E6F1FB] disabled:opacity-40 transition-all"
                >
                  {tile.text}
                </button>
              ))}
          </div>

          <div className="w-full flex items-center justify-center gap-4">
            {sentenceResult === null && sentencePicked.length > 0 && (
              <button
                type="button"
                onClick={() => setSentencePicked([])}
                className="text-xs text-gray-400 dark:text-slate-500 hover:text-gray-600 hover:dark:text-slate-400"
              >
                {t.sentenceResetBtn}
              </button>
            )}
            {sentenceResult === null && (
              <button
                type="button"
                onClick={handleSentenceSkip}
                className="text-xs text-gray-400 dark:text-slate-500 hover:text-gray-600 hover:dark:text-slate-400"
              >
                {t.typingSkipBtn}
              </button>
            )}
          </div>

          {sentenceResult !== null && (
            <p
              className={`text-sm font-semibold text-center ${
                sentenceResult === 'correct' ? 'text-[#3B6D11]' : 'text-red-500 dark:text-red-400'
              }`}
            >
              {sentenceResult === 'correct'
                ? t.correctLabel
                : `${t.wrongLabel} — ${(current.sentence_tokens ?? []).join(/[\u3040-\u30ff\u4e00-\u9fff]/.test((current.sentence_tokens ?? []).join('')) ? '' : ' ')}`}
            </p>
          )}
        </>
      )}

      {isGrammarSentence && (
        <>
          <div className="w-full bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm p-8 text-center">
            <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide mb-3">
              {t.grammarPromptLabel}
            </p>
            <p className="text-lg font-semibold text-gray-900 dark:text-slate-100 leading-relaxed">
              {current.prompt_sentence}
            </p>
            {current.word_hints && dedupeWordHints(current.word_hints).length > 0 && (
              <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                {dedupeWordHints(current.word_hints).map((hint, i) => (
                  <span
                    key={i}
                    className="text-xs bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-slate-400 rounded-lg px-2 py-1"
                    title={hint.translation}
                  >
                    {hint.phrase} <span className="text-gray-400 dark:text-slate-500">— {hint.translation}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="w-full flex flex-col gap-3">
            <textarea
              value={grammarSentenceInput}
              onChange={(e) => setGrammarSentenceInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleGrammarSentenceSubmit();
                }
              }}
              disabled={grammarSentenceResult !== null}
              autoFocus
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder={t.grammarInputPlaceholder}
              rows={2}
              className={`w-full border-2 rounded-xl px-4 py-3.5 text-base leading-relaxed transition-all outline-none resize-none ${
                grammarSentenceResult === 'correct'
                  ? 'border-[#3B6D11] bg-[#EAF3DE] text-[#3B6D11]'
                  : grammarSentenceResult === 'wrong'
                    ? 'border-red-400 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                    : 'border-gray-200 dark:border-slate-700 focus:border-[#378ADD]'
              }`}
            />

            {grammarSentenceResult === null && (
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleGrammarSentenceSubmit}
                  disabled={!grammarSentenceInput.trim()}
                  className="w-full bg-[#378ADD] hover:bg-[#2d73c4] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl py-3 text-sm font-medium transition-colors"
                >
                  {t.typingCheckBtn}
                </button>
                <button
                  onClick={handleGrammarSentenceSkip}
                  className="w-full text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 rounded-xl py-2 text-sm font-medium transition-colors"
                >
                  {t.typingSkipBtn}
                </button>
              </div>
            )}
          </div>

          {grammarSentenceResult !== null && (
            <p
              className={`text-sm font-semibold text-center ${
                grammarSentenceResult === 'correct' ? 'text-[#3B6D11]' : 'text-red-500 dark:text-red-400'
              }`}
            >
              {grammarSentenceResult === 'correct'
                ? t.correctLabel
                : `${t.wrongLabel} — ${t.grammarCorrectSentenceTpl.replace('{sentence}', current.correct_sentence ?? '')}`}
            </p>
          )}
        </>
      )}

      <button onClick={handleFinish} className="text-xs text-gray-400 dark:text-slate-500 hover:text-gray-600 hover:dark:text-slate-400 underline">
        {t.finishBtn}
      </button>
    </div>
  );
}
