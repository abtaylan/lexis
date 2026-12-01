'use client';

// app/(app)/crossword/page.tsx — "Çengel Bulmaca" seviye listesi sayfası
// (18 Kasım 2026 kullanıcı isteği). mobile/src/app/(app)/crossword.tsx ile
// AYNI desen/davranış — 200 sabit seviye, 4 kademe, ilerleme kullanıcının
// genel kelime seviyesinden BAĞIMSIZ (her zaman 1'den başlar), seviyeler
// sırayla açılır.
//
// 23 Kasım 2026 kullanıcı isteği ("bu oyunu çeşitlendirecez ... bulmacaya
// girince 3 seçenek olacak"): üstte bir mod seçici (standard/reverse/
// own_pool, bkz. CrosswordMode) eklendi — her modun KENDİ ilerlemesi var
// (bkz. backend user_crossword_progress.mode), o yüzden mod değişince
// seviyeler yeniden çekilir (current_level moda göre farklı olabilir).
// mobile/src/app/(app)/crossword.tsx ile birebir aynı davranış.

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookMarked, CheckCircle2, Lock, Loader2, Puzzle, Repeat } from 'lucide-react';
import { crosswordApi } from '@/lib/api';
import type { CrosswordLevelsResponse, CrosswordMode } from '@/types';
import { useLocale, type Locale } from '@/lib/i18n';

const MODES: CrosswordMode[] = ['standard', 'reverse', 'own_pool'];

const MODE_ICONS: Record<CrosswordMode, typeof Puzzle> = {
  standard: Puzzle,
  reverse: Repeat,
  own_pool: BookMarked,
};

const L: Partial<Record<Locale, Record<string, string>>> = {
  tr: {
    title: 'Çengel Bulmaca',
    subtitle: 'Kelimeleri bul, bulmacayı tamamla, XP kazan.',
    error: 'Bir şeyler ters gitti.',
    completeBonusTpl: 'Bulmaca bonusu: +{xp} XP',
    modeStandardLabel: 'Standart',
    modeReverseLabel: 'Ters',
    modeOwnPoolLabel: 'Kelimelerim',
    modeStandardDesc: 'Türkçe ipucundan İngilizce kelimeyi bul.',
    modeReverseDesc: 'İngilizce ipucundan Türkçe karşılığını bul.',
    modeOwnPoolDesc: 'Kelimelerim listendeki kendi kelimelerinle bulmaca çöz.',
    ownPoolNotEnough: 'Bu mod için Kelimelerim listende bu dil çiftinde en az 3 kelime olması gerekiyor. Önce birkaç kelime ekle.',
  },
  en: {
    title: 'Hook Crossword',
    subtitle: 'Find the words, finish the puzzle, earn XP.',
    error: 'Something went wrong.',
    completeBonusTpl: 'Puzzle bonus: +{xp} XP',
    modeStandardLabel: 'Standard',
    modeReverseLabel: 'Reverse',
    modeOwnPoolLabel: 'My Words',
    modeStandardDesc: 'Find the English word from the Turkish clue.',
    modeReverseDesc: 'Find the Turkish word from the English clue.',
    modeOwnPoolDesc: 'Solve puzzles made from your own My Words list.',
    ownPoolNotEnough: 'This mode needs at least 3 words in your My Words list for this language pair. Add a few words first.',
  },
  nl: {
    title: 'Hook-kruiswoordpuzzel',
    subtitle: 'Vind de woorden, maak de puzzel af en verdien XP.',
    error: 'Er is iets misgegaan.',
    completeBonusTpl: 'Puzzelbonus: +{xp} XP',
    modeStandardLabel: 'Standaard',
    modeReverseLabel: 'Omgekeerd',
    modeOwnPoolLabel: 'Mijn woorden',
    modeStandardDesc: 'Vind het Engelse woord bij de Turkse aanwijzing.',
    modeReverseDesc: 'Vind het Turkse woord bij de Engelse aanwijzing.',
    modeOwnPoolDesc: 'Los puzzels op die zijn gemaakt van je eigen lijst Mijn woorden.',
    ownPoolNotEnough: 'Voor deze modus heb je minstens 3 woorden in je lijst Mijn woorden nodig voor dit taalpaar. Voeg eerst een paar woorden toe.',
  },
  ko: {
    title: '훅 크로스워드',
    subtitle: '단어를 찾고 퍼즐을 완성해 XP를 얻으세요.',
    error: '문제가 발생했습니다.',
    completeBonusTpl: '퍼즐 보너스: +{xp} XP',
    modeStandardLabel: '기본',
    modeReverseLabel: '반대로',
    modeOwnPoolLabel: '내 단어',
    modeStandardDesc: '터키어 단서를 보고 영어 단어를 찾으세요.',
    modeReverseDesc: '영어 단서를 보고 터키어 단어를 찾으세요.',
    modeOwnPoolDesc: '내 단어 목록으로 만든 퍼즐을 푸세요.',
    ownPoolNotEnough: '이 모드는 이 언어 쌍의 내 단어 목록에 단어가 최소 3개 필요합니다. 먼저 단어를 몇 개 추가하세요.',
  },
  zh: {
    title: 'Hook 填字游戏',
    subtitle: '找出单词、完成谜题，赚取 XP。',
    error: '出了点问题。',
    completeBonusTpl: '谜题奖励：+{xp} XP',
    modeStandardLabel: '标准',
    modeReverseLabel: '反向',
    modeOwnPoolLabel: '我的单词',
    modeStandardDesc: '根据土耳其语线索找出英语单词。',
    modeReverseDesc: '根据英语线索找出土耳其语单词。',
    modeOwnPoolDesc: '用你自己的“我的单词”列表来解谜。',
    ownPoolNotEnough: '此模式需要该语言组合的“我的单词”列表中至少有 3 个单词。请先添加几个单词。',
  },
};

