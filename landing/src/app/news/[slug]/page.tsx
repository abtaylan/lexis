import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NewsReader } from '@/components/news/NewsReader';
import { asLang, asLevel, fetchNewsArticle } from '@/lib/news';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, q] = await Promise.all([params, searchParams]);
  const a = await fetchNewsArticle(slug, asLang(q.lang));
  if (!a?.title) return { title: 'News in Lexis' };
  const description = a.levels['1']?.text[0];
  return {
    title: `${a.title} — News in Lexis`,
    description,
    alternates: { canonical: `/news/${slug}` },
    openGraph: { title: a.title, description, type: 'article', siteName: 'Lexis', images: ['/og-image.png'] },
  };
}

export default async function NewsArticlePage({ params, searchParams }: Props) {
  const [{ slug }, q] = await Promise.all([params, searchParams]);
  const article = await fetchNewsArticle(slug, asLang(q.lang));
  if (!article) notFound();
  return <NewsReader key={`${article.slug}-${article.lang}`} article={article} initialLevel={asLevel(q.level)} />;
}
