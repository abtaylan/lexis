'use client';

// Zorlanılan kelimeler: kelime seti ödevlerinde ilk denemede en çok yanlış yapılanlar.
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { AnalyticsView } from '@/components/teach/AnalyticsView';
import { Note, Panel } from '@/components/teach/ui';

export default function TeachHardWordsPage() {
  const c = teachClassT(useLocale().locale);
  return (
    <AnalyticsView>
      {(d) => d.hard_words.length === 0 ? <Panel><Note>{c.noHardWords}</Note></Panel> : (
        <Panel>
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-slate-400"><th className="py-2">{c.word}</th><th>{c.meaning}</th><th>{c.wrongBy}</th></tr></thead>
            <tbody>
              {d.hard_words.map((w) => (
                <tr key={`${w.term}-${w.meaning}`} className="border-t border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  <td className="py-2 font-semibold">{w.term}</td>
                  <td>{w.meaning}</td>
                  <td>{w.wrong}/{w.attempted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
    </AnalyticsView>
  );
}