function errorDetail(err: unknown): string {
  const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
  return typeof detail === 'string' ? detail : '';
}

export default function CrosswordLevelsPage() {
  const { locale } = useLocale();
  const t = L[locale] ?? L.tr!;
  const modeLabel: Record<CrosswordMode, string> = {
    standard: t.modeStandardLabel,
    reverse: t.modeReverseLabel,
    own_pool: t.modeOwnPoolLabel,
  };
  const modeDesc: Record<CrosswordMode, string> = {
    standard: t.modeStandardDesc,
    reverse: t.modeReverseDesc,
    own_pool: t.modeOwnPoolDesc,
  };

  const [mode, setMode] = useState<CrosswordMode>('standard');
  const [data, setData] = useState<CrosswordLevelsResponse | null>(null);
  const [error, setError] = useState('');

  const load = useCallback((m: CrosswordMode) => {
    setData(null);
    setError('');
    crosswordApi
      .levels(m)
      .then(setData)
      .catch((err) => setError(errorDetail(err) || t.error));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load(mode);
  }, [load, mode]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Link
          href="/game"
          className="w-9 h-9 rounded-full flex items-center justify-center bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700"
        >
          <ArrowLeft className="w-4.5 h-4.5" />
        </Link>
        <div className="flex items-center gap-2">
          <Puzzle className="w-5 h-5 text-[#534AB7] dark:text-[#8B82E8]" />
          <h1 className="text-lg font-bold text-gray-900 dark:text-slate-100">{t.title}</h1>
        </div>
      </div>
      <p className="text-sm text-gray-400 dark:text-slate-500 -mt-3">{t.subtitle}</p>

      <div className="flex flex-wrap gap-2 -mt-2">
        {MODES.map((m) => {
          const Icon = MODE_ICONS[m];
          const isActive = m === mode;
          return (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-[#E6F1FB] text-[#378ADD]'
                  : 'text-gray-400 dark:text-slate-500 hover:bg-gray-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {modeLabel[m]}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-gray-400 dark:text-slate-500 -mt-3">{modeDesc[mode]}</p>
      {mode === 'own_pool' && (
        <p className="text-xs italic text-gray-400 dark:text-slate-500 -mt-3">{t.ownPoolNotEnough}</p>
      )}

      {!data && !error && (
        <div className="flex items-center justify-center py-16 text-gray-400 dark:text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      )}

      {error && <p className="text-sm text-red-500 text-center">{error}</p>}

      {data &&
        data.tiers.map((tier) => {
          const levels = Array.from({ length: tier.level_to - tier.level_from + 1 }, (_, i) => tier.level_from + i);
          return (
            <div
              key={tier.name}
              className="rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4"
            >
              <div className="flex items-baseline justify-between mb-1">
                <h2 className="text-sm font-bold text-gray-900 dark:text-slate-100">{tier.name}</h2>
                <span className="text-xs text-gray-400 dark:text-slate-500">
                  {tier.level_from}–{tier.level_to}
                </span>
              </div>
              <p className="text-xs text-[#534AB7] dark:text-[#8B82E8] mb-3">
                {t.completeBonusTpl.replace('{xp}', String(tier.completion_xp))}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {levels.map((level) => {
                  const isLocked = level > data.current_level;
                  const isCurrent = level === data.current_level;
                  const isDone = level < data.current_level;

                  const base = 'w-11 h-9 rounded-lg border text-xs font-bold flex items-center justify-center gap-1 transition-colors';
                  const cls = isCurrent
                    ? `${base} bg-[#378ADD] border-[#378ADD] text-white`
                    : isDone
                      ? `${base} bg-[#EAF3DE] border-[#3B6D11]/30 text-[#3B6D11] hover:bg-[#dfeccb]`
                      : isLocked
                        ? `${base} bg-gray-50 dark:bg-slate-800 border-gray-100 dark:border-slate-700 text-gray-300 dark:text-slate-600 opacity-60 cursor-not-allowed`
                        : `${base} bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:border-[#378ADD] hover:bg-[#E6F1FB]`;

                  if (isLocked) {
                    return (
                      <div key={level} className={cls}>
                        <Lock className="w-3 h-3" />
                        {level}
                      </div>
                    );
                  }
                  return (
                    <Link key={level} href={`/crossword/${level}?mode=${mode}`} className={cls}>
                      {isDone && <CheckCircle2 className="w-3 h-3" />}
                      {level}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
    </div>
  );
}
