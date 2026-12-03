// lib/latestEpisode.ts — landing'deki Lexo & Lexa videosu için yayındaki en son
// bölümün YouTube ID'si. Sunucuda (build/ISR) çalışır; hata olursa ilk bölüme döner.
import { LEXO_LEXA_EPISODE_ID } from '@/lib/lexoLexaStrings';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://lexis-production-6a53.up.railway.app';

export async function getLatestEpisodeId(): Promise<string> {
  try {
    const res = await fetch(`${API_URL}/api/v1/cartoon/public/latest`, { next: { revalidate: 600 } });
    if (!res.ok) return LEXO_LEXA_EPISODE_ID;
    const data = (await res.json()) as { youtube_url?: string | null };
    const m = data.youtube_url?.match(/(?:shorts\/|v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : LEXO_LEXA_EPISODE_ID;
  } catch {
    return LEXO_LEXA_EPISODE_ID;
  }
}
