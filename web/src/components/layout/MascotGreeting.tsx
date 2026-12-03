// components/layout/MascotGreeting.tsx — Madde 3 (Görsel/GUI), "maskot/
// avatar sistemi" (24 Eylül 2026). Dashboard'ın en üstünde, günün
// durumuna (bugünkü hedef ilerlemesi + seri) göre ruh hali değişen bir
// maskot + konuşma balonu. CefrBadge/XPBar/DailyWordCard/StreakHeatmap
// ile aynı yerde yaşıyor ama onlardan farklı olarak kendi veri çekmiyor —
// dashboard zaten sahip olduğu `stats`'ı prop olarak geçiyor (aynı
// GET /stats çağrısının tekrarını önlemek için).
'use client';

import { type MascotMood } from './Mascot';
import { LexoMascot } from './LexoMascot';
import { useLocale, type Locale } from '@/lib/i18n';

interface MascotGreetingProps {
  streak: number;
  todayAdded: number;
  dailyGoal: number;
}

const L: Partial<Record<Locale, { celebrate: string; happy: string; idle: string; sad: string }>> = {
  tr: {
    celebrate: 'Harika! Bugünkü hedefini tamamladın. 🎉',
    happy: 'Güzel gidiyorsun, böyle devam!',
    idle: `Serin ${'{streak}'} günde — bugün de bir kelime ekleyelim mi?`,
    sad: 'Bugün henüz başlamadın. Küçük bir adım at, ben yardım edeyim!',
  },
  en: {
    celebrate: "Nice! You've hit today's goal. 🎉",
    happy: "You're doing great, keep it up!",
    idle: `{streak}-day streak going — add a word today too?`,
    sad: "You haven't started today. One small step — I'll cheer you on!",
  },
  nl: {
    celebrate: "Mooi! Je hebt het doel van vandaag gehaald. 🎉",
    happy: "Je doet het geweldig, ga zo door!",
    idle: `{streak} dagen op rij — voeg vandaag ook een woord toe?`,
    sad: "Je bent vandaag nog niet begonnen. Eén kleine stap — ik moedig je aan!",
  },
  ko: {
    celebrate: "잘했어요! 오늘 목표를 달성했어요. 🎉",
    happy: "아주 잘하고 있어요, 계속 힘내세요!",
    idle: `{streak}일 연속 학습 중 — 오늘도 단어를 추가해 볼까요?`,
    sad: "오늘은 아직 시작하지 않았어요. 작은 한 걸음 — 응원할게요!",
  },
  zh: {
    celebrate: "太棒了！你达成了今天的目标。🎉",
    happy: "你做得很好，继续保持！",
    idle: `已连续学习 {streak} 天——今天也添加一个单词吧？`,
    sad: "你今天还没开始。迈出小小一步——我为你加油！",
  },
};

function moodFor(streak: number, todayAdded: number, dailyGoal: number): MascotMood {
  if (dailyGoal > 0 && todayAdded >= dailyGoal) return 'celebrate';
  if (todayAdded > 0) return 'happy';
  if (streak > 0) return 'idle';
  return 'sad';
}

export function MascotGreeting({ streak, todayAdded, dailyGoal }: MascotGreetingProps) {
  const { locale } = useLocale();
  const t = L[locale] ?? L.tr!;
  const mood = moodFor(streak, todayAdded, dailyGoal);
  const message = t[mood].replace('{streak}', String(streak));

  return (
    <div className="rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 flex items-center gap-3">
      <LexoMascot mood={mood} size={56} className="shrink-0" />
      <div className="relative flex-1 rounded-2xl rounded-tl-sm bg-gray-50 dark:bg-slate-800/70 px-3.5 py-2.5">
        <p className="text-sm text-gray-700 dark:text-slate-200 leading-snug">{message}</p>
      </div>
    </div>
  );
}
