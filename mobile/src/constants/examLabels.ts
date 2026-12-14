import type { ExamType } from '@/api/types';

// Gorev 4 (1 Aralik 2026): sinav kodu -> gorunen ad. Sinav adlari ozel isim oldugu icin
// dilden bagimsizdir. Hangi sinavlarin listelenecegini backend belirler
// (GET /exams/exam-types, kullanicinin ogrendigi dile gore) -- bu dosya sadece etiket tutar.
export const EXAM_DISPLAY_NAMES: Record<ExamType, string> = {
  yds: 'YDS',
  yokdil: 'YÖKDİL',
  ielts: 'IELTS',
  toefl: 'TOEFL',
  placement: 'Placement',
  goethe: 'Goethe-Zertifikat',
  testdaf: 'TestDaF',
  dele: 'DELE',
  siele: 'SIELE',
  delf: 'DELF/DALF',
  tcf: 'TCF',
  cils: 'CILS',
  celi: 'CELI',
  caple: 'CAPLE',
  celpe_bras: 'Celpe-Bras',
  torfl: 'TORFL',
  arabic_prof: 'Arabic Proficiency',
  jlpt: 'JLPT',
  topik: 'TOPIK',
  hsk: 'HSK',
  nt2: 'NT2',
};

export function examDisplayName(type: string): string {
  return EXAM_DISPLAY_NAMES[type as ExamType] ?? type.toUpperCase();
}

// Secilebilir (placement haric) tum sinavlar -- admin filtreleri icin.
export const EXAM_TYPE_OPTIONS: { value: ExamType; label: string }[] = (
  Object.keys(EXAM_DISPLAY_NAMES) as ExamType[]
)
  .filter((t) => t !== 'placement')
  .map((t) => ({ value: t, label: EXAM_DISPLAY_NAMES[t] }));

// Backend listesinden placement haric sinav kodlarini cikarir (sira backend'in sirasidir).
export function selectableExamTypes(infos: { exam_type: ExamType }[] | undefined | null): ExamType[] {
  return (infos ?? []).map((i) => i.exam_type).filter((t) => t !== 'placement');
}

// "Diğer Sınavlar": YDS ve YÖKDİL kendi deneme ekranlarına sahip olduğu için listeden hariç tutulur.
export function otherExamTypes(infos: { exam_type: ExamType }[] | undefined | null): ExamType[] {
  return selectableExamTypes(infos).filter((t) => t !== 'yds' && t !== 'yokdil');
}
