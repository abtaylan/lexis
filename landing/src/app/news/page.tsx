import type { Metadata } from 'next';
import { NewsList } from '@/components/news/NewsList';
import { asLang, asLevel, fetchNewsList } from '@/lib/news';

export const metadata: Metadata = {
  title: 'News in Lexis — Easy news at your level',
  description: 'Short news in 13 languages and 3 levels. Read, listen and learn new words. Seviyene göre kısa haberler.',
  alternates: { canonical: '/news' },
};

export default async function NewsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const lang = asLang(q.lang);
  const level = asLevel(q.level);
  const page = Math.min(500, Math.max(1, Math.floor(Number(q.page)) || 1));
  const data = await fetchNewsList(lang, level, page);
  return <NewsList lang={lang} level={level} page={page} items={data?.items ?? null} hasMore={data?.has_more ?? false} />;
}
