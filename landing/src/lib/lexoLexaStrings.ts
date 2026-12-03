// lexoLexaStrings.ts — landing "Lexo & Lexa ile tanış" bölümü metinleri (3 Aralık 2026).
// i18n.tsx sözlüğünü şişirmemek için ayrı dosya; 13 dil, aynı Locale tipi.
import type { Locale } from './i18n';

export interface LexoLexaLandingStrings {
  kicker: string;
  title: string;
  subtitle: string;
  lexoRole: string;
  lexoDesc: string;
  lexaRole: string;
  lexaDesc: string;
  watchEp: string;
  channel: string;
  daily: string;
  play: string;
}

export const LEXO_LEXA_YOUTUBE_URL = 'https://www.youtube.com/@lexiswordsapp';
// İlk bölüm (S01E01 "The Treasure Nobody Wanted") — YouTube Shorts
export const LEXO_LEXA_EPISODE_ID = 'J2id8OeW-tc';

export const LEXO_LEXA_LANDING: Record<Locale, LexoLexaLandingStrings> = {
  tr: { kicker: 'YENİ ÇİZGİ FİLM', title: 'Lexo & Lexa ile tanış', subtitle: 'Her gün yeni bir bölüm: eğlenceli hikâyeler, saklı kelimeler. İzle, kelimeleri yakala, uygulamada pekiştir.', lexoRole: 'Abi', lexoDesc: 'Meraklı, sürekli yeni kelimelerin peşinde.', lexaRole: 'Kardeş', lexaDesc: 'Akıllı küçük kardeş, kahkahanın sonuncusu hep o.', watchEp: 'İlk bölümü izle', channel: "YouTube'da tüm bölümler", daily: 'Her gün yeni bölüm', play: 'Videoyu oynat' },
  en: { kicker: 'NEW CARTOON SERIES', title: 'Meet Lexo & Lexa', subtitle: 'A new episode every day: funny stories with hidden words. Watch, spot the words, then lock them in with the app.', lexoRole: 'Big brother', lexoDesc: 'Curious and always chasing new words.', lexaRole: 'Little sister', lexaDesc: 'The clever little sister who always has the last laugh.', watchEp: 'Watch the first episode', channel: 'All episodes on YouTube', daily: 'A new episode every day', play: 'Play video' },
  de: { kicker: 'NEUE ZEICHENTRICKSERIE', title: 'Lerne Lexo & Lexa kennen', subtitle: 'Jeden Tag eine neue Folge: lustige Geschichten mit versteckten Wörtern. Anschauen, Wörter finden, in der App festigen.', lexoRole: 'Großer Bruder', lexoDesc: 'Neugierig und immer auf der Jagd nach neuen Wörtern.', lexaRole: 'Kleine Schwester', lexaDesc: 'Die clevere kleine Schwester, die zuletzt lacht.', watchEp: 'Erste Folge ansehen', channel: 'Alle Folgen auf YouTube', daily: 'Jeden Tag eine neue Folge', play: 'Video abspielen' },
  fr: { kicker: 'NOUVELLE SÉRIE ANIMÉE', title: 'Découvre Lexo & Lexa', subtitle: 'Un nouvel épisode chaque jour : des histoires drôles pleines de mots cachés. Regarde, repère les mots, puis retiens-les dans l’appli.', lexoRole: 'Grand frère', lexoDesc: 'Curieux, toujours à la chasse aux nouveaux mots.', lexaRole: 'Petite sœur', lexaDesc: 'La petite sœur maligne qui rit toujours la dernière.', watchEp: 'Voir le premier épisode', channel: 'Tous les épisodes sur YouTube', daily: 'Un nouvel épisode chaque jour', play: 'Lire la vidéo' },
  es: { kicker: 'NUEVA SERIE ANIMADA', title: 'Conoce a Lexo y Lexa', subtitle: 'Un episodio nuevo cada día: historias divertidas con palabras escondidas. Míralo, encuentra las palabras y afiánzalas en la app.', lexoRole: 'Hermano mayor', lexoDesc: 'Curioso y siempre a la caza de palabras nuevas.', lexaRole: 'Hermana pequeña', lexaDesc: 'La hermana lista que siempre ríe la última.', watchEp: 'Ver el primer episodio', channel: 'Todos los episodios en YouTube', daily: 'Un episodio nuevo cada día', play: 'Reproducir vídeo' },
  it: { kicker: 'NUOVA SERIE ANIMATA', title: 'Conosci Lexo e Lexa', subtitle: 'Un nuovo episodio ogni giorno: storie divertenti con parole nascoste. Guarda, trova le parole e fissale con l’app.', lexoRole: 'Fratello maggiore', lexoDesc: 'Curioso e sempre a caccia di parole nuove.', lexaRole: 'Sorellina', lexaDesc: 'La sorellina furba che ride sempre per ultima.', watchEp: 'Guarda il primo episodio', channel: 'Tutti gli episodi su YouTube', daily: 'Un nuovo episodio ogni giorno', play: 'Riproduci video' },
  pt: { kicker: 'NOVA SÉRIE ANIMADA', title: 'Conheça Lexo e Lexa', subtitle: 'Um episódio novo todo dia: histórias divertidas com palavras escondidas. Assista, encontre as palavras e fixe tudo no app.', lexoRole: 'Irmão mais velho', lexoDesc: 'Curioso e sempre atrás de palavras novas.', lexaRole: 'Irmã mais nova', lexaDesc: 'A irmã esperta que sempre ri por último.', watchEp: 'Assistir ao primeiro episódio', channel: 'Todos os episódios no YouTube', daily: 'Um episódio novo todo dia', play: 'Reproduzir vídeo' },
  nl: { kicker: 'NIEUWE TEKENFILMSERIE', title: 'Maak kennis met Lexo & Lexa', subtitle: 'Elke dag een nieuwe aflevering: grappige verhalen met verborgen woorden. Kijk, spot de woorden en onthoud ze met de app.', lexoRole: 'Grote broer', lexoDesc: 'Nieuwsgierig en altijd op jacht naar nieuwe woorden.', lexaRole: 'Kleine zus', lexaDesc: 'Het slimme zusje dat het laatst lacht.', watchEp: 'Bekijk de eerste aflevering', channel: 'Alle afleveringen op YouTube', daily: 'Elke dag een nieuwe aflevering', play: 'Video afspelen' },
  ru: { kicker: 'НОВЫЙ МУЛЬТСЕРИАЛ', title: 'Знакомься: Lexo и Lexa', subtitle: 'Новая серия каждый день: смешные истории со спрятанными словами. Смотри, находи слова и закрепляй их в приложении.', lexoRole: 'Старший брат', lexoDesc: 'Любопытный и всегда в погоне за новыми словами.', lexaRole: 'Младшая сестра', lexaDesc: 'Умная сестрёнка, которая смеётся последней.', watchEp: 'Смотреть первую серию', channel: 'Все серии на YouTube', daily: 'Новая серия каждый день', play: 'Воспроизвести видео' },
  ar: { kicker: 'مسلسل كرتوني جديد', title: 'تعرّف على Lexo وLexa', subtitle: 'حلقة جديدة كل يوم: قصص طريفة بكلمات مخبأة. شاهد، اكتشف الكلمات، ثم ثبّتها في التطبيق.', lexoRole: 'الأخ الأكبر', lexoDesc: 'فضولي ويطارد الكلمات الجديدة دائمًا.', lexaRole: 'الأخت الصغرى', lexaDesc: 'الأخت الذكية التي تضحك أخيرًا دائمًا.', watchEp: 'شاهد الحلقة الأولى', channel: 'كل الحلقات على يوتيوب', daily: 'حلقة جديدة كل يوم', play: 'تشغيل الفيديو' },
  ja: { kicker: '新作アニメシリーズ', title: 'LexoとLexaに会おう', subtitle: '毎日新しいエピソード。隠れた単語が登場するおもしろいお話です。見て、単語を探して、アプリで定着させよう。', lexoRole: 'お兄ちゃん', lexoDesc: '好奇心旺盛で、いつも新しい単語を追いかけています。', lexaRole: '妹', lexaDesc: '最後に笑うのはいつもこの賢い妹。', watchEp: '第1話を見る', channel: 'YouTubeで全エピソード', daily: '毎日新エピソード', play: '動画を再生' },
  ko: { kicker: '새 애니메이션 시리즈', title: 'Lexo & Lexa를 만나요', subtitle: '매일 새로운 에피소드: 숨은 단어가 가득한 재미있는 이야기. 보고, 단어를 찾고, 앱에서 확실히 익히세요.', lexoRole: '오빠', lexoDesc: '호기심 많고 늘 새 단어를 쫓아다녀요.', lexaRole: '여동생', lexaDesc: '마지막에 웃는 건 언제나 영리한 여동생.', watchEp: '첫 에피소드 보기', channel: 'YouTube에서 모든 에피소드', daily: '매일 새 에피소드', play: '동영상 재생' },
  zh: { kicker: '全新动画系列', title: '认识 Lexo 和 Lexa', subtitle: '每天一集新内容：藏着单词的有趣故事。观看、找出单词，再用应用牢牢记住。', lexoRole: '哥哥', lexoDesc: '好奇心十足，总在追寻新单词。', lexaRole: '妹妹', lexaDesc: '聪明的小妹妹，最后笑的总是她。', watchEp: '观看第一集', channel: '在 YouTube 观看全部剧集', daily: '每天一集新内容', play: '播放视频' },
};
