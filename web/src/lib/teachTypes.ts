// lib/teachTypes.ts — ödev türleri ve word_set dışındaki türlerin hedef sayfaları.
import type { TeachKey } from './teachStrings';
import type { TeachType } from './teachApi';

export const TYPE_KEY: Record<TeachType, TeachKey> = {
  word_set: 'tWordSet', exam_set: 'tExam', game: 'tGame', lesson: 'tLesson', essay: 'tEssay', book: 'tBook',
};

export interface TeachTarget { path: string; key?: TeachKey; label?: string }

export const TARGETS: Record<Exclude<TeachType, 'word_set'>, TeachTarget[]> = {
  exam_set: [{ path: '/mock/yds', label: 'YDS' }, { path: '/mock/yokdil', label: 'YÖKDİL' }, { path: '/exams', key: 'exams' }],
  game: [{ path: '/game', key: 'gWords' }, { path: '/harf', key: 'gLetters' }, { path: '/match', key: 'gMatch' }],
  lesson: [{ path: '/exam-grammar', key: 'tLesson' }],
  essay: [{ path: '/essay', key: 'tEssay' }],
  book: [{ path: '/digital-book', key: 'tBook' }, { path: '/lexo-lexa', label: 'Lexo & Lexa' }],
};

/** Öğrenci ödevi açarken yalnızca bilinen uygulama içi adreslere gidilir. */
export const isKnownTarget = (path: string | undefined): path is string =>
  !!path && Object.values(TARGETS).some((list) => list.some((x) => x.path === path));
