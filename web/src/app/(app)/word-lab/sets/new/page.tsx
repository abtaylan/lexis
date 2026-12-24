'use client';

// app/(app)/word-lab/sets/new/page.tsx — yeni kelime seti. Mobil: mobile/src/app/(app)/word-set-new.tsx
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { useAuth } from '@/store/auth';
import { fmtWS, wordSetT } from '@/lib/wordSetStrings';
import { wordSetsApi } from '@/lib/wordSetsApi';
import { parseWordList } from '@/lib/wordSetParse';
import { WSLabel, WSFileLoad, WSLangPicker, WSPage, WS_BTN, WS_INPUT } from '@/components/wordsets/WSUI';

function NewSet() {
  const { locale } = useLocale();
  const s = wordSetT(locale);
  const router = useRouter();
  const qc = useQueryClient();
  const { user } = useAuth();
  const planId = useSearchParams().get('plan');
  const learn = user?.learning_lang || 'en';
  const [name, setName] = useState('');
  const [src, setSrc] = useState<string>(learn);
  const [tgt, setTgt] = useState<string>(learn === locale ? (locale === 'en' ? 'tr' : 'en') : locale);
  const [text, setText] = useState('');
  const cards = parseWordList(text);
  const create = useMutation({
    mutationFn: () => wordSetsApi.create({ name: name.trim(), source_lang: src, target_lang: tgt, plan_id: planId, items: cards }),
    onSuccess: (r) => { qc.invalidateQueries({ queryKey: ['ws-list'] }); router.replace(`/word-lab/sets/${r.id}`); },
  });
  return (
    <WSPage title={s.newSet}>
      <WSLabel>{s.setName}</WSLabel>
      <input className={WS_INPUT} value={name} onChange={(e) => setName(e.target.value)} placeholder={s.setName} />
      <WSLabel>{s.wordLang}</WSLabel>
      <WSLangPicker value={src} onChange={setSrc} />
      <WSLabel>{s.meaningLang}</WSLabel>
      <WSLangPicker value={tgt} onChange={setTgt} />
      <WSLabel>{s.importTitle}</WSLabel>
      <p className="mb-1.5 text-xs text-gray-500 dark:text-slate-400">{s.importHint}</p>
      <div className="mb-2"><WSFileLoad label={s.fileBtn} onText={(t) => setText(t)} /></div>
      <textarea className={`${WS_INPUT} min-h-[140px]`} value={text} onChange={(e) => setText(e.target.value)} placeholder={'apple - elma\nbook - kitap'} />
      {cards.length > 0 ? <p className="mt-1.5 text-sm font-bold text-emerald-600">{fmtWS(s.importFound, { n: cards.length })}</p> : null}
      <div className="mt-5">
        <button className={WS_BTN} disabled={!name.trim() || src === tgt || create.isPending} onClick={() => create.mutate()}>{s.create}</button>
      </div>
    </WSPage>
  );
}

export default function NewSetPage() {
  return <Suspense fallback={null}><NewSet /></Suspense>;
}
